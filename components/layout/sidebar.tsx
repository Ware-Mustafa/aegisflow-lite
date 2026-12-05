import { Brand } from "@/components/layout/brand";
import { SidebarContent } from "@/components/layout/sidebar-content";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.07] bg-[linear-gradient(180deg,#081226_0%,#050a14_48%,#04070f_100%)] shadow-[24px_0_60px_-32px_rgba(0,0,0,0.9)] lg:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-white/[0.06] px-4">
        <Brand />
      </div>
      <SidebarContent />
    </aside>
  );
}
