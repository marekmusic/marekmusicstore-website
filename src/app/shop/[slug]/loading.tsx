export default function Loading() {
  return (
    <div className="mx-auto mt-14 grid max-w-[1280px] gap-10 px-4 lg:grid-cols-[1.15fr_1fr]" aria-busy="true">
      <div className="aspect-[4/3] animate-pulse rounded-2xl bg-white" />
      <div className="h-[420px] animate-pulse rounded-2xl bg-white" />
    </div>
  );
}
