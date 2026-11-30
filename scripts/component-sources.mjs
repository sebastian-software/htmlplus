import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
const srcDir = join(root, "src");
const { name, version, naos } = JSON.parse(await readFile(join(root, "package.json"), "utf8"));

export async function componentSources() {
  const sources = [];
  for (const filename of (await readdir(srcDir)).filter((file) => file.endsWith(".wc.tsx")).sort()) {
    const basename = filename.slice(0, -".wc.tsx".length);
    const file = join(srcDir, filename);
    const source = await readFile(file, "utf8");
    const digest = createHash("sha256")
      .update(JSON.stringify([name, version, naos.tagPrefix, source]))
      .digest("hex");
    const header = `// Generated from src/${filename} by npm run compile:components (sha256: ${digest}).`;
    sources.push({ basename, file, source, header, output: join(srcDir, `${basename}.generated.js`) });
  }
  return sources;
}

export async function checkComponentSources() {
  for (const { output, header, basename } of await componentSources()) {
    if (!(await readFile(output, "utf8")).startsWith(`${header}\n`))
      throw new Error(`${basename} source changed. Regenerate it with npm run compile:components.`);
  }
}
