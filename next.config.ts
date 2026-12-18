import type { NextConfig } from "next";

const firebaseAuthDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;

const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    if (!firebaseAuthDomain) return [];
    const origin = firebaseAuthDomain.startsWith("http")
      ? firebaseAuthDomain.replace(/\/$/, "")
      : `https://${firebaseAuthDomain}`;

    return [
      {
        source: "/__/auth/:path*",
        destination: `${origin}/__/auth/:path*`,
      },
      {
        source: "/__/firebase/init.json",
        destination: `${origin}/__/firebase/init.json`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
