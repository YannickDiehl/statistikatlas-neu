# Verfahren zuerst, R als Werkzeug: Aufgaben und Ziele des Lernpfads

Stand 25.11.2026. Gilt für alle 11 Kapitel unter `lernpfad/kapitel/`. Muster ist Kapitel 5 (Kreuztabellen).

## Warum

Rückmeldung aus dem Lehrteam: Die Fachbegriffe-Überarbeitung kommt gut an, aber Schwerpunkte und Ziele sind unklar, der Ansatz zu technisch. Beispiel Kapitel 5: Aufgabe 1 bildet nur neue Variablen (Umkodieren), die erste Kreuztabelle kommt in Aufgabe 2, die Leitfrage erst in Aufgabe 3. Die Studierenden sollen sofort beim Inhalt der Sitzung sein, also bei dem, was im Titel steht, ihn erst intuitiv und dann als Gesamtverfahren verstehen; die Programmierung ist Werkzeug.

## Leitprinzip (Entscheidung des Dozenten, verbindlich für alle Kapitel)

**Der Schwerpunkt liegt immer auf dem statistischen Verfahren und darauf, es umfänglich zu verstehen. Die technische Umsetzung in R kommt on top und nimmt nicht den primären Anteil ein.**

„Das Verfahren umfänglich verstehen“ heißt je Kapitel: wofür es da ist (welche Frage es beantwortet), wie es funktioniert, wie man das Ergebnis liest, wie man es berichtet, welche Voraussetzungen und Grenzen es hat.

## Ziele

1. **Aufgabe 1 jedes Kapitels führt direkt zum Inhalt des Titels**, intuitiv: lesen, vergleichen, einschätzen. Der nötige Code steht fertig bereit (ausführen, höchstens eine kleine Anpassung). Keine neue R-Technik in Aufgabe 1.
2. **Bogen der Aufgaben:** intuitiv → Verfahren vollständig (Schritt für Schritt, mit Deutung und Bericht) → Anwendung, Gegenprobe oder Grenzen (Zusatz).
3. **R als Werkzeug:** Eine neue R-Technik kommt dort, wo das Verfahren sie braucht, und wird als Mittel für diesen Schritt eingeführt („Damit du die Gruppen vergleichen kannst, fasst du die Antworten zusammen: …“). Kein Aufgabentitel, kein Aufgabenziel und kein Schritttitel ist eine R-Handlung („Vorlage ausführen“, „Index bilden“, „Umpolen und prüfen“); Titel nennen den inhaltlichen Schritt („Wer stimmt zu?“, „Gruppen vergleichen“, „Hohe Werte sollen dasselbe heißen“).
4. **Lernziele (`meta.json` → `ziele`) neu gefasst**, einheitlich in allen Kapiteln: 3–5 Ziele zum Verfahren in dieser Reihenfolge: *Verstehen* (die Idee, intuitiv), *Verfahren* (wie es geht), *Deuten und berichten*, *Voraussetzungen und Grenzen*. Danach höchstens ein Ziel **„Werkzeug in R:“** mit den Funktionen, sichtbar nachgeordnet.
5. **Verstehen-Reiter:** „Vorweg: R lesen“ steht heute als erstes Thema in allen 11 Kapiteln. Es wird zu **„Werkzeug: R lesen“** und rückt ans Ende vor den Überblick (Inhalt bleibt).
6. Fachbegriffe-Regeln und Lösungsschutz (Design 2026-11-25-lernpfad-fachbegriffe) gelten weiter; beim Umordnen wandern Einführung und Marke eines Begriffs mit an die neue erste Stelle.

## Nicht-Ziele und Anti-Ziele

- Keine neuen Analysen oder ALLBUS-Variablen, wenn die vorhandenen reichen; Zahlen, richtige Antworten und R-Ausgaben bleiben, wo die Aufgabe inhaltlich gleich bleibt.
- R wird nicht entfernt: Code lesen und anpassen bleibt Teil jeder Aufgabe, nur nicht ihr Thema.
- **Anti-Ziel:** Aufgaben, die nur noch aus Klicken auf fertigen Code bestehen. Das Verstehen muss in Fragen, Festlegungen und Deutungen stecken.
- **Anti-Ziel:** Lösungen werden durch die neue Reihenfolge verraten (z. B. weil eine frühere Aufgabe jetzt das Ergebnis einer späteren zeigt).
- Die alte Seite statistikatlas bleibt unberührt; veröffentlicht wird wie bisher per Schnappschuss nach statistikatlas-neu.

## Ansätze

- **A: Vorhandene Aufgaben umordnen und neu rahmen (gewählt).** Inhalt, Fragen, Bilder und geprüfte Texte bleiben weitgehend; Reihenfolge, Titel, Ziele, Einleitungen und die Einführung der R-Technik ändern sich. Geringstes Risiko, nutzt die geprüfte Arbeit.
- B: Vor die bestehende Folge eine neue intuitive Aufgabe 1 setzen. Verworfen: Kapitel wird länger, die technische Aufgabe bleibt an zweiter Stelle.
- C: Kapitel neu schreiben. Verworfen: Aufwand und Risiko, verliert geprüfte Inhalte.

Der Dozent hat dem Muster für Kapitel 5 zugestimmt („als Muster“) und das Prinzip für alle Kapitel festgelegt.

## Muster Kapitel 5 (Kreuztabellen)

| neu | Inhalt | woher |
|---|---|---|
| **A1 Gehen Misstrauende nicht mehr wählen?** (intuitiv) | Festlegen; fertige Kreuztabelle `misstrauen` × `nichtwahl` (die beiden 0/1-Variablen erzeugt der vorbereitete Code, kurz als „Zwei Gruppen sind vorbereitet“ erklärt); Zellen lesen, Gruppen vergleichen, ersten Eindruck festhalten | bisherige A3 (vereinfacht, ohne Prozentbasis-Wahl als Thema) |
| **A2 Stimmt die 87 %?** | Wer ist 100 %? Zeilen-, Spalten-, Gesamtprozente; dieselbe Zelle, drei Fragen | bisherige A2 |
| **A3 Von der Frage zum Bericht** (Gesamtverfahren) | Aus der Frage im Fragebogen Gruppen bilden – **Umkodieren als Werkzeug** –, passende Prozentbasis wählen, Prozentpunkte, Bericht, Grenzen (fehlende Werte, kleine Gruppen, keine Ursache) | bisherige A1 (Umkodieren) + Deutungsteil der bisherigen A3 |
| A4 Gegenprobe (Zusatz) | Umpolen einer andersherum gestellten Aussage | bisherige A4 |

Ziele K05 (Entwurf): Verstehen – an einer Kreuztabelle sehen, ob zwei Merkmale zusammenhängen; Verfahren – Zeilen-, Spalten- und Gesamtprozente unterscheiden und die Prozentbasis nach der Frage wählen; Deuten und berichten – Gruppen in Prozentpunkten vergleichen und einen Satz für einen Bericht schreiben; Grenzen – fehlende Werte, kleine Gruppen, Zusammenhang ist keine Ursache. Werkzeug in R: `crosstab()` mit `percentages =`, Gruppen bilden mit `rec()` in `mutate()`, Umpolen mit `rules = "rev"`.

## Ablauf

1. Kapitel 5 nach dem Muster umbauen, prüfen, dem Dozenten im Browser zeigen.
2. Nach Freigabe: für alle anderen Kapitel eine kurze Diagnose (wo steht Technik vorn?) und dieselbe Überarbeitung – mindestens Ziele, Titel und „Werkzeug: R lesen“; Umordnen dort, wo eine Aufgabe 1 oder ein Aufgabenanfang eine R-Technik zum Thema hat (nach Sichtung u. a. K11 A1 „Wählen als 0/1 bilden“, K08 A1 „Index bilden“, K06 A3/A4 „Umpolen …“, K07 A1 „Gruppen bilden und testen“).
3. Je Kapitel ein Schreiber und ein unabhängiger Gegenleser (Lösungsschutz Frage für Frage, Verfahrensfokus, Fachbegriffe), Prüfskripte grün, dann Veröffentlichung nach Freigabe.

## Rahmen

- Gemeinsame Quellen `src/chapter/sNN/` werden direkt geändert (wie bisher); Atlas-Kapitelseiten folgen.
- Tests in `src/chapter/sNN/` vergleichen Vorlagen-Code wörtlich mit `docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzungNN.md` (und `…-zahlen.R`); beim Umordnen werden diese Planungsdateien mitgezogen.
- `begriffe-pruefen --streng` und die Überlappungsprüfung müssen grün bleiben.

## Festlegungen nach der Durchsicht (Entscheidungen des Assistenten, vom Dozenten zu prüfen)

1. **Dateien:** Der Lernpfad-eigene Teil liegt in `lernpfad/kapitel/kNN/` (`kapitel.js` mit Aufgaben und Schritten, `inhalt.tsx` mit Verstehen, `meta.json` mit Zielen und `ersetzungen`, `mitnehmen.tsx`); Fragen, Vorlagen, Hinweise und Daten liegen in `src/chapter/sNN/content.ts` und gelten auch für die Atlas-Seite. Beide werden angepasst. `ersetzungen` mit Verweisen wie „Grundlage 1“ oder „Schritt 2“ werden beim Umordnen nachgezogen (sonst greifen sie still nicht mehr).
2. **Gespeicherter Fortschritt:** statistikatlas-neu ist noch nicht im Unterricht im Einsatz (die alte Seite läuft weiter). Keine Übernahme alter Journal- und Antwortstände; wo Ids umgedeutet werden, darf ein alter Stand verfallen (Speicherschlüssel des Kapitels bei Bedarf hochzählen).
3. **K05 A1 ohne Vorgriff:** Die erste Kreuztabelle zeigt **nur Anzahlen** (absolute Häufigkeiten). A1 fragt intuitiv, wo „mehr“ Nichtwählende sind, und lässt merken, dass Anzahlen bei ungleich großen Gruppen täuschen. Das führt zu A2 (Prozente, Prozentbasis „Wer ist 100 %?“). Erst A3 wählt die Prozentbasis für die Leitfrage und berichtet in Prozentpunkten. So nimmt A1 weder die 87 % noch die Basiswahl vorweg.
4. **Lösungsschutz** gilt je Frage (Rückmeldungen erscheinen sofort); Rückverweise zwischen Aufgaben („die Regel aus Aufgabe 1“) werden sprachlich nachgezogen, Zahlen bleiben. Die bisherigen Umkodier-Fragen (inkl. `CUTS`-Werkzeug und Platzhalterzahlen) wandern mit in A3; wird A3 zu lang, darf sie in zwei Teilschritte oder zwei Aufgaben (Pflicht + Zusatz) geteilt werden.

## Dem Umsetzenden überlassen

- Genaue Schrittfolge innerhalb der Aufgaben, Formulierung der Titel und Einleitungen.
- Wie der vorbereitete Code in K05 A1 aussieht (eigene Vorlage mit Kurz-Erklärung oder Teil der Vorlage zur Tabelle).
- Ob Ids von Aufgaben/Fragen (`a1`…`a4`, `a1a`…) umbenannt oder Inhalte zwischen den Ids verschoben werden – Hauptsache, Engine, Atlas-Seite, Journal und Tests bleiben konsistent.
