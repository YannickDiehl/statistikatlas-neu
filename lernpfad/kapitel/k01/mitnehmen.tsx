// Kapitel 1, Reiter „Mitnehmen“ (Kursplan 26.11.2026): das Wichtigste mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
// Selbsttest aus SELF_TEST_LERNPFAD (Verweise auf Verstehen; TNZ: FILTER statt SPLIT; eine Frage zur Stichprobe). Nennt keine Lösung der
// Teile zum Anfassen (nicht die Größe der Grundgesamtheit, keine Zelle und keine Anzahl der kleinen Befragung; Test in content.test.ts).
import type { ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import type { MitnehmenDaten } from '../../react/typen';
import { SELF_TEST_LERNPFAD } from '@atlas/chapter/s01/content';

const WICHTIG: [ReactNode, string, string][] = [
  [<>Ein Datensatz ist eine <Begriff id="datenmatrix">Datenmatrix</Begriff>: Jede Zeile ist ein Fall (eine befragte Person), jede Spalte eine Variable (eine Frage), in jeder Zelle steht ein Wert.</>, 'k1-matrix', 'Die Datenmatrix'],
  [<>Im Datensatz stehen <b>Codes</b>, keine Wörter und keine Anzahlen. Was ein Code heißt, sagt sein <Begriff id="wertelabel">Wertelabel</Begriff> im Codebuch.</>, 'k1-matrix', 'Zeile, Spalte, Zelle'],
  [<>Die Befragten sind eine <Begriff id="stichprobe">Stichprobe</Begriff>. Was im Datensatz steht, gilt zuerst für sie, nicht für alle, für die sie sprechen sollen; wie man auf alle schließt, kommt in Sitzung 5.</>, 'k1-stichprobe', 'Für wen stehen die Befragten?'],
  [<>Eine Zeile lesen: <b>Objekt</b> <code>&lt;-</code> <b>Funktion</b>(<b>Argumente</b>). Text steht in Anführungszeichen, Namen von Objekten und Variablen nicht. Im <b>Environment</b> stehen alle Objekte, die R kennt; bei einer Tabelle dahinter die Zeilen (obs.) und Spalten (variables).</>, 'r1', 'Eine Zeile R lesen'],
  [<><code>find_var()</code> sucht in Variablennamen und Variablenlabels. Kein Treffer heißt nicht „gibt es nicht“ (ae, oe, ue, Wortanfang, anderes Wort), ein Treffer heißt nicht „passt“ (Label lesen, <Begriff id="validitaet">Validität</Begriff>).</>, 'k2-anders', 'Kein Treffer? Anders suchen'],
  [<><code>frequency()</code> zeigt Codes, Wertelabels und Anzahlen. Negative Codes sind <Begriff id="fehlende-werte">fehlende Werte</Begriff>; <b>TNZ</b> heißt: Die Frage wurde gar nicht gestellt. Gültige Antworten = alle Befragten minus alle fehlenden Werte; nur mit ihnen rechnest du.</>, 'k3-fehlend', 'Fehlende Werte'],
  [<>In den Übungen: mit R rechnen und RStudio mit Projekt und Startblock einrichten (Übung 1), Treffer lesen und Scheintreffer erkennen (Übung 2), eine Variable in einem Satz beschreiben (Übung 3), Fehlermeldungen lesen und reparieren (Übung 4).</>, 'k1-projekt', 'Ein Projekt'],
];

/** Je Frage aus SELF_TEST_LERNPFAD (content.ts), in derselben Reihenfolge. */
const SELBST_KARTE: [string, string][] = [
  ['r1', 'Eine Zeile R lesen'],
  ['k2-anders', 'Kein Treffer? Anders suchen'],
  ['k3-fehlend', 'Fehlende Werte'],
  ['k2-passt', 'Ein Treffer ist ein Kandidat'],
  ['k1-pakete', 'Pakete und Startblock'],
  ['k1-stichprobe', 'Für wen stehen die Befragten?'],
];

export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 1 und Abschnitt 4.4', selbsttest: SELF_TEST_LERNPFAD };
