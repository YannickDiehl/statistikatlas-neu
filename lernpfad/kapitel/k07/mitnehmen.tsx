// Kapitel 7, Reiter „Mitnehmen“: das Wichtigste mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
// Selbsttest, Skript und Dateiname kommen unverändert aus content.ts (SELF_TEST, SCRIPT, SCRIPT_FILE).
import type { ReactNode } from 'react';
import type { MitnehmenDaten } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';

const WICHTIG: [ReactNode, string, string][] = [
  [<>Ein höherer <b><Begriff id="mittelwert">Mittelwert</Begriff></b> beschreibt die Gruppe, nicht jede Person. Miss den Unterschied an der <Begriff id="standardabweichung">Standardabweichung</Begriff>, dem halben Band aus Sitzung 4: Ist er kürzer, überlappen die Gruppen stark. Im Lehrbuch-Bild sind die Gruppen zwei <Begriff id="normalverteilung">Normalverteilungen</Begriff>, ein Modell.</>, 'k1-abstand', 'Unterschied und Streuung'],
  [<>Von Hand (Aufgabe 1): Die Standardabweichung ist die Seite des Durchschnittsquadrats. Die Quadrate der Abweichungen vom Mittelwert zusammen, geteilt durch die <Begriff id="freiheitsgrade">Freiheitsgrade</Begriff> n − 1, ergeben die <Begriff id="varianz">Varianz</Begriff>; ihre Wurzel ist die Standardabweichung.</>, 'k1-band', 'Von den Abweichungen zum Band'],
  [<>Die Zahl in Klammern hinter t sind die Freiheitsgrade des Tests, bei zwei Gruppen etwa die Befragten minus 2 (Übung 7).</>, 'ku7-df', 'Die Zahl hinter t'],
  [<>Ein Unterschied hat drei Maßstäbe: Punkte der Skala, Standardabweichungen (Hedges&apos; g) und Standardfehler (t).</>, 'k1d', 'Die Effektstärke'],
  [<>Ergebnisse schwanken von Stichprobe zu Stichprobe. Wie stark, sagt der <b><Begriff id="standardfehler">Standardfehler</Begriff></b>: So weit liegt ein Ergebnis typischerweise neben dem wahren Wert. Er wird mit mehr Befragten kleiner.</>, 'k1a', 'Jede Stichprobe ist anders'],
  [<>Der <b><Begriff id="t-test">t-Wert</Begriff></b> ist Unterschied ÷ Standardfehler, im Bild: wie viele lila Stücke, also Standardfehler, in den Unterschied passen. Er zählt, wie viele Standardfehler der Unterschied von der 0 entfernt liegt. Wie solche Ergebnisse ohne echten Unterschied streuen, zeigt die <Begriff id="t-verteilung">t-Verteilung</Begriff>. Der <b><Begriff id="p-wert">p-Wert</Begriff></b> sagt, wie oft ein mindestens so großer Unterschied vorkäme, wenn die <b><Begriff id="nullhypothese">Nullhypothese</Begriff></b> „kein Unterschied“ stimmt; unter 0,05 heißt <b><Begriff id="signifikanzniveau">signifikant</Begriff></b>.</>, 'k1b', 'Der t-Wert'],
  [<>Das <b>95-%-<Begriff id="konfidenzintervall">Konfidenzintervall</Begriff></b>, der Unterschied ± einige Standardfehler (wie viele, legst du in Aufgabe 2, Schritt 1, Teil 3 fest), zeigt, wo der wahre Unterschied plausibel liegt: Um das eigene Ergebnis gelegt, trifft es ihn in 95 von 100 Stichproben. Enthält es die 0, ist der Unterschied nicht signifikant, aber auch nicht als „gleich“ bewiesen.</>, 'k1c', 'p-Wert und Konfidenzintervall'],
  [<>Signifikant heißt nicht groß: Die <b><Begriff id="effektgroesse">Effektstärke</Begriff></b> (Hedges&apos; g, <Begriff id="eta-quadrat">η²</Begriff>) sagt, wie groß ein Unterschied ist.</>, 'k2a', 'Signifikant oder groß?'],
  [<>Zwei Gruppen: <b>t-Test</b>, Welch-Zeile lesen. Drei oder mehr: <b><Begriff id="anova">ANOVA</Begriff></b>, danach <b><Begriff id="tukey">Tukey</Begriff></b>, weil sich bei vielen einzelnen Tests die Fehler 1. Art häufen.</>, 'k3a', 'Viele Paare, viele Tests'],
  [<>F ist Streuung zwischen den Gruppen ÷ Streuung innerhalb, ein Verhältnis wie t: Groß wird F, wenn die Gruppen weit auseinanderliegen im Vergleich zur Streuung in ihnen.</>, 'k3b', 'Zwischen gegen innerhalb: F'],
  [<>Voraussetzungen: metrische Variable, unabhängige Gruppen, genug Befragte je Gruppe, ähnliche Streuung, also <Begriff id="varianzhomogenitaet">Varianzhomogenität</Begriff> (sonst <Begriff id="welch-test">Welch-Test</Begriff>). Für Deutschland gewichten.</>, 'k2b', 'Die Voraussetzungen'],
  [<>Ein Bericht-Satz nennt die Mittelwerte, den Unterschied mit Konfidenzintervall, den Test mit p, die Effektstärke, die Quelle und das gewichtete N.</>, 'kue2', 'Voraussetzungen und Bericht'],
  [<>In R: <code>t_test(&lt;AV&gt;, group = &lt;Gruppen&gt;, weights = wghtpew)</code>, <code>oneway_anova(&lt;AV&gt;, group = &lt;Gruppen&gt;, weights = wghtpew) %&gt;% tukey_test()</code>, <code>pearson_cor(&lt;Variable 1&gt;, &lt;Variable 2&gt;, …, weights = wghtpew)</code>; <code>summary()</code> am Ende zeigt die ganze Tabelle.</>, 'r1', 'Startblock, Kette, Gewicht'],
];

const SELBST_KARTE: [string, string][] = [
  ['k2a', 'Signifikant oder groß?'],
  ['k1a', 'Jede Stichprobe ist anders'],
  ['k3a', 'Viele Paare, viele Tests'],
  ['k1c', 'p-Wert und Konfidenzintervall'],
  ['k2c', 'Welch oder Student?'],
];

export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 7.6 Mittelwertvergleiche' };
