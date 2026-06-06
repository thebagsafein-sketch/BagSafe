"use client";

import { Star } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/reveal";

type Item = { quote: string; name: string; city: string };

const items: Item[] = [
  { quote: "Saved me ₹4,200 vs the IndiGo counter. Bag was at my hotel before I checked in.", name: "Aarav S.",  city: "BLR → GOI" },
  { quote: "Tamper-proof seal was still intact at my door. WhatsApp updates were genuinely reassuring.", name: "Priya K.",  city: "DEL → BOM" },
  { quote: "Used it for my wedding shopping haul. Zero stress, zero damage.", name: "Rhea M.",   city: "BOM → JAI" },
  { quote: "Pickup guy showed up in 8 minutes. Faster than my Uber.", name: "Karan V.",  city: "HYD → MAA" },
  { quote: "Cheaper than excess baggage, plus I didn't have to drag 3 bags.", name: "Neha P.",   city: "MAA → COK" },
  { quote: "Insurance covered a cracked frame — paid in 4 days. Real company.", name: "Ishaan R.", city: "BOM → BLR" },
];

export function Testimonials() {
  return (
    <section className="py-24 md:py-28 bg-paper">
      <div className="mx-auto max-w-7xl px-6 mb-12">
        <Reveal>
          <div className="section-label mb-4">
            <span className="size-1.5 rounded-full bg-brand inline-block" />
            Reviews
          </div>
          <h2 className="font-display text-4xl md:text-5xl tracking-[-0.030em] leading-[0.96] max-w-2xl">
            Travelers love a{" "}
            <span className="italic-serif font-normal text-brand">lighter day</span>.
          </h2>
          {/* Aggregate rating */}
          <div className="mt-5 flex items-center gap-3">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, k) => (
                <Star key={k} size={17} weight="fill" style={{ color: "var(--amber)" }} />
              ))}
            </div>
            <span className="font-display text-xl font-bold text-ink">4.9</span>
            <span className="text-ink-soft text-[14px]">from 12,400+ happy travelers</span>
          </div>
        </Reveal>
      </div>

      <div className="space-y-4">
        <Row dir="left"  items={items} />
        <Row dir="right" items={[...items].reverse()} />
      </div>
    </section>
  );
}

function Row({ items, dir }: { items: Item[]; dir: "left" | "right" }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden">
      <div className={`flex gap-4 ${dir === "left" ? "animate-marquee" : "animate-marquee-rtl"} will-change-transform`}>
        {row.map((t, i) => (
          <article
            key={i}
            className="shrink-0 w-[290px] md:w-[360px] rounded-[20px] bg-surface border border-line p-6 group hover:border-brand/18 transition-all duration-300 relative overflow-hidden"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            {/* Brand top-accent bar on hover */}
            <div
              className="absolute top-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"
              style={{ background: "linear-gradient(90deg, var(--brand), var(--brand-2))" }}
            />

            {/* Stars */}
            <div className="flex gap-0.5 mb-4">
              {Array.from({ length: 5 }).map((_, k) => (
                <Star key={k} size={13} weight="fill" style={{ color: "var(--amber)" }} />
              ))}
            </div>

            {/* Quote */}
            <p className="text-ink-soft text-[14.5px] leading-[1.72]">
              &ldquo;{t.quote}&rdquo;
            </p>

            {/* Attribution */}
            <div className="mt-5 flex items-center gap-2.5">
              <div
                className="size-7 rounded-full grid place-items-center text-[11px] font-bold text-paper shrink-0"
                style={{ background: "linear-gradient(135deg, var(--brand) 0%, var(--brand-2) 100%)" }}
              >
                {t.name.charAt(0)}
              </div>
              <div className="text-[13px]">
                <span className="font-semibold text-ink">{t.name}</span>
                <span className="text-muted"> · </span>
                <span className="text-muted font-mono text-[11.5px]">{t.city}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      {/* Fade edges */}
      <div className="absolute inset-y-0 left-0 w-24 pointer-events-none" style={{ background: "linear-gradient(90deg, var(--paper), transparent)" }} />
      <div className="absolute inset-y-0 right-0 w-24 pointer-events-none" style={{ background: "linear-gradient(270deg, var(--paper), transparent)" }} />
    </div>
  );
}
