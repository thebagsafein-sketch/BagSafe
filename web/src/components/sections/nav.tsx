"use client";

import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { List, X, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";

const links = [
  { href: "/#how",    label: "How it Works" },
  { href: "#pricing", label: "Pricing" },
  { href: "/track",   label: "Track My Bag" },
  { href: "/#faq",    label: "FAQ" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen]         = useState(false);
  const { scrollY }             = useScroll();

  useMotionValueEvent(scrollY, "change", v => setScrolled(v > 50));

  const linkClass = scrolled
    ? "text-ink-soft hover:text-ink"
    : "text-white/55 hover:text-white/88";

  const pillClass = scrolled
    ? "bg-surface/92 backdrop-blur-xl border-line shadow-[0_4px_24px_-8px_rgba(28,27,46,0.15)] max-w-3xl px-3 py-2"
    : "bg-transparent border-transparent max-w-7xl px-5 py-3";

  return (
    <motion.header
      initial={{ y: -32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-40 flex justify-center pt-4 px-4"
    >
      <motion.nav
        layout
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className={cn(
          "flex items-center justify-between gap-6 w-full rounded-full border transition-all duration-350",
          pillClass,
        )}
      >
        <Logo />

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-7 text-[14px]">
          {links.map(l => (
            <li key={l.href}>
              <a
                href={l.href}
                className={cn("relative transition-colors duration-200 font-medium link-underline", linkClass)}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right cluster */}
        <div className="flex items-center gap-2">
          <ThemeToggle compact />

          <motion.a
            href="/book"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={cn(
              "hidden sm:inline-flex items-center gap-1.5 h-9 px-5 rounded-full font-semibold text-[13px] transition-all duration-250",
              scrolled
                ? "bg-brand text-paper"
                : "bg-white/90 text-[#1C1B2E] hover:bg-white",
            )}
          >
            Book now <ArrowUpRight size={12} weight="bold" />
          </motion.a>

          {/* Hamburger */}
          <button
            onClick={() => setOpen(p => !p)}
            aria-label="Toggle menu"
            className={cn(
              "md:hidden size-9 rounded-full border grid place-items-center transition-colors",
              scrolled ? "border-line-strong text-ink" : "border-white/22 text-white/65",
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? "x" : "list"}
                initial={{ scale: 0.6, opacity: 0, rotate: -60 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.6, opacity: 0, rotate: 60 }}
                transition={{ duration: 0.16 }}
              >
                {open ? <X size={16} weight="bold" /> : <List size={16} weight="bold" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden absolute top-20 left-4 right-4 card p-5 z-50"
            style={{ boxShadow: "var(--shadow-pop)" }}
          >
            <ul className="space-y-1">
              {links.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.25 }}
                >
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center py-2.5 px-3 text-[15px] font-display text-ink rounded-xl hover:bg-brand-soft hover:text-brand transition-colors"
                  >
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-4 pt-4 border-t border-line"
            >
              <a
                href="/book"
                className="flex items-center justify-center gap-2 h-10 rounded-full font-semibold text-[14px] text-paper transition-colors"
                style={{ background: "var(--brand)" }}
              >
                Book now <ArrowUpRight size={13} weight="bold" />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
