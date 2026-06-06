"use client";

import { motion, AnimatePresence } from "framer-motion";
import { WhatsappLogo, X } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState } from "react";

export function FloatingWhatsApp() {
  const [show, setShow]     = useState(false);
  const [tip, setTip]       = useState(false);
  const [dismissed, setDismiss] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShow(true), 1000);
    const t2 = setTimeout(() => { if (!dismissed) setTip(true); }, 2800);
    const t3 = setTimeout(() => setTip(false), 10000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [dismissed]);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
      {/* Tooltip */}
      <AnimatePresence>
        {tip && !dismissed && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="relative max-w-[220px] rounded-2xl p-3.5 text-[13px]"
            style={{ background: "var(--surface)", border: "1px solid var(--line)", boxShadow: "var(--shadow-pop)" }}
          >
            <button
              onClick={() => { setTip(false); setDismiss(true); }}
              className="absolute top-2 right-2 size-5 rounded-full grid place-items-center text-muted hover:text-ink hover:bg-surface-3 transition-colors"
              aria-label="Dismiss"
            >
              <X size={10} weight="bold" />
            </button>
            <div className="flex items-start gap-2.5 pr-4">
              <div className="size-7 rounded-full grid place-items-center shrink-0" style={{ background: "rgba(37,211,102,0.10)" }}>
                <WhatsappLogo size={14} weight="fill" style={{ color: "#25D366" }} />
              </div>
              <div>
                <div className="font-semibold text-ink text-[13px]">Need help?</div>
                <div className="text-muted text-[12px] mt-0.5 leading-snug">We reply on WhatsApp in under 60 sec.</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <AnimatePresence>
        {show && (
          <motion.a
            href="https://wa.me/919999999999?text=Hi%20BagSafe%2C%20I%20want%20to%20book%20a%20pickup"
            target="_blank" rel="noopener noreferrer"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            data-cursor="Chat"
            aria-label="Chat on WhatsApp"
            className="size-13 rounded-full grid place-items-center"
            style={{
              width: 52, height: 52,
              background: "#25D366",
              boxShadow: "0 6px 22px rgba(37,211,102,0.40)",
            }}
          >
            <WhatsappLogo size={26} weight="fill" className="text-white" />
          </motion.a>
        )}
      </AnimatePresence>
    </div>
  );
}
