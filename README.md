# FileSender website

Statische Website für filesender.org. Astro, kein CMS, kein Datenbankserver.

Vorschau: https://sebastianhochreiter.github.io/filesender-website/

Die Vorschau trägt `noindex`, damit sie nicht in Suchmaschinen landet. Für den
echten Betrieb an der Domain fällt der Schalter in `scripts/prefix-paths.mjs`
weg, weil die Seite dann an der Wurzel steht.

## Aufbau

```
src/
  layouts/Base.astro      Kopfteil, Navigation, Fußteil, Metadaten
  pages/                  eine Datei pro URL, /de/... für Deutsch
  data/releases.json      wird beim Build aus GitHub gefüllt
  styles/site.css         das ganze Design, eine Datei
public/
  assets/                 Logo, Illustrationen, Screenshots, Schriften
  llms.txt, llms-full.txt, robots.txt
  .well-known/security.txt
scripts/
  fetch-releases.mjs      liest die Releases über die GitHub-API
.github/workflows/
  deploy.yml              Build bei Push, Pull Request, täglich um 05:17
```

## Befehle

```
npm install
npm run dev       # lokale Vorschau auf http://localhost:4321
npm run build     # Releases holen, dann bauen
npm run build:offline   # bauen ohne Netz
npm run releases  # nur die releases.json aktualisieren
```

Ergebnis liegt in `dist/`. Das ist reines HTML, CSS und ein paar Dateien, kein Server nötig.

## Eine Seite ändern

Text in der passenden `src/pages/.../index.astro` ändern, `npm run dev`, ansehen, committen. Kein Adminbereich, keine Datenbank.

## Eine Seite hinzufügen

1. Datei `src/pages/<name>/index.astro` anlegen.
2. Sie beginnt mit `<Base title="..." description="..." path="/<name>/">` und endet mit `</Base>`.
3. Wenn es die Seite auch auf Deutsch gibt, `translation="/de/<name>/"` setzen und die deutsche Datei mit `translation="/<name>/"` anlegen. Daraus entstehen die hreflang-Verweise.
4. Eintrag in der Navigation in `src/layouts/Base.astro`, wenn sie erscheinen soll.

## News und Releases

`scripts/fetch-releases.mjs` holt die letzten zehn Releases über die GitHub-API, ohne Token. Ergebnis ist `src/data/releases.json`. Die News-Seite und `feed.xml` lesen daraus. Der Workflow baut die Seite täglich neu, deshalb erscheint ein neues Release spätestens am nächsten Morgen, ohne dass jemand etwas ändert.

Fällt die API aus, bleibt die vorhandene `releases.json` stehen und der Build läuft weiter.

## Sprachen

Englisch ist die Standardsprache, Deutsch liegt unter `/de/`. Beide Varianten tragen eigene Canonicals und hreflang-Verweise. Die Sitemap wird von `@astrojs/sitemap` erzeugt.

## Deployment

Der Workflow baut bei jedem Push auf `main` und veröffentlicht über GitHub Pages. Für einen anderen Zielrechner reicht ein `rsync` des Ordners `dist/` auf den Webserver; die Dateien sind vollständig statisch.

Beim Umzug von WordPress: die alten URLs mit 301 auf die neuen Ziele zeigen lassen, damit bestehende Links und Rankings erhalten bleiben.
