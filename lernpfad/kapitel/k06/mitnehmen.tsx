// Kapitel 6, Reiter „Mitnehmen“: das Wichtigste aus Kern und Übungen (Kursplan 26.11.2026) mit Verweisen in Verstehen,
// Karten zum Nachlesen je Selbsttest-Frage (SELF_TEST_LERNPFAD aus content.ts, in derselben Reihenfolge).
import type { ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import type { MitnehmenDaten } from '../../react/typen';
import { SELF_TEST_LERNPFAD } from '@atlas/chapter/s06/content';

const WICHTIG: [ReactNode, string, string][] = [
  [<>Der ALLBUS befragt den Osten absichtlich stärker (32 statt 17 von 100), eine <Begriff id="disproportionale-stichprobe">disproportionale Stichprobe</Begriff>. Für Aussagen über ganz Deutschland rechnest du <Begriff id="gewichte">gewichtet</Begriff> mit <code>weights = wghtpew</code>; das Gewicht ist Anteil in Deutschland geteilt durch Anteil in der Stichprobe.</>, 'k1-gewicht', 'Wie groß ist ein Gewicht?'],
  [<>Gewichtung verschiebt eine Zahl für ganz Deutschland, wenn sich West und Ost unterscheiden: Sie rückt näher an den Landesteil, der mit Gewicht stärker zählt. Innerhalb eines Landesteils ändert sie fast nichts.</>, 'k1-mischung', 'Das Mischpult der Gewichtung'],
  [<><b><Begriff id="chi-quadrat">Chi-Quadrat</Begriff></b> zählt die Abstände aller Zellen von den <Begriff id="erwartete-haeufigkeit">erwarteten Häufigkeiten</Begriff> zusammen: (beobachtet − erwartet)² ÷ erwartet. Es wächst mit der Zahl der Befragten und ist darum keine Stärke.</>, 'k2-chi', 'Chi-Quadrat als Zahl'],
  [<><b><Begriff id="cramers-v">Cramér-V</Begriff></b> teilt Chi-Quadrat durch das größtmögliche Chi-Quadrat, n × (k − 1) mit k als kleinerer Zahl von Zeilen und Spalten, und zieht die Wurzel: V = √(χ² ÷ (n × (k − 1))), eine Zahl von 0 bis 1. Es ist eine <Begriff id="effektgroesse">Effektstärke</Begriff>: wie stark, unabhängig von der Zahl der Befragten. <Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff> (für Tabellen mit zwei Zeilen oder Spalten): ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark.</>, 'k2-staerke', 'Cramér-V als Effektstärke'],
  [<>p sagt, wie selten ein so großer Abstand in einer Welt ohne Zusammenhang wäre; V sagt, wie stark der Zusammenhang ist. Bei vielen Befragten wird auch ein schwacher Zusammenhang signifikant; darum gehört V immer dazu.</>, 'k2-ausgabe', 'Die Zeile von chi_square()'],
  [<>Im <b><Begriff id="streudiagramm">Streudiagramm</Begriff></b> ist jede Person ein Punkt. <b><Begriff id="pearson">Pearson-r</Begriff></b> zählt nicht Personen, sondern Rechtecke: Jede Person hat zwei <Begriff id="abweichung">Abweichungen</Begriff> von den Mittelwerten; Abweichung mal Abweichung ist ihr Rechteck, plus im Gleichlauf (Plus-Felder um das Kreuz der Mittelwerte), minus im Gegenlauf. r = Summe der Rechtecke ÷ √(<Begriff id="quadratsumme">Quadratsumme</Begriff> × Quadratsumme), also erreicht ÷ höchstens möglich, von −1 (fallend) bis +1 (steigend). Für die Stärke gilt dieselbe Faustregel wie bei V.</>, 'k4-pearson', 'Pearson-r'],
  [<>r sieht nur Geraden: Bei einem Bogen (erst steigend, dann fallend) kann r nahe 0 liegen, und ein einzelner <Begriff id="ausreisser">Ausreißer</Begriff> kann r stark verändern. Darum erst das Streudiagramm, dann r. Und ein Zusammenhang ist keine Ursache.</>, 'k4-ausreisser', 'Was r nicht sieht'],
  [<>In den Übungen: Haben beide Merkmale eine Reihenfolge, vergleichen <Begriff id="gamma">Gamma</Begriff> und <Begriff id="tau-b">Tau-b</Begriff> Paare: Gleichlauf-Paare gegen Gegenlauf-Paare. Gamma lässt Gleichstände (<Begriff id="bindung">Bindungen</Begriff>) weg und fällt größer aus. <Begriff id="spearman">Spearman-ρ</Begriff> rechnet mit Rängen und verträgt Ausreißer. Eine <Begriff id="drittvariable">Drittvariable</Begriff> prüfst du innerhalb ihrer Kategorien.</>, 'k3-paare', 'Gleichlauf-Paar oder Gegenlauf-Paar?'],
  [<>Übung 6 verknüpft Sitzung 1 bis 6; was dort zusammengehört, steht gesammelt in Verstehen zu Übung 6.</>, 'kw-zusammenhang', 'Zwei Variablen: Verfahren, Maß und p'],
  [<>In R: Datensatz vorn (<code>allbus %&gt;%</code>), dann das Maß mit zwei Variablen und dem Gewicht, etwa <code>chi_square(&lt;x&gt;, &lt;y&gt;, weights = wghtpew)</code> oder <code>pearson_cor(&lt;x&gt;, &lt;y&gt;, weights = wghtpew)</code>.</>, 'r2', 'Ein Zusammenhangsmaß in R'],
];

const SELBST_KARTE: [string, string][] = [
  ['k1-ost', 'Der Osten ist stärker vertreten'],
  ['k1-landesteil', 'Ein Landesteil'],
  ['k5-baum', 'Das niedrigere Skalenniveau entscheidet'],
  ['k2-ausgabe', 'Die Zeile von chi_square()'],
  ['k4-ausreisser', 'Was r nicht sieht'],
];

export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 7', selbsttest: SELF_TEST_LERNPFAD };
