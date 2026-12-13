"use client";
import { useState } from "react";
import Skeleton from "@/components/Skeleton";
import { DEFAULTS, saveSettings, settingsKey, SPEEDS, type Settings } from "@/lib/settings";
import { listKey, progressKey, useProfile, useStored, write } from "@/lib/storage";

const SHORTCUTS = [
  ["Space or K", "Play or pause"], ["Left, Right", "Skip back or forward"], ["Up, Down", "Volume"],
  ["M", "Mute"], ["F", "Fullscreen"], ["Esc", "Leave fullscreen, then stop"],
];

export default function SettingsPage() {
  const profile = useProfile();
  const stored = useStored<Partial<Settings>>(profile ? settingsKey(profile.id) : null, {});
  const [message, setMessage] = useState("");
  if (!profile || !stored) return <Skeleton />;
  const s = { ...DEFAULTS, ...stored };
  const set = (patch: Partial<Settings>) => {
    saveSettings(profile.id, patch);
    setMessage("Saved");
  };
  const choices = <T extends string | number>(label: string, help: string, options: [T, string][], value: T, pick: (v: T) => void) => (
    <fieldset className="border-b border-line py-5">
      <legend className="sr-only">{label}</legend>
      <p className="font-semibold">{label}</p>
      <p className="text-sm text-mist">{help}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map(([v, text]) => (
          <button key={String(v)} type="button" aria-pressed={v === value} onClick={() => pick(v)} className="chip">{text}</button>
        ))}
      </div>
    </fieldset>
  );
  return (
    <div className="page max-w-3xl">
      <h1 className="text-4xl font-bold">Settings</h1>
      <p className="mt-1 text-mist">Saved for {profile.name} in this browser.</p>
      {choices("Video quality", "Auto follows your connection. A film without the chosen size plays on Auto.",
        (["auto", "1080p", "720p", "480p", "360p"] as const).map((q) => [q, q === "auto" ? "Auto" : q]), s.quality, (quality) => set({ quality }))}
      {choices("Playback speed", "Used when a film starts.", SPEEDS.map((v) => [v, `${v}×`]), s.speed, (speed) => set({ speed }))}
      {choices("Skip length", "For the rewind and forward buttons and arrow keys.",
        ([5, 10, 30] as const).map((v) => [v, `${v} seconds`]), s.skip, (skip) => set({ skip }))}
      {choices("Subtitles", "Shown when a film has a subtitle file.", [["on", "On"], ["off", "Off"]], s.subtitles ? "on" : "off",
        (v) => set({ subtitles: v === "on" }))}
      <div className="flex flex-wrap gap-3 py-5">
        <button className="btn-secondary" onClick={() => { write(progressKey(profile.id), {}); setMessage("Watch history cleared"); }}>Clear watch history</button>
        <button className="btn-secondary" onClick={() => { write(listKey(profile.id), []); setMessage("My List cleared"); }}>Clear My List</button>
      </div>
      <p role="status" className="min-h-6 text-sun">{message}</p>
      <h2 className="mt-4 text-xl font-semibold">Keyboard shortcuts in the player</h2>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-sm">
        {SHORTCUTS.map(([k, v]) => (
          <div key={k} className="contents"><dt className="font-semibold">{k}</dt><dd className="text-mist">{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}
