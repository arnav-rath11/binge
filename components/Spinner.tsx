export default function Spinner() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center" role="status" aria-label="Buffering">
      <svg className="spinner" viewBox="0 0 64 64" data-testid="spinner">
        <circle cx="32" cy="32" r="30.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="144 48" />
      </svg>
    </div>
  );
}
