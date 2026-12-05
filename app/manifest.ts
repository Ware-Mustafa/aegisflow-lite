import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AegisFlow Lite — DeFi Risk Intelligence",
    short_name: "AegisFlow",
    description:
      "DeFi pozisyonunuzun teminat, borç ve likidasyon riskini analiz edin.",
    start_url: "/",
    display: "standalone",
    background_color: "#060b16",
    theme_color: "#060b16",
    lang: "tr",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
