export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Sayfa yükleniyor">
      <div className="h-16 animate-pulse rounded-2xl bg-white/[0.04]" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl bg-white/[0.04]"
          />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl bg-white/[0.04] xl:col-span-2" />
        <div className="h-72 animate-pulse rounded-2xl bg-white/[0.04]" />
      </div>
    </div>
  );
}
