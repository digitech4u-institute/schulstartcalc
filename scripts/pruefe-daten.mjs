// Datentest: prüft, dass Stichtage und Änderungsdaten an allen Stellen
// zusammenpassen, an denen sie im Projekt stehen.
//
// Aufruf: npm run pruefen:daten   (braucht Node 23.6+ wegen .ts-Import)
//
// Anlass: Im Dezember 2026 wurde der Hamburg-Stichtag auf der Hamburg-Seite
// korrigiert, der Ratgeber nannte Hamburg aber weiter beim 30. Juni.

import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { germanStates } from "../src/data/states.ts";
import { enrollmentRules } from "../src/data/enrollmentRules.ts";
import { stateFactSheets } from "../src/data/stateFactSheet.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lies = (datei) => readFileSync(path.join(root, datei), "utf8");

// Bekannte, fachlich noch nicht geklärte Abweichungen zwischen
// enrollmentRules.ts und stateFactSheet.ts. Jeder Eintrag braucht einen Grund.
// Wer eine Abweichung klärt, löscht den Eintrag hier.
const BEKANNTE_ABWEICHUNGEN = {
  hessen:
    "enrollmentRules.ts: 30. Juni (Vollendung des 6. Lebensjahres), stateFactSheet.ts und Startseiten-Rechner: 1. Juli (Geburtsdatum). Fachlich klären und vereinheitlichen.",
};

const fehler = [];
const hinweise = [];

// 1. Jedes Bundesland hat Regel und Datenblatt, Stichtage stimmen überein.
for (const { slug, name } of germanStates) {
  const regel = enrollmentRules[slug];
  const blatt = stateFactSheets[slug];
  if (!regel) { fehler.push(`${name}: fehlt in enrollmentRules.ts`); continue; }
  if (!blatt) { fehler.push(`${name}: fehlt in stateFactSheet.ts`); continue; }

  const gleich =
    regel.cutoff === blatt.rules.cutoff &&
    regel.cutoffLabel === blatt.rules.cutoffLabel;
  if (!gleich) {
    const text = `${name}: Stichtag in enrollmentRules.ts (${regel.cutoff} / ${regel.cutoffLabel}) ≠ stateFactSheet.ts (${blatt.rules.cutoff} / ${blatt.rules.cutoffLabel})`;
    if (BEKANNTE_ABWEICHUNGEN[slug]) hinweise.push(`${text}\n    bekannt: ${BEKANNTE_ABWEICHUNGEN[slug]}`);
    else fehler.push(text);
  } else if (BEKANNTE_ABWEICHUNGEN[slug]) {
    fehler.push(`${name}: steht in BEKANNTE_ABWEICHUNGEN, stimmt aber inzwischen überein. Eintrag in scripts/pruefe-daten.mjs löschen.`);
  }
}

// 2. Ausnahmen im Startseiten-Rechner müssen zum Datenblatt passen.
const home = lies("src/components/HomeEnrollmentCalculator.astro");
const overrideBlock = home.match(/const cutoffOverrides[^=]*=\s*\{([\s\S]*?)\n\};/);
if (!overrideBlock) {
  fehler.push("HomeEnrollmentCalculator.astro: Block cutoffOverrides nicht gefunden (Prüfskript anpassen)");
} else {
  const eintrag = /([a-z-]+|"[a-z-]+"):\s*\{\s*cutoff:\s*"([^"]+)",\s*cutoffLabel:\s*"([^"]+)"/g;
  for (const [, rohSlug, cutoff, label] of overrideBlock[1].matchAll(eintrag)) {
    const slug = rohSlug.replaceAll('"', "");
    const blatt = stateFactSheets[slug];
    if (!blatt) { fehler.push(`HomeEnrollmentCalculator.astro: unbekanntes Bundesland ${slug}`); continue; }
    if (cutoff !== blatt.rules.cutoff || label !== blatt.rules.cutoffLabel) {
      fehler.push(`${blatt.name ?? slug}: Startseiten-Rechner (${cutoff} / ${label}) ≠ stateFactSheet.ts (${blatt.rules.cutoff} / ${blatt.rules.cutoffLabel})`);
    }
  }
}

// 3. Beispielliste der Stichtage im Ratgeber.
const ratgeber = lies("src/pages/einschulung.astro");
const namen = [...germanStates].sort((a, b) => b.name.length - a.name.length);
let geprueft = 0;
for (const [, datum, rest] of ratgeber.matchAll(/<li><strong>(\d{1,2}\. [A-Za-zä]+):<\/strong>([^<]*)<\/li>/g)) {
  let text = rest;
  for (const { slug, name } of namen) {
    if (!text.includes(name)) continue;
    text = text.replaceAll(name, ""); // „Sachsen-Anhalt“ nicht zusätzlich als „Sachsen“ zählen
    geprueft++;
    const soll = stateFactSheets[slug].rules.cutoffLabel;
    if (soll !== datum) fehler.push(`Ratgeber einschulung.astro: ${name} steht beim ${datum}, laut stateFactSheet.ts gilt ${soll}`);
  }
}
if (geprueft === 0) fehler.push("Ratgeber einschulung.astro: Stichtag-Beispielliste nicht gefunden (Prüfskript anpassen)");

// 4. dateModified jeder Seite = lastmod in der Sitemap.
const sitemap = lies("public/sitemap.xml");
const lastmod = Object.fromEntries(
  [...sitemap.matchAll(/<loc>https:\/\/www\.einschulungsrechner\.de\/([^<]*)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)]
    .map(([, pfad, datum]) => [pfad.replace(/\/$/, ""), datum]),
);
for (const datei of readdirSync(path.join(root, "src/pages")).filter((d) => d.endsWith(".astro"))) {
  const m = lies(`src/pages/${datei}`).match(/const dateModified = "([^"]+)"/);
  if (!m) continue;
  const pfad = datei === "index.astro" ? "" : datei.replace(/\.astro$/, "");
  if (!(pfad in lastmod)) fehler.push(`Sitemap: kein Eintrag für /${pfad}`);
  else if (lastmod[pfad] !== m[1]) fehler.push(`Sitemap: /${pfad} hat lastmod ${lastmod[pfad]}, die Seite dateModified ${m[1]}`);
}

for (const h of hinweise) console.log(`Hinweis: ${h}`);
if (fehler.length) {
  console.error(`\nDatentest: ${fehler.length} Fehler\n`);
  for (const f of fehler) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`Datentest bestanden (${germanStates.length} Bundesländer, ${geprueft} Ratgeber-Beispiele, ${Object.keys(lastmod).length} Sitemap-Einträge).`);
