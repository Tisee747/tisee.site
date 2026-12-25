import type { NextConfig } from "next";

const defaultCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://vercel.live",
  "style-src 'self' 'unsafe-inline' https://vercel.live",
  "img-src 'self' data: blob: https://vercel.live https://vercel.com https://prod-data.sekai.chat",
  "media-src 'self' data: blob: https://prod-data.sekai.chat",
  "font-src 'self' data: https://vercel.live https://assets.vercel.com",
  "connect-src 'self' https://vercel.live wss://ws-us3.pusher.com https://prod-data.sekai.chat",
  "frame-src 'self' https://vercel.live",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const gameFrameCsp = [
  "default-src 'self' data: blob:",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://prod-data.sekai.chat",
  "media-src 'self' data: blob: https://prod-data.sekai.chat",
  "font-src 'self' data: blob:",
  "connect-src 'self' data: blob: https://prod-data.sekai.chat",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-ancestors 'self'",
].join("; ");

const baseSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/((?!games/).*)",
        headers: [
          ...baseSecurityHeaders,
          { key: "Content-Security-Policy", value: defaultCsp },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        source: "/games/:path*",
        headers: [
          ...baseSecurityHeaders,
          { key: "Content-Security-Policy", value: gameFrameCsp },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
