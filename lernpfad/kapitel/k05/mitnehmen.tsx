// Kapitel 5, Reiter „Mitnehmen“: das Wichtigste (wörtlich aus Session5.tsx) mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
import type { ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import type { MitnehmenDaten } from '../../react/typen';
import { SELF_TEST_LERNPFAD } from '@atlas/chapter/s05/content';

// Kursplan (26.11.2026): erst der Kern (Aufgabe 1 bis 3), dann die Übungen. Seit Auftrag 2 (29.11.2026) nach dem Weg des Prototyps:
// Randverteilung und gemeinsame Verteilung, drei Brillen, erwartete Häufigkeiten, Chi-Quadrat, warum Stichproben, p-Wert.
const WICHTIG: [ReactNode, string, string][] = [
  [<>Eine <b><Begriff id="kreuztabelle">Kreuztabelle</Begriff></b> zählt die Kombinationen zweier Variablen. Die Zeilen sind die Gruppen, die Spalten die Antworten; jede Zelle ist eine <Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff>. Am Rand stehen die <b><Begriff id="randhaeufigkeit">Randverteilungen</Begriff></b>, jede Frage für sich; nur das Innere, die <b><Begriff id="gemeinsame-verteilung">gemeinsame Verteilung</Begriff></b>, zeigt, wie beide zusammenhängen. Anzahlen aus verschieden großen Gruppen sind kein fairer Vergleich. In der Tabelle steht nur, wer bei beiden Variablen eine gültige Angabe hat.</>, 'k1-tabelle', 'Eine Kreuztabelle lesen'],
  [<><b>Wer ist 100 %?</b> Das bestimmt die Frage. Drei Brillen: Mit der Zeilen-Brille ist jede Zeile 100 % (<b><Begriff id="zeilenprozente">Zeilenprozente</Begriff></b>), mit der Spalten-Brille jede Spalte (<Begriff id="spaltenprozente">Spaltenprozente</Begriff>), mit der Gesamt-Brille die ganze Tabelle (<Begriff id="gesamtprozente">Gesamtprozente</Begriff>). Für einen Vergleich ist jede Gruppe der <Begriff id="unabhaengige-variable">UV</Begriff> 100 %; den Abstand nennst du in <b><Begriff id="prozentpunkte">Prozentpunkten</Begriff></b>.</>, 'k3-vergleich', 'Drei Arten von 100 %'],
  [<>Eine Kreuztabelle zeigt einen <Begriff id="zusammenhang">Zusammenhang</Begriff>, keine <Begriff id="kausalitaet">Ursache</Begriff>. Nenne n, wer fehlt und dass ungewichtet gerechnet wurde.</>, 'k3-deuten', 'Vergleichen und deuten'],
  [<>Ohne Zusammenhang (<Begriff id="nullhypothese">Nullhypothese</Begriff>) hätte jede Gruppe denselben Anteil wie alle zusammen. Die Anzahlen, die dann in den Zellen stünden, sind die <b><Begriff id="erwartete-haeufigkeit">erwarteten Häufigkeiten</Begriff></b>: Zeilensumme × Spaltensumme ÷ N. Ohne Zusammenhang heißt nicht, dass alle Zellen gleich voll sind.</>, 'kz-null', 'Erwartete Häufigkeiten'],
  [<><b><Begriff id="chi-quadrat">Chi-Quadrat</Begriff></b> fasst den Abstand der ganzen Tabelle von der erwarteten zusammen: je Zelle (beobachtet − erwartet)² ÷ erwartet, dann die Summe. 0 hieße: genau wie ohne Zusammenhang.</>, 'kz-chi', 'Chi-Quadrat als Abstand'],
  [<>Befragt wird eine <Begriff id="stichprobe">Stichprobe</Begriff>, wissen will man etwas über die <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff>. Auch ohne Zusammenhang dort weicht jede Stichprobe etwas von der erwarteten Tabelle ab. Darum spielt ein Test viele Stichproben aus einer Welt ohne Zusammenhang durch.</>, 'kz-ziehen', 'Warum Stichproben?'],
  [<>Der <b><Begriff id="p-wert">p-Wert</Begriff></b> sagt, wie oft ein mindestens so großer Abstand vorkäme, wenn es in der Grundgesamtheit keinen Zusammenhang gäbe. Unter 0,05, einer Konvention, heißt das Ergebnis <b><Begriff id="signifikanzniveau">signifikant</Begriff></b>. p ist nicht die Wahrscheinlichkeit, dass es Zufall ist. Ob ein Abstand signifikant wird, hängt an seiner Größe und an der Zahl der Befragten; signifikant heißt nicht groß.</>, 'kz-p', 'p-Wert und Signifikanz'],
  [<>In R: <code>crosstab(&lt;Zeilenvariable&gt;, &lt;Spaltenvariable&gt;, percentages = "row")</code> zeigt die Tabelle mit der Zeilen-Brille, <code>chi_square(&lt;Zeilenvariable&gt;, &lt;Spaltenvariable&gt;)</code> testet sie (Chi-Quadrat-Test): p ablesen, V steht daneben.</>, 'k5-chi', 'Der Chi-Quadrat-Test in R'],
  [<>Übungen: <b><Begriff id="rekodieren">Umkodieren</Begriff></b> fasst Antworten nach Regeln zu Gruppen zusammen; wer in keine Gruppe gehört, wird NA, nicht 0 (Übung 1). Dieselbe Zelle deiner echten Tabelle mit allen drei Basen (Übung 2). <b><Begriff id="umpolen">Umpolen</Begriff></b> dreht eine Skala um (Übung 4).</>, 'k1-zuschnitt', 'Kategorien zusammenfassen'],
];

const SELBST_KARTE: [string, string][] = [
  ['k2-drei', 'Drei Fragen an eine Zelle'],
  ['k1-nichtwahl', 'Wer in keiner Regel steht'],
  ['k3-vergleich', 'Drei Arten von 100 %'],
  ['k3-deuten', 'Vergleichen und deuten'],
  ['k4-richtung', 'Zwei Aussagen, zwei Richtungen'],
  ['k2-ergebnis', 'Wer in der Tabelle steht'],
  ['kz-p', 'p-Wert und Signifikanz'],
];

// Prüf dich selbst: die sechs Fragen der Atlas-Seite und eine zum p-Wert (SELF_TEST_LERNPFAD in content.ts).
export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 5 und 7', selbsttest: SELF_TEST_LERNPFAD };
