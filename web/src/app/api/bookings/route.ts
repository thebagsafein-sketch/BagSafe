/**
 * POST /api/bookings
 *
 * Creates a new booking record in Supabase with status DRAFT.
 * Called by the booking wizard's Pay step before redirecting to Shopify checkout.
 *
 * Returns: { bookingId, bookingCode, price }
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, generateBookingCode } from "@/lib/supabase";
import { calculatePrice } from "@/lib/pricing";
import type { CreateBookingRequest, CreateBookingResponse } from "@/types/bagsafe";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CreateBookingRequest;

    // ── Validate required fields ──────────────────────────────────────────
    const required: (keyof CreateBookingRequest)[] = [
      "fromAirport", "toAirport", "flightDate",
      "bags", "pickupAddress", "deliveryAddress",
      "customerName", "customerPhone",
    ];
    for (const f of required) {
      if (!body[f]) {
        return NextResponse.json({ error: `Missing required field: ${f}` }, { status: 400 });
      }
    }

    if (!Array.isArray(body.bags) || body.bags.length === 0) {
      return NextResponse.json({ error: "At least one bag is required" }, { status: 400 });
    }

    // Phone format: must look like a valid Indian mobile
    const phoneDigits = body.customerPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }

    // ── Calculate price server-side ───────────────────────────────────────
    const price = calculatePrice(body.bags, body.express ?? false);
    const totalWeight = body.bags.reduce((s, b) => s + b.weight, 0);

    // ── Dev mock: skip Supabase entirely ─────────────────────────────────
    if (process.env.DEV_MOCK === "true") {
      const devCode = `BS-DEV${Date.now().toString(36).toUpperCase().slice(-5)}`;
      return NextResponse.json({
        bookingId: `dev-${Date.now()}`,
        bookingCode: devCode,
        price,
      } satisfies CreateBookingResponse, { status: 201 });
    }

    // ── Generate unique booking code ──────────────────────────────────────
    let bookingCode = generateBookingCode();
    // Ensure uniqueness (retry up to 5 times)
    for (let i = 0; i < 5; i++) {
      const existing = await supabaseAdmin
        .from("bookings")
        .select("id")
        .eq("booking_code", bookingCode)
        .maybeSingle();
      if (!existing.data) break;
      bookingCode = generateBookingCode();
    }

    // ── Insert into Supabase ──────────────────────────────────────────────
    const { data, error } = await supabaseAdmin
      .from("bookings")
      .insert({
        booking_code: bookingCode,
        status: "DRAFT",
        customer_name: body.customerName.trim(),
        customer_phone: body.customerPhone.trim(),
        customer_email: body.customerEmail?.trim() ?? null,
        pnr: body.pnr?.trim().toUpperCase() ?? null,
        from_airport: body.fromAirport.toUpperCase(),
        to_airport: body.toAirport.toUpperCase(),
        flight_date: body.flightDate,
        bags: body.bags,
        total_weight: totalWeight,
        pickup_address: body.pickupAddress.trim(),
        delivery_address: body.deliveryAddress.trim(),
        express: body.express ?? false,
        subtotal: price.subtotal,
        gst: price.gst,
        total: price.total,
      })
      .select("id, booking_code")
      .single();

    if (error || !data) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
    }

    const response: CreateBookingResponse = {
      bookingId: data.id,
      bookingCode: data.booking_code,
      price,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
