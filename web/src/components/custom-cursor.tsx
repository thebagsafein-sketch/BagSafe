"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 200, damping: 26, mass: 0.45 });
  const sy = useSpring(y, { stiffness: 200, damping: 26, mass: 0.45 });
  const dx = useSpring(x, { stiffness: 550, damping: 32, mass: 0.25 });
  const dy = useSpring(y, { stiffness: 550, damping: 32, mass: 0.25 });

  const [hover, setHover]   = useState(false);
  const [label, setLabel]   = useState<string | null>(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    enabledRef.current = true;
    document.documentElement.classList.add("has-custom-cursor");

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement | null;
      const interactive = t?.closest('a, button, [role="button"], input, textarea, select, [data-cursor]');
      setHover(!!interactive);
      setLabel((interactive as HTMLElement | null)?.getAttribute("data-cursor") ?? null);
    };

    const onLeave = () => { x.set(-200); y.set(-200); };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [x, y]);

  return (
    <>
      {/* Outer soft ring */}
      <motion.div
        aria-hidden style={{ x: sx, y: sy }}
        className="pointer-events-none fixed top-0 left-0 z-[98]"
      >
        <motion.div
          animate={{
            width:  hover ? 44 : 28,
            height: hover ? 44 : 28,
            opacity: hover ? 0.7 : 0.35,
          }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className="rounded-full -translate-x-1/2 -translate-y-1/2"
          style={{ border: "1px solid color-mix(in oklab, var(--brand) 50%, transparent)" }}
        />
      </motion.div>

      {/* Inner dot */}
      <motion.div
        aria-hidden style={{ x: dx, y: dy }}
        className="pointer-events-none fixed top-0 left-0 z-[100]"
      >
        <motion.div
          animate={{
            width:  hover ? 40 : 8,
            height: hover ? 40 : 8,
            backgroundColor: hover ? "var(--accent)" : "var(--brand)",
            opacity: hover ? 0.85 : 0.7,
          }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className="rounded-full -translate-x-1/2 -translate-y-1/2 mix-blend-difference grid place-items-center"
        >
          {label && hover && (
            <motion.span
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[8px] font-bold text-ink uppercase tracking-wider whitespace-nowrap"
            >
              {label}
            </motion.span>
          )}
        </motion.div>
      </motion.div>
    </>
  );
}
