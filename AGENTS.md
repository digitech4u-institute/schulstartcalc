# Arbeitsregeln für KI-Agenten (Codex, ChatGPT, Claude)

Diese Regeln gelten für jede Änderung an einschulungsrechner.de.

## Ablauf einer Änderung

1. **Aktuellen Stand holen.** Lokal vor jeder Arbeit `git switch main && git pull`.
   Der Stand auf GitHub (`main`) ist der einzige gültige Stand.
2. **Nie direkt auf `main` committen.** Immer einen Branch anlegen
   (`fix/…`, `inhalt/…`, `chore/…`) und einen Pull Request öffnen.
3. **Prüfen.** `npm run pruefen` (Datentest + Testbau) muss grün sein.
   Auf GitHub läuft dieselbe Prüfung automatisch im Pull Request.
4. **Vorschau.** Vercel baut für jeden Pull Request eine Vorschau.
5. **Übernehmen.** Erst der Merge in `main` geht live. Ein Branch allein
   wird **nicht** veröffentlicht, auch wenn Vercel dafür „Deployment
   completed“ meldet (das ist nur die Vorschau).
6. **Live-Prüfung.** Nach dem Production-Deployment prüft die Action
   „Live-Prüfung“, ob der Stand auf www.einschulungsrechner.de angekommen ist.
   Schlägt sie fehl, entsteht ein Issue.

## Inhaltliche Regeln

- **Stichtage stehen an mehreren Stellen.** Wer einen Stichtag ändert, ändert alle:
  - `src/data/enrollmentRules.ts`
  - `src/data/stateFactSheet.ts` (`rules.cutoff`, `rules.cutoffLabel`)
  - `src/components/HomeEnrollmentCalculator.astro` (`cutoffOverrides`, falls vorhanden)
  - `src/components/StateEnrollmentCalculator.astro` (Logik und Texte des Landes)
  - die Landesseite `src/pages/einschulung-<land>.astro` (Texte, FAQ)
  - Beispielliste im Ratgeber `src/pages/einschulung.astro`
  Der Datentest prüft die meisten dieser Stellen.
- **Änderungsdatum pflegen.** Wird eine Seite inhaltlich geändert:
  `dateModified` in der Seite **und** `<lastmod>` in `public/sitemap.xml`
  auf dasselbe Datum setzen. Der Datentest prüft das.
- **Quellen.** Neue Termine und Regeln nur mit offizieller Quelle
  (Kultus-/Schulbehörde des Landes) eintragen und die Quelle im Datensatz vermerken.
