"use client";
import Hls, { type FragmentLoaderConstructor, type LoaderCallbacks, type LoaderConfiguration, type LoaderContext } from "hls.js";
import { useCallback, useEffect, useRef, useState, type MutableRefObject, type RefObject } from "react";

export interface Level {
  index: number;
  label: string;
}

/** A fragment loader that waits delay.current ms before each request. */
function delayedLoader(delay: MutableRefObject<number>) {
  const Base = Hls.DefaultConfig.loader;
  return class extends Base {
    private timer?: ReturnType<typeof setTimeout>;
    load(context: LoaderContext, config: LoaderConfiguration, callbacks: LoaderCallbacks<LoaderContext>) {
      const wait = delay.current;
      if (!wait) return super.load(context, config, callbacks);
      const requested = performance.now();
      this.timer = setTimeout(() => {
        super.load(context, config, callbacks);
        // Count the wait as request time, so Auto quality reacts to it.
        this.stats.loading.start = requested;
      }, wait);
    }
    abort() {
      clearTimeout(this.timer);
      super.abort();
    }
    destroy() {
      clearTimeout(this.timer);
      super.destroy();
    }
  };
}

const isSafari = () => /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);

export function usePlayback(videoRef: RefObject<HTMLVideoElement | null>, titleId: string, startAt: number, active: boolean) {
  const hlsRef = useRef<Hls | null>(null);
  const segDelay = useRef(0);
  const [levels, setLevels] = useState<Level[]>([]);
  const [level, setLevel] = useState(-1);
  const [auto, setAuto] = useState(""); // the size Auto is showing now
  const [error, setError] = useState<string | null>(null);
  const [needsClick, setNeedsClick] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const resumeAt = useRef(startAt);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !active) return;
    // `npm run dev` also starts the local media server, so no setting is needed there.
    const fallback = process.env.NODE_ENV === "development" ? "http://localhost:8787" : "";
    const base = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || fallback).replace(/\/$/, "");
    if (!base) {
      setError("No media location is configured. Set NEXT_PUBLIC_MEDIA_BASE_URL.");
      return;
    }
    setError(null);
    setLevels([]);
    const playlist = `${base}/${titleId}/master.m3u8`;
    const mp4 = `${base}/${titleId}/source.mp4`;
    let usingMp4 = false;
    let recovered = false;

    const play = () =>
      video.play().catch((e: DOMException) => {
        if (e.name === "NotAllowedError") setNeedsClick(true);
      });
    const setSource = (src: string, at: number) => {
      video.src = src;
      if (at > 0) video.addEventListener("loadedmetadata", () => (video.currentTime = at), { once: true });
      void play();
    };
    const fallBack = () => {
      const at = video.currentTime || resumeAt.current;
      usingMp4 = true;
      hlsRef.current?.destroy();
      hlsRef.current = null;
      setLevels([]);
      setSource(mp4, at);
    };
    const onVideoError = () => {
      if (!usingMp4 && !hlsRef.current) return fallBack(); // native HLS failed
      if (!usingMp4) return; // hls.js reports its own errors
      const unsupported = video.error?.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED;
      setError(unsupported
        ? "This video could not be opened. It may be missing or unreachable, or your browser does not support its format."
        : "The video stopped loading. Check your network connection.");
    };
    video.addEventListener("error", onVideoError);

    const native = video.canPlayType("application/vnd.apple.mpegurl") !== "";
    if (native && (isSafari() || !Hls.isSupported())) {
      setSource(playlist, resumeAt.current);
    } else if (Hls.isSupported()) {
      const hls = new Hls({
        fLoader: delayedLoader(segDelay) as unknown as FragmentLoaderConstructor,
        // A short forward buffer, so network faults show up on screen quickly.
        maxBufferLength: 12,
        maxMaxBufferLength: 12,
        startPosition: resumeAt.current > 0 ? resumeAt.current : -1,
      });
      hlsRef.current = hls;
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLevels(hls.levels.map((l, index) => ({ index, label: l.name || (l.height ? `${l.height}p` : `${Math.round(l.bitrate / 1000)} kbps`) })));
        setLevel(-1);
        void play();
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        const l = hls.levels[data.level];
        setAuto(l?.name || (l?.height ? `${l.height}p` : ""));
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !recovered) {
          recovered = true;
          hls.recoverMediaError();
        } else fallBack();
      });
      hls.loadSource(playlist);
      hls.attachMedia(video);
    } else {
      usingMp4 = true;
      setSource(mp4, resumeAt.current);
    }

    return () => {
      resumeAt.current = video.currentTime || resumeAt.current;
      video.removeEventListener("error", onVideoError);
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.removeAttribute("src");
      video.load();
    };
  }, [videoRef, titleId, active, attempt]);

  const chooseLevel = useCallback((index: number) => {
    if (!hlsRef.current) return;
    hlsRef.current.currentLevel = index; // -1 is Auto
    setLevel(index);
  }, []);

  return {
    hlsRef, segDelay, levels, auto, level, chooseLevel, error, needsClick,
    clickToPlay: () => {
      setNeedsClick(false);
      void videoRef.current?.play().catch(() => setNeedsClick(true));
    },
    retry: () => setAttempt((n) => n + 1),
  };
}
