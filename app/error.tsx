"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader className="border-b border-white/[0.06] text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-red-400/25 bg-red-400/10 text-red-300">
            <TriangleAlert className="size-6" />
          </span>
          <CardTitle className="text-xl">Bir şeyler ters gitti</CardTitle>
          <CardDescription>
            Beklenmeyen bir hata oluştu. Sayfayı yeniden denemek sorunu
            çözebilir.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button type="button" className="w-full gap-2" onClick={reset}>
            <RotateCcw className="size-4" />
            Tekrar Dene
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/">Ana Ekrana Dön</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
