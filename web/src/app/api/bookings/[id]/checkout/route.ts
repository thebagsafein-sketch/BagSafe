/**
 * POST /api/bookings/[id]/checkout
 *
 * Creates a Shopify Draft Order for the given booking and returns
 * the Shopify-hosted checkout URL (invoiceUrl).
 *
 * The client redirects the customer to this URL.
 * After payment Shopify fires the orders/paid webhook.
 *
 * Returns: { checkoutUrl, draftOrderId }
 */

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, rowToBooking } from "@/lib/supabase";
import { createDraftOrder } from "@/lib/shopify";
import type { CheckoutResponse } from "@/types/bagsafe";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // ── Dev mock: skip Supabase + Shopify ────────────────────────────────
    if (process.env.DEV_MOCK === "true") {
      return NextResponse.json({ checkoutUrl: "__DEV_SUCCESS__", draftOrderId: "dev-mock" } satisfies CheckoutResponse, { status: 200 });
    }

    // ── Fetch booking ─────────────────────────────────────────────────────
    const { data: row, error } = await supabaseAdmin
      .from("bookings")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !row) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const booking = rowToBooking(row);

    // Guard: don't create multiple draft orders
    if (booking.status !== "DRAFT") {
      return NextResponse.json(
        { error: `Booking is already in status ${booking.status}` },
        { status: 409 },
      );
    }

    // ── Create Shopify Draft Order ────────────────────────────────────────
    const draftOrder = await createDraftOrder(booking);

    // ── Persist draft order ID ────────────────────────────────────────────
    await supabaseAdmin
      .from("bookings")
      .update({
        shopify_draft_order_id: draftOrder.id,
        status: "QUOTED",
      })
      .eq("id", id);

    const response: CheckoutResponse = {
      checkoutUrl: draftOrder.invoiceUrl,
      draftOrderId: draftOrder.id,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("POST /api/bookings/[id]/checkout error:", err);
    return NextResponse.json({ error: "Failed to create checkout" }, { status: 500 });
  }
}
