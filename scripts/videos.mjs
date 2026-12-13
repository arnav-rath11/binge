// Finds each film's source file: the name in MOVIES.md, or simply videos/<id>.mp4 (.mov, .webm, .mkv).
import { existsSync, readFileSync } from "node:fs";

export function films() {
  return readFileSync("data/video-files.tsv", "utf8").trim().split("\n").map((row) => {
    const [id, named = ""] = row.split("\t");
    const file = [named, ...["mp4", "mov", "webm", "mkv"].map((e) => `videos/${id}.${e}`)].find((f) => f && existsSync(f));
    return { id, named, file };
  });
}
