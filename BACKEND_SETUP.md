# BagSafe — Backend Setup Guide

## What Was Built

All files live inside `web/` (the existing Next.js project).

```
web/
├── src/
│   ├── types/
│   │   └── bagsafe.ts              ← Shared TypeScript types (Booking, TrackResponse, etc.)
│   ├── lib/
│   │   ├── supabase.ts             ← Supabase client + helpers
│   │   ├── shopify.ts              ← Shopify Admin + Storefront API clients
│   │   ├── shiprocket.ts           ← Shiprocket API (create order, get AWB, track)
│   │   ├── whatsapp.ts             ← Meta WhatsApp Cloud API (template messages)
│   │   └── pricing.ts              ← Server-side price calculator
│   └── app/
│       └── api/
│           ├── bookings/
│           │   ├── route.ts                 ← POST /api/bookings (create booking)
│           │   └── [id]/checkout/route.ts   ← POST /api/bookings/:id/checkout
│           ├── webhooks/shopify/route.ts    ← POST /api/webhooks/shopify
│           └── track/[code]/route.ts        ← GET /api/track/:code
├── supabase/
│   └── schema.sql                  ← Full Postgres schema + RLS policies
└── .env.local.example              ← All required environment variables
```

---

## Step-by-Step Setup

### 1. Supabase

1. Go to https://supabase.com → New project
2. Open **SQL Editor** → paste contents of `web/supabase/schema.sql` → Run
3. Copy from **Settings → API**:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Shopify

1. In Shopify Admin → **Sales Channels → Headless** → Install → copy Storefront API token
   → `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`

2. **Apps → Develop apps → Create app** → enable Admin API scopes:
   - `read_orders`, `write_orders`
   - `read_draft_orders`, `write_draft_orders`
   - `read_customers`, `write_customers`
   - Install app → copy Admin API token → `SHOPIFY_ADMIN_TOKEN`

3. **Create the service product:**
   - Products → Add product → "BagSafe Pickup Service"
   - Price: ₹1 (actual price set by Draft Order line items)
   - Copy the variant GID (Admin → product URL contains the ID)
   - Set `SHOPIFY_SERVICE_VARIANT_GID`

4. **Register webhooks** (Settings → Notifications → Webhooks):
   | Event           | URL                                         |
   |-----------------|---------------------------------------------|
   | orders/paid     | https://yourdomain.com/api/webhooks/shopify |
   | orders/cancelled| https://yourdomain.com/api/webhooks/shopify |
   | orders/fulfilled| https://yourdomain.com/api/webhooks/shopify |
   
   Copy the HMAC secret → `SHOPIFY_WEBHOOK_SECRET`

5. Set store currency to **INR** (Settings → Store details → Store currency)

### 3. Shiprocket

1. Go to https://app.shiprocket.in → Settings → API → copy email + password
2. Set up a **Pickup Location** matching `SHIPROCKET_PICKUP_LOCATION`
3. Fill all `SHIPROCKET_COMPANY_*` env vars with your BagSafe warehouse address

### 4. WhatsApp Cloud API (Meta)

1. Go to https://developers.facebook.com → Create App → Business
2. Add **WhatsApp** product → API Setup
3. Copy **Phone Number ID** → `WHATSAPP_PHONE_NUMBER_ID`
4. Copy **Temporary/Permanent Access Token** → `WHATSAPP_ACCESS_TOKEN`
5. Register these three message templates in Meta Business Suite:
   - `bagsafe_booking_confirmed` (see `src/lib/whatsapp.ts` for body)
   - `bagsafe_status_update`
   - `bagsafe_delivered`

### 5. .env.local

```bash
cp web/.env.local.example web/.env.local
# fill every value
```

### 6. Install & Run

```bash
cd web
pnpm install        # adds @supabase/supabase-js
pnpm dev
```

---

## Data Flow

```
Customer fills wizard
      ↓
POST /api/bookings → Supabase (status: DRAFT)
      ↓
POST /api/bookings/:id/checkout → Shopify Draft Order → invoiceUrl
      ↓
Customer redirected to Shopify checkout
      ↓  (customer pays)
Shopify fires orders/paid webhook
      ↓
POST /api/webhooks/shopify
  ├── Supabase: status → PAID
  ├── Shiprocket: createOrder → AWB code
  ├── Supabase: store AWB, status → PICKUP_SCHEDULED
  └── WhatsApp: send booking confirmation + AWB to customer
      ↓
Customer visits /track/BS-XXXXXX
      ↓
GET /api/track/[code]
  ├── Supabase: booking + events
  └── Shiprocket: trackByAwb() → live courier scans
```

---

## WhatsApp Template Registration

Register templates at:
https://business.facebook.com → WhatsApp Manager → Message Templates → Create

All templates use language: **English (India)** (`en_IN`).
Template names must exactly match those in `src/lib/whatsapp.ts`.
