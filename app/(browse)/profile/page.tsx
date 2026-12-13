"use client";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import { clock } from "@/components/SeekBar";
import Skeleton from "@/components/Skeleton";
import { getTitle } from "@/data/titles";
import { listKey, progressKey, removeProgress, useProfile, useStored, type Progress } from "@/lib/storage";

export default function ProfilePage() {
  const profile = useProfile();
  const list = useStored<string[]>(profile ? listKey(profile.id) : null, []);
  const progress = useStored<Record<string, Progress>>(profile ? progressKey(profile.id) : null, {});
  if (!profile || !list || !progress) return <Skeleton />;
  const watching = Object.entries(progress).sort((a, b) => b[1].at - a[1].at);
  return (
    <div className="page max-w-3xl">
      <div className="flex items-center gap-5">
        <Avatar id={profile.id} name={profile.name} className="h-24 w-24 text-4xl" />
        <div>
          <h1 className="text-4xl font-bold">{profile.name}</h1>
          <p className="text-mist">Viewer ID {profile.id}</p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/my-list" className="btn-secondary">My List ({list.length})</Link>
        <Link href="/settings" className="btn-secondary">Settings</Link>
        <Link href="/profiles" className="btn-secondary">Switch profile</Link>
      </div>
      <h2 className="mt-10 text-xl font-semibold">Continue watching</h2>
      {watching.length === 0 && <p className="mt-2 text-mist">Films you stop partway will show up here.</p>}
      <ul className="mt-3 space-y-3">
        {watching.map(([id, p]) => {
          const t = getTitle(id);
          return t && (
            <li key={id} className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.backdrop} alt="" className="aspect-video w-28 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <Link href={`/title/${id}`} className="font-semibold hover:underline">{t.title}</Link>
                <p className="text-sm text-mist">{clock(p.position)} of {clock(p.duration)}</p>
              </div>
              <button className="chip" onClick={() => removeProgress(profile.id, id)}>Remove</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
