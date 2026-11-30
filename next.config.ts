import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/legacyRedirects";
import release from "./data/app-release.json" with { type: "json" };

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Stopgap since 2026-11-16: the host's image optimization quota is used up and /_next/image answers 402,
    // so every picture is served as it is (product photos straight from sony.jp). Remove this line once the quota is back.
    unoptimized: true,
    // 31 days: fewer re-optimizations of the same picture, so the host's image quota lasts longer
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "static.bhphoto.com",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "www.sony.jp",
        pathname: "/products/**",
      },
      {
        protocol: "https",
        hostname: "www.sony.jp",
        pathname: "/content/dam/**",
      },
    ],
  },
  async redirects() {
    return [
      // Mã QR Android trỏ vào đây: đường dẫn cố định, chuyển tới file APK mới nhất (data/app-release.json) để điện thoại tải ngay.
      { source: "/tai-app/android.apk", destination: release.android.file, permanent: false },
      ...legacyRedirects(),
    ];
  },
  // Alpha Console (bản web của app, public/console-app/) là SPA: mọi đường dẫn con không phải file tĩnh trả về index.html
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/console-app", destination: "/console-app/index.html" },
        { source: "/console-app/:path*", destination: "/console-app/index.html" },
      ],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
      {
        // App kiểm bản mới qua file này (app/app-release.json/route.ts): không để CDN hay trình duyệt giữ bản cũ.
        source: "/app-release.json",
        headers: [{ key: "Cache-Control", value: "no-cache, must-revalidate" }],
      },
      {
        source: "/downloads/:file*",
        headers: [{ key: "Content-Type", value: "application/vnd.android.package-archive" }],
      },
    ];
  },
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
