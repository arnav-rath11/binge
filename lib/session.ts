"use client";
import { newSid } from "./marker";

export interface PlaySession {
  sid: string;
  titleId: string;
  startOver: boolean;
  /** performance.now() at the Play press; scenarios are timed from this. */
  pressedAt: number;
}

let pending: PlaySession | null = null;

/** Must be called directly from a click handler so fullscreen is allowed. */
export function pressPlay(titleId: string, startOver = false): PlaySession {
  try {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.()?.catch(() => {});
  } catch {
    /* fullscreen unsupported (e.g. iPhone): play in the window */
  }
  pending = { sid: newSid(), titleId, startOver, pressedAt: performance.now() };
  return pending;
}

export const peekSession = (titleId: string) => (pending?.titleId === titleId ? pending : null);
export const clearSession = (session: PlaySession) => {
  if (pending === session) pending = null;
};
