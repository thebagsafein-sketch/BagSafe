"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import {
  Calendar,
  MapPin,
  Airplane,
  House,
  ArrowRight,
} from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/reveal";

const steps = [
  {
    n: "01",
    icon: Calendar,
    title: "Book in 2 minutes",
    body: "Tell us your flight details and how much extra you're carrying. We'll handle everything from here.",
  },
  {
    n: "02",
    icon: MapPin,
    title: "We come to you",
    body: "Our team meets you near the airport, weighs your bags, tags them, and gives you a photo receipt on the spot.",
  },
  {
    n: "03",
    icon: Airplane,
    title: "You fly light",
    body: "Before you reach your destination, we move your luggage through our secure hub network.",
  },
  {
    n: "04",
    icon: House,
    title: "Doorstep delivery",
    body: "Home, hotel, or any address within 1–7 days, with live WhatsApp tracking the whole way.",
  },
];

export function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 20%"],
  });
  const railScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="how" ref={sectionRef} className="py-24 md:py-32 bg-paper relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section header */}
        <Reveal className="max-w-2xl mb-14 md:mb-18">
          <div className="section-label mb-4">
            <span className="size-1.5 rounded-full bg-brand inline-block" />
            How it works
          </div>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl tracking-[-0.030em] leading-[0.96]">
            From check-in stress to{" "}
            <span className="italic-serif font-normal text-brand">zero worries</span>,
            in four steps.
          </h2>
        </Reveal>

        {/* Two-column layout */}
        <div className="grid lg:grid-cols-[1fr_1fr] gap-10 xl:gap-16 items-start">

          {/* LEFT — sticky photo */}
          <div className="lg:sticky lg:top-28 self-start">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-[26px] overflow-hidden"
              style={{
                height: "clamp(320px, 55vh, 560px)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <Image
                src="/tracking-mockup.jpg"
                alt="Traveller tracking their bag on WhatsApp"
                fill
                className="object-cover object-top"
                sizes="(min-width: 1024px) 45vw, 100vw"
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to top, rgba(16,14,31,0.68) 0%, rgba(16,14,31,0.08) 50%, transparent 100%)" }}
              />

              {/* Step count badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, type: "spring", stiffness: 200, damping: 18 }}
                className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full text-ink text-[11px] font-mono uppercase tracking-wider font-medium"
                style={{ background: "rgba(245,243,236,0.92)", backdropFilter: "blur(10px)" }}
              >
                4 simple steps
              </motion.div>

              {/* Bottom caption */}
              <div className="absolute inset-x-5 bottom-5">
                <div className="font-display text-2xl tracking-tight leading-snug text-white">
                  You fly light.<br />
                  <span className="italic-serif font-normal" style={{ color: "#D4F050" }}>We deliver.</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT — steps */}
          <div className="relative">
            {/* Animated vertical rail */}
            <div className="absolute left-[22px] top-4 bottom-4 w-px hidden sm:block overflow-hidden" style={{ background: "var(--line)" }}>
              <motion.div
                style={{ scaleY: railScaleY, transformOrigin: "top" }}
                className="absolute inset-0"
              >
                <div
                  className="w-full h-full"
                  style={{ background: "linear-gradient(to bottom, var(--brand), var(--brand-2) 60%, var(--accent))" }}
                />
              </motion.div>
            </div>

            <ol className="space-y-5">
              {steps.map((s, i) => (
                <StepCard key={s.n} step={s} index={i} />
              ))}
            </ol>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.55 }}
              className="mt-10 sm:pl-12"
            >
              <motion.a
                href="/book"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2.5 h-11 px-7 rounded-full font-semibold text-[14px] text-paper transition-all"
                style={{ background: "var(--ink)", boxShadow: "var(--shadow-card)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "var(--brand)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "var(--ink)"; }}
              >
                Book my pickup <ArrowRight size={15} weight="bold" />
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepCard({ step, index }: { step: (typeof steps)[number]; index: number }) {
  const Icon = step.icon;
  return (
    <motion.li
      initial={{ opacity: 0, x: 22 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="flex gap-5 sm:gap-6 items-start group"
    >
      {/* Step icon */}
      <div className="relative shrink-0 mt-1">
        <div
          className="size-11 rounded-2xl grid place-items-center"
          style={{ background: "var(--surface)", border: "1px solid var(--line)", boxShadow: "var(--shadow-card)" }}
        >
          <Icon size={21} weight="duotone" style={{ color: "var(--brand)" }} />
        </div>
        <span
          className="absolute -top-1.5 -right-1.5 size-5 rounded-full font-mono text-[9px] grid place-items-center font-bold text-paper"
          style={{ background: "var(--brand)" }}
        >
          {index + 1}
        </span>
      </div>

      {/* Content card */}
      <div
        className="flex-1 rounded-[18px] p-5 transition-all duration-300 relative overflow-hidden group-hover:shadow-[0_4px_20px_-6px_rgba(79,43,255,0.12)]"
        style={{ background: "var(--surface)", border: "1px solid var(--line)", boxShadow: "var(--shadow-card)" }}
      >
        {/* Left accent bar on hover */}
        <div
          className="absolute left-0 top-4 bottom-4 w-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: "var(--brand)" }}
        />
        <h3 className="font-display text-[19px] md:text-[21px] tracking-[-0.018em] text-ink group-hover:text-brand transition-colors duration-200">
          {step.title}
        </h3>
        <p className="mt-2 text-[14.5px] text-ink-soft leading-[1.72]">
          {step.body}
        </p>
      </div>
    </motion.li>
  );
}
