/**
 * POST /api/webhooks/shopify
 *
 * Handles Shopify order webhooks. Register the following in Shopify Admin:
 *   Settings → Notifications → Webhooks
 *   ┌─────────────────────┬────────────────────────────────────────────────────┐
 *   │ Event               │ URL                                                │
 *   ├─────────────────────┼────────────────────────────────────────────────────┤
 *   │ orders/paid         │ https://bagsafe.in/api/webhooks/shopify            │
 *   │ orders/cancelled    │ https://bagsafe.in/api/webhooks/shopify            │
 *   │ orders/fulfilled    │ https://bagsafe.in/api/webhooks/shopify            │
 *   └─────────────────────┴────────────────────────────────────────────────────┘
 *
 * On `orders/paid`:
 *  1. Verify HMAC signature
 *  2. Extract bagsafe_booking_id from note_attributes
 *  3. Update booking status → PAID
 *  4. Create Shiprocket order → get AWB
 *  5. Update booking with AWB
 *  6. Push tracking event
 *  7. Send WhatsApp confirmation with AWB
 *
 * Must return 200 quickly (<5s). Shiprocket + WhatsApp calls are awaited
 * but errors are caught so Shopify doesn't retry unnecessarily.
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyShopifyWebhook } from "@/lib/shopify";
import { supabaseAdmin, rowToBooking, pushTrackingEvent } from "@/lib/supabase";
import { createShiprocketOrder } from "@/lib/shiprocket";
import { sendBookingConfirmation } from "@/lib/whatsapp";

// Tell Next.js not to parse the body — we need the raw bytes for HMAC
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // ── 1. Read raw body & verify HMAC ────────────────────────────────────────
  const rawBody = await req.text();
  const hmacHeader = req.headers.get("x-shopify-hmac-sha256") ?? "";
  const topic = req.headers.get("x-shopify-topic") ?? "";

  if (!verifyShopifyWebhook(rawBody, hmacHeader)) {
    console.warn("Shopify webhook HMAC verification failed");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ── 2. Parse payload ───────────────────────────────────────────────────────
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  console.log(`Shopify webhook received: ${topic}`, { orderId: payload.id });

  // ── Route to handler ───────────────────────────────────────────────────────
  try {
    switch (topic) {
      case "orders/paid":
        await handleOrderPaid(payload);
        break;
      case "orders/cancelled":
        await handleOrderCancelled(payload);
        break;
      case "orders/fulfilled":
        await handleOrderFulfilled(payload);
        break;
      default:
        console.log(`Unhandled Shopify topic: ${topic}`);
    }
  } catch (err) {
    // Log but return 200 to prevent Shopify retry storms
    console.error(`Shopify webhook handler error (${topic}):`, err);
  }

  return NextResponse.json({ received: true });
}

// ── orders/paid ───────────────────────────────────────────────────────────────
async function handleOrderPaid(order: Record<string, unknown>) {
  // Extract our booking ID from note_attributes
  const noteAttributes = (order.note_attributes as { name: string; value: string }[]) ?? [];
  const bookingId = noteAttributes.find((a) => a.name === "bagsafe_booking_id")?.value;
  const bookingCode = noteAttributes.find((a) => a.name === "bagsafe_booking_code")?.value;

  if (!bookingId) {
    console.warn("orders/paid: no bagsafe_booking_id in note_attributes", { shopifyOrderId: order.id });
    return;
  }

  // Idempotency: skip if already paid
  const { data: existingRow } = await supabaseAdmin
    .from("bookings")
    .select("status, awb_code, customer_phone, customer_name, bags, total_weight, from_airport, to_airport, flight_date, pickup_address, delivery_address, express")
    .eq("id", bookingId)
    .single();

  if (!existingRow) {
    console.error("orders/paid: booking not found in Supabase", { bookingId });
    return;
  }

  if (existingRow.status !== "DRAFT" && existingRow.status !== "QUOTED") {
    console.log("orders/paid: booking already processed, skipping", { bookingId, status: existingRow.status });
    return;
  }

  // ── 3. Mark as PAID ────────────────────────────────────────────────────────
  await supabaseAdmin
    .from("bookings")
    .update({
      status: "PAID",
      shopify_order_id: String(order.id),
      shopify_order_name: order.name as string,
      paid_at: new Date().toISOString(),
    })
    .eq("id", bookingId);

  await pushTrackingEvent(bookingId, "PAID", "Booking Confirmed", {
    description: `Payment received via Shopify. Order ${order.name}.`,
  });

  // ── 4. Fetch full booking for Shiprocket ───────────────────────────────────
  const { data: freshRow } = await supabaseAdmin
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .single();

  if (!freshRow) return;
  const booking = rowToBooking(freshRow);

  // ── 5. Create Shiprocket order & get AWB ───────────────────────────────────
  let awbCode = "";
  let courierName = "";
  try {
    const srResult = await createShiprocketOrder(booking);
    awbCode = srResult.awbCode;
    courierName = srResult.courierName;

    await supabaseAdmin
      .from("bookings")
      .update({
        shiprocket_order_id: String(srResult.orderId),
        shiprocket_shipment_id: String(srResult.shipmentId),
        awb_code: awbCode,
        courier_name: courierName,
        status: "PICKUP_SCHEDULED",
      })
      .eq("id", bookingId);

    await pushTrackingEvent(bookingId, "PICKUP_SCHEDULED", "Pickup Scheduled", {
      description: `Shiprocket AWB: ${awbCode} · Courier: ${courierName}`,
    });
  } catch (err) {
    console.error("Shiprocket order creation failed:", err);
    // Don't block — ops can create manually in Shiprocket dashboard
  }

  // ── 6. Send WhatsApp confirmation ──────────────────────────────────────────
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://bagsafe.in";
  const trackingUrl = `${appUrl}/track/${bookingCode ?? bookingId}`;

  try {
    await sendBookingConfirmation({
      phone: booking.customerPhone,
      bookingCode: booking.bookingCode,
      fromAirport: booking.fromAirport,
      toAirport: booking.toAirport,
      flightDate: booking.flightDate,
      bagsCount: booking.bags.length,
      totalWeight: booking.totalWeight,
      pickupAddress: booking.pickupAddress,
      deliveryAddress: booking.deliveryAddress,
      awbCode: awbCode || "Pending assignment",
      courierName: courierName || "BagSafe Logistics",
      trackingUrl,
    });
  } catch (err) {
    console.error("WhatsApp confirmation failed (non-fatal):", err);
  }
}

// ── orders/cancelled ──────────────────────────────────────────────────────────
async function handleOrderCancelled(order: Record<string, unknown>) {
  const noteAttributes = (order.note_attributes as { name: string; value: string }[]) ?? [];
  const bookingId = noteAttributes.find((a) => a.name === "bagsafe_booking_id")?.value;
  if (!bookingId) return;

  await supabaseAdmin
    .from("bookings")
    .update({ status: "CANCELLED" })
    .eq("id", bookingId);

  await pushTrackingEvent(bookingId, "CANCELLED", "Booking Cancelled", {
    description: "Cancelled via Shopify.",
  });
}

// ── orders/fulfilled ──────────────────────────────────────────────────────────
async function handleOrderFulfilled(order: Record<string, unknown>) {
  const noteAttributes = (order.note_attributes as { name: string; value: string }[]) ?? [];
  const bookingId = noteAttributes.find((a) => a.name === "bagsafe_booking_id")?.value;
  if (!bookingId) return;

  await pushTrackingEvent(bookingId, "DELIVERED", "Delivered", {
    description: "Marked as fulfilled in Shopify.",
  });
}
