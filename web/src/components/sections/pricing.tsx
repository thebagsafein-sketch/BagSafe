"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useState } from "react";
import { CheckCircle, ArrowRight, Sparkle } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/reveal";

const BASE = 500;
const PER_KG = 150;
const presets = [5, 10, 15];
const features = ["Pickup near airport", "Tamper-proof packaging", "₹5,000 insurance", "Doorstep delivery"];

export function Pricing() {
  const [weight, setWeight] = useState(10);

  return (
    <section id="pricing" className="py-24 md:py-32 bg-paper">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="section-label mb-4">
            <span className="size-1.5 rounded-full bg-brand inline-block" />
            Pricing
          </div>
          <h2 className="font-display text-4xl md:text-6xl tracking-[-0.030em] leading-[0.96] max-w-3xl">
            Simple, transparent,{" "}
            <span className="italic-serif font-normal text-brand">no surprises</span>.
          </h2>
          <p className="mt-5 text-ink-soft text-[16px] leading-[1.72] max-w-xl">
            One flat ₹500 process fee, then ₹150/kg. Everything else — pickup,
            packaging, insurance, delivery — is included.
          </p>
        </Reveal>

        {/* Live slider calculator */}
        <Reveal delay={0.1} className="mt-12 max-w-3xl">
          <div
            className="rounded-[28px] text-paper p-7 md:p-9 relative overflow-hidden"
            style={{
              background: "#110F21",
              boxShadow: "0 20px 60px -16px rgba(79,43,255,0.30), 0 0 0 1px rgba(255,255,255,0.06)",
            }}
          >
            {/* Muted gradient */}
            <div
              className="absolute inset-0 opacity-60 pointer-events-none"
              style={{ backgroundImage: "radial-gradient(ellipse 70% 55% at 92% -8%, rgba(79,43,255,0.45), transparent 58%)" }}
            />

            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10.5px] font-mono uppercase tracking-[0.20em] text-white/42">
                  Drag to estimate your cost
                </span>
                <div className="flex items-baseline gap-1.5">
                  <AnimatedNumber value={weight} className="font-display text-2xl font-semibold text-white" />
                  <span className="text-white/45 text-[13px] font-mono">kg</span>
                </div>
              </div>

              {/* Range input */}
              <div className="mt-4 mb-2">
                {(() => {
                  const pct = ((weight - 1) / 29) * 100;
                  return (
                    <input
                      type="range" min={1} max={30} value={weight}
                      onChange={e => setWeight(Number(e.target.value))}
                      className="w-full"
                      style={{
                        background: `linear-gradient(to right, #7B52FF 0%, #7B52FF ${pct}%, rgba(255,255,255,0.10) ${pct}%, rgba(255,255,255,0.10) 100%)`,
                      }}
                    />
                  );
                })()}
              </div>
              <div className="flex justify-between font-mono text-[9px] text-white/22 uppercase tracking-wider mb-7">
                <span>1 kg</span><span>15 kg</span><span>30 kg</span>
              </div>

              <div className="flex items-end justify-between flex-wrap gap-6">
                <div>
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-white/38">All-inclusive total</div>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-white/35 text-3xl font-display">₹</span>
                    <AnimatedNumber
                      value={BASE + weight * PER_KG}
                      className="font-display text-5xl md:text-6xl tracking-[-0.035em] text-white"
                    />
                  </div>
                  <div className="mt-2 font-mono text-[12px] text-white/35">
                    ₹{BASE} fee + ₹{PER_KG} × {weight} kg
                  </div>
                </div>

                <motion.a
                  href="/book"
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 px-7 rounded-full font-semibold text-[14px] text-ink relative overflow-hidden group"
                  style={{
                    height: 48,
                    background: "linear-gradient(135deg, #D4F050 0%, #B8E030 100%)",
                    boxShadow: "0 4px 18px rgba(212,240,80,0.35)",
                  }}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/16 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  Book this <ArrowRight size={15} weight="bold" />
                </motion.a>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Preset cards */}
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {presets.map((kg, i) => {
            const total = BASE + kg * PER_KG;
            const active = weight === kg;
            const isMostPicked = kg === 10;
            return (
              <motion.button
                key={kg}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.55 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setWeight(kg)}
                className="relative text-left rounded-[24px] border p-6 transition-all duration-300"
                style={active ? {
                  background: "var(--brand)",
                  borderColor: "var(--brand)",
                  color: "#FAF9FF",
                  boxShadow: "0 14px 40px -12px rgba(79,43,255,0.42)",
                } : {
                  background: "var(--surface)",
                  borderColor: "var(--line)",
                  boxShadow: "var(--shadow-card)",
                }}
              >
                {isMostPicked && (
                  <span
                    className="absolute top-4 right-4 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full font-medium text-ink flex items-center gap-1"
                    style={{ background: "var(--accent)" }}
                  >
                    <Sparkle size={9} weight="fill" /> Popular
                  </span>
                )}
                <div className={`font-mono text-[10.5px] uppercase tracking-wider ${active ? "opacity-65" : "text-muted"}`}>
                  {kg} kg
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className={`text-2xl ${active ? "opacity-55" : "text-ink-soft"}`}>₹</span>
                  <span className={`font-display text-5xl tracking-[-0.030em] ${active ? "text-white" : "text-ink"}`}>
                    {total.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className={`mt-1 italic-serif text-[13px] ${active ? "opacity-60" : "text-muted"}`}>all inclusive</div>
                <ul className="mt-5 space-y-2 text-[13.5px]">
                  {features.map(f => (
                    <li key={f} className={`flex items-center gap-2 ${active ? "text-white/75" : "text-ink-soft"}`}>
                      <CheckCircle size={15} weight="fill" style={{ color: active ? "#D4F050" : "var(--brand)", flexShrink: 0 }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.button>
            );
          })}
        </div>

        <p className="mt-9 text-muted text-[13.5px] leading-[1.72] max-w-3xl">
          Every booking includes pickup from your location · secure packaging · ₹5,000 insurance · doorstep delivery. No hidden charges, ever.
        </p>
      </div>
    </section>
  );
}

function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const mv = useMotionValue(value);
  const rounded = useTransform(mv, v => Math.round(v).toLocaleString("en-IN"));
  const [display, setDisplay] = useState(value.toLocaleString("en-IN"));

  useEffect(() => {
    const c = animate(mv, value, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    const u = rounded.on("change", v => setDisplay(v));
    return () => { c.stop(); u(); };
  }, [value, mv, rounded]);

  return <span className={className}>{display}</span>;
}
