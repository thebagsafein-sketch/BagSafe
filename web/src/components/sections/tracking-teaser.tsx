"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";
import { MapPin, ChatCircleDots, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";

export function TrackingTeaser() {
  return (
    <section id="track" className="py-28 md:py-36 bg-paper">
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-14 items-center">
        <Reveal>
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft mb-3">
            ✦ Live tracking
          </div>
          <h2 className="font-display text-5xl md:text-7xl tracking-[-0.035em] leading-[0.95]">
            Know exactly where your bag is — <span className="italic-serif font-normal text-brand">every minute</span>.
          </h2>
          <p className="mt-5 text-ink-soft text-lg max-w-md">
            Watch your bag move from pickup to your door. WhatsApp updates at
            every checkpoint, with photos and live ETA.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg">
              <a href="/track" className="inline-flex items-center gap-2">
                <MapPin size={16} weight="fill" /> Track my bag
              </a>
            </Button>
            <Button variant="ghost" size="lg">
              <ChatCircleDots size={16} weight="fill" /> Chat on WhatsApp
            </Button>
          </div>

          <ul className="mt-10 space-y-3">
            {[
              { t: "Pickup confirmed",    s: "12:42 PM" },
              { t: "Bag sealed & tagged", s: "12:51 PM" },
              { t: "In transit to hub",   s: "1:18 PM" },
              { t: "Out for delivery",    s: "ETA 4:30 PM" },
            ].map((e, i) => (
              <motion.li
                key={e.t}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex items-center justify-between gap-3 text-sm border-b border-line pb-3"
              >
                <span className="flex items-center gap-3 text-ink/90">
                  <span className={`size-2 rounded-full ${i < 3 ? "bg-brand" : "bg-accent animate-pulse"}`} />
                  {e.t}
                </span>
                <span className="font-mono text-xs text-ink-soft">{e.s}</span>
              </motion.li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.15}>
          <motion.div
            whileHover={{ rotate: -1.5, y: -6 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="relative aspect-[4/5] rounded-[28px] overflow-hidden shadow-[0_40px_100px_-30px_rgba(11,11,16,0.45)]"
          >
            <Image src="/tracking-mockup.jpg" alt="BagSafe live tracking on a phone" fill className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
            <ArrowRight size={28} weight="bold" className="absolute bottom-6 right-6 text-paper" />
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
