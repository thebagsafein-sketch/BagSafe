"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CaretDown, ChatCircle } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { Reveal } from "@/components/ui/reveal";

const faqs = [
  { q: "How does the pricing work?",
    a: "A flat ₹500 process fee plus ₹150/kg covers pickup, double-layer packaging, ₹5,000 insurance, and doorstep delivery. Add-ons like express or extra cover are priced separately and shown before payment." },
  { q: "Where do you pick up my bags?",
    a: "Anywhere within a 5 km radius of the airport — hotel lobby, café, kerbside. You'll see exact pickup points during booking and can chat with the agent over WhatsApp." },
  { q: "How long does delivery take?",
    a: "Same-day for same-city deliveries. 1–7 days outstation depending on distance. Your specific ETA is shown before payment." },
  { q: "What if my bag is damaged or lost?",
    a: "Every bag is insured for ₹5,000 by default — extendable. File a claim from your dashboard with photos; we assess and pay out within 7 days." },
  { q: "What can't I send?",
    a: "Cash, jewellery, perishables, liquids over 500 ml, electronics over ₹1L declared value (extra insurance required), and anything illegal. Full list shown at checkout." },
  { q: "How do you keep my bag secure?",
    a: "Tamper-proof seals photographed at every handoff, double-layer packaging, per-bag QR + photo chain, and live WhatsApp updates the whole way." },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 md:py-32 bg-paper">
      <div className="mx-auto max-w-3xl px-6">

        <Reveal className="text-center">
          <div className="section-label mb-4 justify-center">
            <span className="size-1.5 rounded-full bg-brand inline-block" />
            Common questions
          </div>
          <h2 className="font-display text-4xl md:text-5xl tracking-[-0.028em]">
            Frequently{" "}
            <span className="italic-serif font-normal text-brand">asked</span>
          </h2>
          <p className="mt-4 text-ink-soft text-[16px] leading-[1.72] max-w-md mx-auto">
            Everything you need to know. Can&apos;t find the answer?{" "}
            <a href="#" className="text-brand underline underline-offset-2 decoration-brand/30 hover:decoration-brand transition-colors">Chat with us.</a>
          </p>
        </Reveal>

        <div className="mt-12 space-y-2">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.45 }}
                className="rounded-[18px] overflow-hidden border transition-all duration-300"
                style={{
                  borderColor: isOpen ? "color-mix(in oklab, var(--brand) 30%, var(--line))" : "var(--line)",
                  boxShadow: isOpen ? "var(--shadow-glow)" : "none",
                  background: "var(--surface)",
                }}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left group"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4">
                    {/* Number */}
                    <span
                      className="shrink-0 size-7 rounded-full font-mono text-[10px] grid place-items-center font-semibold transition-all duration-250"
                      style={isOpen
                        ? { background: "var(--brand)", color: "#FAF9FF" }
                        : { background: "var(--brand-soft)", color: "var(--brand)" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="text-[16px] md:text-[17px] font-display tracking-[-0.015em] transition-colors duration-200"
                      style={{ color: isOpen ? "var(--brand)" : "var(--ink)" }}
                    >
                      {f.q}
                    </span>
                  </div>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    className="shrink-0 size-7 rounded-full grid place-items-center transition-all duration-250"
                    style={isOpen
                      ? { background: "var(--brand)", color: "#FAF9FF" }
                      : { background: "var(--surface-3)", color: "var(--ink-soft)" }}
                  >
                    <CaretDown size={15} weight="bold" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 pl-[60px] text-[15px] leading-[1.75] text-ink-soft">
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Support CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 p-5 rounded-[20px] border border-line bg-surface"
        >
          <div
            className="size-10 rounded-full grid place-items-center shrink-0"
            style={{ background: "var(--brand-soft)" }}
          >
            <ChatCircle size={20} weight="fill" style={{ color: "var(--brand)" }} />
          </div>
          <div className="text-center sm:text-left">
            <div className="font-display text-[16px] text-ink">Still have questions?</div>
            <div className="text-ink-soft text-[13.5px] mt-0.5">Our team replies on WhatsApp within 60 seconds.</div>
          </div>
          <motion.a
            href="#"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="sm:ml-auto inline-flex items-center gap-2 h-10 px-6 rounded-full font-semibold text-[14px] text-paper"
            style={{ background: "var(--brand)", boxShadow: "0 4px 14px rgba(58,70,157,0.28)" }}
          >
            Chat with us
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
