import type { FaultCode } from "./marker";
import { read } from "./storage";

export interface Step {
  atSec: number;
  fault: FaultCode;
  durSec: number;
}
export type Scenarios = Record<string, Step[]>;
export interface FaultSettings {
  durations: Record<FaultCode, number>;
  segDelayMs: number;
}

export const FAULTS: { code: FaultCode; name: string; key: string; effect: string }[] = [
  { code: "blk", name: "Black span", key: "Alt+1", effect: "Opaque black layer over video and controls; audio continues." },
  { code: "frz", name: "Freeze", key: "Alt+2", effect: "Current frame held over the player; video keeps playing underneath." },
  { code: "stl", name: "Stall", key: "Alt+3", effect: "Fragment loading stopped and forward buffer flushed, so the player runs dry." },
  { code: "seg", name: "Slow segments", key: "Alt+4", effect: "Extra delay on every fragment request." },
];

export const DEFAULT_SETTINGS: FaultSettings = { durations: { blk: 5, frz: 6, stl: 6, seg: 20 }, segDelayMs: 1500 };

export const BUILT_IN: Scenarios = {
  demo: [
    { atSec: 20, fault: "blk", durSec: 5 },
    { atSec: 45, fault: "frz", durSec: 6 },
    { atSec: 75, fault: "stl", durSec: 6 },
  ],
};

export const SCENARIO_KEY = "binge:scenarios";
export const SETTINGS_KEY = "binge:faultSettings";

export const faultSettings = (): FaultSettings => {
  const saved = read<Partial<FaultSettings>>(SETTINGS_KEY, {});
  return { ...DEFAULT_SETTINGS, ...saved, durations: { ...DEFAULT_SETTINGS.durations, ...saved.durations } };
};
