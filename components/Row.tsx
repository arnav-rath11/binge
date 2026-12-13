"use client";
import { useRef } from "react";
import type { Title } from "@/data/titles";
import Card from "./Card";

export default function Row({ name, items, progress }: { name: string; items: Title[]; progress?: Record<string, number> }) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const cards = Array.from(track.current?.querySelectorAll<HTMLElement>("[data-card]") ?? []);
    const here = cards.findIndex((c) => c.parentElement?.contains(document.activeElement));
    const next = cards[here + (e.key === "ArrowRight" ? 1 : -1)];
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };
  return (
    <section className="mt-10" aria-label={name}>
      <div className="flex items-center justify-between px-4 sm:px-10">
        <h2 className="text-xl font-semibold sm:text-2xl">{name}</h2>
        <div className="flex gap-2">
          <button className="btn-round" onClick={() => scroll(-1)} aria-label={`Scroll ${name} left`}>‹</button>
          <button className="btn-round" onClick={() => scroll(1)} aria-label={`Scroll ${name} right`}>›</button>
        </div>
      </div>
      <div ref={track} onKeyDown={onKeyDown} className="no-scrollbar mt-3 flex gap-3 overflow-x-auto scroll-px-4 px-4 py-1 sm:scroll-px-10 sm:px-10">
        {items.map((t) => (
          <div key={t.id} className="w-36 shrink-0 sm:w-56">
            <Card t={t} progress={progress?.[t.id]} />
          </div>
        ))}
      </div>
    </section>
  );
}
