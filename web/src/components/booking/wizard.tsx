"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { ArrowLeft, ArrowRight, CheckCircle, Airplane, Suitcase, MapTrifold, CreditCard } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const BASE = 500;
const PER_KG = 150;

type Bag = { id: string; weight: number; fragile: boolean };

type State = {
  step: 0 | 1 | 2 | 3 | 4;
  pnr: string;
  from: string;
  to: string;
  date: string;
  bags: Bag[];
  pickup: string;
  dropoff: string;
  express: boolean;
  name: string;
  phone: string;
  bookingCode: string;
};

const steps = [
  { id: 0, title: "Flight",   icon: Airplane },
  { id: 1, title: "Bags",     icon: Suitcase },
  { id: 2, title: "Pickup",   icon: MapTrifold },
  { id: 3, title: "Pay",      icon: CreditCard },
] as const;

export function BookingWizard() {
  const [s, setS] = useState<State>({
    step: 0,
    pnr: "",
    from: "BLR",
    to: "BOM",
    date: "",
    bags: [{ id: "1", weight: 10, fragile: false }],
    pickup: "",
    dropoff: "",
    express: false,
    name: "",
    phone: "",
    bookingCode: "",
  });

  const totalWeight = useMemo(
    () => s.bags.reduce((a, b) => a + b.weight, 0),
    [s.bags],
  );
  const fragileCount = s.bags.filter((b) => b.fragile).length;
  const subtotal = BASE + totalWeight * PER_KG + (s.express ? 300 : 0) + fragileCount * 150;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const go = (n: 1 | -1) =>
    setS((p) => ({ ...p, step: Math.max(0, Math.min(4, p.step + n)) as State["step"] }));

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-8">
      {/* Left — wizard */}
      <div>
        <Stepper current={s.step} />

        <div className="mt-8 card p-6 md:p-10 min-h-[420px]">
          <AnimatePresence mode="wait" initial={false}>
            {s.step === 0 && (
              <Frame key="flight">
                <Header eyebrow="Step 1 · Flight" title="When are you flying?" />
                <FlightForm s={s} setS={setS} />
              </Frame>
            )}
            {s.step === 1 && (
              <Frame key="bags">
                <Header eyebrow="Step 2 · Bags" title="What are we picking up?" />
                <BagsForm s={s} setS={setS} />
              </Frame>
            )}
            {s.step === 2 && (
              <Frame key="pickup">
                <Header eyebrow="Step 3 · Locations" title="Where, and where to?" />
                <PickupForm s={s} setS={setS} />
              </Frame>
            )}
            {s.step === 3 && (
              <Frame key="pay">
                <Header eyebrow="Step 4 · Pay" title="Review & pay" />
                <PayForm s={s} setS={setS} total={total} onPaid={(code) => setS((p) => ({ ...p, step: 4, bookingCode: code }))} />
              </Frame>
            )}
            {s.step === 4 && (
              <Frame key="done">
                <DoneScreen bookingCode={s.bookingCode} />
              </Frame>
            )}
          </AnimatePresence>
        </div>

        {/* Footer nav */}
        {s.step < 4 && (
          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => go(-1)}
              disabled={s.step === 0}
              className={cn(s.step === 0 && "opacity-30 pointer-events-none")}
            >
              <ArrowLeft size={16} weight="bold" /> Back
            </Button>
            <Button onClick={() => go(1)} disabled={s.step === 3}>
              {s.step === 3 ? "Pay ₹" + total.toLocaleString("en-IN") : "Continue"} <ArrowRight size={16} weight="bold" />
            </Button>
          </div>
        )}
      </div>

      {/* Right — sticky price */}
      <aside className="lg:sticky lg:top-28 h-fit">
        <PricePanel s={s} subtotal={subtotal} gst={gst} total={total} totalWeight={totalWeight} fragileCount={fragileCount} />
      </aside>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Header({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-7">
      <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft">{eyebrow}</div>
      <h2 className="mt-2 font-display text-3xl md:text-4xl tracking-[-0.025em]">{title}</h2>
    </div>
  );
}

function Stepper({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2 md:gap-3">
      {steps.map((st, i) => {
        const done = i < current;
        const active = i === current;
        const Icon = st.icon;
        return (
          <div key={st.id} className="flex-1 flex items-center gap-2 md:gap-3">
            <motion.div
              animate={{
                backgroundColor: done ? "#4F2BFF" : active ? "#0B0B10" : "#ffffff",
                color: done || active ? "#F6F4EE" : "#6F6F7B",
                borderColor: done || active ? "transparent" : "rgba(11,11,16,0.12)",
              }}
              className="size-10 rounded-full border grid place-items-center font-mono text-sm"
            >
              {done ? <CheckCircle size={20} weight="fill" /> : <Icon size={18} weight="bold" />}
            </motion.div>
            <div className="hidden md:block">
              <div className="text-[10px] font-mono uppercase tracking-wider text-ink-soft">Step {i + 1}</div>
              <div className={cn("text-sm font-medium", active ? "text-ink" : "text-ink-soft")}>{st.title}</div>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 h-px bg-line-strong relative overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ scaleX: done ? 1 : 0 }}
                  style={{ transformOrigin: "0 50%" }}
                  className="absolute inset-0 bg-brand"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function FlightForm({ s, setS }: { s: State; setS: (f: (p: State) => State) => void }) {
  return (
    <div className="grid gap-5">
      <Field label="PNR / Booking ID (optional)" hint="We'll pre-fill your route if found.">
        <input
          value={s.pnr}
          onChange={(e) => setS((p) => ({ ...p, pnr: e.target.value.toUpperCase() }))}
          placeholder="e.g. 6E-A1B2C3"
          className="input"
        />
      </Field>
      <div className="grid md:grid-cols-3 gap-4">
        <Field label="From">
          <select value={s.from} onChange={(e) => setS((p) => ({ ...p, from: e.target.value }))} className="input">
            {["BLR", "DEL", "BOM", "HYD", "MAA"].map((a) => <option key={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="To">
          <select value={s.to} onChange={(e) => setS((p) => ({ ...p, to: e.target.value }))} className="input">
            {["BOM", "BLR", "DEL", "HYD", "MAA", "GOI", "COK", "PNQ"].map((a) => <option key={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="Flight date">
          <input type="date" value={s.date} onChange={(e) => setS((p) => ({ ...p, date: e.target.value }))} className="input" />
        </Field>
      </div>
      <FormStyles />
    </div>
  );
}

function BagsForm({ s, setS }: { s: State; setS: (f: (p: State) => State) => void }) {
  const addBag = () =>
    setS((p) => ({ ...p, bags: [...p.bags, { id: String(p.bags.length + 1), weight: 8, fragile: false }] }));
  const removeBag = (id: string) =>
    setS((p) => ({ ...p, bags: p.bags.filter((b) => b.id !== id) }));
  const updateBag = (id: string, patch: Partial<Bag>) =>
    setS((p) => ({ ...p, bags: p.bags.map((b) => (b.id === id ? { ...b, ...patch } : b)) }));

  return (
    <div className="grid gap-4">
      {s.bags.map((b, i) => (
        <motion.div
          key={b.id}
          layout
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="rounded-2xl border border-line p-5 bg-surface-3/60"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Bag {i + 1}</div>
            {s.bags.length > 1 && (
              <button onClick={() => removeBag(b.id)} className="text-xs text-rose hover:underline">remove</button>
            )}
          </div>
          <div className="grid sm:grid-cols-[1fr_auto] gap-5 items-end">
            <div>
              <div className="flex items-baseline justify-between mb-1">
                <label className="text-sm text-ink-soft">Estimated weight</label>
                <span className="font-display text-2xl font-semibold">{b.weight} kg</span>
              </div>
              <input
                type="range" min={1} max={30} value={b.weight}
                onChange={(e) => updateBag(b.id, { weight: Number(e.target.value) })}
                className="w-full accent-brand"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm select-none">
              <input
                type="checkbox" checked={b.fragile}
                onChange={(e) => updateBag(b.id, { fragile: e.target.checked })}
                className="size-4 accent-brand"
              />
              Fragile <span className="text-ink-soft text-xs">(+₹150)</span>
            </label>
          </div>
        </motion.div>
      ))}
      <button onClick={addBag} className="mt-2 text-sm font-medium text-brand hover:underline w-fit">
        + Add another bag
      </button>
    </div>
  );
}

function PickupForm({ s, setS }: { s: State; setS: (f: (p: State) => State) => void }) {
  return (
    <div className="grid gap-5">
      <Field label="Pickup point" hint="Anywhere within 5 km of the airport.">
        <input
          value={s.pickup}
          onChange={(e) => setS((p) => ({ ...p, pickup: e.target.value }))}
          placeholder="e.g. Kempegowda Intl. Airport, Terminal 1 kerbside"
          className="input"
        />
      </Field>
      <Field label="Delivery address">
        <textarea
          value={s.dropoff}
          onChange={(e) => setS((p) => ({ ...p, dropoff: e.target.value }))}
          placeholder="Home / hotel / office — full address with PIN"
          rows={3}
          className="input"
        />
      </Field>
      <label className="flex items-center justify-between rounded-2xl border border-line p-5 bg-surface-3/60">
        <div>
          <div className="font-medium">Express delivery</div>
          <div className="text-sm text-ink-soft">Same-day same-city, priority routing.</div>
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <span className="font-display text-lg">+ ₹300</span>
          <input
            type="checkbox" checked={s.express}
            onChange={(e) => setS((p) => ({ ...p, express: e.target.checked }))}
            className="size-5 accent-brand"
          />
        </label>
      </label>
      <FormStyles />
    </div>
  );
}

function PayForm({
  s, setS, total, onPaid,
}: {
  s: State; setS: (f: (p: State) => State) => void; total: number; onPaid: (code: string) => void;
}) {
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  const pay = async () => {
    if (!s.name.trim() || !s.phone.trim()) {
      setPayError("Please enter your name and phone number.");
      return;
    }
    setPayError(null);
    setPaying(true);

    try {
      // ── Step 1: Create booking in Supabase ────────────────────────────
      const createRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pnr: s.pnr || undefined,
          fromAirport: s.from,
          toAirport: s.to,
          flightDate: s.date,
          bags: s.bags,
          pickupAddress: s.pickup,
          deliveryAddress: s.dropoff,
          express: s.express,
          customerName: s.name,
          customerPhone: s.phone,
        }),
      });

      if (!createRes.ok) {
        const err = await createRes.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error ?? "Failed to create booking");
      }

      const { bookingId, bookingCode } = await createRes.json();

      // ── Step 2: Create Shopify checkout ───────────────────────────────
      const checkoutRes = await fetch(`/api/bookings/${bookingId}/checkout`, {
        method: "POST",
      });

      if (!checkoutRes.ok) {
        const err = await checkoutRes.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error ?? "Failed to create checkout");
      }

      const { checkoutUrl } = await checkoutRes.json();

      // ── Step 3: Confetti → redirect or success screen ────────────────
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 }, colors: ["#4F2BFF", "#8B5CFF", "#E8FF5C", "#0B0B10"] });
      await new Promise((r) => setTimeout(r, 600));

      if (checkoutUrl === "__DEV_SUCCESS__") {
        // Dev mock: skip Shopify redirect, show success screen directly
        onPaid(bookingCode);
        return;
      }

      // Production: redirect to Shopify-hosted checkout
      window.location.href = checkoutUrl;
      onPaid(bookingCode);
    } catch (err) {
      // Use console.warn (not console.error) to avoid triggering the Next.js dev overlay.
      // The error is already surfaced inline via setPayError below.
      console.warn("Payment error:", err);
      setPayError(err instanceof Error ? err.message : "Payment failed. Please try again.");
      setPaying(false);
    }
  };

  return (
    <div className="grid gap-5">
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Your name">
          <input value={s.name} onChange={(e) => setS((p) => ({ ...p, name: e.target.value }))} className="input" placeholder="Aarav Sharma" />
        </Field>
        <Field label="Phone (WhatsApp)">
          <input value={s.phone} onChange={(e) => setS((p) => ({ ...p, phone: e.target.value }))} className="input" placeholder="+91 98xxxxxxxx" />
        </Field>
      </div>

      <div className="rounded-2xl border border-line p-5 bg-surface-3/60">
        <div className="font-mono text-[11px] uppercase tracking-wider text-ink-soft mb-2">Pay with</div>
        <div className="grid sm:grid-cols-4 gap-2">
          {["UPI", "Card", "Netbanking", "Wallet"].map((m, i) => (
            <button
              key={m}
              className={cn(
                "h-12 rounded-xl border text-sm font-medium transition-colors",
                i === 0 ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/40",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {payError && (
        <div className="rounded-xl bg-rose/10 border border-rose/30 text-rose text-sm px-4 py-3">
          {payError}
        </div>
      )}

      <Button onClick={pay} size="lg" className="w-full mt-2" disabled={paying}>
        {paying ? "Redirecting to checkout…" : `Pay ₹${total.toLocaleString("en-IN")} securely`}
      </Button>
      <div className="text-[12px] text-ink-soft text-center">
        Shopify Payments · UPI / Cards / Netbanking · 256-bit secure
      </div>
      <FormStyles />
    </div>
  );
}

function DoneScreen({ bookingCode }: { bookingCode: string }) {
  return (
    <div className="text-center py-10">
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 14 }}
        className="size-20 rounded-full bg-accent text-ink grid place-items-center mx-auto"
      >
        <CheckCircle size={40} weight="fill" />
      </motion.div>
      <h2 className="mt-7 font-display text-4xl md:text-5xl tracking-[-0.03em]">
        You&apos;re booked. <span className="italic-serif text-ink-soft">Fly light.</span>
      </h2>
      <p className="mt-3 text-ink-soft max-w-md mx-auto">
        We&apos;ve sent a confirmation on WhatsApp. Track your bag live from the
        link below.
      </p>
      <div className="mt-7 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ink text-paper font-mono text-sm">
        Booking ID · {bookingCode || "—"}
      </div>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <a href={`/track/${bookingCode}`} className="inline-flex h-12 px-6 rounded-full bg-brand text-paper items-center font-medium">
          Track my bag <ArrowRight size={16} weight="bold" className="ml-2" />
        </a>
        <a href="/" className="inline-flex h-12 px-6 rounded-full border border-line-strong items-center font-medium">
          Back to home
        </a>
      </div>
      <AnimatedSmiley />
    </div>
  );
}

function AnimatedSmiley() {
  const sparkles = [
    { angle: 30,  dist: 68, delay: 0.00, size: 11 },
    { angle: 90,  dist: 76, delay: 0.40, size: 9  },
    { angle: 150, dist: 64, delay: 0.85, size: 13 },
    { angle: 210, dist: 72, delay: 1.30, size: 10 },
    { angle: 270, dist: 70, delay: 1.75, size: 12 },
    { angle: 330, dist: 66, delay: 2.20, size: 9  },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0, y: 32 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        delay: 1.0,
        type: "spring",
        stiffness: 170,
        damping: 11,
        mass: 0.9,
      }}
      className="relative mx-auto mt-10 w-fit"
      aria-hidden="true"
    >
      <motion.div
        className="absolute left-1/2 top-[48px] -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
        style={{
          width: 190,
          height: 190,
          background:
            "radial-gradient(circle, rgba(232,255,92,0.55) 0%, rgba(79,43,255,0.18) 45%, transparent 72%)",
          filter: "blur(22px)",
        }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />

      {sparkles.map((sp, i) => {
        const rad = (sp.angle * Math.PI) / 180;
        const x = Math.cos(rad) * sp.dist;
        const y = Math.sin(rad) * sp.dist;
        return (
          <motion.svg
            key={i}
            width={sp.size}
            height={sp.size}
            viewBox="0 0 10 10"
            className="absolute left-1/2 top-[48px] pointer-events-none"
            style={{ marginLeft: x - sp.size / 2, marginTop: y - sp.size / 2 }}
            animate={{ scale: [0, 1.2, 0], opacity: [0, 1, 0], rotate: [0, 270] }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: sp.delay,
              ease: "easeInOut",
            }}
          >
            <path d="M5 0 L6 4 L10 5 L6 6 L5 10 L4 6 L0 5 L4 4 Z" fill="#4F2BFF" />
          </motion.svg>
        );
      })}

      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: 3.5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1.7,
        }}
        className="relative"
      >
        <SmileyFaceSVG />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.8, duration: 0.6 }}
        className="mt-5 font-display italic-serif text-ink-soft text-base"
      >
        Have a wonderful trip <span className="text-brand">✦</span>
      </motion.p>
    </motion.div>
  );
}

function SmileyFaceSVG() {
  return (
    <motion.svg
      width="96"
      height="96"
      viewBox="0 0 100 100"
      style={{ filter: "drop-shadow(0 8px 24px rgba(232,255,92,0.5))" }}
      animate={{ rotate: [-3, 3, -3] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.7 }}
    >
      <defs>
        <radialGradient id="bagsafe-smiley-grad" cx="38%" cy="35%">
          <stop offset="0%" stopColor="#F7FF96" />
          <stop offset="60%" stopColor="#E8FF5C" />
          <stop offset="100%" stopColor="#D4EB3F" />
        </radialGradient>
      </defs>

      <circle cx="50" cy="50" r="46" fill="url(#bagsafe-smiley-grad)" stroke="#0B0B10" strokeWidth="2.5" />

      <ellipse cx="28" cy="60" rx="7" ry="4" fill="#FF6A6A" opacity="0.35" />
      <ellipse cx="72" cy="60" rx="7" ry="4" fill="#FF6A6A" opacity="0.35" />

      <motion.ellipse
        cx="35"
        cy="42"
        rx="4.5"
        fill="#0B0B10"
        initial={{ ry: 6.5 }}
        animate={{ ry: [6.5, 0.5, 6.5] }}
        transition={{
          duration: 0.3,
          repeat: Infinity,
          repeatDelay: 3.2,
          ease: "easeInOut",
          times: [0, 0.5, 1],
          delay: 2.0,
        }}
      />
      <motion.ellipse
        cx="65"
        cy="42"
        rx="4.5"
        fill="#0B0B10"
        initial={{ ry: 6.5 }}
        animate={{ ry: [6.5, 0.5, 6.5] }}
        transition={{
          duration: 0.3,
          repeat: Infinity,
          repeatDelay: 3.2,
          ease: "easeInOut",
          times: [0, 0.5, 1],
          delay: 2.0,
        }}
      />

      <motion.path
        fill="none"
        stroke="#0B0B10"
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ d: "M 28 60 Q 50 78 72 60" }}
        animate={{
          d: [
            "M 28 60 Q 50 78 72 60",
            "M 28 62 Q 50 82 72 62",
            "M 28 60 Q 50 78 72 60",
          ],
        }}
        transition={{
          duration: 2.8,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1.7,
        }}
      />
    </motion.svg>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-sm font-medium text-ink mb-1.5">{label}</div>
      {children}
      {hint && <div className="text-xs text-ink-soft mt-1.5">{hint}</div>}
    </label>
  );
}

function PricePanel({
  s, subtotal, gst, total, totalWeight, fragileCount,
}: {
  s: State; subtotal: number; gst: number; total: number; totalWeight: number; fragileCount: number;
}) {
  return (
    <div className="card p-6">
      <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-soft mb-4">✦ Live quote</div>
      <div className="flex items-baseline gap-1">
        <span className="font-display text-5xl tracking-[-0.03em]">₹{total.toLocaleString("en-IN")}</span>
      </div>
      <div className="text-xs text-ink-soft mt-1">incl. 18% GST</div>

      <div className="mt-6 space-y-2 text-sm">
        <Row label={`Process fee`} value={`₹${BASE.toLocaleString("en-IN")}`} />
        <Row label={`Weight (${totalWeight} kg × ₹${PER_KG})`} value={`₹${(totalWeight * PER_KG).toLocaleString("en-IN")}`} />
        {fragileCount > 0 && <Row label={`Fragile × ${fragileCount}`} value={`₹${(fragileCount * 150).toLocaleString("en-IN")}`} />}
        {s.express && <Row label="Express delivery" value="₹300" />}
        <Row label="Subtotal" value={`₹${subtotal.toLocaleString("en-IN")}`} bold />
        <Row label="GST 18%" value={`₹${gst.toLocaleString("en-IN")}`} />
      </div>

      <div className="mt-6 pt-5 border-t border-line space-y-2 text-sm text-ink-soft">
        <Check>Pickup near {s.from}</Check>
        <Check>₹5,000 insurance per bag</Check>
        <Check>Live WhatsApp tracking</Check>
        <Check>Doorstep delivery to {s.to}</Check>
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={cn("flex items-baseline justify-between", bold && "font-medium text-ink")}>
      <span className="text-ink-soft">{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  );
}

function Check({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-ink/80">
      <CheckCircle size={16} weight="fill" className="text-brand" />
      {children}
    </div>
  );
}

function FormStyles() {
  return (
    <style jsx global>{`
      .input {
        width: 100%;
        height: 48px;
        padding: 0 16px;
        border-radius: 14px;
        border: 1px solid rgba(11,11,16,0.12);
        background: white;
        font-size: 15px;
        color: var(--ink);
        transition: border-color .15s, box-shadow .15s;
      }
      textarea.input { padding: 12px 16px; height: auto; min-height: 96px; }
      .input:focus { outline: none; border-color: var(--brand); box-shadow: 0 0 0 4px rgba(79,43,255,0.12); }
    `}</style>
  );
}
