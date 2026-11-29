// Kapitel 4, Reiter „Mitnehmen“: das Wichtigste mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
// Kursplan (26.11.2026): erst der Kern (Aufgabe 1 und 2), dann die Übungen. 29.11.2026: Warum Grafiken und die Grammar of Graphics vorn;
// die Achse (k1-achse) steht seitdem in Übung 5 und bleibt als Karte zum Nachlesen im Selbsttest.
import type { ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import type { MitnehmenDaten } from '../../react/typen';
import { SELF_TEST_LERNPFAD } from '@atlas/chapter/s04/content';

const WICHTIG: [ReactNode, string, string][] = [
  [<>Statistik verdichtet viele Antworten zu wenigen Zahlen. Eine Grafik verdichtet noch einmal: Sie zeigt Höhen, Lagen und Muster auf einen Blick, wo eine Tabelle Zeile für Zeile gelesen wird.</>, 'k1-warum', 'Warum Grafiken?'],
  [<>Jede Grafik ist nach der <Begriff id="grammar-of-graphics">Grammar of Graphics</Begriff> gebaut: Daten, eine <Begriff id="aesthetic">Zuordnung</Begriff> (<code>aes()</code>: welche Variable wohin) und eine <Begriff id="geometrie">Geometrie</Begriff> (<code>geom_…()</code>: die Form), dazu Beschriftung, Koordinaten und Felder. Wer einen Baustein tauscht, bekommt aus denselben Daten eine neue Grafik.</>, 'r2', 'Die Grammatik einer Grafik'],
  [<>Eine <Begriff id="verteilung">Verteilung</Begriff> zeigt, wie viele Menschen welchen Wert angegeben haben; bei wenigen Ausprägungen als <Begriff id="balkendiagramm">Balkendiagramm</Begriff>. Eine Kennzahl allein verschweigt ihre Form.</>, 'k1-verteilung', 'Eine Verteilung'],
  [<>Jede Grafik nennt Quelle, n und ob <Begriff id="gewichte">gewichtet</Begriff> wurde; <code>drop_na()</code> lässt fehlende Werte ausdrücklich weg.</>, 'k1-na', 'Fehlende Werte und n'],
  [<><b>Median</b> und <Begriff id="quartil">Quartile</Begriff> teilen die geordneten Werte in Hälften und Viertel. Die Box reicht von Q1 bis Q3, ihre Länge ist der <Begriff id="interquartilsabstand">Interquartilsabstand</Begriff>.</>, 'k4-lineal', 'Vom Lineal zum Boxplot'],
  [<>Die <Begriff id="abweichung">Abweichung</Begriff> ist der Abstand einer Person vom Mittelwert. Die <b><Begriff id="standardabweichung">Standardabweichung</Begriff></b> ist der typische Abstand: Im Band Mittelwert ± eine Standardabweichung liegen bei Verteilungen mit einem Gipfel, die nicht stark schief sind, etwa zwei von drei; das ist eine Faustregel. Ihr Quadrat heißt <Begriff id="varianz">Varianz</Begriff>.</>, 'k4-band', 'Das Band'],
  [<>Die Box hängt an der Reihenfolge, das Band an jedem Wert. Bei schiefen Verteilungen mit wenigen sehr hohen Werten beschreiben Median und Box die Streuung ehrlicher.</>, 'k4-schief', 'Box oder Band?'],
  [<>In R: Daten mit der <Begriff id="pipe">Pipe</Begriff> <code>%&gt;%</code> weiterreichen, ab <code>ggplot()</code> Schichten (<Begriff id="layer">Layer</Begriff>) mit <code>+</code> auflegen. <code>group_by()</code> vor <code>describe()</code> rechnet Mittelwert, Median, SD und IQR je Gruppe.</>, 'k4-sd', 'SD je Gruppe in R'],
  [<>Übungen: Formen erkennen (Übung 1). <Begriff id="histogramm">Histogramm</Begriff> mit passender <Begriff id="klasse">Klassenbreite</Begriff> (Übung 2). Ein <Begriff id="achsenausschnitt">Achsenausschnitt</Begriff> ändert nur das Bild, <code>filter()</code> ändert, wer mitgerechnet wird (Übung 3). In der <Begriff id="normalverteilung">Normalverteilung</Begriff> liegen im doppelten Band etwa 95 von 100 (Übung 4). Fehlende Werte haben eigene Codes mit Gründen; „Total missing“ zählt sie, und Balken beginnen bei 0 (Übung 5).</>, 'ku4-normal', 'Die Normalverteilung'],
];

const SELBST_KARTE: [string, string][] = [['k2-formen', 'Formen erkennen'], ['k4-lineal', 'Vom Lineal zum Boxplot'], ['k5-wahl', 'Welche Grafik?'], ['k1-na', 'Fehlende Werte und n'], ['k1-achse', 'Achse und Bildunterschrift'], ['k4-band', 'Das Band'], ['k4-schief', 'Box oder Band?']];

// Prüf dich selbst: die fünf Fragen der Atlas-Seite und zwei zum Band (SELF_TEST_LERNPFAD in content.ts).
export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 6', selbsttest: SELF_TEST_LERNPFAD };
