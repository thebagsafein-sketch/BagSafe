"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Seal, Stack, Medal, Broadcast } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/reveal";

const pillars = [
  { icon: Seal,      title: "Tamper-proof sealing",     body: "Unique seal photographed and SHA-256 hashed at every handoff." },
  { icon: Stack,     title: "Double-layer packaging",   body: "Bubble + corrugated wrap around every bag, fragile-rated." },
  { icon: Medal,     title: "₹5,000 insurance per bag", body: "Included by default. Top-up cover available at checkout." },
  { icon: Broadcast, title: "Live WhatsApp tracking",   body: "Updates at every checkpoint, with photos and ETA." },
];

const showcase = [
  { src: "/safety-sealed.jpg",    cap: "Tamper-proof sealed", tag: "01 · Wrapped + seal" },
  { src: "/safety-bubble.jpg",    cap: "Double-layer wrap",   tag: "02 · Bubble + corrugate" },
  { src: "/safety-insurance.jpg", cap: "₹5,000 insurance",    tag: "03 · Covered per bag" },
  { src: "/tracking-mockup.jpg",  cap: "Live WhatsApp",       tag: "04 · You see it move" },
];

export function Safety() {
  return (
    <section className="py-24 md:py-32 bg-paper">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-12">
          <Reveal className="lg:col-span-7">
            <div className="section-label mb-4">
              <span className="size-1.5 rounded-full bg-brand inline-block" />
              Safety, by design
            </div>
            <h2 className="font-display text-4xl md:text-6xl tracking-[-0.030em] leading-[0.96]">
              Your bags are in{" "}
              <span className="italic-serif font-normal text-brand">safe hands</span>.
            </h2>
          </Reveal>
          <Reveal delay={0.06} className="lg:col-span-5">
            <p className="text-ink-soft text-[16px] leading-[1.72] max-w-md">
              We treat every bag like it&apos;s our own — sealed, double-wrapped,
              insured, and tracked end-to-end. The same protocol on every
              single bag, every single time.
            </p>
          </Reveal>
        </div>

        {/* Photo showcase grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {showcase.map((s, i) => (
            <motion.figure
              key={s.src}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: i * 0.09, duration: 0.65 }}
              whileHover={{ y: -5 }}
              className="relative aspect-[4/5] rounded-[22px] overflow-hidden border border-line bg-surface group cursor-default"
              style={{ boxShadow: "var(--shadow-card)" }}
              data-cursor={s.cap}
            >
              <Image
                src={s.src} alt={s.cap} fill
                className="object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              />
              {/* Gradient veil */}
              <div className="absolute inset-0" style={{
                background: "linear-gradient(to top, rgba(16,14,31,0.72) 0%, rgba(16,14,31,0.12) 45%, transparent 68%)"
              }} />

              {/* Tag badge */}
              <div
                className="absolute top-3.5 left-3.5 inline-flex items-center px-2.5 py-1 rounded-full font-mono uppercase tracking-wider text-ink text-[10px] font-medium"
                style={{ background: "rgba(245,243,236,0.92)", backdropFilter: "blur(8px)" }}
              >
                {s.tag}
              </div>

              {/* Caption */}
              <figcaption className="absolute inset-x-4 bottom-4 text-white">
                <div className="font-display text-xl tracking-tight">{s.cap}</div>
                <div className="mt-0.5 text-white/45 text-[11px] font-mono">bagsafe.in / step {String(i + 1).padStart(2, "0")}</div>
              </figcaption>

              {/* Seal stamp on first card */}
              {i === 0 && (
                <motion.div
                  initial={{ scale: 0, rotate: -25, opacity: 0 }}
                  whileInView={{ scale: 1, rotate: -10, opacity: 1 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.5 }}
                  className="absolute -top-3 -right-3 size-20 rounded-full grid place-items-center text-center font-display leading-tight text-[12px]"
                  style={{
                    background: "var(--brand)", color: "#FAF9FF",
                    boxShadow: "0 6px 22px rgba(58,70,157,0.38)",
                  }}
                >
                  Sealed<br />
                  <span className="italic-serif text-[11px]" style={{ color: "#D4F050" }}>& signed</span>
                </motion.div>
              )}
            </motion.figure>
          ))}
        </div>

        {/* Pillars row */}
        <div className="mt-8 grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {pillars.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
              whileHover={{ y: -3 }}
              className="flex items-start gap-3 rounded-[16px] border border-line bg-surface p-4 transition-all duration-300 hover:shadow-[0_4px_18px_-6px_rgba(58,70,157,0.12)] hover:border-brand/18"
            >
              <div
                className="size-9 rounded-lg grid place-items-center shrink-0"
                style={{ background: "var(--brand-soft)" }}
              >
                <p.icon size={18} weight="fill" style={{ color: "var(--brand)" }} />
              </div>
              <div>
                <div className="font-display text-[15px] tracking-tight text-ink">{p.title}</div>
                <div className="mt-1 text-[13px] text-ink-soft leading-[1.65]">{p.body}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
