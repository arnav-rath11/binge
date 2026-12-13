// npm run package             -> every film that has a file in videos/
// npm run package -- sintel   -> one film        (-- sintel path/to/file.mp4 for another file)
// npm run package -- --pages  -> small files for GitHub Pages (1 GB limit): up to 720p, no fallback mp4
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { films } from "./videos.mjs";

const pages = process.argv.includes("--pages");
const run = (args) => execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-stats", "-y", ...args], { stdio: "inherit" });
const probe = (stream, entry, file) =>
  execFileSync("ffprobe", ["-v", "error", "-select_streams", stream, "-show_entries", `stream=${entry}`, "-of", "default=nw=1:nk=1", file])
    .toString().split(/\r?\n/)[0].trim();

function pack(id, input) {
  if (!/^[a-z0-9]{1,8}$/.test(id)) throw new Error("slug must be 1-8 characters of a-z 0-9");
  const out = `out/${id}`;
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(out)) if (/\.(ts|m3u8|mp4)$/.test(f)) rmSync(`${out}/${f}`);

  const [num, den = 1] = probe("v:0", "avg_frame_rate", input).split("/").map(Number);
  const fps = num / den > 0 && num / den <= 120 ? num / den : 24;
  const gop = String(Math.round(fps * 4)); // a keyframe every 4 s
  const hasHd = Number(probe("v:0", "width", input)) >= 1900 || Number(probe("v:0", "height", input)) >= 1000;

  const ladder = [[360, 800000], [480, 1400000], [720, 2800000], ...(hasHd && !pages ? [[1080, 5000000]] : [])];
  let master = "#EXTM3U\n#EXT-X-VERSION:3\n";
  for (const [h, bandwidth] of ladder) {
    console.log(`\n${id} ${h}p`);
    const scale = h === 1080 ? "scale=w=1920:h=1080:force_original_aspect_ratio=decrease:force_divisible_by=2" : `scale=-2:${h}`;
    run(["-i", input, "-map", "0:v:0", "-map", "0:a:0?", "-vf", scale, "-pix_fmt", "yuv420p",
      "-c:v", "libx264", "-profile:v", "main", "-preset", "veryfast", "-crf", pages ? "28" : "23", "-g", gop, "-keyint_min", gop, "-sc_threshold", "0",
      "-c:a", "aac", "-b:a", "96k", "-ac", "2",
      "-hls_time", "4", "-hls_playlist_type", "vod", "-hls_segment_filename", `${out}/${h}p_%04d.ts`, `${out}/${h}p.m3u8`]);
    const first = `${out}/${h}p_0000.ts`;
    master += `#EXT-X-STREAM-INF:BANDWIDTH=${bandwidth},RESOLUTION=${probe("v:0", "width", first)}x${probe("v:0", "height", first)},NAME="${h}p"\n${h}p.m3u8\n`;
  }
  writeFileSync(`${out}/master.m3u8`, master);

  if (pages) return;

  // source.mp4 is the fallback: copy streams a browser can play, otherwise re-encode.
  const video = probe("v:0", "codec_name", input) === "h264" && probe("v:0", "pix_fmt", input) === "yuv420p"
    ? ["-c:v", "copy"] : ["-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p"];
  const audio = ["", "aac"].includes(probe("a:0", "codec_name", input)) ? ["-c:a", "copy"] : ["-c:a", "aac", "-b:a", "128k", "-ac", "2"];
  console.log(`\n${id} fallback file`);
  run(["-i", input, "-map", "0:v:0", "-map", "0:a:0?", ...video, ...audio, "-movflags", "+faststart", `${out}/source.mp4`]);
}

const [only, path] = process.argv.slice(2).filter((a) => a !== "--pages");
if (only && path) pack(only, path);
else {
  const todo = films().filter((f) => !only || f.id === only);
  if (!todo.length) throw new Error(`Unknown film id: ${only}`);
  for (const f of todo) {
    if (f.file) pack(f.id, f.file);
    else console.warn(`Skipping ${f.id}: put ${f.named || `videos/${f.id}.mp4`} in place first.`);
  }
}

if (pages) {
  const bytes = readdirSync("out", { recursive: true }).reduce((n, f) => n + (statSync(`out/${f}`).isFile() ? statSync(`out/${f}`).size : 0), 0);
  console.log(`\nout/ is ${Math.round(bytes / 1e6)} MB. GitHub Pages allows 1000 MB.`);
}
