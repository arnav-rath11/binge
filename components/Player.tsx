"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Title } from "@/data/titles";
import { buildPayload, type FaultCode, type PlayState } from "@/lib/marker";
import { BUILT_IN, SCENARIO_KEY, type Scenarios } from "@/lib/scenarios";
import type { PlaySession } from "@/lib/session";
import { getSettings, saveSettings, SPEEDS } from "@/lib/settings";
import { progressKey, read, saveProgress, type Progress } from "@/lib/storage";
import { useFaults } from "@/lib/useFaults";
import { usePlayback } from "@/lib/usePlayback";
import { BackIcon, FullscreenIcon, PauseIcon, PlayIcon, SkipIcon, VolumeIcon } from "./Icons";
import Marker from "./Marker";
import Menu from "./Menu";
import SeekBar, { clock } from "./SeekBar";
import Spinner from "./Spinner";

const HOTKEYS: Record<string, FaultCode> = { Digit1: "blk", Digit2: "frz", Digit3: "stl", Digit4: "seg" };

export default function Player({ t, session, user }: { t: Title; session: PlaySession; user: string }) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [state, setState] = useState<PlayState>("S");
  const [prefs] = useState(() => getSettings(user));
  const [muted, setMuted] = useState<0 | 1>(prefs.volume === 0 ? 1 : 0);
  const [seq, setSeq] = useState(0);
  const [hidden, setHidden] = useState(false); // marker removed after the 3 s of state E
  const [buffering, setBuffering] = useState(false);
  const [controls, setControls] = useState(true);
  const [menu, setMenu] = useState<"quality" | "speed" | "subs" | null>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState<[number, number][]>([]);
  const [volume, setVolume] = useState(prefs.volume);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(prefs.speed);
  const [subs, setSubs] = useState(prefs.subtitles && !!t.subtitles);
  const [debug, setDebug] = useState(false);
  const stopped = useRef(false);

  const [startAt] = useState(() =>
    session.startOver ? 0 : (read<Record<string, Progress>>(progressKey(user), {})[t.id]?.position ?? 0),
  );
  const { hlsRef, segDelay, levels, auto, level, chooseLevel, error, needsClick, clickToPlay, retry } =
    usePlayback(videoRef, t.id, startAt, true);
  const { fault, inject, cancel } = useFaults({ videoRef, canvasRef, hlsRef, segDelay });


  // Apply the profile's saved settings to the video.
  useEffect(() => {
    const v = videoRef.current!;
    v.volume = prefs.volume;
    v.muted = prefs.volume === 0;
    v.defaultPlaybackRate = v.playbackRate = prefs.speed;
    const track = v.textTracks[0];
    if (track) track.mode = prefs.subtitles ? "showing" : "disabled";
  }, [prefs]);
  const applied = useRef(false);
  useEffect(() => {
    if (applied.current || !levels.length) return;
    applied.current = true;
    const wanted = levels.find((l) => l.label === prefs.quality);
    if (wanted) chooseLevel(wanted.index);
  }, [levels, chooseLevel, prefs]);

  const covered = fault === "blk" || fault === "frz";
  const payload = buildPayload({ sid: session.sid, user, title: t.id, state, muted, seq, fault });

  const save = useCallback(() => {
    const v = videoRef.current;
    if (v && v.currentTime > 0) saveProgress(user, t.id, v.currentTime, v.duration);
  }, [user, t.id]);

  /** Stop or end: show E for 3 s, hide the marker, then leave. */
  const stop = useCallback(() => {
    if (stopped.current) return;
    stopped.current = true;
    save();
    cancel();
    videoRef.current?.pause();
    setBuffering(false);
    setState("E");
  }, [save, cancel]);

  useEffect(() => {
    if (state !== "E") return;
    const timer = setTimeout(() => {
      setHidden(true);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      router.replace(`/title/${t.id}`);
    }, 3000);
    return () => clearTimeout(timer);
  }, [state, router, t.id]);

  useEffect(() => {
    const timer = setInterval(() => setSeq((n) => (n + 1) % 10000), 1000);
    setDebug(new URLSearchParams(window.location.search).get("debug") === "1");
    window.addEventListener("pagehide", save);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [save]);

  // Scenario steps are timed from the Play press, not from the film position.
  useEffect(() => {
    const name = new URLSearchParams(window.location.search).get("scenario");
    if (!name) return;
    const steps = { ...read<Scenarios>(SCENARIO_KEY, {}), ...BUILT_IN }[name] ?? [];
    const elapsed = performance.now() - session.pressedAt;
    const timers = steps
      .filter((s) => s.atSec * 1000 >= elapsed - 500)
      .map((s) => setTimeout(() => !stopped.current && inject(s.fault, s.durSec), Math.max(0, s.atSec * 1000 - elapsed)));
    return () => timers.forEach(clearTimeout);
  }, [session, inject]);

  // Spinner: only after 300 ms of real starvation.
  useEffect(() => {
    const v = videoRef.current!;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const starved = () => v.readyState < HTMLMediaElement.HAVE_FUTURE_DATA && !v.ended;
    const wait = () => {
      if (timer || !starved()) return;
      timer = setTimeout(() => {
        timer = undefined;
        if (starved() && !stopped.current) setBuffering(true);
      }, 300);
    };
    const done = () => {
      clearTimeout(timer);
      timer = undefined;
      setBuffering(false);
    };
    const waits = ["waiting", "stalled"];
    const dones = ["playing", "canplay", "seeked", "ended"];
    waits.forEach((e) => v.addEventListener(e, wait));
    dones.forEach((e) => v.addEventListener(e, done));
    wait();
    return () => {
      clearTimeout(timer);
      waits.forEach((e) => v.removeEventListener(e, wait));
      dones.forEach((e) => v.removeEventListener(e, done));
    };
  }, []);

  // Controls hide 3 s after the last activity.
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wake = useCallback(() => {
    setControls(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      setControls(false);
      setMenu(null);
    }, 3000);
  }, []);
  useEffect(() => {
    wake();
    return () => clearTimeout(hideTimer.current);
  }, [wake]);

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (!v || stopped.current) return;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  }, []);
  const seek = useCallback((to: number) => {
    const v = videoRef.current;
    if (v && !stopped.current && Number.isFinite(v.duration)) v.currentTime = Math.min(v.duration, Math.max(0, to));
  }, []);
  const changeVolume = useCallback((value: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;
    v.muted = v.volume === 0;
    saveSettings(user, { volume: v.volume });
  }, [user]);
  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.muted || v.volume === 0) {
      v.muted = false;
      if (v.volume === 0) v.volume = 0.5;
    } else v.muted = true;
  }, []);
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void document.documentElement.requestFullscreen?.()?.catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey) {
        const code = HOTKEYS[e.code];
        if (code || e.code === "Digit0") {
          e.preventDefault();
          if (stopped.current || e.repeat) return;
          if (code) inject(code);
          else cancel();
        }
        return; // no controls pop up: the capture stays clean
      }
      if (e.ctrlKey || e.metaKey) return;
      const v = videoRef.current;
      if (!v) return;
      const onButton = e.target instanceof HTMLButtonElement;
      const actions: Record<string, () => void> = {
        " ": toggle, k: toggle, m: toggleMute, f: toggleFullscreen,
        ArrowLeft: () => seek(v.currentTime - prefs.skip),
        ArrowRight: () => seek(v.currentTime + prefs.skip),
        ArrowUp: () => changeVolume((v.muted ? 0 : v.volume) + 0.1),
        ArrowDown: () => changeVolume(v.volume - 0.1),
        // In fullscreen the browser uses Esc itself to leave fullscreen.
        Escape: () => !document.fullscreenElement && stop(),
      };
      const action = actions[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!action || (onButton && e.key === " ")) return;
      e.preventDefault();
      wake();
      action();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inject, cancel, toggle, toggleMute, toggleFullscreen, seek, changeVolume, stop, wake, prefs]);

  const skipBy = (seconds: number) => seek((videoRef.current?.currentTime ?? 0) + seconds);

  // One click plays or pauses; a double click skips (sides) or toggles fullscreen (middle).
  const clickTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(clickTimer.current), []);
  const onVideoClick = (e: React.MouseEvent) => {
    clearTimeout(clickTimer.current);
    if (e.detail === 1) {
      clickTimer.current = setTimeout(toggle, 220);
      return;
    }
    const x = e.clientX / window.innerWidth;
    if (x < 1 / 3) skipBy(-prefs.skip);
    else if (x > 2 / 3) skipBy(prefs.skip);
    else toggleFullscreen();
  };

  const readBuffered = () => {
    const b = videoRef.current!.buffered;
    setBuffered(Array.from({ length: b.length }, (_, i) => [b.start(i), b.end(i)]));
  };
  const lastSave = useRef(0);
  const showControls = controls && !covered && state !== "E";

  return (
    <div className={`fixed inset-0 select-none overflow-hidden bg-black ${showControls ? "" : "cursor-none"}`}
      onMouseMove={wake} onPointerDown={wake}>
      <video ref={videoRef} playsInline disablePictureInPicture className="h-full w-full object-contain"
        onClick={onVideoClick}
        onPlaying={() => {
          if (stopped.current) return;
          setState("P");
          setPaused(false);
        }}
        onPlay={() => setPaused(false)}
        onPause={(e) => {
          if (stopped.current || e.currentTarget.ended || e.currentTarget.error || !e.currentTarget.currentSrc) return;
          setState("A");
          setPaused(true);
          save();
        }}
        onEnded={stop}
        onVolumeChange={(e) => {
          const v = e.currentTarget;
          setMuted(v.muted || v.volume === 0 ? 1 : 0);
          setVolume(v.muted ? 0 : v.volume);
        }}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onProgress={readBuffered}
        onTimeUpdate={(e) => {
          setTime(e.currentTarget.currentTime);
          readBuffered();
          if (Date.now() - lastSave.current > 5000) {
            lastSave.current = Date.now();
            save();
          }
        }}>
        {t.subtitles && <track kind="subtitles" src={t.subtitles} srcLang="en" label="English" />}
      </video>

      {buffering && !error && <Spinner />}

      {needsClick && (
        <div className="absolute inset-0 flex items-center justify-center">
          <button className="btn-primary" onClick={clickToPlay}><PlayIcon /> Click to play</button>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink/90 px-6 text-center" role="alert">
          <p className="max-w-md text-lg">{error}</p>
          <div className="flex gap-3">
            <button className="btn-primary" onClick={retry}>Try again</button>
            <button className="btn-secondary" onClick={stop}>Back</button>
          </div>
        </div>
      )}

      {/* Nothing may sit top-right: the marker lives there. */}
      <div data-testid="controls" className={`transition-opacity duration-200 ${showControls ? "opacity-100" : "pointer-events-none invisible opacity-0"}`}>
        <div className="absolute left-0 top-0 flex max-w-[75%] items-center gap-3 p-4 sm:p-6">
          <button className="btn-round !h-11 !w-11" onClick={stop} aria-label="Back"><BackIcon /></button>
          <h1 className="truncate text-lg font-semibold drop-shadow sm:text-2xl">{t.title}</h1>
        </div>
        {!buffering && !needsClick && !error && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-6 sm:gap-14">
            <button className="big h-14 w-14 sm:h-20 sm:w-20" onClick={() => skipBy(-prefs.skip)} aria-label={`Rewind ${prefs.skip} seconds`}>
              <SkipIcon seconds={prefs.skip} className="h-8 w-8 sm:h-11 sm:w-11" />
            </button>
            <button className="big h-20 w-20 !bg-cream !text-ink sm:h-28 sm:w-28" onClick={toggle} aria-label={paused ? "Play" : "Pause"}>
              {paused ? <PlayIcon className="h-9 w-9 sm:h-12 sm:w-12" /> : <PauseIcon className="h-9 w-9 sm:h-12 sm:w-12" />}
            </button>
            <button className="big h-14 w-14 sm:h-20 sm:w-20" onClick={() => skipBy(prefs.skip)} aria-label={`Forward ${prefs.skip} seconds`}>
              <SkipIcon seconds={prefs.skip} forward className="h-8 w-8 sm:h-11 sm:w-11" />
            </button>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-3 pb-3 pt-12 sm:px-8 sm:pb-6">
          <SeekBar time={time} duration={duration} buffered={buffered} onSeek={seek} />
          <div className="mt-2 flex flex-wrap items-center gap-1 sm:gap-2">
            <button className="ctl" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"} aria-pressed={muted === 1}>
              <VolumeIcon muted={muted === 1} className="h-6 w-6" />
            </button>
            <input type="range" min={0} max={1} step={0.05} value={volume} aria-label="Volume"
              onChange={(e) => changeVolume(Number(e.target.value))} className="hidden w-28 accent-violet sm:block" />
            <span className="ml-1 text-sm tabular-nums">{clock(time)} / {clock(duration)}</span>
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              <Menu label="Quality"
                value={!levels.length ? "Original" : level === -1 ? (auto ? `Auto ${auto}` : "Auto") : (levels[level]?.label ?? "Auto")}
                open={menu === "quality"} onToggle={() => setMenu(menu === "quality" ? null : "quality")}
                options={(levels.length ? [{ index: -1, label: "Auto" }, ...[...levels].reverse()] : [{ index: -1, label: "Original file only" }]).map((l) => ({
                  key: l.index, label: l.label, selected: l.index === level,
                  pick: () => { chooseLevel(l.index); setMenu(null); },
                }))} />
              <Menu label="Speed" value={`${speed}×`} open={menu === "speed"} onToggle={() => setMenu(menu === "speed" ? null : "speed")}
                options={SPEEDS.map((v) => ({
                  key: v, label: `${v}×`, selected: v === speed,
                  pick: () => { videoRef.current!.playbackRate = v; setSpeed(v); setMenu(null); },
                }))} />
              {t.subtitles && (
                <button className="ctl" aria-pressed={subs} onClick={() => {
                  const track = videoRef.current!.textTracks[0];
                  if (track) track.mode = subs ? "disabled" : "showing";
                  setSubs(!subs);
                }}>Subtitles {subs ? "on" : "off"}</button>
              )}
              <button className="ctl" onClick={toggleFullscreen} aria-label="Toggle fullscreen"><FullscreenIcon className="h-6 w-6" /></button>
            </div>
          </div>
        </div>
      </div>

      {/* Fault overlays. The canvas stays mounted so a frame can be drawn before it is shown. */}
      <canvas ref={canvasRef} data-testid="freeze" className={`absolute inset-0 z-40 h-full w-full bg-black object-contain ${fault === "frz" ? "" : "hidden"}`} />
      {fault === "blk" && <div data-testid="black" className="absolute inset-0 z-40 bg-black" />}

      {debug && !covered && !hidden && (
        <pre className="absolute bottom-24 left-2 z-20 rounded bg-black/80 p-2 text-xs">{payload}</pre>
      )}
      {!hidden && <Marker payload={payload} />}
    </div>
  );
}
