// Installs the real tarball into a Vite and React 19 app, so the package contract is tested as users get it.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../", import.meta.url));
const consumer = join(root, "test/consumer");
// Covers the shared Naos 2.0 runtime, like the Switch limit in sizes.mjs.
const singleElementLimit = 6_500;

function run(command, args, cwd, env = {}) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const packed = mkdtempSync(join(tmpdir(), "htmlplus-pack-"));
run("npm", ["pack", "--silent", "--pack-destination", packed], root);
const tarball = join(
  packed,
  readdirSync(packed).find((name) => name.endsWith(".tgz")),
);

run("npm", ["ci", "--silent", "--no-audit", "--no-fund"], consumer);
run("npm", ["install", "--silent", "--no-save", "--no-package-lock", "--no-audit", "--no-fund", tarball], consumer);
rmSync(packed, { recursive: true });

run("npx", ["tsc", "--noEmit"], consumer);

// Every entry must be importable where no DOM exists, such as during server rendering.
const entries = readdirSync(join(root, "src/elements")).map((name) => `@plus/html/${name.replace(/\.ts$/, "")}`);
const imports = ["@plus/html", ...entries, "@plus/html/react"].map((name) => `await import(${JSON.stringify(name)});`);
run(process.execPath, ["--input-type=module", "-e", imports.join("\n")], consumer);

run("npx", ["vite", "build"], consumer);
run("npx", ["vite", "build", "--ssr", "src/prerender.tsx", "--outDir", "dist-ssr"], consumer);
run(process.execPath, ["dist-ssr/prerender.js"], consumer);

// One small element must not pull in the others or shared UI SDK behaviors.
run("npx", ["vite", "build", "--outDir", "dist-switch", "--sourcemap", "hidden"], consumer, {
  CONSUMER_ENTRY: "switch.html",
});
const assets = join(consumer, "dist-switch/assets");
const scripts = readdirSync(assets).filter((name) => name.endsWith(".js"));
const source = scripts.map((name) => readFileSync(join(assets, name)));
const size = source.reduce((total, content) => total + gzipSync(content).length, 0);
const includesSdk = scripts.some((name) =>
  JSON.parse(readFileSync(join(assets, `${name}.map`), "utf8")).sources.some((path) => path.includes("/@ui-sdk/")),
);
if (includesSdk) throw new Error("The standalone switch includes UI SDK modules.");
if (size > singleElementLimit) {
  console.error(`@plus/html/switch alone is ${size} bytes gzipped. Limit: ${singleElementLimit}.`);
  process.exit(1);
}
writeFileSync(join(consumer, "dist-switch/size.txt"), String(size));
console.log(`Consumer app works; @plus/html/switch adds ${size.toLocaleString("en-US")} bytes gzipped in Vite.`);
