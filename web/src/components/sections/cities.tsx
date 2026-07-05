"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/ui/reveal";
import { ArrowRight, MapPin, Sparkle } from "@phosphor-icons/react/dist/ssr";

/**
 * Coordinates are in % of the map container (which renders the real
 * India silhouette image from /india-map.avif at object-fit: contain).
 * These were tuned against that source image.
 */
const pickup = { code: "CCU", city: "Kolkata", x: 63.5, y: 48 };

const comingSoon = [
  { code: "DEL", city: "New Delhi",  x: 36, y: 24 },
  { code: "JAI", city: "Jaipur",     x: 29, y: 33 },
  { code: "AMD", city: "Ahmedabad",  x: 22, y: 45 },
  { code: "BOM", city: "Mumbai",     x: 27, y: 57 },
  { code: "HYD", city: "Hyderabad",  x: 40, y: 64 },
  { code: "BLR", city: "Bengaluru",  x: 37, y: 76 },
  { code: "MAA", city: "Chennai",    x: 46, y: 76 },
  { code: "GAU", city: "Guwahati",   x: 72, y: 34 },
];

export function Cities() {
  return (
    <section className="py-24 md:py-32 bg-paper text-ink">
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-12 items-center">

        {/* Left: text */}
        <Reveal>
          <div className="section-label mb-4">
            <span className="size-1.5 rounded-full bg-brand inline-block" />
            Where we operate
          </div>
          <h2 className="font-display text-4xl md:text-6xl tracking-[-0.030em] leading-[0.96]">
            Now live in{" "}
            <span className="italic-serif font-normal text-brand">Kolkata</span>.
            <span className="block text-ink-soft mt-2 text-3xl md:text-5xl">
              Coming soon to major Indian cities.
            </span>
          </h2>
          <p className="mt-5 text-ink-soft text-[16px] leading-[1.72] max-w-md">
            Kolkata is our home base — with same-day pickup and delivery across
            PAN India. Next stop: eight more of the country&apos;s busiest cities.
          </p>

          {/* Live now card */}
          <div className="mt-9 grid grid-cols-1 gap-3 max-w-md">
            <div
              className="rounded-2xl p-4 border"
              style={{ borderColor: "var(--line-strong)", background: "color-mix(in oklab, var(--ink) 4%, transparent)" }}
            >
              <div className="flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-wider text-brand/70 font-medium">
                <MapPin size={12} weight="fill" />
                Live now
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <div className="font-display text-2xl tracking-tight">Kolkata</div>
                <span className="font-mono text-[11px] text-ink-soft">CCU</span>
              </div>
              <div className="mt-1 text-[12px] text-ink-soft flex items-center gap-1.5">
                <span
                  className="size-1.5 rounded-full inline-block"
                  style={{ background: "var(--accent)", boxShadow: "0 0 6px rgba(212,240,80,0.6)" }}
                />
                Same-day pickup · Delivery across PAN India
              </div>
            </div>

            {/* Coming soon list */}
            <div>
              <div className="flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-wider text-muted mb-3 font-medium">
                <Sparkle size={12} weight="fill" />
                Coming soon
              </div>
              <div className="flex flex-wrap gap-2">
                {comingSoon.map(c => (
                  <span
                    key={c.code}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-ink-soft text-[12.5px] hover:border-brand/25 hover:text-brand transition-colors cursor-default"
                    style={{ borderColor: "var(--line-strong)", borderStyle: "dashed" }}
                  >
                    {c.city}
                    <span className="font-mono text-[10.5px] opacity-50">{c.code}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <motion.a
            href="#"
            whileHover={{ x: 3 }}
            className="mt-8 inline-flex items-center gap-2 text-brand font-semibold text-[14px] group"
          >
            Notify me when we launch in my city
            <ArrowRight size={15} weight="bold" className="transition-transform duration-200 group-hover:translate-x-1" />
          </motion.a>
        </Reveal>

        {/* Right: India map with pickup + coming-soon pins */}
        <Reveal delay={0.12} className="relative">
          <div className="relative aspect-square w-full max-w-[460px] mx-auto">
            <IndiaMap />

            {/* Coming-soon pins */}
            {comingSoon.map((c, i) => (
              <motion.div
                key={c.code}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: 0.35 + i * 0.08, type: "spring", stiffness: 240, damping: 18 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group"
                style={{ left: `${c.x}%`, top: `${c.y}%` }}
              >
                <div className="relative flex items-center justify-center">
                  <span
                    className="absolute size-3.5 rounded-full opacity-60"
                    style={{ background: "rgba(103,119,186,0.22)", animation: "pin-ripple 3s ease-out infinite" }}
                  />
                  <span
                    className="relative size-2 rounded-full ring-2 ring-paper"
                    style={{
                      background: "color-mix(in oklab, var(--brand) 70%, white)",
                      boxShadow: "0 0 6px rgba(103,119,186,0.55)",
                    }}
                  />
                </div>
                <div
                  className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] font-medium px-1.5 py-0.5 rounded opacity-80 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: "rgba(16,14,31,0.82)",
                    color: "color-mix(in oklab, var(--brand) 75%, white)",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  {c.code}
                </div>
              </motion.div>
            ))}

            {/* Kolkata pickup pin (origin) */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: 0.15, type: "spring", stiffness: 220, damping: 16 }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
              style={{ left: `${pickup.x}%`, top: `${pickup.y}%` }}
            >
              <div className="relative flex items-center justify-center">
                <span
                  className="absolute size-8 rounded-full"
                  style={{ background: "rgba(212,240,80,0.22)", animation: "pin-ripple 2.2s ease-out infinite" }}
                />
                <span
                  className="relative size-4 rounded-full ring-4 ring-paper"
                  style={{
                    background: "var(--accent)",
                    boxShadow: "0 0 14px rgba(212,240,80,0.8)",
                  }}
                />
              </div>
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.45 }}
                className="absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap font-mono text-[10.5px] font-semibold px-2 py-0.5 rounded"
                style={{ background: "rgba(16,14,31,0.92)", color: "var(--accent)", backdropFilter: "blur(6px)" }}
              >
                Live · Kolkata
              </motion.div>
            </motion.div>

            {/* Legend */}
            <div className="absolute -bottom-1 left-1 flex items-center gap-3 text-[10px] font-mono text-ink-soft/70">
              <span className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ background: "var(--accent)", boxShadow: "0 0 4px rgba(212,240,80,0.6)" }}
                />
                Live
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="size-1.5 rounded-full"
                  style={{ background: "color-mix(in oklab, var(--brand) 70%, white)" }}
                />
                Coming soon
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/**
 * Digital India map — renders the actual India silhouette from
 * /india-map.avif via CSS mask so the shape is filled with the brand
 * colour. Overlaid with a tech-HUD look: grid backdrop, corner
 * brackets, coordinate ticks, compass, and a sweeping scan line.
 */
function IndiaMap() {
  const mapUrl = "/india-mask.png";

  return (
    <div className="absolute inset-0">
      {/* HUD grid backdrop (SVG) */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full" fill="none" aria-hidden>
        <defs>
          <pattern id="grid-fine" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 L 0 10" fill="none" stroke="color-mix(in oklab, var(--brand) 18%, transparent)" strokeWidth="0.35" />
          </pattern>
          <pattern id="grid-major" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 L 0 50" fill="none" stroke="color-mix(in oklab, var(--brand) 34%, transparent)" strokeWidth="0.55" />
          </pattern>
          <radialGradient id="india-glow" cx="50%" cy="52%" r="55%">
            <stop offset="0%" stopColor="rgba(58,70,157,0.28)" />
            <stop offset="65%" stopColor="rgba(58,70,157,0.08)" />
            <stop offset="100%" stopColor="rgba(58,70,157,0.00)" />
          </radialGradient>
        </defs>
        <rect width="400" height="400" fill="url(#grid-fine)" />
        <rect width="400" height="400" fill="url(#grid-major)" />
        <ellipse cx="200" cy="210" rx="175" ry="185" fill="url(#india-glow)" />
      </svg>

      {/* India silhouette — actual map image tinted with brand colour via mask */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage: `url(${mapUrl})`,
          maskImage: `url(${mapUrl})`,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
          WebkitMaskSize: "contain",
          maskSize: "contain",
          background: `
            radial-gradient(circle at 50% 48%, color-mix(in oklab, var(--brand) 88%, white) 0%, var(--brand) 55%, color-mix(in oklab, var(--brand) 70%, black) 100%)
          `,
          filter: "drop-shadow(0 0 14px rgba(58,70,157,0.55))",
        }}
      />

      {/* Dot-matrix overlay clipped to India (same mask) */}
      <div
        className="absolute inset-0 opacity-45 mix-blend-screen pointer-events-none"
        style={{
          WebkitMaskImage: `url(${mapUrl})`,
          maskImage: `url(${mapUrl})`,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
          WebkitMaskSize: "contain",
          maskSize: "contain",
          backgroundImage: `radial-gradient(color-mix(in oklab, var(--brand) 45%, white) 0.9px, transparent 1px)`,
          backgroundSize: "7px 7px",
        }}
      />

      {/* Scan line clipped to India */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{
          WebkitMaskImage: `url(${mapUrl})`,
          maskImage: `url(${mapUrl})`,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
          WebkitMaskSize: "contain",
          maskSize: "contain",
        }}
      >
        <div
          className="digital-map-scan absolute inset-x-0 h-10"
          style={{
            top: "-10%",
            background:
              "linear-gradient(180deg, rgba(212,240,80,0) 0%, rgba(212,240,80,0.55) 45%, rgba(212,240,80,0.55) 55%, rgba(212,240,80,0) 100%)",
          }}
        />
      </div>

      {/* HUD overlay: brackets, coord ticks, compass */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full pointer-events-none" fill="none" aria-hidden>
        <g stroke="color-mix(in oklab, var(--brand) 65%, white)" strokeWidth="1.2" fill="none" opacity="0.55">
          <path d="M 6 22 L 6 6 L 22 6" />
          <path d="M 378 6 L 394 6 L 394 22" />
          <path d="M 6 378 L 6 394 L 22 394" />
          <path d="M 378 394 L 394 394 L 394 378" />
        </g>
        <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="7" fill="color-mix(in oklab, var(--brand) 55%, white)" opacity="0.6">
          <text x="30" y="14">35°N</text>
          <text x="30" y="205">22°N</text>
          <text x="30" y="388">8°N</text>
          <text x="72" y="388" textAnchor="middle">72°E</text>
          <text x="200" y="388" textAnchor="middle">82°E</text>
          <text x="330" y="388" textAnchor="middle">92°E</text>
        </g>
        {/* Compass */}
        <g transform="translate(370 40)" stroke="color-mix(in oklab, var(--brand) 60%, white)" fill="none" opacity="0.55">
          <circle r="10" strokeWidth="0.6" />
          <path d="M 0 -8 L 2 0 L 0 8 L -2 0 Z" fill="color-mix(in oklab, var(--brand) 60%, white)" strokeWidth="0" />
          <text x="0" y="-13" fontFamily="ui-monospace, monospace" fontSize="6" textAnchor="middle" fill="color-mix(in oklab, var(--brand) 65%, white)" stroke="none">N</text>
        </g>
      </svg>
    </div>
  );
}
