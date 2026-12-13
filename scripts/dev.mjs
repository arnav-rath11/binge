// Starts the local media server and the app together.
import { spawn } from "node:child_process";

const start = (args) => spawn(process.execPath, args, { stdio: "inherit" });
await new Promise((done, fail) => start(["scripts/build-catalogue.mjs"]).on("exit", (c) => (c ? fail(new Error("catalogue failed")) : done())));
const media = start(["scripts/serve-media.mjs"]);
const app = start(["node_modules/next/dist/bin/next", "dev"]);
app.on("exit", (code) => {
  media.kill();
  process.exit(code ?? 0);
});
