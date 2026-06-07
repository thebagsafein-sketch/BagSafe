/**
 * BagSafe — Shiprocket API client
 *
 * Covers:
 *  - JWT auth (auto-refresh with 1-hour cache)
 *  - createShiprocketOrder(booking) → { orderId, shipmentId, awbCode }
 *  - trackByAwb(awb)               → ShiprocketTrackingData
 *
 * Shiprocket API base: https://apiv2.shiprocket.in/v1/external
 * Docs: https://apidocs.shiprocket.in
 */

import type { Booking } from "@/types/bagsafe";
import type { ShiprocketTrackingData, ShiprocketScan } from "@/types/bagsafe";

const BASE = "https://apiv2.shiprocket.in/v1/external";

// ── Token cache (module-level, valid for ~9 days per Shiprocket docs) ─────────
let _token: string | null = null;
let _tokenExpiry: number = 0;

async function getToken(): Promise<string> {
  const now = Date.now();
  // Refresh if expired (use 20h window to be safe; Shiprocket token lasts 10 days)
  if (_token && now < _tokenExpiry) return _token;

  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.SHIPROCKET_EMAIL!,
      password: process.env.SHIPROCKET_PASSWORD!,
    }),
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`Shiprocket login failed: ${res.status} ${await res.text()}`);

  const data = (await res.json()) as { token: string };
  _token = data.token;
  _tokenExpiry = now + 20 * 60 * 60 * 1000; // cache for 20 hours
  return _token;
}

async function sr<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: Record<string, unknown>,
): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Shiprocket ${method} ${path} → ${res.status}: ${txt}`);
  }
  return res.json() as Promise<T>;
}

// ── Create order + assign AWB ─────────────────────────────────────────────────

export interface ShiprocketOrderResult {
  orderId: number;
  shipmentId: number;
  awbCode: string;
  courierName: string;
}

/**
 * Creates a Shiprocket order from a paid BagSafe booking, assigns a courier,
 * and returns the AWB code that is sent to the customer via WhatsApp.
 *
 * Shiprocket models luggage as a "product" — we create one line item per
 * bag. Weight is set to the declared total weight.
 */
export async function createShiprocketOrder(
  booking: Booking,
): Promise<ShiprocketOrderResult> {
  // ── Step 1: Create order ─────────────────────────────────────────────────
  const createPayload = {
    order_id: booking.bookingCode,           // BagSafe booking code as order ID
    order_date: new Date().toISOString().split("T")[0],
    pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION ?? "Primary",
    channel_id: "",                          // default channel
    comment: `BagSafe — ${booking.fromAirport} → ${booking.toAirport} | PNR: ${booking.pnr ?? "N/A"} | Flight: ${booking.flightDate}`,

    // Billing details (BagSafe as company)
    billing_customer_name: process.env.SHIPROCKET_COMPANY_NAME ?? "BagSafe",
    billing_last_name: "",
    billing_address: process.env.SHIPROCKET_COMPANY_ADDRESS ?? "",
    billing_address_2: "",
    billing_city: process.env.SHIPROCKET_COMPANY_CITY ?? "Bengaluru",
    billing_pincode: process.env.SHIPROCKET_COMPANY_PINCODE ?? "560300",
    billing_state: process.env.SHIPROCKET_COMPANY_STATE ?? "Karnataka",
    billing_country: "India",
    billing_email: process.env.SHIPROCKET_COMPANY_EMAIL ?? "ops@bagsafe.in",
    billing_phone: process.env.SHIPROCKET_COMPANY_PHONE ?? "9800000000",
    billing_isd_code: "91",

    // Shipping (customer delivery address)
    shipping_is_billing: false,
    shipping_customer_name: booking.customerName,
    shipping_last_name: "",
    shipping_address: booking.deliveryAddress,
    shipping_address_2: "",
    // Pincode extraction: attempt to grab last 6 digits from address string
    shipping_pincode: extractPincode(booking.deliveryAddress),
    shipping_city: extractCity(booking.deliveryAddress),
    shipping_state: "Karnataka",             // TODO: infer from address or ask user
    shipping_country: "India",
    shipping_email: booking.customerEmail ?? process.env.SHIPROCKET_COMPANY_EMAIL,
    shipping_phone: booking.customerPhone.replace("+91", "").replace(/\s/g, ""),
    shipping_isd_code: "91",

    // Order items — one per bag
    order_items: booking.bags.map((bag, i) => ({
      name: `Bag ${i + 1}${bag.fragile ? " (Fragile)" : ""} — ${bag.weight} kg`,
      sku: `BAG-${booking.bookingCode}-${bag.id}`,
      units: 1,
      selling_price: String(Math.round(booking.total / booking.bags.length)),
      discount: "0",
      tax: "18",
      hsn: "4202",                           // HS code for travel bags
    })),

    payment_method: "Prepaid",
    total_discount: "0",
    sub_total: booking.subtotal,
    length: 60,                              // cm (standard suitcase approximation)
    breadth: 45,
    height: 30,
    weight: booking.totalWeight,

    pickup_customer_name: process.env.SHIPROCKET_COMPANY_NAME ?? "BagSafe",
    pickup_last_name: "",
    pickup_address: booking.pickupAddress,
    pickup_address_2: "",
    pickup_city: airportToCity(booking.fromAirport),
    pickup_state: airportToState(booking.fromAirport),
    pickup_country: "India",
    pickup_pincode: airportToPincode(booking.fromAirport),
    pickup_phone: process.env.SHIPROCKET_COMPANY_PHONE ?? "9800000000",
    pickup_isd_code: "91",
    pickup_email: process.env.SHIPROCKET_COMPANY_EMAIL ?? "ops@bagsafe.in",
  };

  const orderRes = await sr<{
    order_id: number;
    shipment_id: number;
    status: string;
    status_code: number;
  }>("POST", "/orders/create/adhoc", createPayload);

  if (!orderRes.order_id) {
    throw new Error(`Shiprocket order creation failed: ${JSON.stringify(orderRes)}`);
  }

  // ── Step 2: Assign courier & AWB ─────────────────────────────────────────
  const awbRes = await sr<{
    awb_assign_status: number;
    response: {
      data: {
        awb_code: string;
        courier_name: string;
        shipment_id: number;
      };
    };
  }>("POST", "/courier/assign/awb", {
    shipment_id: [orderRes.shipment_id],
  });

  if (awbRes.awb_assign_status !== 1) {
    throw new Error(`AWB assignment failed: ${JSON.stringify(awbRes)}`);
  }

  const { awb_code, courier_name } = awbRes.response.data;

  // ── Step 3: Schedule pickup ──────────────────────────────────────────────
  // Schedule for the next business morning (or same day if before noon)
  const pickupDate = getPickupDate();
  await sr("POST", "/courier/generate/pickup", {
    shipment_id: [orderRes.shipment_id],
    pickup_date: [pickupDate],
  }).catch((err) => {
    // Non-fatal — pickup can be scheduled manually in Shiprocket dashboard
    console.warn("Shiprocket pickup scheduling failed (non-fatal):", err);
  });

  return {
    orderId: orderRes.order_id,
    shipmentId: orderRes.shipment_id,
    awbCode: awb_code,
    courierName: courier_name,
  };
}

// ── Track by AWB ──────────────────────────────────────────────────────────────

/**
 * Fetch live tracking data from Shiprocket for a given AWB code.
 * This powers the /track/[code] page.
 */
export async function trackByAwb(awb: string): Promise<ShiprocketTrackingData> {
  const res = await sr<{
    tracking_data: {
      awb_code: string;
      current_status: string;
      current_status_id: number;
      delivered_date?: string;
      etd?: string;
      shipment_track: {
        origin: string;
        destination: string;
        courier_name: string;
      }[];
      shipment_track_activities: {
        date: string;
        activity: string;
        location: string;
        "sr-status": string;
      }[];
    };
  }>("GET", `/courier/track/awb/${awb}`);

  const td = res.tracking_data;
  const ship = td.shipment_track?.[0];

  const scans: ShiprocketScan[] = (td.shipment_track_activities ?? []).map((a) => {
    const parts = (a.date ?? "").split(" ");
    return {
      date: parts[0] ?? "",
      time: parts[1] ?? "",
      activity: a.activity,
      location: a.location,
      srStatus: a["sr-status"],
    };
  });

  return {
    awb: td.awb_code,
    currentStatus: td.current_status,
    currentStatusId: td.current_status_id,
    deliveredDate: td.delivered_date,
    etd: td.etd,
    scansDetail: scans,
    origin: ship?.origin ?? "",
    destination: ship?.destination ?? "",
    courierName: ship?.courier_name ?? "",
  };
}

// ── Utility helpers ───────────────────────────────────────────────────────────

function extractPincode(address: string): string {
  const match = address.match(/\b(\d{6})\b/);
  return match ? match[1] : "560001";
}

function extractCity(address: string): string {
  // Naive extraction — in production use Google Places result
  const lower = address.toLowerCase();
  if (lower.includes("bengaluru") || lower.includes("bangalore")) return "Bengaluru";
  if (lower.includes("mumbai") || lower.includes("bombay")) return "Mumbai";
  if (lower.includes("delhi")) return "New Delhi";
  if (lower.includes("hyderabad")) return "Hyderabad";
  if (lower.includes("chennai") || lower.includes("madras")) return "Chennai";
  if (lower.includes("goa")) return "Goa";
  return "Bengaluru"; // default
}

function getPickupDate(): string {
  const d = new Date();
  const hour = d.getHours();
  // If before noon, schedule same day; otherwise next day
  if (hour < 12) {
    return d.toISOString().split("T")[0];
  }
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

// Airport IATA → city/state/pincode mapping for Indian airports BagSafe operates
const AIRPORTS: Record<string, { city: string; state: string; pincode: string }> = {
  BLR: { city: "Bengaluru", state: "Karnataka", pincode: "560300" },
  DEL: { city: "New Delhi",  state: "Delhi",     pincode: "110037" },
  BOM: { city: "Mumbai",     state: "Maharashtra", pincode: "400099" },
  HYD: { city: "Hyderabad",  state: "Telangana",  pincode: "500108" },
  MAA: { city: "Chennai",    state: "Tamil Nadu",  pincode: "600027" },
  GOI: { city: "Goa",        state: "Goa",         pincode: "403002" },
  COK: { city: "Kochi",      state: "Kerala",      pincode: "683501" },
  PNQ: { city: "Pune",       state: "Maharashtra", pincode: "411014" },
};

function airportToCity(iata: string): string   { return AIRPORTS[iata]?.city   ?? "Bengaluru"; }
function airportToState(iata: string): string  { return AIRPORTS[iata]?.state  ?? "Karnataka"; }
function airportToPincode(iata: string): string { return AIRPORTS[iata]?.pincode ?? "560300"; }
