"use client";

import { motion, useMotionValue, animate } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Airplane, CheckCircle, ChatCircleDots, Seal, Shield,
  MapPin, Camera, Package, Spinner, WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import type { TrackResponse, TrackingEvent, ShiprocketScan, BookingStatus } from "@/types/bagsafe";

// ── Status → human label map ──────────────────────────────────────────────────
const STATUS_LABELS: Record<BookingStatus, string> = {
  DRAFT:             "Awaiting Payment",
  QUOTED:            "Awaiting Payment",
  PAID:              "Booking Confirmed",
  PICKUP_SCHEDULED:  "Pickup Scheduled",
  AGENT_ASSIGNED:    "Agent Assigned",
  AGENT_EN_ROUTE:    "Agent On the Way",
  AT_PICKUP_POINT:   "Bag Collected",
  WEIGHED_AND_SEALED:"Sealed & Tagged",
  IN_HUB:            "At BagSafe Hub",
  IN_TRANSIT:        "In Transit",
  OUT_FOR_DELIVERY:  "Out for Delivery",
  DELIVERED:         "Delivered ✓",
  CLOSED:            "Closed",
  CANCELLED:         "Cancelled",
  RESCHEDULED:       "Rescheduled",
  WEIGHT_DISPUTED:   "Weight Disputed",
  REFUNDED:          "Refunded",
};

const ACTIVE_STATUSES: BookingStatus[] = [
  "PAID", "PICKUP_SCHEDULED", "AGENT_ASSIGNED", "AGENT_EN_ROUTE",
  "AT_PICKUP_POINT", "WEIGHED_AND_SEALED", "IN_HUB", "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
];

export function TrackingView({ code }: { code: string }) {
  const [data, setData] = useState<TrackResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Poll every 30 seconds for live updates while bag is active
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const res = await fetch(`/api/track/${encodeURIComponent(code)}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({ error: "Not found" }));
          setError(body.error ?? "Booking not found. Please check your booking ID.");
          return;
        }
        const json: TrackResponse = await res.json();
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      } catch {
        if (!cancelled) setError("Unable to fetch tracking data. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    // Only poll if order is in an active state
    const interval = setInterval(async () => {
      if (!data) return;
      if (!ACTIVE_STATUSES.includes(data.booking.status)) return;
      await fetchData();
    }, 30_000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Spinner size={40} className="animate-spin text-brand" />
        <p className="text-ink-soft">Looking up your booking…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
        <WarningCircle size={48} className="text-rose" weight="fill" />
        <h2 className="font-display text-2xl">Booking not found</h2>
        <p className="text-ink-soft max-w-xs">{error ?? "Please check your booking ID and try again."}</p>
        <a href="/track" className="mt-2 text-brand font-medium hover:underline">← Try another code</a>
      </div>
    );
  }

  const { booking, events, shiprocketTracking } = data;
  const isLive = ACTIVE_STATUSES.includes(booking.status);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const waUrl = `https://wa.me/919000000000?text=Hi, I need help with booking ${booking.code}`;

  return (
    <div className="grid lg:grid-cols-[1.2fr_1fr] gap-8">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft">Booking</div>
            <h1 className="font-display text-3xl md:text-4xl tracking-[-0.025em] mt-1">
              <span className="font-mono">{booking.code}</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {isLive && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent text-ink text-[11px] font-mono uppercase tracking-wider">
                <span className="size-1.5 rounded-full bg-ink animate-pulse" /> LIVE
              </span>
            )}
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider ${
              booking.status === "DELIVERED" ? "bg-green-100 text-green-700" :
              booking.status === "CANCELLED" ? "bg-red-100 text-red-700" :
              "bg-surface-3 text-ink"
            }`}>
              {STATUS_LABELS[booking.status] ?? booking.status}
            </span>
            <a href={waUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm">
                <ChatCircleDots size={16} weight="fill" /> Chat
              </Button>
            </a>
          </div>
        </div>

        {/* AWB info banner */}
        {booking.awbCode && (
          <div className="mb-6 rounded-2xl border border-brand/20 bg-brand/5 px-5 py-4 flex flex-wrap items-center gap-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-ink-soft">AWB / Tracking No.</div>
              <div className="font-display text-2xl font-semibold text-brand">{booking.awbCode}</div>
            </div>
            {booking.courierName && (
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-soft">Courier</div>
                <div className="font-medium">{booking.courierName}</div>
              </div>
            )}
            {shiprocketTracking?.currentStatus && (
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-ink-soft">Status</div>
                <div className="font-medium">{shiprocketTracking.currentStatus}</div>
              </div>
            )}
          </div>
        )}

        {/* Map placeholder */}
        <div className="card overflow-hidden">
          <MapVisual from={booking.fromAirport} to={booking.toAirport} />
        </div>

        {/* Stats */}
        <div className="mt-6 grid sm:grid-cols-3 gap-4">
          {shiprocketTracking?.etd ? (
            <ETACard etd={shiprocketTracking.etd} />
          ) : (
            <div className="card p-5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-ink-soft">ETA</div>
              <div className="font-display text-2xl tracking-[-0.02em] mt-1">—</div>
              <div className="text-xs text-ink-soft mt-0.5">Pending assignment</div>
            </div>
          )}
          <Stat label="Total weight" value={`${booking.totalWeight} kg`} />
          <Stat label="Insured for" value="₹5,000" />
        </div>

        {/* Shiprocket live scans */}
        {shiprocketTracking && shiprocketTracking.scansDetail.length > 0 && (
          <div className="mt-10 card p-6 md:p-8">
            <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft mb-5">
              ✦ Courier Timeline ({shiprocketTracking.courierName})
            </div>
            <ol className="relative pl-8">
              <span className="absolute left-3 top-2 bottom-2 w-px bg-line-strong" />
              {shiprocketTracking.scansDetail.map((scan, i) => (
                <ScanEvent key={i} scan={scan} index={i} isFirst={i === 0} />
              ))}
            </ol>
          </div>
        )}

        {/* BagSafe internal events */}
        {events.length > 0 && (
          <div className="mt-6 card p-6 md:p-8">
            <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft mb-5">✦ BagSafe Timeline</div>
            <ol className="relative pl-8">
              <span className="absolute left-3 top-2 bottom-2 w-px bg-line-strong" />
              {events.map((e, i) => (
                <InternalEvent key={e.id} e={e} index={i} />
              ))}
            </ol>
          </div>
        )}
      </div>

      {/* Right column */}
      <aside className="space-y-4">
        {/* Bag details */}
        <div className="card p-6">
          <div className="text-[11px] font-mono uppercase tracking-wider text-ink-soft mb-4">✦ Bags</div>
          {booking.bags.map((bag, i) => (
            <div key={bag.id} className="flex items-start gap-4 mb-4 last:mb-0">
              <div className="size-12 rounded-xl bg-ink text-paper grid place-items-center">
                <Package size={20} weight="fill" />
              </div>
              <div>
                <div className="font-display text-lg">Bag {i + 1} · {bag.weight} kg</div>
                <div className="text-sm text-ink-soft">
                  {bag.fragile ? "⚠️ Fragile" : "Standard"}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Route card */}
        <div className="card p-6">
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft mb-4">✦ Route</div>
          <RouteMini />
          <div className="mt-4 flex items-center justify-between text-sm">
            <div>
              <div className="text-ink-soft text-[11px] font-mono">FROM</div>
              <div className="font-display text-xl">{booking.fromAirport}</div>
            </div>
            <Airplane size={20} className="text-brand rotate-90" weight="fill" />
            <div className="text-right">
              <div className="text-ink-soft text-[11px] font-mono">TO</div>
              <div className="font-display text-xl">{booking.toAirport}</div>
            </div>
          </div>
        </div>

        {/* Help card */}
        <div className="card p-6 bg-ink text-paper">
          <div className="flex items-center gap-3 mb-3">
            <Shield size={22} weight="fill" className="text-accent" />
            <div className="font-display text-lg">Need help?</div>
          </div>
          <p className="text-sm text-paper/70">
            Our support team replies on WhatsApp within 60 seconds.
          </p>
          <a href={waUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="lime" className="mt-4 w-full">
              <ChatCircleDots size={16} weight="fill" /> Chat with us
            </Button>
          </a>
        </div>
      </aside>
    </div>
  );
}

// ── Shiprocket scan event ─────────────────────────────────────────────────────
function ScanEvent({ scan, index, isFirst }: { scan: ShiprocketScan; index: number; isFirst: boolean }) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="relative pb-6 last:pb-0"
    >
      <span className={`absolute -left-[26px] top-0.5 size-6 rounded-full grid place-items-center border-2 ${
        isFirst
          ? "bg-brand border-brand text-paper animate-pulse"
          : "bg-paper border-line-strong text-ink-soft"
      }`}>
        <MapPin size={12} weight="fill" />
      </span>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className={`font-display text-base ${isFirst ? "text-brand" : ""}`}>{scan.activity}</h3>
        <span className="font-mono text-xs text-ink-soft whitespace-nowrap">{scan.date} {scan.time}</span>
      </div>
      {scan.location && <p className="text-sm text-ink-soft mt-0.5">{scan.location}</p>}
    </motion.li>
  );
}

// ── BagSafe internal event ────────────────────────────────────────────────────
function InternalEvent({ e, index }: { e: TrackingEvent; index: number }) {
  const isActive = index === 0; // most recent is first in reverse-sorted... actually we sort ASC, last is active
  return (
    <motion.li
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="relative pb-7 last:pb-0"
    >
      <span className="absolute -left-[26px] top-0.5 size-6 rounded-full grid place-items-center border-2 bg-brand border-brand text-paper">
        <CheckCircle size={14} weight="fill" />
      </span>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg">{e.title}</h3>
        <span className="font-mono text-xs text-ink-soft">
          {new Date(e.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
      {e.description && <p className="text-sm text-ink-soft mt-1">{e.description}</p>}
      {e.photoUrl && (
        <div className="mt-3">
          <div className="size-16 rounded-lg overflow-hidden bg-ink/5 relative inline-block">
            <Image src={e.photoUrl} alt="Evidence photo" fill className="object-cover" />
          </div>
        </div>
      )}
    </motion.li>
  );
}

// ── ETA card ──────────────────────────────────────────────────────────────────
function ETACard({ etd }: { etd: string }) {
  // Shiprocket ETD is a date string like "2024-06-08"
  return (
    <div className="card p-5 bg-brand text-paper">
      <div className="text-[11px] font-mono uppercase tracking-wider text-accent">ETA</div>
      <div className="font-display text-2xl tracking-[-0.02em] mt-1">
        {new Date(etd).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
      </div>
      <div className="text-xs text-paper/70 mt-0.5">Estimated delivery</div>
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

function MapVisual({ from, to }: { from: string; to: string }) {
  const progress = useMotionValue(0);
  useEffect(() => {
    const ctrl = animate(progress, 0.62, { duration: 1.8, ease: [0.22, 1, 0.36, 1] });
    return () => ctrl.stop();
  }, [progress]);
  return (
    <div className="relative aspect-[16/10] bg-ink overflow-hidden">
      <div className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(246,244,238,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(246,244,238,0.08) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }} />
      <div className="absolute inset-0"
        style={{ backgroundImage: "radial-gradient(600px 300px at 25% 80%, rgba(58,70,157,0.45), transparent), radial-gradient(400px 200px at 80% 20%, rgba(232,255,92,0.18), transparent)" }} />
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 500" fill="none">
        <path d="M 80 400 C 220 380 280 280 380 270 S 560 220 720 80" stroke="rgba(246,244,238,0.18)" strokeWidth="3" strokeDasharray="6 8" />
        <motion.path d="M 80 400 C 220 380 280 280 380 270 S 560 220 720 80" stroke="#E8FF5C" strokeWidth="3.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 0.62 }} transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }} />
        <circle cx="80" cy="400" r="10" fill="#E8FF5C" />
        <circle cx="80" cy="400" r="18" fill="transparent" stroke="#E8FF5C" strokeWidth="1.5" opacity="0.5" />
        <circle cx="720" cy="80" r="10" fill="#3A469D" />
        <circle cx="720" cy="80" r="18" fill="transparent" stroke="#3A469D" strokeWidth="1.5" opacity="0.5" />
      </svg>
      <motion.div initial={{ left: "10%", top: "80%" }} animate={{ left: "52%", top: "55%" }} transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }} className="absolute -translate-x-1/2 -translate-y-1/2">
        <span className="relative grid place-items-center">
          <span className="absolute size-12 rounded-full bg-accent opacity-30 animate-ping" />
          <span className="relative size-10 rounded-full bg-paper border-4 border-accent grid place-items-center text-ink">
            <Airplane size={14} weight="fill" className="rotate-45" />
          </span>
        </span>
      </motion.div>
      <div className="absolute bottom-4 left-4 text-paper">
        <div className="text-[10px] font-mono uppercase tracking-wider opacity-60">From</div>
        <div className="font-display text-xl">{from}</div>
      </div>
      <div className="absolute top-4 right-4 text-paper text-right">
        <div className="text-[10px] font-mono uppercase tracking-wider opacity-60">To</div>
        <div className="font-display text-xl">{to}</div>
      </div>
    </div>
  );
}

function RouteMini() {
  return (
    <svg viewBox="0 0 280 80" className="w-full" fill="none">
      <line x1="20" y1="40" x2="260" y2="40" stroke="rgba(11,11,16,0.1)" strokeWidth="2" strokeDasharray="3 5" />
      <motion.line x1="20" y1="40" x2="170" y2="40" stroke="#3A469D" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2 }} />
      <circle cx="20" cy="40" r="6" fill="#3A469D" />
      <circle cx="260" cy="40" r="6" fill="#0B0B10" />
      <circle cx="170" cy="40" r="8" fill="#E8FF5C" stroke="#0B0B10" strokeWidth="2" />
    </svg>
  );
}
