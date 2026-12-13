export default function Skeleton() {
  return (
    <div className="animate-pulse space-y-6 px-4 py-8 sm:px-10" role="status" aria-label="Loading">
      <div className="h-56 rounded-xl bg-panel sm:h-96" />
      <div className="h-6 w-48 rounded bg-panel" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[2/3] w-32 shrink-0 rounded-lg bg-panel sm:w-52" />
        ))}
      </div>
    </div>
  );
}
