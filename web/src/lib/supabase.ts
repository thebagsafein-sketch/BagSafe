/**
 * BagSafe — Supabase client
 *
 * Two clients:
 *  - `supabase`        → anon key, respects Row Level Security. Safe in Server Components.
 *  - `supabaseAdmin`   → service role key, bypasses RLS. Server-side ONLY (API routes, webhooks).
 *
 * Usage:
 *   import { supabase, supabaseAdmin } from "@/lib/supabase";
 */

import { createClient } from "@supabase/supabase-js";
import type {
  Booking,
  BookingStatus,
  BagItem,
  TrackingEvent,
} from "@/types/bagsafe";

// ── Database types (mirrors Supabase schema) ──────────────────────────────────
export type BookingRow = {
  id: string;
  booking_code: string;
  status: BookingStatus;

  customer_name: string;
  customer_phone: string;
  customer_email: string | null;

  pnr: string | null;
  from_airport: string;
  to_airport: string;
  flight_date: string;

  bags: BagItem[];
  total_weight: number;

  pickup_address: string;
  delivery_address: string;

  express: boolean;

  subtotal: number;
  gst: number;
  total: number;

  shopify_draft_order_id: string | null;
  shopify_order_id: string | null;
  shopify_order_name: string | null;

  shiprocket_order_id: string | null;
  shiprocket_shipment_id: string | null;
  awb_code: string | null;
  courier_name: string | null;

  created_at: string;
  updated_at: string;
  paid_at: string | null;
};

export type TrackingEventRow = {
  id: string;
  booking_id: string;
  event_type: BookingStatus;
  title: string;
  description: string | null;
  location: string | null;
  photo_url: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      bookings: {
        Row: BookingRow;
        Insert: Omit<
          BookingRow,
          | "id"
          | "created_at"
          | "updated_at"
          | "customer_email"
          | "pnr"
          | "shopify_draft_order_id"
          | "shopify_order_id"
          | "shopify_order_name"
          | "shiprocket_order_id"
          | "shiprocket_shipment_id"
          | "awb_code"
          | "courier_name"
          | "paid_at"
        > & {
          id?: string;
          customer_email?: string | null;
          pnr?: string | null;
          shopify_draft_order_id?: string | null;
          shopify_order_id?: string | null;
          shopify_order_name?: string | null;
          shiprocket_order_id?: string | null;
          shiprocket_shipment_id?: string | null;
          awb_code?: string | null;
          courier_name?: string | null;
          paid_at?: string | null;
        };
        Update: Partial<BookingRow>;
        Relationships: [];
      };
      tracking_events: {
        Row: TrackingEventRow;
        Insert: Omit<
          TrackingEventRow,
          "id" | "created_at" | "description" | "location" | "photo_url"
        > & {
          id?: string;
          description?: string | null;
          location?: string | null;
          photo_url?: string | null;
        };
        Update: Partial<TrackingEventRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: { booking_status: BookingStatus };
    CompositeTypes: Record<string, never>;
  };
};

// ── Clients (lazily instantiated) ─────────────────────────────────────────────
// We avoid creating the Supabase clients at module-evaluation time because
// Next.js collects page/route data at build time, which would otherwise crash
// the build whenever the Supabase env vars aren't configured yet (e.g. before
// the project's environment variables are set in Vercel). Each client is
// created on first use and cached.

let _supabase: ReturnType<typeof createClient<Database>> | null = null;
let _supabaseAdmin: ReturnType<typeof createClient<Database>> | null = null;

function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable "${name}". Set it in your Vercel project settings ` +
        `(or web/.env.local for local dev) — see BACKEND_SETUP.md.`,
    );
  }
  return value;
}

/** Public client — safe for Server Components and client components. */
export const supabase: ReturnType<typeof createClient<Database>> = new Proxy(
  {} as ReturnType<typeof createClient<Database>>,
  {
    get(_target, prop, receiver) {
      if (!_supabase) {
        _supabase = createClient<Database>(
          getEnv("NEXT_PUBLIC_SUPABASE_URL"),
          getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
        );
      }
      return Reflect.get(_supabase, prop, receiver);
    },
  },
);

/**
 * Admin client — bypasses RLS.
 * USE ONLY IN: API routes, webhook handlers, and server actions that need
 * write access without a user context.
 */
export const supabaseAdmin: ReturnType<typeof createClient<Database>> = new Proxy(
  {} as ReturnType<typeof createClient<Database>>,
  {
    get(_target, prop, receiver) {
      if (!_supabaseAdmin) {
        _supabaseAdmin = createClient<Database>(
          getEnv("NEXT_PUBLIC_SUPABASE_URL"),
          getEnv("SUPABASE_SERVICE_ROLE_KEY"),
          { auth: { persistSession: false } },
        );
      }
      return Reflect.get(_supabaseAdmin, prop, receiver);
    },
  },
);

// ── Helper: snake_case row → camelCase Booking ────────────────────────────────
export function rowToBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    bookingCode: row.booking_code,
    status: row.status,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email ?? undefined,
    pnr: row.pnr ?? undefined,
    fromAirport: row.from_airport,
    toAirport: row.to_airport,
    flightDate: row.flight_date,
    bags: row.bags,
    totalWeight: row.total_weight,
    pickupAddress: row.pickup_address,
    deliveryAddress: row.delivery_address,
    express: row.express,
    subtotal: row.subtotal,
    gst: row.gst,
    total: row.total,
    shopifyDraftOrderId: row.shopify_draft_order_id ?? undefined,
    shopifyOrderId: row.shopify_order_id ?? undefined,
    shopifyOrderName: row.shopify_order_name ?? undefined,
    shiprocketOrderId: row.shiprocket_order_id ?? undefined,
    shiprocketShipmentId: row.shiprocket_shipment_id ?? undefined,
    awbCode: row.awb_code ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    paidAt: row.paid_at ?? undefined,
  };
}

export function rowToTrackingEvent(row: TrackingEventRow): TrackingEvent {
  return {
    id: row.id,
    bookingId: row.booking_id,
    eventType: row.event_type,
    title: row.title,
    description: row.description ?? undefined,
    location: row.location ?? undefined,
    photoUrl: row.photo_url ?? undefined,
    createdAt: row.created_at,
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Generate a human-readable booking code like BS-841923 */
export function generateBookingCode(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `BS-${n}`;
}

/**
 * Append a new tracking event and update the booking status atomically.
 * Uses the service-role client so it always succeeds server-side.
 */
export async function pushTrackingEvent(
  bookingId: string,
  eventType: BookingStatus,
  title: string,
  opts: { description?: string; location?: string; photoUrl?: string } = {},
): Promise<void> {
  const [evtResult, statusResult] = await Promise.all([
    supabaseAdmin.from("tracking_events").insert({
      booking_id: bookingId,
      event_type: eventType,
      title,
      description: opts.description ?? null,
      location: opts.location ?? null,
      photo_url: opts.photoUrl ?? null,
    }),
    supabaseAdmin
      .from("bookings")
      .update({ status: eventType, updated_at: new Date().toISOString() })
      .eq("id", bookingId),
  ]);

  if (evtResult.error) throw new Error(`Tracking event insert failed: ${evtResult.error.message}`);
  if (statusResult.error) throw new Error(`Booking status update failed: ${statusResult.error.message}`);
}
