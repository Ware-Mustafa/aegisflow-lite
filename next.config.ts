import type { NextConfig } from "next";

// GitHub Pages deployment is opt-in so the default (Node/Vercel) build is
// unchanged. Enable with:
//   NEXT_STATIC_EXPORT=1 NEXT_BASE_PATH=/aegisflow-lite npm run build
// then publish the generated `out/` directory to the `gh-pages` branch.
const isStaticExport = process.env.NEXT_STATIC_EXPORT === "1";
const basePath = process.env.NEXT_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: !isStaticExport,
  partialPrefetching: !isStaticExport,
  ...(isStaticExport
    ? {
        output: "export",
        images: { unoptimized: true },
        ...(basePath ? { basePath } : {}),
      }
    : {}),
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
