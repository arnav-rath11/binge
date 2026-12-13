"use client";
import { titles, type Title } from "@/data/titles";
import { progressKey, useProfile, useStored, type Progress } from "@/lib/storage";
import { PlayIcon } from "./Icons";
import LicenseBadge from "./LicenseBadge";
import ListButton from "./ListButton";
import PlayButton from "./PlayButton";
import Row from "./Row";

export default function TitleDetail({ t }: { t: Title }) {
  const profile = useProfile();
  const progress = useStored<Record<string, Progress>>(profile ? progressKey(profile.id) : null, {});
  const resume = progress?.[t.id];
  const shared = (o: Title) => o.genres.filter((g) => t.genres.includes(g)).length;
  const similar = titles.filter((o) => o.id !== t.id && shared(o) > 0).sort((a, b) => shared(b) - shared(a));
  return (
    <>
      <div className="relative h-56 sm:h-[30rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={t.backdrop} alt={`${t.title} backdrop`} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
      </div>
      <article className="page relative -mt-16 !py-0 sm:-mt-40 md:flex md:gap-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={t.poster} alt={`${t.title} poster`} className="hidden h-fit w-64 shrink-0 rounded-2xl shadow-2xl shadow-black/60 ring-1 ring-white/15 md:block" />
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{t.title}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-mist">
            <span>{t.year}</span><span>{t.runtime} min</span><span className="rounded border border-white/30 px-1.5">{t.maturity}</span><span>{t.genres.join(", ")}</span>
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {resume ? (
              <>
                <PlayButton id={t.id}><PlayIcon /> Resume</PlayButton>
                <PlayButton id={t.id} startOver className="btn-secondary">Start over</PlayButton>
              </>
            ) : <PlayButton id={t.id} />}
            <ListButton id={t.id} />
          </div>
          <p className="mt-6 text-lg leading-relaxed">{t.synopsis}</p>
          <h2 className="mt-6 text-lg font-semibold">Credits</h2>
          <p className="text-mist">{t.credits}</p>
          <h2 className="mt-6 text-lg font-semibold">Licence and attribution</h2>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-mist">
            <LicenseBadge license={t.license} url={t.licenseUrl} />
            <span>{t.attribution}</span>
            <a href={t.sourceUrl} target="_blank" rel="noreferrer" className="underline">Source</a>
          </p>
        </div>
      </article>
      {similar.length > 0 && <Row name="More like this" items={similar} />}
    </>
  );
}
