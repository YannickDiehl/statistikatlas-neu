# Verfahren zum Anfassen: interaktive Visualisierungen in den Aufgaben

Stand 25.11.2026. Gilt für alle 11 Lerneinheiten. Muster: Kapitel 7 (Mittelwerte vergleichen).

## Warum

Nach dem Umbau „Verfahren zuerst“ ist die Reihenfolge intuitiver. Der Dozent will das Verfahren jetzt **greifbar** machen: interaktive Spiele und Visualisierungen, die das Verfahren Schritt für Schritt aufbauen, bei denen man etwas sieht oder selbst einzeichnet – z. B. beim Mittelwertvergleich. **Sie gehören in die Aufgaben**, weil nicht alle Studierenden „Verstehen“ nutzen; wer nur die Aufgaben macht, soll sie trotzdem erleben. Ziel ist tieferes Verständnis.

Bestand: Viele interaktive Bilder gibt es schon (z. B. K07 Stichproben-Maschine, n-Regler, F-Labor; K09 Residuen und Quadrate, drehbare Gerade; K04 Formen-Labor), fast nur in „Verstehen“ und auf Atlas-Seiten; in den Aufgaben von K06, K07, K08, K11 gar keine. Nichts lässt selbst einzeichnen; nichts baut das Verfahren Schritt für Schritt auf.

## Ziele

1. Jede Lerneinheit bekommt **ein zentrales „Verfahren zum Anfassen“** in den Aufgaben, das den Kern des Kapitels (laut Titel) Schritt für Schritt aufbaut.
2. **Dreischritt** in jedem Anfass-Element:
   1. **Erst einzeichnen / schätzen** – die Studierenden legen selbst etwas fest (Mittelwerte markieren, Gerade ziehen, Punkte setzen, Personen einsortieren, Regler stellen).
   2. **Dann aufbauen** – das Verfahren entsteht Klick für Klick (jede Stufe ein Knopf „Weiter“, mit einem Satz, was gerade dazukommt; Fachbegriffe als ⟪Marken⟫-Pendant `<Begriff>`).
   3. **Dann vergleichen** – eigene Schätzung neben dem Ergebnis, mit einem Satz, was daraus folgt.
3. **Platz in den Aufgaben:** direkt nach dem intuitiven Einstieg (meist Aufgabe 1 oder Anfang der Verfahrensaufgabe) als eigener Schritt „Zum Anfassen: …“; dasselbe Element darf in der Verfahrensaufgabe mit weiteren Stufen wiederkommen.
4. Vorhandene interaktive Bilder aus „Verstehen“, die einen Aufgabenschritt genau erklären, werden zusätzlich als Schritt in die Aufgaben geholt (statt nur verlinkt).

## Nicht-Ziele und Anti-Ziele

- Keine Spielerei ohne Verfahrensbezug; kein Punktesystem.
- Keine neuen Analysen über das hinaus, was das Kapitel ohnehin rechnet.
- **Anti-Ziel Lösungsschutz:** Ein Anfass-Element zeigt keine Zahl oder Deutung, die eine Frage derselben oder einer späteren Aufgabe beantwortet, bevor diese Frage beantwortet ist. Lösungen: (a) mit einem kleinen konstruierten Beispiel statt der echten Daten arbeiten, (b) die echte Stufe erst freigeben, wenn die zugehörigen Fragen richtig sind (wie das Aufdecken in K05/K08), oder (c) das Element hinter die Fragen setzen.
- **Anti-Ziel Datenschutz:** Keine ALLBUS-Mikrodaten im Code oder Build. Erlaubt sind Aggregate (Häufigkeiten je Wert und Gruppe, Mittelwerte, SD, n) oder konstruierte Beispiele; alle Zahlen aus den vorhandenen R-Prüfskripten (`sitzungNN-zahlen.R`) bzw. dort ergänzt und geprüft.
- R wird dadurch nicht verdrängt, aber das Anfass-Element ist kein R-Thema (Leitprinzip „Verfahren zuerst“).

## Rahmen

- **Technik:** Aufgabenschritte können schon React-Bausteine zeigen (`art: 'bild'`, `baustein: 'Name'`; `lernpfad/kapitel/kNN/bausteine.tsx` → `BAUSTEINE`). Anfass-Elemente nutzen diesen Weg; ein eigener Schritt-Typ ist nur nötig, wenn ein Haken „ausprobiert“ oder die Kopplung an richtige Antworten es verlangt.
- **Bedienung:** Maus, Touch (iPad, Handy 390 px) und Tastatur. Jede Zeichen-Handlung hat eine Tastatur-Alternative (Pfeiltasten oder Regler) und eine Textfassung des Ergebnisses (`aria-live`), Kontrast und `forced-colors` wie im Rest.
- **Stil:** Farben, Schriften und Formen der bestehenden Bilder (`stil.css`, Figuren der Kapitel); ruhig, keine Animation über 300 ms ohne `prefers-reduced-motion`-Rücksicht.
- Fachbegriffe, Lösungsschutz, Ausführbarkeit (falls R-Code gezeigt wird) und Sprache wie bisher.
- Veröffentlichung erst nach Freigabe des Dozenten.

## Ansätze

- **A: Ein zentrales Anfass-Element je Lerneinheit, in den Aufgaben, plus passende vorhandene Bilder als Aufgabenschritte (gewählt).** Klarer Fokus, vergleichbarer Aufwand je Kapitel, nutzt den Bestand.
- B: Viele kleine Mini-Spiele über alle Schritte verteilt. Verworfen: zersplittert die Aufgaben, hoher Aufwand, wenig Tiefe.
- C: Nur vorhandene Bilder aus „Verstehen“ in die Aufgaben holen. Verworfen: Es fehlen gerade Einzeichnen und schrittweiser Aufbau.

## Ideen je Lerneinheit (Ausgangspunkt, vom Umsetzenden zu prüfen)

| K | Kern | Anfass-Element |
|---|---|---|
| 1 | Datenmatrix, Variable, Codebuch | eine Frage aus dem Fragebogen auswählen → wird Spalte; Befragte als Zeilen anklicken |
| 2 | Fragebogen → Zeile | einen Fragebogen ausfüllen, Antworten wandern als Codes in eine Zeile |
| 3 | Häufigkeitstabelle, Prozentbasis | Befragte in Kategorien einsortieren, Spalten N / Raw % / Valid % / Cum. % wachsen mit; Basis umschalten |
| 4 | Verteilungen zeigen | Verteilung schätzen/skizzieren, dann Histogramm mit verstellbarer Klassenbreite, Box aus Quartilen aufbauen |
| 5 | Kreuztabelle | Personen in Zellen sortieren, Zeilen-/Spaltenprozente bauen sich auf, Prozentpunkte ablesen |
| 6 | Zusammenhangsmaße | Punkte setzen/verschieben, r/ρ live; Paare zählen (konkordant/diskordant) |
| 7 | Mittelwertvergleich | **Muster:** Mittelwerte zweier Gruppen einzeichnen → Verteilungen, Mittelwerte, Abstand, Streuung, Standardfehler → t als „Signal durch Rauschen“; Regler für n |
| 8 | Index | sieben Antworten einer Person geben → Indexwert; Item umpolen; zweite Person |
| 9 | Lineare Regression | Gerade selbst ziehen → Residuen, Quadratsumme, Vergleich mit der Kleinste-Quadrate-Geraden |
| 10 | Multiple Regression | Kontrollieren sichtbar machen: Gruppen getrennt, Brutto- gegen Nettoeffekt als zwei Linien |
| 11 | Logistische Regression | Regler Wahrscheinlichkeit ↔ Odds ↔ Logit; S-Kurve aus Anteilen je Stufe |

## Ablauf

1. K07 als Muster bauen (Mittelwertvergleich), gegenlesen, dem Dozenten im Browser zeigen.
2. Nach Freigabe: übrige Lerneinheiten in Wellen (je Schreiber + unabhängiger Gegenleser), Prüfskripte grün, Browser-Prüfung bei 390/1024/1440 px.
3. Veröffentlichung nach Freigabe.

## Festlegungen nach der Durchsicht (Entscheidungen des Assistenten)

1. **K07: Mischform.** In Aufgabe 1 direkt nach „Erst festlegen“ arbeitet das Anfass-Element mit einem **kleinen Beispiel aus zwei Gruppen** (ohne „fiktiv“-Klammer, einfach „ein Beispiel mit zwei kleinen Gruppen“): einzeichnen → aufbauen (Werte, Mittelwerte, Abstand, Streuung, Überlappung) → vergleichen. So nimmt es keine Antwort zu den echten Daten vorweg. In Aufgabe 2 kommt dasselbe Element mit den **echten Aggregaten** (pt03 nach Abitur: Häufigkeiten je Stufe, Mittelwerte, SD, n – in `sitzung07-zahlen.R` geprüft) wieder und baut weiter bis „Signal durch Rauschen“ (Standardfehler, Regler für n); die Stufe mit dem echten t, p und Intervall wird erst freigegeben, wenn die zugehörigen Fragen von Aufgabe 2 richtig sind (Aufdecken wie K05/K08).
2. **„Erst festlegen“ bleibt** wie es ist (Festlegung zu den echten Daten, Auflösung durch die Engine). Das Einzeichnen im Anfass-Element ist eine eigene, unbewertete Schätzung zum Beispiel – kein Ersatz.
3. **Kein Pflicht-Haken:** Der Anfass-Schritt nutzt die vorhandenen Schrittarten (Baustein im Schritt, „Gelesen und verstanden“ bzw. gleichwertiger Haken). Er zählt wie andere Schritte zum Fortschritt, sperrt aber nichts.
4. **Keine Speicherung** der Zeichnung über ein Neuladen hinaus (höchstens `sessionStorage` in try/catch).
5. Muster für alle Lerneinheiten: dort, wo echte Daten Fragen beantworten würden, dieselbe Mischform (Beispiel zum Einstieg, echte Daten mit Aufdecken später).

## Klassische Darstellung als Anker (Dozent, 25.11.2026)

Jedes Anfass-Element mündet zusätzlich in die **klassische Lehrbuch-Darstellung des Verfahrens** – als Anhaltspunkt, den Studierende aus Büchern und Vorlesung wiedererkennen. Für K07: zwei überlappende Normalverteilungskurven zweier **Subgruppen in einer Gesamtpopulation** (die Gesamtverteilung grau dahinter), mit Mittelwerten und dem Abstand dazwischen; ein Satz, dass die Kurven ein Modell sind und echte Antworten nicht immer normalverteilt sind. Für die anderen Lerneinheiten entsprechend (z. B. Mosaik/gestapelte Balken K05, Punktwolke mit Gerade und Residuen K09, S-Kurve K11, Histogramm/Boxplot K04).

Gemeinsame Bausteine (Stufen-Navigation, ziehbare Marken mit Tastatur, Regler, Aufdecken-Sperre, Textfassung, Gestaltung) liegen zentral unter `lernpfad/react/anfassen/` und werden von allen Kapiteln genutzt.

## Dem Umsetzenden überlassen

- Genaue Gestaltung, Stufen und Texte je Element; ob konstruiertes Beispiel oder echte Aggregate (Lösungsschutz entscheidet).
- Ob ein eigener Schritt-Typ nötig ist; Wiederverwendung vorhandener Komponenten.

## Nativ statt angehängt, kein Selbstzweck (Dozent, 25.11.2026)

Nach der Durchsicht von K07 Aufgabe 2 („wirkt sehr gekünstelt“):

1. **Die Lehrbuch-Darstellung wächst aus dem Aufbau.** Keine eigene Stufe „So zeigen Lehrbücher …“, die das Bild wechselt und danach wieder verlässt. Stattdessen verwandelt sich das bisherige Bild sichtbar in die Lehrbuch-Grafik (Punkte/Balken → Kurve, Zellen → Mosaik, Punktwolke → Gerade mit Residuen), und zwar an der Stelle, an der sie eine Frage des Verfahrens beantwortet. Die folgenden Stufen arbeiten mit diesem Bild weiter.
2. **Jede Interaktion hat einen didaktischen Zweck.** Schätzen, Ziehen, Umschalten, Regler: Jede Handlung muss etwas am Verfahren sichtbar machen, das ohne sie schwerer zu verstehen wäre. Was nur hübsch ist, fällt weg; im Zweifel weniger Stufen.
3. **Prüffrage je Stufe:** Welche Frage zum Verfahren beantwortet diese Stufe, und warum braucht sie dieses Bild bzw. diese Handlung?

## Aufgaben statt Diashow (Dozent, 25.11.2026)

Rückmeldung zum umgebauten K07: Die Form „Weiter klicken, das Bild baut sich selbst auf“ ist „wie Kino, aber keine echte Aufgabe“. Die Studierenden sollen **selbst zuordnen, einzeichnen und benennen** und so **Verantwortung für das bekommen, was sie tun**.

**Entscheidung (Dozent): Variante A mit „Zeig es mir“.**

1. **Jeder Teil ist eine Aufgabe** (`Stufe.aufgabe` im Baukasten): einzeichnen (Marke, Pfeilenden, Bandrand), zuordnen (Personen, Kurven antippen), einstellen und beobachten (Regler plus Auswahl). Was zu tun ist, steht anstelle der Erklärung.
2. **Prüfen mit Toleranz**, Rückmeldung ohne Lösung (Richtung, Anzahl, was fehlt). Nach dem ersten falschen Versuch ein Tipp, nach dem zweiten „Zeig es mir“; der eigene Versuch bleibt im Bild sichtbar.
3. **Weiter erst nach Lösen oder Zeigen.** Danach erscheint die Erklärung (ein Satz, Zahlen) und das Bild der richtigen Lösung neben dem eigenen Versuch.
4. Reine Festlegungen (z. B. eine Schätzung, die erst am Ende aufgelöst wird) bleiben ohne Prüfung.
5. Muster: K07 (Aufgabe 1: Mittelwerte setzen, Unterschied einzeichnen, Band auf eine Standardabweichung, Personen „über Kreuz“ antippen, Kurve zuordnen; Aufgabe 2: Mittelwerte auf echte Balken, Bänder, Kurve zuordnen, Regler ganz links/rechts und Wirkung auf die schmalen Kurven benennen, t schätzen). Die übrigen Lerneinheiten folgen nach Freigabe des Musters.

