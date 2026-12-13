export type PlayState = "S" | "P" | "A" | "E";
export type FaultCode = "blk" | "frz" | "stl" | "seg";

export interface MarkerFields {
  sid: string;
  user: string;
  title: string;
  state: PlayState;
  muted: 0 | 1;
  seq: number;
  fault: "0" | FaultCode;
}

export const MARKER_MAX_LENGTH = 41;
/** Fixed for every code so the symbol never changes size. Version 3-M holds 42 bytes. */
export const MARKER_QR_VERSION = 3;
export const MARKER_QUIET_ZONE = 2;

function check(ok: boolean, field: string, value: unknown) {
  if (!ok) throw new Error(`Invalid marker ${field}: ${JSON.stringify(value)}`);
}

export function buildPayload({ sid, user, title, state, muted, seq, fault }: MarkerFields): string {
  const str = (v: unknown, re: RegExp) => typeof v === "string" && re.test(v);
  check(str(sid, /^[a-z0-9]{6}$/), "sid", sid);
  check(str(user, /^[a-z0-9]{1,8}$/), "user", user);
  check(str(title, /^[a-z0-9]{1,8}$/), "title", title);
  check(["S", "P", "A", "E"].includes(state), "state", state);
  check(muted === 0 || muted === 1, "muted", muted);
  check(Number.isInteger(seq) && seq >= 0 && seq <= 9999, "seq", seq);
  check(["0", "blk", "frz", "stl", "seg"].includes(fault), "fault", fault);
  const payload = ["M1", sid, user, title, state, muted, seq, fault].join("|");
  check(payload.length <= MARKER_MAX_LENGTH, "length", payload.length);
  return payload;
}

export function newSid(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => alphabet[b % 36]).join("");
}
