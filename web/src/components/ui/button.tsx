"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/cn";
import { forwardRef, useRef } from "react";

type Variant = "primary" | "ghost" | "lime" | "outline-dark";
type Size = "sm" | "md" | "lg" | "xl";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: Variant;
  size?: Size;
  magnetic?: boolean;
  children?: React.ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-ink text-paper hover:bg-brand transition-all duration-250",
  ghost:
    "bg-transparent text-ink border border-line-strong hover:border-brand hover:bg-brand-soft hover:text-brand transition-all duration-250",
  lime:
    "text-ink font-semibold transition-all duration-250",
  "outline-dark":
    "bg-transparent text-paper border border-paper/22 hover:bg-paper hover:text-ink transition-all duration-250",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-10 px-6 text-[14px]",
  lg: "h-12 px-7 text-[15px]",
  xl: "h-14 px-9 text-[16px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "primary", size = "md", magnetic = true, children, onMouseMove, onMouseLeave, style, ...rest },
    ref,
  ) {
    const inner = useRef<HTMLSpanElement>(null);

    const variantStyles: React.CSSProperties =
      variant === "lime"
        ? {
            background: "linear-gradient(135deg, #D4F050 0%, #B8E030 100%)",
            boxShadow: "0 3px 14px rgba(212,240,80,0.28)",
          }
        : {};

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        whileHover={{ y: -1 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        onMouseMove={e => {
          if (magnetic && inner.current) {
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            inner.current.style.transform = `translate(${px * 7}px, ${py * 5}px)`;
          }
          onMouseMove?.(e);
        }}
        onMouseLeave={e => {
          if (inner.current) inner.current.style.transform = "translate(0,0)";
          onMouseLeave?.(e);
        }}
        style={{ ...variantStyles, ...style }}
        className={cn(
          "relative inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-tight whitespace-nowrap overflow-hidden",
          variants[variant],
          sizes[size],
          className,
        )}
        {...rest}
      >
        <span
          ref={inner}
          className="inline-flex items-center gap-2 transition-transform duration-150 will-change-transform"
        >
          {children}
        </span>
      </motion.button>
    );
  },
);
