"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 240, damping: 30, mass: 0.4 });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX, transformOrigin: "0 50%" }}
      className="fixed top-0 inset-x-0 z-[60] h-[2px]"
    >
      <div
        className="w-full h-full"
        style={{
          background: "linear-gradient(90deg, var(--brand) 0%, var(--brand-2) 50%, var(--accent) 100%)",
          opacity: 0.75,
        }}
      />
    </motion.div>
  );
}
