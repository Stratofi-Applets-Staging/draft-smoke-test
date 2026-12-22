// Stands in for a builder-made app's `vite build` with Nitro's node-server
// preset: it writes `.output/server/index.mjs` and copies the one dependency the
// server imports beside it, as Nitro bundles an app's dependencies into
// `.output/server/node_modules`. It also records the preset it was given, so
// the image test can check that the build sets it. It leaves its output
// writable by anyone, as a careless build might, so the image test shows that
// the image takes that away.
import { chmodSync, cpSync, mkdirSync, writeFileSync } from "node:fs";

mkdirSync(".output/server/node_modules", { recursive: true });
cpSync("node_modules/ms", ".output/server/node_modules/ms", { recursive: true });
writeFileSync(
  ".output/server/index.mjs",
  `import { createServer } from "node:http";
import ms from "ms";

const preset = ${JSON.stringify(process.env.NITRO_PRESET ?? null)};
createServer((request, response) => {
  if (request.url === "/fail") {
    response.writeHead(500);
    response.end();
    return;
  }
  response.writeHead(200, { "content-type": "application/json" });
  response.end(JSON.stringify({ preset, uid: process.getuid(), hour: ms("1h") }));
}).listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "0.0.0.0");
`,
);
chmodSync(".output", 0o777);
chmodSync(".output/server", 0o777);
chmodSync(".output/server/index.mjs", 0o666);
