"use client";
import { useEffect, useState } from "react";
import { profiles } from "@/data/titles";

const CHANGE = "binge:change";

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(CHANGE));
  } catch {
    /* storage blocked or full: the app keeps working without persistence */
  }
}

/** undefined until mounted (so server and first client render agree). */
export function useStored<T>(key: string | null, fallback: T): T | undefined {
  const [value, setValue] = useState<T>();
  useEffect(() => {
    if (key === null) return;
    const load = () => setValue(read(key, fallback));
    load();
    window.addEventListener(CHANGE, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(CHANGE, load);
      window.removeEventListener("storage", load);
    };
    // fallback is a literal at every call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return value;
}

export const PROFILE_KEY = "profileId";
const findProfile = (id: string | null) => profiles.find((p) => p.id === id);

/** profileId is stored as a plain string. */
export function currentProfileId(): string | null {
  try {
    const id = localStorage.getItem(PROFILE_KEY);
    return findProfile(id) ? id : null;
  } catch {
    return null;
  }
}

export function chooseProfile(id: string) {
  try {
    localStorage.setItem(PROFILE_KEY, id);
    window.dispatchEvent(new Event(CHANGE));
  } catch {
    /* ignore */
  }
}

export function useProfile() {
  const [profile, setProfile] = useState<{ id: string; name: string } | null>();
  useEffect(() => {
    const load = () => setProfile(findProfile(currentProfileId()) ?? null);
    load();
    window.addEventListener(CHANGE, load);
    return () => window.removeEventListener(CHANGE, load);
  }, []);
  return profile;
}

export interface Progress {
  position: number;
  duration: number;
  at: number;
}
export const listKey = (profile: string) => `binge:list:${profile}`;
export const progressKey = (profile: string) => `binge:progress:${profile}`;

export function toggleList(profile: string, id: string) {
  const list = read<string[]>(listKey(profile), []);
  write(listKey(profile), list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
}

export function saveProgress(profile: string, id: string, position: number, duration: number) {
  if (!Number.isFinite(duration) || duration <= 0) return;
  const all = read<Record<string, Progress>>(progressKey(profile), {});
  if (position >= duration * 0.95) delete all[id];
  else if (position >= 5) all[id] = { position, duration, at: Date.now() };
  else return;
  write(progressKey(profile), all);
}

export function removeProgress(profile: string, id: string) {
  const all = read<Record<string, Progress>>(progressKey(profile), {});
  delete all[id];
  write(progressKey(profile), all);
}
