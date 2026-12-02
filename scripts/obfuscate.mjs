/**
 * Ofusca el código PROPIO de la app tras `next build` (no el de React/Next).
 * Ajustes conservadores para no romper la hidratación ni el rendimiento.
 * Se puede desactivar con SKIP_OBFUSCATION=1.
 */
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import JavaScriptObfuscator from "javascript-obfuscator";

if (process.env.SKIP_OBFUSCATION === "1") {
  console.log("Ofuscación omitida (SKIP_OBFUSCATION=1)");
  process.exit(0);
}

// Carpetas con el JavaScript que se envía al navegador. En local Next lo deja en
// .next/static; en Vercel el adaptador puede copiarlo además a .next/output o .vercel/output.
const ROOTS = [".next/static", ".next/output", ".vercel/output/static"]
  .map((p) => path.resolve(p))
  .filter((p) => existsSync(p));
// Nunca se toca código de servidor ni cachés
const EXCLUDED = new Set(["server", "functions", "cache", "node_modules"]);
const CANDIDATES = ROOTS;
if (CANDIDATES.length === 0) {
  const show = async (d) => (existsSync(d) ? (await readdir(d)).join(", ") : "(no existe)");
  console.error("✗ No se encontraron los archivos compilados para ofuscar");
  console.error(`  .next: ${await show(".next")}`);
  process.exit(1);
}
const MAX_BYTES = 400_000; // los chunks grandes son librerías de terceros
const FRAMEWORK = /(framework|main|webpack|polyfill|turbopack|react|next)/i;
// Solo se ofuscan chunks que contienen código propio (marcadores de la app)
const APP_MARKERS = ["pubrubio", "Pub Rubio", "PUB RUBIO", "nhost"];

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!EXCLUDED.has(entry.name)) out.push(...(await walk(full)));
    }
    else if (entry.name.endsWith(".js")) out.push(full);
  }
  return out;
}

const files = (await Promise.all(CANDIDATES.map(walk))).flat();
console.log(`Carpetas: ${CANDIDATES.map((c) => path.relative(".", c)).join(", ")}`);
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
if (done === 0) {
  console.error("✗ No se ha ofuscado ningún archivo: revisa la ruta de compilación");
  process.exit(1);
}
console.log(`✓ Ofuscados ${done} archivos de código propio`);
