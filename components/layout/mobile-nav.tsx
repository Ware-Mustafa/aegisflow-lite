"use client";

import { Menu } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { SidebarContent } from "@/components/layout/sidebar-content";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-10 shrink-0 lg:hidden"
          aria-label="Menüyü aç"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-72 gap-0 bg-sidebar p-0"
        aria-label="Ana menü"
      >
        <SheetTitle className="sr-only">Navigasyon</SheetTitle>
        <SheetDescription className="sr-only">
          AegisFlow Lite ana menü
        </SheetDescription>
        <div className="flex h-16 shrink-0 items-center border-b border-white/[0.06] px-4">
          <Brand />
        </div>
        <SidebarContent />
      </SheetContent>
    </Sheet>
  );
}
