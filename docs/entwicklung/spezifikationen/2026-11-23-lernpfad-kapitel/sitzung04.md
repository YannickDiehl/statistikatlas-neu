# Sitzung 4 „Daten sehen“: Plan des Lernpfad-Kapitels

Stand 26.11.2026. Kapitel `lernpfad/kapitel/k04/`, Daten und Vorlagen in `src/chapter/s04/content.ts`, Zahlen geprüft in `sitzung04-zahlen.R` (dieser Ordner) und `src/chapter/s04/content.test.ts`. Frühere Planung: `docs/entwicklung/spezifikationen/2026-10-03-lernpfad-sitzung-4-daten-sehen-design.md` (Atlas-Seite, vier Aufgaben, zwei davon Pflicht). Bis zum Kursplan gab es für Sitzung 4 keinen eigenen Plan in diesem Ordner.

## Kursplan (26.11.2026)

Plan `docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md`, §3.6; Regeln `docs/entwicklung/arbeitsregeln/regeln.md`. Gilt nur für den Lernpfad (`lernpfad/kapitel/k04/`); die Atlas-Seite (`src/chapter/s04`) bleibt, wie sie ist. Ids von Schritten, Fragen und Festlegungen bleiben. Neu sind die Schritte `a4-s` (SD je Erhebungsweg in R), `a4-q` (Fragen von Aufgabe 2) und `u4-z` sowie die Aufgaben-Ids `u3` und `u4`. Die bisherige Aufgabe 4 (`a4`) ist jetzt Aufgabe 2; ihre Schritte `a4-1` bis `a4-5` stehen in Übung 3.

### Kern (Reiter „Aufgaben“, höchstens 45 Minuten)

> Ursprünglicher Schnitt, ersetzt durch „Nachbesserung nach der Gegenlesung“ (weiter unten): `a1-1q` gibt es nicht mehr, die Zeiten dort gelten.

Zeit nach dem Maßstab aus Plan §2.1, für schwache Studierende eher am oberen Rand: Festlegen 1, Teil zum Anfassen 3 (leicht 1 bis 2, neuer Begriff 4 bis 5), Code-Schritt 5 bis 6, Frage 1, Deutungsschritt 2.

| Teil | Min. |
|---|---|
| **Aufgabe 1** „Wie beurteilen die Befragten ihre Gesundheit?“ (`a1`) | |
| 1 Erst festlegen (`a1-p`) | 1 |
| 2 Code `a1v`: Balkendiagramm mit Wörtern, Verteilung lesen (`a1-1`) | 5–6 |
| 3 Frage a1a: Was steht ganz rechts? (`a1-1q`) | 1 |
| 4 Code `a1n`: `drop_na()`, Titel und n eintragen (`a1-2`) | 5–6 |
| 5 Deuten: Wo beginnt die Achse? (`a1-4`, Frage `a1-achse`) | 2 |
| 6 Fragen a1c, a1d (`a1-5`) | 2 |
| **zusammen** | **16–18** |
| **Aufgabe 2** „Papier, online oder Interview?“ (`a4`) | |
| 1 Erst festlegen (`a4-p`) | 1 |
| 2 Zum Anfassen „Box und Band“ (`a4-z`), Teil 1 Der Median (Marke) | 2 |
| Teil 2 Quartile und Box (zwei Marken) | 3 |
| Teil 3 Der Mittelwert (Marke, Auffrischung aus Sitzung 3) | 1–2 |
| Teil 4 Das Band (Rand ziehen, „etwa zwei von drei“ im Auftrag); danach das Lehrbuch-Bild | 4–5 |
| Teil 5 Box oder Band? (dw19, Auswahl) | 3 |
| 3 Code `a4s`: `group_by(mode) %>% describe(xt10, show = …)`, die Spalte SD (`a4-s`) | 5–6 |
| 4 Fragen a4a, a4f, a4g (`a4-q`) | 3 |
| **zusammen** | **22–25** |
| **Kern gesamt** (5 Teile zum Anfassen, 3 Code-Schritte, 7 Fragen) | **38–43** |

**Neu gebaute Begriffe im Kern (3 bis 4):**
- Balkendiagramm und ehrliche Achse, mit fehlenden Werten und n (Aufgabe 1);
- Quartile, Box und Interquartilsabstand (Aufgabe 2, Teil 2);
- Abweichung und Standardabweichung als Band, mit der Faustregel „zwei von drei“ im Auftrag (Aufgabe 2, Teil 4; in R die Spalte SD in Schritt 3).

**Nur aufgefrischt:** Median (Teil 1), Mittelwert als Schwerpunkt (Teil 3), fehlende Werte, Skalenniveau (Tafel „welche Mitte, welche Streuung, welche Grafik“ im Überblick von Verstehen). **Nur als Wort:** Varianz, in der Karte „Abweichung und Standardabweichung: das Band“ (Rechenweise, mit „Kurz gesagt“); als Bild erst in Sitzung 9.

Aufgabe 2 im Einzelnen (Element `AnfassenBoxplot`, `bausteine.tsx`, keine Sperre: keine Frage fragt nach dem Alter oder nach dw19):
- Teil 1 bis 4 am Alter aller Befragten (Häufigkeit je Jahr, n = 5.223): Median 54 (± 2 erlaubt), Q1 37 und Q3 66 (± 3), Mittelwert 52,5 (± 2), Band mit 58 bis 75 von 100 Befragten darin (halbe Breite etwa 17 bis 22,5 Jahre; die SD ist 18,3, darin 61 von 100). Der Hinweis nach dem Prüfen zählt mit („In deinem Band liegen 17 von 100 Befragten …“).
- Nach Teil 4 das Lehrbuch-Bild: Histogramm in Klassen von fünf Jahren mit y-Achse, darunter Box mit Whiskern und das Band einer Standardabweichung, das eigene Band gestrichelt daneben.
- Teil 5: Dauer der Arbeitslosigkeit `dw19` (n = 514, Häufigkeit je Wert). Mit allen: Box 13 bis 53 Wochen, Band 54,7 ± 75,4. Ohne die 24, die länger als vier Jahre (über 208 Wochen) arbeitslos waren: Box 13 bis 52, Band 41,7 ± 43,2. Richtig ist „das Band“.
- In R (`a4s`): CAPI Mean 99,723, Median 70, SD 538,738, IQR 25; CAWI 926,434, 49, 4.616,67, 39; MAIL 1.120,518, 75, 4.279,441, 100,75 (N 2.003, 1.587, 1.436; Missing nur MAIL 220). Fragen: a4a höchster Median → MAIL; a4f größte SD → CAWI; a4g: IQR und SD nennen verschiedene Erhebungswege → wenige tagelang offene Fragebögen.

### Nachbesserung nach der Gegenlesung (26.11.2026)

Kürzungen und Korrekturen, Entscheidung des Controllers (`.superpowers/sdd/kursplan/schritt03-k04-review.md`):
- Aufgabe 1: Der Schritt `a1-1q` entfällt, die Frage a1a steht jetzt mit a1c und a1d im Ergebnis-Schritt `a1-5`. In der Vorlage `a1n` ist der Titel vorgegeben („Wie beurteilen die Befragten ihre Gesundheit?“), nur n bleibt eine Lücke. Der Text von Schritt 3 verrät a1a nicht mehr.
- Aufgabe 2, Teil 2: Die Ausreißerregel steht nur noch in Verstehen (k4-lineal). Teil 5 hat einen kürzeren Auftrag.
- Die Faustregel „zwei von drei“ gilt ausdrücklich für Verteilungen mit einem Gipfel. Nach Teil 4 wird die SD unabhängig vom eigenen Band erklärt; der Text sagt, warum das eigene Band beim flachen Alter meist etwas breiter ausfällt (zwei Drittel erst bei etwa ± 20 Jahren). Teil 5 nennt 90 von 100 im Band von dw19.

Neue Zeit für schwache Studierende (Schätzung der Gegenlesung, nach den Kürzungen). **Überholt für Aufgabe 1 und den Kern:** siehe „Nachtrag 29.11.2026“ am Ende (Einstieg, Schichten zum Anfassen, Achse in Übung 5).

| Teil | Min. |
|---|---|
| A1 Festlegen | 1 |
| A1 Code `a1v` | 5–7 |
| A1 Code `a1n` (nur n) | 5–6 |
| A1 Achse deuten | 2 |
| A1 Fragen a1a, a1c, a1d | 2–3 |
| **Aufgabe 1** | **15–19** |
| A2 Festlegen | 1 |
| Teil 1 Median | 2–3 |
| Teil 2 Quartile und Box | 2–3 |
| Teil 3 Mittelwert | 1–2 |
| Teil 4 Band | 5–6 |
| Teil 5 Box oder Band | 3 |
| Code `a4s` | 6–7 |
| Fragen a4a, a4f, a4g | 3–4 |
| **Aufgabe 2** | **23–29** |
| **Kern gesamt** (5 Teile zum Anfassen, 3 Code-Schritte, 7 Fragen) | **38–48, im Mittel etwa 43** |

### Nachtrag 27.11.2026: Funktionen im Kern

Auftrag `.superpowers/sdd/funktionen/auftrag.md`: Die ggplot-Schichten der alten Fassung stehen jetzt im Kern, ohne neuen Schritt und ohne neuen Begriff.
- Aufgabe 2, Schritt 3 (`a4-s`) hat nach `a4s` zwei fertige Grafik-Vorlagen, nur im Lernpfad (`kapitel.js`, `D.TEMPLATES`):
  - `a4h_lp` (Bild 1): `filter(xt10 <= 180)`, `geom_histogram(binwidth = 5, boundary = 0)`, `geom_vline(xintercept = 60)` (eine Stunde als gemeinsame Linie), `facet_wrap(~ mode, ncol = 1)`.
  - `a4v_lp` (Bild 2): dieselben Fälle mit `geom_violin()`, `geom_point(alpha = 0.05)`, `coord_flip()` und `labs(x = "Erhebungsweg")`.
- Der Schritttext sagt je Schicht in einem Satz, was sie im Bild beiträgt, und fragt nach Gipfel und Breite je Erhebungsweg. Neue Zahlen aus den Daten nennt er nicht (180, 5 und 60 sind Einstellungen). Der Filter ändert nur, wer zu sehen ist; keine Kennzahl wird aus dem Ausschnitt gerechnet (Hinweis im „?“-Fenster und in Verstehen k4-sd, Verweis auf Übung 3).
- Die Linie liegt bewusst bei einer Stunde und nicht beim Median: Der Median aller Befragten (65) ist die Antwort von a3a und die Festlegung in Übung 2.
- Übung 2 `a3-2` trägt jetzt „geom_histogram() aus Aufgabe 2“ statt „neu heute“; Übung 3 nennt in der Info, dass Aufgabe 2 nur bis 180 Minuten gezeichnet hat. Die Probier-Vorlage von Übung 3 (Violine) filtert jetzt vor dem Zeichnen: Mit allen Fällen und `coord_cartesian()` rechnet die Violine ihre Form über 0 bis 61.000 Minuten und wird im Ausschnitt eckig.

| Teil | vorher | nachher |
|---|---|---|
| Code `a4s` mit zwei Bildern (`a4-s`) | 6–7 | 9–10 |
| **Kern gesamt** | **38–48, im Mittel etwa 43** | **41–51, im Mittel etwa 46** |

Gespart ist dabei nichts Nennenswertes; beide Bilder sind fertig und brauchen nur Ausführen und Lesen. Kürzungskandidat, falls die Zeit nicht reicht: Bild 2 nur zeigen lassen, nicht besprechen.

Nachbesserung (Gegenlesung Nr. 3 und 12):
- **Überholt:** „fragt nach Gipfel und Breite je Erhebungsweg“. Die Lesefrage zu den Bildern fragt jetzt nach der Form (ein Gipfel oder mehrere, schmal oder breit) und sagt, dass man den längsten Weg in der Tabelle (Median) liest, nicht in den Ausschnitten. Grund: Bis 180 Minuten liegt der Gipfel bei CAPI rechts, bei CAWI links der Stunde; der Vergleich der Lage nahm die Antwort von Übung 3 (`a4b`: CAPI hat nach dem Filter den höchsten Median) und die Pointe von `a4d` vorweg und widersprach `a4a` (Median aller Fälle). Denkschritt „Bild 1 und 2“ entsprechend.
- Der Text erklärt jetzt „Klassen, gleich breite Abschnitte von 5 Minuten“ (Säule je Klasse) und `<=` („höchstens“); beides war im Kern bisher nicht gebaut (`histogramm`/`klasse` zeigen auf eine Karte von Übung 2).
- Zeit: unverändert (eine Frage getauscht, zwei kurze Einschübe), `a4-s` 9–10; Kern 41–51, im Mittel etwa 46.

### Übungsaufgaben (Reiter „Übungsaufgaben“, freiwillig; kein Kern baut darauf auf)

| Übung | Inhalt | bisher | Min. |
|---|---|---|---|
| Übung 1 (`a2`) | Welche Frage steckt hinter welcher Form? Rätselkasten, Zuordnung in R prüfen | Aufgabe 2 | 10 |
| Übung 2 (`a3`) | Wie lange dauert der Fragebogen? Histogramm, Ausschnitt, Klassenbreite. Das Element „vom Alter zum Histogramm“ hat sechs Teile: Skizze (Festlegung), dann als Aufgaben höchste Säulen, vollste Klasse, Klassenbreite (Wahl: 5 Jahre; kein Auf und Ab von Jahrgang zu Jahrgang mehr, Abfall ab 75 sichtbar; die Zeile unter dem Regler und die Säulen zeigen keine Zahlen, damit „Die Form“ offen bleibt), Modus der Fünf-Jahres-Klassen (danach das Lehrbuch-Histogramm) und der Vergleich der eigenen Skizze ab 70 (überschätzt, unterschätzt, etwa getroffen ± 3 Prozentpunkte) | Aufgabe 3 | 20 |
| Übung 3 (`u3`) | Hineinzoomen oder abschneiden? Boxplots mit `coord_cartesian()` und mit `filter()`, Median und Quartile je Erhebungsweg, Fragen a4b bis a4e, der Bericht | Aufgabe 4, Schritte 3 bis 7 | 20 |
| Übung 4 (`u4`) | Zwei von drei, 95 von 100: über `pa01` (1 bis 10, n = 4.997, Mittelwert 4,875, SD 1,787) eine Glockenkurve legen (Mitte und Breite ± 0,3), dann das Band verdoppeln (± 0,3) und „etwa 95 von 100“ wählen. Bei pa01 liegen 61 und 94 von 100 im einfachen und doppelten Band, in der Normalverteilung 68 und 95 | neu (Plan §3.6) | 6 |

### Verstehen

Ein Abschnitt je Aufgabe und je Übung (`Abschnitt` mit `name`, `marke`, `href`; THEMEN mit `zu`): g1 (Aufgabe 1), g4 (Aufgabe 2: k4-wege, k4-lineal, neu k4-band, k4-schief, k4-sd, k4-ergebnis), g2 (Übung 1), g3 (Übung 2), gu3 (Übung 3: k4-zoom, k4-zahlen, k4-bericht), gu4 (Übung 4: ku4-normal), dazu „R lesen“ und der Überblick mit der neuen Karte k5-tafel (Skalenniveau: welche Mitte, welche Streuung, welche Grafik).

### Verzeichnis

`lernpfad/begriffe.json`: standardabweichung (bisher K03, Karte k3-describe) → K04, Karte k4-band, „kurz“ mit der Faustregel; varianz → K04, Name „Varianz“ statt „Korrigierte Stichprobenvarianz“ (bleibt Alias), Karte k4-band; normalverteilung (bisher K07) → K04, Karte ku4-normal; neu abweichung (K04, k4-band). K03 baut nach Plan §3.5 die Abweichung an der Wippe; dann wandert abweichung nach K03.

## Nachtrag Aufgaben-Abgleich (28.11.2026)

Neue **Übung 5 `u5` „Wer steckt im Balken ganz rechts?“** (am Ende, damit Übung 1–4 ihre Nummern behalten): Schritt `u5-1` mit den Lernpfad-Vorlagen `u5f_lp` (`frequency(hs01)` mit den Gründen −42 DATENFEHLER: MFN 5, −9 KEINE ANGABE 32) und `u5t_lp` (Atlas-Vorlage `a1n` mit beiden Lücken, Titel und n, wie im alten Schritt `a1-2`), Schritt `u5-f` mit der Frage `a1b` (37; Stamm im Lernpfad ohne „NA“, weil das die Antwort von `a1a` im Kern ist). Hilfe Stufe 3 von Aufgabe 1 nennt die 37 nicht mehr. Verstehen `gu5` (Karte `ku5-na`). Zahlen in `sitzung04-zahlen.R` (Abschnitt „Übung 5“). Etwa 4–5 Minuten; der Kern bleibt unverändert.

### Nachtrag 29.11.2026: Warum Grafiken? und die Grammar of Graphics

Auftrag `.superpowers/sdd/k04-grafik/auftrag.md` (Wunsch des Dozenten, Vorschlag des Controllers gebilligt), Bericht `.superpowers/sdd/k04-grafik/bericht.md`.

- **Einstieg Aufgabe 1** (`a1`, Feld `info`): „Warum zeichnen wir überhaupt?“ und die Grammar of Graphics, im Wortlaut des Controllers; nur ⟪Geometrie|geometrie⟫ ist als Begriff markiert. Dazu ein „?“-Fenster „Ohne Bild, und wo Grafiken täuschen“ (Grafik als Tabelle, Textfassungen; die abgeschnittene Achse in Übung 5). In `a1-1` ein Lesehinweis auf die Tabelle von `frequency(hs01)`, ohne neue Frage.
- **Neuer Schritt `a1-z`** „Zum Anfassen: eine Grafik Schicht für Schicht“ (`AnfassenSchichten`, `bausteine.tsx`), nach `a1-2`, an der Lebenszufriedenheit `ls01` (`LS01`, n = 5.164; nicht `hs01`, deren höchster Balken die Antwort von `a1d` ist). Drei Teile, je eine Wahl unter drei Code-Zeilen mit Prüfen, Tipp, „Zeig es mir“:
  1. Die Zuordnung: `ggplot(aes(x = ls01))` (statt `geom_bar()`, `labs(x = "ls01")`); die Fläche mit x-Achse erscheint.
  2. Die Geometrie: `+ geom_bar()` (statt `%>% geom_bar()`, `+ labs(title = …)`); Pipe gegen Plus steckt hier. Die Balken und die y-Achse count erscheinen.
  3. Ein Baustein mehr: `+ coord_flip()` (statt `+ facet_wrap(~ mode)`, `+ geom_histogram()`); `labs()` ist schon da. Die Balken liegen quer, neben jeder Code-Zeile steht ihr Baustein (Daten, Zuordnung, Geometrie, Beschriftung, Koordinaten): die Grammar of Graphics.
  Drei statt der vorgeschlagenen fünf Teile: Mit „Box und Band“ hat der Kern damit 8 Teile zum Anfassen, das Höchstmaß. `drop_na()` steht vorgegeben im Code (aus Schritt 3 bekannt), die Beschriftung in Teil 3. In R geprüft: Achsenteilung 0, 2.5, 5, 7.5, 10 und 0, 500, 1000, 1500; `ggplot() %>% geom_bar()` meldet „`mapping` must be created by `aes()`“; `facet_wrap(~ mode)` und `geom_histogram()` laufen.
- **`a1-4` „Deuten: Wo beginnt die Achse?“** steht jetzt in Übung 5 (`u5`) als Schritt 2, zwischen `u5-1` und `u5-f`; die Id bleibt. Verstehen: Karte `k1-achse` in `gu5` („zu Schritt 2“), Mitnehmen und Selbsttest („Verstehen zu Übung 5“).
- **Verstehen:** neue Karte `k1-warum` „Warum Grafiken? Verdichten und auf einen Blick sehen“ (mit Grenze: abgeschnittene Achse). Die Karte `r2` heißt „Die Grammatik einer Grafik“ (Wilkinson 1999, Wickham/ggplot2); Bausteine und die alte Durchklick-Fassung stehen zugeklappt „zum Nachlesen nach Schritt 4“. Umgesetzt über `meta.json` „ersetzungen“, `src/chapter/s04/ReadR.tsx` bleibt unverändert.
- **Begriffe:** neu `grammar-of-graphics`, `aesthetic` („Zuordnung (aes)“) und `geometrie` („Geometrie (geom)“), alle `kapitel: 4`, Karte `r2`.

Zeit für schwache Studierende (Maßstab wie oben):

| Teil | vorher | nachher |
|---|---|---|
| A1 Einstieg lesen (neu) | – | 1–2 |
| A1 Festlegen | 1 | 1 |
| A1 Code `a1v` (mit Lesehinweis) | 5–7 | 5–7 |
| A1 Code `a1n` (nur n) | 5–6 | 5–6 |
| A1 Zum Anfassen `a1-z`, Teil 1 Zuordnung | – | 1–1,5 |
| Teil 2 Geometrie | – | 1–1,5 |
| Teil 3 Ein Baustein mehr, mit der Erklärung der Grammatik | – | 2 |
| A1 Achse deuten (`a1-4`, jetzt Übung 5) | 2 | – |
| A1 Fragen a1a, a1c, a1d | 2–3 | 2–3 |
| **Aufgabe 1** | **15–19** | **18–24** |
| **Aufgabe 2** (unverändert) | **23–29** | **23–29** |
| **Kern gesamt** | **38–48, im Mittel etwa 43** | **41–53, im Mittel etwa 47** |

Kern jetzt: 8 Teile zum Anfassen, 3 Code-Schritte, 6 Fragen (die Achsenfrage ist in Übung 5). Neu gebaut wird im Kern zusätzlich die Grammar of Graphics mit ihren Bausteinen Zuordnung und Geometrie (ein Begriff mit zwei Teilen; `layer` und Pipe gegen Plus waren schon da). Übung 5 wächst von etwa 4–5 auf 6–7 Minuten.
