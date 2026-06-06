"use client";

const logos = [
  "TechCrunch", "YourStory", "Mint", "Inc42", "ET Travel", "Forbes India", "Condé Nast", "Skift",
];

export function LogosMarquee() {
  return (
    <section className="py-10 bg-paper border-b border-line">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft mb-6">
          As seen in
        </div>
        <div className="relative overflow-hidden">
          <div className="flex gap-14 animate-marquee animate-marquee--slow whitespace-nowrap will-change-transform">
            {[...logos, ...logos].map((l, i) => (
              <span key={i} className="font-display text-2xl md:text-3xl font-medium text-ink/40 hover:text-ink transition-colors">
                {l}
              </span>
            ))}
          </div>
          <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-paper to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-paper to-transparent pointer-events-none" />
        </div>
      </div>
    </section>
  );
}
