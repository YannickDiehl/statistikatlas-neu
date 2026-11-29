// Kapitel 11, Reiter „Mitnehmen“ (Kursplan 26.11.2026): das Wichtigste mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
// Selbsttest aus SELF_TEST_LERNPFAD (die Fragen der Atlas-Seite mit Verweisen auf Verstehen und eine zur Wahrscheinlichkeit); Skript aus
// SCRIPT_LERNPFAD (unten; ohne die beiden Taschenrechner-Vorlagen, die der Lernpfad nicht nutzt).
import type { ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import type { MitnehmenDaten } from '../../react/typen';
import { SCRIPT_FILE, SCRIPT_PARTS, SELF_TEST_LERNPFAD, TEMPLATES } from '@atlas/chapter/s11/content';
import { parseMarks } from '@atlas/chapter/workshop/editor';

/** Skript zum Mitnehmen: alle Vorlagen ohne Probier-Werkstätten und ohne die Taschenrechner-Vorlagen a1r und a1c (im Lernpfad rechnest
 *  du dort ohne Vorlage); markierte Stellen mit ihrem Beispielwert. */
const SCRIPT_LERNPFAD = '# Sitzung 11: Logistische Regression\n# Statistikatlas, Methoden Ib, ALLBUS 2023 (ZA8831 v1.3.0), gewichtet mit wghtpew\n# Markierte Stellen aus dem Lernpfad stehen hier mit ihrem Beispielwert.\n\n'
  + SCRIPT_PARTS.filter(k => k !== 'a1r' && k !== 'a1c').map(k => `# ---- ${TEMPLATES[k].title} ----\n${parseMarks(TEMPLATES[k].code).code}\n`).join('\n');

const WICHTIG: [ReactNode, string, string][] = [
  [<>Eine <Begriff id="wahrscheinlichkeit">Wahrscheinlichkeit</Begriff> ist ein Anteil auf lange Sicht und liegt zwischen 0 und 1. Bei einer <Begriff id="dichotom">0/1-Variable</Begriff> ist der Mittelwert der Anteil der Einsen. Eine Gerade würde über 100 % und unter 0 % hinauslaufen; die <Begriff id="logistische-regression">logistische Regression</Begriff> zeichnet eine S-Kurve.</>, 'k1-gerade', 'Warum eine Gerade scheitert'],
  [<>Drei Sprachen: Wahrscheinlichkeit (0 bis 1), <Begriff id="odds">Chance</Begriff> (Odds) = Ja durch Nein, „9 zu 1“, <Begriff id="logit">Logit</Begriff> = ln(Chance). Die Chance ist keine Wahrscheinlichkeit: 90 % heißt Chance 9.</>, 'k1-sprachen', 'Drei Sprachen'],
  [<>Das Modell rechnet in Logits: Logit = Konstante + B × Wert, eine Gerade im Logit und eine S-Kurve in Prozent.</>, 'k2-logit', 'Gerade im Logit'],
  [<>Exp(B), die <Begriff id="odds-ratio">Odds Ratio</Begriff>, ist der Faktor, mit dem die Chance je Einheit malgenommen wird, nicht die Wahrscheinlichkeit. Über 1: die Chance steigt; unter 1: sie sinkt; 1: kein Zusammenhang. Bei mehreren Prädiktoren gilt er bei gleichem Wert der anderen.</>, 'k2-faktor', 'Exp(B): ein Faktor'],
  [<>Derselbe Faktor bringt je nach Ausgangspunkt verschieden viele Prozentpunkte (Aufgabe 2, Schritt 1 und 4).</>, 'k3-zwei-schritte', 'Zwei Ausgangspunkte'],
  [<>In den Übungen: <Begriff id="vorhergesagte-wahrscheinlichkeit">vorhergesagte Wahrscheinlichkeiten</Begriff> für zwei Beispielpersonen und der <Begriff id="marginale-effekte">AME</Begriff> als Mittel in Prozentpunkten (Übung 1); die <Begriff id="trefferquote">Trefferquote</Begriff> immer mit der <Begriff id="basisrate">Basisrate</Begriff> vergleichen, −2LL mit dem <Begriff id="nullmodell">Nullmodell</Begriff>, <Begriff id="pseudo-r2">Nagelkerke R²</Begriff> ist kein Anteil erklärter Varianz (Übung 2); (Exp(B) − 1) × 100 ist die Veränderung der Chance in Prozent (Übung 4).</>, 'k4-treffer', 'Trefferquote'],
  [<>Übung 5 verknüpft Sitzung 7 bis 11 mit den Sitzungen davor; was dort zusammengehört, steht gesammelt in Verstehen zu Übung 5.</>, 'kw-verfahren', 'Welches Verfahren passt?'],
  [<>In R: <code>logistic_regression(&lt;AV&gt; ~ &lt;Prädiktor 1&gt; + &lt;Prädiktor 2&gt;, weights = wghtpew)</code>, dann <code>summary()</code>. Jede Vorlage bildet ihre Variablen mit <code>rec()</code> in <code>mutate()</code> selbst. Vorher die abhängige Variable mit <code>frequency()</code> auszählen; danach Personen mit <code>tibble()</code> bauen und mit <code>predict(…, type = "response")</code> ihre Wahrscheinlichkeiten rechnen; <code>marginal_effects()</code> mittelt die Prozentpunkte.</>, 'k2-modell', 'Das Modell in R'],
];

const SELBST_KARTE: [string, string][] = [
  ['k1-sprachen', 'Drei Sprachen'],
  ['k2-faktor', 'Exp(B): ein Faktor'],
  ['k3-rueckweg', 'Vom Logit zurück zur Wahrscheinlichkeit'],
  ['k3-zwei-schritte', 'Zwei Ausgangspunkte auf der S-Kurve'],
  ['k4-treffer', 'Trefferquote'],
  ['k1-gerade', 'Warum eine Gerade scheitert'],
];

export const MITNEHMEN: MitnehmenDaten = {
  wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 9.8',
  selbsttest: SELF_TEST_LERNPFAD, skript: SCRIPT_LERNPFAD, skriptDatei: SCRIPT_FILE,
};
