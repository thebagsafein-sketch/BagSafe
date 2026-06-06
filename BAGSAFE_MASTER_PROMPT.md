# BagSafe — Master Build Prompt

> A single, end-to-end build prompt for a production-grade, animation-rich, full-stack web application for **BagSafe**, India's airport-to-doorstep excess-luggage forwarding service. Hand this prompt to an AI agent or a senior full-stack team and it should be sufficient to ship the entire product.

---

## 0. ROLE & MISSION

You are simultaneously acting as:

1. **CEO / Product Strategist** — own the product flow, business rules, growth loops, trust signals, and unit economics.
2. **Principal Full-Stack Engineer** — architect and implement a scalable, secure, observable system (web app + driver/agent app + admin console + APIs).
3. **Lead UI/UX & Motion Designer** — translate the BagSafe Figma micro-interaction system into a fluid, premium, animation-rich, accessible experience. Reference: https://www.figma.com/design/yBd611BgcpTRmxTx9GXAyq/Micro-Interaction?node-id=119-996

Your mission: ship **BagSafe** — a fully functional web application that lets a traveler with extra airline luggage book a pickup near the airport, fly light, and receive their bags at their destination address with live tracking, insurance, and zero friction.

Do not ask clarifying questions. Make sensible product calls, document them, and ship.

---

## 1. BUSINESS MODEL (GROUND TRUTH)

**Problem:** Indian travelers routinely carry more than their airline allowance. Excess baggage fees at the counter are punitive (often ₹500–₹1,000/kg). Many travelers also don't want to lug heavy suitcases through their trip.

**Solution:** BagSafe collects excess luggage near the airport, packages it tamper-proof, insures it, and delivers it to the traveler's destination address — for less than airline excess fees.

**Brand promise (verbatim from landing page):**
- 10-minute pickup window
- ₹5,000 insurance per bag
- Tamper-proof, double-layer secure packaging
- Same-day delivery within the same city; 1–7 days outstation
- Live WhatsApp tracking end-to-end

**4-step customer flow:**
1. **Book in 2 minutes** — flight details + estimated weight.
2. **We come to you** — agent meets near the airport, weighs, tags with QR, photo receipt.
3. **You fly light** — bag moves through the BagSafe network.
4. **Doorstep delivery** — to home/hotel/any address in 1–7 days with live tracking.

**Pricing (transparent, all-inclusive):**
- Flat process fee: **₹500**
- Per-kg fee: **₹150/kg** (covers pickup, packaging, ₹5,000 insurance, doorstep delivery)
- Worked examples: 5 kg → ₹1,250 · 10 kg → ₹2,000 · 15 kg → ₹2,750
- No hidden fees. Add-ons (express delivery, extra insurance, fragile handling) priced separately and shown before payment.

**Trust pillars:** tamper-proof seal · double-layer packaging · ₹5K insurance/bag · live WhatsApp tracking · photo evidence at every handoff.

**Target user:** Indian domestic & inbound international travelers, ages 22–55, smartphone-first, WhatsApp-native, price-sensitive but trust-conscious.

**Revenue streams to build for:**
- Per-booking transaction revenue (primary)
- Add-ons: express, fragile, extra insurance, oversize
- B2B / corporate accounts (bulk pricing, monthly invoicing)
- Affiliate/referral fees from travel sites
- White-label API for OTAs and airlines

---

## 2. PRODUCT FLOW (CEO VIEW)

### 2.1 Surfaces to build
| Surface | Audience | Priority |
|---|---|---|
| Marketing landing page | First-time visitor | P0 |
| Customer web app (responsive PWA) | Booker / traveler | P0 |
| Track-My-Bag public page | Booker + recipient | P0 |
| Pickup Agent app (PWA, mobile-first) | Field ops agent | P0 |
| Hub/Warehouse console | Hub operator | P1 |
| Delivery Agent app | Last-mile agent | P0 |
| Admin & Ops dashboard | BagSafe ops, finance, support | P0 |
| Partner/B2B portal | Corporate accounts | P2 |

### 2.2 End-to-end customer journey (state machine)

`DRAFT → QUOTED → PAID → PICKUP_SCHEDULED → AGENT_ASSIGNED → AGENT_EN_ROUTE → AT_PICKUP_POINT → WEIGHED_AND_SEALED → IN_HUB → IN_TRANSIT → OUT_FOR_DELIVERY → DELIVERED → CLOSED`

Branching states: `CANCELLED`, `RESCHEDULED`, `WEIGHT_DISPUTED`, `DAMAGED_CLAIM_OPEN`, `LOST_CLAIM_OPEN`, `REFUNDED`.

Every state transition emits an event → notification fan-out (WhatsApp + SMS + Email + Push + in-app) and a tracking page update.

### 2.3 Pricing engine rules
- `total = 500 + (declared_weight_kg * 150) + addons - discounts + taxes(GST 18%)`
- If actual weighed weight > declared by >1 kg, auto-generate a top-up charge link, sent via WhatsApp, payable in 10 minutes; if unpaid, agent holds pickup and ops is paged.
- Per-kg slab caps (e.g. >30 kg requires manual quote).
- Distance-based surcharge for outstation deliveries beyond same-city radius (configurable).
- Coupon engine: percentage, flat, first-booking, referral, corporate.

### 2.4 Trust & compliance (must-have, not optional)
- KYC at first booking: Aadhaar/Passport (DigiLocker-style flow; store only masked + hash).
- Prohibited-items declaration with checkbox + e-signature; legal disclaimer.
- Tamper-proof seal photographed at pickup, before transit, at hub-in, hub-out, and delivery. SHA-256 hash of each photo stored.
- Per-bag QR code = the source of truth; every scan = an immutable event.
- Insurance claim flow with SLA: open → docs → assessment → payout in ≤7 days.
- Cancellation / refund policy enforced by engine (full refund before agent assignment, partial after, none post-pickup).

### 2.5 Growth loops
- Referral program (referrer gets ₹200 credit, referee gets ₹200 off first booking).
- Post-delivery rating (NPS) → if ≥9, prompt share-to-WhatsApp/Instagram with auto-generated card.
- Airline-partnership banner inside booking flow.
- B2B sign-up CTA inside footer.

---

## 3. ARCHITECTURE (FULL-STACK ENGINEER VIEW)

### 3.1 Tech stack (opinionated, ship-ready)

**Frontend (web + PWA):**
- **Next.js 15** (App Router, RSC, Server Actions) + **TypeScript (strict)**
- **TailwindCSS** + **shadcn/ui** for primitives
- **Framer Motion** for page/element animation; **GSAP + ScrollTrigger** for scroll-driven hero & section reveals; **Lottie** for icon micro-interactions; **Lenis** for buttery smooth scroll
- **React Hook Form** + **Zod** for forms & validation
- **TanStack Query** for server state; **Zustand** for client state
- **next-intl** for i18n (en, hi at launch; hooks for ta, te, bn, mr later)
- **next-pwa** for installable PWA + offline shells for agent apps

**Backend:**
- **Node.js 20 + NestJS** (modular monolith → ready to split) OR **Next.js Route Handlers + tRPC** if team prefers single repo. Default to NestJS for clean domain separation.
- **PostgreSQL 16** (primary store) + **Prisma** ORM
- **Redis** for queues, sessions, rate limits, hot reads
- **BullMQ** for background jobs (notifications, image processing, payment webhooks, claim SLAs)
- **S3-compatible storage** (AWS S3 / Cloudflare R2) for photos, signed URLs only
- **Meilisearch** for tracking-id / order lookup
- **WebSockets** (Socket.IO) for live tracking; fallback to SSE

**Auth:**
- **NextAuth.js / Auth.js** with: Email magic link, Google OAuth, Phone OTP (MSG91 / Twilio Verify), and WhatsApp OTP (Meta Cloud API).
- JWT (short) + Refresh (rotated, httpOnly) + device sessions table.
- Role-based access: `customer`, `pickup_agent`, `delivery_agent`, `hub_op`, `ops_admin`, `finance`, `super_admin`.
- Step-up auth (re-OTP) for high-value actions: refund, address change after pickup, KYC update.
- 2FA TOTP for all internal roles.

**Payments (India-first, global-ready):**
- Primary: **Razorpay** (UPI, cards, netbanking, wallets, EMI, UPI AutoPay for B2B).
- Secondary: **Stripe** (international cards for inbound travelers).
- COD disabled by default (cargo risk); B2B invoicing via Razorpay Invoices.
- Webhook-driven reconciliation; idempotent payment intents keyed on `booking_id + attempt`.
- Refund engine with policy rules + audit trail.
- PCI: never touch raw card data, only tokenized handles.

**Communications:**
- **WhatsApp Cloud API** (Meta) for OTP, booking confirmations, live status, delivery PIN, ratings.
- **MSG91** for transactional SMS fallback.
- **Resend / SES** for email (receipts, invoices, claim docs).
- **OneSignal** or native Web Push for browser/PWA push.

**Maps & Geo:**
- **Google Maps Platform** — Places Autocomplete (address), Distance Matrix (pricing), Directions (driver routes), Geocoding, Live ETA.
- Airport geofences hand-defined per metro.

**Tracking:**
- Driver app posts GPS every 10s while on-job → Redis stream → Socket.IO room per booking → customer page.
- ETA recomputed every 30s via Distance Matrix; cached.

**Observability:**
- **Sentry** (errors), **PostHog** (product analytics + session replay, masked PII), **OpenTelemetry → Grafana/Tempo/Loki**, structured logs (pino).
- Uptime: BetterStack.

**Infra & DevOps:**
- **Docker** + **Docker Compose** (local) / **AWS ECS Fargate** or **Render** (prod).
- **GitHub Actions** CI: lint → typecheck → test → e2e (Playwright) → build → deploy.
- **Vercel** for the marketing site / Next.js front; backend on ECS/Render.
- **Terraform** for infra-as-code.
- Secrets via Doppler or AWS Secrets Manager.

**Security baseline:**
- OWASP Top 10 hardened (helmet, CSP, HSTS, sane CORS).
- Rate limiting per IP + per user on auth and booking endpoints.
- Input validation with Zod on every route; output schema validation.
- Audit log table for every admin/agent action.
- PII encryption at rest (column-level for Aadhaar last-4, phone).
- DPDP Act 2023 compliance: consent log, data export, deletion request flow.

### 3.2 Data model (core tables)

`users · customer_profiles · agent_profiles · kyc_documents · addresses · flights · bookings · booking_items (bag-level) · quotes · payments · refunds · coupons · referrals · waypoints (GPS stream) · events (state machine log) · photos · seals · claims · notifications · ratings · audit_logs · corporate_accounts · invoices · zones · pricing_rules · feature_flags`.

Every booking has 1..N bags; every bag has its own QR, weight, dimensions, seal chain, photo chain.

### 3.3 Public API (versioned `/v1`)
REST + OpenAPI 3.1 generated; tRPC for internal Next.js calls. Key endpoints:

```
POST   /v1/auth/otp/start          POST   /v1/auth/otp/verify
POST   /v1/bookings                GET    /v1/bookings/:id
POST   /v1/bookings/:id/quote      POST   /v1/bookings/:id/pay
POST   /v1/bookings/:id/cancel     POST   /v1/bookings/:id/reschedule
GET    /v1/track/:publicCode       (no-auth public tracking)
WS     /v1/track/:publicCode/live
POST   /v1/agent/jobs/:id/accept   POST   /v1/agent/jobs/:id/arrive
POST   /v1/agent/jobs/:id/weigh    POST   /v1/agent/jobs/:id/seal
POST   /v1/agent/jobs/:id/photo    POST   /v1/agent/jobs/:id/handoff
POST   /v1/claims                  GET    /v1/claims/:id
POST   /v1/webhooks/razorpay       POST   /v1/webhooks/whatsapp
```

---

## 4. FEATURE BACKLOG (P0 → P2)

### P0 (must ship for launch)
- Marketing landing page (animation-rich, exact Figma fidelity).
- Auth: phone OTP + WhatsApp OTP + Google + email magic link.
- KYC capture + storage + verification queue.
- Multi-bag booking wizard (flight info → bags & weight → pickup point & time → review → pay).
- Pricing engine + coupon code + GST + transparent breakdown.
- Razorpay checkout (UPI/cards/netbanking) + webhook + receipt.
- Pickup-agent PWA: jobs list, accept, navigate, arrive, weigh, photograph, seal, top-up link, handoff to hub.
- Hub console: scan-in, scan-out, manifest.
- Delivery-agent PWA: jobs list, navigate, OTP-on-delivery, photograph, mark delivered.
- Live tracking page (public, by booking code): timeline + map + ETA + photos at each step + WhatsApp deep-link.
- Notifications: WhatsApp (primary) + SMS (fallback) + Email receipt + browser push.
- Customer dashboard: upcoming, history, addresses, KYC status, claims, invoices, referrals.
- Admin dashboard: bookings, payments, refunds, KYC queue, claims, agent roster, zones, pricing rules, coupons, feature flags, audit log.
- Insurance claim flow (file → docs → review → payout).
- Cancellation/refund policy enforced in code.
- Ratings & NPS post-delivery.
- i18n (en + hi).

### P1
- Express delivery add-on, fragile handling add-on, extra insurance add-on.
- Referral program with shareable code + tracker.
- Wallet & credits.
- Multi-stop deliveries (pickup once, deliver to multiple addresses).
- Recipient-facing tracking with delivery OTP regeneration.
- B2B/corporate portal: bulk bookings, monthly invoice, account manager.
- Live chat (Intercom/Crisp) + AI assistant (FAQ + status lookup).
- A/B testing framework (PostHog feature flags).
- SEO landing pages per route (BLR↔BOM, DEL↔GOA, etc.).
- Email/WhatsApp drip onboarding.

### P2
- White-label API for OTAs.
- iOS/Android native apps (React Native + shared design tokens).
- AI weight estimator from photo.
- Smart locker / kiosk handoff at airports.
- Dynamic pricing by demand.
- Carbon-offset toggle.

---

## 5. UI / UX — DESIGN & MOTION (DESIGN LEAD VIEW)

### 5.1 Brand system
- **Primary:** Indigo/Violet `#5B47FF` (from BagSafe seal in reference imagery).
- **Secondary:** Deep Navy `#0E1235` for surfaces; soft lavender `#EEEAFF` for tints.
- **Accent:** Lime `#C8FF6B` for trust ticks and success.
- **Type:** `Inter` for UI, `Söhne` or `General Sans` for display, `JetBrains Mono` for tracking IDs.
- **Radius:** 16px default; 24px on hero cards; 999 on pills.
- **Elevation:** soft shadows with violet tint, not grey.
- **Iconography:** Lucide + custom Lottie for: shield-check, bag-tag, seal, map-pin, plane.

### 5.2 Landing page (high-fidelity build)

Sections in order — each with the prescribed motion:

1. **Sticky nav** — logo, How it Works, Pricing, Track My Bag, Book Now (primary). On scroll: morphs to compact pill with blurred glass background (animated).
2. **Hero** — headline "Stuck with extra luggage?" with split-line stagger reveal, sub "We'll pick them up and deliver them home — cheaper than the airline." Right side: parallax composition of a plane overhead through architectural curves (use the provided hero image with a subtle GSAP parallax + grain overlay). Two CTAs: `Book Now` (filled, magnetic hover, ripple on click), `See Pricing` (ghost).
3. **Trust ribbon** — 4 chips animate in on scroll: 10-Min Pickup · ₹5,000 Insurance · Secure Packaging · Same-day same-city. Each chip has a tiny Lottie icon that plays on hover.
4. **How it works (4 steps)** — vertical scroll-pinned section. As the user scrolls, a violet progress rail fills; each step card slides in from the side, a Lottie illustrates the step, and the previous card softly recedes. On mobile: horizontal carousel with snap.
5. **Pricing** — three cards (5kg / 10kg / 15kg) with shared layout transition; hovering one lifts it and reveals the per-line breakdown (₹500 process + ₹X for weight). A weight slider at the top recomputes all three live with spring-animated numbers (use Framer Motion `animate` on number tweens).
6. **Safety & trust** — 4 pillars (tamper-proof, double-layer, insurance, live tracking) with the provided box-with-seal and bubble-wrap images; on scroll, the seal sticker "stamps" onto the box (rotate + scale + slight bounce), and bubble wrap reveals via clip-path.
7. **Live tracking teaser** — phone mockup showing the live tracking UI (use the provided phone-with-suitcase-hologram image); on hover, the holographic suitcase rotates subtly and the route line draws (SVG `stroke-dashoffset` animation).
8. **Testimonials** — Marquee row, pause on hover, 6–8 cards.
9. **FAQ** — accordion with smooth height animation and chevron rotation.
10. **Footer CTA** — full-bleed gradient with `Book My Pickup` magnetic button, then footer with links, socials, legal, app-store badges (placeholders).

### 5.3 Motion principles
- Spring physics defaults: `stiffness: 260, damping: 26`.
- Stagger reveals: `0.06s` between children.
- Respect `prefers-reduced-motion` — collapse all motion to opacity-only fades.
- Page transitions: shared-layout for booking wizard; cross-fade for marketing routes.
- Cursor: subtle magnetic cursor on desktop over interactive elements; never blocks click targets.
- Loading: skeletons with shimmer; never spinners on data-heavy views.
- Toasts: slide-up + spring; auto-dismiss with progress bar.

### 5.4 Booking wizard UX
- 4-step wizard with animated progress dots; back navigation preserves form state.
- Real-time price calculation panel (sticky on desktop, bottom sheet on mobile) — updates with each input via Framer Motion number tweens.
- Inline validation; field-level shake on error; success ticks with Lottie.
- Address picker: Google Places autocomplete with map preview and pin drag to refine.
- Time-slot picker: chips, the next 3 chip slots animate a glow to indicate availability.
- Review screen: card flip animation to confirm.
- Payment: Razorpay sheet; on success, a fullscreen confetti + receipt slides up.

### 5.5 Live tracking page
- Top: bag preview card (QR, photo, weight, current state badge).
- Middle: full-width map with animated polyline draw of route so far; agent marker with subtle pulsing aura.
- Right (desktop) / below (mobile): vertical timeline of events with photos; the active event glows; past events fade slightly.
- ETA counter ticks down with spring; if delayed, color shifts amber and a reassurance message animates in.
- Floating "Chat on WhatsApp" FAB (magnetic).

### 5.6 Accessibility
- WCAG 2.2 AA. Color contrast verified.
- Full keyboard nav; visible focus rings (violet, 2px).
- ARIA on all custom controls.
- Screen-reader live regions for status changes on tracking page.
- Forms: explicit labels, errors associated, autocomplete tokens set.

### 5.7 Performance budgets
- LCP < 2.0s on 4G, CLS < 0.05, INP < 200ms.
- Route JS budget: < 180 KB gz on marketing pages, < 250 KB gz on app routes.
- Images: AVIF/WebP, `next/image`, blurDataURL, lazy below the fold.
- Defer all third-party scripts; analytics loaded after idle.

---

## 6. CONTENT LOCK (USE VERBATIM)

```
Nav: How it Works · Pricing · Track My Bag · Book Now

Hero H1: Stuck with extra luggage?
Hero Sub: We'll pick them up and deliver them home — cheaper than the airline.
CTAs: Book Now · See Pricing

Trust chips: 10 Min Pickup · ₹5,000 Insurance · Secure Packaging · Same day same city delivery

Section title: From check-in stress to zero worries — in 4 steps.

Step 1 — Book in 2 minutes
Tell us your flight details and how much extra you're carrying. We'll handle everything from here.

Step 2 — We come to you
Our team meets you at a convenient spot near the airport, weighs your bags, tags them, and gives you a photo receipt on the spot.

Step 3 — You Fly Light
Before you reach your destination, we move your luggage through our secure network.

Step 4 — Your bags arrive at your door
We deliver to your home, hotel, or any address within 1–7 days, with live WhatsApp tracking the whole way.

CTA: Book My Pickup

Pricing title: Simple pricing. No surprises.
Pricing sub: One flat ₹500 process fee + just ₹150/kg — pickup, packaging & insurance included.

Cards:
  5 KG  → ₹1,250  · All inclusive
  10 KG → ₹2,000  · All inclusive
  15 KG → ₹2,750  · All inclusive

Disclaimer: Every booking includes: pickup from your location · secure packaging · ₹5,000 insurance · doorstep delivery. No hidden charges, ever.

Safety title: Your bags are in safe hands
Safety sub: We treat every bag like it's our own
Pillars: Tamper-proof Sealing · Double-Layer Packaging · ₹5,000 Insurance per bag · Live WhatsApp Tracking
```

---

## 7. ACCEPTANCE CRITERIA (DEFINITION OF DONE)

A traveler must be able to, in one sitting:
1. Land on the marketing page on mobile 4G and see the hero in <2s with smooth animations.
2. Tap **Book Now**, sign in with WhatsApp OTP, complete KYC, fill flight + bag + address details, see a live transparent price.
3. Pay via UPI through Razorpay, receive WhatsApp + email confirmation within 10s.
4. Watch a pickup agent appear on the live map, see ETA, receive an arrival notification.
5. View weighing, photo receipt, and seal photos on the booking page.
6. Track the bag through hub → transit → out-for-delivery → delivered, with photos at each step.
7. Rate the experience; if low-rated, auto-open a support thread.

An ops admin must be able to:
1. See every booking, payment, agent, bag, claim, in real time.
2. Manually override a state, refund, reassign an agent, freeze a coupon — every action audit-logged.
3. Configure pricing rules, zones, hubs, coupons, feature flags without a deploy.

An agent must be able to, on a budget Android phone, fully complete a job offline-first (queued events sync when back online).

---

## 8. DELIVERABLES & REPO LAYOUT

```
/apps
  /web              Next.js marketing + customer app + tracking
  /agent            PWA for pickup/delivery agents
  /admin            Internal ops dashboard (Next.js)
  /api              NestJS backend
/packages
  /ui               Shared design system (shadcn + tokens + Lottie wrappers)
  /motion           Reusable Framer Motion variants & GSAP helpers
  /sdk              Generated TS SDK from OpenAPI
  /config           ESLint, TS, Tailwind, Prettier presets
  /db               Prisma schema + migrations + seed
/infra
  /terraform        AWS infra
  /docker           Compose files
/docs
  ARCHITECTURE.md · API.md · RUNBOOK.md · SECURITY.md · DESIGN.md
```

Required artifacts: README with one-command bootstrap (`pnpm i && pnpm dev`), seeded demo data (a sample customer, two bookings in different states, an agent login), Storybook for the UI package, Postman/Insomnia collection generated from OpenAPI, Playwright e2e suite covering the golden path above, Lighthouse CI gating PRs.

---

## 9. GUARDRAILS WHILE BUILDING

- **Don't ship features the business model doesn't need yet** — no chat, no native app, no AI weight estimator in P0.
- **Don't fake data on tracking** — every event on the public page must be backed by a real DB event row.
- **Never store raw card data, raw Aadhaar, or full passport scans** — tokenize or hash.
- **Every money calculation runs server-side** — the client only displays.
- **Every webhook is idempotent and signed** — verify Razorpay & Meta signatures before processing.
- **Every animation respects `prefers-reduced-motion`** — collapse to fades.
- **Every form is keyboard-completable.**
- **Every error has a user-friendly message and a Sentry breadcrumb.**

---

## 10. EXECUTION ORDER (RECOMMENDED 6-WEEK PLAN)

- **Week 1** — Design tokens, UI package, marketing landing page (pixel-perfect, animation complete), deployed to Vercel.
- **Week 2** — Auth, KYC, customer dashboard shell, DB schema, NestJS API skeleton, OpenAPI.
- **Week 3** — Booking wizard, pricing engine, Razorpay integration, receipts, WhatsApp confirmation.
- **Week 4** — Pickup-agent PWA, hub console, state machine, public tracking page with live map.
- **Week 5** — Delivery-agent PWA, ratings, claims, refunds, admin dashboard.
- **Week 6** — Hardening: Playwright e2e, Lighthouse, Sentry, load test, security review, soft launch on one airport.

---

## 11. NOW — BUILD IT

Initialize the monorepo, generate the database schema, scaffold all four apps, implement the marketing page to Figma fidelity first (so the founder can demo), then build outward feature by feature in the order above. At every step, commit working code with passing CI. When in doubt, decide for the customer's clarity, the agent's speed, and the ops team's audit trail — in that order.

Ship BagSafe.
