import type { NextConfig } from "next";
import { API_URL } from "./config/api";

const isDev = process.env.NODE_ENV === "development";

// No nonces, so pages stay static: inline scripts (Next, next-themes) and inline styles (Radix, sonner)
// need 'unsafe-inline'. 'unsafe-eval' is only for React's dev tooling.
// upgrade-insecure-requests is left out: it would rewrite an http API URL (local dev/start) to https.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: ${new URL(API_URL).origin}${isDev ? " https://placehold.co" : ""}`,
  "font-src 'self'",
  `connect-src 'self' ${new URL(API_URL).origin}${isDev ? " ws:" : ""}`, // API calls; ws: for dev hot reload
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" }, // older browsers without frame-ancestors
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" }, // browsers ignore it over http
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  experimental: {
    agentFeedback: true,
    instantInsights: { validationLevel: "manual-warning" },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
