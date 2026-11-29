// Kapitel 10, Reiter „Mitnehmen“ (Kursplan 26.11.2026): das Wichtigste mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
// Selbsttest aus SELF_TEST_LERNPFAD (die Fragen der Atlas-Seite und eine zur 0/1-Variable); je Möglichkeit eine eigene Begründung
// ({ text, why }); im Fragetext ohne Backticks (der Reiter zeigt ihn als reinen Text). Skript und Dateiname aus content.ts.
import type { ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import type { MitnehmenDaten } from '../../react/typen';
import { SELF_TEST_LERNPFAD } from '@atlas/chapter/s10/content';

const WICHTIG: [ReactNode, string, string][] = [
  [<>In einer <Begriff id="lineare-regression">multiplen Regression</Begriff> gilt jedes B bei gleichen Werten der anderen Prädiktoren. Das heißt <Begriff id="kontrollvariable">kontrollieren</Begriff>: nur Menschen mit gleichem Wert der Kontrollvariable vergleichen.</>, 'k1-kontrolle', 'Was kontrollieren heißt'],
  [<><Begriff id="bruttoeffekt">Bruttoeffekt</Begriff> (ohne Kontrolle) und <Begriff id="nettoeffekt">Nettoeffekt</Begriff> (mit Kontrolle) stimmen beide; sie beantworten verschiedene Fragen. Sag immer, was konstant gehalten wurde.</>, 'k1-kontrolle', 'Was kontrollieren heißt'],
  [<>B ändert sich nur, wenn die <Begriff id="drittvariable">Drittvariable</Begriff> mit beiden zusammenhängt: Bruttoeffekt = direkter Pfeil + Umweg über die Drittvariable. Es kann kleiner oder größer werden (dann heißt es <Begriff id="suppression">Suppression</Begriff>).</>, 'k1-dritt', 'Drittvariable und Pfaddiagramm'],
  [<>Auch mit vielen Kontrollen zeigt eine Regression Zusammenhänge, keine <Begriff id="kausalitaet">Ursachen</Begriff>: Es kann immer eine Drittvariable fehlen, die niemand gemessen hat.</>, 'k1-dritt', 'Drittvariable und Pfaddiagramm'],
  [<>Eine <Begriff id="dummy">Dummyvariable</Begriff> ist 1 für eine Gruppe und 0 für alle anderen; steht sie allein im Modell, ist ihr B der Unterschied der beiden Mittelwerte, wie in Sitzung 7.</>, 'k2-zwei', 'Zwei Gruppen: eine 0/1-Variable'],
  [<>k Gruppen kommen als k − 1 Dummies ins Modell. Die Konstante ist der Mittelwert der <Begriff id="referenzgruppe">Referenzgruppe</Begriff>, jedes B der Abstand einer Gruppe zu ihr, mit Konfidenzintervall. Kleine Gruppen haben breite Intervalle.</>, 'k2-dummies', 'Ein Dummy je Gruppe'],
  [<>In den Übungen: Mit einer anderen Referenzgruppe ändern sich Konstante und B, die Vorhersagen bleiben (Übung 3). <Begriff id="beta">Beta</Begriff> vergleicht Prädiktoren in derselben Einheit, das <Begriff id="korrigiertes-r2">korrigierte R²</Begriff> und der VIF prüfen das Modell (Übung 1). Gilt ein Unterschied nicht für alle, gehört eine <Begriff id="interaktion">Interaktion</Begriff> mit <code>*</code> ins Modell (Übung 2).</>, 'k5-voraussetzungen', 'Voraussetzungen'],
  [<>In R: <code>linear_regression(&lt;AV&gt; ~ &lt;Prädiktor 1&gt; + &lt;Prädiktor 2&gt;, weights = wghtpew) %&gt;% summary()</code>, Dummies mit <code>to_dummy()</code>, Interaktion mit <code>*</code>.</>, 'r1', 'Mehrere Prädiktoren'],
];

const SELBST_KARTE: [string, string][] = [
  ['k1-alter', 'Ein zweiter Prädiktor'],
  ['k2-wechsel', 'Referenz wechseln'],
  ['k3-beta', 'Wer wiegt mehr? Beta'],
  ['k3-r2', 'Das korrigierte R²'],
  ['k3-vif', 'Multikollinearität'],
  ['k5-kontrolle', 'Was du kontrollierst'],
  ['k2-zwei', 'Zwei Gruppen: eine 0/1-Variable'],
];

const ohneTicks = (s: string) => s.replace(/`([^`]+)`/g, '$1');

export const MITNEHMEN: MitnehmenDaten = {
  wichtig: WICHTIG,
  selbstKarte: SELBST_KARTE,
  workshop: 'Kapitel 9',
  selbsttest: SELF_TEST_LERNPFAD.map(item => ({ ...item, question: ohneTicks(item.question) })),
};
