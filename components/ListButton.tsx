"use client";
import { listKey, toggleList, useProfile, useStored } from "@/lib/storage";

export default function ListButton({ id, compact }: { id: string; compact?: boolean }) {
  const profile = useProfile();
  const list = useStored<string[]>(profile ? listKey(profile.id) : null, []);
  const added = list?.includes(id) ?? false;
  const label = added ? "Remove from My List" : "Add to My List";
  return (
    <button type="button" aria-pressed={added} aria-label={label} title={label} disabled={!profile}
      onClick={() => profile && toggleList(profile.id, id)} className={compact ? "btn-round" : "btn-secondary"}>
      {compact ? (added ? "✓" : "+") : added ? "✓ In My List" : "+ My List"}
    </button>
  );
}
