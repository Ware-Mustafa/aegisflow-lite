import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#060b16",
};

export const metadata: Metadata = {
  title: {
    default: "AegisFlow Lite — DeFi Risk Intelligence",
    template: "%s · AegisFlow Lite",
  },
  description:
    "DeFi pozisyonunuzun teminat, borç ve likidasyon riskini analiz edin. Fiyat şoklarını simüle edin, en uygun koruma stratejisini keşfedin.",
  applicationName: "AegisFlow Lite",
  manifest: "/manifest.webmanifest",
  keywords: ["DeFi", "risk yönetimi", "health factor", "likidasyon", "Monad"],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "AegisFlow Lite",
    title: "AegisFlow Lite — DeFi Risk Intelligence",
    description:
      "DeFi pozisyonunuzun teminat, borç ve likidasyon riskini analiz edin. Fiyat şoklarını simüle edin, en uygun koruma stratejisini keşfedin.",
  },
  twitter: {
    card: "summary",
    title: "AegisFlow Lite — DeFi Risk Intelligence",
    description:
      "DeFi pozisyonunuzun teminat, borç ve likidasyon riskini analiz edin. Fiyat şoklarını simüle edin, en uygun koruma stratejisini keşfedin.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`dark ${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[radial-gradient(1200px_600px_at_80%_-10%,rgba(59,130,246,0.14),transparent_55%),radial-gradient(900px_500px_at_-10%_20%,rgba(34,211,238,0.08),transparent_50%),linear-gradient(180deg,#071022_0%,#060b16_38%,#05080f_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute inset-0 bg-grid opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
          <div className="absolute -top-56 left-1/2 size-[620px] -translate-x-1/2 rounded-full bg-blue-600/14 blur-[130px]" />
          <div className="absolute top-1/3 -right-48 size-[460px] rounded-full bg-cyan-400/[0.07] blur-[130px]" />
          <div className="absolute bottom-[-180px] left-[-120px] size-[420px] rounded-full bg-violet-500/[0.05] blur-[130px]" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent" />
        </div>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
