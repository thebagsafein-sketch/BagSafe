/**
 * BagSafe — WhatsApp Cloud API (Meta) client
 *
 * Sends template messages via the Meta WhatsApp Business API.
 *
 * Templates must be pre-approved in Meta Business Suite before use.
 * This file references three templates:
 *
 *  1. `bagsafe_booking_confirmed`  — sent immediately after payment
 *  2. `bagsafe_awb_assigned`       — sent when AWB is generated
 *  3. `bagsafe_delivered`          — sent on delivery
 *
 * API docs: https://developers.facebook.com/docs/whatsapp/cloud-api/messages
 */

const WA_BASE = "https://graph.facebook.com/v19.0";
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID!;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN!;

// ── Base send ─────────────────────────────────────────────────────────────────

async function sendWhatsApp(payload: Record<string, unknown>): Promise<void> {
  const res = await fetch(`${WA_BASE}/${PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!res.ok) {
    const txt = await res.text();
    // Non-fatal in production — log and continue so the booking isn't blocked
    console.error(`WhatsApp API error ${res.status}: ${txt}`);
    throw new Error(`WhatsApp send failed: ${res.status}`);
  }
}

// ── Normalise phone → E.164 ───────────────────────────────────────────────────
function toE164(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  // Assume India if 10 digits
  if (digits.length === 10) return `91${digits}`;
  // Already has country code
  return digits;
}

// ── Message 1: Booking Confirmed + AWB ────────────────────────────────────────

/**
 * Send booking confirmation with AWB number.
 * Uses the pre-approved template `bagsafe_booking_confirmed`.
 *
 * Template body (register this in Meta Business Suite):
 * ───────────────────────────────────────────────────────
 * ✅ *Your BagSafe booking is confirmed!*
 *
 * Booking ID: {{1}}
 * Route: {{2}} → {{3}}
 * Flight date: {{4}}
 * Bags: {{5}} bag(s) · {{6}} kg total
 * Pickup from: {{7}}
 * Delivery to: {{8}}
 *
 * 🏷️ *AWB (tracking number):* {{9}}
 * Courier: {{10}}
 *
 * Track your bag live 👉 {{11}}
 *
 * Our team will contact you on this number before pickup.
 * For help, chat with us: https://wa.me/919XXXXXXXXX
 * ───────────────────────────────────────────────────────
 */
export async function sendBookingConfirmation(opts: {
  phone: string;
  bookingCode: string;
  fromAirport: string;
  toAirport: string;
  flightDate: string;
  bagsCount: number;
  totalWeight: number;
  pickupAddress: string;
  deliveryAddress: string;
  awbCode: string;
  courierName: string;
  trackingUrl: string;
}): Promise<void> {
  const to = toE164(opts.phone);

  await sendWhatsApp({
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: "bagsafe_booking_confirmed",
      language: { code: "en_IN" },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: opts.bookingCode },
            { type: "text", text: opts.fromAirport },
            { type: "text", text: opts.toAirport },
            { type: "text", text: opts.flightDate },
            { type: "text", text: String(opts.bagsCount) },
            { type: "text", text: String(opts.totalWeight) },
            { type: "text", text: opts.pickupAddress.slice(0, 60) },
            { type: "text", text: opts.deliveryAddress.slice(0, 60) },
            { type: "text", text: opts.awbCode },
            { type: "text", text: opts.courierName },
            { type: "text", text: opts.trackingUrl },
          ],
        },
      ],
    },
  });
}

// ── Message 2: Status update (generic) ───────────────────────────────────────

/**
 * Send a status update message.
 * Uses template `bagsafe_status_update`.
 *
 * Template body:
 * ─────────────────────────────
 * 📦 *BagSafe Update — {{1}}*
 * {{2}}
 * Track live: {{3}}
 * ─────────────────────────────
 */
export async function sendStatusUpdate(opts: {
  phone: string;
  bookingCode: string;
  statusTitle: string;
  statusDescription: string;
  trackingUrl: string;
}): Promise<void> {
  const to = toE164(opts.phone);

  await sendWhatsApp({
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: "bagsafe_status_update",
      language: { code: "en_IN" },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: opts.bookingCode },
            { type: "text", text: `${opts.statusTitle} — ${opts.statusDescription}` },
            { type: "text", text: opts.trackingUrl },
          ],
        },
      ],
    },
  });
}

// ── Message 3: Delivered ──────────────────────────────────────────────────────

/**
 * Uses template `bagsafe_delivered`.
 *
 * Template body:
 * ──────────────────────────────────────────────────
 * 🎉 *Your bags have been delivered!*
 *
 * Booking {{1}} · {{2}} bag(s) delivered to {{3}}.
 *
 * Hope you had a great trip! Rate your experience 👉 {{4}}
 * ──────────────────────────────────────────────────
 */
export async function sendDeliveryConfirmation(opts: {
  phone: string;
  bookingCode: string;
  bagsCount: number;
  deliveryAddress: string;
  ratingUrl: string;
}): Promise<void> {
  const to = toE164(opts.phone);

  await sendWhatsApp({
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: "bagsafe_delivered",
      language: { code: "en_IN" },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: opts.bookingCode },
            { type: "text", text: String(opts.bagsCount) },
            { type: "text", text: opts.deliveryAddress.slice(0, 60) },
            { type: "text", text: opts.ratingUrl },
          ],
        },
      ],
    },
  });
}

// ── Dev helper: send plain text (only works within 24h customer-initiated window) ──

/**
 * Send a free-form text message.
 * NOTE: Only works if the customer messaged BagSafe in the last 24 hours.
 * Use this only in dev/testing; use templates in production.
 */
export async function sendTextMessage(phone: string, text: string): Promise<void> {
  await sendWhatsApp({
    messaging_product: "whatsapp",
    to: toE164(phone),
    type: "text",
    text: { body: text, preview_url: false },
  });
}
