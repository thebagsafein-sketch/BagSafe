"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, InstagramLogo, TwitterLogo, LinkedinLogo, YoutubeLogo } from "@phosphor-icons/react/dist/ssr";
import { Logo } from "@/components/ui/logo";
import { useState } from "react";

export function FooterCTA() {
  return (
    <>
      {/* CTA Card */}
      <section className="px-5 sm:px-6 pb-10">
        <div
          className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] p-10 md:p-16 grain"
          style={{ background: "#0E0D1F", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          {/* Muted gradient layers */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: [
                "radial-gradient(ellipse 80% 65% at 85% 110%, rgba(79,43,255,0.55), transparent 58%)",
                "radial-gradient(ellipse 45% 36% at 0% 0%, rgba(212,240,80,0.12), transparent 55%)",
              ].join(", "),
            }}
          />

          <div className="relative grid md:grid-cols-12 gap-10 items-end">
            <div className="md:col-span-8">
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/28 mb-5"
              >
                ✦ Ready to go?
              </motion.p>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.07 }}
                className="font-display font-bold leading-[0.92] tracking-[-0.038em] text-white"
                style={{ fontSize: "clamp(3rem, 8vw, 7.5rem)" }}
              >
                Ready to{" "}
                <span
                  className="italic-serif font-normal"
                  style={{
                    background: "linear-gradient(135deg, #D4F050 0%, #B8E030 100%)",
                    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                  }}
                >
                  fly light?
                </span>
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.14 }}
                className="mt-6 text-white/42 text-[16px] leading-[1.72] max-w-md"
              >
                Book your pickup in 2 minutes. We&apos;ll handle the rest — from
                airport kerb to your doorstep.
              </motion.p>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.20 }}
              className="md:col-span-4 flex md:justify-end"
            >
              <motion.a
                href="/book"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2.5 rounded-full font-bold text-ink relative overflow-hidden group"
                style={{
                  background: "linear-gradient(135deg, #D4F050 0%, #B8E030 100%)",
                  boxShadow: "0 4px 28px rgba(212,240,80,0.40)",
                  padding: "16px 32px", fontSize: "16px",
                }}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/16 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                Book my pickup <ArrowUpRight size={18} weight="bold" />
              </motion.a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-paper border-t border-line">
        <div className="mx-auto max-w-7xl px-6 py-14 grid lg:grid-cols-12 gap-10">

          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-4 text-[14px] text-ink-soft leading-[1.72] max-w-xs">
              Airport-to-doorstep luggage forwarding. Cheaper than airline
              excess, safer than a courier.
            </p>
            <Newsletter />
            <div className="mt-6 flex items-center gap-2">
              {[
                { I: InstagramLogo, label: "Instagram" },
                { I: TwitterLogo,   label: "Twitter"   },
                { I: LinkedinLogo,  label: "LinkedIn"  },
                { I: YoutubeLogo,   label: "YouTube"   },
              ].map(({ I, label }, i) => (
                <motion.a
                  key={i} href="#" aria-label={label}
                  whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.95 }}
                  className="size-9 rounded-full border border-line grid place-items-center text-muted transition-all duration-200 hover:border-brand hover:text-brand hover:bg-brand-soft"
                >
                  <I size={16} weight="fill" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {[
            { title: "Product",   links: ["How it works", "Pricing", "Track my bag", "B2B / Corporate", "Become an agent"] },
            { title: "Company",   links: ["About", "Careers", "Press", "Newsroom", "Contact"] },
            { title: "Resources", links: ["Help center", "Status", "API docs", "Insurance terms", "Sustainability"] },
            { title: "Legal",     links: ["Terms", "Privacy", "Refunds", "Prohibited items", "DPDP compliance"] },
          ].map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <div className="text-[10.5px] font-mono uppercase tracking-[0.20em] text-muted mb-4">{col.title}</div>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-[14px] text-ink-soft hover:text-brand transition-colors duration-200 link-underline">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Mega text */}
        <div className="overflow-hidden border-t border-line">
          <div className="py-8 text-center select-none" aria-hidden>
            <div
              className="font-display leading-[0.88] tracking-[-0.05em]"
              style={{
                fontSize: "clamp(10vw, 18vw, 280px)",
                color: "transparent",
                WebkitTextStroke: "1px color-mix(in oklab, var(--brand) 14%, var(--line))",
              }}
            >
              BagSafe<span className="italic-serif">.</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-line">
          <div className="mx-auto max-w-7xl px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[12px] text-muted font-mono">
            <span>© {new Date().getFullYear()} BagSafe Technologies Pvt. Ltd.</span>
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-accent opacity-70" />
              <span>Made for travelers who refuse to overpay.</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

function Newsletter() {
  const [email, setEmail]   = useState("");
  const [sent, setSent]     = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <form
      onSubmit={e => { e.preventDefault(); if (email.includes("@")) setSent(true); }}
      className="mt-6 max-w-sm"
    >
      <label className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-muted mb-2 block">
        Get launch updates
      </label>
      <div className="flex items-center gap-2">
        <div
          className="flex-1 flex items-center h-10 rounded-full border bg-surface transition-all duration-200"
          style={{
            borderColor: focused ? "var(--brand)" : "var(--line-strong)",
            boxShadow:   focused ? "0 0 0 3px rgba(79,43,255,0.08)" : "none",
          }}
        >
          <input
            value={email}
            onChange={e => setEmail(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="you@email.com"
            className="flex-1 h-full px-4 bg-transparent text-[14px] focus:outline-none text-ink placeholder:text-muted"
          />
        </div>
        <button
          type="submit"
          className="h-10 px-5 rounded-full font-semibold text-[13px] transition-all duration-200 whitespace-nowrap"
          style={sent
            ? { background: "var(--brand-soft)", color: "var(--brand)" }
            : { background: "var(--ink)", color: "var(--paper)" }}
          onMouseEnter={e => { if (!sent) (e.currentTarget as HTMLElement).style.background = "var(--brand)"; }}
          onMouseLeave={e => { if (!sent) (e.currentTarget as HTMLElement).style.background = "var(--ink)"; }}
        >
          {sent ? "✓ Done" : "Subscribe"}
        </button>
      </div>
    </form>
  );
}
