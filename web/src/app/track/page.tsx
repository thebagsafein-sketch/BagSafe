"use client";

import { Nav } from "@/components/sections/nav";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";

export default function TrackEntry() {
  const r = useRouter();
  const [code, setCode] = useState("BS-241290");
  return (
    <main className="min-h-screen bg-paper">
      <Nav />
      <div className="pt-32 pb-20 mx-auto max-w-2xl px-6 text-center">
        <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink-soft mb-3">
          ✦ Track my bag
        </div>
        <h1 className="font-display text-5xl md:text-6xl tracking-[-0.035em]">
          Where&apos;s my <span className="italic-serif font-normal text-brand">bag?</span>
        </h1>
        <p className="mt-4 text-ink-soft">
          Enter your booking ID — we&apos;ll show you exactly where it is.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            r.push(`/track/${encodeURIComponent(code)}`);
          }}
          className="mt-8 flex gap-2"
        >
          <div className="flex-1 relative">
            <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full h-14 pl-11 pr-4 rounded-full border border-line-strong bg-surface text-base focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
              placeholder="BS-241290"
            />
          </div>
          <Button type="submit" size="lg">
            Track <ArrowRight size={16} weight="bold" />
          </Button>
        </form>
      </div>
    </main>
  );
}
