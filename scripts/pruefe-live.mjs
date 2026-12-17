// Live-Prüfung: Ist der Stand aus dem Repo wirklich auf der Domain angekommen?
//
// Aufruf: node scripts/pruefe-live.mjs [Basis-URL]
// Standard: https://www.einschulungsrechner.de
//
// Prüft:
// 1. Die ausgelieferte sitemap.xml ist identisch mit public/sitemap.xml
//    (damit ist sicher, dass der aktuelle Stand live ist und nicht ein alter).
// 2. Jede Seite aus der Sitemap antwortet mit 200.
// 3. Jede Bundesland-Seite nennt den Stichtag aus stateFactSheet.ts.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { stateFactSheets } from "../src/data/stateFactSheet.ts";

const basis = (process.argv[2] ?? "https://www.einschulungsrechner.de").replace(/\/$/, "");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sitemapRepo = readFileSync(path.join(root, "public/sitemap.xml"), "utf8");

const VERSUCHE = Number(process.env.LIVE_VERSUCHE ?? 1);
const PAUSE_MS = Number(process.env.LIVE_PAUSE_MS ?? 20000);
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

async function hole(url) {
  // Zeitstempel umgeht Zwischenspeicher, damit wirklich der neue Stand kommt.
  const antwort = await fetch(`${url}${url.includes("?") ? "&" : "?"}pruefung=${Date.now()}`, {
    headers: { "user-agent": "einschulungsrechner-live-pruefung" },
  });
  return { status: antwort.status, text: await antwort.text() };
}

async function pruefe() {
  const fehler = [];

  const live = await hole(`${basis}/sitemap.xml`);
  if (live.status !== 200) fehler.push(`sitemap.xml: Status ${live.status}`);
  else if (live.text.trim() !== sitemapRepo.trim()) {
    fehler.push("sitemap.xml live ≠ public/sitemap.xml im Repo: der neue Stand ist (noch) nicht live");
  }

  const pfade = [...sitemapRepo.matchAll(/<loc>https:\/\/www\.einschulungsrechner\.de(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  for (const pfad of pfade) {
    const seite = await hole(`${basis}${pfad}`);
    if (seite.status !== 200) { fehler.push(`${pfad}: Status ${seite.status}`); continue; }
    const slug = pfad.match(/^\/einschulung-([a-z-]+)\/$/)?.[1];
    const blatt = slug && stateFactSheets[slug];
    if (blatt && !seite.text.includes(blatt.rules.cutoffLabel)) {
      fehler.push(`${pfad}: Stichtag „${blatt.rules.cutoffLabel}“ nicht auf der Seite gefunden`);
    }
  }
  return { fehler, anzahl: pfade.length };
}

let ergebnis;
for (let versuch = 1; versuch <= VERSUCHE; versuch++) {
  ergebnis = await pruefe();
  if (ergebnis.fehler.length === 0) break;
  if (versuch < VERSUCHE) {
    console.log(`Versuch ${versuch}/${VERSUCHE}: ${ergebnis.fehler.length} Fehler, neuer Versuch in ${PAUSE_MS / 1000} s`);
    await warte(PAUSE_MS);
  }
}

if (ergebnis.fehler.length) {
  console.error(`\nLive-Prüfung ${basis}: ${ergebnis.fehler.length} Fehler\n`);
  for (const f of ergebnis.fehler) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`Live-Prüfung ${basis} bestanden (${ergebnis.anzahl} Seiten, Sitemap identisch mit Repo).`);
