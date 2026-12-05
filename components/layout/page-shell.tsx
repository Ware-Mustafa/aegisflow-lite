import type { ReactNode } from "react";

import { Header } from "@/components/layout/header";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { Sidebar } from "@/components/layout/sidebar";

type PageShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function PageShell({ title, description, children }: PageShellProps) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white shadow-lg outline-none focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus-visible:ring-2 focus-visible:ring-white/60"
      >
        İçeriğe geç
      </a>
      <Sidebar />

      <div className="min-w-0 lg:pl-64">
        <Header title={title} description={description} />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1440px] px-3.5 pt-5 pb-24 outline-none sm:px-6 sm:pt-6 lg:px-8 lg:pt-8 lg:pb-8"
        >
          {children}

          <footer className="mt-10 flex flex-col items-center gap-1.5 border-t border-white/[0.06] pt-5 text-center text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <p>© 2026 AegisFlow Lite · Hackathon demo</p>
            <p>Bu uygulama yatırım tavsiyesi değildir.</p>
          </footer>
        </main>
      </div>

      <MobileTabBar />
    </>
  );
}
