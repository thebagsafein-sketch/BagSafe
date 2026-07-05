"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, ArrowDown } from "@phosphor-icons/react/dist/ssr";
import { Lightning, ShieldCheck, Package, Truck } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";

/* Brand palette — pulled from the BagSafe logo mark */
const BRAND = {
  indigo:      "#40459E", // primary brand indigo (logo bg)
  indigoDeep:  "#202A5C", // navy badge in logo
  indigoLight: "#7A80D3", // supportive tint
  lavender:    "#B9BEE6", // wave gradient stop
  paper:       "#EEF0FA", // near-white
  violet:      "#3A469D", // existing accent violet — used for depth
  violetSoft:  "#6777BA",
  lime:        "#D4F050", // punch accent (kept)
};

const trustBadges = [
  { icon: Lightning,   label: "10-min pickup"       },
  { icon: ShieldCheck, label: "₹5,000 insured"       },
  { icon: Package,     label: "Tamper-proof sealed"  },
  { icon: Truck,       label: "Same-day same-city"   },
];

/* Fewer, subtler ambient dots — now indigo-toned to match brand */
const dots = [
  { x: "11%",  y: "14%", size: 5, color: "rgba(212,240,80,0.35)",  dur: 7   },
  { x: "87%",  y: "22%", size: 4, color: "rgba(122,128,211,0.35)", dur: 9   },
  { x: "22%",  y: "72%", size: 4, color: "rgba(64,69,158,0.35)",   dur: 8   },
  { x: "74%",  y: "80%", size: 5, color: "rgba(212,240,80,0.28)",  dur: 10  },
];

/**
 * BagSafe monogram — extracted from the full logo. Renders the "BS"
 * badge with paper airplane, sized to a container. `size` controls the
 * bounding box in px. `showWave` shows the flowing bag wave detail.
 */
function BagSafeMark({ size = 96, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 480 400"
      width={size}
      height={(size * 400) / 480}
      className={className}
      role="img"
      aria-label="BagSafe mark"
    >
      <defs>
        <linearGradient id="mark-wave" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0"    stopColor={BRAND.paper}    stopOpacity="0.9" />
          <stop offset="0.55" stopColor={BRAND.lavender} stopOpacity="0.5" />
          <stop offset="1"    stopColor={BRAND.indigo}   stopOpacity="0"   />
        </linearGradient>
        <radialGradient id="mark-badge" cx="50%" cy="45%" r="60%">
          <stop offset="0"  stopColor="#2E3878" />
          <stop offset="1"  stopColor={BRAND.indigoDeep} />
        </radialGradient>
      </defs>

      {/* B letter */}
      <path
        fill="#FAFBFE"
        fillRule="evenodd"
        d="M60 40 L295 40 C367 40 413 82 413 152 C413 204 381 226 323 228 C385 232 441 262 441 320 C441 384 385 402 287 402 L60 402 Z M153 92 L259 92 C305 92 329 116 329 152 C329 188 305 204 259 204 L153 204 Z M153 262 L275 262 C327 262 355 288 355 320 C355 352 327 368 275 368 L153 368 Z"
      />

      {/* S swoosh */}
      <path
        fill="none"
        stroke="#FAFBFE"
        strokeWidth="54"
        strokeLinecap="round"
        d="M460 72 C463 48 423 42 393 54 C357 68 359 104 395 117 C433 130 459 142 459 172 C459 204 417 212 381 198"
      />

      {/* Flowing bag wave */}
      <path
        fill="url(#mark-wave)"
        d="M367 262 C309 304 275 346 305 392 C317 412 337 412 349 382 C365 346 381 308 375 274 C373 264 371 262 367 262 Z"
      />

      {/* Navy badge */}
      <circle cx="367" cy="212" r="92" fill="url(#mark-badge)" stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />

      {/* Paper airplane */}
      <g transform="translate(367 212)">
        <path fill="#FAFBFE" d="M52 -46 L-48 4 L-6 12 L6 46 L20 14 Z" />
        <path fill="none" stroke={BRAND.indigoDeep} strokeWidth="4" opacity="0.45" d="M-6 12 L20 14 L52 -46" />
      </g>
    </svg>
  );
}

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y       = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const opacity = useTransform(scrollYProgress, [0, 0.60], [1, 0]);

  return (
    <section
      ref={ref}
      id="hero"
      className="relative min-h-screen flex flex-col overflow-hidden"
      style={{ background: "#100E1F" }}   /* slightly warmer dark — easier than pure black */
    >
      {/* ── Muted multi-layer gradients — now with brand indigo ── */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background: [
            "radial-gradient(ellipse 70% 60% at 8% -5%,  rgba(64,69,158,0.42), transparent 65%)",
            "radial-gradient(ellipse 55% 45% at 92% 12%, rgba(103,119,186,0.20), transparent 62%)",
            "radial-gradient(ellipse 45% 40% at 45% 60%, rgba(64,69,158,0.14), transparent 70%)",
            "radial-gradient(ellipse 65% 55% at 50% 115%,rgba(16,14,31,0.95),  transparent 72%)",
          ].join(", "),
        }}
      />

      {/* ── Oversized brand watermark (right side, behind image) ── */}
      <div
        aria-hidden
        className="absolute -right-24 top-10 lg:top-1/2 lg:-translate-y-1/2 pointer-events-none opacity-[0.06] hidden md:block"
      >
        <BagSafeMark size={640} />
      </div>

      {/* ── Subtle dot-grid overlay ─────────────────────── */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          maskImage: "radial-gradient(ellipse 75% 65% at 50% 28%, black 15%, transparent 78%)",
        }}
      />

      {/* ── Ambient floating dots (subtle) ──────────────── */}
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
        {dots.map((d, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{ left: d.x, top: d.y, width: d.size * 3, height: d.size * 3, background: d.color }}
            animate={{ y: [0, -10, 0], opacity: [0.5, 0.85, 0.5] }}
            transition={{ duration: d.dur, repeat: Infinity, ease: "easeInOut", delay: i * 1.1 }}
          />
        ))}
      </div>

      {/* ── Main grid ───────────────────────────────────── */}
      <div className="relative flex-1 flex items-center mx-auto max-w-7xl w-full px-5 sm:px-8 pt-24 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 items-center w-full">

          {/* Left: copy */}
          <motion.div style={{ y, opacity }} className="space-y-8 z-10">

            {/* Brand mark + eyebrow row */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3 flex-wrap"
            >
              {/* Compact brand seal — logo mark inside indigo pill */}
              <span
                className="inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${BRAND.indigo} 0%, ${BRAND.indigoDeep} 100%)`,
                  border: "1px solid rgba(255,255,255,0.12)",
                  boxShadow: "0 4px 18px rgba(64,69,158,0.35), inset 0 1px 0 rgba(255,255,255,0.14)",
                }}
              >
                <span
                  className="grid place-items-center rounded-full"
                  style={{
                    width: 22, height: 22,
                    background: "rgba(255,255,255,0.92)",
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.6)",
                  }}
                >
                  <BagSafeMark size={22} />
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/85 font-medium">
                  BagSafe
                </span>
              </span>

              {/* Live status pill */}
              <span
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)" }}
              >
                <span className="relative size-2 flex items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-[#D4F050] animate-ping opacity-50" />
                  <span className="relative size-1.5 rounded-full bg-[#D4F050]" />
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/55">
                  Live in Kolkata
                </span>
              </span>
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1
                className="font-display font-bold tracking-[-0.034em] text-white"
                style={{ fontSize: "clamp(2.6rem, 5.8vw, 4.8rem)", lineHeight: 0.97 }}
              >
                Stuck with extra<br />
                <span style={{
                  background: "linear-gradient(135deg, #D4F050 0%, #B8E030 100%)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                }}>luggage?</span>
              </h1>
              <p className="mt-6 text-[17px] text-white/52 leading-[1.75] max-w-[460px]">
                We&apos;ll pick them up and deliver them home —{" "}
                <span className="text-white/80 font-medium">cheaper than the airline</span>.
              </p>
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36, duration: 0.6 }}
              className="flex flex-wrap items-center gap-3"
            >
              {/* Primary — indigo → violet gradient, brand-aligned */}
              <motion.a
                href="/book"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2.5 px-8 rounded-full font-semibold text-[15px] text-white relative overflow-hidden group"
                style={{
                  height: 50,
                  background: `linear-gradient(135deg, ${BRAND.indigo} 0%, ${BRAND.violet} 55%, ${BRAND.violetSoft} 100%)`,
                  boxShadow: `0 6px 22px rgba(64,69,158,0.45), 0 2px 6px rgba(58,70,157,0.25), inset 0 1px 0 rgba(255,255,255,0.14)`,
                }}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                Book Now <ArrowRight size={16} weight="bold" />
              </motion.a>

              {/* Secondary — subtle ghost */}
              <motion.a
                href="#pricing"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 px-7 rounded-full font-medium text-[15px] text-white/62 hover:text-white/90 transition-all duration-250"
                style={{ height: 50, border: "1px solid rgba(255,255,255,0.14)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
              >
                See Pricing <ArrowDown size={14} weight="bold" />
              </motion.a>
            </motion.div>

            {/* Trust badges — subtle pills */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.60, duration: 0.7 }}
              className="flex flex-wrap gap-2"
            >
              {trustBadges.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-medium text-white/55"
                  style={{ background: "rgba(255,255,255,0.045)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <Icon size={13} weight="fill" className="text-white/38" />
                  {label}
                </span>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: Hero image */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.26, duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
            style={{ height: "clamp(340px, 56vh, 600px)" }}
          >
            <div
              className="absolute inset-0 rounded-[28px] overflow-hidden"
              style={{
                boxShadow:
                  "0 28px 72px -18px rgba(64,69,158,0.55), 0 6px 24px -8px rgba(58,70,157,0.32), 0 0 0 1px rgba(185,190,230,0.10)",
              }}
            >
              {/* Corner brand seal — sits above the image */}
              <div
                className="absolute top-4 left-4 z-20 grid place-items-center rounded-full"
                style={{
                  width: 44, height: 44,
                  background: `linear-gradient(135deg, ${BRAND.indigo} 0%, ${BRAND.indigoDeep} 100%)`,
                  boxShadow: "0 6px 22px rgba(32,42,92,0.55), inset 0 1px 0 rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.14)",
                }}
              >
                <BagSafeMark size={30} />
              </div>
              <Image
                src="/hero-architecture.jpg"
                alt="Plane flying over curved architecture"
                fill priority
                className="object-cover"
                sizes="(min-width: 1024px) 48vw, 100vw"
              />
              <div
                aria-hidden className="absolute inset-0"
                style={{ background: "linear-gradient(to top, rgba(16,14,31,0.75) 0%, rgba(16,14,31,0.10) 40%, transparent 68%)" }}
              />
            </div>

            {/* Live tracking card */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1.0, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-5 left-5 right-5 rounded-[18px] p-4"
              style={{
                background: "rgba(10,9,22,0.68)",
                backdropFilter: "blur(18px) saturate(160%)",
                WebkitBackdropFilter: "blur(18px) saturate(160%)",
                border: "1px solid rgba(255,255,255,0.10)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/32">Live Tracking</span>
                <span
                  className="font-mono text-[10px] px-2 py-0.5 rounded-full text-[#0D0C18] font-bold"
                  style={{ background: "#D4F050" }}
                >● LIVE</span>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="size-9 rounded-xl grid place-items-center font-mono text-[11px] text-white font-bold shrink-0 overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${BRAND.indigo} 0%, ${BRAND.indigoDeep} 100%)`,
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.10)",
                  }}
                >
                  <BagSafeMark size={26} />
                </div>
                <div className="flex-1">
                  <div className="text-[14px] font-semibold text-white leading-tight">In transit to Hub</div>
                  <div className="text-[11px] text-white/38 mt-0.5 font-mono">ETA 4:30 PM · 2 stops remaining</div>
                </div>
                <div className="text-[11px] text-white/32 font-mono">65%</div>
              </div>
              <div className="mt-3">
                <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
                  <motion.div
                    initial={{ width: "10%" }}
                    animate={{ width: "65%" }}
                    transition={{ delay: 1.3, duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${BRAND.indigo}, ${BRAND.violet}, ${BRAND.lime})` }}
                  />
                </div>
                <div className="flex justify-between mt-1 font-mono text-[9px] text-white/22 uppercase tracking-wider">
                  <span>Pickup</span><span>Hub</span><span>Delivery</span>
                </div>
              </div>
            </motion.div>

            {/* Floating badge — muted */}
            <motion.div
              initial={{ scale: 0, rotate: -12, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }}
              transition={{ delay: 1.15, type: "spring", stiffness: 180, damping: 18 }}
              className="absolute -top-4 -right-4 hidden md:grid place-items-center text-center rounded-full font-display font-bold text-ink leading-tight"
              style={{
                width: 84, height: 84,
                background: "linear-gradient(135deg, #D4F050 0%, #BFDF30 100%)",
                boxShadow: "0 6px 22px rgba(212,240,80,0.38)",
                fontSize: "13px",
              }}
            >
              Save<br />
              <span className="text-[18px] leading-none">68%</span>
              <span className="text-[9px] font-mono font-normal opacity-60">vs airline</span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
