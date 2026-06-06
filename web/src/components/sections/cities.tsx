"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/ui/reveal";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

const live = [
  { code: "BLR", city: "Bengaluru",  x: "32%", y: "70%" },
  { code: "BOM", city: "Mumbai",     x: "26%", y: "55%" },
  { code: "DEL", city: "Delhi",      x: "38%", y: "26%" },
  { code: "HYD", city: "Hyderabad",  x: "37%", y: "60%" },
  { code: "MAA", city: "Chennai",    x: "40%", y: "76%" },
];

const soon = ["GOI", "COK", "PNQ", "AMD", "JAI", "LKO", "CCU", "IXC", "GAU", "TRV", "IDR", "IXJ"];

export function Cities() {
  return (
    <section className="py-24 md:py-32 bg-paper text-ink">
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-12 items-center">

        {/* Left: text */}
        <Reveal>
          <div className="section-label mb-4">
            <span className="size-1.5 rounded-full bg-brand inline-block" />
            Where we fly
          </div>
          <h2 className="font-display text-4xl md:text-6xl tracking-[-0.030em] leading-[0.96]">
            Now in{" "}
            <span className="italic-serif font-normal text-brand">5 cities</span>.{" "}
            Twelve more by year-end.
          </h2>
          <p className="mt-5 text-ink-soft text-[16px] leading-[1.72] max-w-md">
            Wherever you land, BagSafe is the lighter way to arrive. Tell us
            where you&apos;re flying — we&apos;ll be there.
          </p>

          {/* Live cities */}
          <div className="mt-9">
            <div className="text-[10.5px] font-mono uppercase tracking-wider text-brand/55 mb-3 font-medium">
              ● Live now
            </div>
            <div className="flex flex-wrap gap-2">
              {live.map(c => (
                <span
                  key={c.code}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[13px] font-medium text-paper"
                  style={{ background: "var(--ink)", boxShadow: "var(--shadow-card)" }}
                >
                  <span className="size-1.5 rounded-full" style={{ background: "var(--accent)" }} />
                  {c.city}
                  <span className="font-mono text-[10.5px] opacity-50">{c.code}</span>
                </span>
              ))}
            </div>

            {/* Coming soon */}
            <div className="text-[10.5px] font-mono uppercase tracking-wider text-muted mb-3 mt-7">
              Coming next
            </div>
            <div className="flex flex-wrap gap-2">
              {soon.map(c => (
                <span
                  key={c}
                  className="px-3 py-1.5 rounded-full border text-ink-soft text-[12.5px] font-mono hover:border-brand/25 hover:text-brand transition-colors cursor-default"
                  style={{ borderColor: "var(--line-strong)", borderStyle: "dashed" }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <motion.a
            href="#"
            whileHover={{ x: 3 }}
            className="mt-7 inline-flex items-center gap-2 text-brand font-semibold text-[14px] group"
          >
            Notify me when we launch near you
            <ArrowRight size={15} weight="bold" className="transition-transform duration-200 group-hover:translate-x-1" />
          </motion.a>
        </Reveal>

        {/* Right: India map */}
        <Reveal delay={0.12} className="relative">
          <div className="relative aspect-[3/4] w-full max-w-[400px] mx-auto">
            <IndiaSilhouette />
            {live.map((c, i) => (
              <motion.div
                key={c.code}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.35 + i * 0.10, type: "spring", stiffness: 220, damping: 16 }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: c.x, top: c.y }}
              >
                <div className="relative flex items-center justify-center">
                  <span
                    className="absolute size-5 rounded-full"
                    style={{ background: "rgba(212,240,80,0.18)", animation: "pin-ripple 2.2s ease-out infinite" }}
                  />
                  <span
                    className="relative size-3 rounded-full ring-3 ring-paper"
                    style={{
                      background: "var(--accent)",
                      boxShadow: "0 0 8px rgba(212,240,80,0.55)",
                    }}
                  />
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.55 + i * 0.10 }}
                  className="absolute left-1/2 top-5 -translate-x-1/2 mt-0.5 whitespace-nowrap font-mono text-[9.5px] font-medium px-1.5 py-0.5 rounded"
                  style={{ background: "rgba(16,14,31,0.88)", color: "var(--accent)", backdropFilter: "blur(6px)" }}
                >
                  {c.code}
                </motion.div>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function IndiaSilhouette() {
  return (
    <svg viewBox="0 0 400 530" className="w-full h-full" fill="none" aria-hidden>
      <defs>
        <linearGradient id="map-fill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(79,43,255,0.10)" />
          <stop offset="100%" stopColor="rgba(123,82,255,0.06)" />
        </linearGradient>
      </defs>
      <path
        d="M155 35 Q190 25 225 45 L255 80 Q300 95 305 140 L325 180 Q345 210 320 245 L300 290 Q310 330 285 360 L260 410 Q240 450 200 480 L180 510 Q155 495 165 460 L150 430 Q120 410 130 380 L115 340 Q90 320 100 285 L85 250 Q70 220 95 195 L100 155 Q105 110 130 90 L140 60 Z"
        fill="url(#map-fill)"
        stroke="color-mix(in oklab, var(--brand) 22%, var(--line))"
        strokeWidth="1.2"
      />
    </svg>
  );
}
