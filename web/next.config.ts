import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Shopify CDN — product/order images
      { protocol: "https", hostname: "cdn.shopify.com" },
      { protocol: "https", hostname: "*.myshopify.com" },
      // Supabase Storage — bag photos, seal evidence
      { protocol: "https", hostname: "*.supabase.co" },
      // Shiprocket CDN
      { protocol: "https", hostname: "*.shiprocket.in" },
    ],
  },

  // Expose only safe public env vars to the browser
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  },

  // Disable x-powered-by header
  poweredByHeader: false,

  // Strict mode
  reactStrictMode: true,
};

export default nextConfig;
