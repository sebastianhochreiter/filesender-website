// Schreibt absolute Pfade in einem Build so um, dass er unter einem Unterpfad
// laeuft (GitHub Project Pages, Vorschau unter /astro/). Setzt zusaetzlich
// noindex, damit eine Vorschau nicht in Suchmaschinen landet.
//
// Aufruf: node scripts/prefix-paths.mjs <dist-verzeichnis> <praefix> [--index]
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { join } from "node:path";

const [dir, prefixArg, flag] = process.argv.slice(2);
if (!dir || !prefixArg) {
  console.error("Aufruf: node scripts/prefix-paths.mjs <dist> </praefix/>");
  process.exit(1);
}
const prefix = prefixArg.endsWith("/") ? prefixArg : prefixArg + "/";
const noindex = flag !== "--index";

async function walk(d) {
  const out = [];
  for (const entry of await readdir(d, { withFileTypes: true })) {
    const p = join(d, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

let changed = 0;
for (const file of await walk(dir)) {
  if (file.endsWith(".html")) {
    let s = await readFile(file, "utf8");
    // href="/x" und src="/x" auf den Unterpfad umschreiben, "//host" bleibt
    s = s.replace(/(href|src)="\/(?!\/)/g, `$1="${prefix}`);
    if (noindex && !s.includes('name="robots"')) {
      s = s.replace(
        "<head>",
        `<head><meta name="robots" content="noindex, nofollow">`,
      );
    }
    await writeFile(file, s);
    changed++;
  } else if (file.endsWith(".css")) {
    const s = await readFile(file, "utf8");
    const next = s.replace(/url\(\/assets\//g, `url(${prefix}assets/`);
    if (next !== s) {
      await writeFile(file, next);
      changed++;
    }
  }
}

if (noindex) {
  const robots = join(dir, "robots.txt");
  await writeFile(
    robots,
    "# Vorschau, nicht indexieren\nUser-agent: *\nDisallow: /\n",
  );
  console.log("robots.txt auf Disallow gesetzt");
}

console.log(`${changed} Dateien auf ${prefix} umgeschrieben`);
