"use client";
import { useState } from "react";
import Grid from "@/components/Grid";
import { titles, type Title } from "@/data/titles";

const genres = ["All", ...[...new Set(titles.flatMap((t) => t.genres))].sort()];
const sorts: Record<string, (a: Title, b: Title) => number> = {
  "A to Z": (a, b) => a.title.localeCompare(b.title),
  "Newest first": (a, b) => b.year - a.year,
  "Shortest first": (a, b) => a.runtime - b.runtime,
};

export default function Movies() {
  const [genre, setGenre] = useState("All");
  const [sort, setSort] = useState("A to Z");
  const items = titles.filter((t) => genre === "All" || t.genres.includes(genre)).sort(sorts[sort]);
  return (
    <div className="page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-bold">Movies</h1>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort films" className="field text-sm">
          {Object.keys(sorts).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="my-5 flex flex-wrap gap-2" role="group" aria-label="Filter by genre">
        {genres.map((g) => <button key={g} aria-pressed={g === genre} onClick={() => setGenre(g)} className="chip">{g}</button>)}
      </div>
      <Grid items={items} />
    </div>
  );
}
