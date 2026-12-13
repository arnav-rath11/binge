import type { Metadata } from "next";
import LicenseBadge from "@/components/LicenseBadge";
import TopNav from "@/components/TopNav";
import { titles } from "@/data/titles";

export const metadata: Metadata = { title: "About · Binge" };

export default function About() {
  return (
    <>
      <TopNav />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-10">
        <h1 className="text-3xl font-bold">About Binge</h1>
        <p className="mt-3">Binge is a test platform built for an ECE mini-project. It hosts openly licensed films only.</p>
        <p className="mt-2 text-sm text-mist">
          No tracking, ads, payments or personal accounts. The films were made by the Blender Foundation, Blender Studio and the
          people credited below. Videos are re-encoded into several resolutions for streaming; posters and backdrops may be
          cropped or resized.
        </p>
        <h2 className="mt-8 text-xl font-bold">Credits and licences</h2>
        <ul className="mt-3 space-y-5">
          {titles.map((t) => (
            <li key={t.id} className="rounded-lg border border-line bg-panel p-4">
              <h3 className="font-bold">{t.title} ({t.year})</h3>
              <p className="mt-1 text-sm">{t.credits}</p>
              <p className="mt-2 text-sm text-mist">{t.attribution}</p>
              <p className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <LicenseBadge license={t.license} url={t.licenseUrl} />
                <a href={t.sourceUrl} target="_blank" rel="noreferrer" className="break-all underline">{t.sourceUrl}</a>
              </p>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
