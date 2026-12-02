/**
 * Ofusca el código PROPIO de la app tras `next build` (no el de React/Next).
 * Ajustes conservadores para no romper la hidratación ni el rendimiento.
 * Se puede desactivar con SKIP_OBFUSCATION=1.
 */
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import JavaScriptObfuscator from "javascript-obfuscator";

if (process.env.SKIP_OBFUSCATION === "1") {
  console.log("Ofuscación omitida (SKIP_OBFUSCATION=1)");
  process.exit(0);
}

const root = path.resolve(".next/static/chunks");
const MAX_BYTES = 400_000; // los chunks grandes son librerías de terceros
const FRAMEWORK = /(framework|main|webpack|polyfill|turbopack|react|next)/i;
// Solo se ofuscan chunks que contienen código propio (marcadores de la app)
const APP_MARKERS = ["pubrubio", "Pub Rubio", "PUB RUBIO", "nhost"];

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.name.endsWith(".js")) out.push(full);
  }
  return out;
}

const files = await walk(root);
let done = 0;
for (const file of files) {
  if (FRAMEWORK.test(path.basename(file))) continue;
  const { size } = await stat(file);
  if (size > MAX_BYTES) continue;
  const code = await readFile(file, "utf8");
  if (!APP_MARKERS.some((m) => code.includes(m))) continue;
  const result = JavaScriptObfuscator.obfuscate(code, {
    compact: true,
    target: "browser",
    identifierNamesGenerator: "hexadecimal",
    renameGlobals: false,
    stringArray: true,
    stringArrayThreshold: 0.6,
    stringArrayEncoding: ["base64"],
    stringArrayRotate: true,
    stringArrayShuffle: true,
    splitStrings: false,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    selfDefending: false,
    debugProtection: false,
    transformObjectKeys: false,
    unicodeEscapeSequence: false,
    sourceMap: false,
  });
  await writeFile(file, result.getObfuscatedCode());
  done++;
}
console.log(`✓ Ofuscados ${done} archivos de código propio`);
