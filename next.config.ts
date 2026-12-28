import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import type { NextConfig } from "next";

const defaultCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://vercel.live",
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline' https://vercel.live",
  "img-src 'self' data: blob: https://vercel.live https://vercel.com",
  "media-src 'self' data: blob:",
  "font-src 'self' data: https://vercel.live https://assets.vercel.com",
  "connect-src 'self' https://vercel.live wss://ws-us3.pusher.com",
  "frame-src 'self' https://vercel.live",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

// The exported games are standalone HTML with inline scripts. Hash their exact
// contents at build time so updating a game also updates its script allowlist.
function gameScriptSources(file: string) {
  if (process.env.NODE_ENV === "development") return "'self' 'unsafe-inline'";
  const html = readFileSync(`public/games/${file}`, "utf8").replace(/\r\n?/g, "\n");
  const scripts = html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi);
  const hashes = Array.from(scripts, ([, code]) =>
    `'sha256-${createHash("sha256").update(code).digest("base64")}'`,
  );
  return hashes.join(" ") || "'none'";
}

const gameFrameCsp = [
  "default-src 'none'",
  "frame-src 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://prod-data.sekai.chat",
  "media-src 'self' data: blob: https://prod-data.sekai.chat",
  "font-src 'self' data: blob: https://prod-data.sekai.chat",
  "connect-src 'self' data: blob: https://prod-data.sekai.chat",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'self'",
].join("; ");

const baseSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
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
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2592000,
  },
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
      ...readdirSync("public/games")
        .filter((file) => file.endsWith(".html"))
        .map((file) => ({
          source: `/games/${file}`,
          headers: [
            ...baseSecurityHeaders,
            {
              key: "Content-Security-Policy",
              value: `${gameFrameCsp}; script-src ${gameScriptSources(file)}`,
            },
            { key: "X-Frame-Options", value: "SAMEORIGIN" },
            { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
            {
              key: "Cache-Control",
              value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
            },
          ],
        })),
      {
        source: "/audio/:path*",
        headers: [
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
          },
        ],
      },
      {
        source: "/resume.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
