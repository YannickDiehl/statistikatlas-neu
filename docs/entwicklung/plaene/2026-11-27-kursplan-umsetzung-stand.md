# Kursplan umgesetzt: Stand nach dem Umbau aller elf Sitzungen (27.11.2026)

Grundlage ist der gebilligte Plan „Begriffsaufbau über den ganzen Kurs“ vom 26.11.2026. Alle elf Kapitel des Lernpfads sind danach neu geschnitten: Im Reiter „Aufgaben“ steht der Kern für die 45 Minuten der Arbeitsphase, im Reiter „Übungsaufgaben“ der freiwillige Rest. Jede Sitzung wurde einzeln umgebaut und unabhängig gegengelesen; danach kam eine Endprüfung über alle Kapitel.

Die Zeiten gelten für schwache Studierende. „Typisch“ ist die Schätzung nach dem Gegenlesen, die Spanne reicht von zügig bis langsam.

## Überblick

| Sitzung | Kern | Neu gebaut im Kern | Kernzeit typisch (Spanne) | Übungen |
|---|---|---|---|---|
| 1 Einstieg | 3 Aufgaben | Datenmatrix, Code und Wertelabel, gültig und fehlend, nicht gefragt | 44 (40–47) | 4 |
| 2 Vom Fragebogen zum Datensatz | 2 Aufgaben | Kodieren, Polung, Skalenniveau, fehlende Werte nach Grund | 41 (31–42) | 3 |
| 3 Erste Auszählung | 3 Aufgaben | Häufigkeiten und Prozentbasis, Modus und Median, Mittelwert als Schwerpunkt | 45 (40–51) | 5 |
| 4 Daten sehen | 2 Aufgaben | Balkendiagramm und n, Box mit Quartilen, Standardabweichung als Band | 43 (38–48) | 4 |
| 5 Kreuztabellen | 3 Aufgaben | Kreuztabelle, Zeilenprozente, Prozentpunkte, Nullhypothese, p-Wert (acht Begriffe) | etwa 49 (gebilligt bis 50) | 5 |
| 6 Gewichtung und Zusammenhang | 3 Aufgaben | Gewichtung, Chi-Quadrat als Zahl, Cramér-V, Pearson-r | 46 (44–54) | 5 |
| 7 Mittelwerte vergleichen | 2 Aufgaben | Standardfehler, t-Wert, Konfidenzintervall | 45 (42–52) | 6 |
| 8 Index und Skala | 2 Aufgaben | Index, Messfehler, Trennschärfe, Cronbachs α | 46 (43–54) | 4 |
| 9 Lineare Regression | 2 Aufgaben | Gerade nach kleinsten Quadraten, Steigung und Konstante, Varianz, R² | 44 (39–50) | 4 |
| 10 Regression vertiefen | 2 Aufgaben | Kontrollieren, Brutto- und Nettoeffekt, Drittvariable, Dummy mit Referenzgruppe | 46 (42–52) | 4 |
| 11 Logistische Regression | 2 Aufgaben | Wahrscheinlichkeit, Chance und Logit, S-Kurve mit Exp(B) | 44 (36–48) | 4 |

## Sitzung 1: Einstieg

- **Kern:**
  - Aufgabe 1 „Was steckt im ALLBUS?“: eine Antwort in einer kleinen Datenmatrix finden, die Größe des ALLBUS bestimmen, schätzen, für wie viele Menschen die Befragten stehen.
  - Aufgabe 2 „Schon gefragt?“: eine eigene Idee im Variablenverzeichnis suchen und prüfen, ob die Variable passt.
  - Aufgabe 3 „Was misst die Variable genau?“: gültige und fehlende Werte unterscheiden, „nicht gefragt“ erkennen, die erste Häufigkeitstabelle lesen.
- **Neu gebaut:** Datenmatrix mit Fall, Variable und Wert; Code und Wertelabel; gültige und fehlende Werte; „nicht gefragt“ (TNZ). Als Wort mit Schätzfrage: Stichprobe und Grundgesamtheit. Als Wort: Validität und Operationalisierung.
- **Aufgefrischt:** nichts; die Sitzung fängt an.
- **Übungen:** 1 Mit R rechnen, in RStudio arbeiten · 2 Zwei weitere Ideen · 3 Die Horoskop-Frage lesen und beschreiben · 4 Reparieren.
- **Kernzeit:** typisch 44 Minuten (40–47), nach dem strengeren Maßstab etwa 46.
- **Offen und zu wissen:**
  - Die Zahl „70 Millionen Erwachsene“ in der Schätzfrage ist eine Setzung (Größenordnung des Statistischen Bundesamts), nicht aus dem ALLBUS.
  - Die Festlegung in Aufgabe 3 ist gestrichen; dort gespeicherte Wahlen gehen verloren.
  - Zwei Fragen stehen nur noch auf der Atlas-Seite (Horoskop, Vertrauen in den Bundestag).
  - R als Taschenrechner, das Ablegen von Ergebnissen und RStudio stehen nur in Übung 1 (siehe kursweite Entscheidungen).

## Sitzung 2: Vom Fragebogen zum Datensatz

- **Kern:**
  - Aufgabe 1 „Ein Fragebogen wird zur Zeile“: Codes aus einem Beispielbogen eintragen, Variablen nach Skalenniveau sortieren, die Tafel der Skalenniveaus füllen, echte Fragen im Codebuch nachschlagen.
  - Aufgabe 2 „Was auf Papier fehlt“: in den Papierbögen die Gründe für fehlende Werte zählen und die zwei Fragebogenversionen erkennen.
- **Neu gebaut:** Kodieren mit dem Codebuch; Polung; Skalenniveau mit der Tafel (nominal, ordinal, metrisch); fehlende Werte nach ihrem Grund. Dazu als Werkzeug das Codebuch in R und das Ablegen eines Ergebnisses; die Auswahl von Fällen wird nur gelesen.
- **Aufgefrischt:** Datenmatrix, Fall, Variable, Wert, Code, Wertelabel, Variablenlabel, gültige und fehlende Werte, „nicht gefragt“ (Sitzung 1). Der Mittelwert kommt nur als Wort vor.
- **Übungen:** 1 Wer hat online geantwortet? (Fälle selbst auswählen) · 2 Wo gibt es zwei Kreuze? · 3 Drei Datentypen in einem Datensatz.
- **Kernzeit:** typisch 41 Minuten nach dem Gegenlesen (31–42).
- **Offen und zu wissen:**
  - Die Festlegung in Aufgabe 1 und vier Schritte sind entfallen (ihre Inhalte stehen jetzt in den Teilen zum Anfassen); dort gespeicherter Fortschritt geht verloren.
  - Die Frage nach der Schicht steht jetzt unter „Weiter, wenn du magst“.
  - Für das Sortieren nach Skalenniveau wurden andere Variablen als im Plan gewählt, damit die Beispiele in Verstehen keine Lösungen verraten.
  - Endprüfung: Zwei aufklappbare Stellen in Verstehen beantworteten Fragen; sie öffnen sich jetzt erst nach der richtigen Antwort.
  - Datentyp und Faktor hängen im Verzeichnis jetzt an Sitzung 4, weil erst deren Kern sie erklärt; hier stehen sie nur in Übung 3.

## Sitzung 3: Erste Auszählung

- **Kern:**
  - Aufgabe 1 „Wie geht es der Wirtschaft in einem Jahr?“: zwanzig Personen in eine Häufigkeitstabelle einsortieren, Modus und Median bestimmen, dann die echte Tabelle lesen.
  - Aufgabe 2 „Wahlabsicht: zwei Prozentzahlen“: die Prozentbasis umschalten und Raw % und Valid % der Wahlabsicht unterscheiden.
  - Aufgabe 3 „Wo liegt die Mitte?“: an der Wippe den Mittelwert als Schwerpunkt finden, einen Ausreißer wirken lassen, Mittelwert und Median der Arbeitsstunden lesen.
- **Neu gebaut:** absolute, relative und kumulierte Häufigkeit mit der Prozentbasis; Modus und Median; Mittelwert als Schwerpunkt mit Abweichung und Ausreißer.
- **Aufgefrischt:** Häufigkeitstabelle und Codes (Sitzung 1), fehlende Werte und Skalenniveau (Sitzung 2); die Tafel bekommt die Zeile „welche Mitte“. Die Standardabweichung kommt nur als Wort vor.
- **Übungen:** 1 Zwei Kategorien zusammenfassen · 2 Eine eigene Basis und der Zeitungssatz · 3 Wie lange dauert Arbeitslosigkeit? · 4 Wie viele liegen über dem Mittelwert? · 5 Dieselbe Frage, 30 andere Befragte.
- **Kernzeit:** typisch 45 Minuten (40–51); die obere Grenze liegt über 45 (vom Controller gebilligt, weil die nächste Kürzung den Aufbau der relativen Häufigkeit träfe).
- **Offen und zu wissen:**
  - Die Festlegung in Aufgabe 2 und fünf reine Lesen-Schritte sind entfallen; zwei Fragen stehen nur noch auf der Atlas-Seite.
  - Endprüfung: In Übung 1 bis 4 nannten Antwortmöglichkeiten und Rückmeldungen Ergebnisse anderer Fragen (etwa Median und Mittelwert der Arbeitslosigkeit). Die Texte im Lernpfad sind umformuliert; die Atlas-Seite bleibt unverändert.

## Sitzung 4: Daten sehen

- **Kern:**
  - Aufgabe 1 „Wie beurteilen die Befragten ihre Gesundheit?“: ein Balkendiagramm bauen, fehlende Werte ausdrücklich weglassen, n in die Bildunterschrift setzen, eine ehrliche Achse wählen.
  - Aufgabe 2 „Papier, online oder Interview?“: Median, Quartile und Box selbst setzen, das Band einer Standardabweichung ziehen, an einer schiefen Verteilung Box und Band vergleichen, dann die Streuung je Erhebungsweg in R lesen.
- **Neu gebaut:** Balkendiagramm mit Achse und n; Quartile, Box und Interquartilsabstand; Standardabweichung als Band (typischer Abstand vom Mittelwert). Dazu, bei der Übersetzung von Codes in Wörter, Datentyp und Faktor. Die Varianz kommt nur als Wort vor.
- **Aufgefrischt:** Skalenniveau und Pipe (Sitzung 2), Median, Mittelwert als Schwerpunkt und Abweichung (Sitzung 3).
- **Übungen:** 1 Welche Frage steckt hinter welcher Form? · 2 Wie lange dauert der Fragebogen? (Histogramm) · 3 Hineinzoomen oder abschneiden? · 4 Zwei von drei, 95 von 100 (Normalverteilung).
- **Kernzeit:** typisch 43 Minuten (38–48).
- **Offen und zu wissen:**
  - Ein Frage-Schritt ist in den Ergebnisschritt gewandert; eine Frage steht nur noch auf der Atlas-Seite.
  - Endprüfung: Drei Bilder in Verstehen zeigten Fallzahlen, nach denen Fragen fragen; sie öffnen sich jetzt erst nach der richtigen Antwort. Ein Tipp unter „Weiter, wenn du magst“ nannte den Median aus Übung 2 und ist umformuliert.

## Sitzung 5: Kreuztabellen

- **Kern:**
  - Aufgabe 1 „Gehen Misstrauende nicht mehr wählen?“: Befragte in eine Kreuztabelle sortieren, Zellen und Ränder lesen, dann die echte Tabelle.
  - Aufgabe 2 „Misstrauende und übrige vergleichen“: jede Gruppe als 100 % nehmen, Zeilenprozente und den Abstand in Prozentpunkten bestimmen.
  - Aufgabe 3 „Zufall oder Zusammenhang?“: eine Welt ohne Zusammenhang bauen, Stichproben daraus ziehen, die eigene Tabelle einordnen, den Chi-Quadrat-Test in R lesen.
- **Neu gebaut:** Kreuztabelle mit Rändern; Zeilenprozente; Prozentpunkte; Zusammenhang ist keine Ursache; Welt ohne Zusammenhang mit erwarteten Häufigkeiten (Nullhypothese); Ergebnisse schwanken; p-Wert und Signifikanz; der Test in R.
- **Aufgefrischt:** Stichprobe (Sitzung 1), Prozentbasis (Sitzung 3).
- **Übungen:** 1 Gruppen bilden (Umkodieren) · 2 Stimmt die 87 %? (Spaltenprozente, Mosaik) · 3 Den Bericht schreiben · 4 Gegenprobe mit einer umgedrehten Aussage (Umpolen) · 5 Wie viele Befragte braucht es?
- **Kernzeit:** im Mittel etwa 49 Minuten; über 45, aber innerhalb der vom Controller gebilligten 50.
- **Offen und zu wissen:**
  - Der Kern baut acht Begriffe statt drei bis vier; der Plan sieht diese Menge für diese Sitzung selbst vor.
  - Das Umkodieren steht nach der Entscheidung zu Frage 6 des Plans in Übung 1; die Gruppen im Kern sind vorbereitet.
  - Fünf Fragen der Atlas-Seite stehen nicht mehr im Kern; zwei Lesen-Schritte sind entfallen.
  - Endprüfung: Rückmeldungen nannten die Antworten anderer Fragen (127 Befragte, 6,5 %, 4,2 Prozentpunkte); im Lernpfad umformuliert. Auch ein Satz in Verstehen nannte die 4,2.

## Sitzung 6: Gewichtung und Zusammenhang

- **Kern:**
  - Aufgabe 1 „Die Stichprobe zurechtrücken“: ein Gewicht für den Osten einstellen, dann die Demokratiezufriedenheit ohne und mit Gewicht.
  - Aufgabe 2 „Wie weit weg von ‚kein Zusammenhang‘?“: den Abstand einer Tabelle zur Tabelle ohne Zusammenhang messen, Chi-Quadrat, p und Cramér-V in R.
  - Aufgabe 3 „Je mehr, desto mehr?“: im Streudiagramm Pearson-r entstehen lassen, dann r in R.
- **Neu gebaut:** Gewichtung; Chi-Quadrat als Zahl; Cramér-V als Effektstärke mit der Faustregel nach Cohen; Streudiagramm und Pearson-r. Das Umpolen einer Skala kommt hier zum ersten Mal im Kern vor; im Verzeichnis hängt es jetzt an dieser Sitzung.
- **Aufgefrischt:** erwartete Häufigkeit und p-Wert (Sitzung 5), Standardabweichung (Sitzung 4), Skalenniveau (Sitzung 2).
- **Übungen:** 1 Gamma und Tau-b · 2 Spearman und die Drittvariable · 3 Welches Maß passt? · 4 In die Landesteile schauen · 5 Die Parteien vergleichen.
- **Kernzeit:** typisch 46 Minuten (44–54), knapp über 45 (gebilligt).
- **Offen und zu wissen:**
  - Drei Festlegungen und zwei Lesen-Schritte sind entfallen; zwei Fragen stehen nur noch auf der Atlas-Seite.
  - Offen aus dem Gegenlesen: ob das Bild „Bogen“ als „umgedrehtes U“ eigens benannt werden soll.
  - Diese Sitzung sagt „Skalenniveautafel“, die Sitzungen 2 bis 4 sagen „Tafel der Skalenniveaus“.
  - Endprüfung: Rückmeldungen nannten V, Tau-b und r der anderen Fragen; im Lernpfad umformuliert.

## Sitzung 7: Mittelwerte vergleichen

- **Kern:**
  - Aufgabe 1 „Wer vertraut dem Bundestag mehr?“: die Mittelwerte zweier Gruppen vergleichen und den Unterschied in Bändern messen.
  - Aufgabe 2 „Der t-Test“: Stichproben ziehen, Standardfehler, t-Wert mit der Nullhypothese und das Konfidenzintervall aufbauen, dann den Test in R lesen und deuten.
- **Neu gebaut:** Standardfehler; t-Wert; Konfidenzintervall; die Normalverteilung als Wort (im Verzeichnis jetzt bei dieser Sitzung).
- **Aufgefrischt:** Mittelwert (Sitzung 3), Band (Sitzung 4), Punkte-Achse, Welt ohne Zusammenhang und p-Wert (Sitzung 5), Effektstärke und Gewicht (Sitzung 6).
- **Übungen:** 1 Den Bericht bauen · 2 Signifikant oder groß? · 3 Links, rechts und der Wohnort (ANOVA) · 4 Die Korrelationsmatrix · 5 Wer passt wohin? · 6 Wann fällt die 0 hinein?
- **Kernzeit:** typisch 45 Minuten (42–52).
- **Offen und zu wissen:**
  - Die Festlegung in Aufgabe 2 und ein Lesen-Schritt sind entfallen; eine Frage steht nur noch auf der Atlas-Seite.
  - Der Kern nennt in Verstehen das Histogramm, das nur in Übung 2 von Sitzung 4 gebaut wird.
  - Endprüfung: Die zweite Frage von Aufgabe 1 verriet im Stamm, welche Gruppe höher liegt; im Lernpfad umformuliert. Ebenso eine Option mit dem Unterschied und eine Rückmeldung in Übung 2.

## Sitzung 8: Index und Skala

- **Kern:**
  - Aufgabe 1 „Wie populistisch denken die Befragten?“: aus sieben Antworten einen Indexwert bilden, Ausrutscher und fehlende Antworten bedenken, den gewichteten Mittelwert in R.
  - Aufgabe 2 „Messen die sieben Aussagen dasselbe?“: Trennschärfe schätzen, eine Aussage umpolen, die Korrelationsmatrix lesen, α ohne die schwächste Aussage, dann in R.
- **Neu gebaut:** Index aus Items mit dem Mittelwertindex; Messfehler; Trennschärfe mit der Korrelationsmatrix; Reliabilität mit Cronbachs α.
- **Aufgefrischt:** Validität (Sitzung 1), Polung (Sitzung 2), Mittelwert als Schwerpunkt (Sitzung 3), Pearson-r, Streudiagramm und Umpolen (Sitzung 6).
- **Übungen:** 1 Andersherum gefragt · 2 Im Schnitt oder durchgehend? · 3 Wer bekommt einen Wert? · 4 Gegenprobe ohne eine Aussage und Bericht.
- **Kernzeit:** typisch 46 Minuten (43–54).
- **Offen und zu wissen:**
  - Zwei Festlegungen und ein Lesen-Schritt sind entfallen.
  - Der Kern fragt den Unterschied zwischen Reliabilität und Validität jetzt wieder ab (sechs Fragen).

## Sitzung 9: Lineare Regression

- **Kern:**
  - Aufgabe 1 „Vertrauen in den Bundestag und Zufriedenheit mit der Demokratie“: eine eigene Gerade legen, die Quadratsumme klein machen, Steigung und Konstante ablesen, dann die Regression in R.
  - Aufgabe 2 „Wie gut trifft die Gerade?“: mit dem Mittelwert allein vergleichen, den gesparten Anteil als R² sehen, das Band um die Gerade.
- **Neu gebaut:** Regressionsgerade nach den kleinsten Quadraten mit dem Residuum; Steigung und Konstante; Varianz als Bild; R² als gesparter Anteil.
- **Aufgefrischt:** Mittelwert als Wippe (Sitzung 3), Band als typischer Fehler (Sitzung 4), Streudiagramm (Sitzung 6), p-Wert und Konfidenzintervall (Sitzung 5 und 7).
- **Übungen:** 1 Für wen liegt die Gerade daneben? · 2 Links, Mitte, rechts (Linearität) · 3 Die Gerade sehen und von Hand vorhersagen · 4 Vertrauen oder Schicht: steil heißt nicht gut.
- **Kernzeit:** typisch 44 Minuten (39–50).
- **Offen und zu wissen:**
  - Zwei Lesen-Schritte sind entfallen; die Deutung der Konstante steht in Übung 3.
  - Das korrigierte R² taucht hier nur in einer Ausgabe auf; erklärt wird es in Sitzung 10, Übung 1 (das Verzeichnis zeigt jetzt dorthin).

## Sitzung 10: Regression vertiefen

- **Kern:**
  - Aufgabe 1 „Eigene Lage oder Lage des Landes?“: einen Zusammenhang innerhalb von Gruppen einzeichnen und kontrollieren, dann das Modell mit einer zweiten Variable.
  - Aufgabe 2 „Prägung oder Ort?“: vier Gruppen gegen eine Referenzgruppe vergleichen, dann das Modell mit drei Dummies.
- **Neu gebaut:** kontrollieren mit der Kontrollvariable; Brutto- und Nettoeffekt; Drittvariable samt „keine Ursache“ (mit dem Confounder, im Verzeichnis jetzt hier); Dummy (0/1) mit Referenzgruppe; dazu der fallweise Ausschluss (im Verzeichnis jetzt hier).
- **Aufgefrischt:** Gerade, Steigung, Konstante und R² (Sitzung 9), Mittelwerte zweier Gruppen, Standardfehler und Konfidenzintervall (Sitzung 7).
- **Übungen:** 1 Was wiegt mehr, und was bleibt vom Ost-West-Unterschied? · 2 Ist der Ost-West-Unterschied mit Abitur kleiner? (Interaktion) · 3 Die Referenzgruppe wechseln · 4 Was die Lage Deutschlands selbst beiträgt.
- **Kernzeit:** typisch 46 Minuten (42–52).
- **Offen und zu wissen:**
  - Zwei Festlegungen sind entfallen; dort gespeicherter Fortschritt geht verloren. Ein Lesen-Schritt ist entfallen.
  - Der Wechsel der Referenzgruppe steht nach Entscheidung des Controllers in Übung 3; das Ziehen auf der B-Achse wurde aus Zeitgründen verworfen.

## Sitzung 11: Logistische Regression

- **Kern:**
  - Aufgabe 1 „Wer will wählen gehen?“: eine Gerade über Anteile verlängern und scheitern sehen, Anteil, Chance und Logit ineinander übersetzen, die Chance aus der Kreuztabelle rechnen.
  - Aufgabe 2 „Was heißt Exp(B) für das Pflichtgefühl?“: eine S-Kurve über den Faktor anpassen, dann das Modell mit zwei Prädiktoren lesen.
- **Neu gebaut:** Wahrscheinlichkeit als Anteil auf lange Sicht und warum eine Gerade für Anteile scheitert; die Chance (Odds) mit dem Logit; die S-Kurve mit Exp(B) als Faktor für die Chance.
- **Aufgefrischt:** Anteil (Sitzung 3), Kreuztabelle, Zeilenprozent, Prozentpunkte und 0/1-Variable (Sitzung 5), Gewichtung (Sitzung 6), Konfidenzintervall (Sitzung 7), Gerade, Konstante und B (Sitzung 9), „bei gleichem …“ (Sitzung 10).
- **Übungen:** 1 Was heißt das in Prozent? · 2 Erkennt das Modell, wer nicht wählen will? · 3 Wie viele wollen wählen, und was bringt jede Stufe? · 4 Was bringt das Interesse, und wer steckt im Modell?
- **Kernzeit:** typisch 44 Minuten (36–48), nach dem Maßstab der Gegenleser 44–45.
- **Offen und zu wissen:**
  - Zwei Festlegungen, ein Code-Schritt und ein Lesen-Schritt sind entfallen.
  - Der Kern rechnet die Chance mit R als Taschenrechner ohne Vorlage; der Schritt erklärt die Rechnung selbst.
  - Im Text der Formel stand ein Variablenname ohne Hinweis, woher er kommt; ergänzt.

## Kursweite Entscheidungen, die noch offen sind

1. **R als Taschenrechner und RStudio:** Rechnen in R, das Ablegen von Ergebnissen und die Arbeit in RStudio stehen nur in Übung 1 von Sitzung 1. Der Kern von Sitzung 11 rechnet einmal mit R; der Schritt erklärt es selbst. Soll Sitzung 1 einen kurzen Rechenmoment in den Kern holen?
2. **Umkodieren:** Nach der Entscheidung zu Frage 6 des Plans steht das Umkodieren in Sitzung 5 in einer Übung. Spätere Kerne (6, 7, 9 bis 11) arbeiten mit fertigen Vorlagen, die umkodieren, und verweisen auf Sitzung 5 und den Input. Reicht der Input der Sitzung als Grundlage?
3. **Kernzeit über 45 Minuten:** Sitzung 5 (etwa 49), 6, 8 und 10 (je 46) und die oberen Spannen von 3, 6, 7, 8 und 10 liegen über 45. Bei einem Testlauf mit schwachen Studierenden zeigt sich, ob weitere Kürzungen nötig sind; jeder Bericht nennt die nächste billige Kürzung.
4. **Verlorener Fortschritt:** In fast allen Sitzungen sind Festlegungen oder Lesen-Schritte entfallen. Wer im laufenden Semester schon gearbeitet hat, verliert dort seine Einträge; die Antworten auf Fragen bleiben erhalten.
5. **Begriffe aus Übungen im Kern:** Der Kern von Sitzung 7 nennt das Histogramm (Sitzung 4, Übung 2). Datentyp und Faktor (Sitzung 2, Übung 3) erklärt erst der Kern von Sitzung 4; das Verzeichnis zeigt jetzt dorthin.
6. **Stichprobe:** Der Spiralplan sieht den Aufbau in Sitzung 5 vor. Nach der Entscheidung beim Umbau von Sitzung 5 führt Sitzung 1 das Wort mit einer Schätzfrage ein, und Sitzung 5 frischt es nur auf; das Verzeichnis folgt dieser Entscheidung.
7. **Lösungen der Teile zum Anfassen:** Eine eigene Prüfung, dass kein offener Text eine Lösung eines Teils zum Anfassen nennt, gibt es in den Sitzungen 1, 2 und 8 bis 11. In den Sitzungen 3 bis 7 haben die Gegenleser das von Hand geprüft.
