"use client";
import Hls from "hls.js";
import { useCallback, useEffect, useRef, useState, type MutableRefObject, type RefObject } from "react";
import type { FaultCode } from "./marker";
import { faultSettings } from "./scenarios";

interface Targets {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  hlsRef: MutableRefObject<Hls | null>;
  segDelay: MutableRefObject<number>;
}

/**
 * One fault at a time. `fault` is set only if the injection really happened, so the
 * marker never records a fault that was not on screen.
 */
export function useFaults({ videoRef, canvasRef, hlsRef, segDelay }: Targets) {
  const [fault, setFault] = useState<"0" | FaultCode>("0");
  const active = useRef<{ undo: () => void; timer: ReturnType<typeof setTimeout> } | null>(null);

  const cancel = useCallback(() => {
    if (!active.current) return;
    clearTimeout(active.current.timer);
    active.current.undo();
    active.current = null;
    setFault("0");
  }, []);

  const inject = useCallback((code: FaultCode, durSec?: number) => {
    cancel();
    const video = videoRef.current;
    if (!video) return;
    const settings = faultSettings();
    let undo: () => void = () => {};

    if (code === "frz") {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx || video.readyState < 2) return;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
    } else if (code === "stl") {
      const hls = hlsRef.current;
      if (!hls) return; // needs hls.js; not possible with native HLS or the mp4 fallback
      hls.stopLoad();
      hls.trigger(Hls.Events.BUFFER_FLUSHING, { startOffset: video.currentTime + 0.1, endOffset: Number.POSITIVE_INFINITY, type: null });
      undo = () => {
        if (hlsRef.current === hls) hls.startLoad(video.currentTime);
      };
    } else if (code === "seg") {
      if (!hlsRef.current) return;
      segDelay.current = settings.segDelayMs;
      undo = () => (segDelay.current = 0);
    }

    const seconds = durSec ?? settings.durations[code];
    active.current = { undo, timer: setTimeout(cancel, seconds * 1000) };
    setFault(code);
  }, [cancel, videoRef, canvasRef, hlsRef, segDelay]);

  useEffect(() => cancel, [cancel]);
  return { fault, inject, cancel };
}
