import Link from "next/link";
import type { Title } from "@/data/titles";
import { PlayIcon } from "./Icons";
import ListButton from "./ListButton";
import PlayButton from "./PlayButton";

export default function Card({ t, progress }: { t: Title; progress?: number }) {
  return (
    <div className="group relative aspect-[2/3] overflow-hidden rounded-2xl bg-panel ring-1 ring-white/10 transition hover:ring-2 hover:ring-violet">
      <Link href={`/title/${t.id}`} data-card className="block h-full w-full rounded-2xl" aria-label={t.title}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={t.poster} alt={`${t.title} poster`} loading="lazy" className="h-full w-full object-cover" />
      </Link>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/95 to-transparent p-3 pt-12 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
        <p className="font-semibold leading-tight">{t.title}</p>
        <p className="mt-1 flex items-center gap-2 text-xs text-mist">
          {t.runtime} min <span className="rounded border border-line px-1">{t.maturity}</span>
        </p>
        <p className="text-xs text-mist">{t.genres.join(", ")}</p>
        <div className="mt-2 flex gap-2 group-focus-within:pointer-events-auto group-hover:pointer-events-auto">
          <PlayButton id={t.id} className="btn-round !border-transparent !bg-cream !text-ink" label={`Play ${t.title}`}>
            <PlayIcon className="h-4 w-4" />
          </PlayButton>
          <ListButton id={t.id} compact />
        </div>
      </div>
      {progress !== undefined && (
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-line" aria-label={`${Math.round(progress * 100)}% watched`}>
          <div className="h-full bg-dusk" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
    </div>
  );
}
