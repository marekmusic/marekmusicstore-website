export function ListSkeleton() {
  return (
    <div className="mt-5 grid gap-7 lg:grid-cols-[280px_1fr]" aria-busy="true">
      <div className="hidden h-[420px] animate-pulse rounded-xl bg-white lg:block" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-[300px] animate-pulse rounded-xl border border-line bg-white" />
        ))}
      </div>
    </div>
  );
}
