import jsQR from "jsqr";
import QRCode from "qrcode";
import { describe, expect, it } from "vitest";
import { buildPayload, newSid, MARKER_QR_VERSION, MARKER_QUIET_ZONE, type MarkerFields } from "@/lib/marker";

const good: MarkerFields = { sid: "ab12cd", user: "demouser", title: "bigbuck1", state: "P", muted: 0, seq: 9999, fault: "stl" };

/** Render the symbol to pixels and read it back. */
function decode(text: string) {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M", version: MARKER_QR_VERSION });
  const scale = 6;
  const side = (modules.size + 2 * MARKER_QUIET_ZONE) * scale;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const mx = Math.floor(x / scale) - MARKER_QUIET_ZONE;
      const my = Math.floor(y / scale) - MARKER_QUIET_ZONE;
      if (mx >= 0 && my >= 0 && mx < modules.size && my < modules.size && modules.get(my, mx))
        pixels.fill(0, (y * side + x) * 4, (y * side + x) * 4 + 3);
    }
  return jsQR(pixels, side, side)?.data;
}

describe("buildPayload", () => {
  it("builds the worst case within 41 characters", () => {
    const p = buildPayload(good);
    expect(p).toBe("M1|ab12cd|demouser|bigbuck1|P|0|9999|stl");
    expect(p.length).toBeLessThanOrEqual(41);
  });

  it("fits version 3 and decodes, including the normal fault value", () => {
    for (const fields of [good, { ...good, fault: "0" as const, seq: 0, state: "S" as const }]) {
      expect(decode(buildPayload(fields))).toBe(buildPayload(fields));
    }
  });

  it.each([
    ["sid", "ab12c"], ["sid", "ab12cde"], ["sid", "AB12CD"],
    ["user", ""], ["user", "demouser1"], ["user", "a|b"],
    ["title", ""], ["title", "bigbuckbunny"], ["title", "big-buck"],
    ["state", "X"], ["muted", 2], ["muted", true],
    ["seq", -1], ["seq", 10000], ["seq", 1.5], ["seq", NaN],
    ["fault", "xyz"], ["fault", ""],
  ])("throws on bad %s: %s", (key, value) => {
    expect(() => buildPayload({ ...good, [key]: value } as MarkerFields)).toThrow();
  });

  it("makes valid session ids", () => {
    const ids = Array.from({ length: 200 }, newSid);
    ids.forEach((sid) => expect(sid).toMatch(/^[a-z0-9]{6}$/));
    expect(new Set(ids).size).toBeGreaterThan(198);
  });
});
