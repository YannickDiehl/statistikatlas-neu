# Statistikatlas (neu) – Lernpfad

Interaktiver Lernbegleiter für Statistik Ib (Politikwissenschaft): elf Lernpfade (Kapitel 1–11) zum Sitzungsplan, jeweils mit Kern-Aufgaben, Übungsaufgaben, „Verstehen“ und „Mitnehmen“, einem Lernjournal mit R im Browser (webR, mariposa) und der freien Karte aller Statistikbegriffe.

**[Lernpfad öffnen](https://yannickdiehl.github.io/statistikatlas-neu/)**

Die frühere Fassung (Atlas mit einer Aufgabe je Sitzung) ist ein eigenes Projekt: `../Statistikatlas-alt` (Seite [statistikatlas](https://yannickdiehl.github.io/statistikatlas/)).

## Daten

- Die ALLBUS-Datei (ZA8831) ist nicht enthalten; es gibt sie bei GESIS. Wer sie im Lernpfad lädt, behält sie im eigenen Browser, hochgeladen wird nichts.
- Ins Repo und in den Build kommen keine Mikrodaten, nur Aggregate.

## Lokal starten

Voraussetzungen: Node 22 und pnpm; für die R-Prüfungen mariposa 0.7.4 und ggplot2.

```bash
pnpm install
pnpm build                         # Atlas und freie Karte nach dist/
node scripts/build-lernpfad.mjs    # Lernpfade nach dist/lernpfad/
```

## Aufbau

| Ordner | Inhalt |
|---|---|
| `lernpfad/engine/` | Lernpfad-Seite und Lernjournal: Aufgaben, Code-Editor, Konsole, webR, Grafik-Tabellen (`grafik.R`) |
| `lernpfad/kapitel/kNN/` | ein Kapitel: `kapitel.js` (Aufgaben, Schritte, Übungen), `inhalt.tsx` (Verstehen), `mitnehmen.tsx`, Teile zum Anfassen |
| `lernpfad/react/` | gemeinsame Bausteine, u. a. das Gerüst der Teile zum Anfassen (`anfassen/`) |
| `lernpfad/begriffe.json` | Fachbegriffe-Verzeichnis |
| `src/chapter/sNN/` | Inhalte je Sitzung (Fragen, Vorlagen, Zahlen) und die Kapitel-Ansicht des Atlas |
| `src/explain/`, `src/domain/`, `src/components/` | freie Karte, Begriffsnetz, Oberfläche des Atlas |
| `scripts/` | Build und Prüfungen (siehe unten) |
| `docs/` | Arbeitsregeln, Spezifikationen, Pläne; Übersicht in [docs/README.md](docs/README.md) |

## Prüfungen

Alle Pflichtprüfungen und ihre Aufrufe stehen in [docs/entwicklung/arbeitsregeln/regeln.md](docs/entwicklung/arbeitsregeln/regeln.md), wiederkehrende Fehler in [fallstricke.md](docs/entwicklung/arbeitsregeln/fallstricke.md). Die wichtigsten Skripte:

| Skript | prüft |
|---|---|
| `begriffe-pruefen.mjs`, `codebeispiele-pruefen.mjs` | Fachbegriffe; jedes Codebeispiel läuft mit dem ALLBUS |
| `lernpfad-pruefen.mjs`, `lernpfad-endpruefung.mjs` | Seiten im Browser; keine Antwort steht offen in Verstehen/Mitnehmen |
| `lernpfad-barrierefrei.mjs` | WCAG 2.2 AA (axe-core) in allen Kapiteln und Zuständen |
| `lernpfad-webkit.mjs` | Safari/WebKit mit iPad-Profilen, mit `--r` auch R |
| `lernpfad-ueberlappung.mjs` | Überschneidungen zwischen Texten |

## Barrierefreiheit

Lernpfade und Lernjournal sind für Screenreader, Tastatur und das iPad ausgelegt (WCAG 2.2 AA): Ansagen der R-Ausgaben, Grafiken auch als Tabelle, Teile zum Anfassen ohne Sehen lösbar. Stand und offene Punkte: [docs/entwicklung/barrierefreiheit/](docs/entwicklung/barrierefreiheit/). Die freie Karte ist dafür noch nicht angepasst.
