# Kern in der Sitzung, Rest als „Übungsaufgaben“ (Design, 26.11.2026)

## Warum

Der Dozent findet Kapitel 7 gelungen, sieht aber zwei Probleme:

- Die Pflicht dauert etwa 75 Minuten, die Arbeitsphase hat aber nur 45.
- Es werden zu viele gewichtige Konzepte vorausgesetzt: Standardfehler, Konfidenzintervall, Varianz und Nullhypothese tauchen in K01 bis K06 nicht auf. Die Standardabweichung ist in der Vorlesung noch nicht eingeführt, p-Wert und Signifikanz kommen erst in Sitzung 5.

Gebilligter Kompromiss:

- Die Sitzung beschränkt sich auf das, was erarbeitet werden muss.
- Der Rest wird zu Übungsaufgaben für daheim, in einem eigenen Reiter.
- Fehlende Konzepte werden intuitiv aufgebaut, nicht vorausgesetzt.

K07 kommt zuerst, danach werden die anderen Kapitel übertragen.

## Ziele

- **Reiter „Aufgaben“** enthält nur den Kern, zeitlich passend zu 45 Minuten.
- **Neuer Reiter „Übungsaufgaben“** steht zwischen „Aufgaben“ und „Verstehen“. Dort liegt alles Weitere, im selben Aufgabenformat (Schritte, Anfassen, Vorlagen, Fragen).
- **Verstehen und Mitnehmen** werden auf die neue Aufteilung abgestimmt (Nummern, Verweise, Reihenfolge).
- **Der Standardfehler** wird im Kern selbst erarbeitet. Als neuer Teil „Stichproben ziehen“ in A2 (siehe unten) entsteht er aus der Streuung der Unterschiede vieler Stichproben, genau wie die Standardabweichung in A1 als Band aus der Streuung der Personen.
- **Varianz** wird dort, wo sie gebraucht wird (ANOVA), als Fachbegriff mit „Kurz gesagt“ eingeführt.

## Nicht-Ziele

- Keine neue Statistik über das Kapitel hinaus.
- Die alte Atlas-Seite (`src/chapter/s07`) bleibt unverändert, ihre Nummerierung auch.
- Andere Kapitel werden erst nach Freigabe von K07 umgebaut.

## Aufteilung K07

| Reiter | Anzeige | intern | Inhalt |
|---|---|---|---|
| Aufgaben | Aufgabe 1 | `a1` | Mittelwerte vergleichen, unverändert (Teil 3 führt die Standardabweichung als Band ein) |
| Aufgaben | Aufgabe 2 | `a2` | t-Test, Schritt 1 bis 5; Anfassen jetzt: Augenmaß → **Stichproben ziehen** (neu, ersetzt „Über Kreuz“) → Standardfehler-Regler → t → Intervall → Wann fällt die 0 hinein? |
| Übungsaufgaben | Übung 1 | `u1` | Das Ergebnis in einem Satz berichten: der Bericht-Baukasten (Schritt `a2-b`), bisher A2 Schritt 6 |
| Übungsaufgaben | Übung 2 | `a3` | Macht Abitur zufriedener? (signifikant oder groß, Welch) |
| Übungsaufgaben | Übung 3 | `a4` | Links, rechts und der Wohnort (ANOVA, Tukey) |
| Übungsaufgaben | Übung 4 | `a5` | Vertrauen in Institutionen (Korrelationsmatrix) |

- **Interne Ids bleiben.** Schritt-, Fragen- und Speicher-Ids ändern sich nicht, damit der Fortschritt erhalten bleibt.
- **Nummern in Texten:** Im Lernpfad heißt es „Übung 2/3/4“ statt „Aufgabe 3/4/5“. Texte aus `content.ts` schreibt `umschreiben` in `kapitel.js` um.
- **Zeit Kern:** A1 etwa 20 Minuten, A2 etwa 25 Minuten. Der neue Teil kostet etwa so viel, wie „Über Kreuz“ frei macht.
- **Warum „Über Kreuz“ weichen darf:** Dieselbe Idee (Personen gegen Mittelwert) baut A1 Teil 4 schon selbst, und für den t-Test ist der Standardfehler wesentlicher.

## Engine (gilt für alle Kapitel, rückwärtsverträglich)

- **`uebung: true`** an einer Aufgabe stellt sie in den Reiter „Übungsaufgaben“ (`#p-uebungen`) statt in „Aufgaben“. Optional ist `nr`, die angezeigte Nummer; ohne sie zählt die Engine innerhalb des Reiters.
- **Kopf der Aufgabe:**
  - Die Marke zeigt „Ü1“ statt „A1“.
  - Der Titel lautet „Übung 1: …“.
  - Das Schild zeigt „Zum Üben“ statt „Pflicht“ oder „Zusatz“.
- **Weiter-Links:**
  - Der letzte Kern-Link führt zu den Übungsaufgaben.
  - Die letzte Übung führt zu „Mitnehmen“.
- **Reiter-Sichtbarkeit:** Ohne Übungen bleibt der Reiter verborgen; andere Kapitel ändern sich nicht.
- **Fortschrittsleiste:** Sie zeigt die Übungen unter einer eigenen Überschrift. „Pflicht: x von y“ zählt nur Kern-Aufgaben mit `pflicht`.
- **Sprünge:** Ein Link `#a4` öffnet den Reiter, in dem das Ziel steht.
- **„Fürs Plenum“** heißt bei Übungen „Für die nächste Sitzung“.

## Neuer Teil „Stichproben ziehen“ (A2 Zum Anfassen, Teil 2)

- **Grundgesamtheit:** Gezogen wird aus den echten gewichteten Verteilungen von `pt03` ohne und mit Abitur (`PT03_ABITUR_STUFEN`). Es gibt nur Aggregate, keine Mikrodaten.
- **Ablauf:**
  - Je Stichprobe werden 25 Befragte pro Gruppe gezogen. Der Unterschied der Mittelwerte (mit minus ohne) landet als Punkt auf einer Achse mit der gestrichelten 0 („kein Unterschied“).
  - Gezogen wird erst einzeln, dann mit „40 auf einmal“.
  - Der Zufallsgenerator hat einen festen Startwert, alle sehen dieselbe Folge, und sie ist testbar.
- **Aufgabe:** Ein Band um die Mitte der Punkte so breit ziehen, dass etwa zwei von drei Unterschieden darin liegen.
  - Geprüft wird am Anteil der gezogenen Punkte (55 bis 80 %), mindestens 50 Stichproben.
  - Tipp: „Wie das Band in Aufgabe 1, nur für Unterschiede statt für Personen.“
- **Danach:**
  - Die Streuung der Unterschiede heißt **Standardfehler**, Kurz gesagt: wie stark ein Ergebnis wackelt, wenn man neu zieht. Bei 25 je Gruppe sind das etwa x Punkte; die Zahl stammt aus R.
  - Einige Stichproben zeigen sogar einen Unterschied unter 0, darum braucht es einen Test.
  - Der folgende Teil (Regler) knüpft daran an: Mehr Befragte machen das Band schmaler.

## Den Entwicklern überlassen

- Wie Punkte, Band und Knöpfe genau gezeichnet werden; dabei gelten die Baukasten-Regeln (README in `lernpfad/react/anfassen/`).
- Die genaue Formulierung der Texte, im Erklärstil Fachbegriff plus „Kurz gesagt“.
