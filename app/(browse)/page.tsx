"use client";
import Link from "next/link";
import { useState } from "react";
import { InfoIcon } from "@/components/Icons";
import ListButton from "@/components/ListButton";
import PlayButton from "@/components/PlayButton";
import Row from "@/components/Row";
import { titles, getTitle, type Title } from "@/data/titles";
import { progressKey, useProfile, useStored, type Progress } from "@/lib/storage";

const featured = titles.find((t) => t.featured) ?? titles[0];
const picks = [featured, ...titles.filter((t) => t !== featured)];

export default function Home() {
  const profile = useProfile();
  const progress = useStored<Record<string, Progress>>(profile ? progressKey(profile.id) : null, {});
  const [hero, setHero] = useState(featured);
  const rowNames = [...new Set(titles.flatMap((t) => t.rows))];
  const watching = Object.entries(progress ?? {})
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id]) => getTitle(id))
    .filter((t): t is Title => !!t);
  const fraction = Object.fromEntries(Object.entries(progress ?? {}).map(([id, p]) => [id, p.position / p.duration]));

  return (
    <>
      <section className="relative flex min-h-[34rem] flex-col justify-end sm:min-h-[min(44rem,calc(100vh-4rem))]" aria-label={`Featured: ${hero.title}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={hero.backdrop} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
        <div className="relative px-4 pb-5 sm:px-10">
          <h1 className="max-w-3xl text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">{hero.title}</h1>
          <p className="mt-4 max-w-xl text-lg sm:text-2xl">{hero.tagline}</p>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-mist">
            <span>{hero.year}</span><span>{hero.runtime} min</span>
            <span className="rounded border border-white/30 px-1.5">{hero.maturity}</span>
            <span>{hero.genres.join(", ")}</span>
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <PlayButton id={hero.id} />
            <Link href={`/title/${hero.id}`} className="btn-secondary"><InfoIcon /> More info</Link>
            <ListButton id={hero.id} />
          </div>
        </div>
        {/* Frame strip: choose which film fills the screen. Nothing moves on its own. */}
        <div className="no-scrollbar relative flex gap-3 overflow-x-auto px-4 py-2 sm:justify-end sm:px-10" role="group" aria-label="Choose featured film">
          {picks.map((t) => (
            <button key={t.id} onClick={() => setHero(t)} aria-pressed={t === hero} aria-label={`Show ${t.title}`}
              className={`w-24 shrink-0 overflow-hidden rounded-lg transition sm:w-36 ${t === hero ? "ring-2 ring-sun" : "opacity-60 ring-1 ring-white/20 hover:opacity-100"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.backdrop} alt="" className="aspect-video w-full object-cover" />
            </button>
          ))}
        </div>
      </section>
      {watching.length > 0 && <Row name="Continue Watching" items={watching} progress={fraction} />}
      {rowNames.map((name) => (
        <Row key={name} name={name} items={titles.filter((t) => t.rows.includes(name))} />
      ))}
    </>
  );
}
