// Kapitel 3, Reiter „Mitnehmen“: das Wichtigste mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
// Kursplan (26.11.2026): erst der Kern (Aufgabe 1 bis 3), dann die Übungen. Selbsttest aus SELF_TEST_LERNPFAD, Skript aus SCRIPT_LERNPFAD, Dateiname aus content.ts.
import type { ReactNode } from 'react';
import type { MitnehmenDaten } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';
import { SCRIPT_LERNPFAD, SELF_TEST_LERNPFAD } from '@atlas/chapter/s03/content';

const WICHTIG: [ReactNode, string, string][] = [
  [<>Eine Häufigkeitstabelle zeigt für jeden Wert, wie viele (N, die <Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff>) und welcher Anteil (Prozent, die <Begriff id="relative-haeufigkeit">relative Häufigkeit</Begriff>). Cum. % zählt die Valid % von oben nach unten zusammen.</>, 'k1-spalten', 'Die Spalten von frequency()'],
  [<><Begriff id="modus">Modus</Begriff>: häufigster Wert, die Zeile mit dem größten N. <Begriff id="median">Median</Begriff>: Wert der Person in der Mitte der sortierten Reihe, in der Tabelle die erste Zeile mit Cum. % ab 50.</>, 'k1-mitte', 'Modus und Median'],
  [<>Jede Prozentzahl hat eine <Begriff id="prozentbasis">Prozentbasis</Begriff>. Raw % teilt durch alle Befragten, Valid % durch die gültigen Antworten. Je größer die Basis, desto kleiner der Anteil; ein ehrlicher Satz nennt sie.</>, 'k2-basis', 'Prozent wovon?'],
  [<>Fehlende Werte tragen im ALLBUS einen Code mit Grund: nie gefragt (Split, Filter), nicht beantwortet (keine Angabe, weiß nicht, verweigert) oder beim Erfassen verloren. Fehlend heißt nicht verweigert.</>, 'k2-gruende', 'Warum eine Antwort fehlt'],
  [<>Der <Begriff id="mittelwert">Mittelwert</Begriff> ist der Schwerpunkt der Werte: Summe geteilt durch Anzahl. Dort ist die Wippe im Gleichgewicht; die <Begriff id="abweichung">Abweichungen</Begriff> links und rechts sind zusammen gleich lang.</>, 'km-wippe', 'Die Wippe'],
  [<>Ein <Begriff id="ausreisser">Ausreißer</Begriff> zieht den Mittelwert mit, den Median kaum. Welche Mitte passt, sagt das <Begriff id="skalenniveau">Skalenniveau</Begriff>: nominal Modus, ordinal Median, metrisch Mittelwert, bei Ausreißern oder Schiefe dazu der Median.</>, 'k5-tafel', 'Die Tafel: welche Mitte?'],
  [<>In R: <code>allbus %&gt;% frequency(…)</code> zählt aus, <code>allbus %&gt;% describe(…)</code> fasst eine Variable mit Zahlen in Kennwerten zusammen. R schreibt Kommazahlen mit Punkt.</>, 'km-describe', 'Kennwerte mit describe()'],
  [<>Übungen: zwei Kategorien zusammenfassen (Übung 1), eine eigene Basis festlegen (Übung 2), Mittelwert und Median bei schiefen Verteilungen (Übung 3 und 4). Ergebnisse schwanken von <Begriff id="stichprobe">Stichprobe</Begriff> zu Stichprobe, mit mehr Befragten weniger (Übung 5).</>, 'ku5-stichproben', 'Ergebnisse schwanken'],
];

const SELBST_KARTE: [string, string][] = [
  ['k2-basis', 'Prozent wovon?'],
  ['k1-spalten', 'Die Spalten von frequency()'],
  ['k2-satz', 'Ein ehrlicher Satz nennt die Basis'],
  ['k5-tafel', 'Die Tafel: welche Mitte?'],
  ['km-ausreisser', 'Mittelwert oder Median?'],
  ['km-wippe', 'Die Wippe: Mittelwert und Abweichung'],
];

export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 7.4', selbsttest: SELF_TEST_LERNPFAD, skript: SCRIPT_LERNPFAD };
