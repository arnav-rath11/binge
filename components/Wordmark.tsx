/** A "b" whose bowl is a play button. */
export default function Wordmark({ className = "h-8 text-3xl" }: { className?: string }) {
  return (
    <span className={`inline-flex items-end gap-px ${className}`} role="img" aria-label="Binge">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="" className="h-full w-auto" />
      <span aria-hidden className="translate-y-[0.12em] font-bold leading-none tracking-tight">inge</span>
    </span>
  );
}
