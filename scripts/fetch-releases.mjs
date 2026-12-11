// Holt die letzten Releases von GitHub und legt sie als JSON ab.
// Laeuft beim Build und im Cron; ohne Netz bleibt die vorhandene Datei stehen.
import { writeFile } from "node:fs/promises";

const REPO = "filesender/filesender";
const OUT = new URL("../src/data/releases.json", import.meta.url);

const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=10`, {
  headers: {
    accept: "application/vnd.github+json",
    "user-agent": "filesender-website-build",
    ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  },
});

if (!res.ok) {
  console.warn(`GitHub antwortete ${res.status}, bestehende releases.json bleibt stehen`);
  process.exit(0);
}

const releases = await res.json();
const slim = releases
  .filter((r) => !r.draft)
  .map((r) => ({
  name: r.name || r.tag_name,
  tag: String(r.tag_name).replace(/^filesender-/, ""),
  url: r.html_url,
  published: r.published_at,
  prerelease: r.prerelease,
  summary: (r.body || "").replace(/\r/g, "").split("\n").filter((l) => l.trim() && !l.startsWith("#")).slice(0, 2).join(" ").slice(0, 320),
}))
  .filter((r) => /^\d+\.\d+/.test(r.tag));

await writeFile(OUT, JSON.stringify(slim, null, 2) + "\n");
console.log(`${slim.length} Releases geschrieben`);
