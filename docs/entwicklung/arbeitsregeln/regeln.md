# Regeln für alle Schritte der Kursplan-Umsetzung (26.11.2026)

Diese Regeln gelten für jeden Schreiber und jeden Gegenleser, zusätzlich zu den Regeln seines Auftrags.

## Grundlage

- **Plan:** `docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md`.
  - Maßgeblich sind §3.1 (Grundsätze), §3.2 (Spiralplan) und der Abschnitt der eigenen Sitzung in §3.
  - Der Dozent hat den Plan gebilligt: Er soll konsequent umgesetzt werden, als glatter Lauf von Sitzung 1 bis 11 und ohne Rücksicht auf das laufende Semester.
- **Offene Fragen aus §6:** Es gelten die Vorschläge des Plans, als Entscheidung des Controllers.
  - Das Umkodieren in K05 kommt in die Übungen.
  - Die Arbeitsphase dauert 45 Minuten.
  - Der Kern von K06 umfasst Cramér-V und Pearsons r; Gamma, Tau-b und Spearman sind Übung.
  - Die Varianz kommt als Wort in K04 und als Bild in K09.
  - Das Konfidenzintervall bleibt im Kern von K07.
  - Der Mittelwert wird kurz in K03 eingeführt („Wippe“), die Streuung in K04.
  - Übungen sind freiwillig: Kein Kern baut auf einer Übung auf.
- **Musterkapitel:** K07 (`lernpfad/kapitel/k07/`). Bestandteile: Kern mit A1 und A2, Reiter „Übungsaufgaben“ über `uebung: true`, die Elemente „Zum Anfassen“ als echte Aufgaben, ein Verstehen-Abschnitt je Aufgabe und Übung.
- **Designs:** `docs/entwicklung/spezifikationen/` mit
  - `2026-11-25-lernpfad-verfahren-zuerst-design.md`
  - `2026-11-25-lernpfad-anfassen-design.md` (Abschnitte „Nativ statt angehängt, kein Selbstzweck“ und „Aufgaben statt Diashow“)
  - `2026-11-25-lernpfad-fachbegriffe-design.md`
  - `2026-11-26-lernpfad-kern-uebungen-design.md`
- **Baukasten:** `lernpfad/react/anfassen/README.md`.

## Inhalt

- **Echte Aufgaben:** Jeder Teil zum Anfassen ist eine echte Aufgabe. Die Studierenden setzen, ziehen, ordnen zu oder stellen ein. Dann folgen „Prüfen“, ein Tipp nach dem 1. Fehlversuch und „Zeig es mir“ nach dem 2. Erst danach kommt die Erklärung.
  - Keine Diashow, keine Interaktion als Selbstzweck.
  - Das Lehrbuch-Bild wächst aus dem eigenen Bild.
- **Begriffe in der richtigen Reihenfolge:**
  - Ein Begriff wird einmal im Kern gebaut, bevor er gebraucht wird; danach wird er nur aufgefrischt.
  - Den Mittelwert hat der Dozent in S3/S4 eingeführt. Die Standardabweichung baut K04. p-Wert und Signifikanz baut K05 (Testlogik).
- **Budget Kern (45 min):**
  - höchstens 8 Teile zum Anfassen
  - 2–3 Code-Schritte
  - 6–8 Fragen
  - höchstens 3–4 neu gebaute Begriffe
  - Rest in „Übungsaufgaben“ (`uebung: true`)
- **Ids:** Die Ids von Aufgaben, Schritten und Fragen bleiben, wo es geht, sonst geht der Fortschritt verloren. In Texten heißen Übungen „Übung n“.
- **Verstehen:** Jede Aufgabe und jede Übung hat einen Abschnitt, gebaut mit `Abschnitt` und `name`/`marke`/`href`; in THEMEN steht dazu `zu`. Mitnehmen und `meta.json` werden mitgezogen: Ziele, „bekannt“ passend zum Spiralplan, Begriffe.
- **Fachbegriffe-Verzeichnis:** `lernpfad/begriffe.json`, Feld „kapitel“ = einführendes Kapitel. Es wird nach §3.2 umgehängt, wenn die eigene Sitzung einen Begriff jetzt baut.
- **Texte:**
  - du-Form, einladend, keine Befehlsparolen, keine verspielten Pointen
  - Fachbegriff plus einfacher Einschub „Kurz gesagt: …“
  - in `kapitel.js` Marken `⟪Begriff⟫` oder `⟪Text|id⟫`, nie `⟦…⟧`; in TSX `<Begriff id>`
  - kein „(fiktiv)“
  - kein „·“ als Trenner neben Mathe
  - keine der gestrichenen UI-Texte wieder einbauen
- **Lösungsschutz:**
  - Echte Zahlen, nach denen eine Frage fragt, liegen hinter `useAufdecken(QUESTIONS.x)`.
  - Keine Rückmeldung verrät eine spätere Antwort.
  - Hilfe der Stufe 1 enthält keine Lösung.

## Daten und Zahlen

- **Keine Mikrodaten** im Repo oder im Build, nur Aggregate. Gezogene Stichproben stammen aus Verteilungen und nutzen einen festen Startwert.
- **Jede Zahl** wird im R-Prüfskript der Sitzung geprüft: `docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzungNN-zahlen.R`, falls vorhanden. ALLBUS-Pfad: `ALLBUS_SAV=/Users/yannickdiehl/Documents/Universität Marburg/Lehre/Methoden Ib B.A./Methoden1bSeminarMontag/ZA8831_v1-3-0.sav`.
- **Neue Konstanten** kommen in `src/chapter/sNN/content.ts` und werden in den Tests geprüft.
- **Codebeispiele:** Jedes Codebeispiel muss allein mit dem ALLBUS laufen.

## Technik

- **Git:** nicht committen und nicht pushen; das macht der Controller. Exit-Code 138 bei git kommt von iCloud: Dann git meiden.
- **Fremde Dateien:** nur die Dateien der eigenen Sitzung anfassen, dazu die gemeinsamen Dateien, die der Auftrag ausdrücklich nennt.
  - K01 hat nicht committete Teilarbeit; sie gehört zu Schritt 12.
- **Speicher:** Der Arbeitsspeicher ist knapp. Darum keine Subagenten und höchstens ein Headless-Browser zugleich.
- **CSS:** Klassen mit Kapitelpräfix (`kN-`) und `.af ` vor Element-Regeln.

## Prüfungen (alle müssen bestehen; Ergebnis in den Bericht)

1. `npx tsc --noEmit` und `npx tsc -p tsconfig.lernpfad.json`
2. `node --import tsx --test src/chapter/sNN/*.test.ts lernpfad/react/anfassen/*.test.ts`, mit gesetztem `ALLBUS_SAV`
3. `Rscript …/sitzungNN-zahlen.R`, falls es das Skript gibt
4. `node scripts/begriffe-pruefen.mjs --streng kNN` und `node scripts/codebeispiele-pruefen.mjs --streng kNN`
5. `node scripts/build-lernpfad.mjs kNN`
6. `node scripts/lernpfad-ueberlappung.mjs . 6 kNN`
7. `LERNPFAD_URL=http://127.0.0.1:8781/lernpfad/ node scripts/lernpfad-pruefen.mjs kNN`
   - Der statische Server läuft auf dist; bei `ERR_CONNECTION_RESET` neu laden.
   - Startet er nicht: `cd dist && python3 -m http.server 8781 --bind 127.0.0.1` im Hintergrund.
8. Headless-Durchgang mit Playwright durch jeden neuen oder geänderten Teil zum Anfassen: falscher Versuch, Tipp, richtig, Weiter.
   - Laden: `createRequire` aus `ls -d ~/.npm/_npx/*/node_modules/playwright-core`, dann `chromium.launch({channel:'chrome', headless:true})`.
   - Bei 1280 und 390 px; bei 390 px muss `scrollWidth` 390 sein.
   - Keine Seitenfehler.
   - Screenshots nach `/private/tmp/claude-501/kNN-*.png`.
9. `node scripts/lernpfad-barrierefrei.mjs kNN` (Barrierefreiheit, seit 28.11.2026; braucht den Server aus Punkt 7)
   - axe-core mit WCAG 2.0/2.1 A und AA sowie 2.2 AA, bei 1280 px und bei 1024 px mit Touch (iPad quer).
   - Je Ansicht drei Zustände: alle Reiter sichtbar, Lernjournal offen (mit Code-Block, Notiz und nachgestellter R-Ausgabe samt breiter Tabelle), ein „?“-Fenster offen und im ersten Teil zum Anfassen einmal „Prüfen“.
   - Seit Stufe 4 (28.11.2026) zehn Zustände: dazu Kapitel-Menü offen, Speichern-Menü offen, Journal-Vorschau mit Tastenkürzeln, Help mit Paketseite, Datenansicht, Vorschläge im Editor, unterer Bereich mit Konsole, Environment, History und Plots. Ohne R mit nachgestellten Daten; `--r` (ohne Kapitelangabe nur K04) prüft Help, Vorschläge, unteren Bereich, Datenansicht und eine echte Hilfeseite mit ALLBUS. `--zustand=a,b` nimmt nur diese.
   - Muss „Keine Verstöße“ melden (Exit 0). Ausnahmen nur einzeln begründet in der Liste `AUSNAHMEN` im Skript.
   - Neue Bausteine: Knöpfe brauchen einen Namen, der den sichtbaren Text enthält (WCAG 2.5.3); scrollbare Bereiche macht die Engine selbst fokussierbar.
10. Optional: `node scripts/lernpfad-webkit.mjs kNN` (Safari/iPad mit Playwright-WebKit, seit 28.11.2026; braucht den Server aus Punkt 7)
    - Einmal holen: `npx --yes playwright-core install webkit`.
    - iPad-Profile mit Safari-Kennung und Touch: iPad Pro 11 hoch (834 px) und quer (1194 px), iPad Air hoch (820 px). `--profil=quer` nimmt nur eines.
    - Je Profil: keine Seiten- oder Konsolenfehler, `scrollWidth` = Breite, Reiter per Tipp und Pfeiltasten, „?“-Fenster und Lernjournal (Dialog unter 1280 px) per Tipp und Tastatur auf und zu mit Fokus zurück, native Schieber im SVG (Lage, Pfeiltaste, Ansage), Ziehen per Finger mit `touch-action`, Tippziele (WebKit übergeht `min-height` bei `select`), Code-Editor 16 px deckungsgleich, axe-core wie Punkt 9 (`--ohne-axe` lässt es weg).
    - Mit `--r` (einige Minuten je Kapitel, ohne Angabe K02, K04, K09): ALLBUS laden, Zeit bis „R bereit“, je eine Vorlage mit `frequency()`, `codebook()` und Grafik zweimal ausführen (Tipp, Cmd+Enter), Ansage, Alt+Umschalt+O, „Grafik als Tabelle“, ein Fehlerfall.
    - Tastatur in Safari: Tab erreicht dort nur Formularfelder; das Skript nimmt Option+Tab (wie „Mit Tab alle Objekte hervorheben“). Radiogruppen laufen in WebKit nicht im Kreis.
    - Grenzen: WebKit unter macOS ist nicht iOS-Safari (Speichergrenzen, Bildschirmtastatur, VoiceOver-Gesten, echtes Wischen fehlen).
