"use client";

import { motion } from "framer-motion";
import { Check, X } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/reveal";

const rows = [
  { f: "10 kg, BLR → BOM",           bagsafe: "₹2,000", airline: "₹6,000",  courier: "₹2,400" },
  { f: "Pickup near airport",        bagsafe: true,     airline: false,      courier: false },
  { f: "Door delivery included",     bagsafe: true,     airline: false,      courier: true },
  { f: "Insurance per bag",          bagsafe: "₹5,000", airline: "₹2–3k",   courier: "₹500" },
  { f: "Tamper-proof seal & photos", bagsafe: true,     airline: false,      courier: false },
  { f: "Live WhatsApp tracking",     bagsafe: true,     airline: false,      courier: "Limited" },
  { f: "Same-day same city",         bagsafe: true,     airline: false,      courier: false },
];

export function Comparison() {
  return (
    <section className="py-24 md:py-32 bg-paper">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="section-label mb-4">
            <span className="size-1.5 rounded-full bg-brand inline-block" />
            The honest comparison
          </div>
          <h2 className="font-display text-4xl md:text-5xl tracking-[-0.028em] leading-[0.96] max-w-3xl">
            Why pay an airline{" "}
            <span className="italic-serif font-normal text-muted">to carry your bags</span>{" "}
            when a better option exists?
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-12 overflow-hidden rounded-[22px] border border-line bg-surface" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr]">
            {/* Header */}
            <div className="p-4 md:p-5 border-b border-line" />
            <div
              className="p-4 md:p-5 border-b border-line flex flex-col items-start gap-1 relative overflow-hidden"
              style={{ background: "#110F21" }}
            >
              <div className="absolute inset-0 pointer-events-none" style={{
                background: "radial-gradient(ellipse 100% 80% at 100% 100%, rgba(58,70,157,0.25), transparent 60%)"
              }} />
              <span
                className="relative text-[9px] font-mono uppercase tracking-wider font-medium px-2 py-0.5 rounded-full"
                style={{ background: "#D4F050", color: "#110F21" }}
              >★ Best value</span>
              <span className="relative font-display text-lg md:text-xl text-white">BagSafe</span>
            </div>
            <div className="p-4 md:p-5 border-b border-line">
              <span className="font-display text-lg md:text-xl text-ink-soft">Airline excess</span>
            </div>
            <div className="p-4 md:p-5 border-b border-line">
              <span className="font-display text-lg md:text-xl text-ink-soft">Courier</span>
            </div>

            {rows.map((r, i) => <Row key={i} row={r} index={i} />)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Row({ row, index }: { row: (typeof rows)[number]; index: number }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.04, duration: 0.4 }}
        className="p-4 md:p-5 text-[14px] text-ink border-t border-line font-medium"
      >
        {row.f}
      </motion.div>
      <Cell value={row.bagsafe} highlight />
      <Cell value={row.airline} />
      <Cell value={row.courier} />
    </>
  );
}

function Cell({ value, highlight = false }: { value: string | boolean; highlight?: boolean }) {
  if (typeof value === "boolean") {
    return (
      <div className={`p-4 md:p-5 border-t border-line flex items-center ${highlight ? "comparison-highlight" : ""}`}>
        {value ? (
          <span
            className="inline-flex size-6 rounded-full items-center justify-center"
            style={{
              background: highlight ? "var(--accent)" : "color-mix(in oklab, var(--accent) 20%, var(--surface))",
              color: highlight ? "#110F21" : "var(--ink-soft)",
            }}
          >
            <Check size={13} weight="bold" />
          </span>
        ) : (
          <span className="inline-flex size-6 rounded-full items-center justify-center" style={{ background: "var(--line)", color: "var(--muted)" }}>
            <X size={12} weight="bold" />
          </span>
        )}
      </div>
    );
  }
  return (
    <div className={`p-4 md:p-5 text-[14px] border-t border-line ${highlight ? "comparison-highlight font-semibold text-ink" : "text-ink-soft"}`}>
      {value}
    </div>
  );
}
