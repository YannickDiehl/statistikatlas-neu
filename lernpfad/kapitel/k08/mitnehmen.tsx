// Kapitel 8, Reiter „Mitnehmen“: das Wichtigste aus Kern und Übungen (Kursplan 26.11.2026) mit Verweisen in Verstehen,
// Karten zum Nachlesen je Selbsttest-Frage (SELF_TEST_LERNPFAD aus content.ts, in derselben Reihenfolge).
import type { ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import type { MitnehmenDaten } from '../../react/typen';
import { SELF_TEST_LERNPFAD } from '@atlas/chapter/s08/content';

const WICHTIG: [ReactNode, string, string][] = [
  [<>Ein <Begriff id="konstrukt">Konstrukt</Begriff> wie Populismus misst man mit mehreren <b><Begriff id="item">Items</Begriff></b>. Ein <b>Index</b> fasst sie zu einem Wert je Person zusammen. Jede Antwort hat einen zufälligen <Begriff id="messfehler">Messfehler</Begriff>; im Mittelwert aus sieben Items zählt ein Ausrutscher nur ein Siebtel. Gegen einen Fehler, den alle Items gemeinsam haben, helfen mehrere Items nicht.</>, 'v1a', 'Warum mehrere Fragen?'],
  [<>Ein <b><Begriff id="mittelwertindex">Mittelwertindex</Begriff></b> ist der Mittelwert der <Begriff id="gueltige-werte">gültigen Antworten</Begriff> einer Person, der Schwerpunkt ihrer Antworten, und bleibt auf der Antwortskala. <code>min_valid</code> legt fest, wie viele Antworten mindestens nötig sind; eine fehlende Antwort zählt nicht als 0.</>, 'v1b', 'Eine Zeile, ein Wert'],
  [<>Die <b><Begriff id="trennschaerfe">Trennschärfe</Begriff></b> ist das r einer Aussage mit dem Mittelwert der übrigen: Wie gut passt sie zu den anderen? Ist sie stark negativ, ist die Aussage fast immer andersherum gefragt; dann polst du sie <Begriff id="umpolen">um</Begriff>, mit <code>rec(&lt;Variable&gt;, rules = "rev")</code>. Die <Begriff id="korrelationsmatrix">Korrelationsmatrix</Begriff> zeigt r für alle Paare.</>, 'v2-trenn', 'Trennschärfe und Korrelationsmatrix'],
  [<><b><Begriff id="cronbachs-alpha">Cronbachs α</Begriff></b> schätzt die <Begriff id="reliabilitaet">Reliabilität</Begriff>: wie zuverlässig die Items zusammen messen. Faustregel bei wenigen Items: ab 0,7 annehmbar, ab 0,8 gut. α steigt aber auch mit der Zahl der Items und sagt nichts über die <Begriff id="validitaet">Validität</Begriff>.</>, 'v2b', 'Formel lesen lernen: α'],
  [<>„Alpha if Deleted“ zeigt, wie hoch α ohne ein Item wäre. α steigt ohne ein Item nur, wenn es schwächer mit den übrigen zusammenhängt als diese untereinander. Ob ein Item bleibt, entscheidest du mit den Zahlen und am Inhalt.</>, 'v2c', 'Die Ausgabe von reliability()'],
  [<>Einen Index deutest du immer mit seiner Richtung: Wofür steht ein hoher <Begriff id="skalenwert">Skalenwert</Begriff>? Im Bericht nennst du Items, Richtung, Regel mit n und α.</>, 'v2-behalten', 'Soll ein Item raus?'],
  [<>Ein Mittelwertindex ist ein <Begriff id="kompensatorisch">kompensatorischer Index</Begriff>: Eine starke Antwort kann eine schwache ausgleichen. Ein <b><Begriff id="kombinationsindex">Kombinationsindex</Begriff></b> verbindet Antworten nach einer festen Regel und lässt keinen Ausgleich zu, etwa „allen zugestimmt“ oder der Inglehart-Index (Übung 2).</>, 'v4a', 'Im Schnitt oder bei allen'],
  [<>In R: <code>mutate(index = row_means(pick(…), min_valid = …))</code>, <code>reliability(…) %&gt;% summary()</code>, <code>rec(…, rules = "rev")</code>, zum Zählen <code>row_sums()</code>.</>, 'r2', 'Werkzeug: R lesen'],
];

// Reihenfolge wie SELF_TEST_LERNPFAD in content.ts: α bei 20 Items, negative Trennschärfe, min_valid, Richtung eines Index, Rangfolge.
const SELBST_KARTE: [string, string][] = [
  ['v2b', 'Formel lesen lernen: Cronbachs α'],
  ['v2-trenn', 'Trennschärfe und Korrelationsmatrix'],
  ['v1b', 'Eine Zeile, ein Wert'],
  ['v1c', 'Den Index deuten'],
  ['v4b', 'Ein klassischer Kombinationsindex: Inglehart'],
];

export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 5 und 8', selbsttest: SELF_TEST_LERNPFAD };
