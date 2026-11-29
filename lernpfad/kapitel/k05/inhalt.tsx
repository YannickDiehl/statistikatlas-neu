// Kapitel 5, Reiter „Verstehen“ (Muster aus k04/KONZEPT.md): je Aufgabe und je Übung erklären, was in jedem Schritt passiert und warum.
// Kursplan (26.11.2026, Plan §3.7), seit Auftrag 2 (29.11.2026) nach dem Weg des Prototyps: Aufgabe 1 (g1: Randverteilung und
// gemeinsame Verteilung), Aufgabe 2 (g3: drei Arten von 100 %, die Brillen), Aufgabe 3 (gz: erwartete Häufigkeiten, Chi-Quadrat als
// Abstand, warum Stichproben, p-Wert), dann
// Übung 1 (gu1, Gruppen bilden), Übung 2 (g2, die 87 %), Übung 3 (gu3, Kernsatz und Bericht), Übung 4 (g4, Gegenprobe), Übung 5 (gu5, Gruppengröße).
// Karten-Ids bleiben, weil begriffe.json und Links auf sie zeigen; k5-chi steht jetzt bei Aufgabe 3. Zahlen nur aus Beispielen
// (Erwerbstätigkeit, die 16 Befragten), nicht aus der Tabelle der Aufgaben: Verstehen verrät keine Antwort.
// Keine Übungen: keine Eingaben, kein Prüfen, kein Schätzen, kein Zuordnen. Die „Kurz überlegen“-Fragen und „Wer ist 100 %?“
// des Atlas sind hier Fließtext oder rhetorische Fragen mit Antwort; Kategorien zusammenfassen und Basis-Schalter zeigen nur.
import { Begriff } from '@lernpfad/Begriff';
import { Card, InShort, Mixup, MoreDetail, Badge } from '@atlas/chapter/blocks/Card';
import { HeadingLevel } from '@atlas/chapter/blocks/level';
import { ReadR } from '@atlas/chapter/s05/ReadR';
import { ANFASSEN_BRILLEN, ANFASSEN_SPALTEN, ANFASSEN_TABELLE, PREREQUISITES, U1, U1_OPTIONS, WEIGHTED, chiQuadrat, erwartet, margins, percent, round1, type Basis } from '@atlas/chapter/s05/content';
import { ReadingDirectionFigure } from '@atlas/chapter/s05/figures/Bars5';
import { PercentFormula, PointsFormula, RuleFigure, ThreeBasesFigure, countOf } from '@atlas/chapter/s05/figures/Tables';
import { UmpolenFigure } from '@atlas/chapter/s05/figures/Towers';
import { de } from '@atlas/chapter/s05/figures/parts';
import type { Thema } from '../../react/typen';
import { Abschnitt, Bezug, Code, Frage } from '../../react/gemeinsam';
import { BasisSchalter, NennerBeispiel, ZuschnittZeigen } from './figuren';

/* ---------- Werkzeug: R lesen (vor dem Überblick; Id „vorweg“ bleibt für Verweise) ---------- */
export function Vorweg() {
  return <section className="grund-block" id="vorweg" aria-labelledby="vorweg-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">R</span>
      <div><div className="ueber">Werkzeug, für alle Aufgaben</div><h4 id="vorweg-h">R lesen</h4></div>
    </div>
    <p className="g-intro">Die Aufgaben lesen Kreuztabellen mit <code>crosstab()</code> und testen sie mit <code>chi_square()</code>; in Übung 1 bildest du Gruppen selbst mit <code>mutate()</code> und <code>rec()</code>. Hier steht, wie du den Code dazu liest, am Beispiel der Erwerbstätigkeit.</p>
    <HeadingLevel.Provider value={5}><ReadR /></HeadingLevel.Provider>
  </section>;
}

/* ---------- Aufgabe 1 ---------- */
export function Verstehen1() {
  return <Abschnitt id="g1" n={1} titel="Gehen Misstrauende nicht mehr wählen?" frage="Gehen Misstrauende nicht mehr wählen?"
    ziel="eine Kreuztabelle selbst gebaut, ihre Randverteilungen und ihre gemeinsame Verteilung gelesen und dann eine echte: wie viele Misstrauende und übrige nicht wählen würden. Du weißt, warum Anzahlen aus verschieden großen Gruppen noch keinen fairen Vergleich ergeben."
    weg={[
      ['Schritt 1', '#a1-p', 'Erst festlegen: Wie viele der Misstrauenden würden nicht wählen?', 'k1-aussage'],
      ['Schritt 2', '#a1-z', 'Zum Anfassen, Teil 1 und 3: einsortieren; Zeile, Spalte, Zelle', 'k1-tabelle'],
      ['Schritt 2', '#a1-z', 'Zum Anfassen, Teil 2: die Ränder sind zwei Häufigkeitstabellen', 'k1-tabelle'],
      ['Schritt 2', '#a1-z', 'Zum Anfassen, Teil 4: Darf man die Zellen vergleichen?', 'k1-anzahlen'],
      ['Schritt 3', '#a1-1', 'die Kreuztabelle lesen: Zellen, Randverteilungen, N', 'k1-tabelle'],
      ['Schritt 4', '#a1-3', 'Ergebnis festhalten: Rand, Zelle, Vergleich', 'k1-eindruck'],
    ]}>

    <Card id="k1-aussage" title="Worum es geht: zwei Fragen, zwei Gruppen" badge={<Bezug href="#a1-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die Leitfrage „Gehen Misstrauende nicht mehr wählen?“ verbindet zwei Fragen aus dem ALLBUS 2023. Bei <code>pe01</code> sagen die Befragten, ob sie der Aussage „Die Politiker kümmern sich nicht viel darum, was Leute wie ich denken.“ zustimmen, von „stimme voll zu“ bis „stimme gar nicht zu“. Bei <code>pv01</code> sagen sie, welche Partei sie wählen würden, wenn am nächsten Sonntag Bundestagswahl wäre; Code 91 heißt „würde nicht wählen“.</p>
      <Frage>Wie bringt man zwei Fragen zusammen?</Frage>
      <p>Mit einer <Begriff id="kreuztabelle">Kreuztabelle</Begriff>. Sie zählt jede Kombination zweier Variablen: wie viele Befragte genau diese zwei Antworten gegeben haben. Mit vier <Begriff id="auspraegung">Ausprägungen</Begriff> bei <code>pe01</code> und allen Parteien bei <code>pv01</code> würde sie unlesbar. Darum sind für Aufgabe 1 schon je zwei Gruppen vorbereitet: misstraut oder nicht, würde wählen oder nicht. Wer dabei als misstrauend zählt, ist eine Entscheidung. In Übung 1 triffst du sie selbst.</p>
      <Frage>Misst <code>pe01</code> überhaupt Misstrauen?</Frage>
      <p>Streng genommen fragt <code>pe01</code>, ob man sich von Politikern beachtet fühlt, nicht nach Vertrauen. Die Aufgabe nennt die Variable kurz <code>misstrauen</code>. Wenn du über das Ergebnis berichtest, nennst du die genaue Aussage.</p>
      <InShort><b><Begriff id="validitaet">Validität</Begriff></b>, auf Deutsch Gültigkeit (kennst du aus Sitzung 1), heißt: Eine Frage misst das, was du messen willst. Passt der Name der Variable zu dem, was wirklich gefragt wurde?</InShort>
      <Frage>Und warum sollst du vorher festlegen, wie viele der Misstrauenden nicht wählen würden?</Frage>
      <p>Wer vorher eine Erwartung notiert, merkt hinterher, wo das eigene Bild von der Gesellschaft danebenlag. Ohne Festlegung wirkt jedes Ergebnis im Nachhinein „klar“. Sind in Schritt 4 alle Fragen richtig, erscheint unter den Fragen, was tatsächlich herauskommt, und im Journal steht deine Festlegung neben dem Ergebnis.</p>
    </Card>

    <Card id="k1-tabelle" title="Eine Kreuztabelle lesen: Zellen und Randverteilungen" badge={<Bezug href="#a1-z">zu Schritt 2 und 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage in Schritt 3 bildet zuerst die beiden Gruppen und legt sie dann in eine Kreuztabelle. Du führst sie nur aus. Wie so eine Tabelle entsteht, baust du vorher in Schritt 2 an einem kleinen Beispiel selbst auf: Jede befragte Person landet in genau einer Zelle, oder in keiner, wenn ihr eine Antwort fehlt. Danach zählst du, wer in der Tabelle steht.</p>
      <Code k="a1_ct" />
      <Frage>Was tut die Vorlage?</Frage>
      <ul className="v-liste">
        <li>Die Zeilen in <code>mutate(…)</code> bilden die beiden Gruppen: <code>misstrauen</code> aus <code>pe01</code> und <code>nichtwahl</code> aus <code>pv01</code>. <code>rec()</code> gibt den alten Codes dabei nach der Regel in <code>rules</code> neue; die Wörter in eckigen Klammern stehen danach an Zeilen und Spalten der Tabelle. In allen drei Aufgaben sind die Regeln vorbereitet; wer dabei als misstrauend zählt, entscheidest du in Übung 1 selbst.</li>
        <li><code>crosstab(misstrauen, nichtwahl, …)</code> legt die erste Variable in die Zeilen, die zweite in die Spalten.</li>
        <li><code>percentages = "none"</code> heißt: nur Anzahlen. Welche Prozent man stattdessen einstellen kann, ist Thema in Aufgabe 2 und Übung 2.</li>
      </ul>
      <Frage>Was zählen Zeilen, Spalten und Ränder?</Frage>
      <p>Jede <b>Zeile</b> ist eine Gruppe der ersten Variable, jede <b>Spalte</b> eine Antwort der zweiten. Eine <b>Zelle</b> zählt eine Kombination aus beidem: wer zu dieser Gruppe gehört und diese Antwort gegeben hat. Am <b>Rand</b> stehen die Summen: rechts in der Spalte Total, wie viele eine ganze Zeile hat, unten in der Zeile Total, wie viele eine ganze Spalte hat, und unten rechts alle in der Tabelle, das N. In Schritt 2 tippst du genau diese vier Arten von Zahlen an einem kleinen Beispiel an.</p>
      <Frage>Was steht am Rand, was im Inneren?</Frage>
      <p>Die Spalte Total ist eine Häufigkeitstabelle der ersten Variable allein, die Zeile Total eine der zweiten allein, wie du sie aus Sitzung 3 kennst. Diese beiden heißen <b><Begriff id="randhaeufigkeit">Randverteilungen</Begriff></b>. Kurz gesagt: Am Rand steht jede Frage für sich. Wie die beiden Fragen zusammenhängen, verraten die Ränder nicht. Das steht nur im Inneren, in den Zellen: die <b><Begriff id="gemeinsame-verteilung">gemeinsame Verteilung</Begriff></b>. Dieselben Ränder passen zu vielen verschiedenen Innenleben; welches „ohne Zusammenhang“ wäre, baust du in Aufgabe 3.</p>
      <Frage>Was steht in einer Zelle?</Frage>
      <p>Die Zahl der Befragten, die genau diese zwei Antworten haben, etwa „misstraut“ und „würde nicht wählen“. Diese Anzahl heißt <Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff>. Die Spalte und die Zeile <b>Total</b> sind Summen: Die Spalte Total zählt, wie viele Menschen eine Zeile insgesamt hat, die Zeile Total, wie viele eine Spalte hat. Diese Summen heißen auch Randhäufigkeiten. Wie man <code>crosstab()</code> allgemein liest, steht auch in <a href="#r3">Werkzeug: R lesen</a>.</p>
      <Frage>Wer steht überhaupt in der Tabelle?</Frage>
      <p>Nur wer bei <b>beiden</b> Variablen eine gültige Angabe hat. <code>pe01</code> stand zum Beispiel nur in einem Teil der Fragebögen (<Begriff id="tnz">Fragebogensplit</Begriff>). Wer genau fehlt, klärt Übung 1. Wie viele in der Tabelle stehen, sagt die Kopfzeile bei <code>N (valid)</code>, wie viele fehlen, bei <code>Missing</code>. R schreibt dort und in den Zellen große Zahlen ohne Tausenderpunkt.</p>
      <InShort>Eine <b>Kreuztabelle</b> (auch Kontingenztabelle) zeigt zwei Variablen zugleich. Jede <b>Zelle</b> zählt die Befragten mit genau dieser Kombination; zusammen sind die Zellen die gemeinsame Verteilung. Die Ränder (Total) sind die Randverteilungen: jede Variable für sich.</InShort>
      <Mixup>Die Zeile Total unten ist keine dritte Gruppe. Sie zählt alle in der Tabelle zusammen, Misstrauende und übrige.</Mixup>
    </Card>

    <Card id="k1-anzahlen" title="Gruppen vergleichen: Zellen und Gruppengröße" badge={<Bezug href="#a1-1">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die Leitfrage fragt nach einem Unterschied zwischen zwei Gruppen, Misstrauenden und übrigen. In Schritt 3 liest du für beide ab, wie viele nicht wählen würden, und wie groß jede Gruppe ist. In Teil 4 von Schritt 2 hast du dieselbe Frage schon am kleinen Beispiel gestellt.</p>
      <Frage>Warum auch die Größe der Gruppen?</Frage>
      <p>Am Beispiel der Erwerbstätigkeit aus „R lesen“: Teilzeit oder nebenher arbeiten 301 Männer und 6 Befragte mit der Angabe divers. Arbeiten Männer also häufiger Teilzeit? In der Tabelle stehen 1.680 Männer, aber nur 14 Befragte mit der Angabe divers. 6 von 14 ist fast die Hälfte, 301 von 1.680 nicht einmal ein Fünftel. Eine große Gruppe hat in fast jeder Zelle mehr Menschen als eine kleine, auch wenn der Anteil kleiner ist.</p>
      <Frage>Und was sagt eine einzelne Zeile?</Frage>
      <p>Innerhalb einer Zeile gehören alle Zellen zu derselben Gruppe. Dort kannst du direkt sehen, wie sich ihre Menschen auf die Spalten verteilen.</p>
      <InShort>Bevor du Anzahlen aus zwei Gruppen vergleichst, schau, wie groß jede Gruppe ist (Spalte Total). Für einen fairen Vergleich brauchst du Anteile, also Prozent mit der passenden Basis; darum geht es in Aufgabe 2. Ob ein Unterschied der Anteile dann mehr als Zufall ist, klärt Aufgabe 3.</InShort>
      <Mixup>Mehr Menschen in einer Zelle heißt nicht „häufiger“. „Häufiger“ ist ein Vergleich von Anteilen, nicht von Anzahlen.</Mixup>
    </Card>

    <Card id="k1-eindruck" title="Ergebnis festhalten: Anzahlen und erster Eindruck" badge={<Bezug href="#a1-3">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 4 liest du einen Rand und eine Zelle ab und prüfst einen Vergleich. Alles steht in der Tabelle aus Schritt 3.</p>
      <ul className="v-liste">
        <li><b>Wie viele misstrauen:</b> der Rand, die Spalte Total in der Zeile ‚misstraut‘ (<a href="#k1-tabelle">Zellen und Randverteilungen</a>).</li>
        <li><b>Wie viele nicht wählen würden:</b> die Zelle in der Spalte ‚würde nicht wählen‘ und der Zeile ‚misstraut‘.</li>
        <li><b>Ob die beiden Anzahlen schon einen Vergleich tragen:</b> Leg sie neben die Größe ihrer Gruppen (<a href="#k1-anzahlen">Zellen und Gruppengröße</a>).</li>
      </ul>
      <p className="absatz">Holst du die Ergebnisse ins Journal, steht dort deine Festlegung aus Schritt 1 daneben. Lag sie daneben, ist das kein Fehler, sondern genau der Moment, für den man vorher festlegt. Ein erster Eindruck ist noch kein Ergebnis für einen Bericht: Wie man fair vergleicht, zeigt Aufgabe 2, ob der Unterschied über den Zufall hinausgeht, Aufgabe 3, und wie man berichtet, Übung 3.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 2 (Kursplan: der Vergleichsteil der bisherigen Aufgabe 3; id g3 bleibt) ---------- */

/** Das Beispiel aus Aufgabe 1 unter den drei Brillen, rein erklärend (Lösung von Aufgabe 2, Teil 1 und 2; darum zugeklappt, Fallstricke 15). */
function DreiBrillen() {
  const T = ANFASSEN_TABELLE, zeilen = [...T.rows, 'Rand'], spalten = [...T.cols.map(c => ANFASSEN_SPALTEN[c as 'ja']), 'Rand'];
  const basis = (b: Basis, i: number, j: number) => (b === 'row' ? j === 2 && i < 2 : b === 'col' ? i === 2 && j < 2 : i === 2 && j === 2);
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 18px' }}>
    {ANFASSEN_BRILLEN.map(({ basis: b, name }) => <table key={b} className="daten" style={{ width: 'auto' }}>
      <caption>{`${name}: ${b === 'row' ? 'jede Zeile' : b === 'col' ? 'jede Spalte' : 'die ganze Tabelle'} ist 100 %`}</caption>
      <thead><tr><td />{spalten.map(s => <th scope="col" key={s}>{s}</th>)}</tr></thead>
      <tbody>{zeilen.map((z, i) => <tr key={z}><th scope="row">{z}</th>{spalten.map((_, j) => <td key={j}>
        {countOf(T, i, j)}{i < 2 && j < 2 ? <><br /><span style={{ whiteSpace: 'nowrap' }}>{`${de(round1(percent(T, b, i, j)), Number.isInteger(round1(percent(T, b, i, j))) ? 0 : 1)} %`}</span></> : basis(b, i, j) ? <><br /><b style={{ whiteSpace: 'nowrap' }}>= 100 %</b></> : null}
      </td>)}</tr>)}</tbody>
    </table>)}
  </div>;
}
export function Verstehen3() {
  return <Abschnitt id="g3" n={2} href="#a3" titel="Misstrauende und übrige vergleichen" frage="Würden Misstrauende häufiger nicht wählen als die übrigen, und um wie viel?"
    ziel="mit der Zeilen-Brille jede Gruppe für sich auf 100 % gesetzt, mit drei Brillen gesehen, wer für welche Frage 100 % ist, die beiden Anteile der echten Tabelle verglichen und den Unterschied in Prozentpunkten angegeben. Du weißt, was die Tabelle nicht zeigt."
    weg={[
      ['Schritt 1', '#a3-z', 'Zum Anfassen, Teil 1: die Zeilen-Brille, Zeilenprozente und Prozentpunkte', 'k3-vergleich'],
      ['Schritt 1', '#a3-z', 'Zum Anfassen, Teil 2 und 3: drei Brillen, die Brille der Leitfrage', 'k3-vergleich'],
      ['Schritt 2', '#a3-6', 'UV und AV: Wer ist 100 %?', 'k3-vergleich'],
      ['Schritt 2', '#a3-6', 'die Prozentbasis einstellen', 'k3-code'],
      ['Schritt 2', '#a3-6', 'vergleichen und deuten: Prozentpunkte, kleine Gruppen, Ursachen', 'k3-deuten'],
      ['Schritt 3', '#a3-8', 'Ergebnis festhalten: der Vergleich', 'k3-ergebnis'],
    ]}>

    <Card id="k3-vergleich" title="Drei Arten von 100 %: die Brillen, und welche für einen Vergleich passt" badge={<Bezug href="#a3-z">zu Schritt 1 und 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Die Leitfrage fragt nach einem Unterschied. Wie man einen Unterschied fair misst, zeigt wieder die Erwerbstätigkeit: Arbeiten Frauen häufiger Teilzeit als Männer? Damit der Vergleich fair ist, muss jede Gruppe für sich 100 % sein. Sonst hinge das Ergebnis auch davon ab, wie viele Frauen und Männer überhaupt in der Tabelle stehen.</p>
      <p className="absatz">Dafür braucht es eine Leserichtung. Die <b><Begriff id="unabhaengige-variable">unabhängige Variable</Begriff> (UV)</b> ist, kurz gesagt, die mögliche Ursache, hier das Geschlecht. Die <b><Begriff id="abhaengige-variable">abhängige Variable</Begriff> (AV)</b> ist, kurz gesagt, das, was erklärt werden soll, hier die Erwerbsform. Die Gruppen der UV sind ihre Kategorien: Frauen, Männer und divers. Die Faustregel: <b>Jede Gruppe der UV ist 100 %. Dann vergleichst du die Gruppen miteinander.</b></p>
      <ReadingDirectionFigure caption={<>Jede Zeile ist eine Gruppe der UV und für sich 100 %. Verglichen wird von oben nach unten: Frauen arbeiten 33,8 Prozentpunkte häufiger Teilzeit als Männer. <span>ALLBUS 2023, Erwerbstätige, n = 3.359, ungewichtet. In R sind das die Zeilenprozente aus ‚R lesen‘.</span></>} />
      <Frage>Welche Gruppen vergleicht man also?</Frage>
      <p>Die Gruppen der UV, jede mit ihrem eigenen Anteil an der AV. Bei der Erwerbstätigkeit vergleicht man den Teilzeit-Anteil der Frauen mit dem der Männer, nicht den Frauenanteil unter Teilzeit- und Vollzeitkräften. Welche Variable die UV ist, ergibt sich aus der Frage: Was soll was erklären?</p>
      <p className="absatz">Lehrbücher zeichnen die ganze Tabelle oft als Mosaik, in dem jede Gruppe so dick ist, wie sie groß ist; deine Tabelle als Mosaik zeigt Übung 2.</p>
      <Frage>Ist immer eine Zeile 100 %?</Frage>
      <p>Nein, das hängt an der Frage. Schritt 1 zeigt das mit drei „Brillen“: Wer eine Brille aufsetzt, sieht, was in dieser Sicht 100 % ist, und die Prozente in den Zellen. Mit der <b>Zeilen-Brille</b> ist jede Zeile 100 %: <b><Begriff id="zeilenprozente">Zeilenprozente</Begriff></b>, etwa „Wie viel Prozent der Frauen arbeiten Teilzeit?“. Mit der <b>Spalten-Brille</b> ist jede Spalte 100 %: <b><Begriff id="spaltenprozente">Spaltenprozente</Begriff></b>, etwa „Wie viel Prozent der Teilzeitkräfte sind Frauen?“. Mit der <b>Gesamt-Brille</b> ist die ganze Tabelle 100 %: <b><Begriff id="gesamtprozente">Gesamtprozente</Begriff></b>, etwa „Wie viel Prozent aller Erwerbstätigen sind Frauen in Teilzeit?“. Kurz gesagt: Die Menschen nach „der“ oder „aller“ sind 100 %. Dieselbe Zelle hat darum drei verschiedene Prozente. Für einen Vergleich von Gruppen sind die Gruppen selbst die 100 %. An der echten Tabelle vertiefst du das in Übung 2 (<a href="#k2-drei">Drei Fragen an eine Zelle</a>).</p>
      <MoreDetail summary="Zum Nachlesen nach Aufgabe 2, Teil 2: das Beispiel unter den drei Brillen">
        <DreiBrillen />
      </MoreDetail>
      <InShort>Für einen Vergleich setzt du <b>jede Gruppe der UV auf 100 %</b> und vergleichst dann die Anteile der AV zwischen den Gruppen. Die Faustregel heißt: innerhalb der Gruppen prozentuieren, zwischen den Gruppen vergleichen. Steht die UV in den Zeilen, sind das die Zeilenprozente.</InShort>
    </Card>

    <Card id="k3-code" title="Die Leserichtung in R einstellen" badge={<Bezug href="#a3-6">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage in Schritt 2 bildet beide Variablen wie in Aufgabe 1 (<a href="#k2-neu">warum jede Vorlage das tut</a>): <code>misstrauen</code> mit der Regel, die zur Aussage passt, und <code>nichtwahl</code>. Sie zeigt noch nur Anzahlen (<code>"none"</code>). <code>misstrauen</code> ist hier die mögliche Ursache (UV) und steht als erste Variable in den Zeilen.</p>
      <Code k="a3_ct" />
      <Frage>Welche Einstellung setzt jede Gruppe von <code>misstrauen</code> auf 100 %?</Frage>
      <p>Die, bei der die Gruppen der UV jeweils für sich 100 % ergeben. Wo die UV steht, sagt dir, ob das Zeilen oder Spalten sind; die drei Möglichkeiten zeigt <a href="#k2-drei">Drei Fragen an eine Zelle</a>. Prüfen kannst du es an der Ausgabe: Die 100 % stehen dann am Ende jeder Gruppe der UV.</p>
      <MoreDetail summary="Tauschprobe">
        <p>Bildest du <code>teilzeit</code> wie in der Vorlage und schreibst die Variablen in R andersherum, <code>crosstab(teilzeit, sex, percentages = "col")</code>, steht das Geschlecht in den Spalten. Jetzt sind die Spaltenprozente die richtigen, und dort steht wieder 51,7 % für Frauen in Teilzeit. Ob „row“ oder „col“ passt, hängt also davon ab, wo die UV steht. Entscheidend ist nur: Wer ist 100 %?</p>
      </MoreDetail>
      <Mixup>Die passende Einstellung hängt nicht an den Wörtern „Zeile“ und „Spalte“, sondern daran, wo die UV steht. Tauschst du die Reihenfolge in <code>crosstab()</code>, tauscht auch die passende Einstellung.</Mixup>
    </Card>

    <Card id="k3-deuten" title="Vergleichen und deuten: Prozentpunkte, kleine Fallzahlen, Ursachen" badge={<Bezug href="#a3-6">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 2 liest du in der Spalte ‚würde nicht wählen‘ beide Gruppen ab und beschreibst den Unterschied.</p>
      <Frage>Wie beschreibst du einen Unterschied zwischen zwei Anteilen?</Frage>
      <p>Durch Abziehen: Das ergibt den Abstand in <b><Begriff id="prozentpunkte">Prozentpunkten</Begriff></b>. Teilen ergibt das Verhältnis, „wievielmal so häufig“. Beides ist richtig, aber nicht dasselbe. Am Beispiel der Erwerbstätigkeit:</p>
      <PointsFormula />
      <Frage>Warum sollst du auch in die Spalte ‚würde wählen‘ schauen?</Frage>
      <p>Weil ein Unterschied zwischen zwei Gruppen noch nicht sagt, wie es innerhalb einer Gruppe aussieht. Ein Satz über eine ganze Gruppe („alle“, „keiner mehr“) muss auch zum Anteil innerhalb der Gruppe passen.</p>
      <Frage>Was zeigt eine Kreuztabelle über Ursachen?</Frage>
      <p>Eine Kreuztabelle zeigt einen <Begriff id="zusammenhang">Zusammenhang</Begriff>, also was zusammen vorkommt. Ob das eine das andere bewirkt, also <Begriff id="kausalitaet">Kausalität</Begriff>, zeigt sie nicht. Die Tabelle zur Erwerbstätigkeit zeigt, dass Frauen häufiger Teilzeit arbeiten. Warum, zeigt sie nicht; dafür bräuchte man weitere Variablen, etwa Kinder im Haushalt. Bei Einstellungen ist oft sogar unklar, was die UV ist; was zuerst kommt, ist dann eine Annahme, die du begründen musst.</p>
      <Frage>Und wenn eine Gruppe sehr klein ist?</Frage>
      <p>Dann wackeln ihre Prozent. 42,9 % bei den Befragten mit der Angabe divers klingt genau, sind aber 6 von 14 Menschen. Arbeitete eine dieser Personen Teilzeit statt Vollzeit, wären es 50 %. Nenne deshalb zu jeder Gruppe ihr n und deute kleine Gruppen vorsichtig. Wie viel ein Unterschied allein durch Zufall wackelt, baust du in Aufgabe 3 auf, und in Übung 5, wie stark das an der Gruppengröße hängt.</p>
      <InShort>Einen <b>Zusammenhang</b> zeigt eine Kreuztabelle, wenn sich die Anteile der AV zwischen den Gruppen der UV unterscheiden. Was zusammen vorkommt, ist noch keine Erklärung, warum.</InShort>
      <Mixup>Prozent und Prozentpunkte. Steigt ein Anteil von 20 % auf 30 %, sind das 10 Prozentpunkte mehr, aber 50 Prozent mehr (die 10 sind die Hälfte von 20). In Berichten über Anteile nennst du den Abstand in Prozentpunkten.</Mixup>
    </Card>

    <Card id="k3-ergebnis" title="Ergebnis festhalten und Faktencheck" badge={<Bezug href="#a3-8">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 3 hältst du den Anteil der Misstrauenden fest, den Abstand beider Anteile und ob die Tabelle eine Ursache zeigt.</p>
      <ul className="v-liste">
        <li><b>Anteil:</b> die Tabelle aus Schritt 2, Spalte ‚würde nicht wählen‘, Zeile ‚misstraut‘, mit Zeilenprozenten (<a href="#k3-code">Leserichtung einstellen</a>).</li>
        <li><b>Abstand:</b> abziehen, in Prozentpunkten (<a href="#k3-deuten">Vergleichen und deuten</a>).</li>
        <li><b>Ursache:</b> was eine Kreuztabelle zeigen kann und was nicht (<a href="#k3-deuten">Vergleichen und deuten</a>).</li>
      </ul>
      <p className="absatz">Sind die Fragen richtig, prüfst du in Aufgabe 3, ob der Unterschied über den Zufall hinausgeht; in Übung 2 zeigt ein Bild deine Tabelle als Mosaik.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 3: Wie sähe die Tabelle ohne Zusammenhang aus? (Auftrag 2, 29.11.2026, nach dem Prototyp) ---------- */
const BSP_RAND = margins(ANFASSEN_TABELLE);
/** Erwartete Häufigkeiten des Beispiels: Zeilensumme × Spaltensumme ÷ N (geprüft in sitzung05-zahlen.R und content.test.ts). */
const BSP_ERWARTET = erwartet(ANFASSEN_TABELLE);
const BSP_CHI = chiQuadrat(ANFASSEN_TABELLE.cells, BSP_ERWARTET);
export function VerstehenZ() {
  const [stadt, land] = BSP_RAND.rowSums, ja = BSP_RAND.colSums[1], alle = BSP_RAND.n;
  return <Abschnitt id="gz" n={3} href="#a5" titel="Zufall oder Zusammenhang?" frage="Ist der Unterschied zwischen Misstrauenden und übrigen größer, als der Zufall allein erwarten lässt?"
    ziel="die Tabelle gebaut, die du ohne Zusammenhang erwarten würdest, den Abstand deiner Tabelle davon als Chi-Quadrat zusammengesetzt und mit Zufallstabellen abgezählt, wie oft der Zufall allein so einen Abstand schafft. Du kannst den p-Wert des Chi-Quadrat-Tests in R ablesen und sagen, was „signifikant“ heißt und was nicht."
    weg={[
      ['Schritt 1', '#a5-z', 'Zum Anfassen, Teil 1: die erwartete Tabelle bauen', 'kz-null'],
      ['Schritt 1', '#a5-z', 'Zum Anfassen, Teil 2 und 3: beobachtet gegen erwartet, Chi-Quadrat zusammensetzen', 'kz-chi'],
      ['Schritt 1', '#a5-z', 'Zum Anfassen, Teil 4: warum Zufallstabellen?', 'kz-ziehen'],
      ['Schritt 1', '#a5-z', 'Zum Anfassen, Teil 4: Wie groß ist groß? Der p-Wert', 'kz-p'],
      ['Schritt 2', '#a5-1', 'der Chi-Quadrat-Test in R', 'k5-chi'],
      ['Schritt 3', '#a5-2', 'Ergebnis festhalten: p und V', 'kz-p'],
    ]}>

    <Card id="kz-null" title="Wie sähe die Tabelle ohne Zusammenhang aus? Erwartete Häufigkeiten" badge={<Bezug href="#a5-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Ein Test beginnt mit einer Gegenannahme: Die beiden Fragen hätten nichts miteinander zu tun. Diese Annahme heißt <b><Begriff id="nullhypothese">Nullhypothese</Begriff></b>. Bevor du fragst, ob ein Unterschied mehr als Zufall ist, brauchst du darum einen Vergleichspunkt: die Tabelle, die du dann erwarten würdest.</p>
      <Frage>Wie sieht diese Tabelle aus?</Frage>
      <p>Die Ränder bleiben, wie sie sind: Es gibt gleich viele Befragte in jeder Gruppe und gleich viele mit jeder Antwort. Nur das Innere ändert sich. Ohne Zusammenhang hätte jede Gruppe denselben Anteil wie alle zusammen, in der Sprache von Aufgabe 2: dieselben Zeilenprozente wie die Randzeile. Die Anzahlen, die dann in den Zellen stünden, heißen <b><Begriff id="erwartete-haeufigkeit">erwartete Häufigkeiten</Begriff></b>; die ganze Tabelle heißt auch Indifferenztabelle.</p>
      <Frage>Wie rechnet man eine erwartete Häufigkeit?</Frage>
      <p>Für jede Zelle gleich: <b>Zeilensumme × Spaltensumme ÷ N</b>. Kurz gesagt: Man nimmt den Anteil der Spalte an allen und gibt ihn jeder Zeile. Dabei kommen oft Kommazahlen heraus. Das ist in Ordnung, denn die Tabelle ist ein Gedankenexperiment, keine Zählung.</p>
      <MoreDetail summary="Zum Nachlesen nach Aufgabe 3, Teil 1: das Beispiel mit Zahlen">
        <p>Von den {alle} Befragten fahren {ja} täglich Auto, {de(100 * ja / alle, 1)} %. Ohne Zusammenhang wären es in der Stadt {stadt} × {ja} ÷ {alle} = {de(BSP_ERWARTET[0][1], 2)} von {stadt}, auf dem Land {de(BSP_ERWARTET[1][1], 2)} von {land}. Gezählt sind {ANFASSEN_TABELLE.cells[0][1]} und {ANFASSEN_TABELLE.cells[1][1]}.</p>
      </MoreDetail>
      <InShort>Die <b>erwarteten Häufigkeiten</b> sind die Anzahlen, die bei gleichen Rändern in den Zellen stünden, wenn es keinen Zusammenhang gäbe. Kurz gesagt: dieselben Ränder, aber in jeder Gruppe derselbe Anteil.</InShort>
      <Mixup>Ohne Zusammenhang heißt nicht, dass alle Zellen gleich voll sind. Es heißt, dass alle Gruppen dieselben Anteile haben wie der Rand. Eine große Gruppe hat dann auch in jeder Zelle mehr Menschen als eine kleine.</Mixup>
    </Card>

    <Card id="kz-chi" title="Chi-Quadrat: der Abstand der ganzen Tabelle" badge={<Bezug href="#a5-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Deine Tabelle weicht von der erwarteten ab: In manchen Zellen stehen mehr Menschen als erwartet, in anderen weniger. Weil die Ränder feststehen, liegt in der Nachbarzelle zu viel, was in einer Zelle fehlt. Bei zwei mal zwei Zellen sind alle vier Abweichungen darum gleich groß, nur mit wechselndem Vorzeichen.</p>
      <Frage>Wie wird aus vier Abweichungen eine Zahl?</Frage>
      <p>Jede Zelle trägt ihren Abstand zur Erwartung bei: <b>(beobachtet − erwartet)² ÷ erwartet</b>. Das Quadrat sorgt dafür, dass sich Abweichungen nach oben und nach unten nicht aufheben. Das Teilen durch die erwartete Häufigkeit wiegt jede Abweichung nach der Größe ihrer Zelle: 2 zu viel in einer Zelle mit 3 erwarteten ist mehr als 2 zu viel bei 300. Die Summe aller Beiträge heißt <b><Begriff id="chi-quadrat">Chi-Quadrat</Begriff></b> (χ²).</p>
      <MoreDetail summary="Zum Nachlesen nach Aufgabe 3, Teil 3: das Beispiel mit Zahlen">
        <p>Die Tabelle des Beispiels hat Chi-Quadrat = {de(BSP_CHI.chi, 2)}. Den größten Beitrag liefern die Zellen auf dem Land, weil dort wenige Befragte erwartet werden.</p>
      </MoreDetail>
      <InShort><b>Chi-Quadrat</b> fasst den Abstand der ganzen Tabelle von der erwarteten in einer Zahl zusammen. Kurz gesagt: 0 hieße, die Tabelle sieht genau so aus wie ohne Zusammenhang; je größer, desto weiter weg.</InShort>
      <Mixup>Chi-Quadrat ist kein Maß für die Stärke eines Zusammenhangs. Bei doppelt so vielen Befragten mit denselben Anteilen verdoppelt es sich. Für die Stärke gibt es Cramér-V (Sitzung 6).</Mixup>
    </Card>

    <Card id="kz-ziehen" title="Warum Stichproben? Von der Stichprobe auf die Grundgesamtheit" badge={<Bezug href="#a5-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Aus Sitzung 1 kennst du die beiden Wörter: Der ALLBUS fragt nicht alle Erwachsenen in Deutschland, die <b><Begriff id="grundgesamtheit">Grundgesamtheit</Begriff></b>, sondern eine zufällig ausgewählte <b><Begriff id="stichprobe">Stichprobe</Begriff></b>. Was wir wissen wollen, betrifft aber alle, die Grundgesamtheit.</p>
      <Frage>Warum reicht es nicht, die Tabelle mit der erwarteten zu vergleichen?</Frage>
      <p>Weil auch der Zufall der Auswahl Abstände macht. Gäbe es in der Grundgesamtheit keinen Zusammenhang, sähe trotzdem jede Stichprobe ein wenig anders aus: Wer zufällig gefragt wird, verschiebt die Zellen. Eine beobachtete Tabelle stimmt darum fast nie genau mit der erwarteten überein, auch dann nicht, wenn es keinen Zusammenhang gibt.</p>
      <Frage>Was zeigen die Zufallstabellen in Teil 4?</Frage>
      <p>Sie spielen viele Stichproben aus einer Welt ohne Zusammenhang durch, jede mit denselben Rändern. Jeder Punkt ist eine ganze gedachte Umfrage, sein Wert ihr Chi-Quadrat. So siehst du, wie weit sich Tabellen allein durch die Zufallsauswahl von der erwarteten entfernen. Erst dann kannst du sagen, ob der Abstand deiner Tabelle dafür ungewöhnlich groß ist. Wie die Ergebnisse vieler Stichproben streuen, heißt <b><Begriff id="stichprobenverteilung">Stichprobenverteilung</Begriff></b>.</p>
      <InShort>Ein Test schließt von der Stichprobe auf die Grundgesamtheit. Kurz gesagt: Er fragt, ob der Zufall der Auswahl allein so einen Abstand oft schafft. Genau dieses Gedankenexperiment rechnet der Chi-Quadrat-Test aus.</InShort>
      <Mixup>Die Punkte sind keine Befragten. Jeder Punkt ist das Ergebnis einer ganzen Stichprobe.</Mixup>
    </Card>

    <Card id="kz-p" title="p-Wert und Signifikanz: Wie oft käme das ohne Zusammenhang vor?" badge={<Bezug href="#a5-z">zu Schritt 1 und 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Teil 4 zählst du, wie viele Zufallstabellen mindestens so weit von der erwarteten Tabelle wegkommen wie deine. Dieser Anteil ist der Kern jedes Tests.</p>
      <Frage>Was ist der p-Wert?</Frage>
      <p>Der <b><Begriff id="p-wert">p-Wert</Begriff></b> sagt, wie oft ein mindestens so großer Abstand vorkäme, wenn es in der Grundgesamtheit keinen Zusammenhang gäbe. p = 0,03 hieße: in 3 von 100 Stichproben. Je kleiner p, desto seltener schafft der Zufall allein so etwas, und desto weniger passt deine Tabelle zur Nullhypothese.</p>
      <Frage>Und wann heißt ein Ergebnis signifikant?</Frage>
      <p>Man legt vorher eine Schwelle fest, das <b><Begriff id="signifikanzniveau">Signifikanzniveau</Begriff></b>. In den Sozialwissenschaften ist es meist 0,05, also seltener als in 5 von 100 Stichproben. Liegt p darunter, heißt das Ergebnis <b>signifikant</b>. Die Schwelle ist eine Konvention, kein Naturgesetz.</p>
      <Frage>Was hängt alles daran?</Frage>
      <p>Ob der Zufall allein einen Abstand oft schafft, hängt an der Größe des Unterschieds und an der Zahl der Befragten zusammen. Bei wenigen Befragten schafft der Zufall auch große Unterschiede nicht selten; bei sehr vielen wird schon ein kleiner Unterschied selten. Darum sagt signifikant nichts darüber, wie groß ein Unterschied ist.</p>
      <InShort>Der <b>p-Wert</b> ist, kurz gesagt, wie oft ein mindestens so großer Abstand herauskäme, wenn es keinen Zusammenhang gäbe. Liegt er unter 0,05, heißt das Ergebnis <b>signifikant</b>: Zur Welt ohne Zusammenhang passt es schlecht.</InShort>
      <Mixup>Zwei Verwechslungen kommen oft vor. Erstens: p ist nicht die Wahrscheinlichkeit, dass es Zufall ist oder dass die Nullhypothese stimmt; p rechnet in der Welt ohne Zusammenhang und sagt, wie selten dort ein so großer Abstand wäre. Zweitens: Signifikant heißt nicht groß oder wichtig.</Mixup>
    </Card>

    <Card id="k5-chi" title="Der Chi-Quadrat-Test in R" badge={<Bezug href="#a5-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Was du in Schritt 1 am Beispiel gebaut und abgezählt hast, rechnet R für deine echte Tabelle genau: der <b><Begriff id="chi-quadrat">Chi-Quadrat-Test</Begriff></b>. Die Vorlage bildet die Gruppen wie in Aufgabe 1; statt <code>crosstab()</code> steht <code>chi_square()</code>.</p>
      <Code k="a5_chi" />
      <Frage>Was steht in der Ausgabe?</Frage>
      <p>Eine Zeile: <code>chi2(1) = …</code> ist das Chi-Quadrat, zusammengesetzt aus allen Zellen wie in Teil 3. Die 1 in Klammern sind die Freiheitsgrade; bei zwei mal zwei Zellen ist es immer 1. Dann folgt <code>p</code>, der p-Wert; statt Zufallstabellen zu ziehen, rechnet R ihn genau. Sehr kleine Werte schreibt R als „p kleiner als 0.001“ (mit dem Zeichen &lt;) und hängt Sterne an. Dahinter steht <code>V</code> mit einer Einordnung in Worten: wie stark der Zusammenhang ist. Wie man V liest und rechnet, lernst du in Sitzung 6. Zuletzt <code>N</code>, die Zahl der Befragten in der Tabelle.</p>
      <p className="absatz">Der Test hat selbst eine Voraussetzung: In jeder Zelle müssten ohne Zusammenhang genug Befragte zu erwarten sein (Faustregel: mindestens 5). Sonst ist die Rechnung wacklig, und R warnt. Beim Beispiel mit 15 Befragten wäre das so. Die erwarteten Häufigkeiten zeigt <code>summary()</code> hinter <code>chi_square()</code>. Die Zahlen sind ungewichtet.</p>
      <InShort>Der <b>Chi-Quadrat-Test</b> prüft, ob die Zahlen einer Kreuztabelle zur Nullhypothese passen. Er sagt, ob ein Abstand in einer Welt ohne Zusammenhang selten wäre, aber nicht, wie groß der Unterschied ist, und nicht, warum.</InShort>
      <Mixup>Das Chi-Quadrat selbst ist keine Stärke: Es wächst mit der Zahl der Befragten. Für die Stärke steht V daneben.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 1: Gruppen bilden (bisher Aufgabe 3, Schritte 1 bis 6) ---------- */
export function VerstehenU1() {
  return <Abschnitt id="gu1" n={6} name="Übung 1" marke="Ü1" href="#u1" titel="Gruppen bilden: Wer zählt als misstrauend?" frage="Wie bildest du aus den vier Antworten von pe01 selbst zwei Gruppen, und was macht die Regel mit dem Ergebnis?"
    ziel="aus den Antworten selbst zwei Gruppen gebildet, weißt, wer dabei leer bleibt, und kannst deine Regel im Bericht nennen."
    weg={[
      ['Schritt 1', '#a3-p', 'Erst festlegen: Was macht die Regel aus? Jede Umkodierung ist eine Entscheidung', 'k1-zuschnitt'],
      ['Schritt 2', '#a3-1', 'die Codes von pe01 und der Fragebogensplit', 'k1-codes'],
      ['Schritt 3', '#a3-2', 'zwei Fassungen der Regel vergleichen und eine wählen', 'k1-regel'],
      ['Schritt 4', '#a3-3', 'nichtwahl: wer in keiner Regel steht', 'k1-nichtwahl'],
      ['Schritt 5', '#a3-4', 'Ergebnis festhalten: die beiden Gruppen, mean=', 'k3-gruppen'],
      ['Schritt 6', '#a3-5', 'Im Bild: zwei neue Variablen (nach den richtigen Antworten)', 'k3-gruppen'],
    ]}>

    <Card id="k1-zuschnitt" title="Kategorien zusammenfassen: jede Umkodierung ist eine Entscheidung" badge={<Bezug href="#a3-p">zu Schritt 1 und 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Wie viel eine Regel entscheidet, siehst du gut an einer Frage, die in der Aufgabe nicht vorkommt. Der ALLBUS 2023 fragt, ob jemand berufstätig ist: Vollzeit, Teilzeit, nebenher oder nicht erwerbstätig. Für die Frage „Wie viele Erwerbstätige arbeiten Teilzeit?“ braucht man zwei Kategorien. Wer kommt in welche Kategorie, und wer zählt gar nicht mit? Schalte durch sechs Umkodierungen, A bis F.</p>
      <ZuschnittZeigen />
      <Frage>Warum kommt jedes Mal eine andere Zahl heraus?</Frage>
      <p>Weil jede Umkodierung eine andere Frage beantwortet. Bleibt eine Antwort leer, fällt sie aus dem Nenner, der <Begriff id="prozentbasis">Prozentbasis</Begriff>. Kommt sie in Kategorie 0, zählt sie im Nenner mit. Bei Umkodierung D zählen die nicht Erwerbstätigen als Vollzeit: Die Basis sind dann fast alle Befragten, nicht die Erwerbstätigen. Bei F heißt die Kategorie Teilzeit, misst aber etwas anderes. Nur die Umkodierung passt, bei der jede Antwort zum Namen ihrer Kategorie passt.</p>
      <InShort><b>Umkodieren</b> (auch Rekodieren) heißt, Antworten nach festen Regeln neue Codes zu geben. So machst du aus vielen Antworten wenige Kategorien. Wer in keine Kategorie passt, wird zum <b>fehlenden Wert (NA)</b> und zählt nicht mit. Jede dieser Entscheidungen verändert das Ergebnis.</InShort>
      <MoreDetail summary="Was beim Zusammenfassen verloren geht">
        <p>Zusammenfassen kostet Information. Nach dem Umkodieren weißt du nicht mehr, wer Teilzeit und wer nebenher arbeitet. Darum legst du immer eine <b>neue</b> Variable an und behältst die alte.</p>
        <p>Welche Kategorien sinnvoll sind, entscheidet die Frage, nicht die Statistik. Prüf bei jeder Antwort: Passt sie zum Namen der Kategorie? Und sag in deinem Bericht, wie du zusammengefasst hast.</p>
      </MoreDetail>
      <Mixup>„leer“ und „0“. Eine 0 ist eine Antwort („trifft nicht zu“) und zählt im Nenner mit. Leer (NA) heißt „gehört nicht dazu“ und fällt aus der Rechnung. Wer nicht erwerbstätig ist, arbeitet nicht Vollzeit, gehört aber gar nicht in die Frage nach Teilzeit unter Erwerbstätigen.</Mixup>
    </Card>

    <Card id="k1-codes" title="Die Codes von pe01 und der Fragebogensplit" badge={<Bezug href="#a3-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Bevor du Antworten zusammenfasst, brauchst du ihre <Begriff id="code">Codes</Begriff>. Die Vorlage in Schritt 2 zählt <code>pe01</code> mit <code>frequency()</code> aus, das kennst du aus Sitzung 3.</p>
      <Code k="a3_freq" />
      <Frage>Was steht in der Ausgabe?</Frage>
      <p>In der Spalte <b>Value</b> steht der Code jeder Antwort, daneben ihr Wort, das <Begriff id="wertelabel">Wertelabel</Begriff>. Dann folgt, wie viele Befragte sie gegeben haben (<b>N</b>), und ihr Anteil an allen <Begriff id="gueltige-werte">gültigen Werten</Begriff> (<b>Valid %</b>), die <Begriff id="relative-haeufigkeit">relative Häufigkeit</Begriff>. Darunter stehen die <Begriff id="fehlende-werte">fehlenden Werte</Begriff>, jeder mit seinem eigenen Wertelabel. Die Codes aus der Spalte Value brauchst du gleich für die Regel.</p>
      <Frage>Warum fehlen bei <code>pe01</code> so viele?</Frage>
      <p>Unten fällt eine große Zahl auf: 1.596 Befragte bei ‚TNZ: SPLIT‘. Diese Frage stand nur in einem Teil der Fragebögen. Diese Menschen haben also nicht verweigert, sie wurden nicht gefragt. Sie fehlen in jeder Auswertung mit <code>pe01</code>, auch später in der Kreuztabelle.</p>
      <InShort>Ein <b><Begriff id="tnz">Fragebogensplit</Begriff></b> heißt: Nicht alle Befragten bekommen alle Fragen. Wer eine Frage nicht bekam, hat keine Antwort, ohne verweigert zu haben.</InShort>
      <Mixup>Links vom <code>=</code> einer Regel stehen Codes aus der Spalte Value, keine Wörter. Schreibst du ein Wort hin, meldet R <code>Invalid old value: "STIMME VOLL ZU"</code>.</Mixup>
    </Card>

    <Card id="k1-regel" title="Eine Regel lesen und anpassen: misstrauen" badge={<Bezug href="#a3-2">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">In Aufgabe 1 war die Gruppe vorbereitet. In Schritt 3 vergleichst du zwei Fassungen der Regel und entscheidest, welche zur Aussage passt. Die Vorlage ist gebaut wie <code>teilzeit</code> in <a href="#r2">„R lesen“</a>, nur mit <code>pe01</code>.</p>
      <Code k="a3_misstrauen" />
      <Frage>Was tut jede Zeile?</Frage>
      <ul className="v-liste">
        <li><code>allbus %&gt;%</code> nimmt den ALLBUS und reicht ihn mit der <Begriff id="pipe">Pipe</Begriff> weiter („und dann“).</li>
        <li><code>mutate(misstrauen = …)</code> fügt eine <Begriff id="variable">Variable</Begriff> mit dem Namen <code>misstrauen</code> hinzu. <code>pe01</code> bleibt, wie es war.</li>
        <li><code>rec(pe01, rules = "…")</code> kodiert die Codes von <code>pe01</code> nach den Regeln um. Das heißt <Begriff id="rekodieren">Umkodieren</Begriff>.</li>
        <li>Die Vorlage bildet <code>misstrauen</code>, und <code>frequency(misstrauen)</code> zählt die neue Variable gleich aus. So prüfst du sofort, ob die Kategorien stimmen.</li>
      </ul>
      <Frage>Wie liest du die Regel?</Frage>
      <p>Jeder Teil heißt ‚aus diesen alten Codes wird dieser neue Code, mit diesem Wertelabel‘. <code>"1=1 [misstraut]"</code>: Aus Code 1 wird 1 mit dem Wertelabel ‚misstraut‘. <code>2:4=0 [misstraut nicht]</code>: Aus 2 bis 4 wird 0. <code>else=NA</code>: Alles andere wird leer. Gelb markiert sind die alten Codes links vom <code>=</code>. Genau sie passt du im Journal an.</p>
      <Frage>Woher weißt du, welche Codes zu ‚misstraut‘ gehören?</Frage>
      <p>Aus der Aussage und den Wertelabels in Schritt 2. Frag bei jeder Antwort: Sagt sie, dass sich Politiker nicht kümmern? Dann gehört sie zu ‚misstraut‘. Welche Codes diese Antworten haben, liest du in der Spalte Value neben ihren Wörtern ab. Mehrere Codes nacheinander schreibst du von bis mit Doppelpunkt, wie <code>2:3</code> bei <code>teilzeit</code>; Regeln trennt ein Semikolon.</p>
      <Frage>Und was zeigt <code>mean=</code> über der Tabelle?</Frage>
      <p>Bei einer Variable mit nur 0 und 1 zählt jede 1 als eins und jede 0 als null. Der <Begriff id="mittelwert">Mittelwert</Begriff> ist dann der Anteil der Einsen. Bei <code>teilzeit</code> aus „R lesen“ steht <code>mean=0.35</code>, und 34,77 % der gültigen Antworten sind 1. Ein Mittelwert von 0,35 heißt also: 35 % haben den Code 1.</p>
      <InShort>Eine <b><Begriff id="dummy">Dummyvariable</Begriff></b> hat nur 0 und 1. 1 heißt „trifft zu“, 0 heißt „trifft nicht zu“. Ihr Mittelwert ist der Anteil der Einsen.</InShort>
      <Mixup>Regeln trennt ein Semikolon <code>;</code>, kein Komma. Mit Komma meldet R <code>Invalid new value</code>.</Mixup>
    </Card>


    <Card id="k1-nichtwahl" title="nichtwahl: Wer in keiner Regel steht" badge={<Bezug href="#a3-3">zu Schritt 4</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Regel für <code>nichtwahl</code> ist schon fertig. In Schritt 4 führst du sie aus und schaust, wer in welcher Kategorie landet.</p>
      <Code k="a3_nichtwahl" />
      <Frage>Was heißen die beiden Regeln?</Frage>
      <p><code>91=1 [würde nicht wählen]</code>: Aus Code 91 wird 1. <code>1:90=0 [würde wählen]</code>: Aus 1 bis 90 wird 0; das sind alle Parteien. Code 1 haben also die, nach denen die Leitfrage fragt, Code 0 alle, die eine Partei nennen.</p>
      <Frage>Und alle übrigen Codes?</Frage>
      <p>Jeder Code, der in keiner Regel vorkommt, fällt unter <code>else</code>. Mit <code>else=NA</code> wird er leer. Dazu kommen alle, die in <code>pv01</code> schon einen fehlenden Wert hatten, etwa „weiß nicht“. Bei <code>teilzeit</code> aus „R lesen“ ist es genauso: Die nicht Erwerbstätigen (Code 4) stehen in keiner Regel. Leer sind dort 1.884: die 1.849 nicht Erwerbstätigen und 35 ohne gültige Angabe.</p>
      <Frage>Wo stehen die Leeren in der Ausgabe?</Frage>
      <p>Bei neuen Variablen fasst <code>frequency()</code> alle Leeren in einer Zeile zusammen: <b>System</b>. Wer dort steht, fehlt später in jeder Kreuztabelle mit <code>nichtwahl</code>.</p>
      <InShort><code>else</code> steht für alle Codes, die in keiner Regel vorkommen. <code>else=NA</code> macht den Rest leer, <code>else=0</code> würde ihn als 0 mitzählen (<a href="#k1-zuschnitt">Umkodierung E</a>).</InShort>
      <Mixup>Codes für fehlende Werte, etwa −8, kannst du in einer Regel nicht ansprechen. <code>rec()</code> sieht sie nur als leer; eine Regel wie <code>-8=2</code> ändert nichts und meldet auch keinen Fehler.</Mixup>
    </Card>

    <Card id="k3-gruppen" title="Ergebnis festhalten: die beiden Gruppen" badge={<Bezug href="#a3-4">zu Schritt 5 und 6</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 5 hältst du vier Dinge fest. Jedes hat einen Ort, an dem du es ablesen kannst.</p>
      <ul className="v-liste">
        <li><b>Wie viele misstrauen:</b> die Ausgabe von Schritt 3, Spalte N in der Zeile ‚misstraut‘. Die Zahl stimmt nur, wenn deine Regel beide Stärken der Zustimmung als ‚misstraut‘ zählt (<a href="#k1-regel">Eine Regel lesen</a>).</li>
        <li><b>Wie viele nicht wählen würden:</b> die Ausgabe von Schritt 4, Spalte N in der Zeile ‚würde nicht wählen‘.</li>
        <li><b>Was mit den nicht Wahlberechtigten passiert:</b> Prüf, ob ihr Code in einer der beiden Regeln vorkommt. Wenn nicht, greift <code>else</code> (<a href="#k1-nichtwahl">Wer in keiner Regel steht</a>).</li>
        <li><b>Was <code>mean=</code> heißt:</b> Bei 0 und 1 ist der Mittelwert ein Anteil. Vergleiche ihn mit Valid % in der Zeile ‚misstraut‘.</li>
      </ul>
      <p className="absatz">Mit genau diesen Gruppen arbeiten die Aufgaben 1 bis 3. Sind alle Fragen dieses Blocks richtig, zeigt Schritt 6 im Bild, was <code>mutate()</code> gemacht hat: Jede Variable ist dort ein Turm, jeder <Begriff id="wert">Wert</Begriff> ein Stein.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 2: Stimmt die 87 %? (bisher Aufgabe 2; id g2 bleibt) ---------- */
export function Verstehen2() {
  return <Abschnitt id="g2" n={2} name="Übung 2" marke="Ü2" href="#a2" titel="Stimmt die 87 %?" frage="„87 Prozent der Nichtwähler sagen, dass sich Politiker nicht darum kümmern, was Leute wie sie denken.“ Stimmt die Zahl, und worauf bezieht sie sich?"
    ziel="geprüft, worauf sich die 87 % beziehen, wer dabei 100 % ist und welche Zahl derselben Zelle welche Frage beantwortet."
    weg={[
      ['Schritt 1', '#a2-p', 'Erst festlegen: Wer ist bei „87 Prozent der Nichtwähler“ 100 %?', 'k2-drei'],
      ['Schritt 2', '#a2-1', 'Welche Basis ergibt 87 %?', 'k2-code'],
      ['Schritt 2', '#a2-1', 'warum die Vorlage misstrauen und nichtwahl neu bildet', 'k2-neu'],
      ['Schritt 3', '#a2-2', 'eine Zelle, drei Prozentbasen: "all"', 'k2-all'],
      ['Schritt 4', '#a2-3', 'Ergebnis festhalten: Einstellung, Zelle, Basis, Zuordnung', 'k2-ergebnis'],
      ['Schritt 5', '#a2-4', 'Im Bild: deine Tabelle, drei Nenner', 'k2-all'],
      ['Schritt 6', '#a2-m', 'Wenn du Zeit hast: deine Tabelle als Mosaik', 'k3-vergleich'],
    ]}>

    <Card id="k2-drei" title="Prozent von wem? Drei Fragen an eine Zelle" badge={<Bezug href="#a2-p">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Eine Prozentzahl sagt erst etwas, wenn klar ist, wer 100 % ist. Am Beispiel der Erwerbstätigkeit: 860 erwerbstätige Frauen im ALLBUS 2023 arbeiten Teilzeit oder nebenher. Ist das viel? Das hängt davon ab, womit du sie vergleichst: mit allen erwerbstätigen Frauen, mit allen Teilzeitkräften oder mit allen Erwerbstätigen. Jede davon kann die <b><Begriff id="prozentbasis">Prozentbasis</Begriff></b> sein, kurz Basis, also die 100 %.</p>
      <p className="absatz">Die Idee kennst du aus Sitzung 3: Dort ergab dieselbe Zahl von CDU/CSU-Wählenden mit drei Basen drei verschiedene Prozent (Raw %, Valid % und eine eigene Basis). In einer Kreuztabelle gibt es für jede Zelle wieder drei Basen; am kleinen Beispiel hast du sie in Aufgabe 2 mit drei Brillen gesehen. Diese Übung vertieft das an deiner echten Tabelle.</p>
      <ThreeBasesFigure caption={<>Dieselben 860 Frauen in Teilzeit, dreimal gerechnet. Gelb ist jeweils die Basis, also die 100 %. Die Anzahl in der Zelle bleibt gleich, nur der Nenner wechselt. <span>ALLBUS 2023, Erwerbstätige mit gültiger Angabe bei Geschlecht und Erwerbsform, n = 3.359, ungewichtet; Teilzeit heißt Teilzeit oder nebenher.</span></>} />
      <PercentFormula />
      <h6 className="zwischen">Basis-Schalter</h6>
      <p className="unter-zwischen">Stell die Prozent um und wähle eine Zelle. Gelb umrahmt ist die Basis der gewählten Zelle, der Satz darunter sagt, welche Frage die Zahl beantwortet.</p>
      <BasisSchalter />
      <Frage>Wie findest du in einem Satz die Basis?</Frage>
      <p>Lies, wie der Satz gebaut ist: „Wie viele <b>der</b> Teilzeitkräfte sind Frauen?“ Die Kategorie nach „der“ ist die Basis, hier die Teilzeitkräfte. Genauso: „Wie viel Prozent der Teilzeitkräfte sind Männer?“, sind die 1.167 Teilzeitkräfte 100 %, davon sind 301 Männer: 25,8 %, ein Spaltenprozent. 17,9 % wäre der Anteil der Männer, die Teilzeit arbeiten, ein Zeilenprozent; 9,0 % der Anteil der Männer in Teilzeit an allen Erwerbstätigen, ein Gesamtprozent. Eine Schlagzeile wie „74 % der Teilzeitkräfte sind Frauen“ beantwortet darum die Frage nach den Teilzeitkräften, nicht die Frage, ob Frauen häufiger Teilzeit arbeiten als Männer.</p>
      <InShort>Eine Prozentzahl in einer <Begriff id="kreuztabelle">Kreuztabelle</Begriff> braucht immer eine <b>Basis</b>, den Nenner, also die Menschen, die 100 % sind. <b><Begriff id="zeilenprozente">Zeilenprozente</Begriff></b> nehmen jede Zeile als 100 %, <b><Begriff id="spaltenprozente">Spaltenprozente</Begriff></b> jede Spalte, <b><Begriff id="gesamtprozente">Gesamtprozente</Begriff></b> (auch Zellenprozente) die ganze Tabelle. Bei „Wie viele der …?“ ist die Kategorie nach „der“ die Basis.</InShort>
      <MoreDetail summary="Wo sich 100 % ergeben">
        <p>Bei Zeilenprozenten ergibt jede <b>Zeile</b> zusammen 100 % (48,3 + 51,7). Bei Spaltenprozenten jede <b>Spalte</b> (36,7 + 62,9 + 0,4 = 100). Bei Gesamtprozenten nur alle Zellen zusammen. So erkennst du in jeder Tabelle, welche Basis gemeint ist, auch wenn es nicht dabeisteht: Such die 100 %.</p>
        <p>Die Nenner stehen am Rand der Tabelle, in der Zeile und der Spalte Total. Diese Summen heißen <Begriff id="randhaeufigkeit">Randhäufigkeiten</Begriff>: Sie zählen, wie viele Befragte eine Zeile oder Spalte insgesamt hat.</p>
        <p>Alle Zahlen sind <Begriff id="gewichte">ungewichtet</Begriff>. Gewichtet arbeiten {de(WEIGHTED.womenPart)} % der Frauen und {de(WEIGHTED.menPart)} % der Männer Teilzeit. Warum man gewichtet, ist Thema in Sitzung 6.</p>
      </MoreDetail>
      <Mixup>Spaltenprozente lesen und eine Aussage über die Zeile machen. „73,7 % der Teilzeitkräfte sind Frauen“ heißt nicht „73,7 % der Frauen arbeiten Teilzeit“. Das sind 51,7 %. Wer die Basis wechselt, ohne es zu merken, verdreht die Aussage.</Mixup>
    </Card>

    <Card id="k2-code" title="Die Prozentbasis in R einstellen" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">In Schritt 2 änderst du nur die letzte Zeile. <code>crosstab()</code> nimmt zuerst die Variable für die Zeilen, hier <code>misstrauen</code>, dann die für die Spalten, hier <code>nichtwahl</code>.</p>
      <Code k="a2_ct" />
      <Frage>Was stellt <code>percentages =</code> ein?</Frage>
      <p>Worauf sich die Prozent unter jeder Anzahl beziehen: <code>"row"</code> nimmt jede Zeile als 100 %, <code>"col"</code> jede Spalte, <code>"total"</code> die ganze Tabelle. Die gelbe Stelle ist die Einstellung, die du im Journal tauschst. Jede Zelle hat zwei Zeilen: oben die Anzahl, darunter die Prozent. Die Anzahl bleibt beim Umstellen gleich, nur die Prozent ändern sich.</p>
      <Frage>Woran siehst du in der Ausgabe, welche Basis gerade gilt?</Frage>
      <p>An der Kopfzeile <code>- Percentages:</code>, dort steht etwa <code>Row percentages</code>. Und an den 100 %: Bei Zeilenprozenten steht 100.0% am Ende jeder Zeile, bei Spaltenprozenten unter jeder Spalte. R schreibt Kommazahlen mit Punkt: 51.7% heißt 51,7 %.</p>
      <Mixup><code>percentages</code> falsch geschrieben oder ohne Anführungszeichen. R meldet dann <code>'arg' should be one of …</code>. Erlaubt sind <code>"row"</code>, <code>"col"</code>, <code>"total"</code>, <code>"all"</code> und <code>"none"</code>, in Anführungszeichen.</Mixup>
    </Card>

    <Card id="k2-neu" title="Warum jede Vorlage die Gruppen neu bildet" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Code lesen' }}>
      <p className="lead">Jede Vorlage mit <code>misstrauen</code> und <code>nichtwahl</code> beginnt mit einem <code>mutate()</code>, das beide Variablen bildet, genau wie in Aufgabe 1. Die Kommentarzeile darüber sagt es: „Vorbereitung: zwei Gruppen bilden“.</p>
      <Frage>Hat die Vorlage aus Aufgabe 1 die Variablen nicht schon gebildet?</Frage>
      <p>Gebildet ja, abgelegt nein. Eine Kette wie <code>allbus %&gt;% mutate(…) %&gt;% frequency(…)</code> reicht den <Begriff id="datenmatrix">Datensatz</Begriff> mit der <Begriff id="pipe">Pipe</Begriff> von Schritt zu Schritt. Die neue Variable steht nur in diesem weitergereichten Datensatz. <code>allbus</code> selbst bleibt, wie es war, denn vorne steht kein <code>allbus &lt;-</code>. In der nächsten Vorlage kennt R <code>misstrauen</code> darum nicht. Fehlt die <code>mutate()</code>-Zeile, meldet R, dass es die Variable nicht gibt.</p>
      <Frage>Warum ist das hier so gewollt?</Frage>
      <p>Weil jede Vorlage dann für sich allein läuft, nur mit dem geladenen ALLBUS, im Lernjournal wie in RStudio. Du kannst sie in beliebiger Reihenfolge ausführen, auch wenn du eine frühere Aufgabe übersprungen hast. Und du siehst in jeder Vorlage, nach welcher Regel die Gruppen gebildet wurden, die in der Tabelle stehen.</p>
      <Frage>Und in RStudio?</Frage>
      <p>Dort kannst du neue Variablen auch einmal ablegen und dann in vielen Auswertungen nutzen. So ist das <Begriff id="skript">Skript</Begriff> zum Mitnehmen gebaut: oben einmal <code>allbus &lt;- allbus %&gt;% mutate(…)</code>, danach kurze Aufrufe. Am Beispiel aus „R lesen“:</p>
      <div className="v-vorlage"><div className="cb"><div className="cb-kopf"><span className="cb-titel">Beispiel: eine neue Variable einmal ablegen</span><span className="cb-notiz">zum Lesen</span></div><pre aria-label="Beispiel: eine neue Variable einmal ablegen">{`allbus <- allbus %>%
  mutate(
    teilzeit = rec(work, rules = "2:3=1 [Teilzeit]; 1=0 [Vollzeit]; else=NA")
  )

allbus %>%
  crosstab(sex, teilzeit, percentages = "row")`}</pre></div></div>
      <InShort>Mit <code>&lt;-</code> legst du ein Ergebnis als <Begriff id="objekt">Objekt</Begriff> unter einem Namen ab (kennst du aus Sitzung 1). Ohne <code>&lt;-</code> zeigt R das Ergebnis einer Kette nur an und vergisst es dann wieder.</InShort>
      <Mixup>Wer die Vorlagen dieses Kapitels kürzt und die <code>mutate()</code>-Zeilen weglässt, bekommt <code>Row variable `misstrauen` not found in data.</code> Kopiere die Vorlage dann neu und ändere nur die markierten Stellen.</Mixup>
    </Card>

    <Card id="k2-all" title="Eine Zelle, drei Prozentbasen: percentages = &quot;all&quot;" badge={<Bezug href="#a2-2">zu Schritt 3 und 5</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Mit <code>"all"</code> stehen in jeder Zelle unter der Anzahl drei Prozentzahlen: <code>row %</code>, <code>col %</code> und <code>total %</code>. Alle drei gehören zu denselben Menschen in dieser Zelle.</p>
      <Code k="a2_all" />
      <Frage>Warum sind die drei Zahlen so verschieden?</Frage>
      <p>Weil sie dieselbe Anzahl durch verschiedene Nenner teilen. Prozent ist die Anzahl in der Zelle, ihre <Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff>, geteilt durch die Anzahl in der Basis, mal 100. Im Bild ein Beispiel mit 40 Befragten: Dieselben 6 Menschen sind ein großer Teil einer kleinen Kategorie und ein kleiner Teil aller.</p>
      <NennerBeispiel />
      <Frage>Wie findest du zu einer Frage die passende der drei Zahlen?</Frage>
      <p>Such die Kategorie nach „der“: Sie ist die Basis. Steht diese Kategorie in den Zeilen, ist es <code>row %</code>; steht sie in den Spalten, <code>col %</code>; sind es alle in der Tabelle, <code>total %</code>. In Schritt 5 erscheint das Bild mit den echten Zahlen, sobald deine Antworten in Schritt 4 stimmen.</p>
      <Mixup>Die drei Prozentzahlen einer Zelle ergeben zusammen keine 100 %. Jede hat ihren eigenen Nenner; 100 % ergeben sich nur entlang einer Zeile, einer Spalte oder der ganzen Tabelle.</Mixup>
    </Card>

    <Card id="k2-ergebnis" title="Ergebnis festhalten: wer in der Tabelle steht" badge={<Bezug href="#a2-3">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Schritt 4 fragt nach der Einstellung für die 87 %, danach, was sich in der Zelle beim Umstellen ändert, nach der Basis, nach der Zuordnung der drei Zahlen und danach, ob die Zahl aus dem Satz stimmt.</p>
      <ul className="v-liste">
        <li><b>Einstellung:</b> Probier in Schritt 2 alle drei und schau immer auf dieselbe Zelle (<a href="#k2-code">Prozentbasis einstellen</a>).</li>
        <li><b>Was sich in der Zelle ändert:</b> Stell in Schritt 2 um und schau auf beide Zahlen der Zelle, oben und darunter.</li>
        <li><b>Basis:</b> Wie viele die 100 % bilden, steht am Rand in der Zeile oder Spalte <b>Total</b>, als Randhäufigkeit.</li>
        <li><b>Zuordnung:</b> Kategorie nach „der“ suchen (<a href="#k2-all">Eine Zelle, drei Prozentbasen</a>).</li>
        <li><b>Stimmt die Zahl?</b> Ob sie in der Ausgabe steht, prüfst du in Schritt 2. Ob sie die Leitfrage beantwortet, ist eine andere Frage; sie war Thema in Aufgabe 2.</li>
      </ul>
      <Frage>Wer steht überhaupt in der Tabelle?</Frage>
      <p>Nur wer bei <b>beiden</b> Variablen eine gültige Angabe hat. Wer <code>pe01</code> im Split nicht bekam oder bei <code>nichtwahl</code> leer ist, fehlt. Darum nennst du zu jeder Tabelle das N, das R in der Kopfzeile unter <code>N (valid)</code> angibt; <code>Missing</code> zählt, wer fehlt. Alle Zahlen sind ungewichtet; wie man gewichtet, lernst du in Sitzung 6.</p>
      <InShort><b>N (valid)</b> zählt alle <Begriff id="fall">Fälle</Begriff>, die bei beiden Variablen einen gültigen Wert haben. Nur sie stehen in der Tabelle.</InShort>
      <Mixup>Die Variable <code>nichtwahl</code> bildest du in Übung 1. Die Zahl der Nichtwählenden in der Tabelle ist nicht die aus <code>frequency(nichtwahl)</code>. In der Tabelle fehlen alle, die bei <code>pe01</code> keine gültige Angabe haben. Lies sie in der Tabelle selbst ab, in der Zeile Total.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 3: Den Bericht schreiben (bisher Aufgabe 3, Schritt 11) ---------- */
export function VerstehenU3() {
  return <Abschnitt id="gu3" n={8} name="Übung 3" marke="Ü3" href="#u3" titel="Den Bericht schreiben" frage="Wie hältst du das Ergebnis der Aufgaben so fest, dass jemand es ohne die Tabelle versteht?"
    ziel="geprüft, welcher Satz die Leitfrage trägt, und zwei bis drei Sätze für einen Bericht geschrieben, mit Messung, Anteilen und Basis, Fallzahl, Test und Grenzen."
    weg={[
      ['Schritt 1', '#u3-q', 'Welcher Satz trägt? Den Kernsatz an der Tabelle prüfen', 'k3-satz'],
      ['Schritt 2', '#a3-9', 'den Bericht schreiben', 'k3-bericht'],
    ]}>

    <Card id="k3-satz" title="Welcher Satz trägt?" badge={<Bezug href="#u3-q">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Bevor du schreibst, prüfst du den einen Satz, der die Leitfrage beantwortet: „Gehen Misstrauende nicht mehr wählen?“ Er soll nicht mehr behaupten, als die Tabelle zeigt, und nicht weniger.</p>
      <Frage>Woran prüfst du den Satz?</Frage>
      <p>An beiden Spalten deiner Tabelle aus Aufgabe 2. Die Spalte ‚würde nicht wählen‘ zeigt, ob und wie stark sich die Gruppen unterscheiden. Die Spalte ‚würde wählen‘ zeigt, was die meisten in jeder Gruppe tun. Ein guter Satz passt zu beiden Spalten.</p>
      <Frage>Prozentpunkte oder Verhältnis?</Frage>
      <p>Einen Unterschied zweier Anteile kann man auf zwei Arten sagen. Steigt ein Anteil von 2 % auf 4 %, liegen beide 2 <Begriff id="prozentpunkte">Prozentpunkte</Begriff> auseinander; das Verhältnis sagt: doppelt so häufig. Kurz gesagt: Prozentpunkte sagen, wie weit die Anteile auseinanderliegen, das Verhältnis, wievielmal so groß der eine ist. Bei kleinen Anteilen klingt das Verhältnis oft größer, als der Abstand ist. Darum nennt ein Bericht beide Anteile.</p>
      <InShort>Ein guter Kernsatz nennt die Richtung des Unterschieds und seine Größe, passt zu beiden Spalten der Tabelle und behauptet keine Ursache.</InShort>
      <Mixup>Ein Unterschied zwischen zwei Gruppen heißt nicht, dass die eine Gruppe ganz anders handelt als die andere. Schau immer auch, was die Mehrheit jeder Gruppe tut.</Mixup>
    </Card>

    <Card id="k3-bericht" title="Den Bericht schreiben" badge={<Bezug href="#a3-9">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Am Ende des Verfahrens stehen zwei, drei Sätze, die jemand ohne die Tabelle versteht. Sie sagen, was verglichen wurde, mit welcher Basis, wie groß der Unterschied ist, auf wie viele Befragte er sich stützt und was er nicht zeigt.</p>
      <Frage>Wie kann so ein Bericht aussehen?</Frage>
      <p>Am Beispiel der Erwerbstätigkeit aus „R lesen“: „Im ALLBUS 2023 arbeiten 51,7 % der erwerbstätigen Frauen Teilzeit oder nebenher, aber nur 17,9 % der Männer, ein Abstand von 33,8 Prozentpunkten (1.665 Frauen und 1.680 Männer mit gültiger Angabe; ungewichtet). Die 14 Befragten mit der Angabe divers sind zu wenige für eine Aussage. Die Tabelle zeigt, dass Geschlecht und Erwerbsform zusammenhängen, aber nicht, warum.“</p>
      <Frage>Was gehört dazu?</Frage>
      <ul className="v-liste">
        <li><b>Messung:</b> die genaue Frage oder Aussage und wie du die Antworten zusammengefasst hast (<a href="#k1-zuschnitt">jede Umkodierung ist eine Entscheidung</a>).</li>
        <li><b>Ergebnis:</b> die Anteile mit ihrer Basis und der Abstand in <Begriff id="prozentpunkte">Prozentpunkten</Begriff> (<a href="#k3-deuten">Vergleichen und deuten</a>).</li>
        <li><b>Fallzahl:</b> n je Gruppe und N der Tabelle, wer fehlt (Fragebogensplit, keine gültige Angabe) und dass ungewichtet gerechnet wurde (<a href="#k2-ergebnis">Wer in der Tabelle steht</a>).</li>
        <li><b>Test:</b> ob der Unterschied über den Zufall hinausgeht, mit dem <Begriff id="p-wert">p-Wert</Begriff> aus Aufgabe 3, und dass signifikant nicht groß heißt (<a href="#kz-p">p-Wert und Signifikanz</a>).</li>
        <li><b>Grenzen:</b> kleine Gruppen vorsichtig deuten; ein <Begriff id="zusammenhang">Zusammenhang</Begriff> ist noch keine <Begriff id="kausalitaet">Ursache</Begriff>.</li>
      </ul>
      <Frage>Und der Faktencheck fürs Plenum?</Frage>
      <p>Zwei Zahlen aus derselben Tabelle: die 87 % aus Übung 2 und dein Vergleich aus Aufgabe 2. Zu jeder Zahl nennst du, wer 100 % ist. Dann sagst du, welche der beiden die Frage beantwortet, ob Misstrauende nicht mehr wählen gehen. Ob der Unterschied größer ist, als der Zufall erwarten lässt, hast du in Aufgabe 3 geprüft (<a href="#k5-chi">Der Chi-Quadrat-Test in R</a>).</p>
      <Mixup>Eine Prozentzahl ohne Basis. Wer den Bericht liest, weiß dann nicht, wer 100 % ist, und kann Zeilen- und Spaltenprozente verwechseln.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 4: Gegenprobe (id g4 bleibt) ---------- */
export function Verstehen4() {
  return <Abschnitt id="g4" n={4} name="Übung 4" marke="Ü4" href="#a4" titel="Gegenprobe mit einer umgedrehten Aussage" frage="Kommt dasselbe heraus, wenn man Misstrauen mit einer anderen Aussage misst?"
    ziel="geprüft, ob eine andersherum gestellte Aussage dasselbe Bild ergibt, und weißt, warum ihre Richtung vorher angeglichen werden muss."
    weg={[
      ['Schritt 1', '#a4-p', 'Erst festlegen: Was misst die Regel ohne Umpolen?', 'k4-richtung'],
      ['Schritt 2', '#a4-1', 'pe05 umpolen mit rules = "rev"', 'k4-umpolen'],
      ['Schritt 3', '#a4-2', 'die Variable misstrauen_pe05 aus pe05_um bilden', 'k4-gegenprobe'],
      ['Schritt 4', '#a4-3', 'zum Vergleich: ohne Umpolen', 'k4-ohne'],
      ['Schritt 5', '#a4-4', 'Ergebnis festhalten: Bestätigt die Gegenprobe Aufgabe 2?', 'k4-ohne'],
      ['Schritt 6', '#a4-5', 'Im Bild: pe05 umgepolt (nach den richtigen Antworten)', 'k4-ohne'],
    ]}>

    <Card id="k4-richtung" title="Zwei Aussagen, zwei Richtungen" badge={<Bezug href="#a4-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Manchmal sollen mehrere Fragen dasselbe messen, sind aber in verschiedene Richtungen gestellt: Sie haben eine unterschiedliche <Begriff id="polung">Polung</Begriff>. Zum Beispiel: „Ich fühle mich in meinem Viertel sicher.“ und „Nachts habe ich in meinem Viertel Angst.“ Wer der ersten Aussage zustimmt, fühlt sich sicher. Wer der zweiten zustimmt, fühlt sich unsicher. Ein „stimme voll zu“ (Code 1) heißt also einmal das eine, einmal das Gegenteil.</p>
      <p className="absatz">Genau so liegen <code>pe01</code> und <code>pe05</code>: Bei <code>pe01</code> („Die Politiker kümmern sich nicht viel darum, was Leute wie ich denken.“) zeigt Zustimmung Misstrauen. Bei <code>pe05</code> („Die Politiker vertreten die Interessen der Bevölkerung.“) zeigt Zustimmung Vertrauen. Beide reichen von 1 „stimme voll zu“ bis 4 „stimme gar nicht zu“.</p>
      <Frage>Was heißt das für eine Regel, die für die eine Aussage passt?</Frage>
      <p>Eine Regel arbeitet nur mit Codes. Sie weiß nicht, wie die Aussage dahinter lautet. Bevor du solche Fragen gemeinsam auswertest oder für beide dieselbe Regel nimmst, polst du eine um. Dann heißt Code 1 bei beiden dasselbe.</p>
      <Frage>Und wozu überhaupt eine zweite Aussage?</Frage>
      <p>Das Ergebnis aus Aufgabe 2 hängt an einer einzigen Formulierung, und <code>pe01</code> misst Misstrauen nur ungefähr (<a href="#k1-aussage">Gültigkeit</a>). Zeigt eine zweite Aussage in dieselbe Richtung, steht das Ergebnis auf festeren Füßen.</p>
      <InShort>Eine <b>Gegenprobe</b> misst dasselbe noch einmal mit einer anderen Frage. Kommt mit einer zweiten Aussage dasselbe Bild heraus, hängt das Ergebnis nicht an einer einzigen Formulierung.</InShort>
      <Mixup>Umpolen ist kein Fehlerbeheben. Die Daten waren vorher nicht falsch, sie zählten nur in die andere Richtung. Wichtig ist, dass du weißt, welche Richtung gilt, und es bei der Auswertung dazuschreibst.</Mixup>
    </Card>

    <Card id="k4-umpolen" title="Umpolen: eine Skala umdrehen" badge={<Bezug href="#a4-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Am Beispiel einer anderen Frage: Der ALLBUS fragt, wie man die wirtschaftliche Lage in Deutschland heute beurteilt. Gespeichert ist: 1 = sehr gut, 2 = gut, 3 = teils/teils, 4 = schlecht, 5 = sehr schlecht. Eine höhere Zahl heißt also: schlechter. Wer sagen will „je höher, desto besser“, dreht die Skala um. Das heißt <b><Begriff id="umpolen">umpolen</Begriff></b>.</p>
      <UmpolenFigure caption={<>Umpolen dreht nur die Zahlen um. Jedes Wertelabel wandert mit seinem Code, und in jeder Kategorie stehen gleich viele Menschen wie vorher. Aus ‚höher heißt schlechter‘ wird ‚höher heißt besser‘. <span>Anzahlen: ALLBUS 2023, n = 5.194, ungewichtet.</span></>} />
      <Frage>Wie rechnet R beim Umpolen?</Frage>
      <p><code>rec()</code> polt mit <code>rules = "rev"</code> um. Es nimmt dafür den kleinsten und den größten Code der Skala, so wie die Wertelabels sie angeben (bei der Wirtschaftslage 1 und 5), und rechnet kleinster plus größter minus alter Code: Aus 2 „gut“ wird 6 − 2 = 4. Fehlende Werte bleiben leer, die Wertelabels wandern mit. Bei <code>pe05</code> mit vier Ausprägungen ist es 1 + 4 = 5 minus alter Code.</p>
      <Code k="a4_um" />
      <p className="absatz">Die Kette bildet <code>pe05_um</code> durch Umpolen und zählt gleich aus. Mit <code>frequency(pe05_um)</code> prüfst du, ob die Wörter jetzt bei den neuen Codes stehen.</p>
      <InShort><b>Umpolen</b> dreht die Codes einer Skala um: Der kleinste wird der größte und umgekehrt. Die Antworten bleiben dieselben, nur die Richtung der Zahlen ändert sich. Man polt um, damit eine höhere Zahl immer „mehr“ von dem heißt, was man messen will.</InShort>
      <MoreDetail summary="Umpolen oder anders zusammenfassen?">
        <p>Willst du nur zwei Kategorien bilden, geht es auch ohne Umpolen: Du schreibst die Regel einfach andersherum. Umpolen lohnt sich, wenn du danach mit mehreren Fragen gleich weiterarbeiten willst, etwa dieselbe Regel für alle oder später einen Mittelwert über mehrere Fragen (Sitzung 8).</p>
      </MoreDetail>
    </Card>

    <Card id="k4-gegenprobe" title="Die Gegenprobe bauen: drei Variablen in einem mutate()" badge={<Bezug href="#a4-2">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">In Schritt 3 bildet ein einziges <code>mutate()</code> drei Variablen und kreuzt dann zwei davon.</p>
      <Code k="a4_mutate" />
      <ul className="v-liste">
        <li><code>pe05_um = rec(pe05, rules = "rev")</code> polt <code>pe05</code> um wie in Schritt 2.</li>
        <li><code>misstrauen_pe05 = rec(pe05_um, …)</code> bildet die Variable für Misstrauen aus der <b>umgepolten</b> Variable. Die gelben Stellen sind wieder die alten Codes, die du anpasst.</li>
        <li><code>nichtwahl = …</code> bildet die Wahlabsicht wie in Aufgabe 1.</li>
        <li><code>crosstab(misstrauen_pe05, nichtwahl, percentages = "row")</code> vergleicht die Gruppen wie in Aufgabe 2.</li>
      </ul>
      <Frage>Darf <code>misstrauen_pe05</code> schon <code>pe05_um</code> benutzen?</Frage>
      <p>Ja. <code>mutate()</code> bildet die Variablen von oben nach unten. Was eine Zeile darüber entsteht, kann die nächste schon benutzen.</p>
      <Frage>Welche Codes heißen nach dem Umpolen Misstrauen?</Frage>
      <p>Nach dem Umpolen heißt eine kleine Zahl bei <code>pe05_um</code> dasselbe wie bei <code>pe01</code>. Darum stellst du dieselbe Überlegung an wie in Übung 1: Welche Antworten zeigen Misstrauen, und welche Codes haben sie jetzt? Das Wort zu jedem Code steht in der Ausgabe von Schritt 2.</p>
    </Card>

    <Card id="k4-ohne" title="Ohne Umpolen: dieselbe Regel, eine andere Richtung" badge={<Bezug href="#a4-3">zu Schritt 4 bis 6</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Schritt 4 zeigt, was passiert wäre, wenn du die Regel aus Aufgabe 1 einfach auf <code>pe05</code> übertragen hättest. Die Zeile mit <code>rev</code> fehlt.</p>
      <Code k="a4_ohne" />
      <Frage>Was steckt dann in der Kategorie ‚misstraut‘?</Frage>
      <p>Die Regel zählt die Codes 1 und 2 von <code>pe05</code> als ‚misstraut‘, genau wie bei <code>pe01</code>. Welche Antworten hinter diesen Codes stehen und was Zustimmung zu <code>pe05</code> bedeutet, steht in der Aufgabe und in <a href="#k4-richtung">Zwei Aussagen, zwei Richtungen</a>. Das Wertelabel <code>[misstraut]</code> ist nur ein Name, den die Regel vergibt. R prüft nicht, ob er zu den Antworten passt.</p>
      <Frage>Und wie hältst du in Schritt 5 das Ergebnis fest?</Frage>
      <ul className="v-liste">
        <li><b>Wort bei Code 1:</b> die Ausgabe von Schritt 2, Zeile mit Value 1.</li>
        <li><b>Die beiden Anteile:</b> die Tabelle aus Schritt 3, Spalte ‚würde nicht wählen‘, beide Zeilen.</li>
        <li><b>Ohne Umpolen:</b> Vergleiche die Zeile ‚misstraut‘ in Schritt 3 und Schritt 4.</li>
        <li><b>Gegenprobe:</b> Zeigt der Vergleich aus Schritt 3 in dieselbe Richtung wie Aufgabe 2, und wie viele der Misstrauenden würden trotzdem wählen?</li>
      </ul>
      <p className="absatz">Sind alle Fragen richtig, zeigt Schritt 6 im Bild, wie die Codes beim Umpolen wandern.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 5: Wie viele Befragte braucht es? (Plan §3.7, Teil 4) ---------- */
export function VerstehenU5() {
  return <Abschnitt id="gu5" n={9} name="Übung 5" marke="Ü5" href="#u5" titel="Wie viele Befragte braucht es?" frage="Ab welcher Gruppengröße wäre ein Unterschied wie deiner aus Aufgabe 2 signifikant?"
    ziel="gesehen, warum kleine Gruppen wackelige Prozent liefern und warum ein Bericht immer die Fallzahl jeder Gruppe nennt."
    weg={[
      ['Schritt 1', '#u5-z', 'Zum Anfassen: die Gruppengröße schieben', 'ku5-n'],
    ]}>

    <Card id="ku5-n" title="Kleine Gruppen, wackelige Prozent" badge={<Bezug href="#u5-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">In Aufgabe 3 hast du mit Zufallstabellen gesehen, dass der Zufall der Auswahl bei wenigen Befragten auch große Abstände schafft. Übung 5 zeigt dasselbe am Abstand der beiden Anteile in Prozentpunkten statt am Chi-Quadrat: Eine Kurve zeigt, wie weit dieser Abstand ohne Zusammenhang allein durch Zufall streut. Wie breit sie ist, hängt an der Zahl der Befragten: Mit wenigen ist sie breit, mit vielen schmal.</p>
      <Frage>Warum?</Frage>
      <p>In einer kleinen Gruppe zählt jede Person viel. Antwortet eine einzige anders, springt der Anteil um mehrere Prozentpunkte; bei 14 Befragten um gut 7. In einer großen Gruppe gleichen sich solche Zufälle aus. Darum liegen die 95-von-100-Grenzen, zwischen denen ohne Zusammenhang 95 von 100 Abstände liegen, bei kleinen Gruppen weit draußen, und derselbe Unterschied kann einmal signifikant sein und einmal nicht. Bei zwei mal zwei Zellen ist das derselbe Test wie Chi-Quadrat, nur anders gezeichnet.</p>
      <InShort>Ob ein Unterschied <Begriff id="signifikanzniveau">signifikant</Begriff> ist, hängt an seiner Größe <b>und</b> an der Zahl der Befragten. Darum nennt ein Bericht zu jeder Gruppe ihr n.</InShort>
      <Mixup>Mehr Befragte machen nicht die Menschen einheitlicher. Sie machen nur das Ergebnis der Umfrage verlässlicher.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Überblick ---------- */
export function Ueberblick() {
  return <section className="grund-block" id="g5" aria-labelledby="g5-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">✓</span>
      <div><div className="ueber">Überblick über alle Aufgaben</div><h4 id="g5-h">Basis wählen, Grenzen kennen</h4></div>
    </div>
    <p className="g-intro">Aufgaben und Übungen zusammen: welche Prozentbasis welche Frage beantwortet und was eine Kreuztabelle braucht. Was der Chi-Quadrat-Test dazu sagt, steht bei <a href="#gz">Aufgabe 3</a>.</p>
    <HeadingLevel.Provider value={5}>
      <Card id="k5-basis" title="Wer ist 100 %?" badge={<Badge>Aufgabe 2 und Übung 2</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <p className="lead">Such in jeder Frage die Kategorie nach „der“ oder „von“: Sie ist die <Begriff id="prozentbasis">Prozentbasis</Begriff>. Fragst du nach einem Unterschied zwischen den Gruppen der UV, ist jede Gruppe für sich 100 %. Vier Fragen an eine Tabelle mit Wohngebiet (West, Ost) und Misstrauen (misstraut, misstraut nicht):</p>
        <ul className="v-liste">
          {U1.map(u => <li key={u.question}><b>{u.question}</b> Basis: {U1_OPTIONS[u.answer]}. {u.right.replace(/^Basis: [^.]*\.\s*/, '')}</li>)}
        </ul>
        <p className="absatz">In R gibt <code>crosstab(eastwest, misstrauen, percentages = "row")</code> die Antwort auf die letzte Frage: Im Westen misstrauen 70,6 %, im Osten 78,3 %.</p>
        <InShort>Erst die Frage, dann die Basis: „Wie viele der …“ legt fest, wer 100 % ist. Für einen Vergleich setzt du jede Gruppe der UV auf 100 % und gibst den Abstand in Prozentpunkten an.</InShort>
      </Card>

      <Card id="k5-voraus" title="Voraussetzungen: was eine Kreuztabelle braucht und wo sie täuschen kann" badge={<Badge>Aufgaben und Übungen</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <table className="daten voll">
          <caption>Voraussetzungen der Kreuztabelle</caption>
          <thead><tr><th scope="col">Was</th><th scope="col">braucht</th><th scope="col">Vorsicht</th></tr></thead>
          <tbody>{PREREQUISITES.map(([what, needs, careful]) => <tr key={what}><td>{what}</td><td>{needs}</td><td>{careful.replace('(Grundlage 3)', '(Übung 1)')}</td></tr>)}</tbody>
        </table>
      </Card>

    </HeadingLevel.Provider>
  </section>;
}

/* ---------- Themen für den Reiter „Verstehen“ (Reihenfolge, Karten für die rechte Leiste) ---------- */
export const THEMEN: Thema[] = [
  { id: 'g1', n: '1', kurz: 'Aufgabe 1', titel: 'Gehen Misstrauende nicht mehr wählen?', minuten: 8, Inhalt: Verstehen1, aufgabe: 1,
    karten: [['k1-aussage', 'Zwei Fragen, zwei Gruppen'], ['k1-tabelle', 'Zellen und Ränder'], ['k1-anzahlen', 'Zellen und Gruppengröße'], ['k1-eindruck', 'Ergebnis festhalten']] },
  { id: 'g3', n: '2', kurz: 'Aufgabe 2', titel: 'Misstrauende und übrige vergleichen', minuten: 10, Inhalt: Verstehen3, zu: ['#a3', 'Aufgabe 2'],
    karten: [['k3-vergleich', 'Drei Arten von 100 %'], ['k3-code', 'Leserichtung einstellen'], ['k3-deuten', 'Vergleichen und deuten'], ['k3-ergebnis', 'Ergebnis: der Vergleich']] },
  { id: 'gz', n: '3', kurz: 'Aufgabe 3', titel: 'Zufall oder Zusammenhang?', minuten: 14, Inhalt: VerstehenZ, aufgabe: 3,
    karten: [['kz-null', 'Erwartete Häufigkeiten'], ['kz-chi', 'Chi-Quadrat als Abstand'], ['kz-ziehen', 'Warum Stichproben?'], ['kz-p', 'p-Wert und Signifikanz'], ['k5-chi', 'Der Chi-Quadrat-Test in R']] },
  { id: 'gu1', n: 'Ü1', kurz: 'Übung 1', titel: 'Gruppen bilden: Wer zählt als misstrauend?', minuten: 15, Inhalt: VerstehenU1, zu: ['#u1', 'Übung 1'],
    karten: [['k1-zuschnitt', 'Kategorien zusammenfassen'], ['k1-codes', 'Codes und Fragebogensplit'], ['k1-regel', 'Eine Regel lesen: misstrauen'], ['k1-nichtwahl', 'Wer in keiner Regel steht'], ['k3-gruppen', 'Ergebnis: die beiden Gruppen']] },
  { id: 'g2', n: 'Ü2', kurz: 'Übung 2', titel: 'Stimmt die 87 %?', minuten: 15, Inhalt: Verstehen2, zu: ['#a2', 'Übung 2'],
    karten: [['k2-drei', 'Drei Fragen an eine Zelle'], ['k2-code', 'Prozentbasis einstellen'], ['k2-neu', 'Warum jede Vorlage die Gruppen neu bildet'], ['k2-all', 'Eine Zelle, drei Prozentbasen'], ['k2-ergebnis', 'Wer in der Tabelle steht']] },
  { id: 'gu3', n: 'Ü3', kurz: 'Übung 3', titel: 'Den Bericht schreiben', minuten: 7, Inhalt: VerstehenU3, zu: ['#u3', 'Übung 3'],
    karten: [['k3-satz', 'Welcher Satz trägt?'], ['k3-bericht', 'Den Bericht schreiben']] },
  { id: 'g4', n: 'Ü4', kurz: 'Übung 4', titel: 'Gegenprobe mit einer umgedrehten Aussage', minuten: 10, Inhalt: Verstehen4, zu: ['#a4', 'Übung 4'],
    karten: [['k4-richtung', 'Zwei Aussagen, zwei Richtungen'], ['k4-umpolen', 'Umpolen'], ['k4-gegenprobe', 'Die Gegenprobe bauen'], ['k4-ohne', 'Ohne Umpolen']] },
  { id: 'gu5', n: 'Ü5', kurz: 'Übung 5', titel: 'Wie viele Befragte braucht es?', minuten: 4, Inhalt: VerstehenU5, zu: ['#u5', 'Übung 5'],
    karten: [['ku5-n', 'Kleine Gruppen, wackelige Prozent']] },
  { id: 'vorweg', n: 'R', kurz: 'R lesen', titel: 'Werkzeug: R lesen', minuten: 10, Inhalt: Vorweg,
    karten: [['r1', 'Startblock und <-'], ['r2', 'Neue Variable: mutate() und rec()'], ['r3', 'Kreuztabelle: crosstab()']] },
  { id: 'g5', n: '✓', kurz: 'Überblick', titel: 'Basis wählen, Grenzen kennen', minuten: 6, Inhalt: Ueberblick,
    karten: [['k5-basis', 'Wer ist 100 %?'], ['k5-voraus', 'Voraussetzungen']] },
];

/* ---------- Bilder für die ausgebauten „?“-Fenster in den Aufgaben (Engine: denk(…, { bild: Name })) ----------
   Nur Erklärbilder, die auch in „Verstehen“ stehen; alle am Beispiel der Erwerbstätigkeit oder der Wirtschaftslage. */
function Leserichtung() {
  return <ReadingDirectionFigure caption={<>Jede Zeile ist eine Gruppe der UV und für sich 100 %. Verglichen wird von oben nach unten: Frauen arbeiten 33,8 Prozentpunkte häufiger Teilzeit als Männer. <span>ALLBUS 2023, Erwerbstätige, n = 3.359, ungewichtet.</span></>} />;
}
function Umpolen() {
  return <UmpolenFigure caption={<>Umpolen dreht nur die Zahlen um. Jedes Wertelabel wandert mit seinem Code, und in jeder Kategorie stehen gleich viele Menschen wie vorher. Aus ‚höher heißt schlechter‘ wird ‚höher heißt besser‘. <span>Anzahlen: ALLBUS 2023, n = 5.194, ungewichtet.</span></>} />;
}
export const BILDER = { Regel: RuleFigure, BasisSchalter, NennerBeispiel, Leserichtung, Prozentpunkte: PointsFormula, Umpolen };
