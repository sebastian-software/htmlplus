// Compiles with the installed Naos packages. Set NAOS_ROOT to use a built Naos checkout instead.
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, parse, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { build, transform } from "esbuild";

import { root, componentSources } from "./component-sources.mjs";

const requested = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const all = await componentSources();
if (requested.some((name) => !all.some(({ basename }) => name === basename)))
  throw new Error("Unknown component source.");
const components = requested.length ? all.filter(({ basename }) => requested.includes(basename)) : all;

const checkout = process.env.NAOS_ROOT && resolve(root, process.env.NAOS_ROOT);
const naosDist = (name) =>
  checkout ? join(checkout, "packages", name, "dist") : join(root, "node_modules/@naos-ui", name, "dist");
const configDir = await mkdtemp(join(tmpdir(), "htmlplus-types-"));
try {
  const config = join(configDir, "tsconfig.json");
  await writeFile(
    config,
    JSON.stringify({
      extends: join(root, "tsconfig.json"),
      files: components.map(({ file }) => file),
      include: [],
      compilerOptions: {
        jsx: "react-jsx",
        jsxImportSource: "@naos-ui/core",
        rootDir: parse(root).root,
        paths: {
          "@naos-ui/core": [join(naosDist("core"), "index.d.mts")],
          "@naos-ui/core/jsx-runtime": [join(naosDist("core"), "jsx-runtime.d.mts")],
        },
      },
    }),
  );
  const check = spawnSync(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "--noEmit", "-p", config], {
    stdio: "inherit",
  });
  if (check.error) throw check.error;
  if (check.status !== 0) throw new Error("Component authoring failed its type check.");
} finally {
  await rm(configDir, { recursive: true, force: true });
}
const { transformComponent } = await import(pathToFileURL(join(naosDist("compiler"), "index.mjs")));
const checkOnly = process.argv.includes("--check");
async function emit(output, contents) {
  if (checkOnly) {
    if ((await readFile(output, "utf8")) !== contents)
      throw new Error(`Regenerate ${output} with npm run compile:components.`);
  } else {
    await writeFile(output, contents);
  }
}

// Every component and its handwritten subclass must use the same runtime instance.
const runtime = await build({
  entryPoints: [join(naosDist("runtime"), "internal.mjs")],
  bundle: true,
  write: false,
  format: "esm",
  target: "es2022",
  platform: "browser",
});
const { code: runtimeCode } = await transform(runtime.outputFiles[0].text, {
  format: "esm",
  target: "es2022",
  legalComments: "none",
});
await emit(
  join(root, "src/naos-runtime.generated.js"),
  `// Generated from @naos-ui/runtime (Apache-2.0).\n${runtimeCode}`,
);

for (const { file, source, output, header } of components) {
  const compiled = transformComponent({ filename: file, source, mode: "production", sourcemap: false });
  const result = await build({
    stdin: { contents: compiled.code, loader: "ts" },
    format: "esm",
    target: "es2022",
    bundle: true,
    write: false,
    plugins: [
      {
        name: "component-imports",
        setup(builder) {
          builder.onResolve({ filter: /.*/ }, ({ path }) => ({
            path: path === "@naos-ui/runtime/internal" ? "./naos-runtime.generated.js" : path,
            external: true,
          }));
        },
      },
    ],
  });
  const { code } = await transform(result.outputFiles[0].text, { format: "esm", target: "es2022" });
  await emit(output, `${header}\n${code}`);
}
