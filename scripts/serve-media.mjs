// Local stand-in for R2 on http://localhost:8787. Serves out/, and until a film is packaged,
// answers /<id>/source.mp4 with the original file from videos/.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { films } from "./videos.mjs";

const root = path.resolve(process.argv[2] ?? "out");
const port = Number(process.env.PORT ?? 8787);
const types = { ".m3u8": "application/vnd.apple.mpegurl", ".ts": "video/mp2t", ".mp4": "video/mp4", ".vtt": "text/vtt", ".mov": "video/mp4", ".webm": "video/webm" };

createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Expose-Headers", "Content-Length, Content-Range");
  if (req.method === "OPTIONS") return res.writeHead(204, { "Access-Control-Allow-Headers": "*" }).end();
  try {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.join(root, url);
    if (!file.startsWith(root + path.sep)) throw new Error("outside root");
    const id = /^\/([a-z0-9]{1,8})\/source\.mp4$/.exec(url)?.[1];
    if (id && !existsSync(file)) file = films().find((f) => f.id === id)?.file ?? file;
    const info = statSync(file);
    if (!info.isFile()) throw new Error("not a file");
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "");
    let start = 0;
    let end = info.size - 1;
    if (range) {
      if (range[1]) start = Number(range[1]);
      if (range[2]) end = range[1] ? Math.min(end, Number(range[2])) : end;
      if (!range[1] && range[2]) start = Math.max(0, info.size - Number(range[2]));
    }
    res.writeHead(range ? 206 : 200, {
      "Content-Type": types[path.extname(file)] ?? "application/octet-stream",
      "Content-Length": end - start + 1,
      "Accept-Ranges": "bytes",
      ...(range && { "Content-Range": `bytes ${start}-${end}/${info.size}` }),
    });
    createReadStream(file, { start, end }).pipe(res);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`));
