import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollProgress } from "@/components/scroll-progress";
import { CustomCursor } from "@/components/custom-cursor";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";
import { ThemeProvider, ThemeScript } from "@/components/theme-provider";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], display: "swap" });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const sans = Plus_Jakarta_Sans({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "BagSafe — Fly light. We deliver your extra luggage.",
  description:
    "BagSafe picks up your extra airline luggage near the airport, packages it tamper-proof with ₹5,000 insurance, and delivers it to your doorstep — cheaper than airline excess baggage.",
  openGraph: {
    title: "BagSafe — Fly light",
    description: "We pick up your extra luggage near the airport and deliver it to your door — cheaper than the airline.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${serif.variable} ${sans.variable} ${mono.variable} antialiased`}
    >
      <head>
        <ThemeScript />
      </head>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-paper text-ink selection:bg-brand selection:text-paper">
        <ThemeProvider>
          <SmoothScroll />
          <ScrollProgress />
          <CustomCursor />
          {children}
          <FloatingWhatsApp />
        </ThemeProvider>
      </body>
    </html>
  );
}
