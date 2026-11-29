# Verfahren zuerst – Phase 1: Kapitel 5 als Muster – Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kapitel 5 (Kreuztabellen) so umbauen, dass das Verfahren Kreuztabelle von Aufgabe 1 an im Mittelpunkt steht und R nur als Werkzeug vorkommt.

**Architecture:** Inhalte werden umgeordnet und neu gerahmt (Ansatz A): `lernpfad/kapitel/k05/*` (Aufgaben, Verstehen, Ziele, Mitnehmen) und `src/chapter/s05/*` (Fragen, Vorlagen, Hinweise, Atlas-Seite) ändern sich gemeinsam; Engine, Build und Verzeichnis bleiben.

**Tech Stack:** Vanilla-JS-Engine, React-Verstehen, TypeScript-Inhalte, Node-Tests, Prüfskripte `begriffe-pruefen.mjs`, `lernpfad-ueberlappung.mjs`, `lernpfad-pruefen.mjs`.

**Spec:** `docs/entwicklung/spezifikationen/2026-11-25-lernpfad-verfahren-zuerst-design.md`

## Global Constraints

- Leitprinzip: Schwerpunkt immer auf dem Verfahren und seinem umfänglichen Verständnis (wofür, wie, lesen, berichten, Voraussetzungen und Grenzen); R kommt on top und nimmt nicht den primären Anteil ein.
- Aufgabe 1: direkt zum Inhalt des Titels, intuitiv; Code fertig, höchstens kleine Anpassung, keine neue R-Technik.
- Kein Aufgaben-, Ziel- oder Schritttitel ist eine R-Handlung.
- Ziele in `meta.json`: 3–5 zum Verfahren (Verstehen, Verfahren, Deuten und berichten, Voraussetzungen und Grenzen), danach höchstens eine Zeile „Werkzeug in R: …“.
- „Vorweg: R lesen“ → „Werkzeug: R lesen“, ans Ende vor den Überblick.
- K05-Bogen: A1 Leitfrage intuitiv mit Kreuztabelle **nur Anzahlen**; A2 „Stimmt die 87 %?“ (Prozentbasen); A3 Gesamtverfahren mit Umkodieren als Werkzeug, Prozentbasis für die Leitfrage, Prozentpunkte, Bericht, Grenzen (darf geteilt werden); A4 Gegenprobe Umpolen (Zusatz).
- Fachbegriffe (Marken ⟪…⟫, nie ⟦…⟧) und Lösungsschutz gelten: keine Rückmeldung beantwortet eine spätere Frage desselben Blocks; Hilfe Stufe 1 ohne Lösung; Begriffe, die Antworten sind, erst nach der Frage.
- Keine neuen Analysen; Zahlen und richtige Antworten bleiben, wo die Frage inhaltlich gleich bleibt.
- Alte Journal-/Antwortstände von K05 dürfen verfallen.
- Nicht committen durch Schreiber; Controller committet nach dem Gegenlesen. Veröffentlichung erst nach Freigabe des Dozenten.

## Review Focus

1. A1 zeigt nur Anzahlen – keine Prozentzahl in A1 (Text, Tabelle, Rückmeldung, Hilfe, denk-Fenster), die die 87 % oder die Basiswahl vorwegnimmt.
2. Verschobene Fragen tragen ihre Rückmeldungen mit; Rückverweise („Aufgabe 1“, „Schritt 2“, „Grundlage 1“, `ersetzungen`) zeigen auf die neue Stelle.
3. Journal-Kette: Vorlagen in A2/A3 setzen keine Variablen voraus, die erst in einer späteren Aufgabe gebildet werden (Startblock/Vorbereitung prüfen).
4. Fachbegriffe: erste Einführung und Marke wandern an die neue erste Stelle (z. B. Kreuztabelle, absolute Häufigkeit in A1; Rekodieren/Dummy erst in A3).
5. Atlas-Seite s05 (`Tasks.tsx`, `Foundations.tsx`) bleibt stimmig mit den umgeordneten Fragen.

---

### Task 1: Kapitel 5 umbauen (Schreiber)

**Files:**
- Modify: `lernpfad/kapitel/k05/kapitel.js`, `inhalt.tsx`, `meta.json` (`ziele`, `ersetzungen`), `mitnehmen.tsx`, `bausteine.tsx`, `figuren.tsx` (falls betroffen)
- Modify: `src/chapter/s05/content.ts`, `Tasks.tsx`, `Foundations.tsx`, `Session5.tsx`, `ReadR.tsx` (falls betroffen), Tests `src/chapter/s05/*.test.ts` (Wortlaut/Reihenfolge)
- Modify: `docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung05.md` (+ `sitzung05-zahlen.R`, falls vorhanden), damit der Vorlagen-Test passt

**Interfaces:**
- Consumes: Engine-Schrittarten (`festlegen`, `code`, `fragen`, `lesen`, `bild`), `denk(...)`, `FRAGEN.aN`, `festlegung('aN')`, `TEMPLATES` aus content.ts; Verstehen-THEMEN mit `aufgabe: n`.
- Produces: K05 mit neuem Bogen; THEMEN-Reihenfolge g1…g4 passend zu den Aufgaben, „Werkzeug: R lesen“ als vorletztes Thema.

- [ ] **Step 1:** Umbauplan als Tabelle in den Bericht schreiben (alte Aufgabe/Schritt/Frage → neue Stelle) und gegen den Review Focus prüfen.
- [ ] **Step 2:** Umbauen nach Global Constraints; A1-Kreuztabelle mit Anzahlen (Vorlage z. B. `crosstab(misstrauen, nichtwahl)` ohne `percentages`, die beiden 0/1-Variablen fertig vorbereitet und in einem Satz als Werkzeug erklärt).
- [ ] **Step 3:** Prüfen: `node scripts/begriffe-pruefen.mjs --streng k05` → 0/0; `node --import tsx --test src/chapter/s05/*.test.ts` → 0 fail; `npx tsc --noEmit`; `node scripts/build-lernpfad.mjs k05`; `node scripts/lernpfad-ueberlappung.mjs . 6 k05` → keine neuen Treffer, die eine Antwort vorwegnehmen; `LERNPFAD_URL=http://127.0.0.1:8781/lernpfad/ node scripts/lernpfad-pruefen.mjs k05` → keine Probleme (Server: `python3 -m http.server 8781 --bind 127.0.0.1 --directory dist`).
- [ ] **Step 4:** Bericht `k05-verfahren-bericht.md` (Umbautabelle, Ziele alt/neu, Titel alt/neu, Lösungsschutz je Frage, Prüfausgaben). Nicht committen.

### Task 2: Gegenlesen und Nachbessern

- [ ] **Step 1:** Unabhängiger Gegenleser prüft: Leitprinzip (Verfahren im Mittelpunkt, R nachgeordnet), Bogen intuitiv → Verfahren → Gegenprobe, Lösungsschutz Frage für Frage inkl. Rückmeldungen im selben Block, Review Focus 1–5, Fachbegriffe, Sprache.
- [ ] **Step 2:** Schreiber arbeitet Befunde ein; Prüfungen aus Task 1 Step 3 erneut grün.
- [ ] **Step 3:** Commit `Verfahren zuerst: Kapitel 5 als Muster`.

### Task 3: Prüfen und dem Dozenten zeigen

- [ ] **Step 1:** `npm test`, `npm run build` grün; `grep -c "⟪"` in dist/assets, verstehen.js, index.html = 0.
- [ ] **Step 2:** Im Browser (lokal, 390 und 1440 px): Aufgabe 1 bis 4 durchklicken, Verstehen-Reihenfolge, Ziele-Kasten, Journal-Kette (Vorlagen laufen ohne vorherige Aufgaben). Screenshots.
- [ ] **Step 3:** Dem Dozenten zeigen; nach Freigabe Phase 2 (alle anderen Kapitel) planen.
