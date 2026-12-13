"use client";

export default function ErrorState({ reset }: { reset: () => void }) {
  return (
    <div className="px-6 py-24 text-center" role="alert">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-mist">This page could not be loaded.</p>
      <button onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
