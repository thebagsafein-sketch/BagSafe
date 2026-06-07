// ─────────────────────────────────────────────────────────────────────────────
// BagSafe — Shared TypeScript Types
// ─────────────────────────────────────────────────────────────────────────────

// ── Booking status state machine ──────────────────────────────────────────────
export type BookingStatus =
  | "DRAFT"
  | "QUOTED"
  | "PAID"
  | "PICKUP_SCHEDULED"
  | "AGENT_ASSIGNED"
  | "AGENT_EN_ROUTE"
  | "AT_PICKUP_POINT"
  | "WEIGHED_AND_SEALED"
  | "IN_HUB"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CLOSED"
  | "CANCELLED"
  | "RESCHEDULED"
  | "WEIGHT_DISPUTED"
  | "REFUNDED";

// ── Per-bag data ───────────────────────────────────────────────────────────────
export interface BagItem {
  id: string;
  weight: number;    // kg (declared by customer)
  fragile: boolean;
}

// ── Pricing breakdown ─────────────────────────────────────────────────────────
export interface PriceBreakdown {
  processFee: number;   // ₹500 flat
  weightFee: number;    // ₹150 × kg
  fragileFee: number;   // ₹150 × fragile bags
  expressFee: number;   // ₹300 if express
  subtotal: number;
  gst: number;          // 18%
  total: number;        // all in ₹ (INR, not paise)
}

// ── Booking record (mirrors Supabase `bookings` table) ─────────────────────────
export interface Booking {
  id: string;                   // UUID
  bookingCode: string;          // BS-XXXXXX (public-facing)
  status: BookingStatus;

  // Customer
  customerName: string;
  customerPhone: string;        // +91XXXXXXXXXX
  customerEmail?: string;

  // Flight
  pnr?: string;
  fromAirport: string;          // IATA code e.g. BLR
  toAirport: string;
  flightDate: string;           // ISO date YYYY-MM-DD

  // Bags
  bags: BagItem[];
  totalWeight: number;

  // Addresses
  pickupAddress: string;
  deliveryAddress: string;

  // Options
  express: boolean;

  // Pricing (in ₹)
  subtotal: number;
  gst: number;
  total: number;

  // Shopify
  shopifyDraftOrderId?: string;
  shopifyOrderId?: string;
  shopifyOrderName?: string;    // e.g. #1001

  // Shiprocket
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
  awbCode?: string;             // tracking number sent to customer via WhatsApp

  // Timestamps
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
}

// ── Tracking event (mirrors `tracking_events` table) ──────────────────────────
export interface TrackingEvent {
  id: string;
  bookingId: string;
  eventType: BookingStatus;
  title: string;
  description?: string;
  location?: string;
  photoUrl?: string;
  createdAt: string;
}

// ── Shiprocket tracking response ──────────────────────────────────────────────
export interface ShiprocketTrackingData {
  awb: string;
  currentStatus: string;
  currentStatusId: number;
  deliveredDate?: string;
  etd?: string;               // estimated time of delivery
  scansDetail: ShiprocketScan[];
  origin: string;
  destination: string;
  courierName: string;
}

export interface ShiprocketScan {
  date: string;
  time: string;
  activity: string;
  location: string;
  srStatus: string;
}

// ── API request/response shapes ───────────────────────────────────────────────
export interface CreateBookingRequest {
  pnr?: string;
  fromAirport: string;
  toAirport: string;
  flightDate: string;
  bags: BagItem[];
  pickupAddress: string;
  deliveryAddress: string;
  express: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
}

export interface CreateBookingResponse {
  bookingId: string;
  bookingCode: string;
  price: PriceBreakdown;
}

export interface CheckoutResponse {
  checkoutUrl: string;    // Shopify invoice URL
  draftOrderId: string;
}

export interface TrackResponse {
  booking: {
    code: string;
    status: BookingStatus;
    fromAirport: string;
    toAirport: string;
    customerName: string;
    bags: BagItem[];
    totalWeight: number;
    createdAt: string;
    paidAt?: string;
    awbCode?: string;
    courierName?: string;
  };
  shiprocketTracking?: ShiprocketTrackingData;
  events: TrackingEvent[];
}
