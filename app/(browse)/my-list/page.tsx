"use client";
import Link from "next/link";
import Grid from "@/components/Grid";
import Skeleton from "@/components/Skeleton";
import { getTitle, type Title } from "@/data/titles";
import { listKey, useProfile, useStored } from "@/lib/storage";

export default function MyList() {
  const profile = useProfile();
  const list = useStored<string[]>(profile ? listKey(profile.id) : null, []);
  if (!list) return <Skeleton />;
  const items = list.map(getTitle).filter((t): t is Title => !!t);
  return (
    <div className="page">
      <h1 className="mb-5 text-4xl font-bold">My List</h1>
      {items.length ? <Grid items={items} /> : (
        <div className="py-16 text-center">
          <p className="text-mist">Your list is empty. Add titles with the + button.</p>
          <Link href="/movies" className="btn-primary mt-4">Browse movies</Link>
        </div>
      )}
    </div>
  );
}
