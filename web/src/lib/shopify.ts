/**
 * BagSafe — Shopify API clients
 *
 * Exports:
 *  - `shopifyStorefront(query, vars)` — public Storefront API (GraphQL)
 *  - `shopifyAdmin(query, vars)`      — private Admin API (GraphQL)
 *  - `createDraftOrder(booking)`      — creates a Shopify Draft Order for the booking
 *  - `completeDraftOrder(id)`         — marks draft order as paid (for testing)
 */

import type { Booking } from "@/types/bagsafe";

const STORE = process.env.SHOPIFY_STORE_DOMAIN!;
const ADMIN_TOKEN = process.env.SHOPIFY_ADMIN_TOKEN!;
const STOREFRONT_TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN!;
const API_VERSION = process.env.SHOPIFY_API_VERSION ?? "2025-01";

// ── Base fetchers ─────────────────────────────────────────────────────────────

/** Shopify Admin API — GraphQL */
async function shopifyAdmin<T = unknown>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const res = await fetch(
    `https://${STORE}/admin/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": ADMIN_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error(`Shopify Admin API error ${res.status}: ${await res.text()}`);
  }

  const json = (await res.json()) as { data?: T; errors?: unknown[] };
  if (json.errors?.length) {
    throw new Error(`Shopify Admin GraphQL error: ${JSON.stringify(json.errors)}`);
  }
  return json.data as T;
}

/** Shopify Storefront API — GraphQL (public, browser-safe) */
async function shopifyStorefront<T = unknown>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const res = await fetch(
    `https://${STORE}/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error(`Shopify Storefront API error ${res.status}: ${await res.text()}`);
  }

  const json = (await res.json()) as { data?: T; errors?: unknown[] };
  if (json.errors?.length) {
    throw new Error(`Shopify Storefront GraphQL error: ${JSON.stringify(json.errors)}`);
  }
  return json.data as T;
}

// ── Draft Order ───────────────────────────────────────────────────────────────

export interface ShopifyDraftOrder {
  id: string;           // GID e.g. gid://shopify/DraftOrder/123456
  name: string;         // e.g. #D1
  invoiceUrl: string;   // Shopify-hosted checkout URL
  status: string;
}

/**
 * Create a Shopify Draft Order for a BagSafe booking.
 *
 * We model the service as line items so the Shopify invoice shows a clean
 * breakdown to the customer. All amounts are in INR (Shopify uses the store
 * currency — set store currency to INR in Shopify Admin → Settings → Store details).
 *
 * After creation, the customer is redirected to `invoiceUrl` which is Shopify's
 * hosted checkout. On payment, Shopify fires the `orders/paid` webhook.
 */
export async function createDraftOrder(booking: Booking): Promise<ShopifyDraftOrder> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://bagsafe.in";

  // Build human-readable line items
  const lineItems = [
    {
      title: "BagSafe Process Fee",
      quantity: 1,
      price: "500.00",
      taxable: true,
    },
    {
      title: `Weight Charge (${booking.totalWeight} kg × ₹150)`,
      quantity: booking.totalWeight,
      price: "150.00",
      taxable: true,
    },
    ...(booking.express
      ? [{ title: "Express Delivery", quantity: 1, price: "300.00", taxable: true }]
      : []),
    ...booking.bags
      .filter((b) => b.fragile)
      .map(() => ({
        title: "Fragile Handling",
        quantity: 1,
        price: "150.00",
        taxable: true,
      })),
  ];

  // Custom attributes — these become order metafields/note_attributes
  // so our webhook handler can look up the Supabase booking
  const noteAttributes = [
    { key: "bagsafe_booking_id", value: booking.id },
    { key: "bagsafe_booking_code", value: booking.bookingCode },
    { key: "pnr", value: booking.pnr ?? "" },
    { key: "from_airport", value: booking.fromAirport },
    { key: "to_airport", value: booking.toAirport },
    { key: "flight_date", value: booking.flightDate },
    { key: "bags_count", value: String(booking.bags.length) },
    { key: "total_weight_kg", value: String(booking.totalWeight) },
    { key: "pickup_address", value: booking.pickupAddress },
    { key: "delivery_address", value: booking.deliveryAddress },
    { key: "express", value: booking.express ? "yes" : "no" },
    { key: "customer_phone", value: booking.customerPhone },
  ];

  const mutation = /* GraphQL */ `
    mutation DraftOrderCreate($input: DraftOrderInput!) {
      draftOrderCreate(input: $input) {
        draftOrder {
          id
          name
          invoiceUrl
          status
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const data = await shopifyAdmin<{
    draftOrderCreate: {
      draftOrder: ShopifyDraftOrder;
      userErrors: { field: string[]; message: string }[];
    };
  }>(mutation, {
    input: {
      lineItems,
      note: `BagSafe booking ${booking.bookingCode} — ${booking.fromAirport} → ${booking.toAirport} on ${booking.flightDate}`,
      noteAttributes,
      // Apply GST 18% tax via Shopify tax rates (configure tax in Shopify Admin → Settings → Taxes)
      // OR pass taxExempt: false and rely on Shopify's auto tax
      taxExempt: false,
      // Set the customer email for receipt
      email: booking.customerEmail ?? undefined,
      shippingAddress: {
        address1: booking.deliveryAddress,
        country: "India",
      },
      // Redirect back to BagSafe after payment
      // (Note: invoice redirect URL is set via Shopify Admin → Draft Orders settings
      //  or passed as `invoiceEmailTemplateId`. For now, customers click "Return to store".)
    },
  });

  const { draftOrder, userErrors } = data.draftOrderCreate;
  if (userErrors.length > 0) {
    throw new Error(`Draft order creation failed: ${userErrors.map((e) => e.message).join(", ")}`);
  }

  return draftOrder;
}

// ── Fetch order details by GID ────────────────────────────────────────────────

export interface ShopifyOrder {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  totalPriceSet: { shopMoney: { amount: string; currencyCode: string } };
  displayFinancialStatus: string;
  noteAttributes: { name: string; value: string }[];
  createdAt: string;
}

export async function getShopifyOrder(orderId: string): Promise<ShopifyOrder> {
  const query = /* GraphQL */ `
    query GetOrder($id: ID!) {
      order(id: $id) {
        id
        name
        email
        phone
        totalPriceSet { shopMoney { amount currencyCode } }
        displayFinancialStatus
        noteAttributes { name value }
        createdAt
      }
    }
  `;

  const data = await shopifyAdmin<{ order: ShopifyOrder }>(query, { id: orderId });
  return data.order;
}

// ── Webhook HMAC verification ─────────────────────────────────────────────────

import { createHmac, timingSafeEqual } from "crypto";

/**
 * Verify the HMAC signature on an incoming Shopify webhook.
 * Call this at the top of every webhook route handler.
 *
 * @param body  Raw request body (Buffer or string)
 * @param hmacHeader  Value of the `X-Shopify-Hmac-Sha256` header
 */
export function verifyShopifyWebhook(body: string | Buffer, hmacHeader: string): boolean {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET!;
  const digest = createHmac("sha256", secret).update(body).digest("base64");
  // Timing-safe comparison
  try {
    const a = Buffer.from(digest);
    const b = Buffer.from(hmacHeader);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export { shopifyAdmin, shopifyStorefront };
