"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sun, Moon } from "@phosphor-icons/react/dist/ssr";
import { useTheme } from "@/components/theme-provider";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <motion.button
      onClick={toggle}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      data-cursor={isDark ? "Light" : "Dark"}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className={`relative grid place-items-center rounded-full border overflow-hidden transition-all duration-300 ${
        compact ? "size-9" : "size-10"
      }`}
      style={{
        background: isDark ? "var(--surface-3)" : "var(--surface)",
        borderColor: isDark ? "rgba(103,119,186,0.18)" : "var(--line)",
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? "moon" : "sun"}
          initial={{ y: -12, opacity: 0, rotate: -30, scale: 0.75 }}
          animate={{ y: 0,   opacity: 1, rotate: 0,   scale: 1    }}
          exit={{ y: 12,     opacity: 0, rotate: 30,  scale: 0.75 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="absolute"
        >
          {isDark
            ? <Moon size={16} weight="fill" style={{ color: "var(--brand-2)" }} />
            : <Sun  size={16} weight="fill" style={{ color: "var(--amber)" }} />
          }
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
