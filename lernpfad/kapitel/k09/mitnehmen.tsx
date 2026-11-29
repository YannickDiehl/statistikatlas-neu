// Kapitel 9, Reiter „Mitnehmen“ (Kursplan 26.11.2026): das Wichtigste mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
// Selbsttest aus SELF_TEST_LERNPFAD (Verweise auf Aufgaben und Übungen, dazu eine Frage zur Varianz); Skript und Dateiname aus content.ts.
import type { ReactNode } from 'react';
import type { MitnehmenDaten } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';
import { SELF_TEST_LERNPFAD } from '@atlas/chapter/s09/content';

const WICHTIG: [ReactNode, string, string][] = [
  [<>Eine <b><Begriff id="lineare-regression">lineare Regression</Begriff></b> legt die Gerade durch ein Streudiagramm, bei der die Summe der quadrierten <Begriff id="residuum">Residuen</Begriff> am kleinsten ist (<Begriff id="kleinste-quadrate">kleinste Quadrate</Begriff>). Ein Residuum ist beobachtet minus vorhergesagt.</>, 'k2-quadrate', 'Kleinste Quadrate'],
  [<>Vorhersage = Konstante + Steigung × Wert der UV. Die <b>Steigung B</b> sagt, um wie viel die Vorhersage pro Einheit der UV steigt, in der Einheit der AV. Die <b>Konstante</b> ist die Höhe bei UV = 0; gibt es die 0 nicht, braucht man sie nur zum Rechnen.</>, 'k1-formel', 'Konstante und Steigung'],
  [<>Die <b><Begriff id="varianz">Varianz</Begriff></b> ist das Durchschnittsquadrat der Abweichungen vom Mittelwert: eine Fläche. Ihre Seite ist die Standardabweichung. Ohne UV ist der Mittelwert die Linie mit den kleinsten Quadraten.</>, 'kv-varianz', 'Varianz'],
  [<><b>R²</b> sagt, welchen Anteil der Quadrate um den Mittelwert die Gerade wegnimmt. Mit einer UV ist R² = r². Steil heißt nicht gut: Steigung und R² getrennt lesen.</>, 'k2-r2', 'R²'],
  [<>Der <b><Begriff id="standardfehler-schaetzung">Standardfehler der Schätzung</Begriff></b> ist die halbe Breite des Bands um die Gerade: wie weit die Vorhersage typischerweise danebenliegt. Ohne UV wäre es die Standardabweichung der AV.</>, 'kv-band', 'Das Band um die Gerade'],
  [<>Sig. und das Konfidenzintervall der Steigung liest du wie in Sitzung 5 und 7: Wäre eine so steile Gerade ohne Zusammenhang selten, und welche Steigungen sind plausibel?</>, 'k1-ablesen', 'Zahlen in der Ausgabe finden'],
  [<>Voraussetzungen (Übungen): ein gerader Zusammenhang (<b><Begriff id="linear">Linearität</Begriff></b>), keine einzelnen Punkte, die die Gerade ziehen (<b>Ausreißer</b>), gleich große Streuung der Residuen für alle (<b><Begriff id="gleiche-fehlervarianz">gleiche Fehlervarianz</Begriff></b>). Eine Regression beschreibt einen Zusammenhang, keine Ursache.</>, 'k5-voraussetzungen', 'Voraussetzungen'],
  [<>In R: <code>allbus %&gt;% linear_regression(… ~ …, weights = wghtpew) %&gt;% summary()</code>; Coefficients zeigt die Gerade, Model Summary ihre Güte.</>, 'r2', 'Eine Formel mit Tilde'],
];

const SELBST_KARTE: [string, string][] = [
  ['k1-deuten', 'Die Steigung in Worten'],
  ['k2-residuen', 'Residuen'],
  ['k2-vergleich', 'Zwei Ausgaben vergleichen'],
  ['k3-fehlervarianz', 'Gleiche Fehlervarianz'],
  ['k4-kurve', 'Eine flache Gerade'],
  ['kv-varianz', 'Varianz'],
];

export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 9 (9.2 Einfache lineare Regression, 9.6 Residuen-Diagnostik)', selbsttest: SELF_TEST_LERNPFAD };
