import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Report-only: browsers log violations and never block. Matches what kopvast.nl
// actually loads (self-hosted Next assets, inline styles/scripts, local media).
const cspReportOnly = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
      allowedOrigins: ["scout.kopvast.nl", "kopvast.nl", "www.kopvast.nl"],
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
        ],
      },
      {
        // Scout already sends an enforcing CSP. Leave those responses unchanged.
        source: "/((?!scout(?:/|$)|api/scout(?:/|$)).*)",
        headers: [{ key: "Content-Security-Policy-Report-Only", value: cspReportOnly }],
      },
      {
        source: "/scout/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/domein",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/start",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/r/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/check/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/kansen", destination: "/websitecheck", permanent: true },
      { source: "/resultaten", destination: "/werk", permanent: true },
      { source: "/werk/lindenhof", destination: "/werk", permanent: true },
      { source: "/werk/ardea", destination: "/werk", permanent: true },
      { source: "/werk/nora", destination: "/werk", permanent: true },
      { source: "/sjablonen", destination: "/merk", permanent: true },
      { source: "/marketingmiddelen", destination: "/merk", permanent: true },
      { source: "/merkidentiteit", destination: "/merk", permanent: true },
      { source: "/over-ons", destination: "/over-kopvast", permanent: true },
      { source: "/console", destination: "/klant", permanent: true },
      { source: "/console/bestanden", destination: "/klant/media", permanent: true },
      { source: "/console/verzoeken", destination: "/klant/wijzigingen", permanent: true },
      { source: "/admin/leads", destination: "/admin/aanvragen", permanent: true },
      { source: "/admin/leads/:id", destination: "/admin/aanvragen/:id", permanent: true },
      { source: "/admin/mail", destination: "/admin/mails", permanent: true },
      { source: "/admin/prospects", destination: "/admin/acquisitie", permanent: false },
      { source: "/admin/prospects/:id", destination: "/admin/acquisitie/:id", permanent: false },
    ];
  },
};

export default nextConfig;
