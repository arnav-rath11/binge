"use client";
import QRCode from "qrcode";
import { MARKER_QR_VERSION, MARKER_QUIET_ZONE } from "@/lib/marker";

/** Drawn synchronously as SVG so it is present in the very first paint. */
export default function Marker({ payload }: { payload: string }) {
  const { modules } = QRCode.create(payload, { errorCorrectionLevel: "M", version: MARKER_QR_VERSION });
  const size = modules.size + 2 * MARKER_QUIET_ZONE;
  let path = "";
  for (let y = 0; y < modules.size; y++)
    for (let x = 0; x < modules.size; x++)
      if (modules.get(y, x)) path += `M${x + MARKER_QUIET_ZONE} ${y + MARKER_QUIET_ZONE}h1v1h-1z`;
  return (
    <svg data-testid="marker" aria-hidden viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges"
      style={{ position: "fixed", top: "1.5%", right: "1.5%", width: "12vw", height: "12vw", zIndex: 2147483647, pointerEvents: "none", background: "#fff" }}>
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
