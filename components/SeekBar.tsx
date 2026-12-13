"use client";
import { useState } from "react";

export const clock = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(Math.floor(s % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

interface Props {
  time: number;
  duration: number;
  buffered: [number, number][];
  onSeek: (seconds: number) => void;
}

export default function SeekBar({ time, duration, buffered, onSeek }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const pct = (s: number) => `${duration ? Math.min(100, (s / duration) * 100) : 0}%`;
  const at = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * duration;
  };
  return (
    <div className="relative flex h-6 cursor-pointer touch-none items-center" role="slider" tabIndex={0} aria-label="Seek"
      aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(time)} aria-valuetext={clock(time)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onSeek(at(e));
      }}
      onPointerMove={(e) => {
        setHover(at(e));
        if (e.buttons === 1) onSeek(at(e));
      }}
      onPointerLeave={() => setHover(null)}>
      <div className="relative h-1.5 w-full rounded bg-white/25">
        {buffered.map(([a, b]) => (
          <div key={a} data-testid="buffered" className="absolute h-full bg-white/50" style={{ left: pct(a), width: pct(b - a) }} />
        ))}
        <div className="absolute h-full rounded bg-dusk" style={{ width: pct(time) }} />
        <div className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-dusk" style={{ left: pct(time) }} />
      </div>
      {hover !== null && (
        <span className="pointer-events-none absolute bottom-6 -translate-x-1/2 rounded bg-ink px-2 py-0.5 text-xs" style={{ left: pct(hover) }}>
          {clock(hover)}
        </span>
      )}
    </div>
  );
}
