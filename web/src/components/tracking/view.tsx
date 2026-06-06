"use client";

import { motion, useMotionValue, animate } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Airplane, CheckCircle, ChatCircleDots, Seal, Shield, MapPin, Camera, Package } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { Button } from "@/components/ui/button";

const events = [
  { time: "12:42 PM", title: "Booking confirmed",  body: "Pickup scheduled at BLR T1.", icon: CheckCircle, done: true },
  { time: "12:51 PM", title: "Bag sealed & tagged", body: "Photo evidence stored. Seal #BS-9F2A.", icon: Seal,        done: true, photo: true },
  { time: "1:18 PM",  title: "In transit to hub",   body: "Driver Anil · BLR Whitefield hub.", icon: Airplane,         done: true },
  { time: "1:42 PM",  title: "Inbound at hub",      body: "Quality check passed.", icon: Package,          done: true },
  { time: "2:35 PM",  title: "Out for delivery",    body: "Last-mile partner: Ravi · ETA 4:30 PM", icon: MapPin,    done: false, active: true },
  { time: "—",        title: "Delivered",           body: "Signature & photo on delivery.", icon: CheckCircle, done: false },
];

export function TrackingView({ code }: { code: string }) {
  const etaIso = useMemo(() => Date.now() + 1000 * 60 * 47, []);
  return (
    <div className="grid lg:grid-cols-[1.2fr_1fr] gap-8">
      <div>
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft">Booking</div>
            <h1 className="font-display text-3xl md:text-4xl tracking-[-0.025em] mt-1">
              <span className="font-mono">{code}</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent text-ink text-[11px] font-mono uppercase tracking-wider">
              <span className="size-1.5 rounded-full bg-ink animate-pulse" /> LIVE
            </span>
            <Button variant="ghost" size="sm">
              <ChatCircleDots size={16} weight="fill" /> Chat
            </Button>
          </div>
        </div>

        {/* Map placeholder */}
        <div className="card overflow-hidden">
          <MapVisual />
        </div>

        {/* ETA card */}
        <div className="mt-6 grid sm:grid-cols-3 gap-4">
          <ETACard etaTs={etaIso} />
          <Stat label="Distance left" value="6.8 km" />
          <Stat label="Insured for" value="₹5,000" />
        </div>

        {/* Timeline */}
        <div className="mt-10 card p-6 md:p-8">
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft mb-5">✦ Timeline</div>
          <ol className="relative pl-8">
            <span className="absolute left-3 top-2 bottom-2 w-px bg-line-strong" />
            {events.map((e, i) => (
              <Event key={i} e={e} index={i} />
            ))}
          </ol>
        </div>
      </div>

      {/* Right column */}
      <aside className="space-y-4">
        <div className="card p-6">
          <div className="flex items-start gap-4">
            <div className="size-14 rounded-2xl bg-ink text-paper grid place-items-center">
              <Package size={26} weight="fill" />
            </div>
            <div className="flex-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-ink-soft">Bag · 1 of 1</div>
              <div className="font-display text-xl">10 kg · Standard</div>
              <div className="text-sm text-ink-soft mt-1">Seal #BS-9F2A · QR scanned 5×</div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {["/safety-bubble.jpg", "/tracking-mockup.jpg", "/hero-architecture.jpg"].map((src, i) => (
              <button key={i} className="relative aspect-square rounded-xl overflow-hidden group" data-cursor="View">
                <Image src={src} alt={`Photo ${i + 1}`} fill className="object-cover group-hover:scale-105 transition-transform" />
                <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-ink/70 text-paper text-[9px] font-mono">
                  <Camera size={10} /> #{i + 1}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft mb-4">✦ Route</div>
          <RouteMini />
          <div className="mt-4 flex items-center justify-between text-sm">
            <div>
              <div className="text-ink-soft text-[11px] font-mono">FROM</div>
              <div className="font-display text-xl">BLR T1</div>
              <div className="text-ink-soft">Bengaluru</div>
            </div>
            <Airplane size={20} className="text-brand rotate-90" weight="fill" />
            <div className="text-right">
              <div className="text-ink-soft text-[11px] font-mono">TO</div>
              <div className="font-display text-xl">Whitefield</div>
              <div className="text-ink-soft">Bengaluru</div>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-ink text-paper">
          <div className="flex items-center gap-3 mb-3">
            <Shield size={22} weight="fill" className="text-accent" />
            <div className="font-display text-lg">Need help?</div>
          </div>
          <p className="text-sm text-paper/70">
            Our support team replies on WhatsApp within 60 seconds.
          </p>
          <Button variant="lime" className="mt-4 w-full">
            <ChatCircleDots size={16} weight="fill" /> Chat with us
          </Button>
        </div>
      </aside>
    </div>
  );
}

function Event({ e, index }: { e: (typeof events)[number]; index: number }) {
  const Icon = e.icon;
  return (
    <motion.li
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="relative pb-7 last:pb-0"
    >
      <span
        className={`absolute -left-[26px] top-0.5 size-6 rounded-full grid place-items-center border-2 ${
          e.done ? "bg-brand border-brand text-paper" :
          e.active ? "bg-accent border-ink text-ink animate-pulse" :
          "bg-paper border-line-strong text-ink-soft"
        }`}
      >
        <Icon size={14} weight={e.done ? "fill" : "bold"} />
      </span>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className={`font-display text-lg ${e.active ? "text-brand" : ""}`}>{e.title}</h3>
        <span className="font-mono text-xs text-ink-soft">{e.time}</span>
      </div>
      <p className="text-sm text-ink-soft mt-1">{e.body}</p>
      {e.photo && (
        <div className="mt-3 inline-flex gap-2">
          <div className="size-16 rounded-lg overflow-hidden bg-ink/5 relative">
            <Image src="/safety-bubble.jpg" alt="Seal photo" fill className="object-cover" />
          </div>
        </div>
      )}
    </motion.li>
  );
}

function ETACard({ etaTs }: { etaTs: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, etaTs - now);
  const mm = Math.floor(left / 60000);
  const ss = Math.floor((left % 60000) / 1000).toString().padStart(2, "0");
  return (
    <div className="card p-5 bg-brand text-paper">
      <div className="text-[11px] font-mono uppercase tracking-wider text-accent">ETA</div>
      <div className="font-display text-3xl tracking-[-0.02em] mt-1 font-mono">
        {mm}:{ss}
      </div>
      <div className="text-xs text-paper/70 mt-0.5">until doorstep</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-5">
      <div className="text-[11px] font-mono uppercase tracking-wider text-ink-soft">{label}</div>
      <div className="font-display text-3xl tracking-[-0.02em] mt-1">{value}</div>
    </div>
  );
}

function MapVisual() {
  const progress = useMotionValue(0);
  useEffect(() => {
    const ctrl = animate(progress, 0.62, { duration: 1.8, ease: [0.22, 1, 0.36, 1] });
    return () => ctrl.stop();
  }, [progress]);
  return (
    <div className="relative aspect-[16/10] bg-ink overflow-hidden">
      {/* "Map" grid */}
      <div className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(246,244,238,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(246,244,238,0.08) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }} />
      {/* Aurora */}
      <div className="absolute inset-0"
        style={{ backgroundImage: "radial-gradient(600px 300px at 25% 80%, rgba(79,43,255,0.45), transparent), radial-gradient(400px 200px at 80% 20%, rgba(232,255,92,0.18), transparent)" }} />

      {/* Route */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 500" fill="none">
        <path
          d="M 80 400 C 220 380 280 280 380 270 S 560 220 720 80"
          stroke="rgba(246,244,238,0.18)" strokeWidth="3" strokeDasharray="6 8"
        />
        <motion.path
          d="M 80 400 C 220 380 280 280 380 270 S 560 220 720 80"
          stroke="#E8FF5C" strokeWidth="3.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 0.62 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        />
        {/* Origin */}
        <circle cx="80" cy="400" r="10" fill="#E8FF5C" />
        <circle cx="80" cy="400" r="18" fill="transparent" stroke="#E8FF5C" strokeWidth="1.5" opacity="0.5" />
        {/* Destination */}
        <circle cx="720" cy="80" r="10" fill="#4F2BFF" />
        <circle cx="720" cy="80" r="18" fill="transparent" stroke="#4F2BFF" strokeWidth="1.5" opacity="0.5" />
      </svg>

      {/* Driver marker */}
      <motion.div
        initial={{ left: "10%", top: "80%" }}
        animate={{ left: "52%", top: "55%" }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -translate-x-1/2 -translate-y-1/2"
      >
        <span className="relative grid place-items-center">
          <span className="absolute size-12 rounded-full bg-accent opacity-30 animate-ping" />
          <span className="relative size-10 rounded-full bg-paper border-4 border-accent grid place-items-center text-ink">
            <Airplane size={14} weight="fill" className="rotate-45" />
          </span>
        </span>
      </motion.div>

      {/* Labels */}
      <div className="absolute bottom-4 left-4 text-paper">
        <div className="text-[10px] font-mono uppercase tracking-wider opacity-60">From</div>
        <div className="font-display text-xl">Kempegowda T1 ✦ BLR</div>
      </div>
      <div className="absolute top-4 right-4 text-paper text-right">
        <div className="text-[10px] font-mono uppercase tracking-wider opacity-60">To</div>
        <div className="font-display text-xl">Whitefield 560066</div>
      </div>
    </div>
  );
}

function RouteMini() {
  return (
    <svg viewBox="0 0 280 80" className="w-full" fill="none">
      <line x1="20" y1="40" x2="260" y2="40" stroke="rgba(11,11,16,0.1)" strokeWidth="2" strokeDasharray="3 5" />
      <motion.line
        x1="20" y1="40" x2="170" y2="40"
        stroke="#4F2BFF" strokeWidth="3" strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2 }}
      />
      <circle cx="20" cy="40" r="6" fill="#4F2BFF" />
      <circle cx="260" cy="40" r="6" fill="#0B0B10" />
      <circle cx="170" cy="40" r="8" fill="#E8FF5C" stroke="#0B0B10" strokeWidth="2" />
    </svg>
  );
}
