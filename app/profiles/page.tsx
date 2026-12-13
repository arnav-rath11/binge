"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Avatar from "@/components/Avatar";
import Wordmark from "@/components/Wordmark";
import { profiles } from "@/data/titles";
import { signInQuietly } from "@/lib/firebase";
import { chooseProfile } from "@/lib/storage";

export default function Profiles() {
  const router = useRouter();
  useEffect(() => void signInQuietly(), []);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 px-6">
      <Wordmark className="h-10" />
      <h1 className="text-3xl font-bold">Who&apos;s watching?</h1>
      <ul className="grid grid-cols-2 gap-6 sm:flex">
        {profiles.map((p) => (
          <li key={p.id}>
            <button className="flex flex-col items-center gap-3 rounded-xl p-3 hover:bg-panel"
              onClick={() => {
                chooseProfile(p.id);
                router.push("/");
              }}>
              <Avatar id={p.id} name={p.name} className="h-24 w-24 text-4xl sm:h-32 sm:w-32" />
              <span>{p.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
