import { cn } from "@/lib/cn";

export function Logo({ className, mono = false }: { className?: string; mono?: boolean }) {
  return (
    <a
      href="/"
      className={cn("inline-flex items-center gap-2 group", className)}
      data-cursor="Home"
    >
      <span
        className="relative inline-grid place-items-center size-9 rounded-full overflow-hidden transition-transform duration-300 group-hover:scale-105"
        style={{ boxShadow: "var(--shadow-glow)" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/bagsafe-mark.svg"
          alt=""
          aria-hidden
          className="size-full object-contain"
        />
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
