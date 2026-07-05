"use client";

import { motion } from "framer-motion";
import { Clock, Tag, MapPin, House } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/reveal";

const features = [
  {
    icon: Clock,
    title: "Last-minute ready",
    body: "Forgot to plan ahead? We can pick up your bags within 10 minutes. No advance booking required.",
    iconBg: "rgba(58,70,157,0.18)",
    iconBorder: "rgba(58,70,157,0.28)",
    iconColor: "#9FA7D4",
  },
  {
    icon: Tag,
    title: "No more hefty baggage fees",
    body: "Save up to 68% vs airline excess baggage. A flat ₹500 fee + ₹150/kg — everything included.",
    iconBg: "rgba(212,240,80,0.12)",
    iconBorder: "rgba(212,240,80,0.22)",
    iconColor: "#D4F050",
  },
  {
    icon: MapPin,
    title: "Friendly live tracking",
    body: "Know where your bags are at every moment. WhatsApp updates with photos at each checkpoint.",
    iconBg: "rgba(58,70,157,0.18)",
    iconBorder: "rgba(58,70,157,0.28)",
    iconColor: "#9FA7D4",
  },
  {
    icon: House,
    title: "Doorstep delivery",
    body: "We deliver to home, hotel, or any address within 1–7 days. Same-city same-day available.",
    iconBg: "rgba(212,240,80,0.12)",
    iconBorder: "rgba(212,240,80,0.22)",
    iconColor: "#D4F050",
  },
];

const stats = [
  { value: "12,400+", label: "Bags delivered safely" },
  { value: "68%",     label: "Avg saving vs airline"  },
  { value: "4.9 ★",  label: "Customer rating"         },
];

export function StressedTravelers() {
  return (
    <section
      className="relative py-28 md:py-36 overflow-hidden"
      style={{ background: "#110F21" }}   /* warmer dark — not pure black */
    >
      {/* Subtle background glow — more muted */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background: [
            "radial-gradient(ellipse 55% 48% at 80% 12%, rgba(58,70,157,0.16), transparent 62%)",
            "radial-gradient(ellipse 45% 38% at 12% 80%, rgba(103,119,186,0.10), transparent 58%)",
          ].join(", "),
        }}
      />
      {/* Very subtle dot grid */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.016) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.016) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse 65% 55% at 50% 50%, black 25%, transparent 80%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

        {/* Header */}
        <Reveal>
          <div className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.20em] mb-4" style={{ color: "rgba(168,130,255,0.60)" }}>
            <span className="size-1.5 rounded-full bg-brand-2 inline-block opacity-70" />
            Why BagSafe
          </div>
          <h2
            className="font-display font-bold tracking-[-0.030em] leading-[0.96] text-white"
            style={{ fontSize: "clamp(2.2rem, 4.8vw, 4.4rem)" }}
          >
            Designed for{" "}
            <span
              className="italic-serif font-normal"
              style={{
                background: "linear-gradient(135deg, #D4F050 0%, #B8E030 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Stressed Travelers
            </span>
          </h2>
          <p className="mt-5 text-[16px] leading-[1.75] text-white/42 max-w-lg">
            Every feature exists because a traveler was stressed. We fixed it.
          </p>
        </Reveal>

        {/* Feature grid */}
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.28, duration: 0.7 }}
          className="mt-12 grid sm:grid-cols-3 overflow-hidden rounded-[20px]"
          style={{ border: "1px solid rgba(255,255,255,0.07)" }}
        >
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="flex flex-col items-center justify-center py-9 px-6 text-center"
              style={{
                background: i === 1 ? "rgba(58,70,157,0.14)" : "rgba(255,255,255,0.025)",
                borderRight: i < 2 ? "1px solid rgba(255,255,255,0.06)" : "none",
              }}
            >
              <div
                className="font-display font-bold leading-none tracking-[-0.035em]"
                style={{
                  fontSize: "clamp(1.9rem, 4vw, 3rem)",
                  ...(i === 1 ? {
                    background: "linear-gradient(135deg, #D4F050 0%, #B8E030 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  } : { color: "rgba(255,255,255,0.88)" }),
                }}
              >
                {s.value}
              </div>
              <div className="mt-2 text-[11px] text-white/30 font-mono uppercase tracking-wider">
                {s.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function FeatureCard({ feature, index }: { feature: (typeof features)[number]; index: number }) {
  const Icon = feature.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.08, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="flex flex-col gap-4 rounded-[20px] p-6 transition-all duration-350"
      style={{ background: "rgba(255,255,255,0.032)", border: "1px solid rgba(255,255,255,0.065)" }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.background = "rgba(58,70,157,0.09)";
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(58,70,157,0.20)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.032)";
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.065)";
      }}
    >
      <div
        className="size-11 rounded-xl grid place-items-center shrink-0"
        style={{ background: feature.iconBg, border: `1px solid ${feature.iconBorder}` }}
      >
        <Icon size={21} weight="fill" style={{ color: feature.iconColor }} />
      </div>
      <div>
        <h3 className="font-display text-[18px] tracking-[-0.018em] text-white leading-snug">
          {feature.title}
        </h3>
        <p className="mt-2 text-[14px] leading-[1.70] text-white/38">
          {feature.body}
        </p>
      </div>
    </motion.div>
  );
}
