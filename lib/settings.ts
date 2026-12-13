import { read, write } from "./storage";

export interface Settings {
  quality: "auto" | "1080p" | "720p" | "480p" | "360p";
  speed: number;
  skip: 5 | 10 | 30;
  subtitles: boolean;
  volume: number;
}
export const DEFAULTS: Settings = { quality: "auto", speed: 1, skip: 10, subtitles: false, volume: 1 };
export const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
export const settingsKey = (profile: string) => `binge:settings:${profile}`;

export const getSettings = (profile: string): Settings => ({ ...DEFAULTS, ...read<Partial<Settings>>(settingsKey(profile), {}) });
export const saveSettings = (profile: string, patch: Partial<Settings>) =>
  write(settingsKey(profile), { ...getSettings(profile), ...patch });
