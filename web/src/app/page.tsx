import { Nav }              from "@/components/sections/nav";
import { Hero }             from "@/components/sections/hero";
import { TrustRibbon }      from "@/components/sections/trust-ribbon";
import { HowItWorks }       from "@/components/sections/how-it-works";
import { Pricing }          from "@/components/sections/pricing";
import { Safety }           from "@/components/sections/safety";
import { StressedTravelers }from "@/components/sections/stressed-travelers";
import { Comparison }       from "@/components/sections/comparison";
import { Cities }           from "@/components/sections/cities";
import { Testimonials }     from "@/components/sections/testimonials";
import { FAQ }              from "@/components/sections/faq";
import { FooterCTA }        from "@/components/sections/footer-cta";

export default function Home() {
  return (
    <main className="flex flex-col flex-1">
      <Nav />
      <Hero />           {/* Dark hero — always dark, Figma-faithful */}
      <TrustRibbon />    {/* 4 trust-badge pills on light bg */}
      <HowItWorks />     {/* Photo left + 4 steps right */}
      <Pricing />        {/* 3-tier pricing cards */}
      <Safety />         {/* 4 brand photos */}
      <StressedTravelers /> {/* Dark feature pillars (Figma "Designed for..." section) */}
      <Comparison />     {/* BagSafe vs Airline vs Courier table */}
      <Cities />         {/* India city map */}
      <Testimonials />   {/* Customer reviews marquee */}
      <FAQ />            {/* Accordion FAQ */}
      <FooterCTA />      {/* Dark CTA + footer */}
    </main>
  );
}
