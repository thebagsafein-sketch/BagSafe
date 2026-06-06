import { cn } from "@/lib/cn";

export function Logo({ className, mono = false }: { className?: string; mono?: boolean }) {
  return (
    <a
      href="/"
      className={cn("inline-flex items-center gap-2 group", className)}
      data-cursor="Home"
    >
      <span
        className="relative inline-grid place-items-center size-8 rounded-xl overflow-hidden transition-all duration-300"
        style={{ background: "var(--ink)" }}
      >
        <svg viewBox="0 0 32 32" className="size-[18px] relative z-10" fill="none" aria-hidden>
          <path
            d="M8 12h16v14a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V12Z"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            className="text-paper"
          />
          <path
            d="M12 12V8a4 4 0 0 1 8 0v4"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
            className="text-paper"
          />
          <circle cx="22" cy="20" r="2" style={{ fill: "var(--accent)" }} />
        </svg>
        <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: "var(--brand)" }} />
      </span>

      <span className={cn(
        "font-display text-[19px] font-semibold tracking-tight leading-none transition-colors duration-200",
        mono ? "text-paper" : "text-ink",
      )}>
        BagSafe<span style={{ color: "var(--brand)" }}>.</span>
      </span>
    </a>
  );
}
