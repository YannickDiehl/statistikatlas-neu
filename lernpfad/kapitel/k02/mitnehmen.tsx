// Kapitel 2, Reiter „Mitnehmen“ (Kursplan 26.11.2026): das Wichtigste mit Verweisen in Verstehen, Karten zum Nachlesen je Selbsttest-Frage.
// Selbsttest aus SELF_TEST_LERNPFAD (die Fragen der Atlas-Seite mit Verweisen auf Verstehen und eine zum Skalenniveau). Nennt keine Lösung
// der Teile zum Anfassen (keine der sechs Variablen aus Teil 2, nicht die Zeile „Was geht“ der Tafel; Test in content.test.ts).
import type { ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import type { MitnehmenDaten } from '../../react/typen';
import { SELF_TEST_LERNPFAD } from '@atlas/chapter/s02/content';

const WICHTIG: [ReactNode, string, string][] = [
  [<>Aus jedem Fragebogen wird eine Zeile der <Begriff id="datenmatrix">Datenmatrix</Begriff>: ein Fall. Jede Frage ist eine Variable, jede Antwort ein Wert in einer Zelle.</>, 'k1-matrix', 'Vom Fragebogen zur Zeile'],
  [<>Im Datensatz stehen <b>Codes</b>. Aus Kreuzen Codes machen heißt <Begriff id="kodieren">Kodieren</Begriff>: Wertelabel im Codebuch suchen, Zahl davor nehmen. Nicht abzählen, wo das Kreuz steht.</>, 'k2-zuordnen', 'Vom Wort zum Code'],
  [<>Wofür die hohe Zahl steht, sagt die <Begriff id="polung">Polung</Begriff>. Sie steht im Codebuch, nicht auf dem Fragebogen.</>, 'k2-richtung', '1 oder 5?'],
  [<>Das <Begriff id="skalenniveau">Skalenniveau</Begriff> sagt, was die Codes einer Variable sind: nur Namen (nominal), eine Reihenfolge (ordinal) oder Zahlen mit gleichen Abständen (metrisch). Davon hängt ab, was du mit ihnen tun darfst. Die Tafel dazu baust du in Aufgabe 1; in Sitzung 3, 4 und 6 bekommt sie je eine Zeile mehr.</>, 'k2-tafel', 'Die Tafel der Skalenniveaus'],
  [<><b>Fehlende Werte</b> haben Gründe: nicht geantwortet (−9), nicht gewusst (−8), nicht gefragt (−10, −11), zwei Kreuze (−42). In R werden sie zu NA, der Grund bleibt im Codebuch als <Begriff id="missing-code">Missing-Code</Begriff> sichtbar.</>, 'k3-gruende', 'Die Gründe im Codebuch'],
  [<>Wo das Codebuch nicht entscheidet, braucht es eine dokumentierte Regel (<b>Konvention</b>).</>, 'k3-konvention', 'Fehler oder Konvention?'],
  [<>In den Übungen: eine Auswahl selbst bauen und sagen, für wen ein Ergebnis dann gilt (Übung 1); Papierbögen und alle Befragten vergleichen (Übung 2); <Begriff id="datentyp">Datentypen</Begriff> ablesen: Zahl <code>&lt;dbl&gt;</code>, Text <code>&lt;chr&gt;</code>, Zahl mit Wertelabel <code>&lt;dbl+lbl&gt;</code> (Übung 3); auch eine Antwort kann als fehlender Wert gespeichert sein (Übung 4).</>, 'k4-typen', 'Datentypen'],
  [<>In R: <code>codebook(&lt;Datensatz&gt;, &lt;Variable&gt;, &lt;Variable&gt;)</code> schlägt nach, <code>&lt;Name&gt; &lt;- &lt;Datensatz&gt; %&gt;% filter(&lt;Variable&gt; == &lt;Code&gt;)</code> behält nur bestimmte Fälle und legt sie unter einem Namen ab; alle Variablen bleiben.</>, 'k1-filter', 'Nur bestimmte Fälle: filter()'],
];

/** Je Frage aus SELF_TEST_LERNPFAD (content.ts), in derselben Reihenfolge. */
const SELBST_KARTE: [string, string][] = [
  ['k1-matrix', 'Vom Fragebogen zur Zeile'],
  ['k2-richtung', '1 oder 5?'],
  ['k3-boegen', 'Was trägst du ein?'],
  ['k1-filter', 'Nur bestimmte Fälle: filter()'],
  ['k2-namen', 'Codes als Namen: die Wahlabsicht'],
  ['k2-tafel', 'Die Tafel der Skalenniveaus'],
];

export const MITNEHMEN: MitnehmenDaten = { wichtig: WICHTIG, selbstKarte: SELBST_KARTE, workshop: 'Kapitel 4', selbsttest: SELF_TEST_LERNPFAD };
