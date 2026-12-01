import type { NextConfig } from "next";

/** Set STATIC_EXPORT=1 to write a static site into out/. Default build stays a Node server. */
const staticExport = process.env.STATIC_EXPORT === "1";

const longCache = [
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const nextConfig: NextConfig = {
  compress: true,
  ...(staticExport ? { output: "export" as const, trailingSlash: true } : {}),
  images: {
    // next/image optimization needs the Node server. Static hosting serves the files as-is.
    unoptimized: staticExport,
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    // In `next dev`, chunk names are stable (page.js) — never immutable-cache them
    // or the browser keeps a year-old bundle and animations/fixes look "broken".
    const staticHeaders =
      process.env.NODE_ENV === "development"
        ? [{ key: "Cache-Control", value: "no-store, must-revalidate" }]
        : longCache;
    return [
      { source: "/images/:path*", headers: longCache },
      { source: "/svgs/:path*", headers: longCache },
      { source: "/_next/static/:path*", headers: staticHeaders },
    ];
  },
};

export default nextConfig;
