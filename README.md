# einschulungsrechner.de

Rechner und Ratgeber für Eltern in Deutschland: Wann wird mein Kind
eingeschult? Seiten für alle 16 Bundesländer, Checkliste, Ratgeber.

Betrieben vom DigiTech4U Institute. Gebaut mit [Astro](https://astro.build),
ausgeliefert über Vercel (Production = Branch `main`).

## Befehle

| Befehl                 | Wirkung                                             |
| ---------------------- | --------------------------------------------------- |
| `npm install`          | Abhängigkeiten installieren                         |
| `npm run dev`          | lokale Vorschau auf `localhost:4321`                |
| `npm run pruefen`      | Datentest + Testbau (vor jedem Pull Request)        |
| `npm run pruefen:live` | prüft, ob der Repo-Stand auf der Live-Seite ist     |

Die Prüfskripte brauchen Node 23.6 oder neuer.

## Aufbau

- `src/pages/` – Startseite, Ratgeber, Checkliste, 16 Landesseiten
- `src/components/HomeEnrollmentCalculator.astro` – Rechner der Startseite
- `src/components/StateEnrollmentCalculator.astro` – Rechner der Landesseiten
- `src/data/` – Regeln (`enrollmentRules.ts`), Datenblätter je Land und
  Schuljahr (`stateFactSheet.ts`), Länderliste (`states.ts`)
- `scripts/` – Datentest und Live-Prüfung
- `.github/workflows/` – automatische Prüfung (Pull Requests) und Live-Prüfung (nach Deployment)

## Änderungen veröffentlichen

Siehe [AGENTS.md](AGENTS.md): Branch → Pull Request → grüne Prüfung →
Merge in `main` → Vercel veröffentlicht → Live-Prüfung.
