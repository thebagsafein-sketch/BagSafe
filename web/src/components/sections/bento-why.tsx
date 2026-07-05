"use client";

import { motion } from "framer-motion";
import { ShieldCheck, MapPin, Lightning, Wallet, ChatCircleDots, Seal } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/reveal";

export function BentoWhy() {
  return (
    <section className="py-28 md:py-36 bg-paper">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mb-3 text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft">
            ✦ Why BagSafe
          </div>
          <h2 className="font-display text-5xl md:text-7xl tracking-[-0.035em] leading-[0.95] text-ink max-w-4xl">
            Every part designed to make travel <span className="italic-serif font-normal">feel weightless</span>.
          </h2>
        </Reveal>

        <div className="mt-14 grid grid-cols-12 gap-4 md:gap-5 auto-rows-[minmax(180px,auto)]">
          {/* Big card — Pickup */}
          <BentoCard className="col-span-12 md:col-span-7 row-span-2 bg-ink text-paper overflow-hidden">
            <div className="absolute inset-0 opacity-30 pointer-events-none"
              style={{ backgroundImage: "radial-gradient(700px 350px at 90% 10%, rgba(58,70,157,0.7), transparent), radial-gradient(500px 250px at 0% 100%, rgba(232,255,92,0.25), transparent)" }} />
            <div className="relative flex flex-col h-full justify-between p-7 md:p-9">
              <div>
                <Lightning size={28} className="text-accent" weight="fill" />
                <div className="mt-6 font-display text-3xl md:text-5xl leading-[1.02] tracking-tight">
                  Pickup in <span className="italic-serif text-accent">10 minutes</span>, anywhere near the airport.
                </div>
                <div className="mt-4 text-paper/70 max-w-md">
                  Our hubs sit inside the 5-km airport ring. Book at the kerb, breakfast café, or hotel lobby — we&apos;re already on the way.
                </div>
              </div>
              <PickupVisual />
            </div>
          </BentoCard>

          {/* Insurance */}
          <BentoCard className="col-span-6 md:col-span-5 bg-accent text-ink">
            <div className="p-7 md:p-9 h-full flex flex-col justify-between">
              <div>
                <ShieldCheck size={28} weight="fill" />
                <div className="mt-5 font-display text-3xl md:text-4xl leading-[1.02]">
                  Every bag insured for ₹5,000.
                </div>
              </div>
              <div className="text-ink/70 text-sm mt-4">
                Payout in 7 days · top-up cover available
              </div>
            </div>
          </BentoCard>

          {/* Live updates */}
          <BentoCard className="col-span-6 md:col-span-5 bg-surface">
            <div className="p-7 md:p-8 h-full">
              <ChatCircleDots size={28} weight="fill" className="text-brand" />
              <div className="mt-5 font-display text-2xl md:text-3xl leading-[1.05]">
                WhatsApp updates at every checkpoint.
              </div>
              <div className="mt-6 space-y-1.5 font-mono text-[12px]">
                <ChatLine time="12:42" text="Pickup confirmed ✓" />
                <ChatLine time="12:51" text="Sealed & tagged" highlight />
                <ChatLine time="13:18" text="In transit to hub" />
                <ChatLine time="13:50" text="Out for delivery — ETA 4:30 PM" pulse />
              </div>
            </div>
          </BentoCard>

          {/* Cheaper */}
          <BentoCard className="col-span-12 md:col-span-4 bg-surface">
            <div className="p-7 md:p-8 h-full flex flex-col justify-between">
              <Wallet size={28} weight="fill" className="text-brand" />
              <div>
                <div className="font-display text-5xl md:text-6xl tracking-[-0.03em] text-ink">
                  68% <span className="italic-serif font-normal text-ink-soft text-3xl">cheaper</span>
                </div>
                <div className="mt-3 text-ink-soft text-sm">
                  than airline excess baggage on average across 10kg bookings.
                </div>
              </div>
            </div>
          </BentoCard>

          {/* Tamper seal */}
          <BentoCard className="col-span-6 md:col-span-4 bg-ink text-paper">
            <div className="p-7 md:p-8 h-full flex flex-col justify-between">
              <Seal size={28} weight="fill" className="text-accent" />
              <div>
                <div className="font-display text-2xl md:text-3xl leading-[1.05]">
                  Tamper-proof seal. Photographed at every handoff.
                </div>
                <div className="mt-3 text-paper/60 text-sm font-mono">
                  SHA-256 hashed · audit-ready
                </div>
              </div>
            </div>
          </BentoCard>

          {/* Cities */}
          <BentoCard className="col-span-6 md:col-span-4 bg-brand text-paper">
            <div className="p-7 md:p-8 h-full flex flex-col justify-between">
              <MapPin size={28} weight="fill" />
              <div>
                <div className="font-display text-2xl md:text-3xl leading-[1.05]">
                  Live in 5 cities. <span className="italic-serif text-accent">12 next.</span>
                </div>
                <div className="mt-3 text-paper/70 text-sm">
                  BLR · DEL · BOM · HYD · MAA — and counting.
                </div>
              </div>
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}

function BentoCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      className={`relative rounded-[26px] overflow-hidden border border-line ${className}`}
    >
      {children}
    </motion.div>
  );
}

function ChatLine({ time, text, highlight, pulse }: { time: string; text: string; highlight?: boolean; pulse?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${highlight ? "text-brand" : "text-ink/80"}`}>
      <span className="text-ink/40">{time}</span>
      <span className={`size-1.5 rounded-full ${pulse ? "bg-accent animate-pulse" : "bg-brand/50"}`} />
      {text}
    </div>
  );
}

function PickupVisual() {
  return (
    <div className="relative h-28 md:h-32 mt-8">
      <svg viewBox="0 0 600 140" className="w-full h-full" fill="none">
        <defs>
          <linearGradient id="route" x1="0" x2="1">
            <stop offset="0%" stopColor="#E8FF5C" />
            <stop offset="100%" stopColor="#8B5CFF" />
          </linearGradient>
        </defs>
        <line x1="20" y1="120" x2="580" y2="120" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeDasharray="4 6" />
        {[
          { x: 20, label: "BOOK" },
          { x: 200, label: "PICKUP" },
          { x: 380, label: "HUB" },
          { x: 580, label: "DOOR" },
        ].map((p, i) => (
          <g key={p.label}>
            <circle cx={p.x} cy="120" r="8" fill="#E8FF5C" />
            <text x={p.x} y="100" fill="white" fontSize="11" fontFamily="monospace" textAnchor="middle" opacity="0.7">
              {p.label}
            </text>
            {i > 0 && (
              <motion.line
                x1={[20, 200, 380][i - 1]} y1="120" x2={p.x} y2="120"
                stroke="url(#route)" strokeWidth="3"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.2 * i, ease: "easeInOut" }}
              />
            )}
          </g>
        ))}
        <motion.g
          initial={{ x: 20 }}
          whileInView={{ x: 580 }}
          viewport={{ once: true }}
          transition={{ duration: 4, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
        >
          <circle cx="0" cy="120" r="14" fill="#3A469D" stroke="white" strokeWidth="2" />
          <text x="0" y="124" fill="white" fontSize="10" textAnchor="middle">✈</text>
        </motion.g>
      </svg>
    </div>
  );
}
