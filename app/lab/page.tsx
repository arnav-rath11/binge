"use client";
import { useEffect, useState } from "react";
import Wordmark from "@/components/Wordmark";
import { titles } from "@/data/titles";
import type { FaultCode } from "@/lib/marker";
import { BUILT_IN, faultSettings, FAULTS, SCENARIO_KEY, SETTINGS_KEY, type FaultSettings, type Scenarios, type Step } from "@/lib/scenarios";
import { read, write } from "@/lib/storage";

const NAME = /^[A-Za-z0-9_-]{1,32}$/;
const field = "rounded border border-line bg-ink px-2 py-1";

export default function Lab() {
  const code = process.env.NEXT_PUBLIC_LAB_CODE;
  const [unlocked, setUnlocked] = useState(false);
  const [entry, setEntry] = useState("");
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState<Scenarios>({});
  const [settings, setSettings] = useState<FaultSettings>();
  const [name, setName] = useState("");
  const [original, setOriginal] = useState<string | null>(null);
  const [steps, setSteps] = useState<Step[]>([{ atSec: 20, fault: "blk", durSec: 5 }]);
  const [title, setTitle] = useState(titles[0].id);

  useEffect(() => {
    setSaved(read<Scenarios>(SCENARIO_KEY, {}));
    setSettings(faultSettings());
  }, []);

  if (!unlocked) {
    return (
      <main className="mx-auto max-w-sm px-6 py-24">
        <Wordmark />
        <h1 className="mt-6 text-2xl font-bold">Fault lab</h1>
        {code ? (
          <form className="mt-4 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            if (entry === code) setUnlocked(true);
            else setMessage("Wrong passcode.");
          }}>
            <input type="password" value={entry} onChange={(e) => setEntry(e.target.value)} aria-label="Passcode" className={`${field} min-w-0 flex-1`} />
            <button className="btn-primary">Open</button>
          </form>
        ) : <p className="mt-4 text-mist">Set NEXT_PUBLIC_LAB_CODE to use this page.</p>}
        <p className="mt-3 text-sun" role="alert">{message}</p>
      </main>
    );
  }

  const persist = (next: Scenarios) => {
    setSaved(next);
    write(SCENARIO_KEY, next);
  };
  const update = (i: number, patch: Partial<Step>) => setSteps(steps.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const save = () => {
    const n = name.trim();
    if (!NAME.test(n)) return setMessage("Name: 1-32 letters, digits, - or _.");
    if (BUILT_IN[n]) return setMessage("That name is used by a built-in scenario.");
    if (saved[n] && n !== original) return setMessage("A scenario with that name already exists.");
    const next = { ...saved, [n]: [...steps].sort((a, b) => a.atSec - b.atSec) };
    if (original && original !== n) delete next[original]; // rename
    persist(next);
    setOriginal(n);
    setMessage(`Saved “${n}”.`);
  };
  const setDefaults = (next: FaultSettings) => {
    setSettings(next);
    write(SETTINGS_KEY, next);
  };
  const number = (value: number, set: (n: number) => void, label: string, step = 1) => (
    <input type="number" min={0} step={step} value={value} aria-label={label} className={`${field} w-24`}
      onChange={(e) => set(Math.max(0, Number(e.target.value)))} />
  );

  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-8">
      <header>
        <Wordmark />
        <h1 className="mt-4 text-3xl font-bold">Fault lab</h1>
        <p className="mt-2 text-mist">
          These faults are testbed ground truth and are not hidden from anyone who reads the code. The only record of a fault is the
          marker on screen. Scenarios are saved in this browser only.
        </p>
      </header>

      <section>
        <h2 className="text-xl font-bold">Hotkeys and default durations</h2>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full text-left text-sm">
            <thead><tr className="text-mist"><th className="py-1">Key</th><th>Code</th><th>Effect</th><th>Seconds</th></tr></thead>
            <tbody>
              {FAULTS.map((f) => (
                <tr key={f.code} className="border-t border-line">
                  <td className="py-2 pr-2 font-mono">{f.key}</td>
                  <td className="pr-2 font-mono">{f.code}</td>
                  <td className="pr-2"><b>{f.name}.</b> {f.effect}</td>
                  <td>{settings && number(settings.durations[f.code], (n) => setDefaults({ ...settings, durations: { ...settings.durations, [f.code]: n } }), `${f.name} seconds`)}</td>
                </tr>
              ))}
              <tr className="border-t border-line"><td className="py-2 font-mono">Alt+0</td><td /><td>Cancel the active fault.</td><td /></tr>
            </tbody>
          </table>
        </div>
        {settings && (
          <label className="mt-3 flex items-center gap-2 text-sm">
            Slow-segment delay (ms) {number(settings.segDelayMs, (n) => setDefaults({ ...settings, segDelayMs: n }), "Segment delay in milliseconds", 100)}
          </label>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold">{original ? `Editing “${original}”` : "New scenario"}</h2>
        <p className="text-sm text-mist">Times are seconds after the Play press. One fault runs at a time; a later step replaces an earlier one.</p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Scenario name" aria-label="Scenario name" className={`${field} mt-3`} />
        <ul className="mt-3 space-y-2">
          {steps.map((s, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2 text-sm">
              at {number(s.atSec, (n) => update(i, { atSec: n }), "Start second")} s
              <select value={s.fault} onChange={(e) => update(i, { fault: e.target.value as FaultCode })} aria-label="Fault" className={field}>
                {FAULTS.map((f) => <option key={f.code} value={f.code}>{f.name}</option>)}
              </select>
              for {number(s.durSec, (n) => update(i, { durSec: n }), "Duration")} s
              <button className="btn-round" aria-label="Remove step" onClick={() => setSteps(steps.filter((_, j) => j !== i))}>×</button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={() => setSteps([...steps, { atSec: (steps.at(-1)?.atSec ?? 0) + 20, fault: "frz", durSec: settings?.durations.frz ?? 6 }])}>Add step</button>
          <button className="btn-primary" onClick={save}>Save</button>
          <button className="btn-secondary" onClick={() => { setName(""); setOriginal(null); setSteps([]); setMessage(""); }}>New</button>
        </div>
        <p className="mt-2 text-sun" role="status">{message}</p>
      </section>

      <section>
        <h2 className="text-xl font-bold">Scenarios</h2>
        <label className="mt-2 flex items-center gap-2 text-sm">
          Film
          <select value={title} onChange={(e) => setTitle(e.target.value)} className={field}>
            {titles.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </label>
        <ul className="mt-3 space-y-2">
          {Object.entries({ ...BUILT_IN, ...saved }).map(([n, list]) => (
            <li key={n} className="rounded border border-line bg-panel p-3 text-sm">
              <div className="flex flex-wrap items-center gap-3">
                <b>{n}</b>
                {BUILT_IN[n] && <span className="text-mist">built-in</span>}
                <a className="ml-auto underline" href={`/watch/${title}?scenario=${n}`}>Run</a>
                <button className="underline" onClick={() => { setSteps(list); setOriginal(BUILT_IN[n] ? null : n); setName(BUILT_IN[n] ? `${n}-copy` : n); }}>
                  {BUILT_IN[n] ? "Copy" : "Edit or rename"}
                </button>
                {!BUILT_IN[n] && (
                  <button className="underline" onClick={() => {
                    const next = { ...saved };
                    delete next[n];
                    persist(next);
                    if (original === n) setOriginal(null);
                  }}>Delete</button>
                )}
              </div>
              <p className="mt-1 text-mist">{list.map((s) => `${s.fault} at ${s.atSec} s for ${s.durSec} s`).join("; ")}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
