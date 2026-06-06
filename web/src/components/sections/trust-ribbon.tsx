"use client";

import { motion } from "framer-motion";
import { Lightning, ShieldCheck, Package, Truck } from "@phosphor-icons/react/dist/ssr";

const chips = [
  { icon: Lightning,   label: "10-min pickup",       iconColor: "var(--brand)",  bg: "var(--brand-soft)" },
  { icon: ShieldCheck, label: "₹5,000 insured",       iconColor: "var(--brand)",  bg: "var(--brand-soft)" },
  { icon: Package,     label: "Tamper-proof sealed",  iconColor: "var(--brand)",  bg: "var(--brand-soft)" },
  { icon: Truck,       label: "Same-day · same-city", iconColor: "var(--brand)",  bg: "var(--brand-soft)" },
];

export function TrustRibbon() {
  return (
    <section className="py-8 border-y border-line bg-paper">
      <div className="mx-auto max-w-7xl px-6">
        <ul className="flex flex-wrap items-center justify-between gap-y-3 gap-x-4">
          {chips.map(({ icon: Icon, label, iconColor, bg }, i) => (
            <motion.li
              key={label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.45 }}
              whileHover={{ y: -2 }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-surface border border-line text-ink text-[14px] font-medium cursor-default"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <span
                className="size-6 rounded-full grid place-items-center shrink-0"
                style={{ background: bg }}
              >
                <Icon size={14} weight="fill" style={{ color: iconColor }} />
              </span>
              {label}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
