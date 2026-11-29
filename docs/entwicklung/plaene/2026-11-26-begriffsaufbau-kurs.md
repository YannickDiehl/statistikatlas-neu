# Begriffsaufbau über den ganzen Kurs: Welche Grundlage wird wann, wo und womit gebaut?

Stand 26.11.2026. Plankonzept zur Durchsicht durch den Dozenten, noch kein Umsetzungsplan. Gelesen wurden alle elf Kapitel des Lernpfads (Ziele, Aufgaben, Elemente „Zum Anfassen“, Verstehen), das Begriffsverzeichnis, die vier Design-Dokumente, der Testbericht zu Kapitel 7, das Audit der übrigen Elemente und der Sitzungsplan. Geändert wurde nichts.

Abkürzungen: K05 = Kapitel 5, A2 = Aufgabe 2, Ü1 = Übungsaufgabe 1, „Teil“ = ein Teil eines Elements „Zum Anfassen“.

## Kurzfassung

1. Der Lernpfad baut das Verfahren jeder Sitzung gut auf, die Grundlagen des Schließens stehen aber bis Kapitel 6 fast nur als Wort im Begriffsverzeichnis und werden erst in Kapitel 7 erarbeitet.
2. Drei Brüche wiegen am schwersten: Die Standardabweichung gilt seit K03 als bekannt und wird dort ausdrücklich übersprungen, p-Wert und Signifikanz stehen in K05 nur in einer Karte in „Verstehen“, und Pearson-r, Streudiagramm und Drittvariable liegen in K06 in der Zusatzaufgabe, obwohl K07 bis K10 sie voraussetzen.
3. Der Plan baut deshalb jeden Begriff einmal im Kern, bevor er gebraucht wird, und frischt ihn danach nur noch auf.
4. Faden Streuung: Mittelwert als Schwerpunkt in K03, Standardabweichung als Band in K04, danach Auffrischen in K06, K07, K09 und K10.
5. Faden Stichprobe: das Wort in K01, schwankende Ergebnisse als Übung in K03, die Testlogik (Welt ohne Zusammenhang, p-Wert, Signifikanz) als neue Kernaufgabe in K05.
6. Kapitel 7 baut dann nur noch Standardfehler, t-Wert und Konfidenzintervall neu statt rund ein Dutzend Begriffe, und sein Kern sinkt von 55 bis 70 Minuten im Testlauf auf etwa 45.
7. Mit dem Maßstab aus dem K07-Test gerechnet, dauert die Pflicht in allen Kapiteln 55 bis 90 Minuten, sodass jedes Kapitel die Teilung in Kern und Übungsaufgaben braucht.
8. Als Budget für 45 Minuten schlägt der Plan höchstens acht Teile zum Anfassen, zwei bis drei Code-Schritte und sechs bis acht Fragen vor.
9. Zu jedem Schlüsselbegriff steht unten eine Aufgabenidee im Stil von K07, und drei Bilder kehren über die Wochen wieder: das Band, die Punkte-Achse der Stichproben und die Skalenniveau-Tafel.
10. Neue Regel: Der Kern einer Sitzung baut nie auf einer Übungsaufgabe einer früheren Sitzung auf.
11. Umgesetzt wird in der Reihenfolge gemeinsame Bausteine, K05, K04, K03, K07 kürzen, K06, K08 bis K11, K02 und K01, grob 30 Arbeitstage.
12. Vorher zu klären sind vor allem vier Punkte: ob das laufende Semester noch erreicht werden soll, ob das Umkodieren in K05 in die Übungen darf, ob die Arbeitsphase 45 oder 60 Minuten hat und welche Zusammenhangsmaße in K06 zum Kern gehören.

---

## 1 Begriffslandkarte

### 1.1 Wer braucht wen? (Abhängigkeiten)

Eingerückt steht, was auf dem Begriff darüber aufbaut. In Klammern steht die Sitzung, in der der Begriff nach diesem Plan im Kern gebaut wird.

**Faden A: Daten und Messen**

- Datenmatrix, Fall, Variable, Wert (K01)
  - Code, Wertelabel, Codebuch (K01, K02)
    - fehlende und gültige Werte (K01) → Prozentbasis (K03)
    - Polung, Umpolen (K02, K08)
    - Skalenniveau (K02)
      - welche Mitte? (K03), welche Grafik und welche Streuung? (K04)
      - welches Zusammenhangsmaß? (K06), welches Modell? (K07, K09, K11)
  - Operationalisierung, Validität (K01) → Item, Konstrukt, Messfehler, Reliabilität (K08)

**Faden B: Eine Variable beschreiben, Streuung**

- Häufigkeit, Anteil, Verteilung (K03)
  - Modus, Median (K03) → Quartile, Box (K04)
  - Mittelwert als Schwerpunkt (K03)
    - Abweichung vom Mittelwert (K03)
      - Standardabweichung als Band (K04)
        - Normalverteilung als Modell: zwei von drei, 95 von 100 (K04, Übung)
        - Pearson-r, gemessen in Standardabweichungen (K06)
        - Unterschied in Standardabweichungen: Effektstärke (K07)
        - Varianz als Quadrat davon (Wort K04, Bild K09) → ANOVA (K07, Übung), R² (K09)
        - typischer Fehler um die Gerade (K09), Beta (K10, Übung)
        - Standardfehler (K07), braucht zusätzlich Faden C

**Faden C: Stichprobe und Zufall**

- Stichprobe, Grundgesamtheit (Wort K01, gebaut K05)
  - Gewichtung: die Stichprobe weicht nach Plan ab (K06)
  - Ergebnisse schwanken von Stichprobe zu Stichprobe (K03 Übung, K05)
    - „Welt ohne Zusammenhang“: erwartete Häufigkeit, Nullhypothese (K05)
      - p-Wert, Signifikanz (K05)
        - Chi-Quadrat als Zahl für den Abstand (K06) → Cramér-V (K06)
        - t-Wert (K07), Sig. in jeder späteren Ausgabe (K09 bis K11)
    - Standardfehler: die Breite des Schwankens (K07)
      - Konfidenzintervall (K07) → Intervalle für B (K09, K10, K11)

**Faden D: Zusammenhang und Modell**

- Gruppen vergleichen im Bild (K04) → Kreuztabelle, Prozentpunkte, AV und UV (K05)
  - „Zusammenhang ist keine Ursache“ (K05) → Drittvariable (K06 Übung) → Kontrollieren (K10)
  - Stärke in einer Zahl: Faustregel nach Cohen (K06)
    - Streudiagramm, Pearson-r (K06)
      - Korrelationsmatrix, Trennschärfe, Cronbachs α (K08)
      - Gerade, Residuum, kleinste Quadrate, R² (K09)
        - mehrere Prädiktoren, Dummy und Referenzgruppe, Interaktion (K10)
        - Wahrscheinlichkeit, Chance (Odds), Logit, Exp(B) (K11)
  - Mittelwerte zweier Gruppen (K07) → mehr als zwei Gruppen: ANOVA (K07, Übung)

### 1.2 Inventar: erste Verwendung, heutige Einführung, Befund

Spalte „heute eingeführt“: **Wort** = nur Antipp-Fenster oder ein Satz, **Karte** = Karte in „Verstehen“, **Aufgabe** = die Studierenden tun etwas damit (Element „Zum Anfassen“ oder Fragen im Kern), **Zusatz** = nur in einer Zusatzaufgabe. „Verzeichnis“ meint das Kapitel, das das Begriffsverzeichnis als Einführung nennt.

| Begriff | setzt voraus | erste Verwendung | heute eingeführt | Befund | Soll |
|---|---|---|---|---|---|
| Datenmatrix, Fall, Variable, Wert | – | K01 A1 | Aufgabe (K01 A1, K02 A1) | in Ordnung | bleibt |
| Code, Wertelabel, Codebuch, Kodieren | Variable | K01 A3, K02 A1 | Aufgabe | in Ordnung | bleibt |
| fehlende Werte, gültige Werte, TNZ | Code | K01 A3 | Aufgabe (K01 A3) | in Ordnung | bleibt, in K03 gebraucht |
| Operationalisierung, Validität | Variable | K01 A1 | Aufgabe (ein Teil „Passt sie?“) | in Ordnung | bleibt, in K08 auffrischen |
| Skalenniveau (nominal, ordinal, metrisch) | Code, Wert | K03 A3 („Welche Mitte passt?“), K06 A2 („Welches Maß?“) | Karte in K02, eine Frage in K02 A4 (Zusatz), Fenster in K03; K06 verweist auf „Sitzung 4“ | **nur Wort und Karte**, Verweise uneinheitlich | K02 Kern, Zuordnungsaufgabe |
| Stichprobe, Grundgesamtheit | Fall | K01 (Ziele), K05 (Karte), K06 A1 | Wort (Verzeichnis K01 und K05); erste Handlung K07 A2 | **Wort lange vor dem Bild** | Wort K01, gebaut K05 |
| Gewichtung | Stichprobe, Anteil | Hinweis „ungewichtet“ ab K03 | K06 A1 mit Code und Bildern in „Verstehen“, ohne Element in der Aufgabe; Verzeichnis nennt K04 | Reihenfolge stimmt, Verzeichnis falsch, kein eigener Aufbau | K06 Kern, kleine Aufgabe |
| absolute, relative, kumulierte Häufigkeit; Prozentbasis | fehlende Werte | K03 A1, A2 | Aufgabe | in Ordnung | bleibt |
| Verteilung, Form, Schiefe | Häufigkeit | K03, K04 | Aufgabe (K04), Histogramm nur Zusatz | in Ordnung | bleibt |
| Modus, Median | Häufigkeit, ordinal | K03 A1 | Aufgabe (sortierte Reihe) | in Ordnung | bleibt |
| Quartil, Interquartilsabstand, Boxplot, Streuung | Median | K04 A4 | Aufgabe | in Ordnung | bleibt |
| Mittelwert | metrisch | K02 (sinnloser Mittelwert von Codes), K03 A3 (abgelesen) | „kennst du aus Methoden Ia“; als Schwerpunkt gebaut erst in K07 A1 Teil 1 | **vier Sitzungen nach der ersten Verwendung gebaut** | K03 Kern („Wippe“) |
| Standardabweichung | Mittelwert, Abweichung | K03 (Spalte SD: „brauchst du in dieser Aufgabe nicht“), K06 A4 (Zusatz), K07 A1 | Verzeichnis K03; K03 und K04 je ein Satz in „Verstehen“ („kennst du aus Methoden Ia“); gebaut in K07 A1 Teil 3 | **gebrochen**: gilt als bekannt, ist es nicht | K04 Kern (Band), K07 frischt auf |
| Varianz | Standardabweichung | K07 A2 (Zeile „Equal variances“), K07 Ü3, K09 (R², Fehlervarianz) | Wort in einem „?“-Fenster in K07 und im Infotext von Ü3; im Verzeichnis „Korrigierte Stichprobenvarianz“ | **nur Wort**, abschreckender Name | Wort in K04, Bild in K09 A2 |
| Normalverteilung | Verteilung, Mittelwert, Standardabweichung | K07 A1 Teil 5 | Aufgabe in K07 (Kurve zuordnen) | Reihenfolge stimmt, aber zusätzliche Last in K07 | K04 Übung, K07 frischt auf |
| Kreuztabelle, Zeilen- und Spaltenprozente, Prozentpunkte | Anteil, Prozentbasis | K05 A1 bis A3 | Aufgabe | in Ordnung | bleibt |
| AV und UV | Variable | K05 | „aus der Vorlesung“; Text | zu prüfen (Frage 8) | K05, ein Satz mit „Kurz gesagt“ |
| Zusammenhang, Kausalität | Kreuztabelle | K05 A3 | Aufgabe (Deutungsfragen) | in Ordnung | bleibt |
| erwartete Häufigkeit | Kreuztabelle, Anteil | K05 A1, Frage 5 („wären etwa 45 zu erwarten“) | Verzeichnis K06; Fenster und Karte in K06 | **Idee vor dem Begriff benutzt** | K05 Kern benennen |
| Nullhypothese | Stichprobe, Zufall | K05 sinngemäß in der Karte; K07 A2 als Nebensatz | Wort (Verzeichnis K07); keine Handlung | **nur Wort** (auch laut K07-Test) | K05 Kern |
| p-Wert, Signifikanz | Nullhypothese, Schwanken | K05 (Karte), K06 A3 („lässt du heute links liegen“), K07 A2 („kennst du aus Sitzung 5“) | Karte im Überblick von K05 und ein Tipp „Erweitern“ | **gebrochen**: K07 beruft sich auf K05, dort steht es nicht in den Aufgaben | K05 Kern |
| Chi-Quadrat | erwartete Häufigkeit, p-Wert | K05 (Karte), K06 A2 (für Cramér-V) | „Wiederholung aus der Vorlesung“; Karte K05, Fenster und Bild K06 | **nur Wort und Karte** | Testlogik K05, Maßzahl K06 |
| Phi, Cramér-V; Gamma, Tau-b | Chi-Quadrat; ordinal | K06 A2, A3 | Aufgabe (A3 mit Element, A2 ohne) | in Ordnung, aber viel für eine Sitzung | V im Kern, Gamma und Tau-b siehe Frage 4 |
| Faustregel nach Cohen, Effektstärke | Zusammenhangsmaß | K06 A2, K07 A2 | Aufgabe (Lineal), K07 abgelesen | in Ordnung | bleibt |
| Streudiagramm, Pearson-r | Mittelwert, Standardabweichung | K06 A4 | **Zusatz** (dort mit Element) | **gebrochen**: K07 Ü4, K08 A2 und K09 A1 setzen r voraus | K06 Kern |
| Drittvariable | Zusammenhang | K06 A4, K07 (Plenum), K10 | **Zusatz** | Kern von K10 verweist auf einen Zusatz | K06 Übung, K10 baut selbst |
| schwankende Ergebnisse, Stichprobenverteilung | Stichprobe | K05 (Ziel „kleine Gruppen, wackelige Prozent“), K07 A2 Teil 2 | Aufgabe in K07 („Stichproben ziehen“) | gut gebaut, aber zu spät | K03 Übung, K05 Kern |
| Standardfehler | Standardabweichung, Schwanken | K07 A2 Teil 2 und 3 | Aufgabe | gut, Teil 3 überladen (K07-Test) | bleibt in K07 |
| t-Wert, t-Test | Standardfehler, Nullhypothese | K07 A2 Teil 4 | Aufgabe | in Ordnung | bleibt |
| Konfidenzintervall | Standardfehler | K07 A2 Teil 5; stark genutzt in K10 A2 und A4 | Aufgabe | in Ordnung | bleibt in K07 (Frage 6) |
| Welch, Varianzhomogenität, Faustregel zur Streuung | Varianz | K07 A2 (Zeile lesen), K07 Ü2; K09 A3 („Faustregel aus Sitzung 7“) | Übung | **Kern von K09 baut auf einer Übung** | K09 A3 wird selbst Übung |
| ANOVA, F, Tukey, η² | Varianz, t-Test | K07 Ü3 | Übung mit Element | in Ordnung | bleibt Übung (Frage 5) |
| Korrelationsmatrix | Pearson-r | K07 Ü4; K08 A2 („kennst du aus Sitzung 7“) | Übung | **Kern von K08 baut auf einer Übung** | K08 A2 baut sie selbst |
| Item, Konstrukt, Messfehler, Mittelwertindex | Mittelwert, Validität | K08 A1 | Aufgabe; „Messfehler kennst du aus der Vorlesung“ | in Ordnung | bleibt |
| Reliabilität, Cronbachs α, Trennschärfe | Pearson-r | K08 A2 | Code und Lesen, Bild erst nach den Fragen | **ohne eigenen Aufbau** | K08 Kern, Element |
| Umpolen | Polung | K05 A4 (Zusatz), K06 A3, K08 A3 | Aufgabe in K08 | in Ordnung | K08, ein Teil im Kern |
| Gerade, Konstante, Steigung, Residuum, kleinste Quadrate | Streudiagramm, Mittelwert | K09 A1 | Aufgabe (stärkstes Element im Audit) | in Ordnung | bleibt |
| R², Standardfehler der Schätzung | Standardabweichung, Varianz | K09 A2 | Aufgabe | setzt die Standardabweichung voraus | bleibt, knüpft an das Band an |
| Dummy, Referenzgruppe | Mittelwert, Gerade | K05 (Gruppen bilden), K10 A2 | K10 nur Code und Lesen | **ohne eigenen Aufbau** | K10 Kern, Element |
| Kontrollvariable, Brutto und Netto | Gerade, Drittvariable | K10 A1 | Aufgabe | in Ordnung | bleibt |
| Beta | Standardabweichung | K09 (Spalte), K10 A3 | Wort | gering | K10 Übung |
| Interaktion | mehrere Prädiktoren | K10 A4 | Zusatz | in Ordnung | bleibt Übung |
| Wahrscheinlichkeit | Anteil | K07 (p-Wert), K11 durchgehend | **fehlt im Verzeichnis** | Lücke | Verzeichnis, K05 („von 100 Stichproben“) |
| Chance (Odds), Logit, Exp(B) | Anteil, Gerade | K11 A1, A2 | Aufgabe (A1), A2 nur Code | in Ordnung | bleibt, A2 bekommt einen Teil |
| vorhergesagte Wahrscheinlichkeit, AME, Güte des Modells | Logit | K11 A3, A4 | Aufgabe und Zusatz | in Ordnung | Übung |

**Was die Tabelle zeigt.** Die beschreibenden Begriffe und die Verfahren selbst sind in Ordnung. Gebrochen ist die Reihe dort, wo ein Begriff als „Wiederholung“ gilt. Der alte Sitzungsplan führt Lage- und Streumaße, Stichprobe und Grundgesamtheit, den Chi-Quadrat-Test, die Normalverteilung und die Reliabilität als Wiederholung. Der Lernpfad hat diese Etiketten übernommen („kennst du aus Methoden Ia“, „aus der Vorlesung“). Nach Auskunft des Dozenten trägt das mindestens bei der Standardabweichung nicht.

---

## 2 Ist-Analyse je Sitzung

### 2.1 Wie die Zeit geschätzt ist

Gemessen ist nur K07, und zwar in einem Testlauf ohne Studierende: Aufgabe 1 etwa 21 bis 28 Minuten, Aufgabe 2 etwa 30 bis 42, zusammen 55 bis 70. Daraus ergibt sich ein Maßstab je Baustein:

| Baustein | Minuten |
|---|---|
| „Erst festlegen“ | 1 |
| ein Teil „Zum Anfassen“ als echte Aufgabe | 3 (leicht 1 bis 2, neuer Begriff 4 bis 6) |
| eine Stufe eines alten Elements zum Durchklicken | 1 |
| ein Code-Schritt (Vorlage ins Journal, ausführen, Ausgabe lesen) | 5 |
| ein Lese- oder Deutungsschritt | 2 |
| eine Frage | 1 |
| ein Bericht im Journal | 5 |

Mit diesem Maßstab kommt K07 auf 63 Minuten, also mitten in den Bereich des Testlaufs. Die folgenden Zahlen sind mit demselben Maßstab gerechnet. Sie sind Schätzungen, keine Messungen. Die älteren Pläne der Kapitel nennen 38 bis 43 Minuten; sie stammen aus der Zeit vor den Elementen „Zum Anfassen“.

Die Folien von Sitzung 5 planen für den Lernpfad 38 Minuten (Minute 37 bis 75).

### 2.2 Übersicht

| K | Titel | neue Begriffe laut Verzeichnis | Pflicht heute, geschätzt | setzt voraus, was nicht gebaut ist | Hauptbefund |
|---|---|---|---|---|---|
| 01 | Einstieg | 23 | rund 80 Min. | – | zu lang, viel Einrichtung; Stichprobe nur als Wort |
| 02 | Vom Fragebogen zum Datensatz | 12 | rund 60 Min. | – | Skalenniveau nur als Karte |
| 03 | Erste Auszählung | 12 | rund 80 Min. | Mittelwert, Median („Methoden Ia“) | Standardabweichung übersprungen; Mittelwert nur abgelesen |
| 04 | Daten sehen | 15 | rund 55 Min. | Standardabweichung (ein Satz) | Streuung nur über Box und Spannweite |
| 05 | Kreuztabellen | 16 | rund 80 Min. | AV und UV, Chi-Quadrat („Vorlesung“) | Test, p-Wert und Signifikanz nur als Karte |
| 06 | Gewichtung und Zusammenhang | 16 | rund 60 Min. | Chi-Quadrat, Skalenniveau | r und Drittvariable nur im Zusatz; p-Wert übersprungen |
| 07 | Mittelwerte vergleichen | 19 | 55 bis 70 Min. (Testlauf) | Standardabweichung, p-Wert, r | baut rund ein Dutzend Begriffe in einer Sitzung |
| 08 | Index und Skala | 11 | rund 75 Min. | r (K06 Zusatz), Korrelationsmatrix (K07 Ü4) | α ohne eigenen Aufbau |
| 09 | Lineare Regression | 13 | rund 75 Min. | Standardabweichung, r, Streudiagramm, Faustregel (K07 Ü2) | stark gebaut, aber auf wackeligem Fundament |
| 10 | Regression vertiefen | 10 | rund 80 Min. | Konfidenzintervall, Drittvariable (K06 Zusatz), Dummy | Dummy ohne Aufbau; Intervall stark genutzt |
| 11 | Logistische Regression | 17 | rund 85 Min. | Wahrscheinlichkeit (nirgends eingeführt), Sig., Intervall | viele Begriffe, vier Code-Schritte allein in A1 |

### 2.3 Anmerkungen je Sitzung

**K01 Einstieg.** Die Begriffe der Datenmatrix und der fehlenden Werte sind gut gebaut. Die Pflicht ist mit drei Aufgaben, zehn Schritten in R und der Einrichtung von R deutlich länger als eine Arbeitsphase. Laut den Notizen zur Seminarplanung lief sie tatsächlich über zwei Sitzungen und als Hausaufgabe. „Stichprobe“ steht im Verzeichnis, wird aber nur genannt.

**K02 Vom Fragebogen zum Datensatz.** Kodieren und fehlende Werte nach ihrem Grund sind gut gebaut. Das Skalenniveau entscheidet später zweimal über das Vorgehen (K03: welche Mitte, K06: welches Maß). Es steht aber nur in einer aufklappbaren Karte und in einer Frage der Zusatzaufgabe.

**K03 Erste Auszählung.** Häufigkeitstabelle und Prozentbasis sind der Kern und gut gebaut. Drei Pflichtaufgaben mit zwanzig Fragen sprengen die Zeit. Der Mittelwert wird nur aus der Ausgabe abgelesen. Zur Spalte SD heißt es in der Aufgabe, man brauche sie nicht; „Verstehen“ sagt dazu „kennst du aus Methoden Ia“. Im Verzeichnis gilt die Standardabweichung trotzdem als in K03 eingeführt.

**K04 Daten sehen.** Streuung wird über Spannweite, Quartile und Box gebaut, und das gut. Der Mittelwert im Bild und die Standardabweichung fehlen in den Aufgaben. Das Histogramm ist nur Zusatz. Mit zwei Pflichtaufgaben ist K04 das Kapitel mit dem meisten Platz.

**K05 Kreuztabellen.** Die Tabelle selbst, die Prozentbasen und die Prozentpunkte sind gut gebaut. Aufgabe 3 ist mit elf Schritten sehr lang; ein großer Teil davon ist das Umkodieren. Der Chi-Quadrat-Test steht als Tipp unter „Erweitern“ und als Karte im Überblick. Dort werden Stichprobe, Grundgesamtheit, p-Wert und Signifikanz in einem Absatz erklärt. Das Ziel „warum kleine Gruppen wackelige Prozent liefern“ hat keine eigene Aufgabe. Frage 5 von Aufgabe 1 benutzt schon die Idee der erwarteten Häufigkeit, ohne sie zu benennen.

**K06 Gewichtung und Zusammenhang.** Sechzehn neue Begriffe, darunter sechs Maße. Gewichtung und Cramér-V haben in den Aufgaben kein Element zum Anfassen; Gamma und Tau-b haben eines mit zehn Stufen. Das für den weiteren Kurs wichtigste Maß, Pearson-r, liegt samt Streudiagramm und Drittvariable in der Zusatzaufgabe. Den p-Wert sollen die Studierenden hier ausdrücklich überlesen.

**K07 Mittelwerte vergleichen.** Das Musterkapitel. Der Testbericht nennt den Kern didaktisch stark, aber zu lang und zu dicht. Neu gebaut werden in einer Sitzung: Standardabweichung, das Ziehen von Stichproben, Standardfehler, Nullhypothese, t-Wert, Konfidenzintervall, die Normalverteilung als Modell und die Effektstärke; dazu als Wort Varianz und Welch. Schwach sind laut Bericht der Einstieg in die Standardabweichung und die Nullhypothese, die niemand anwenden muss.

**K08 Index und Skala.** Der Index ist gut gebaut. Die Reliabilität wird nur an der Ausgabe gelesen; das Bild kommt nach den Fragen. Trennschärfe und α sind Korrelationen. Das Kapitel setzt r aus der Zusatzaufgabe von K06 und die Korrelationsmatrix aus Übung 4 von K07 voraus.

**K09 Lineare Regression.** Zwei sehr gute Elemente (Gerade ziehen, Güte gegen den Mittelwert). Aufgabe 2 vergleicht den typischen Fehler der Geraden mit der Standardabweichung und spricht vom „erklärten Varianzanteil“. Beides setzt Faden B voraus. Aufgabe 3 stützt sich auf eine Faustregel aus einer Übung von K07.

**K10 Regression vertiefen.** Das Kontrollieren ist gut gebaut. Dummy und Referenzgruppe werden nur gerechnet und gelesen. Das Konfidenzintervall wird in Aufgabe 2 und 4 zum Deuten gebraucht („kennst du aus Sitzung 7“). Drei lange Pflichtaufgaben mit Bericht.

**K11 Logistische Regression.** Siebzehn neue Begriffe. Aufgabe 1 hat ein Element mit acht Stufen und vier Code-Schritten. „Wahrscheinlichkeit“ trägt das ganze Kapitel, steht aber nicht im Verzeichnis und wird nirgends eingeführt.

---

## 3 Soll-Plan je Sitzung

### 3.1 Grundsätze

1. **Ein Begriff wird einmal im Kern gebaut, bevor er gebraucht wird.** Danach wird er nur noch aufgefrischt: ein Satz, ein bekanntes Bild, höchstens eine Frage.
2. **Der Kern baut nie auf einer Übungsaufgabe auf.** Was eine spätere Sitzung im Kern braucht, steht vorher in einem Kern. Das gilt, solange Übungsaufgaben freiwillig sind (Frage 9).
3. **Budget für 45 Minuten:** höchstens acht Teile zum Anfassen, zwei bis drei Code-Schritte, sechs bis acht Fragen, höchstens drei bis vier neu gebaute Begriffe.
4. **Drei Bilder kehren wieder**, damit Auffrischen wirklich schnell geht:
   - **Das Band.** Um den Mittelwert in K04 (Standardabweichung), um den Unterschied in K07 (Standardfehler), um die Gerade in K09 (typischer Fehler).
   - **Die Punkte-Achse.** Jede gezogene Stichprobe ist ein Punkt. In K03 ist der Punkt ein Anteil, in K05 ein Unterschied in Prozentpunkten, in K07 ein Unterschied zweier Mittelwerte.
   - **Die Skalenniveau-Tafel.** Drei Spalten (nominal, ordinal, metrisch). In K02 entsteht sie, in K03 kommt die Zeile „welche Mitte“, in K04 „welche Grafik, welche Streuung“, in K06 „welches Zusammenhangsmaß“ dazu.
5. Alle Elemente arbeiten mit Aggregaten aus dem ALLBUS oder mit erkennbar konstruierten kleinen Beispielen. Gezogene Stichproben stammen aus Verteilungen, nie aus einzelnen Befragten.
6. Wo ein Element eine Zahl zeigt, nach der eine Frage fragt, öffnet es sich erst nach dieser Frage (wie in K07).

### 3.2 Der Spiralplan auf einen Blick

W = als Wort oder Schätzfrage angelegt, **B** = im Kern gebaut, a = aufgefrischt, Ü = Übungsaufgabe.

| Grundlage | K01 | K02 | K03 | K04 | K05 | K06 | K07 | K08 | K09 | K10 | K11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Skalenniveau | | **B** | a | a | | a | a | | a | | a |
| Mittelwert | | W | **B** | a | | | a | a | a | | |
| Abweichung, Standardabweichung | | | W | **B** | | a | a | | a | Ü | |
| Normalverteilung | | | | Ü | | | a | | | | |
| Varianz | | | | W | | | W, Ü | | **B** | | a |
| Stichprobe, Grundgesamtheit | W | | Ü | | **B** | a | a | | | | |
| Ergebnisse schwanken | | | Ü | | **B** | | a | | a | a | |
| erwartete Häufigkeit, Nullhypothese | | | | | **B** | a | a | | | | |
| p-Wert, Signifikanz | | | | | **B** | a | a | | a | a | a |
| Chi-Quadrat als Zahl | | | | | W | **B** | | | | | Ü |
| Gewichtung | | | W | W | W | **B** | a | a | a | a | a |
| „Wie stark?“ (Effektstärke) | | | | | W | **B** | a | | a | | |
| Streudiagramm, Pearson-r | | | | | | **B** | Ü | a | a | | |
| Standardfehler | | | | | | | **B** | | a | a | |
| Konfidenzintervall | | | | | | | **B** | | a | a | a |
| keine Ursache, Drittvariable | | | | | **B** | Ü | a | | a | **B** | |
| Dummy (0 und 1) | | | | | W | | | | | **B** | a |
| Wahrscheinlichkeit | | | | | W | | a | | | | **B** |

### 3.3 K01 Einstieg

| | |
|---|---|
| **Kern, neu gebaut** | Datenmatrix, Fall, Variable (A1). Gültig, keine Antwort, nicht gefragt (Element aus A3). |
| **Kern, als Wort angelegt** | Stichprobe und Grundgesamtheit, mit einer Schätzfrage. |
| **In die Übungsaufgaben** | Idee 3 und 4 der Variablensuche, das Codebuch in RStudio, „Die Variable beschreiben“, „Reparieren“. |
| **Zeit** | etwa 45 Minuten ohne die Einrichtung von R. |

**Aufgabenidee „Für wen stehen 5.246 Befragte?“** (ein Teil in A1, 2 Minuten)

- Was die Studierenden tun: Sie schätzen mit einem Regler, für wie viele Erwachsene in Deutschland der ALLBUS stehen soll.
- Was geprüft wird: nichts, es ist eine Festlegung. Die Auflösung nennt die Größenordnung und rechnet vor, für wie viele Menschen eine befragte Person etwa steht.
- Lehrbuch-Bild: die Datenmatrix aus dem Element davor wird zum kleinen Kasten in einem großen Kasten (Stichprobe in der Grundgesamtheit). Dasselbe Bild trägt später K05 und K06.
- Warum kein Selbstzweck: Der Satz „Die Zahlen gelten zuerst für die Befragten“ steht schon in den Zielen von K01. Mit dem Bild bekommt er einen Gegenstand. Wer in Methoden Ia 30 Blobs gezogen hat, erkennt die Lage wieder.

### 3.4 K02 Vom Fragebogen zum Datensatz

| | |
|---|---|
| **Kern, neu gebaut** | Kodieren mit dem Codebuch, Polung (A1). Fehlende Werte nach ihrem Grund (A3, gekürzt). **Skalenniveau** (neu als Aufgabe). |
| **Nur aufgefrischt** | Datenmatrix, Fall, Variable (aus K01). |
| **In die Übungsaufgaben** | „Wer hat auf Papier geantwortet?“ (Fälle auswählen), Datentypen, der Vergleich mit allen Befragten. |
| **Zeit** | etwa 45 Minuten. |

**Aufgabenidee „Name, Reihenfolge oder Zahl?“** (letzter Teil des Elements in A1, ersetzt den Leseschritt „Menge oder Name?“)

- Was die Studierenden tun: Sie ordnen sechs Fragen des ALLBUS drei Feldern zu, etwa Wahlabsicht, politisches Interesse, Alter, Kennnummer, Lebenszufriedenheit, Erhebungsweg. Zwei Leitfragen helfen: Haben die Codes eine Reihenfolge? Bedeuten gleiche Abstände überall gleich viel?
- Was geprüft wird: jede Zuordnung. Rückmeldung nennt die Leitfrage, an der es hakt. Nach dem zweiten Versuch „Zeig es mir“.
- Lehrbuch-Bild: Aus den drei Feldern wird die Tafel der Skalenniveaus mit der ersten Zeile „zählen, ordnen, rechnen: was geht?“. Die Tafel kommt in K03, K04 und K06 wieder und wächst dort um je eine Zeile.
- Warum kein Selbstzweck: K03 fragt „Welche Mitte passt?“ und K06 „Welches Maß passt?“. Beide Entscheidungen setzen genau diese Zuordnung voraus.
- Daten: nur Namen und Antwortskalen der Fragen, keine Zahlen.

### 3.5 K03 Erste Auszählung

| | |
|---|---|
| **Kern, neu gebaut** | Absolute, relative und kumulierte Häufigkeit, Modus, Median (A1). Prozentbasis (A2). **Mittelwert als Schwerpunkt, Abweichung** (A3, neu als kurzes Element). |
| **Nur aufgefrischt** | Fehlende und gültige Werte (K01), Skalenniveau (K02, die Tafel bekommt die Zeile „welche Mitte“). |
| **In die Übungsaufgaben** | Zwei Kategorien zusammenfassen und der Deutungssatz (aus A1). Die eigene Prozentbasis rechnen und der Zeitungssatz (aus A2). „Wie lange dauert Arbeitslosigkeit?“ mit Kennwerten und fehlenden Werten (bisher A3). „Wie viele liegen über dem Mittelwert?“ (bisher A4). **Neu:** „Dieselbe Frage, 30 andere Befragte“. |
| **Zeit** | A1 etwa 22, A2 etwa 15, A3 etwa 8 Minuten. |

Zu streichen ist der Satz, die Spalte SD brauche man nicht, und die Aussage, die Standardabweichung sei aus Methoden Ia bekannt. Ersatz: „SD liest du in Sitzung 4.“

**Aufgabenidee „Die Wippe“** (A3, zwei Teile)

- Teil 1, was die Studierenden tun: Zehn Antworten liegen als Punkte auf einer Achse. Sie ziehen eine Marke dorthin, wo die Punkte im Gleichgewicht wären. Geprüft wird die Lage mit Toleranz; der Tipp zeigt die Abstände links und rechts als Pfeile.
- Nach dem Prüfen: Die Pfeile bleiben stehen. Ein Satz benennt sie als **Abweichungen** vom Mittelwert; kurz gesagt: wie weit jede Person vom Mittelwert entfernt liegt. Links und rechts sind sie zusammen gleich lang.
- Teil 2: Eine Person rutscht weit nach rechts (ein Ausreißer). Die Studierenden wählen, was sich bewegt: der Mittelwert, der Median, beide oder keiner. Dann ziehen sie die Marke nach.
- Lehrbuch-Bild: Punkte auf der Achse mit Mittelwert und Median als zwei Strichen. Daraus wird in K04 das Histogramm mit Box und Band.
- Warum kein Selbstzweck: Die Abweichung ist der Baustein für Standardabweichung (K04), Residuum (K09) und Varianz. Teil 2 beantwortet die Leitfrage der bisherigen Aufgabe 3, welche Zahl das Typische ehrlich beschreibt.
- Daten: konstruiertes Beispiel. Das Element aus K07 A1 Teil 1 kann fast unverändert umziehen.

**Aufgabenidee „Dieselbe Frage, 30 andere Befragte“** (Übungsaufgabe, etwa 10 Minuten)

- Was die Studierenden tun: Aus der Verteilung einer Frage aus A1 ziehen sie Stichproben von 30 Personen. Der Anteil jeder Stichprobe landet als Punkt auf einer Achse. Erst einzeln, dann vierzig auf einmal. Danach stellen sie die Größe auf 1.000.
- Was geprüft wird: Sie ziehen zwei Grenzen so, dass fast alle Punkte dazwischen liegen (geprüft am Anteil der Punkte), einmal für 30 und einmal für 1.000. Danach wählen sie aus: Mit mehr Befragten werden die Grenzen enger, weiter oder bleiben gleich.
- Lehrbuch-Bild: Die Punkte-Achse. Sie ist in K05 und K07 die Arbeitsfläche.
- Warum kein Selbstzweck: Die Aufgabe beantwortet die Frage „Für wen gilt meine Prozentzahl, und wie genau?“. Sie knüpft an die 30 Blobs aus Methoden Ia an (Auswertung von Hand 5,8, wahrer Wert 5,9).
- Daten: nur die Häufigkeiten der Antworten, gewichtet oder ungewichtet wie in A1.

### 3.6 K04 Daten sehen

| | |
|---|---|
| **Kern, neu gebaut** | Verteilung im Balkendiagramm lesen, ehrliche Achse (A1). Quartile und Box (A4). **Standardabweichung als Band** (neu in A4). |
| **Nur aufgefrischt** | Median (K03), Mittelwert und Abweichung (K03), Skalenniveau (Tafel: welche Grafik, welche Streuung). |
| **In die Übungsaufgaben** | Formen zuordnen (bisher A2). Histogramm und Klassenbreite (bisher A3). Hineinzoomen gegen Abschneiden und der Bericht (aus A4). **Neu:** „Zwei von drei, 95 von 100“. |
| **Zeit** | A1 etwa 12, A4 etwa 32 Minuten. |

**Aufgabenidee „Box und Band“** (A4, das bestehende Element wird um zwei Teile ergänzt und von sieben Stufen auf fünf Aufgaben gekürzt)

- Teil 1 und 2 (vorhanden, als Aufgaben gefasst): Die Studierenden setzen den Median und die beiden Quartile auf das Histogramm. Geprüft wird die Lage. Danach steht die Box unter dem Histogramm: die mittlere Hälfte.
- Teil 3 (neu): Sie setzen zusätzlich die Marke für den Mittelwert, wie in K03.
- Teil 4 (neu): „Wie weit liegen die Antworten typischerweise vom Mittelwert entfernt? Zieh das Band so breit, dass etwa zwei von drei Befragten darin liegen.“ Geprüft wird der Anteil im Band, wie beim Stichprobenziehen in K07. Der Tipp zählt mit („In deinem Band liegen 9 von 10, das sind zu viele“). Danach erst fällt der Name: Die halbe Breite heißt **Standardabweichung**; kurz gesagt: der typische Abstand vom Mittelwert.
- Teil 5 (neu): Dieselbe Aufgabe an einer schiefen Verteilung. Die Studierenden wählen aus, was sich durch die wenigen sehr hohen Werte stärker ändert: die Box oder das Band.
- Lehrbuch-Bild: Histogramm, darunter Box und Band. Es entsteht aus dem Histogramm, das schon da ist, und bleibt Arbeitsfläche bis zum Schluss.
- Warum kein Selbstzweck: „Wie stark streuen die Antworten?“ ist ein Lernziel von K04. Bisher gibt das Kapitel darauf nur die Antwort der Box. Das Band ist die zweite Antwort und die, mit der K06, K07, K09 und K10 weiterrechnen. Teil 5 beantwortet, wann welche Antwort passt.
- Im Code-Schritt danach lesen die Studierenden zum ersten Mal die Spalte SD, je Gruppe.
- Daten: die Häufigkeiten je Klasse, die K04 schon nutzt. Der Fehler aus dem K07-Test ist damit behoben: Die Regel „zwei von drei“ steht im Auftrag, nicht erst in der Auflösung.

**Aufgabenidee „Zwei von drei, 95 von 100“** (Übungsaufgabe, etwa 8 Minuten)

- Was die Studierenden tun: Über eine symmetrische Verteilung legen sie eine Glockenkurve, indem sie Mitte und Breite einstellen. Dann verdoppeln sie das Band und zählen, wie viele Befragte jetzt darin liegen.
- Was geprüft wird: Mitte und Breite der Kurve mit Toleranz; die Auswahl „etwa 95 von 100“.
- Lehrbuch-Bild: die **Normalverteilung** als Modell über dem Histogramm. Ein Satz sagt, wo echte Antworten davon abweichen.
- Warum kein Selbstzweck: K07 nutzt die Kurven als Modell der Gruppen und das doppelte Band für das Konfidenzintervall. Wer die Übung gemacht hat, erkennt beides wieder. Der Kern von K07 kommt aber auch ohne sie aus.

Das Wort **Varianz** fällt in K04 nur in „Verstehen“, in der Karte zur Rechenweise: Abweichungen quadrieren und mitteln ergibt die Varianz, die Wurzel daraus die Standardabweichung.

### 3.7 K05 Kreuztabellen

| | |
|---|---|
| **Kern, neu gebaut** | Kreuztabelle, Zellen und Ränder, **erwartete Häufigkeit** (A1). Zeilenprozente, Prozentpunkte (A2, zusammengelegt mit dem Vergleichsteil der bisherigen A3). **Stichprobe und Grundgesamtheit, schwankende Ergebnisse, Nullhypothese, p-Wert, Signifikanz** (neue A3). |
| **Nur aufgefrischt** | Prozentbasis (K03), fehlende Werte. |
| **In die Übungsaufgaben** | Ü1 „Gruppen bilden“ (das Umkodieren, bisher A3 Schritt 2 bis 6). Ü2 „Stimmt die 87 %?“ (eine Zelle, drei Basen). Ü3 „Den Bericht schreiben“. Ü4 „Gegenprobe mit einer umgedrehten Aussage“ (bisher A4). |
| **Zeit** | A1 etwa 13, A2 etwa 14, A3 etwa 18 Minuten. Knapp. |

Das Umkodieren bleibt Stoff der Sitzung: Die Folien führen es im Input mit Mittippen ein. Im Lernpfad steht es dann als Übung, in der Kernaufgabe sind die Gruppen vorbereitet (wie heute schon in A1).

**Aufgabenidee „Zufall oder Zusammenhang?“** (neue A3, drei Teile im Kern, ein vierter als Übung)

Ausgangsbild ist das Bild aus A2: zwei Balken, Misstrauende und Übrige, jeweils mit dem Anteil der Nichtwählenden.

- Teil 1, „Eine Welt ohne Zusammenhang“. Was die Studierenden tun: Sie stellen beide Balken so ein, wie sie aussähen, wenn Misstrauen und Nichtwahl nichts miteinander zu tun hätten. Geprüft wird, ob beide Gruppen denselben Anteil haben, nämlich den aller Befragten. Danach fallen die Namen: Das sind die **erwarteten Häufigkeiten**, und die Annahme „kein Zusammenhang“ heißt **Nullhypothese**. Die Frage aus A1 („wären etwa 45 zu erwarten“) bekommt damit ihren Begriff.
- Teil 2, „Was der Zufall allein schafft“. Aus dieser Welt ziehen sie Stichproben: je 100 Misstrauende und 100 Übrige. Der Unterschied in Prozentpunkten landet als Punkt auf einer Achse um die 0. Erst einzeln, dann vierzig auf einmal. Aufgabe: zwei Grenzen so ziehen, dass etwa 95 von 100 Punkten dazwischen liegen. Geprüft wird der Anteil der Punkte.
- Teil 3, „Wo liegt unsere Tabelle?“. Die Gruppengröße springt auf die der echten Tabelle, die Punkte rücken eng zusammen. Der echte Unterschied erscheint als Marke. Die Studierenden zählen und wählen aus: Wie viele von 100 Zufallsstichproben zeigen einen mindestens so großen Unterschied? Diese Zahl heißt **p-Wert**; kurz gesagt: wie oft der Zufall allein so etwas schafft. Liegt sie unter 5 von 100, nennt man den Unterschied **signifikant**.
- Teil 4 (Übung oder „Wenn du Zeit hast“): Sie schieben die Gruppengröße nach unten und suchen die kleinste, bei der derselbe Unterschied noch außerhalb der Grenzen liegt. Das beantwortet das Lernziel „warum kleine Gruppen wackelige Prozent liefern“.
- Lehrbuch-Bild: Die Punkte werden in Teil 3 zur glatten Kurve mit zwei markierten Rändern. Das ist das Bild, mit dem Lehrbücher einen Test zeigen. Es entsteht aus den eigenen Punkten und bleibt Arbeitsfläche für Teil 4.
- Danach in R: der Chi-Quadrat-Test für dieselbe Tabelle. Die Studierenden lesen p ab. Eine Frage prüft die Deutung, mit dem Ablenker „Mit über 99 % Wahrscheinlichkeit gibt es einen Zusammenhang“.
- Warum kein Selbstzweck: Jeder Teil beantwortet einen Schritt des Tests. Wie sähe „kein Zusammenhang“ aus? Wie viel Unterschied macht der Zufall? Wo liegt unser Ergebnis? Ab wann gilt es? Ohne das Ziehen bleibt der p-Wert ein Satz, den man auswendig lernt.
- Daten: nur die vier Zellen der Tabelle aus A1 (127 von 1.956 und 19 von 829). Die Stichproben kommen aus einem Zufallsgenerator mit festem Startwert, wie in K07. Das Element öffnet sich erst, wenn die Fragen von A2 beantwortet sind.

Das Chi-Quadrat als Zahl (Abstand zwischen beobachtet und erwartet, über alle Zellen) wird in K05 nur genannt. Gebaut wird es in K06, wo Cramér-V es braucht.

### 3.8 K06 Gewichtung und Zusammenhang

| | |
|---|---|
| **Kern, neu gebaut** | Gewichtung (A1, mit kleinem Element). **Chi-Quadrat als Zahl**, Cramér-V, Faustregel nach Cohen (A2, mit Element). **Streudiagramm und Pearson-r** (neu im Kern, bisher Zusatz). |
| **Nur aufgefrischt** | Stichprobe und Grundgesamtheit, erwartete Häufigkeit, p-Wert (alle aus K05), Standardabweichung (K04), Skalenniveau (Tafel: welches Maß). |
| **In die Übungsaufgaben** | Ü1 Gamma und Tau-b (bisher A3, mit dem Element „Paare zählen“). Ü2 Spearman und die Drittvariable (Rest der bisherigen A4). Ü3 dieselben Daten in fünf Maßen. |
| **Zeit** | A1 etwa 12, A2 etwa 17, A3 etwa 17 Minuten. Das engste Kapitel. |

Diese Aufteilung ist eine echte Entscheidung (Frage 4). Sie folgt aus der Regel, dass kein Kern auf einem Zusatz aufbaut: r wird in K07, K08, K09 und K10 gebraucht, Gamma und Tau-b nirgends mehr.

**Aufgabenidee „Die Stichprobe zurechtrücken“** (A1, ein bis zwei Teile)

- Was die Studierenden tun: Zwei Balken zeigen den Anteil von Ost und West, einmal unter den Befragten (32 von 100 im Osten), einmal in Deutschland (knapp 17 von 100). Sie stellen ein, wie stark eine Person aus dem Osten zählen muss, damit die Balken gleich aussehen. Dann legen sie fest, ob der Anteil der Zufriedenen in ganz Deutschland dadurch steigt oder sinkt.
- Was geprüft wird: das Gewicht mit Toleranz. Der Tipp nennt die Rechnung als Bruch: Anteil in Deutschland geteilt durch Anteil in der Stichprobe.
- Lehrbuch-Bild: der Kasten im Kasten aus K01, jetzt mit zwei Farben. Die Stichprobe hat ein anderes Mischungsverhältnis als die Grundgesamtheit.
- Warum kein Selbstzweck: K05 hat gezeigt, dass eine Stichprobe durch Zufall abweicht. K06 zeigt den zweiten Grund: nach Plan. Das Einstellen macht aus der Formel eine Handlung.

**Aufgabenidee „Wie weit weg von ‚kein Zusammenhang‘?“** (A2, drei Teile)

- Teil 1: Eine kleine Tabelle mit 100 Personen. Die Studierenden bauen die Tabelle ohne Zusammenhang, wie in K05. Das ist die Auffrischung.
- Teil 2: Daneben steht die beobachtete Tabelle. Sie tippen die Zelle an, in der beobachtet und erwartet am weitesten auseinanderliegen. Danach summiert das Bild die Abstände aller Zellen zu einer Zahl: **Chi-Quadrat**. Kurz gesagt: wie weit die ganze Tabelle von „kein Zusammenhang“ entfernt ist.
- Teil 3: Sie verschieben Personen, bis Cramér-V etwa 0,3 zeigt, und ordnen den Wert auf dem Lineal der Faustregel ein.
- Lehrbuch-Bild: beobachtete neben erwarteter Tabelle, darunter das Lineal von 0 bis 1.
- In der Ausgabe von R lesen sie jetzt auch p. Der Satz „lässt du heute links liegen“ entfällt.
- Daten: konstruierte Tabelle mit 100 Personen, wie in der bestehenden Karte in „Verstehen“.

**Aufgabenidee „Je mehr, desto mehr?“** (neue A3, drei Teile; das Element „Punkte verschieben“ aus der bisherigen Zusatzaufgabe, als Aufgaben gefasst)

- Teil 1: Acht Personen als Punkte. Die Studierenden schätzen r auf dem Lineal von −1 bis +1 (Festlegung).
- Teil 2: Das Kreuz der beiden Mittelwerte teilt das Bild in vier Felder. Sie tippen alle Personen an, die bei beiden Merkmalen über oder bei beiden unter dem Mittelwert liegen. Geprüft wird die Auswahl. Der Satz danach: r zählt, wie stark diese Personen überwiegen, gemessen in Standardabweichungen (das Band aus K04).
- Teil 3: Sie verschieben eine einzige Person so, dass r deutlich kleiner wird, und wählen aus, was r nicht sehen kann (eine Kurve).
- Lehrbuch-Bild: das **Streudiagramm**. Dieselben acht Personen sind in K09 die Punktwolke, durch die die Gerade gelegt wird.
- Warum kein Selbstzweck: Trennschärfe und α in K08 sind Korrelationen, die Gerade in K09 beginnt mit dieser Wolke.

### 3.9 K07 Mittelwerte vergleichen

Siehe Abschnitt 4. Kurz: Der Kern baut neu nur Standardfehler, t-Wert und Konfidenzintervall. Alles andere wird aufgefrischt. Die Übungsaufgaben bleiben, wie sie sind.

### 3.10 K08 Index und Skala

| | |
|---|---|
| **Kern, neu gebaut** | Item, Konstrukt, Messfehler, Mittelwertindex (A1). **Trennschärfe, Cronbachs α, Korrelationsmatrix der Items** (A2, neu mit Element). Umpolen als ein Teil davon. |
| **Nur aufgefrischt** | Mittelwert (K03), Pearson-r und Streudiagramm (K06), Validität (K01), Polung (K02). |
| **In die Übungsaufgaben** | Ü1 „Andersherum gefragt“ (bisher A3, mit dem Element zum Umpolen). Ü2 „Im Schnitt oder durchgehend?“ (Kombinationsindex, bisher A4). Die Gegenprobe ohne eine Aussage und „Weniger streng: mindestens fünf von sieben“. |
| **Zeit** | A1 etwa 18, A2 etwa 24 Minuten. |

**Aufgabenidee „Wer tanzt aus der Reihe?“** (A2, vier Teile)

- Teil 1: Sechs Personen haben vier Aussagen beantwortet. Jede Person ist eine Linie über die vier Aussagen. Die Studierenden tippen die Aussage an, bei der die Linien durcheinanderlaufen. Geprüft wird die Wahl.
- Teil 2: Für diese Aussage erscheint ein kleines Streudiagramm: die Antwort auf die Aussage gegen den Mittelwert der übrigen drei. Sie schätzen r. Der Name danach: **Trennschärfe**; kurz gesagt: wie gut eine Aussage zu den anderen passt.
- Teil 3: Eine Aussage hat eine negative Trennschärfe. Sie wählen den Grund aus (andersherum gefragt) und polen sie um. Die Linien laufen danach gleich.
- Teil 4: Sie legen fest, ob **Cronbachs α** steigt oder fällt, wenn die schwächste Aussage wegfällt, und prüfen es.
- Lehrbuch-Bild: Aus den kleinen Streudiagrammen aller Paare wird die **Korrelationsmatrix** der Items. So zeigen Lehrbücher und die Ausgabe von R die Reliabilität. K08 hängt damit nicht mehr an Übung 4 von K07.
- Warum kein Selbstzweck: Heute wird α nur abgelesen. Die vier Handlungen sind genau die Schritte einer Itemanalyse.
- Daten: konstruierte sechs Personen; die echte Matrix der sieben Aussagen erst nach den Fragen.

Die Elemente in A1 werden nach dem Audit gekürzt: Indexwert schätzen und rechnen, ein Ausrutscher, wer bekommt einen Wert.

### 3.11 K09 Lineare Regression

| | |
|---|---|
| **Kern, neu gebaut** | Gerade, Konstante, Steigung, Vorhersage, Residuum, kleinste Quadrate (A1). R², typischer Fehler der Geraden, **Varianz als Bild** (A2). |
| **Nur aufgefrischt** | Streudiagramm und r (K06, dieselben acht Personen), Mittelwert und Abweichung (K03), Standardabweichung als Band (K04), p-Wert und Konfidenzintervall für die Steigung (K05, K07; eine Frage). |
| **In die Übungsaufgaben** | Ü1 „Für wen liegt die Gerade daneben?“ (gleiche Fehlervarianz, Levene; bisher A3). Ü2 „Links, Mitte, rechts“ (Linearität, bisher A4). Die Vorhersage von Hand, falls die Zeit nicht reicht. |
| **Zeit** | A1 etwa 25, A2 etwa 18 Minuten. |

**Aufgabenidee „Besser als der Mittelwert?“** (A2, das bestehende Element mit einer zusätzlichen Handlung)

- Teil 1 (neu als Handlung): Ohne die UV bleibt nur eine waagerechte Linie. Die Studierenden schieben sie so, dass die Summe der Quadrate am kleinsten wird. Sie landet auf dem Mittelwert. Geprüft wird die Lage. Danach: Die durchschnittliche Fläche dieser Quadrate heißt **Varianz**; die Seitenlänge des Durchschnittsquadrats ist die Standardabweichung aus Sitzung 4.
- Teil 2: Mit der Geraden werden die Quadrate kleiner. Sie schätzen, welcher Anteil der Fläche gespart ist. Das ist **R²**, der erklärte Varianzanteil.
- Teil 3: Um die Gerade liegt ein Band, in dem etwa zwei von drei Personen liegen. Sie vergleichen seine Breite mit dem Band um den Mittelwert und wählen aus, welches schmaler ist und was das heißt.
- Lehrbuch-Bild: Punktwolke mit Gerade, Mittelwertlinie und Residuen, also das Bild aus A1, das weiterverwendet wird.
- Warum kein Selbstzweck: Teil 1 erklärt in einem Zug, warum der Mittelwert die beste Vorhersage ohne UV ist und was eine Varianz ist. Teil 3 macht den „Standardfehler der Schätzung“ aus der Ausgabe zu etwas Bekanntem.

In A1 bleibt das Element „Gerade ziehen“. Nach dem Audit rückt „Konstante und Steigung“ direkt hinter die beste Gerade.

### 3.12 K10 Regression vertiefen

| | |
|---|---|
| **Kern, neu gebaut** | Kontrollvariable, Brutto- und Nettoeffekt (A1). **Dummy und Referenzgruppe** (A2, neu mit Element). |
| **Nur aufgefrischt** | Gerade, Steigung, R² (K09), Drittvariable als Idee, Konfidenzintervall und Standardfehler (K07), Mittelwerte von Gruppen (K07). |
| **In die Übungsaufgaben** | Ü1 „Was wiegt mehr?“ (B und Beta, korrigiertes R², VIF, Bericht; bisher A3). Ü2 Interaktion (bisher A4). Die Referenzgruppe wechseln, falls die Zeit nicht reicht. |
| **Zeit** | A1 etwa 21, A2 etwa 21 Minuten. |

**Aufgabenidee „Vier Gruppen, eine als Maßstab“** (A2, drei Teile)

- Teil 1: Vier Gruppenmittelwerte als Balken. Die Studierenden wählen eine Gruppe als Maßstab und zeichnen von dort die Pfeile zu den anderen. Geprüft werden Länge und Richtung. Danach: Die Pfeile sind die B der **Dummyvariablen**, der Maßstab ist die **Referenzgruppe**, ihr Mittelwert die Konstante.
- Teil 2: Sie wechseln die Referenzgruppe und wählen aus, was sich ändert (die Pfeile) und was bleibt (die Mittelwerte und die Abstände zwischen den Gruppen).
- Teil 3: Jeder Pfeil bekommt die Klammer aus K07, das Konfidenzintervall. Sie tippen die Gruppe an, bei der die Klammer über die 0 reicht, und wählen den Grund aus (wenige Befragte, großer Standardfehler).
- Lehrbuch-Bild: Mittelwerte mit Intervallen je Gruppe, bezogen auf eine Referenz.
- Warum kein Selbstzweck: Heute werden die B der Dummies nur abgelesen. Teil 2 nimmt die häufigste Verwirrung vorweg, Teil 3 frischt das Intervall dort auf, wo K10 es zum Deuten braucht.
- Daten: gewichtete Mittelwerte, Standardfehler und Fallzahlen der vier Gruppen; echte Werte erst nach den Fragen.

In A1 bleibt das Element „einen Zusammenhang kontrollieren“, gekürzt nach dem Audit.

### 3.13 K11 Logistische Regression

| | |
|---|---|
| **Kern, neu gebaut** | Warum keine Gerade für 0 und 1. **Wahrscheinlichkeit**, Chance (Odds), Logit (A1). Exp(B) als Faktor für die Chance (A2). |
| **Nur aufgefrischt** | Anteil (K03), Prozentpunkte und Dummy (K05), Gerade und Vorhersage (K09), „bei gleichem …“ (K10), Sig. und Konfidenzintervall (K05, K07). |
| **In die Übungsaufgaben** | Ü1 „Was heißt das in Prozent?“ (vorhergesagte Wahrscheinlichkeiten, AME; bisher A3). Ü2 „Erkennt das Modell, wer nicht wählen will?“ (Güte, bisher A4). Zwei der vier Code-Schritte aus A1. |
| **Zeit** | A1 etwa 18, A2 etwa 24 Minuten. |

**Aufgabenidee „Von Anteilen zur S-Kurve“** (A1, das bestehende Element von acht Stufen auf drei Aufgaben)

- Teil 1: Die Anteile der ersten drei Stufen stehen da. Die Studierenden schätzen den Anteil der vierten, indem sie die Gerade verlängern. Die Gerade käme über 100 %. Die Auflösung zeigt den echten Anteil.
- Teil 2: Sie übersetzen zwei Anteile in die drei Schreibweisen (Wahrscheinlichkeit, Chance, Logit), indem sie Karten zuordnen. Geprüft wird jede Zuordnung.
- Teil 3: Auf der S-Kurve schieben sie einen Punkt von zwei verschiedenen Startwerten je eine Stufe weiter und lesen ab, wie viele Prozentpunkte das jeweils bringt. Dann wählen sie aus: gleicher Faktor für die Chance, verschiedene Prozentpunkte.
- Lehrbuch-Bild: die S-Kurve. Sie entsteht in Teil 1 aus den Anteilen und ist Arbeitsfläche für Teil 3 und für A2.
- Warum kein Selbstzweck: Teil 3 ist die Deutung von Exp(B), an der die meisten scheitern. Heute steht sie erst in Aufgabe 3.

„Wahrscheinlichkeit“ kommt ins Verzeichnis. Kurz gesagt: der Anteil, mit dem etwas auf lange Sicht eintritt, etwa „in 5 von 100 Stichproben“.

---

## 4 Was sich für Kapitel 7 ändert

**Heute** baut der Kern in einer Sitzung: Mittelwert als Schwerpunkt, Standardabweichung, die Normalverteilung als Modell, das Ziehen von Stichproben, Standardfehler, Nullhypothese, t-Wert, Konfidenzintervall und Effektstärke. Varianz und Welch kommen als Wort dazu. Der p-Wert wird als bekannt vorausgesetzt.

**Nach dem Plan** kommen die Studierenden mit dem Band (K04), der Punkte-Achse und dem p-Wert (K05) und dem Streudiagramm (K06) an. Neu gebaut werden nur drei Begriffe.

| Teil heute | nach dem Plan | Wirkung |
|---|---|---|
| A1 Teil 1, Mittelwerte setzen | bleibt, jetzt als Auffrischung an zwei Gruppen | schneller |
| A1 Teil 2, Unterschied einzeichnen | bleibt | – |
| A1 Teil 3, Band auf eine Standardabweichung ziehen | wird zu „Miss den Unterschied in Bändern“: Die Bänder stehen schon da, die Studierenden legen den Pfeil daneben | führt nicht mehr ein, sondern nutzt; bereitet die Effektstärke vor |
| A1 Teil 4, „Wer passt wohin?“ | in die Übungsaufgaben oder als „Wenn du Zeit hast“ | spart 2 bis 3 Minuten |
| A1 Teil 5, als Kurven | keine eigene Aufgabe mehr; das Bild wird nach Teil 3 zur Kurve | spart 1 Minute |
| A2 Teil 1, Mittelwerte auf die echten Balken | entfällt als Aufgabe; die Marken stehen da | spart 2 Minuten |
| A2 Teil 2, Stichproben ziehen | bleibt, kürzer: Die Punkte-Achse ist bekannt. Neu ist nur der Name für die Breite, **Standardfehler** | 3 statt 4 bis 6 Minuten |
| A2 Teil 3, Standardfehler und Regler | bleibt, auf einen Standardfehler beschränkt (Vorschlag 4 des Testberichts) | spart 2 Minuten |
| A2 Teil 4, **t-Wert** | bleibt. Die gestrichelte 0 ist jetzt die bekannte „Welt ohne Unterschied“ aus K05; eine Auswahlfrage frischt die Nullhypothese auf | Nullhypothese wird angewendet |
| A2 Teil 5, **Konfidenzintervall** | bleibt. Der Übergang wird berichtigt (Vorschlag 5 des Testberichts) und knüpft an die 95-von-100-Grenzen aus K05 an | – |
| A2 Teil 6, „Wann fällt die 0 hinein?“ | „Wenn du Zeit hast“ oder Plenum; kommt in K05 Teil 4 schon einmal vor | spart 2 bis 3 Minuten |
| p-Wert in den Fragen | bleibt eine Frage; der Hinweis verweist auf das Zählen in K05 | – |
| Varianz in der Zeile „Equal variances“ | ein Halbsatz im Haupttext (Vorschlag 8 des Testberichts) | – |

**Zeit:** Aufgabe 1 etwa 16 bis 18 Minuten, Aufgabe 2 etwa 25 Minuten, zusammen 41 bis 43.

**Außerdem:**

- Die Angabe „bekannt“ im Kopf des Kapitels stimmt dann: Standardabweichung aus Sitzung 4, p-Wert aus Sitzung 5.
- Im Verzeichnis wandern die Einführungen: Standardabweichung und Normalverteilung nach K04; Nullhypothese und Stichprobenverteilung nach K05; erwartete Häufigkeit nach K05; Gewichte nach K06. „Korrigierte Stichprobenvarianz“ heißt künftig „Varianz“.
- Die übrigen Vorschläge des Testberichts (Vorzeichen im Bericht-Satz, drei Bedienfehler) sind von diesem Plan unabhängig und können sofort umgesetzt werden.
- Die Übungsaufgaben bleiben. Übung 3 (ANOVA) führt die Varianz weiter als Fachbegriff mit „Kurz gesagt“ ein.

**Übergang im laufenden Semester:** Solange K04 und K05 noch nicht umgebaut sind, bleibt in K07 A1 Teil 3 die Einführung der Standardabweichung stehen, mit dem berichtigten Auftrag aus dem Testbericht (Vorschlag 1).

---

## 5 Reihenfolge der Umsetzung

Abhängigkeiten zuerst. Der Aufwand ist grob geschätzt, in Arbeitstagen für Schreiben, Zahlen prüfen, Gegenlesen und Prüfung im Browser.

| Schritt | Was | hängt ab von | Aufwand |
|---|---|---|---|
| 0 | Entscheidungen des Dozenten zu Frage 1 bis 4 | – | – |
| 1 | Gemeinsame Bausteine: das Stichprobenziehen mit Punkte-Achse und das Band aus K07 in den Baukasten holen, sodass K03, K04, K05 und K07 dasselbe Teil nutzen | – | 1,5 Tage |
| 2 | **K05**: neue Aufgabe „Zufall oder Zusammenhang?“, Teilung in Kern und Übungen, Begriffe umhängen | 1 | 4 Tage |
| 3 | **K04**: Box und Band, Übung zur Normalverteilung, Teilung | 1 | 3 Tage |
| 4 | **K03**: die Wippe, Übung „30 andere Befragte“, Teilung, Sätze zur Standardabweichung berichtigen | 1 | 2,5 Tage |
| 5 | **K07** kürzen und auf Auffrischen umstellen, Vorschläge des Testberichts einarbeiten | 2, 3 | 2 Tage |
| 6 | **K06**: r in den Kern, Elemente für Gewichtung und Chi-Quadrat, Gamma und Tau-b in die Übungen | 2, 3 | 4 Tage |
| 7 | **K08**: Element zur Reliabilität mit Korrelationsmatrix, Teilung | 6 | 3 Tage |
| 8 | **K09**: Varianz als Bild, Band um die Gerade, Teilung | 3, 6 | 2 Tage |
| 9 | **K10**: Element zu Dummy und Referenzgruppe, Teilung | 5, 8 | 3 Tage |
| 10 | **K11**: S-Kurve als Aufgaben, Teilung, „Wahrscheinlichkeit“ ins Verzeichnis | 8 | 3 Tage |
| 11 | **K02**: Zuordnungsaufgabe zum Skalenniveau, Teilung | – | 1,5 Tage |
| 12 | **K01**: Teilung, Schätzfrage zur Stichprobe | – | 1 Tag |

Zusammen rund 30 Arbeitstage. Auf die Kette K03 bis K07, um die es dem Dozenten zuerst geht, entfallen etwa 13.

Wie bisher gilt: ein Kapitel nach dem anderen, je ein Schreiber und ein unabhängiger Gegenleser, Freigabe durch den Dozenten vor der Veröffentlichung.

**Wenn das laufende Semester noch profitieren soll.** Nach den Unterlagen sind Sitzung 1 bis 3 gelaufen, Sitzung 4 liegt in dieser Woche, Sitzung 5 folgt in wenigen Tagen. Ein geprüfter Umbau von K05 bis dahin ist nicht realistisch. Möglich wäre ein Brückenpaket vor Sitzung 7:

- die beiden neuen Elemente „Box und Band“ (K04) und „Zufall oder Zusammenhang?“ (K05) zuerst als Übungsaufgaben veröffentlichen, zusammen etwa 25 Minuten;
- sie als Vorbereitung auf Sitzung 7 aufgeben und dort in fünf Minuten Rückblick aufgreifen;
- K07 dann schon in der gekürzten Form unterrichten.

Reihenfolge in diesem Fall: Schritt 1, die zwei Elemente aus Schritt 2 und 3, Schritt 5, dann K06 und K08 bis K11 jeweils vor ihrer Sitzung. Die Kerne von K03, K04 und K05 und die Kapitel K01 und K02 folgen für den nächsten Durchgang.

---

## 6 Offene Fragen an den Dozenten

Nach Gewicht geordnet. Jede Antwort ändert den Plan.

1. **Laufendes Semester oder nächster Durchgang?** Welche Sitzungen sind schon gelaufen, und soll der Plan die jetzige Gruppe noch erreichen? Davon hängt ab, ob zuerst das Brückenpaket vor Sitzung 7 entsteht oder die Kapitel der Reihe nach umgebaut werden.
2. **Darf das Umkodieren in K05 in die Übungsaufgaben?** Nur dann ist im Kern Platz für die Testlogik. Der Input der Sitzung führt das Umkodieren weiterhin ein. Wenn nein: Die Testlogik müsste in K06 an die Stelle von Gamma und Tau-b, und K06 würde noch dichter.
3. **45 oder 60 Minuten?** Die Folien von Sitzung 5 planen 38 Minuten im Lernpfad, der Testlauf von K07 ergab 55 bis 70. Bei 60 Minuten könnten je Kapitel etwa zwei Teile und ein Code-Schritt mehr im Kern bleiben (zum Beispiel der Bericht in K05, Tau-b in K06, die Vorhersage von Hand in K09).
4. **Welche Zusammenhangsmaße gehören in K06 zum Kern?** Vorschlag: Cramér-V und Pearson-r im Kern, Gamma, Tau-b und Spearman in den Übungen. Sind Gamma und Tau-b prüfungsrelevant und sollen im Kern bleiben, braucht r einen anderen Platz, am ehesten als Einstieg von K08.
5. **Muss die Varianz vor der ANOVA benannt und gerechnet sein?** Vorschlag: als Wort in K04 („Verstehen“), als Bild erst in K09. Die ANOVA bleibt Übung in K07 und nennt die Varianz mit „Kurz gesagt“. Soll die ANOVA in den Kern, verschiebt sich das Bild der Varianz nach K04 oder K07, und K07 wird wieder länger.
6. **Bleibt das Konfidenzintervall im Kern von K07?** Der Plan lässt es dort, weil K10 es zum Deuten braucht. Die Alternative wäre: K07 baut nur Standardfehler, t und p, das Intervall kommt als Übung und wird in K09 oder K10 im Kern gebaut. Das entlastet K07 weiter, belastet aber die Regression.
7. **Wo wird der Mittelwert gebaut?** Vorschlag: kurz in K03 (die Wippe, 8 Minuten), Streuung in K04. Alternative: Mitte und Streuung ganz in K04, K03 bleibt bei Tabelle und Prozentbasis. Das hängt davon ab, was der Input von Sitzung 3 und 4 abdeckt.
8. **Was trägt die Vorlesung wirklich?** Der Lernpfad verlässt sich an mehreren Stellen auf „kennst du aus Methoden Ia“ oder „aus der Vorlesung“: Median, AV und UV, Chi-Quadrat-Test, Normalverteilung, Messfehler, Reliabilität und Validität. Für jeden Begriff, der nicht sicher sitzt, braucht der Kern einen Satz mehr oder einen eigenen Teil. Der vorliegende Sitzungsplan zeigt nur, was als Wiederholung gedacht war, nicht, was in welcher Woche tatsächlich behandelt wird.
9. **Sind Übungsaufgaben verbindlich?** Der Plan nimmt an, dass sie freiwillig sind, und lässt deshalb keinen Kern auf einer Übung aufbauen. Sind sie verbindliche Hausaufgabe, können einige Begriffe aus dem Kern in die Übung der Vorwoche wandern (zum Beispiel die Normalverteilung und die Übung „30 andere Befragte“), und die Kerne werden kürzer.

---

## Anhang: Fundstellen

Alle Pfade relativ zum Projektordner `Kartenkonzept/Statistikatlas-Prototyp/`, sofern nicht anders angegeben.

**Vorgaben**

- `docs/entwicklung/spezifikationen/2026-11-25-lernpfad-verfahren-zuerst-design.md`
- `docs/entwicklung/spezifikationen/2026-11-25-lernpfad-anfassen-design.md` (Abschnitte „Nativ statt angehängt, kein Selbstzweck“ und „Aufgaben statt Diashow“)
- `docs/entwicklung/spezifikationen/2026-11-25-lernpfad-fachbegriffe-design.md`
- `docs/entwicklung/spezifikationen/2026-11-26-lernpfad-kern-uebungen-design.md`
- `lernpfad/react/anfassen/README.md` (Baukasten, Regeln für Aufgaben, Prüfen, „Zeig es mir“)

**Berichte**

- `.superpowers/sdd/anfassen/k07-verstaendlichkeit-bericht.md` (Zeiten je Teil, zehn Vorschläge; die Nummern der Vorschläge oben beziehen sich auf Abschnitt 6 dieses Berichts)
- `.superpowers/sdd/anfassen/nativ-audit.md` (Stufen aller älteren Elemente, Kürzungsvorschläge)

**Begriffe und Kapitel**

- `lernpfad/begriffe.json` (Feld `kapitel` je Begriff; betroffen: `standardabweichung` 3, `gewichte` 4, `stichprobe` 1, `grundgesamtheit`, `chi-quadrat`, `p-wert`, `signifikanzniveau` 5, `erwartete-haeufigkeit` 6, `nullhypothese`, `stichprobenverteilung`, `normalverteilung`, `varianz` 7; „Wahrscheinlichkeit“ fehlt)
- `lernpfad/kapitel/k01` bis `k11`: `meta.json` (Ziele, „bekannt“, Begriffe), `kapitel.js` (Aufgaben und Schritte), `bausteine.tsx` und `anfassen.tsx` (Elemente), `inhalt.tsx` (Verstehen)
- `src/chapter/s01` bis `s11`, jeweils `content.ts` (Fragen, Vorlagen)
- `src/domain/curriculum.ts` (Zuordnung der Kapitel zum Sitzungsplan, Etiketten „Wiederholung“)
- `docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzungNN.md` (ältere Zeitangaben je Kapitel)

**Einzelne Belege**

- Standardabweichung übersprungen: `lernpfad/kapitel/k03/kapitel.js`, Aufgabe 3, Schritt „Mittelwert, Median und Fallzahl“, Fenster „Wie schreibt R die Zahlen?“ („SD, Range, IQR und Skewness brauchst du in dieser Aufgabe nicht“); `lernpfad/kapitel/k03/inhalt.tsx`, Karte „Kennwerte mit describe()“ („kennst du aus Methoden Ia“); `lernpfad/kapitel/k04/inhalt.tsx`, Karte „Mitte und Streuung: vom Lineal zum Boxplot“
- Chi-Quadrat, p-Wert und Signifikanz nur als Karte: `lernpfad/kapitel/k05/inhalt.tsx`, Karte „Zufall oder Zusammenhang?“ im Überblick; `lernpfad/kapitel/k05/kapitel.js`, Tipp „Erweitern“ zu Aufgabe 3
- Erwartete Häufigkeit vor dem Begriff: `src/chapter/s05/content.ts`, Frage `a1e`
- p-Wert überlesen: `lernpfad/kapitel/k06/kapitel.js`, Aufgabe 3, Schritt „Paare vergleichen“ („lässt du heute links liegen“)
- Pearson-r, Streudiagramm, Drittvariable nur im Zusatz: `lernpfad/kapitel/k06/kapitel.js`, Aufgabe 4 (ohne `pflicht`)
- Kern baut auf Zusatz oder Übung: `lernpfad/kapitel/k08/meta.json` („die Korrelation r (Sitzung 6) … die Korrelationsmatrix (Sitzung 7)“); `lernpfad/kapitel/k09/kapitel.js`, Schritte `a1-w` („Streudiagramm … aus Sitzung 6“) und `a3-3` („Faustregel aus Sitzung 7“); `lernpfad/kapitel/k10/meta.json` („die Drittvariable (Sitzung 6)“)
- Konfidenzintervall in K10: `lernpfad/kapitel/k10/kapitel.js`, Aufgabe 2 Schritt „Deuten: Muster und Unsicherheit“, Aufgabe 4
- Aufbau von K07: `lernpfad/kapitel/k07/bausteine.tsx` (Aufgabe 1: fünf Teile, Aufgabe 2: sechs Teile), `lernpfad/kapitel/k07/anfassen.tsx` (Übungen)

**Außerhalb des Projekts** (Kursordner `Methoden Ib B.A./`)

- `Statistik WiSe24-25-SitzungsplanIB.pdf` (Plan der Übung mit „Wiederholung“ und „Input“ je Sitzung; die Sitzungen zur Faktorenanalyse sind im Lernpfad gestrichen)
- `Seminarvorbereitung/Sitzung 5/Sitzung5_Folien_Baukasten_Vorschau.pdf` (Ablauf: Lernpfad von Minute 37 bis 75; Umkodieren im Input)
- `Seminarvorbereitung/Sitzung 5/Sitzung5_Live.R` (Chi-Quadrat als Rückfallebene fürs Plenum)
