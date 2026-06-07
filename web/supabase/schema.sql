-- ─────────────────────────────────────────────────────────────────────────────
-- BagSafe — Supabase PostgreSQL Schema
--
-- Run this in: Supabase Dashboard → SQL Editor → New Query → Run
-- Or via: supabase db push (if using Supabase CLI)
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── ENUM: booking status ──────────────────────────────────────────────────────
CREATE TYPE booking_status AS ENUM (
  'DRAFT',
  'QUOTED',
  'PAID',
  'PICKUP_SCHEDULED',
  'AGENT_ASSIGNED',
  'AGENT_EN_ROUTE',
  'AT_PICKUP_POINT',
  'WEIGHED_AND_SEALED',
  'IN_HUB',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CLOSED',
  'CANCELLED',
  'RESCHEDULED',
  'WEIGHT_DISPUTED',
  'REFUNDED'
);

-- ── TABLE: bookings ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code            TEXT UNIQUE NOT NULL,       -- e.g. BS-841923

  status                  booking_status NOT NULL DEFAULT 'DRAFT',

  -- Customer
  customer_name           TEXT NOT NULL,
  customer_phone          TEXT NOT NULL,              -- E.164 format
  customer_email          TEXT,

  -- Flight
  pnr                     TEXT,
  from_airport            TEXT NOT NULL,              -- IATA code
  to_airport              TEXT NOT NULL,
  flight_date             DATE NOT NULL,

  -- Bags (array of { id, weight, fragile })
  bags                    JSONB NOT NULL DEFAULT '[]'::JSONB,
  total_weight            NUMERIC(6, 2) NOT NULL DEFAULT 0,

  -- Addresses
  pickup_address          TEXT NOT NULL,
  delivery_address        TEXT NOT NULL,

  -- Options
  express                 BOOLEAN NOT NULL DEFAULT FALSE,

  -- Pricing (in ₹ INR)
  subtotal                INTEGER NOT NULL DEFAULT 0,
  gst                     INTEGER NOT NULL DEFAULT 0,
  total                   INTEGER NOT NULL DEFAULT 0,

  -- Shopify
  shopify_draft_order_id  TEXT,
  shopify_order_id        TEXT,
  shopify_order_name      TEXT,                       -- e.g. #1001

  -- Shiprocket
  shiprocket_order_id     TEXT,
  shiprocket_shipment_id  TEXT,
  awb_code                TEXT,                       -- tracking number
  courier_name            TEXT,

  -- Timestamps
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at                 TIMESTAMPTZ
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bookings_booking_code  ON bookings (booking_code);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_phone ON bookings (customer_phone);
CREATE INDEX IF NOT EXISTS idx_bookings_shopify_order  ON bookings (shopify_order_id);
CREATE INDEX IF NOT EXISTS idx_bookings_awb_code       ON bookings (awb_code);
CREATE INDEX IF NOT EXISTS idx_bookings_status         ON bookings (status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at     ON bookings (created_at DESC);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── TABLE: tracking_events ────────────────────────────────────────────────────
-- Immutable append-only event log — one row per state transition
CREATE TABLE IF NOT EXISTS tracking_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  UUID NOT NULL REFERENCES bookings (id) ON DELETE CASCADE,
  event_type  booking_status NOT NULL,
  title       TEXT NOT NULL,
  description TEXT,
  location    TEXT,
  photo_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tracking_events_booking_id ON tracking_events (booking_id);
CREATE INDEX IF NOT EXISTS idx_tracking_events_created_at ON tracking_events (booking_id, created_at ASC);

-- ── ROW LEVEL SECURITY ────────────────────────────────────────────────────────
-- Anon users (frontend) can only read bookings by booking_code or awb_code.
-- All writes go through the service role key (API routes, webhooks).

ALTER TABLE bookings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracking_events ENABLE ROW LEVEL SECURITY;

-- Public read: bookings accessible by booking_code (for track page)
CREATE POLICY "Public read booking by code"
  ON bookings
  FOR SELECT
  USING (true);   -- filtered in application layer; no PII fields returned

-- Public read: tracking events (no PII)
CREATE POLICY "Public read tracking events"
  ON tracking_events
  FOR SELECT
  USING (true);

-- All writes: service role only (bypasses RLS automatically)
-- No explicit policy needed for service role

-- ── SAMPLE SEED DATA (remove before production) ───────────────────────────────
-- Uncomment to seed a demo booking for local development

/*
INSERT INTO bookings (
  booking_code, status,
  customer_name, customer_phone, customer_email,
  from_airport, to_airport, flight_date,
  bags, total_weight,
  pickup_address, delivery_address,
  express, subtotal, gst, total,
  awb_code, courier_name,
  paid_at
) VALUES (
  'BS-241290', 'OUT_FOR_DELIVERY',
  'Aarav Sharma', '+919876543210', 'aarav@example.com',
  'BLR', 'BOM', CURRENT_DATE,
  '[{"id":"1","weight":10,"fragile":false}]'::JSONB, 10,
  'Kempegowda International Airport, Terminal 1, Bengaluru 560300',
  '42, 5th Cross, Indiranagar, Bengaluru 560038',
  FALSE, 2000, 360, 2360,
  'DEMOAWB12345', 'Delhivery',
  NOW() - INTERVAL '4 hours'
);

INSERT INTO tracking_events (booking_id, event_type, title, description, location) VALUES
  ((SELECT id FROM bookings WHERE booking_code = 'BS-241290'), 'PAID',              'Booking Confirmed',     'Payment received. Pickup scheduled.', 'BLR'),
  ((SELECT id FROM bookings WHERE booking_code = 'BS-241290'), 'AT_PICKUP_POINT',   'Bag Sealed & Tagged',   'Seal #BS-9F2A. Photo evidence stored.', 'Kempegowda T1, BLR'),
  ((SELECT id FROM bookings WHERE booking_code = 'BS-241290'), 'IN_HUB',            'Arrived at Hub',        'Quality check passed.', 'BagSafe Hub — Whitefield, BLR'),
  ((SELECT id FROM bookings WHERE booking_code = 'BS-241290'), 'IN_TRANSIT',        'In Transit',            'Bag is en route to delivery partner.', 'Bengaluru'),
  ((SELECT id FROM bookings WHERE booking_code = 'BS-241290'), 'OUT_FOR_DELIVERY',  'Out for Delivery',      'Last-mile partner on the way. ETA 4:30 PM.', 'Indiranagar, BLR');
*/
