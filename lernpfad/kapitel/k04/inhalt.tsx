// Reiter „Verstehen“, neu gedacht (siehe KONZEPT.md): je Aufgabe und je Übung erklären, was in jedem Schritt passiert und warum.
// Keine Übungen: keine Eingaben, kein Prüfen, kein Schätzen, kein Zuordnen. Bilder und rhetorische Fragen sind erlaubt.
// Kursplan (26.11.2026, Plan §3.6): Kern Aufgabe 1 (g1) und Aufgabe 2 „Box und Band“ (g4, Task a4); Übung 1 Formen (g2, Task a2),
// Übung 2 Histogramm (g3, Task a3), Übung 3 Hineinzoomen oder abschneiden (gu3, Task u3), Übung 4 Normalverteilung (gu4, Task u4),
// Übung 5 Wer steckt im Balken ganz rechts? (gu5, Task u5; Aufgaben-Abgleich 28.11.2026).
// 29.11.2026 (.superpowers/sdd/k04-grafik/auftrag.md): Karte „Warum Grafiken?“ (k1-warum) zum Einstieg von Aufgabe 1; Schritt 4 ist der Teil
// zum Anfassen „Eine Grafik Schicht für Schicht“, erklärt in r2 „Die Grammatik einer Grafik“ (Werkzeug: R lesen; Text über meta.json
// „ersetzungen“, die Atlas-Datei ReadR.tsx bleibt unverändert). Die Achse (a1-4, Karte k1-achse) steht jetzt in Übung 5.
import { Card, InShort, Mixup, MoreDetail, Badge } from '@atlas/chapter/blocks/Card';
import { HeadingLevel } from '@atlas/chapter/blocks/level';
import { ReadR } from '@atlas/chapter/s04/ReadR';
import { Shapes, ShapeLab } from '@atlas/chapter/s04/figures/ShapeLab';
import { Histogram } from '@atlas/chapter/s04/figures/Histogram';
import { AgeBoxplot } from '@atlas/chapter/s04/figures/AgeBoxplot';
import { DecisionTree } from '@atlas/chapter/s04/figures/DecisionTree';
import type { Thema } from '../../react/typen';
import { AbweichungZumBand, AchseVergleich, BAND_BEISPIEL, LinealZumBoxplot, TurmZumStapel } from './figuren';
import { de } from '@atlas/chapter/s04/figures/Bars';
import { AGE_KENNWERTE, DW19_BOX, NORMAL_ANTEILE, PA01, QUESTIONS } from '@atlas/chapter/s04/content';
import { Abschnitt, AufgabenBild, Bezug, Code, Frage, Leseart } from '../../react/gemeinsam';
import { Begriff } from '@lernpfad/Begriff';
import { useAufdecken } from '@lernpfad/anfassen';
import type { ReactNode } from 'react';

/* ---------- Lösungsschutz (Endprüfung Kursplan, Regel 15) ----------
   Verstehen ist jederzeit offen. Drei Bilder der Atlas-Seite zeigen Fallzahlen, nach denen eine Frage fragt: drop_na() und die fertige Grafik (kette)
   zeigen n = 5.209 (a1c, Aufgabe 1), filter() die 4.529 Fälle bis 180 Minuten (a3c, Übung 2). Sie erscheinen erst, wenn diese Frage richtig ist. */
const FRAGE = (id: string) => Object.values(QUESTIONS).flat().filter(q => q.id === id);
const N_HS01 = FRAGE('a1c'), N_FILTER = FRAGE('a3c');
function NachFrage({ fragen, ersatz, children }: { fragen: typeof N_HS01; ersatz: string; children: ReactNode }) {
  return useAufdecken(fragen) ? <>{children}</> : <p className="hilfe-zeile">{ersatz}</p>;
}

/* ---------- Werkzeug: R lesen (vor dem Überblick; Id „vorweg“ bleibt für Verweise) ---------- */
export function Vorweg() {
  return <section className="grund-block" id="vorweg" aria-labelledby="vorweg-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">R</span>
      <div><div className="ueber">Werkzeug, für alle Aufgaben und Übungen</div><h4 id="vorweg-h">R lesen</h4></div>
    </div>
    <p className="g-intro">Die Grafiken der Aufgaben und Übungen zeichnet R mit Code wie <code>allbus %&gt;% … %&gt;% ggplot() + …</code>. Hier steht, wie du so eine Pipe-Kette liest und nach welcher Grammatik eine Grafik in R Schicht für Schicht entsteht.</p>
    <HeadingLevel.Provider value={5}><ReadR /></HeadingLevel.Provider>
  </section>;
}

/* ---------- Aufgabe 1 ---------- */
export function Verstehen1() {
  return <Abschnitt id="g1" n={1} titel="Wie beurteilen die Befragten ihre Gesundheit?" frage="Wie beurteilen die Befragten ihre Gesundheit?"
    ziel="die Verteilung der Gesundheit in einem Balkendiagramm gelesen und selbst eine Grafik Schicht für Schicht gebaut. Du kannst sagen, welche Einschätzung am häufigsten ist, wer in der Grafik mitzählt und aus welchen Bausteinen eine Grafik besteht."
    weg={[
      ['Einstieg', '#a1', 'Warum Grafiken? Verdichten und auf einen Blick sehen', 'k1-warum'],
      ['Schritt 1', '#a1-p', 'Erst festlegen: Welche Antwort ist wohl am häufigsten?', 'k1-verteilung'],
      ['Schritt 2', '#a1-1', 'Wie verteilen sich die Antworten? Balken zählen Personen', 'k1-stapel'],
      ['Schritt 2', '#a1-1', 'Wörter statt Codes unter den Balken', 'k1-woerter'],
      ['Schritt 3', '#a1-2', 'Wer zählt mit? Fehlende Werte und n', 'k1-na'],
      ['Schritt 3', '#a1-2', 'Werkzeug: Pipe und Plus', 'k1-kette'],
      ['Schritt 4', '#a1-z', 'Zum Anfassen: eine Grafik Schicht für Schicht, die Grammatik einer Grafik', 'r2'],
      ['Schritt 5', '#a1-5', 'Ergebnis festhalten: Balken ganz rechts, n und häufigste Antwort', 'k1-ergebnis'],
    ]}>

    <Card id="k1-warum" title="Warum Grafiken? Verdichten und auf einen Blick sehen" badge={<Bezug href="#a1">zum Einstieg</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Statistik verdichtet. Aus 5.246 Fragebögen werden bei der Gesundheit wenige Häufigkeiten, eine je Antwort, beim Alter ein Mittelwert und eine Standardabweichung. Kurz gesagt: Statt Tausender einzelner Antworten hast du wenige Zahlen, auf die du eine Entscheidung gut begründet stützen kannst.</p>
      <Frage>Wozu dann noch eine Grafik, wenn die Zahlen schon da sind?</Frage>
      <p>Eine Grafik verdichtet ein zweites Mal: Sie gießt die Zahlen in eine Form. Für die meisten von uns ist das Sehen die breitbandigste Verbindung ins Gehirn. Höhen, Lagen und Muster nimmt das Auge gleichzeitig auf; eine Tabelle liest du Zeile für Zeile und musst die Zahlen im Kopf vergleichen. Darum siehst du in einer guten Grafik in Sekunden, wo die meisten Antworten liegen, ob es einen Gipfel gibt oder mehrere und ob die Verteilung zu einer Seite ausläuft. Dieselbe Verdichtung leisten „Grafik als Tabelle“ unter jeder Grafik im Journal und die Textfassungen der Bilder.</p>
      <Frage>Und wie entsteht so eine Form?</Frage>
      <p>Nach festen Regeln, einer Grammatik: Daten, eine Zuordnung, welche Variable wohin kommt, und eine Geometrie, die Form. Wie das in R aussieht, baust du in Schritt 4 selbst; nachlesen kannst du es danach in <a href="#r2">„Die Grammatik einer Grafik“</a>.</p>
      <Frage>Ist eine Grafik also immer besser als eine Tabelle?</Frage>
      <p>Nein. Was das Auge so schnell aufnimmt, kann es auch schnell täuschen. Bei Balken liest es die Länge. Beginnt die y-Achse nicht bei 0, sehen kleine Unterschiede riesig aus, obwohl keine Zahl falsch ist. Wie das aussieht, zeigt <a href="#k1-achse">„Ehrlich zeigen“</a> in Übung 5. Und wer eine genaue Zahl braucht, etwa n für die Bildunterschrift, liest sie in der Tabelle ab, nicht an der Balkenhöhe.</p>
      <InShort>Statistik verdichtet viele Antworten zu wenigen Zahlen. Eine Grafik verdichtet noch einmal und zeigt Höhen, Lagen und Muster auf einen Blick. Damit der Blick nicht täuscht, muss sie ehrlich gebaut sein: Balken ab 0, Quelle und n darunter.</InShort>
      <Mixup>„Auf einen Blick“ heißt nicht „ohne hinzuschauen“. Lies zuerst die Achsen und die Bildunterschrift, dann die Form.</Mixup>
    </Card>

    <Card id="k1-verteilung" title="Worum es geht: eine Verteilung" badge={<Bezug href="#a1-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die Frage „Wie beurteilen die Befragten ihre Gesundheit?“ fragt nicht nach einer Zahl, sondern nach einer <Begriff id="verteilung">Verteilung</Begriff>: Wie viele Menschen haben „sehr gut“ gesagt, wie viele „gut“, wie viele „schlecht“?</p>
      <Frage>Warum nicht einfach den <Begriff id="mittelwert">Mittelwert</Begriff> ausrechnen?</Frage>
      <p>Eine Kennzahl verschweigt die Form. Bei der Lebenszufriedenheit (0 bis 10) liegt der Mittelwert bei 7,36. Diese Zahl verrät nicht, dass 8 die häufigste Antwort ist, und auch nicht, dass fast niemand ganz unten antwortet. Darum schaut man sich vor jeder Kennzahl die Verteilung an.</p>
      <Frage>Und warum sollst du vorher festlegen, was du erwartest?</Frage>
      <p>Wer vorher eine Erwartung notiert, merkt hinterher, wo das eigene Bild von der Gesellschaft danebenlag. Ohne Festlegung wirkt jedes Ergebnis im Nachhinein „klar“. Darum beginnt die Aufgabe mit „Erst festlegen“: Du wählst, welche Antwort wohl am häufigsten ist. Holst du am Ende deine Ergebnisse ins Journal, steht deine Festlegung dort neben dem Ergebnis.</p>
      <InShort>Eine <b>Verteilung</b> zeigt, wie viele Menschen welchen <Begriff id="wert">Wert</Begriff> angegeben haben. Der häufigste Wert heißt <Begriff id="modus">Modus</Begriff>; im Bild ist er der höchste Balken.</InShort>
    </Card>

    <Card id="k1-stapel" title="Von der Variable zur Häufigkeit: was geom_bar() zählt" badge={<Bezug href="#a1-1">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die Vorlage in Schritt 2 hat nur drei Zeilen nach <code>allbus %&gt;%</code>, und trotzdem entsteht ein fertiges <Begriff id="balkendiagramm">Balkendiagramm</Begriff>. Was passiert dabei mit den Antworten?</p>
      <Code k="a1v" />
      <p>Im Datensatz steht die Antwort jeder befragten Person in einer eigenen Zeile. <code>geom_bar()</code> sortiert diese Antworten, legt gleiche aufeinander und zählt sie. Jede Antwort wird ein Balken, seine Höhe ist die Zahl der Personen mit dieser Antwort. Die Reihenfolge auf der Achse kommt von den Codes: 1 heißt „sehr gut“, 5 heißt „schlecht“.</p>
      <Frage>Und wo stehen diese Zahlen für alle Befragten?</Frage>
      <p>In der Tabelle von <code>allbus %&gt;% frequency(hs01)</code>. Die Spalte <b>N</b> ist die <Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff>, in der Grafik die Höhe der Balken. <b>Valid %</b> ist der Anteil an allen <Begriff id="gueltige-werte">gültigen Antworten</Begriff>, die <Begriff id="relative-haeufigkeit">relative Häufigkeit</Begriff>. „Total missing“ zählt die fehlenden Werte. Grafik und Tabelle zeigen dasselbe, einmal als Bild, einmal als Zahlen.</p>
      <InShort>Ein <b>Balkendiagramm</b> zeigt gezählte Antworten. Die Länge eines Balkens ist die <b>absolute Häufigkeit</b>, sein Anteil an allen gültigen Antworten die <b>relative Häufigkeit</b>.</InShort>
      <Mixup>Die y-Achse von <code>geom_bar()</code> zeigt Anzahlen (<code>count</code>), keine Prozent. Wer dort einen Anteil sucht, findet die Zahl der Personen. Die Form der Balken ist dieselbe.</Mixup>
    </Card>

    <Card id="k1-woerter" title="Zahlen oder Wörter: to_label()" badge={<Bezug href="#a1-1">zu Schritt 2 und 5</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Im <Begriff id="datenmatrix">Datensatz</Begriff> steht bei <code>hs01</code> keine Antwort wie „gut“, sondern ein <Begriff id="code">Code</Begriff>, zum Beispiel 2. Die Wörter hängen als <Begriff id="wertelabel">Wertelabels</Begriff> an den Zahlen.</p>
      <Frage>Warum steht in der Vorlage <code>to_label(hs01)</code> vor <code>ggplot()</code>?</Frage>
      <p>Ohne <code>to_label()</code> zeichnet ggplot die Codes 1 bis 5 auf die Achse, und niemand weiß, was „2“ heißt. <code>to_label()</code> macht aus den Wertelabels echte Wörter. Die Variable hat danach einen anderen <Begriff id="datentyp">Datentyp</Begriff>: <Begriff id="faktor">Faktor</Begriff> (<code>fct</code>). Dann steht „sehr gut“, „gut“ und so weiter unter den Balken, und zwar in der Reihenfolge der Codes.</p>
      <Mixup><code>to_label()</code> ändert nicht die Antworten, nur ihre Schreibweise. Wer „gut“ gesagt hat, steht danach im selben Balken wie vorher, nur mit Wort statt Zahl darunter.</Mixup>
      <Frage>Warum fragt Schritt 5 nach dem Wort unter dem letzten Balken?</Frage>
      <p>Weil eine Grafik nur so ehrlich ist wie ihre Beschriftung. Bevor du eine Verteilung deutest, prüfst du, ob jeder Balken zu einer Antwort auf die Frage gehört.</p>
    </Card>

    <Card id="k1-na" title="Wer zählt mit? Fehlende Werte und n" badge={<Bezug href="#a1-2">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Im Balken ganz rechts aus Schritt 2 stecken <Begriff id="fehlende-werte">fehlende Werte</Begriff>, Personen ohne gültige Antwort: Sie haben keine Angabe gemacht, oder ihre Antwort ist ein Datenfehler.</p>
      <p>Wie aus den Antworten Balken werden und wo die fehlenden Werte dabei landen, zeigt das Bild Schritt für Schritt, am Beispiel von zwölf Befragten.</p>
      <TurmZumStapel />
      <p>Beim Übersetzen in Wörter hängen die Wertelabels wie Aufkleber an den Codes. Ein fehlender Wert hat danach kein Wort mehr.</p>
      <AufgabenBild k="toLabel" />
      <Frage>Warum tauchen sie auf einmal als Balken auf?</Frage>
      <p>Stehen Zahlen auf der Achse, lässt ggplot fehlende Werte weg und warnt nur mit „Removed n rows“. Stehen Wörter auf der Achse, sind fehlende Werte für ggplot eine eigene Kategorie und bekommen einen Balken. Das ist ehrlich, aber für die Frage „Wie beurteilen die Befragten ihre Gesundheit?“ zählt nur, wer geantwortet hat.</p>
      <NachFrage fragen={N_HS01} ersatz="Das Bild mit den Fallzahlen aus dem ALLBUS erscheint, sobald in Aufgabe 1 die Frage nach n richtig ist."><AufgabenBild k="dropNa" /></NachFrage>
      <p><code>drop_na(hs01)</code> lässt alle ohne gültige Antwort ausdrücklich weg, <b>bevor</b> gezeichnet wird. Ausdrücklich heißt: Du entscheidest es und kannst es in der Bildunterschrift sagen. Die Zahl, die übrig bleibt, ist dein <b>n</b>, die <Begriff id="fallzahl">Fallzahl</Begriff>.</p>
      <Code k="a1n" />
      <p>In der Vorlage ist eine Stelle markiert. Der Titel (<code>title =</code>) steht schon da und sagt in wenigen Wörtern, was die Grafik zeigt. Nach <code>n =</code> gehört die Zahl der gültigen Antworten, also alle, die nach <code>drop_na()</code> übrig sind.</p>
      <Frage>Und warum gehört n in die Bildunterschrift?</Frage>
      <p>Weil ein Balkendiagramm allein nicht verrät, wie viele Menschen dahinterstehen. 30 % von 50 Personen sind etwas anderes als 30 % von 5.000. <code>labs(caption = …)</code> schreibt Quelle, n und „<Begriff id="gewichte">ungewichtet</Begriff>“ unter die Grafik. Ungewichtet heißt: Jede Person zählt gleich viel. Gewichte kommen in Sitzung 6.</p>
      <InShort>Fehlende Werte heißen in R <code>NA</code>. <code>drop_na()</code> lässt sie ausdrücklich weg; was übrig bleibt, ist <b>n</b>, die Zahl der gültigen Antworten.</InShort>
      <MoreDetail summary="Wo finde ich n?">
        <p><code>allbus %&gt;% frequency(hs01)</code> zeigt unten „Total valid“: Das ist dein n. „Total missing“ zählt genau die Personen, die im Balken ganz rechts standen. Beides zusammen ergibt alle 5.246 Befragten.</p>
      </MoreDetail>
    </Card>

    <Card id="k1-kette" title="Werkzeug: Pipe und Plus, %>% bis ggplot(), danach +" badge={<Bezug href="#a1-2">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Damit die Grafik nur gültige Antworten zeigt und eine Bildunterschrift trägt, ist dein fertiger Code aus Schritt 3 länger geworden. Er hat zwei Teile: Oben arbeitest du mit <b>Daten</b>, unten an einem <b>Bild</b>.</p>
      <NachFrage fragen={N_HS01} ersatz="Das Bild mit der fertigen Grafik erscheint, sobald in Aufgabe 1 die Frage nach n richtig ist; ihre Bildunterschrift nennt n."><AufgabenBild k="kette" /></NachFrage>
      <Frage>Woran erkennst du, wo der eine Teil aufhört?</Frage>
      <p>An <code>ggplot()</code>. Bis dahin reicht die <Begriff id="pipe">Pipe</Begriff> <code>%&gt;%</code> den Datensatz weiter („und dann“): <code>to_label()</code> übersetzt, <code>drop_na()</code> sortiert aus. Ab <code>ggplot()</code> entsteht ein Bild, und <code>+</code> legt Schichten auf, die <Begriff id="layer">Layer</Begriff>: Balken, dann Beschriftung. Wie das Bild Schicht für Schicht entsteht und aus welchen Bausteinen es besteht, baust du in Schritt 4 selbst; nachlesen kannst du es in <a href="#r2">„Die Grammatik einer Grafik“</a>.</p>
      <Mixup><code>%&gt;%</code> statt <code>+</code> nach <code>ggplot()</code>. R meldet dann „`mapping` must be created by `aes()`“. Ab <code>ggplot()</code> verbindet das Plus.</Mixup>
    </Card>

    <Card id="k1-ergebnis" title="Ergebnis festhalten: was die Fragen wissen wollen" badge={<Bezug href="#a1-5">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 5 hältst du drei Dinge fest. Jedes hat einen Ort, an dem du es ablesen kannst.</p>
      <ul className="v-liste">
        <li><b>Der Balken ganz rechts:</b> In der ersten Grafik aus Schritt 2, mit Wörtern auf der Achse, liest du die Beschriftung unter dem letzten Balken ab. Wie viele Personen darin stecken, zeigt <code>allbus %&gt;% frequency(hs01)</code> in der Zeile „Total missing“.</li>
        <li><b>n für die Bildunterschrift:</b> dieselbe Tabelle, Zeile „Total valid“: alle, die nach <code>drop_na()</code> übrig bleiben.</li>
        <li><b>Die häufigste Antwort:</b> der höchste Balken, der <b>Modus</b>. Lies das Wort darunter. Ohne <code>to_label()</code> stünde dort nur ein Code, und der Code 1 heißt hier „sehr gut“ (<a href="#k1-woerter">Zahlen oder Wörter</a>).</li>
      </ul>
      <p>Holst du die Ergebnisse ins Journal, steht dort deine Festlegung aus Schritt 1 daneben. Lag sie daneben, ist das kein Fehler, sondern genau der Moment, für den man vorher festlegt.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 1 (bisher Aufgabe 2) ---------- */
export function Verstehen2() {
  return <Abschnitt id="g2" n={3} name="Übung 1" marke="Ü1" href="#a2" titel="Welche Frage steckt hinter welcher Form?" frage="Welche Frage steckt hinter welcher Form?"
    ziel="einen Blick dafür, woran man eine Verteilung erkennt: an der Zahl der Ausprägungen, am Modus und an Häufungen."
    weg={[
      ['Schritt 1', '#a2-1', 'vier Formen den Fragen zuordnen', 'k2-formen'],
      ['Hintergrund', '#a2-1', 'was die Form mit Mittelwert und Median macht', 'k2-labor'],
      ['Schritt 2', '#a2-2', 'Stimmt deine Zuordnung? An den Daten prüfen', 'k2-pruefen'],
    ]}>

    <Card id="k2-formen" title="Woran man eine Verteilung erkennt" badge={<Bezug href="#a2-1">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Im Rätselkasten fehlen die Beschriftungen. Was bleibt, ist die Form. <Begriff id="verteilung">Verteilungen</Begriff> haben typische Formen, und jede verrät etwas über die Frage dahinter. Fünf Fragen, vier Bilder: Eine Frage bleibt übrig. Damit du einen Blick für Formen bekommst, hier vier andere echte Beispiele aus dem ALLBUS 2023, mit Beschriftung. Das Dreieck zeigt den <Begriff id="mittelwert">Mittelwert</Begriff>, der gestrichelte Strich den <Begriff id="median">Median</Begriff>.</p>
      <Shapes />
      <Frage>Welche drei Dinge schaust du dir bei einer unbeschrifteten Verteilung an?</Frage>
      <ul className="v-liste">
        <li><b><Begriff id="auspraegung">Ausprägungen</Begriff>:</b> Wie viele Balken gibt es? Fünf, sieben, zehn oder sehr viele? Das verrät die Antwortskala der Frage.</li>
        <li><b><Begriff id="modus">Modus</Begriff>:</b> Wo ist der höchste Balken, der Gipfel der Verteilung? Gibt es mehrere Gipfel, ist die Verteilung <Begriff id="mehrgipflig">mehrgipflig</Begriff>; oft sind die Befragten dann gespalten.</li>
        <li><b>Häufungen:</b> Ragen einzelne Werte heraus? Bei offenen Zahlenangaben runden Menschen, dann stehen runde Werte wie 60 Minuten besonders hoch.</li>
      </ul>
      <InShort>Die <Begriff id="schiefe">Schiefe</Begriff> sagt, ob eine Verteilung zu einer Seite flach ausläuft. Eine Verteilung heißt nach der Seite, auf der sie <b>ausläuft</b>, nicht nach ihrem Modus.</InShort>
      <Frage>Und die Frage, die übrig bleibt?</Frage>
      <p>Zu ihr gibt es im Rätselkasten kein Bild. Wer will, zeichnet ihre Verteilung unter „Weiter, wenn du magst“ selbst und schaut, ob sie zu den eigenen Erwartungen passt.</p>
      <Mixup>„Linksschief“ heißt nicht „die meisten sind links“. Bei der Lebenszufriedenheit stehen die meisten rechts; die Verteilung läuft nur links flach aus.</Mixup>
    </Card>

    <Card id="k2-labor" title="Formen-Labor: Was die Form mit Mittelwert und Median macht" badge={<Badge>Hintergrund, gebraucht in Aufgabe 2 und Übung 2</Badge>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Verändere die Form und beobachte, wohin Mittelwert (Dreieck) und Median (Strich) wandern. 40 Fälle mit Werten von 0 bis 10, im Bild als Steine.</p>
      <ShapeLab />
      <Frage>Warum wandert das Dreieck weiter als der Strich?</Frage>
      <p>Der Mittelwert ist der Schwerpunkt: Jeder Fall zieht mit seinem Wert an ihm, auch die weit draußen. Der Median ist nur die Mitte der Reihe; ihm ist egal, wie weit die äußeren Werte weg sind. Darum zieht ein langer Ausläufer den Mittelwert in seine Richtung, den Median kaum.</p>
      <MoreDetail summary="Schiefe als Zahl, und was die Form inhaltlich bedeutet">
        <p><code>describe()</code> aus mariposa gibt die Schiefe als Zahl aus (<em>Skewness</em>). Negativ heißt linksschief (Lebenszufriedenheit: −1,07), positiv rechtsschief, nahe 0 ungefähr symmetrisch. Als grobe Faustregel gilt ein Betrag unter 0,5 als ungefähr symmetrisch.</p>
        <p><b>Aber Vorsicht:</b> Die Schiefe als Zahl sieht keine Gipfel. Die Leihmutterschaft hat eine Schiefe von +0,28 und wäre nach der Faustregel symmetrisch, obwohl sie deutlich mehrgipflig ist. Darum gilt: erst anschauen, dann rechnen.</p>
        <p>Die Form ist eine inhaltliche Aussage. Mehrgipflig heißt oft, dass eine Gesellschaft bei einer Frage gespalten ist. Ein Mittelwert allein würde dann Einigkeit vortäuschen, wo es keine gibt. Bei schiefen Verteilungen berichtest du den Median mit.</p>
      </MoreDetail>
    </Card>

    <Card id="k2-pruefen" title="Stimmt deine Zuordnung? An den Daten prüfen" badge={<Bezug href="#a2-2">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">In Schritt 2 zeichnest du eine Verteilung selbst, um deine Zuordnung zu prüfen. Die Vorlage hat zwei markierte Stellen.</p>
      <Code k="a2" />
      <Frage>Warum musst du beide Stellen tauschen?</Frage>
      <p>Die <Begriff id="variable">Variable</Begriff> steht zweimal im Code, und jedes Mal mit einer anderen Aufgabe. In <code>drop_na(pa01)</code> sagt sie, bei welcher Frage fehlende Werte wegfallen. In <code>aes(x = pa01)</code> sagt sie, welche Variable gezählt wird. Tauschst du nur die zweite Stelle, zeichnet R die richtige Frage, lässt aber bei der falschen Frage Personen weg. Tauschst du nur die erste, zeigt die Grafik weiter <code>pa01</code>.</p>
      <Frage>Woran siehst du, dass es geklappt hat?</Frage>
      <p>Unter der x-Achse steht die Beschriftung der Frage, die R aus dem Datensatz nimmt (bei älteren ggplot2-Versionen der Variablenname). Stimmen Beschriftung und deine Zuordnung überein, und passt die Form, ist die Zuordnung bestätigt.</p>
      <Mixup>Dieselbe Form heißt nicht dieselbe Frage. Zwei Fragen mit fünf Ausprägungen und dem Modus in der Mitte sehen sich ähnlich. Erst die Beschriftung sagt, welche es ist.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 2 (bisher Aufgabe 3) ---------- */
export function Verstehen3() {
  return <Abschnitt id="g3" n={4} name="Übung 2" marke="Ü2" href="#a3" titel="Wie lange dauert der Fragebogen?" frage="Wie lange brauchen die Befragten für den Fragebogen?"
    ziel="die Bearbeitungsdauer als Histogramm gezeigt, mit begründetem Ausschnitt und passender Klassenbreite, und kannst sagen, was beides am Bild verändert."
    weg={[
      ['Schritt 1', '#a3-p', 'Erst festlegen: Wie lange braucht die Hälfte höchstens?', 'k3-kennzahlen'],
      ['Schritt 2', '#a3-z', 'Zum Anfassen: vom Alter je Jahr über Klassen und Klassenbreite zum Histogramm', 'k3-histogramm'],
      ['Schritt 3', '#a3-1', 'Mitte und Spannweite der Dauer', 'k3-kennzahlen'],
      ['Schritt 4', '#a3-2', 'Viele Werte: Klassen im Histogramm', 'k3-histogramm'],
      ['Schritt 4', '#a3-2', 'warum das erste Bild fast leer aussieht', 'k3-erstes'],
      ['Schritt 5', '#a3-3', 'Einen Ausschnitt wählen: Wer bleibt?', 'k3-kisten'],
      ['Schritt 6', '#a3-4', 'Wie breit sollen die Klassen sein?', 'k3-breite'],
      ['Schritt 7', '#a3-5', 'Ergebnis festhalten: Median, Histogramm mit einer Säule, wie viele bleiben, Spitzen', 'k3-breite'],
    ]}>

    <Card id="k3-kennzahlen" title="Erst die Kennzahlen: was describe() verrät" badge={<Bezug href="#a3-1">zu Schritt 1 und 3</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead"><code>xt10</code> ist die Bearbeitungsdauer in Minuten. <code>describe()</code> aus Sitzung 3 gibt dir dazu <Begriff id="mittelwert">Mittelwert</Begriff>, Median und Spannweite.</p>
      <Code k="a3d" />
      <p>Deine Festlegung in Schritt 1 fragt: Wie viele Minuten braucht die Hälfte der Befragten höchstens? Das ist der <Begriff id="median">Median</Begriff>: Die eine Hälfte braucht so lange oder kürzer, die andere länger. In der Ausgabe steht er in der Spalte Median.</p>
      <Frage>Warum lohnt der Blick auf die Kennzahlen, bevor du zeichnest?</Frage>
      <p>Weil sie dir sagen, was dich im Bild erwartet. Die <Begriff id="spannweite">Spannweite</Begriff> (Range: größter minus kleinster Wert) ist riesig: Einzelne Fragebögen lagen wochenlang herum, der längste über 61.000 Minuten. Solche <Begriff id="ausreisser">Ausreißer</Begriff> ziehen den Mittelwert nach oben, den Median kaum. Liegen beide weit auseinander, ist die Verteilung meist <Begriff id="schiefe">rechtsschief</Begriff>: Sie läuft nach rechts lang aus.</p>
      <Mixup>R schreibt Kommazahlen mit Punkt. 42.000 heißt in der Ausgabe 42 Minuten, nicht zweiundvierzigtausend.</Mixup>
    </Card>

    <Card id="k3-histogramm" title="Viele Werte: Klassen im Histogramm" badge={<><Bezug href="#a3-z">zu Schritt 2</Bezug><Bezug href="#a3-2">zu Schritt 4</Bezug></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Bei der Dauer gibt es Hunderte verschiedene Werte. Sie ist <Begriff id="diskret-stetig">stetig</Begriff>: Zwischen zwei Minuten wäre jeder Wert möglich. Ein Balken pro Minute wäre unübersichtlich. Darum zeichnet man ein <Begriff id="histogramm">Histogramm</Begriff>. Es fasst die Werte in <Begriff id="klasse">Klassen</Begriff> zusammen, also in gleich breite Wertebereiche, zum Beispiel alle von 20 bis 24 (im Bild: eine Kiste). Am Alter siehst du, was die Klassenbreite mit dem Bild macht.</p>
      <Histogram />
      <Leseart>Am dichtesten besetzt sind die Jahre von 50 bis 64. Unter 30 und über 80 sind es deutlich weniger. Die Form ist breit und läuft auf keiner Seite lang aus: grob symmetrisch.</Leseart>
      <InShort>Ein <b>Histogramm</b> zeigt eine stetige Variable mit vielen Werten. Jede Säule steht für eine <b>Klasse</b> und zählt, wie viele Werte hineinfallen. Für <b>diskrete</b> Variablen mit wenigen Ausprägungen, etwa die Gesundheit, nimmst du ein Balkendiagramm.</InShort>
      <p>Im Schritt „Zum Anfassen“ (Schritt 2) baust du dieses Histogramm selbst auf: Du skizzierst zuerst, wie sich das Alter wohl verteilt, dann suchst du die höchsten Säulen je Jahr, die vollste Klasse von zehn Jahren und am Regler die Klassenbreite, bei der eine Säule am meisten zählt. Zum Schluss steht es da wie im Lehrbuch: Säulen ohne Lücken, mit Achsen für Alter und Anzahl.</p>
      <Mixup>Wenn du die Klassen breiter machst, werden die Säulen höher, weil mehr Werte hineinfallen. Die Menschen sind dieselben, nur anders sortiert.</Mixup>
    </Card>

    <Card id="k3-erstes" title="Warum das erste Histogramm fast nichts zeigt" badge={<Bezug href="#a3-2">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 4 zeichnest du das Histogramm ohne weitere Angaben. Heraus kommt eine einzige hohe Säule ganz links und sonst fast nichts.</p>
      <Code k="a3o" />
      <Frage>Was ist da passiert?</Frage>
      <p>Ein Histogramm reicht vom kleinsten bis zum größten Wert. Ohne Angabe teilt R diese Strecke in 30 Klassen. Reicht die Strecke bis über 61.000 Minuten, ist jede Klasse rund 2.000 Minuten breit, und fast alle Fälle landen in der ersten. Die wenigen Ausreißer weit draußen bestimmen also das ganze Bild.</p>
      <Frage>Und die zwei Meldungen von R?</Frage>
      <p>„<code>stat_bin()</code> using <code>bins = 30</code>. Pick better value with <code>binwidth</code>.“ sagt: R hat selbst 30 Klassen gewählt und schlägt vor, die Breite festzulegen. „Removed 220 rows“ sagt, dass 220 Fälle keine Dauer haben (alle auf Papier) und in keinem Bild auftauchen können. Beides sind Hinweise, keine Fehler.</p>
    </Card>

    <Card id="k3-kisten" title="Einen Ausschnitt wählen: Wer bleibt?" badge={<Bezug href="#a3-3">zu Schritt 5</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Damit man etwas sieht, wählt Schritt 5 einen Ausschnitt: <code>filter(xt10 &lt;= 180)</code> behält nur Fälle bis drei Stunden.</p>
      <NachFrage fragen={N_FILTER} ersatz="Das Bild mit den Fallzahlen aus dem ALLBUS erscheint, sobald in Übung 2 die Frage, wie viele Fälle bleiben, richtig ist."><AufgabenBild k="filter180" /></NachFrage>
      <Code k="a3n" />
      <Frage>Wie viele bleiben, und wer fällt weg?</Frage>
      <p>Wie viele <Begriff id="fall">Fälle</Begriff> bleiben, steht in der Spalte <b>N</b>. Weggefallen sind zwei Gruppen: die Fälle über 180 Minuten und die 220 ohne Dauer, denn bei ihnen kann R nicht prüfen, ob sie unter 180 liegen.</p>
      <Frage>Darf man das?</Frage>
      <p>Ja, wenn man es sagt. Der Ausschnitt ist eine Entscheidung, und sie gehört in die Bildunterschrift: „nur Fälle bis 180 Minuten, n = …“. Ab jetzt rechnest du mit weniger Fällen; Median und Mittelwert sind andere als in Schritt 3.</p>
    </Card>

    <Card id="k3-breite" title="Wie breit sollen die Klassen sein?" badge={<Bezug href="#a3-4">zu Schritt 6 und 7</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Schritt 6 lässt dich verschiedene Klassenbreiten ausprobieren: 5, 30 und 1.</p>
      <AufgabenBild k="binwidth" />
      <Code k="a3m" />
      <Frage>Welche Klassenbreite ist die richtige?</Frage>
      <p>Es gibt keine einzig richtige. Sind die Klassen zu schmal, wird das Bild zappelig, und Zufall sieht aus wie ein Muster. Sind sie zu breit, verschwindet die Form. Man probiert mehrere Breiten und nimmt die, bei der die Form ruhig, aber noch erkennbar ist. <code>binwidth = 5</code> heißt: je 5 Minuten eine Klasse; <code>boundary = 0</code> lässt die Klassen bei 0, 5, 10 beginnen.</p>
      <Mixup><code>binwidth = 30</code> heißt Klassen von 30 Minuten Breite, nicht 30 Klassen wie in der Meldung aus Schritt 4.</Mixup>
      <Frage>Was zeigt sich bei ganz schmalen Klassen?</Frage>
      <p>Bei <code>binwidth = 1</code> hat jede Minute ihre eigene Säule. Dann fällt auf, ob Menschen runden: Wer die Dauer schätzt, schreibt eher eine runde Zahl als eine krumme. Solche Spitzen sind keine Eigenschaft des Fragebogens, sondern der Art, wie gemessen wurde. Genau darum geht es weiter in Übung 3.</p>
      <Frage>Und wo steht was für Schritt 7?</Frage>
      <p>Den Median erklärt <a href="#k3-kennzahlen">Erst die Kennzahlen</a>, die eine hohe Säule <a href="#k3-erstes">Warum das erste Histogramm fast nichts zeigt</a>, wie viele Fälle bleiben <a href="#k3-kisten">Einen Ausschnitt wählen</a>, die Spitzen diese Karte.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 2 „Box und Band“ (Task a4, bisher Aufgabe 4) ---------- */
const B = BAND_BEISPIEL;
export function Verstehen4() {
  return <Abschnitt id="g4" n={2} href="#a4" titel="Papier, online oder Interview?" frage="Wie lange dauert das Ausfüllen bei den drei Erhebungswegen, und wie stark streut die Dauer?"
    ziel="Median, Quartile und Box, den Mittelwert und das Band einer Standardabweichung selbst eingezeichnet. Du kannst je Erhebungsweg sagen, wo die Dauer in der Mitte liegt, wie stark sie streut und welche Zahl die Streuung hier ehrlicher beschreibt."
    weg={[
      ['Schritt 1', '#a4-p', 'Erst festlegen: Bei welchem Erhebungsweg dauert es am längsten?', 'k4-wege'],
      ['Schritt 2', '#a4-z', 'Zum Anfassen, Teil 1 und 2: Median, Quartile und Box am Alter', 'k4-lineal'],
      ['Schritt 2', '#a4-z', 'Zum Anfassen, Teil 3 und 4: Mittelwert, Abweichung und das Band', 'k4-band'],
      ['Schritt 2', '#a4-z', 'Zum Anfassen, Teil 5: Box oder Band an einer schiefen Verteilung', 'k4-schief'],
      ['Schritt 3', '#a4-s', 'Mitte und Streuung je Erhebungsweg: die Spalte SD und zwei Bilder der Form', 'k4-sd'],
      ['Schritt 4', '#a4-q', 'Ergebnis festhalten: Median, SD und was zur Streuung passt', 'k4-ergebnis'],
    ]}>

    <Card id="k4-wege" title="Drei Erhebungswege, ein Fragebogen" badge={<Bezug href="#a4-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Der ALLBUS 2023 nutzte drei <Begriff id="erhebungsweg">Erhebungswege</Begriff>, gespeichert in <code>mode</code>: <b>CAPI</b> (2) Interview mit Laptop, <b>CAWI</b> (3) online, <b>MAIL</b> (4) Papier per Post. Wie lange jemand gebraucht hat, steht in Minuten in <code>xt10</code>.</p>
      <Frage>Warum sollte das Ausfüllen bei verschiedenen Erhebungswegen verschieden lange dauern?</Frage>
      <p>Im Interview führt jemand durch den Fragebogen. Online und auf Papier füllt man allein aus, kann unterbrechen und später weitermachen. Manche Fragebögen blieben so tage- oder wochenlang offen.</p>
      <Frage>Was steckt außerdem in den Daten?</Frage>
      <ul className="v-liste">
        <li>Auf Papier ist die Dauer oft eine runde Zahl. Sie wurde also vermutlich geschätzt, nicht gemessen.</li>
        <li>Bei 220 Papierbögen fehlt die Dauer ganz. Sie fehlen in jeder Kennzahl.</li>
        <li>Die Bilder in Schritt 3 zeigen nur die Fälle bis 180 Minuten. Wie man die Dauer mit allen Fällen als Grafik zeigt, obwohl einzelne sehr weit draußen liegen, übst du in Übung 3.</li>
      </ul>
      <InShort>Wie gemessen wurde, gehört zur Antwort. Ein Vergleich der Erhebungswege vergleicht auch verschiedene Arten zu messen.</InShort>
    </Card>

    <Card id="k4-lineal" title="Mitte und Streuung: vom Lineal zum Boxplot" badge={<Bezug href="#a4-z">zu Schritt 2, Teil 1 und 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Elf Befragte nennen ihre Wochenarbeitsstunden. Jede Person steht auf dem Lineal an ihrer Stundenzahl. Geh die Schritte durch; die letzten zwei zeigen, was <Begriff id="ausreisser">Ausreißer</Begriff> und Weglassen mit der Mitte machen.</p>
      <LinealZumBoxplot />
      <Frage>Wie hängen Median, Quartile und Box zusammen?</Frage>
      <p>Der <Begriff id="median">Median</Begriff> teilt die geordneten Werte in zwei gleich große Hälften. Die <Begriff id="quartil">Quartile</Begriff> teilen jede Hälfte noch einmal: Unter dem unteren Quartil (Q1) liegt ein Viertel, über dem oberen (Q3) ein Viertel. Die Box reicht von Q1 bis Q3; darin steht die mittlere Hälfte. Ihre Länge, der <Begriff id="interquartilsabstand">Interquartilsabstand</Begriff>, ist ein Maß für die <Begriff id="streuung">Streuung</Begriff>, kurz gesagt dafür, wie weit die Antworten auseinanderliegen.</p>
      <h6 className="zwischen">So sieht ein echter Boxplot aus</h6>
      <p className="unter-zwischen">Das Alter der Befragten im Westen und im Osten, gezeichnet aus allen 5.223 Altersangaben.</p>
      <AgeBoxplot />
      <Leseart>Der Median liegt im Osten 3 Jahre höher (56 statt 53), auch beide Ränder der Box liegen höher. Die Boxen sind fast gleich lang: Das Alter streut im Westen und im Osten ähnlich stark.</Leseart>
      <InShort>Der <Begriff id="boxplot">Boxplot</Begriff> zeigt die mittlere Hälfte als Box, vom unteren bis zum oberen Quartil, und den Median als Linie darin. Die Whisker (im Bild: Antennen) reichen höchstens anderthalb Boxlängen weit; wer weiter draußen liegt, wird ein Punkt.</InShort>
      <MoreDetail summary="Spannweite und Rechenweise">
        <p>Die <Begriff id="spannweite">Spannweite</Begriff> ist größter minus kleinster Wert (45 − 22 = 23 Stunden); sie hängt an den zwei äußersten Personen. Der Interquartilsabstand (43 − 34 = 9 Stunden) reagiert kaum auf Ausreißer.</p>
        <p>mariposa und ggplot berechnen Quartile bei manchen Daten leicht unterschiedlich. Bei diesen elf Personen kommt in beiden 34 und 43 heraus; beim Alter im Schritt „Zum Anfassen“ gelten die Quartile, die auch <code>geom_boxplot()</code> zeichnet.</p>
      </MoreDetail>
      <p>Im Schritt „Zum Anfassen“ (Schritt 2) setzt du am Alter aller Befragten erst den Median, dann die beiden Quartile; daraus entsteht unter den Säulen die Box.</p>
      <Mixup>Die Linie in der Box ist der Median, nicht der Mittelwert. Und ein breiterer Abschnitt heißt nicht „mehr Leute“: In jedem Viertel stehen gleich viele Personen, sie liegen nur weiter auseinander.</Mixup>
    </Card>

    <Card id="k4-band" title="Abweichung und Standardabweichung: das Band" badge={<Bezug href="#a4-z">zu Schritt 2, Teil 3 und 4</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Den <Begriff id="mittelwert">Mittelwert</Begriff> kennst du aus Sitzung 3: der Schwerpunkt, an dem die Werte im Gleichgewicht sind. Er sagt, wo die Mitte liegt, aber nicht, wie weit die Befragten von ihr entfernt sind. Dafür gibt es das Band.</p>
      <AbweichungZumBand />
      <Frage>Was war die Abweichung?</Frage>
      <p>Die <Begriff id="abweichung">Abweichung</Begriff> kennst du von der Wippe aus Sitzung 3: der Abstand einer Person zum Mittelwert, hier zum roten Strich. Links vom Mittelwert ist sie negativ, rechts positiv, und zusammen ergeben alle Abweichungen genau 0.</p>
      <Frage>Und die Standardabweichung?</Frage>
      <p>Die <Begriff id="standardabweichung">Standardabweichung</Begriff> fasst alle Abweichungen in einer Zahl, kurz gesagt: der typische Abstand vom Mittelwert. Im Bild ist sie die halbe Breite des Bands. Bei den elf Personen sind es {de(B.sd, 1)} Stunden, beim Alter aller Befragten {de(AGE_KENNWERTE.sd, 1)} Jahre.</p>
      <Frage>Warum heißt es „etwa zwei von drei“?</Frage>
      <p>Das ist eine Faustregel. Bei vielen Verteilungen, die einen Gipfel haben und nicht stark schief sind, liegen etwa zwei von drei Befragten im Band Mittelwert ± eine Standardabweichung. Genauer: Sie gilt für Verteilungen mit einem Gipfel, die nach beiden Seiten ähnlich auslaufen. Beim Alter sind es {Math.round(AGE_KENNWERTE.imBand)} von 100, bei den elf Personen {B.imBand} von {B.n}. Darum fragt Teil 4 danach: Wer das Band so breit zieht, landet nah an der Standardabweichung, ohne zu rechnen. Beim flachen Alter landet man etwas zu breit: Ein Band mit genau zwei von drei reicht dort etwa {AGE_KENNWERTE.zweiDrittel} Jahre weit. Bei schiefen Verteilungen versagt die Faustregel (Teil 5).</p>
      <InShort>Die <b>Abweichung</b> ist der Abstand einer Person vom Mittelwert. Die <b>Standardabweichung</b> ist der typische Abstand: Das Band Mittelwert ± eine Standardabweichung fasst bei Verteilungen mit einem Gipfel, die nicht stark schief sind, etwa zwei von drei Befragten; das ist eine Faustregel. In R heißt sie <b>SD</b>.</InShort>
      <MoreDetail summary="Wie man die Standardabweichung rechnet, und was die Varianz ist">
        <p>Würde man die Abweichungen einfach mitteln, käme immer 0 heraus: Links und rechts heben sie sich auf. Darum quadriert man jede Abweichung erst; so wird sie positiv, und weite Abstände zählen stärker. Bei den elf Personen ergeben die quadrierten Abweichungen zusammen {de(B.quadratSumme, 1)}. Geteilt durch n − 1 = {B.n - 1} ergibt das {de(B.varianz, 1)}: die <Begriff id="varianz">Varianz</Begriff>. Kurz gesagt: die mittlere quadrierte Abweichung, gemessen in „Stunden zum Quadrat“.</p>
        <p>Weil sich Stunden zum Quadrat schlecht deuten lassen, zieht man die Wurzel: √{de(B.varianz, 1)} = {de(B.sd, 1)} Stunden. Das ist die Standardabweichung, wieder in Stunden. Die Varianz begegnet dir in Sitzung 9 wieder, bei der Regression.</p>
        <p>Warum n − 1 statt n? Die Abweichungen werden vom Mittelwert derselben Daten aus gemessen; dadurch fallen sie im Schnitt etwas zu klein aus. Das Teilen durch n − 1 gleicht das aus. Bei Tausenden Befragten macht es kaum einen Unterschied.</p>
      </MoreDetail>
      <Mixup>Die Standardabweichung ist nicht die Breite des ganzen Bands: Das Band reicht eine Standardabweichung nach links und eine nach rechts. Und sie ist nicht der größte Abstand; einzelne Personen liegen viel weiter draußen.</Mixup>
    </Card>

    <Card id="k4-schief" title="Box oder Band? Wenn wenige sehr hohe Werte dazukommen" badge={<Bezug href="#a4-z">zu Schritt 2, Teil 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Box und Band beschreiben beide die Streuung, aber sie hängen an verschiedenen Dingen. Teil 5 zeigt das an der Dauer der Arbeitslosigkeit: Die meisten waren einige Wochen oder Monate arbeitslos, wenige mehrere Jahre. Die Verteilung ist <Begriff id="schiefe">rechtsschief</Begriff>: Sie läuft nach rechts lang aus.</p>
      <Frage>Woran hängt die Box, woran das Band?</Frage>
      <p>Die Box hängt an der Reihenfolge: an den Stellen, an denen ein Viertel, die Hälfte und drei Viertel der Befragten stehen. Fallen ganz rechts ein paar weg, rutschen diese Stellen kaum. Das Band hängt am Mittelwert und an jeder einzelnen Abweichung; wer weit draußen liegt, zieht stark daran. Ohne die {DW19_BOX.alle.n - DW19_BOX.ohne.n} längsten schrumpft das Band von ± {de(DW19_BOX.alle.sd, 1)} auf ± {de(DW19_BOX.ohne.sd, 1)} Wochen, die Box bleibt bei {DW19_BOX.ohne.q1} bis {DW19_BOX.ohne.q3}.</p>
      <Frage>Und warum reicht das Band links unter 0?</Frage>
      <p>Weil es symmetrisch um den Mittelwert liegt, die Verteilung aber nicht. Niemand war weniger als 0 Wochen arbeitslos. Das Band beschreibt solche Verteilungen schlecht; die Faustregel „zwei von drei“ gilt hier nicht: Im Band liegen {Math.floor(DW19_BOX.alle.imBand)} von 100.</p>
      <InShort>Die Box hängt an der Reihenfolge, das Band an jedem Wert. Bei schiefen Verteilungen mit wenigen sehr hohen Werten beschreiben Median und Box die Mitte und die Streuung ehrlicher; bei ungefähr symmetrischen Verteilungen sagen Box und Band Ähnliches.</InShort>
      <Mixup>„Die Standardabweichung ist groß, also streuen fast alle stark“: Eine große SD kann auch von wenigen Fällen weit draußen kommen. Schau dann auf die Box.</Mixup>
    </Card>

    <Card id="k4-sd" title="Mitte und Streuung je Erhebungsweg: describe() mit group_by()" badge={<Bezug href="#a4-s">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Schritt 3 rechnet für jeden Erhebungsweg vier Kennzahlen aus, zwei für die Mitte, zwei für die Streuung, und zeigt die Form der Dauer in zwei Bildern.</p>
      <Code k="a4s" />
      <Frage>Was bedeuten die Teile des Codes?</Frage>
      <ul className="v-liste">
        <li><code>group_by(mode)</code> merkt sich, wer zu welchem Erhebungsweg gehört. <code>describe()</code> rechnet danach für jede Gruppe eine eigene kleine Tabelle; über jeder steht „Group: mode = …“.</li>
        <li><code>show =</code> wählt die Kennzahlen: <b>Mean</b> (Mittelwert), <b>Median</b>, <b>SD</b> (Standardabweichung, die halbe Breite des Bands) und <b>IQR</b> (Interquartilsabstand, die Länge der Box).</li>
        <li><b>N</b> zählt, wer mitrechnet, <b>Missing</b>, bei wem die Dauer fehlt.</li>
      </ul>
      <Frage>Wie liest du Mitte und Streuung zusammen?</Frage>
      <p>Vergleich je Gruppe die Paare: Median neben Mean, IQR neben SD. Bedenke dabei: Die SD ist eine halbe Bandbreite, der IQR eine ganze Boxlänge. Bei ungefähr symmetrischen Verteilungen mit einem Gipfel ist die SD darum etwas kleiner als der IQR (beim Alter 18 zu 29), und Mean und Median liegen nah beieinander. Liegt der Mean weit über dem Median und ist die SD sogar viel größer als der IQR, hängen wenige sehr hohe Werte daran, wie bei der Arbeitslosigkeit in Teil 5. Dann beschreiben Median und Box die typische Dauer ehrlicher.</p>
      <Frage>Und die zwei Bilder darunter?</Frage>
      <p>Beide zeigen die Form der Dauer je Erhebungsweg, nur für Fälle bis 180 Minuten. Jede Zeile nach <code>ggplot()</code> legt mit <code>+</code> eine Schicht auf:</p>
      <ul className="v-liste">
        <li>Bild 1: <code>geom_histogram(binwidth = 5, boundary = 0)</code> zählt die Fälle in <Begriff id="klasse">Klassen</Begriff> von 5 Minuten, <code>geom_vline(xintercept = 60)</code> zieht eine senkrechte Linie bei einer Stunde, <code>facet_wrap(~ mode, ncol = 1)</code> zeichnet für jeden Erhebungsweg ein eigenes Feld, untereinander mit derselben Achse.</li>
        <li>Bild 2: <code>geom_violin()</code> zeichnet die Form als Fläche, gespiegelt und geglättet, kurz gesagt ein Histogramm ohne Kanten. <code>geom_point()</code> setzt jeden Fragebogen als Punkt; <code>alpha = 0.05</code> macht die Punkte fast durchsichtig, so werden Stellen mit vielen Fragebögen dunkel. <code>coord_flip()</code> tauscht die Achsen: Die Minuten laufen von links nach rechts.</li>
      </ul>
      <p>Der <code>filter()</code> davor ändert hier nur, wer zu sehen ist; aus dem Ausschnitt rechnet keine Zeile eine Kennzahl. Was ein Filter mit Median und Box macht, zeigt Übung 3.</p>
      <Mixup>R schreibt Kommazahlen mit Punkt: 538.738 heißt 538,738 Minuten, nicht gut eine halbe Million. Und eine SD in Minuten ist keine Dauer, die jemand gebraucht hat, sondern ein typischer Abstand vom Mittelwert.</Mixup>
    </Card>

    <Card id="k4-ergebnis" title="Ergebnis festhalten: was die Fragen wissen wollen" badge={<Bezug href="#a4-q">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Alle drei Fragen in Schritt 4 beziehen sich auf die Ausgabe von Schritt 3.</p>
      <ul className="v-liste">
        <li><b>Höchster Median:</b> die Spalte Median in den drei Tabellen. Vergleich mit deiner Festlegung aus Schritt 1.</li>
        <li><b>Größte SD:</b> die Spalte SD; achte auf die Stellen vor dem Punkt.</li>
        <li><b>Box gegen Band:</b> Was hast du in Teil 5 über Box und Band herausgefunden? Was heißt das, wenn IQR und SD verschiedene Erhebungswege vorn sehen (<a href="#k4-schief">Box oder Band?</a>)?</li>
      </ul>
      <p>Holst du die Ergebnisse ins Journal, steht deine Festlegung daneben.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 3: Hineinzoomen oder abschneiden? (Task u3, bisher Aufgabe 4, Schritte 3 bis 7) ---------- */
export function VerstehenU3() {
  return <Abschnitt id="gu3" n={5} name="Übung 3" marke="Ü3" href="#u3" titel="Hineinzoomen oder abschneiden?" frage="Welcher Erhebungsweg dauert am längsten, wenn die langen Fälle aus dem Bild ragen oder herausfallen, und was gehört dann in den Bericht?"
    ziel="die Dauer je Erhebungsweg mit Boxplots verglichen, Hineinzoomen und Abschneiden unterschieden und kannst in einem Bericht begründen, bei welchem Erhebungsweg das Ausfüllen am längsten dauert und wer dabei im Bild fehlt."
    weg={[
      ['Schritt 1', '#a4-1', 'Hineinzoomen: alle Fälle, engerer Blick', 'k4-zoom'],
      ['Schritt 1', '#a4-1', 'einen Boxplot lesen (aus Aufgabe 2)', 'k4-lineal'],
      ['Schritt 2', '#a4-2', 'Abschneiden: nur Fälle bis 180 Minuten', 'k4-zoom'],
      ['Schritt 3', '#a4-3', 'Mitte und Quartile je Erhebungsweg', 'k4-zahlen'],
      ['Schritt 4', '#a4-4', 'Ergebnis festhalten: warum sich die Reihenfolge dreht', 'k4-zahlen'],
      ['Schritt 5', '#a4-5', 'Den Bericht schreiben', 'k4-bericht'],
    ]}>

    <Card id="k4-zoom" title="Hineinzoomen oder abschneiden?" badge={<Bezug href="#a4-1">zu Schritt 1 und 2</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Schritt 1 und 2 zeichnen fast dieselbe Grafik. In Schritt 2 steht <code>filter(xt10 &lt;= 180)</code> vor <code>ggplot()</code>, dafür fällt <code>coord_cartesian()</code> weg.</p>
      <Code k="a4" />
      <Code k="a4f" />
      <p><code>to_label(mode)</code> schreibt CAPI, CAWI und MAIL statt 2, 3 und 4 unter die Boxen, wie bei der Gesundheit in Aufgabe 1 (<a href="#k1-woerter">Zahlen oder Wörter</a>). Die markierte 180 in Schritt 1 legt fest, bis wohin das Bild reicht.</p>
      <AufgabenBild k="zoomFilter" />
      <Frage>Warum liegt die Medianlinie danach an einer anderen Stelle?</Frage>
      <p><code>coord_cartesian(ylim = c(0, 180))</code> wählt einen <Begriff id="achsenausschnitt">Achsenausschnitt</Begriff>, wie eine Lupe: Das Bild zeigt nur 0 bis 180 Minuten, gerechnet wird aber mit <b>allen</b> Fällen. Median und Box bleiben, wo sie sind. <code>filter(xt10 &lt;= 180)</code> wirft die Fälle über 180 Minuten hinaus, <b>bevor</b> gerechnet wird. Am oberen Ende fehlen dann Personen, und die Mitte rutscht nach unten, genau wie im letzten Schritt am Lineal (<a href="#k4-lineal">Vom Lineal zum Boxplot</a>).</p>
      <Frage>Welche Grafik ist die richtige?</Frage>
      <p>Beide rechnen richtig, aber sie beantworten verschiedene Fragen. Der Achsenausschnitt zeigt die Mitte <b>aller</b> Fälle. Der Filter zeigt die Mitte nur der Fälle bis drei Stunden, und wer herausfällt, verschiebt das Ergebnis. Welche ihr druckt und was dann in die Bildunterschrift muss, besprecht ihr in der nächsten Sitzung.</p>
    </Card>

    <Card id="k4-zahlen" title="Zahlen je Erhebungsweg: describe() mit show" badge={<Bezug href="#a4-3">zu Schritt 3 und 4</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Grafik zeigt die Lage, die Zahlen machen sie genau. Schritt 3 rechnet für einen Erhebungsweg Median und <Begriff id="quartil">Quartile</Begriff> aus, einmal mit allen Fällen und einmal nur bis 180 Minuten.</p>
      <Code k="a4z" />
      <Code k="a4zf" />
      <Frage>Was bedeuten die Teile des Codes?</Frage>
      <ul className="v-liste">
        <li><code>filter(mode == 4)</code> behält nur einen Erhebungsweg: 2 = CAPI, 3 = CAWI, 4 = MAIL. Das doppelte Gleichheitszeichen fragt „ist gleich?“.</li>
        <li><code>show =</code> wählt, welche Kennzahlen <code>describe()</code> zeigt. <b>Q25</b> ist das untere Quartil (Q1), <b>Q75</b> das obere (Q3): die Ränder der Box.</li>
        <li>Das Komma in <code>filter(mode == 4, xt10 &lt;= 180)</code> heißt „und“: Beides muss stimmen.</li>
        <li>Neben Median und Quartilen zeigt <code>describe()</code> immer <b>N</b> (wie viele Fälle zählen, die <Begriff id="fallzahl">Fallzahl</Begriff>) und <b>Missing</b> (bei wie vielen die Angabe fehlt).</li>
      </ul>
      <Frage>Warum einmal ohne und einmal mit Filter?</Frage>
      <p>Weil du so siehst, wie stark der Ausschnitt das Ergebnis verschiebt. Ändert sich der Median kaum, ist deine Aussage robust. Ändert er sich deutlich, gehört der Ausschnitt in jede Aussage über die Dauer.</p>
      <Frage>Warum kann sich die Reihenfolge der Erhebungswege drehen?</Frage>
      <p>Weil der Filter die Erhebungswege nicht gleich stark trifft. Vergleiche N je Erhebungsweg ohne und mit Filter: Wo viele lange Fälle herausfallen, rutscht der Median weit nach unten, wo kaum einer herausfällt, bleibt er fast stehen. Das ist dasselbe wie im letzten Schritt am Lineal, nur mit Tausenden Fällen.</p>
    </Card>

    <Card id="k4-bericht" title="Den Bericht schreiben: was eine ehrliche Aussage braucht" badge={<Bezug href="#a4-5">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Am Ende von Übung 3 schreibst du zwei bis drei Sätze, wie sie unter einer gedruckten Grafik oder in einem Bericht stehen könnten. Sie sollen auch ohne die Grafik verständlich sein.</p>
      <Frage>Was gehört hinein?</Frage>
      <ul className="v-liste">
        <li><b>Welche Grafik:</b> ob sie die Mitte aller Fälle zeigt (Hineinzoomen) oder nur eines Ausschnitts (Abschneiden), und warum du sie gewählt hast (<a href="#k4-zoom">Hineinzoomen oder abschneiden?</a>).</li>
        <li><b>Das Ergebnis:</b> welcher Erhebungsweg am längsten dauert, mit seinem <Begriff id="median">Median</Begriff>, und für welche Fälle das gilt.</li>
        <li><b>Wer zählt und wer fehlt:</b> die Fallzahl n, die Fälle ohne Dauer und, falls du filterst, wer herausfällt.</li>
        <li><b>Gewichtung:</b> dass ungewichtet gerechnet wurde.</li>
        <li><b>Grenzen:</b> wie genau die Dauer bei jedem Erhebungsweg gemessen wurde (<a href="#k4-wege">Drei Erhebungswege, ein Fragebogen</a>).</li>
      </ul>
      <Frage>Warum so viel Drumherum?</Frage>
      <p>Weil dieselben Daten je nach Ausschnitt eine andere Reihenfolge ergeben können. Wer nur das Ergebnis nennt, verschweigt die Entscheidung, die es hervorgebracht hat. Eine ehrliche Aussage nennt Ausschnitt, n und wer fehlt, damit andere sie prüfen können.</p>
      <InShort>Ein Bericht nennt das Ergebnis <b>und</b> wie es entstanden ist: Ausschnitt, n, wer fehlt, ungewichtet, Grenzen der Messung.</InShort>
      <Mixup>Eine Zahl, die nur für einen Ausschnitt gilt, ohne den Ausschnitt zu nennen. Wer den Bericht liest, hält sie für das Ergebnis aller Fälle.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 4: Zwei von drei, 95 von 100 (Task u4, neu) ---------- */
export function VerstehenU4() {
  return <Abschnitt id="gu4" n={6} name="Übung 4" marke="Ü4" href="#u4" titel="Zwei von drei, 95 von 100" frage="Wie viele Befragte liegen im Band von einer und von zwei Standardabweichungen, wenn die Antworten fast einer Glockenkurve folgen?"
    ziel="eine Normalverteilung über echte Antworten gelegt, ihr Band verdoppelt und kennst die zwei Faustregeln: etwa zwei von drei im einfachen Band, etwa 95 von 100 im doppelten."
    weg={[
      ['Schritt 1', '#u4-z', 'Zum Anfassen: eine Glockenkurve anlegen, dann das Band verdoppeln', 'ku4-normal'],
    ]}>

    <Card id="ku4-normal" title="Die Normalverteilung: ein Modell mit zwei Zahlen" badge={<Bezug href="#u4-z">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Viele Verteilungen haben einen Gipfel in der Mitte und werden nach beiden Seiten seltener. Für sie gibt es ein glattes Modell, die <Begriff id="normalverteilung">Normalverteilung</Begriff>; kurz gesagt: eine Glockenkurve, die nur zwei Zahlen braucht, den Mittelwert für die Mitte und die Standardabweichung für die Breite.</p>
      <Frage>Was heißt „zwei von drei, 95 von 100“?</Frage>
      <p>In einer Normalverteilung liegen im Band Mittelwert ± eine Standardabweichung {Math.round(NORMAL_ANTEILE.band1)} von 100, im doppelten Band ± zwei Standardabweichungen {Math.round(NORMAL_ANTEILE.band2)} von 100. Das gilt für jede Normalverteilung, egal wo sie liegt und wie breit sie ist. Die politische Selbsteinstufung kommt nahe heran: {Math.round(PA01.imBand1)} und {Math.round(PA01.imBand2)} von 100.</p>
      <Frage>Wo weichen echte Antworten vom Modell ab?</Frage>
      <p>Echte Antworten haben feste Stufen, hier 1 bis 10; die Kurve ist glatt und reicht über beide Enden hinaus. Bei der 5 stehen mehr Befragte, als die Kurve vorsieht, weil viele die Mitte wählen. Ein Modell beschreibt die Form im Groben, nicht jede Säule.</p>
      <InShort>Die Normalverteilung ist eine Glockenkurve mit Mittelwert und Standardabweichung. Im einfachen Band liegen etwa zwei von drei, im doppelten etwa 95 von 100. In Sitzung 7 brauchst du beides wieder, für Gruppen und für das Konfidenzintervall.</InShort>
      <Mixup>Die Faustregeln gelten für Verteilungen, die ungefähr wie eine Glocke aussehen. Bei schiefen Verteilungen wie der Arbeitslosigkeit in Aufgabe 2, Teil 5, stimmen sie nicht.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 5: Wer steckt im Balken ganz rechts? (Task u5, Aufgaben-Abgleich 28.11.2026: a1b und der Titel aus dem alten Schritt a1-2;
   seit 29.11.2026 mit der Achse a1-4 aus Aufgabe 1, Karte k1-achse) ---------- */
export function VerstehenU5() {
  return <Abschnitt id="gu5" n={7} name="Übung 5" marke="Ü5" href="#u5" titel="Wer steckt im Balken ganz rechts?" frage="Wie viele Befragte stecken im Balken ganz rechts der ersten Grafik aus Aufgabe 1, und warum fehlt ihre Antwort?"
    ziel="gezählt, wie viele fehlende Werte im Balken ganz rechts stecken, ihre Gründe gelesen und deiner Grafik selbst einen Titel und n gegeben. Du kannst begründen, warum Balken bei 0 beginnen."
    weg={[
      ['Schritt 1', '#u5-1', 'Wer fehlt, und wie heißt die Grafik? Gründe für fehlende Werte, eigener Titel', 'ku5-na'],
      ['Schritt 2', '#a1-4', 'Deuten: Wo beginnt die Achse?', 'k1-achse'],
      ['Schritt 3', '#u5-f', 'Ergebnis festhalten: Personen im Balken ganz rechts', 'ku5-na'],
    ]}>

    <Card id="ku5-na" title="Fehlende Werte haben Gründe" badge={<><Bezug href="#u5-1">zu Schritt 1</Bezug><Bezug href="#u5-f">zu Schritt 3</Bezug></>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Im ALLBUS ist ein <Begriff id="fehlende-werte">fehlender Wert</Begriff> kein leeres Feld, sondern ein eigener <Begriff id="code">Code</Begriff> mit einem negativen Wert und einem <Begriff id="wertelabel">Wertelabel</Begriff>, das den Grund nennt. Kurz gesagt: Der Datensatz merkt sich nicht nur, dass eine Antwort fehlt, sondern auch, warum.</p>
      <Frage>Wo stehen die Gründe?</Frage>
      <p><code>allbus %&gt;% frequency(hs01)</code> listet sie unter „Total valid“ einzeln auf, jeden Grund in einer eigenen Zeile. Bei der Gesundheit sind es zwei: Manche haben nichts angegeben, bei anderen ist beim Ausfüllen ein Fehler passiert, etwa zwei Kreuze auf Papier. „Total missing“ zählt beide zusammen. Genau diese Personen standen in der ersten Grafik aus Aufgabe 1 im Balken ganz rechts, denn mit Wörtern auf der Achse bekommen fehlende Werte einen eigenen Balken.</p>
      <Frage>Warum ist der Grund wichtig?</Frage>
      <p>Wer nichts angeben wollte, ist etwas anderes als jemand, dessen Antwort beim Einlesen verloren ging. Für die Frage „Wie beurteilen die Befragten ihre Gesundheit?“ zählen beide nicht mit. Wenn aber viele aus einem bestimmten Grund fehlen, kann das die <Begriff id="verteilung">Verteilung</Begriff> verschieben, und das gehört in den Bericht.</p>
      <Frage>Und der eigene Titel?</Frage>
      <p>Ein Titel sagt, was gefragt wurde, nicht, was herauskam. Zusammen mit der Bildunterschrift (Quelle, n, ungewichtet) versteht dann auch, wer nur die Grafik sieht, was sie zeigt. Ein Titel wie „hs01“ verrät das nicht; „Wie beurteilen die Befragten ihre Gesundheit?“ schon.</p>
      <InShort>Fehlende Werte haben im ALLBUS eigene Codes mit Gründen. <code>frequency()</code> zeigt sie unter „Total valid“, „Total missing“ zählt sie zusammen. <code>drop_na()</code> lässt sie alle weg; wie viele es sind, gehört in den Bericht.</InShort>
      <Mixup>„Total“ ganz unten in der Tabelle zählt alle Befragten, mit und ohne gültige Antwort. Die fehlenden Werte allein zählt „Total missing“.</Mixup>
    </Card>

    <Card id="k1-achse" title="Ehrlich zeigen: Achse und Bildunterschrift" badge={<Bezug href="#a1-4">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Mittlere Lebenszufriedenheit im Westen: 7,44, im Osten: 7,18. Der Unterschied ist klein. Eine Grafik kann ihn trotzdem riesig aussehen lassen, ohne dass eine Zahl falsch ist.</p>
      <AchseVergleich />
      <Frage>Wie kann dieselbe Zahl so verschieden wirken?</Frage>
      <p>Bei Balken liest das Auge die <b>Länge</b>. Beginnt die Achse bei 0, sind die Balken 7,44 und 7,18 lang: fast gleich. Beginnt sie bei 7, sind sichtbar nur noch 0,44 und 0,18 übrig, und der West-Balken wirkt mehr als doppelt so lang.</p>
      <Frage>Was heißt das für deine Grafik der Gesundheit aus Aufgabe 1?</Frage>
      <p>Dort zählt die y-Achse Personen. Begänne sie bei 500, würden kurze Balken wie „schlecht“ fast ganz verschwinden, und die Unterschiede zwischen den übrigen Balken sähen viel größer aus, als sie sind. Die Zahlen blieben dieselben, das Bild nicht.</p>
      <InShort>Balken beginnen bei 0. Wer die Achse abschneidet, lässt kleine Unterschiede riesig aussehen. Wer abweicht, sagt es in der Bildunterschrift.</InShort>
      <div className="box-gruen">
        <h6>Das gehört in jede Bildunterschrift (du füllst sie in Aufgabe 1, Schritt 3, und in Schritt 1 dieser Übung)</h6>
        <ul><li>Quelle: ALLBUS 2023</li><li>wie viele: n</li><li>gewichtet oder ungewichtet</li><li>wenn die Achse nicht bei 0 beginnt: ausdrücklich sagen</li></ul>
      </div>
      <Mixup>„Doppelt so lang“ heißt nicht „doppelt so zufrieden“. Verglichen werden im Bild Längen, nicht Zufriedenheit.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Überblick ---------- */
export function Ueberblick() {
  return <section className="grund-block" id="g5" aria-labelledby="g5-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">✓</span>
      <div><div className="ueber">Überblick über Aufgaben und Übungen</div><h4 id="g5-h">Welche Grafik für welche Frage?</h4></div>
    </div>
    <p className="g-intro">In den Aufgaben und Übungen hast du drei Grafiken gezeichnet und zwei Maße für die Streuung gebaut. Hier steht, nach welcher Regel man sie wählt und wo jede täuschen kann.</p>
    <HeadingLevel.Provider value={5}>
      <Card id="k5-wahl" title="Zwei Fragen entscheiden" badge={<Badge>Balken, Histogramm, Boxplot</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <p className="lead">Die Form der Grafik ergibt sich aus zwei Fragen: <b>Wie viele Variablen</b> zeigst du? Und hat jede <b>wenige <Begriff id="auspraegung">Ausprägungen</Begriff></b> oder <b>viele Werte</b>?</p>
        <DecisionTree />
        <Frage>Wie passt das zu den Aufgaben und Übungen?</Frage>
        <ul className="v-liste">
          <li>Aufgabe 1: eine Variable mit wenigen Ausprägungen (Gesundheit, fünf Ausprägungen) → <b><Begriff id="balkendiagramm">Balkendiagramm</Begriff></b>.</li>
          <li>Übung 2: eine Variable mit vielen Werten (Dauer in Minuten) → <b><Begriff id="histogramm">Histogramm</Begriff></b>.</li>
          <li>Übung 3: viele Werte (Dauer) und Gruppen (Erhebungsweg) → <b><Begriff id="boxplot">Boxplots</Begriff></b>. Die Gruppe zählt als zweite Variable.</li>
        </ul>
        <InShort>Zähl erst die Variablen, dann ihre Ausprägungen. Wie viele Ausprägungen eine Variable hat und was ihre Zahlen bedeuten, nennt man ihr <Begriff id="skalenniveau">Skalenniveau</Begriff>.</InShort>
        <div className="box-gruen">
          <h6>Was jede Grafik braucht und wo sie täuschen kann</h6>
          <table className="daten voll">
            <caption className="sr-only">Voraussetzungen je Grafik</caption>
            <thead><tr><th scope="col">Grafik</th><th scope="col">braucht</th><th scope="col">Vorsicht</th></tr></thead>
            <tbody>
              <tr><td>Balken</td><td>eine Variable mit wenigen Ausprägungen</td><td>Prozent von wem? Gültige Antworten nehmen, fehlende nennen. Achse ab 0.</td></tr>
              <tr><td>Histogramm</td><td>eine Variable mit vielen Werten</td><td>Klassenbreite und Ausschnitt verändern das Bild. Beides nennen.</td></tr>
              <tr><td>Boxplots</td><td>viele Werte und Gruppen</td><td>n je Gruppe nennen. Wer weggelassen oder abgeschnitten wird, verändert den Vergleich.</td></tr>
              <tr><td>Balken auf 100 %</td><td>zwei Variablen mit wenigen Ausprägungen</td><td>Versteckt, wie groß die Gruppen sind. n dazuschreiben.</td></tr>
              <tr><td>Punkte</td><td>zwei Variablen mit vielen Werten</td><td>Bei wenigen Ausprägungen liegen Punkte übereinander. <code>geom_jitter()</code> streut sie leicht.</td></tr>
            </tbody>
          </table>
          <p className="box-notiz">Die letzten zwei Zeilen brauchst du in dieser Sitzung nicht; sie zeigen, wie es weitergeht. Für alle gilt: Filtern und Weglassen ändern das Ergebnis. Sag immer, wer im Bild fehlt.</p>
        </div>
        <Mixup>Eine Zahl im Datensatz macht eine Variable nicht metrisch. Beim Familienstand stehen Zahlen für „verheiratet“, „ledig“ und so weiter; rechnen kannst du damit nichts.</Mixup>
      </Card>
      <Card id="k5-tafel" title="Die Tafel der Skalenniveaus: welche Mitte, welche Streuung, welche Grafik?" badge={<Badge>nominal, ordinal, metrisch</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <p className="lead">Die Tafel der Skalenniveaus kennst du aus Sitzung 2, die Zeile „welche Mitte“ aus Sitzung 3. Hier kommen die Zeilen für Streuung und Grafik dazu: Was zur Streuung und zur Grafik passt, hängt am Skalenniveau.</p>
        <table className="daten voll">
          <caption className="sr-only">Mitte, Streuung und Grafik je Skalenniveau</caption>
          <thead><tr><td /><th scope="col"><Begriff id="nominal">nominal</Begriff></th><th scope="col"><Begriff id="ordinal">ordinal</Begriff></th><th scope="col"><Begriff id="metrisch">metrisch</Begriff></th></tr></thead>
          <tbody>
            <tr><th scope="row">Mitte</th><td>Modus</td><td>Median</td><td>Mittelwert, bei Ausreißern oder Schiefe dazu der Median</td></tr>
            <tr><th scope="row">Streuung</th><td>wie viele Kategorien besetzt sind</td><td>Quartile, die Box</td><td>Standardabweichung, das Band; bei Schiefe und Ausreißern die Box</td></tr>
            <tr><th scope="row">Grafik</th><td>Balken</td><td>Balken</td><td>Histogramm, Boxplot</td></tr>
          </tbody>
        </table>
        <InShort>Die Standardabweichung braucht gleich große Abstände zwischen den Werten, also eine metrische Variable. Die Box braucht nur eine Reihenfolge.</InShort>
        <MoreDetail summary="Skalen mit vielen Stufen">
          <p>Die Lebenszufriedenheit (0 bis 10) oder die Links-rechts-Einstufung (1 bis 10) liegen dazwischen: Man berechnet Mittelwert und Standardabweichung, zeigt sie aber als Balken, weil jede Stufe für sich zählt.</p>
        </MoreDetail>
      </Card>
    </HeadingLevel.Provider>
  </section>;
}

/* ---------- Themen für den Reiter „Verstehen“ (Reihenfolge, Karten für die rechte Leiste) ---------- */
export const THEMEN: Thema[] = [
  { id: 'g1', n: '1', kurz: 'Aufgabe 1', titel: 'Wie beurteilen die Befragten ihre Gesundheit?', minuten: 12, Inhalt: Verstehen1, zu: ['#a1', 'Aufgabe 1'],
    karten: [['k1-warum', 'Warum Grafiken?'], ['k1-verteilung', 'Worum es geht: eine Verteilung'], ['k1-stapel', 'Von der Variable zur Häufigkeit'], ['k1-woerter', 'Zahlen oder Wörter: to_label()'], ['k1-na', 'Wer zählt mit? Fehlende Werte und n'], ['k1-kette', 'Werkzeug: Pipe und Plus'], ['k1-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g4', n: '2', kurz: 'Aufgabe 2', titel: 'Papier, online oder Interview?', minuten: 15, Inhalt: Verstehen4, zu: ['#a4', 'Aufgabe 2'],
    karten: [['k4-wege', 'Drei Erhebungswege, ein Fragebogen'], ['k4-lineal', 'Vom Lineal zum Boxplot'], ['k4-band', 'Abweichung und Standardabweichung'], ['k4-schief', 'Box oder Band?'], ['k4-sd', 'Mitte und Streuung je Erhebungsweg'], ['k4-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g2', n: 'Ü1', kurz: 'Übung 1', titel: 'Welche Frage steckt hinter welcher Form?', minuten: 10, Inhalt: Verstehen2, zu: ['#a2', 'Übung 1'],
    karten: [['k2-formen', 'Woran man eine Verteilung erkennt'], ['k2-labor', 'Formen-Labor'], ['k2-pruefen', 'Stimmt deine Zuordnung?']] },
  { id: 'g3', n: 'Ü2', kurz: 'Übung 2', titel: 'Wie lange dauert der Fragebogen?', minuten: 15, Inhalt: Verstehen3, zu: ['#a3', 'Übung 2'],
    karten: [['k3-kennzahlen', 'Erst die Kennzahlen'], ['k3-histogramm', 'Klassen im Histogramm'], ['k3-erstes', 'Warum das erste Bild leer wirkt'], ['k3-kisten', 'Einen Ausschnitt wählen'], ['k3-breite', 'Wie breit sollen die Klassen sein?']] },
  { id: 'gu3', n: 'Ü3', kurz: 'Übung 3', titel: 'Hineinzoomen oder abschneiden?', minuten: 10, Inhalt: VerstehenU3, zu: ['#u3', 'Übung 3'],
    karten: [['k4-zoom', 'Hineinzoomen oder abschneiden?'], ['k4-zahlen', 'Zahlen je Erhebungsweg'], ['k4-bericht', 'Den Bericht schreiben']] },
  { id: 'gu4', n: 'Ü4', kurz: 'Übung 4', titel: 'Zwei von drei, 95 von 100', minuten: 5, Inhalt: VerstehenU4, zu: ['#u4', 'Übung 4'],
    karten: [['ku4-normal', 'Die Normalverteilung']] },
  { id: 'gu5', n: 'Ü5', kurz: 'Übung 5', titel: 'Wer steckt im Balken ganz rechts?', minuten: 6, Inhalt: VerstehenU5, zu: ['#u5', 'Übung 5'],
    karten: [['ku5-na', 'Fehlende Werte haben Gründe'], ['k1-achse', 'Achse und Bildunterschrift']] },
  { id: 'vorweg', n: 'R', kurz: 'R lesen', titel: 'Werkzeug: R lesen', minuten: 10, Inhalt: Vorweg,
    karten: [['r1', 'Startblock, Zeile, Pipe'], ['r2', 'Die Grammatik einer Grafik']] },
  { id: 'g5', n: '✓', kurz: 'Überblick', titel: 'Welche Grafik für welche Frage?', minuten: 6, Inhalt: Ueberblick,
    karten: [['k5-wahl', 'Zwei Fragen entscheiden'], ['k5-tafel', 'Mitte, Streuung, Grafik je Skalenniveau']] },
];

/* Bilder für die ausgebauten „?“-Fenster in den Aufgaben (Engine: denk(…, { bild: Name })). */
export const BILDER = { TurmZumStapel, AchseVergleich, LinealZumBoxplot, Shapes };
