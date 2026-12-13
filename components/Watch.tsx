"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Title } from "@/data/titles";
import { signInQuietly } from "@/lib/firebase";
import { clearSession, peekSession, pressPlay } from "@/lib/session";
import { currentProfileId } from "@/lib/storage";
import { PlayIcon } from "./Icons";
import Player from "./Player";
import Wordmark from "./Wordmark";

export default function Watch({ t }: { t: Title }) {
  const router = useRouter();
  // Arriving from a Play button, both values exist on the first render, so the marker is in the first paint.
  const [session, setSession] = useState(() => peekSession(t.id));
  // Without a session this may be a hydration render, which has to match the server (no user yet).
  const [user, setUser] = useState(() => (session ? currentProfileId() : null));

  useEffect(() => {
    const id = currentProfileId();
    if (!id) router.replace("/profiles");
    else setUser(id);
    void signInQuietly();
  }, [router]);
  useEffect(() => () => {
    if (session) clearSession(session);
  }, [session]);

  if (session && user) return <Player key={session.sid} t={t} session={session} user={user} />;

  // Opened directly (typed address, reload, scenario link): a click is needed for fullscreen and sound.
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <Wordmark />
      <h1 className="text-3xl font-bold">{t.title}</h1>
      <button className="btn-primary" disabled={!user} onClick={() => setSession(pressPlay(t.id))}><PlayIcon /> Play</button>
      <button className="btn-secondary" onClick={() => router.push(`/title/${t.id}`)}>Back to details</button>
    </main>
  );
}
