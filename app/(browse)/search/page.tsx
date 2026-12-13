"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Grid from "@/components/Grid";
import Skeleton from "@/components/Skeleton";
import { titles } from "@/data/titles";

function Results() {
  const q = (useSearchParams().get("q") ?? "").trim().toLowerCase();
  const hits = q
    ? titles.filter((t) => [t.title, t.genres.join(" "), t.credits].join(" ").toLowerCase().includes(q))
    : [];
  return (
    <div className="page">
      <h1 className="mb-5 text-4xl font-bold">{q ? `Results for “${q}”` : "Search"}</h1>
      {hits.length ? <Grid items={hits} /> : (
        <p className="text-mist">{q ? "No titles match. Try another title, genre or name." : "Type a title, genre or name in the search box."}</p>
      )}
    </div>
  );
}

export default function Search() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Results />
    </Suspense>
  );
}
