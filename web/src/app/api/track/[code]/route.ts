/**
 * GET /api/track/[code]
 *
 * Public endpoint — no auth required.
 * Returns booking details + Shiprocket live tracking data + our event timeline.
 *
 * [code] can be either:
 *  - BagSafe booking code: BS-841923
 *  - Shiprocket AWB number (if customer navigates directly)
 *
 * Returns: TrackResponse
 */

import { NextRequest, NextResponse } from "next/server";
import { supabase, rowToBooking, rowToTrackingEvent } from "@/lib/supabase";
import { trackByAwb } from "@/lib/shiprocket";
import type { TrackResponse } from "@/types/bagsafe";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    const { code } = await params;
    const normalised = decodeURIComponent(code).toUpperCase();

    // ── Fetch booking (try booking_code first, then awb_code) ────────────────
    let bookingQuery = supabase
      .from("bookings")
      .select("*")
      .eq("booking_code", normalised)
      .maybeSingle();

    let { data: row, error } = await bookingQuery;

    // Fallback: search by AWB if the user typed the tracking number
    if (!row && !normalised.startsWith("BS-")) {
      const awbQuery = await supabase
        .from("bookings")
        .select("*")
        .eq("awb_code", normalised)
        .maybeSingle();
      row = awbQuery.data;
      error = awbQuery.error;
    }

    if (error) {
      console.error("Track API Supabase error:", error);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    if (!row) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const booking = rowToBooking(row);

    // ── Fetch our tracking events ─────────────────────────────────────────────
    const { data: eventRows } = await supabase
      .from("tracking_events")
      .select("*")
      .eq("booking_id", row.id)
      .order("created_at", { ascending: true });

    const events = (eventRows ?? []).map(rowToTrackingEvent);

    // ── Fetch Shiprocket live tracking (if AWB assigned) ──────────────────────
    let shiprocketTracking = undefined;
    if (booking.awbCode) {
      try {
        shiprocketTracking = await trackByAwb(booking.awbCode);
      } catch (err) {
        // Non-fatal — show our internal events if Shiprocket is unavailable
        console.warn("Shiprocket tracking fetch failed:", err);
      }
    }

    // ── Build safe public response (exclude PII fields) ───────────────────────
    const response: TrackResponse = {
      booking: {
        code: booking.bookingCode,
        status: booking.status,
        fromAirport: booking.fromAirport,
        toAirport: booking.toAirport,
        customerName: booking.customerName,
        bags: booking.bags,
        totalWeight: booking.totalWeight,
        createdAt: booking.createdAt,
        paidAt: booking.paidAt,
        awbCode: booking.awbCode,
        courierName: row.courier_name ?? undefined,
      },
      shiprocketTracking,
      events,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("GET /api/track/[code] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
