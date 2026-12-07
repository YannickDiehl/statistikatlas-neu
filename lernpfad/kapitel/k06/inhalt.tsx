// Kapitel 6, Reiter „Verstehen“: je Aufgabe und Übung erklären, was in jedem Schritt passiert und warum.
// Kursplan (26.11.2026, Plan §3.8): Abschnitte für den Kern (Aufgabe 1 Gewichtung, Aufgabe 2 Chi-Quadrat und Cramér-V, Aufgabe 3
// Streudiagramm und Pearson-r; Aufgaben-Id a4) und für die Übungen 1 bis 5. Keine Karte nennt eine Zahl, nach der eine Frage fragt,
// bevor sie beantwortet ist; Beispiele sind konstruiert oder stammen aus anderen Variablen.
// „R lesen“ heißt „Werkzeug: R lesen“ und steht vor dem Überblick (Id „vorweg“ bleibt für Verweise).
import { Card, InShort, Known, Mixup, MoreDetail, Badge } from '@atlas/chapter/blocks/Card';
import { HeadingLevel } from '@atlas/chapter/blocks/level';
import { ReadR } from '@atlas/chapter/s06/ReadR';
import { CumTable, MixingDesk, WeightBricks } from '@atlas/chapter/s06/figures/Weighting';
import { StrengthRuler } from '@atlas/chapter/s06/figures/Crosstab';
import { Direction, GammaBricks, LayerStack, SignSchema } from '@atlas/chapter/s06/figures/Pairs';
import { OutlierRuler, PointLab, ThirdVariable } from '@atlas/chapter/s06/figures/Correlation';
import { MeasureTree } from '@atlas/chapter/s06/figures/Overview';
import { ANFASSEN_ABSTAND, ANFASSEN_GEWICHT, ANFASSEN_PEARSON, ANFASSEN_WOLKE, FRAGEN_WIEDERHOLUNG } from '@atlas/chapter/s06/content';
import { de } from '@atlas/chapter/s06/figures/util';
import '@atlas/chapter/s06/s06.css';
import type { Thema } from '../../react/typen';
import { OstStichprobe, PaareZeigen } from './figuren';
import { chiQuadrat, erwartet } from './rechnen';
import { Abschnitt, Bezug, Code, Frage } from '../../react/gemeinsam';
import { Begriff } from '@lernpfad/Begriff';
import { useAufdecken } from '@lernpfad/anfassen';
import type { ReactNode } from 'react';

/* ---------- Werkzeug: R lesen (vor dem Überblick; Id „vorweg“ bleibt für Verweise) ---------- */
export function Vorweg() {
  return <section className="grund-block" id="vorweg" aria-labelledby="vorweg-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">R</span>
      <div><div className="ueber">Werkzeug, für alle Aufgaben</div><h4 id="vorweg-h">R lesen</h4></div>
    </div>
    <p className="g-intro">Die Vorlagen rechnen gewichtet, wenn es um Aussagen über ganz Deutschland geht, und alle Zusammenhangsmaße haben dieselbe Form: Datensatz vorn (<code>allbus %&gt;%</code>), dann <code>&lt;maß&gt;(&lt;x&gt;, &lt;y&gt;, weights = wghtpew)</code>. Nur Tau-b und Spearman-ρ stehen ohne Gewicht. Hier steht, wie du solche Zeilen liest und was R antwortet.</p>
    {/* Die breiten Tabellen (r2, k5-tabelle) passen nicht in den Verstehen-Reiter: Code darf umbrechen, notfalls scrollt die Tabelle. */}
    <style>{'#p-verstehen :is(#r2,#k5-tabelle) table.daten{display:block;overflow-x:auto}#p-verstehen :is(#r2,#k5-tabelle) table.daten code{white-space:normal;overflow-wrap:anywhere}'}</style>
    <HeadingLevel.Provider value={5}><ReadR /></HeadingLevel.Provider>
  </section>;
}


/* ---------- Aufgabe 1: Die Stichprobe zurechtrücken ---------- */
const G = ANFASSEN_GEWICHT;
export function Verstehen1() {
  return <Abschnitt id="g1" n={1} titel="Wie zufrieden ist Deutschland mit der Demokratie?" frage="Wie viele Menschen in Deutschland sind mit der Demokratie zufrieden, und was ändert die Gewichtung daran?"
    ziel="selbst eingestellt, wie stark eine Person aus dem Osten zählt, den Anteil der mindestens etwas Zufriedenen ohne und mit Gewicht abgelesen und kannst erklären, warum die Zahl mit Gewicht anders ausfällt."
    weg={[
      ['Schritt 1', '#a1-z', 'Zum Anfassen, Teil 1: Wie stark zählt eine Person aus dem Osten?', 'k1-gewicht'],
      ['Schritt 1', '#a1-z', 'Zum Anfassen, Teil 2: Was ändert das Gewicht am Ergebnis?', 'k1-mischung'],
      ['Schritt 2', '#a1-1', 'ohne und mit Gewicht in R: Cum. % lesen', 'k1-cum'],
      ['Schritt 3', '#a1-4', 'Ergebnis festhalten: eine Zahl und ein Warum', 'k1-ergebnis'],
    ]}>

    <Card id="k1-ost" title="Der Osten ist absichtlich stärker vertreten" badge={<><Bezug href="#a1-z">zu Schritt 1</Bezug><Known session={5} what="Stichprobe und Grundgesamtheit" /></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Der ALLBUS 2023 hat 5.246 Menschen befragt, eine <Begriff id="stichprobe">Stichprobe</Begriff>. In der <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff>, allen Erwachsenen in Deutschland, wohnen knapp 17 von 100 in den neuen Bundesländern (mit Ost-Berlin). Unter den Befragten sind es 32 von 100, fast doppelt so viele.</p>
      <OstStichprobe />
      <Frage>Ist das ein Zufall wie in Sitzung 5?</Frage>
      <p>Nein. In Sitzung 5 wich jede Stichprobe durch Zufall ein wenig von der Grundgesamtheit ab. Hier weicht sie nach Plan ab: Mit nur 17 von 100 kämen im ALLBUS knapp 900 Ostdeutsche zusammen. Für Aussagen über den Osten allein, etwa getrennt nach Alter oder Bildung, wäre das schnell zu wenig. Darum befragt der ALLBUS dort mehr Menschen.</p>
      <InShort>Der ALLBUS befragt Menschen im Osten absichtlich häufiger, als es ihrem Anteil an der Bevölkerung entspricht: eine <b><Begriff id="disproportionale-stichprobe">disproportionale Stichprobe</Begriff></b>. Kurz gesagt: mit Absicht ungleich verteilt. Für Aussagen über ganz Deutschland gleicht man das aus, man <b><Begriff id="gewichte">gewichtet</Begriff></b>.</InShort>
      <Mixup>Die disproportionale Stichprobe ist kein Fehler, sondern geplant. Das Gewicht repariert keinen Fehler, es gleicht einen bekannten Plan aus.</Mixup>
    </Card>

    <Card id="k1-gewicht" title="Formel lesen lernen: Wie groß ist ein Gewicht?" badge={<Bezug href="#a1-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">{`Im Westen wohnen ${de(100 - G.ostDeutschland, 2)} % der Bevölkerung, aber nur ${de(100 - G.ostStichprobe, 2)} % der Befragten. Im Osten ist es umgekehrt: ${de(G.ostDeutschland, 2)} % der Bevölkerung, ${de(G.ostStichprobe, 2)} % der Befragten.`}</p>
      <p>In Teil 1 von Schritt 1 hast du den Regler so lange geschoben, bis der Osten unter den Befragten so breit war wie in Deutschland. Die Zahl am Regler ist das Gewicht. Man kann sie auch rechnen:</p>
      <WeightBricks />
      <Frage>Angenommen, eine Umfrage hätte 50 von 100 Befragten im Osten, in der Bevölkerung wären es 17 von 100. Welches Gewicht bekäme dann eine Person aus dem Osten?</Frage>
      <p>17 geteilt durch 50 ergibt 0,34. Je stärker ein Teil der Bevölkerung in der Stichprobe überrepräsentiert ist, desto kleiner sein Gewicht.</p>
      <InShort>Ein <Begriff id="gewichte">Gewicht</Begriff> ist der Anteil in der Grundgesamtheit geteilt durch den Anteil in der Stichprobe. Kurz gesagt: wie stark eine Person zählt. Unter 1 zählt sie weniger, über 1 mehr. Fachbegriff hier: <b>Designgewicht</b>, im ALLBUS die Variable <code>wghtpew</code>.</InShort>
      <MoreDetail summary="Wie sieht wghtpew im Datensatz aus?">
        <p>Jede befragte Person hat einen <Begriff id="wert">Wert</Begriff> in <code>wghtpew</code>. Im Westen liegt er zwischen 1,20 und 1,25, im Osten zwischen 0,50 und 0,55; je Landesteil gibt es drei leicht verschiedene Werte, weil der ALLBUS 2023 aus mehreren Teilen der Erhebung besteht. Im Mittel liegt <code>wghtpew</code> bei genau 1, darum bleibt die Gesamtzahl gleich (5.246). Das ist auch der Grund, warum im Element der Westen von selbst ausgleicht.</p>
      </MoreDetail>
      <Mixup>„Gewichtet zählen die Ostdeutschen weniger, also sind sie weniger wichtig.“ Nein: Sie zählen genau so viel, wie es ihrem Anteil an der Bevölkerung entspricht. Ungewichtet zählten sie fast doppelt.</Mixup>
    </Card>

    <Card id="k1-mischung" title="Was die Gewichtung am Ergebnis ändert: das Mischpult" badge={<Bezug href="#a1-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Ein anderes Beispiel, damit nichts vorweggenommen ist: Wie viele Menschen gehören keiner Religionsgemeinschaft an (Konfession „keine“)? Im Westen sind es 33,7 %, im Osten 77,5 %. Zusammengezählt ohne Gewicht ergibt das 47,7 %, mit Gewicht 41,0 %. Schieb den Regler und sieh, wie der Gesamtanteil wandert.</p>
      <MixingDesk />
      <Frage>Warum verschiebt sich die Zahl für ganz Deutschland?</Frage>
      <p>Sie ist eine Mischung: Anteil West an allen mal Prozent im Westen plus Anteil Ost an allen mal Prozent im Osten. Die Prozentwerte in West und Ost bleiben fast gleich. Was sich mit Gewicht ändert, ist nur das Mischungsverhältnis: Statt 32 von 100 kommen knapp 17 von 100 aus dem Osten. Darum rückt die Zahl für Deutschland näher an den Prozentwert des Westens.</p>
      <Frage>Was heißt das für Aufgabe 1?</Frage>
      <p>In Teil 2 von Schritt 1 hast du dasselbe an runden Zahlen gesehen: Zählt der weniger zufriedene Osten weniger, rückt der Anteil für ganz Deutschland näher an den Westen. Für die echten Befragten fragst du umgekehrt: Der Anteil steigt mit Gewicht. Was folgt daraus für den Osten? Die Zahlen für Ost und West rechnest du in <a href="#u4">Übung 4</a> nach.</p>
      <InShort><Begriff id="gewichte">Gewichtung</Begriff> verschiebt ein Ergebnis für ganz Deutschland nur, wenn sich West und Ost unterscheiden. Je größer der Unterschied, desto mehr ändert sie. Innerhalb von West oder Ost ändert sie fast nichts.</InShort>
      <MoreDetail summary="Was das Gewicht nicht ausgleicht">
        <p><code>wghtpew</code> gleicht nur die Ost-West-Verteilung aus. Dass manche Gruppen seltener an Umfragen teilnehmen, gleicht es nicht aus.</p>
      </MoreDetail>
      <Mixup>„Gewichtet ist genauer, ungewichtet ist falsch.“ Beide Zahlen sind richtig gerechnet; sie beantworten verschiedene Fragen. Die ungewichtete Zahl beschreibt die Befragten, die gewichtete schätzt Deutschland.</Mixup>
    </Card>

    <Card id="k1-cum" title="Cum. % lesen: Wie viele sind mindestens etwas zufrieden?" badge={<Bezug href="#a1-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Als „zufrieden“ zählen in Aufgabe 1 alle mit 1 sehr zufrieden, 2 ziemlich zufrieden oder 3 etwas zufrieden. Statt drei Zeilen zusammenzuzählen, liest du eine einzige Zahl ab.</p>
      <CumTable />
      <Frage>Was steht in der Spalte Cum. %?</Frage>
      <p>Cum. % zählt die Valid % von oben zusammen. In der Beispieltabelle steht in Zeile 2 die 40: 10 + 30, also alle mit Code 1 oder 2. Bei <code>ps03</code> steht darum in Zeile 3 ETWAS ZUFRIEDEN der Anteil aller, die 1, 2 oder 3 angegeben haben.</p>
      <Frage>Und die vielen fehlenden Werte?</Frage>
      <p>Gut zwei Drittel der Befragten haben die Frage bekommen. Die übrigen hatten eine andere Fragebogen-Variante und stehen bei den <Begriff id="fehlende-werte">fehlenden Werten</Begriff> unter „TNZ: SPLIT“. Valid % und Cum. % rechnen nur mit den <Begriff id="gueltige-werte">gültigen Antworten</Begriff>; die fehlenden zählen nicht mit.</p>
      <InShort><b><Begriff id="kumulierte-haeufigkeit">Kumulierte Prozent</Begriff></b> (Cum. %, kennst du aus Sitzung 3) zählen die Prozente von oben nach unten zusammen. In Zeile 3 steht also, wie viel Prozent höchstens Code 3 angegeben haben.</InShort>
      <Mixup>Cum. % in Zeile 3 ist nicht der Anteil von Code 3 allein. Den zeigt Valid %.</Mixup>
    </Card>


    <Card id="k1-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a1-4">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 3 hältst du eine Zahl und eine Begründung fest. Beide haben einen Ort, an dem du sie ablesen kannst.</p>
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><b>Ohne Gewicht:</b> die erste Tabelle aus Schritt 2, Spalte Cum. %, Zeile 3 (<a href="#k1-cum">Cum. % lesen</a>).</li>
        <li><b>Mit Gewicht:</b> die zweite Tabelle aus Schritt 2, die mit „Weighted“ in der Überschrift.</li>
        <li><b>Warum sich die Zahl mit Gewicht ändert:</b> Denk an Teil 2 von Schritt 1 und ans Mischpult: Welcher Landesteil zählt mit Gewicht weniger, und was muss für ihn gelten, wenn der Anteil steigt? (<a href="#k1-mischung">Das Mischpult</a>)</li>
      </ul>
      <p>Wie zufrieden Ost und West je für sich sind und warum das Gewicht dort fast nichts ändert, rechnest du in <a href="#u4">Übung 4</a> nach.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 2: Wie weit weg von „kein Zusammenhang“? ---------- */
const AB = ANFASSEN_ABSTAND;
const AB_RAND = erwartet(AB.beobachtet), AB_CHI = chiQuadrat(AB.beobachtet);

/** Die Beispieltabelle aus Aufgabe 2 als Text-Tabelle: je Zelle beobachtet, erwartet und (optional) der Beitrag zu Chi-Quadrat. */
function BeispielTabelle({ beitrag }: { beitrag?: boolean }) {
  return <table className="daten">
    <caption>{`Das Beispiel aus Aufgabe 2: beobachtet, in Klammern erwartet${beitrag ? ', darunter der Beitrag zu Chi-Quadrat' : ''}`}</caption>
    <thead><tr><th scope="col">Region</th>{AB.spalten.map(s => <th key={s} scope="col">{s}</th>)}<th scope="col">alle</th></tr></thead>
    <tbody>
      {AB.beobachtet.map((z, i) => <tr key={i}><th scope="row">{AB.zeilen[i]}</th>{z.map((o, j) => <td key={j}>{`${o} (${de(AB_RAND.e[i][j], 1)})`}{beitrag ? <><br /><small>{`+${de(AB_CHI.beitrag[i][j], 1)}`}</small></> : null}</td>)}<td>{AB_RAND.zeilen[i]}</td></tr>)}
      <tr><th scope="row">alle</th>{AB_RAND.spalten.map((s, j) => <td key={j}>{s}</td>)}<td>{AB_RAND.n}</td></tr>
    </tbody>
  </table>;
}

export function Verstehen2() {
  return <Abschnitt id="g2" n={2} titel="Wie weit weg von „kein Zusammenhang“?" frage="Hängt die Zufriedenheit mit der Demokratie damit zusammen, welche Partei jemand wählen würde, und wie stark?"
    ziel="an einem Beispiel Chi-Quadrat aus beobachteten und erwarteten Häufigkeiten gebaut, daraus Cramér-V als Effektstärke gemacht und kannst V für die echten Befragten ablesen, einordnen und p deuten."
    weg={[
      ['Schritt 1', '#a2-z', 'Zum Anfassen, Teil 1: eine Tabelle ohne Zusammenhang', 'k2-erwartet'],
      ['Schritt 1', '#a2-z', 'Zum Anfassen, Teil 2: der größte Abstand und Chi-Quadrat', 'k2-chi'],
      ['Schritt 1', '#a2-z', 'Zum Anfassen, Teil 3: Warum reicht Chi-Quadrat nicht?', 'k2-staerke'],
      ['Schritt 1', '#a2-z', 'Zum Anfassen, Teil 4 und 5: Wie groß kann Chi-Quadrat höchstens werden?', 'k2-staerke'],
      ['Schritt 1', '#a2-z', 'Zum Anfassen, Teil 6: Cramér-V, die Formel zum Einsetzen, und die Faustregel nach Cohen', 'k2-staerke'],
      ['Schritt 2', '#a2-3', 'chi_square() für die echten Befragten lesen', 'k2-ausgabe'],
      ['Schritt 3', '#a2-4', 'Ergebnis festhalten: V, Stärke, p', 'k2-ausgabe'],
    ]}>

    <Card id="k2-erwartet" title="Eine Tabelle ohne Zusammenhang: die erwarteten Häufigkeiten" badge={<><Bezug href="#a2-z">zu Schritt 1</Bezug><Known session={5} what="Erwartete Häufigkeit" /></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">{`Das Beispiel aus Schritt 1: 100 Befragte, ${AB_RAND.zeilen[0]} aus dem Westen, ${AB_RAND.zeilen[1]} aus dem Osten, und ihre Konfession. Insgesamt haben ${AB_RAND.spalten[2]} von 100 keine Konfession.`}</p>
      <Frage>Wie sähe die Tabelle aus, wenn Region und Konfession nichts miteinander zu tun hätten?</Frage>
      <p>{`Dann hätten West und Ost denselben Anteil wie alle zusammen: ${AB.anteilKeine} von 100 ohne Konfession. Im Osten wären das ${AB_RAND.zeilen[1]} × ${AB.anteilKeine} ÷ 100 = ${de(AB_RAND.e[1][2], 1)} Personen, beobachtet sind ${AB.beobachtet[1][2]}. So rechnest du jede Zelle: Zeilensumme mal Spaltensumme geteilt durch alle.`}</p>
      <BeispielTabelle />
      <InShort>Die <b><Begriff id="erwartete-haeufigkeit">erwarteten Häufigkeiten</Begriff></b> kennst du aus Sitzung 5: so viele stünden in jeder Zelle, wenn es keinen <Begriff id="zusammenhang">Zusammenhang</Begriff> gäbe. Die Annahme „kein Zusammenhang“ heißt <Begriff id="nullhypothese">Nullhypothese</Begriff>.</InShort>
      <Mixup>Erwartete Häufigkeiten sind keine Vorhersage, wie es sein sollte. Sie sind ein Vergleichsbild: so sähe die Tabelle aus, wenn es keinen Zusammenhang gäbe.</Mixup>
    </Card>

    <Card id="k2-chi" title="Formel lesen lernen: Chi-Quadrat als Zahl" badge={<Bezug href="#a2-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">In Sitzung 5 hast du Chi-Quadrat an einer Tabelle mit 15 Befragten selbst zusammengesetzt. Hier frischst du es an einer größeren Tabelle auf.</p>
      <Frage>Wie wird aus vielen Abständen eine Zahl?</Frage>
      <p>In jeder Zelle vergleichst du beobachtet und erwartet. Den Abstand nimmst du zum Quadrat, damit „zu viel“ und „zu wenig“ nicht gegeneinander aufgehen, und teilst ihn durch die erwartete Zahl. So zählt ein Abstand von 8 mehr, wo nur 9 Personen zu erwarten waren, als wo 34 zu erwarten waren. Die Summe über alle Zellen heißt Chi-Quadrat:</p>
      <p className="hilfe-zeile">χ² = Summe über alle Zellen von (beobachtet − erwartet)² ÷ erwartet</p>
      <BeispielTabelle beitrag />
      <p>{`Im Beispiel kommen ${de(AB_CHI.chi2, 2)} heraus. Am meisten trägt die Zelle Ost, keine bei. Ohne Zusammenhang wäre Chi-Quadrat 0: Jede Zelle stünde genau bei ihrer erwarteten Zahl.`}</p>
      <InShort><b><Begriff id="chi-quadrat">Chi-Quadrat</Begriff></b> (χ²) fasst die Abstände aller Zellen von den erwarteten Häufigkeiten in einer Zahl zusammen. Kurz gesagt: wie weit die ganze Tabelle von „kein Zusammenhang“ entfernt ist. Aus Chi-Quadrat rechnet R den p-Wert des Tests aus Sitzung 5.</InShort>
      <Mixup>Chi-Quadrat ist keine Stärke: Es wächst mit der Zahl der Befragten. Warum, und welche Zahl stattdessen die Stärke misst, zeigt die nächste Karte.</Mixup>
    </Card>

    <Card id="k2-staerke" title="Wie stark? Von Chi-Quadrat zu Cramér-V" badge={<><Bezug href="#a2-z">zu Schritt 1</Bezug><Bezug href="#a2-4">zu Schritt 3</Bezug></>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Chi-Quadrat misst zweierlei auf einmal: wie weit eine Tabelle von „kein Zusammenhang“ entfernt ist und wie viele Befragte es sind. Mit zehnmal so vielen Befragten und denselben Anteilen wird es zehnmal so groß. Darum sagt Chi-Quadrat allein nicht, wie stark ein Zusammenhang ist.</p>
      <Frage>Wie groß kann Chi-Quadrat höchstens werden?</Frage>
      <p>Am stärksten ist ein Zusammenhang, wenn man an der Antwort sofort die Gruppe erkennt: Jede Gruppe hat ihre eigenen Antworten, keine Antwort kommt in zwei Gruppen vor. Mit zwei Gruppen ist Chi-Quadrat dann so groß wie n, die Zahl der Befragten, auch wenn es drei Antworten gibt: Zwei Gruppen können sich nur auf zwei Antworten ganz aufteilen. Mit drei Gruppen und drei Antworten geht es bis 2 × n. Es zählt also die kleinere Zahl von Zeilen und Spalten, ohne „alle“; sie heißt <b>k</b>.</p>
      <p className="hilfe-zeile">größtmögliches χ² = n × (k − 1)</p>
      <Frage>Wie wird daraus eine Zahl von 0 bis 1?</Frage>
      <p>Cramér-V teilt Chi-Quadrat durch diesen Höchstwert. Der Bruch sagt, welchen Anteil des größtmöglichen Abstands die Tabelle erreicht. Die Zahl der Befragten steckt oben und unten und fällt so heraus: Doppelt so viele Befragte mit denselben Anteilen ergeben doppeltes Chi-Quadrat und doppelten Höchstwert. Zum Schluss zieht man die Wurzel:</p>
      <p className="hilfe-zeile">V = √(χ² ÷ (n × (k − 1)))</p>
      <p>Jedes Teil hat seinen Platz: χ² ist das Chi-Quadrat der Tabelle, n die Zahl aller Befragten (unten rechts in der Zeile „alle“), k die kleinere Zahl von Zeilen und Spalten. Bei zwei Zeilen oder zwei Spalten ist k − 1 = 1, dann ist V = √(χ² ÷ n).</p>
      <Frage>Warum die Wurzel?</Frage>
      <p>Der Bruch bleibt bei den meisten Tabellen klein. Die Wurzel zieht kleine Werte auseinander: Aus 0,01 wird 0,1, aus 0,09 wird 0,3, aus 0,25 wird 0,5; 0 und 1 bleiben, was sie sind. So liegt V auf einer ähnlichen Skala wie Korrelationen, etwa Pearson-r in Aufgabe 3.</p>
      <MoreDetail summary="Zum Nachlesen nach Teil 6 von Schritt 1: die Beispieltabelle A">
        <p>{`Tabelle A (100 Befragte, 2 Zeilen, 3 Spalten, also k = 2): V = √(${de(AB.formel.a.chi2, 2)} ÷ (100 × 1)) = √${de(AB.formel.a.anteil, 4)} ≈ ${de(AB.formel.a.v, 2)}. Den Höchstwert hast du in Teil 4 und 5 selbst gebaut: ${AB.hoechst.zwei.chi2} mit zwei Gruppen, ${AB.hoechst.drei.chi2} mit drei. Dieselbe Rechnung für Tabelle B mit 2.000 Befragten übst du in Übung 7.`}</p>
      </MoreDetail>
      <InShort><b><Begriff id="cramers-v">Cramér-V</Begriff></b> sagt, wie stark zwei Merkmale mit Kategorien zusammenhängen: 0 heißt kein Zusammenhang, 1 vollständiger. Es ist eine <b><Begriff id="effektgroesse">Effektstärke</Begriff></b>. Kurz gesagt: eine Zahl für „wie stark“, die nicht an der Zahl der Befragten hängt. Bei zwei mal zwei Kategorien heißt dieselbe Zahl <Begriff id="phi">Phi</Begriff>.</InShort>
      <Frage>Und wie stark ist stark?</Frage>
      <p>Dafür gibt es die <Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff>, im Bild als Lineal: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark. So gilt sie für Tabellen mit zwei Zeilen oder zwei Spalten. Ein Beispiel aus dem ALLBUS: Phi für „keine Konfession ja oder nein“ und Region ist 0,33, also mittel.</p>
      <StrengthRuler />
      <MoreDetail summary="Faustregel mit Augenmaß">
        <p>Die Grenzen sind eine Verabredung, kein Naturgesetz. So gelten sie für Tabellen mit nur zwei Zeilen oder zwei Spalten; für größere Tabellen setzt Cohen sie niedriger an. Ob 0,2 „wenig“ ist, hängt außerdem von der Frage ab: In den Sozialwissenschaften sind viele wichtige Zusammenhänge schwach.</p>
        <p>Eine Effektstärke begegnet dir wieder: In Sitzung 7 misst <Begriff id="hedges-g">Hedges&apos; g</Begriff> einen Unterschied zweier Mittelwerte in Standardabweichungen. Auch dort sagt p, ob etwas über den Zufall hinausgeht, und die Effektstärke, wie groß es ist.</p>
      </MoreDetail>
      <MoreDetail summary="Warum zeigt R bei Phi manchmal ein Minus?">
        <p>Aus χ² gerechnet ist Phi nie negativ. <code>phi()</code> in R rechnet bei einer Vierfeldertafel aber mit einer gleichwertigen Formel, die zusätzlich ein Vorzeichen liefert. Tauschst du die Codes einer Variable, dreht sich das Vorzeichen, die Stärke bleibt. Für die Stärke liest du darum den Betrag; welche Gruppen zusammengehören, liest du an den Prozenten der Kreuztabelle ab. Cramér-V hat nie ein Vorzeichen.</p>
      </MoreDetail>
      <Mixup>„V = 0,36 heißt: 36 % hängen zusammen.“ V ist kein Prozentwert. Es sagt nur, wie stark die Tabelle von „kein Zusammenhang“ abweicht, auf einer Skala von 0 bis 1.</Mixup>
    </Card>

    <Card id="k2-ausgabe" title="Die Zeile von chi_square() lesen" badge={<><Bezug href="#a2-3">zu Schritt 2</Bezug><Bezug href="#a2-4">zu Schritt 3</Bezug></>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage bildet die zwei Gruppen der Zufriedenheit wie in Aufgabe 1 und rechnet den Chi-Quadrat-Test für Wahlabsicht und Zufriedenheit, gewichtet. Im letzten Block rechnet sie V noch einmal allein.</p>
      <Code k="a2d" />
      <Frage>Was steht in der Zeile?</Frage>
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><code>[Weighted]</code> im Kopf: gewichtet gerechnet.</li>
        <li><code>chi2(7) = …</code>: Chi-Quadrat. Die 7 sind die Freiheitsgrade: (Zahl der Zeilen − 1) × (Zahl der Spalten − 1), hier (8 − 1) × (2 − 1).</li>
        <li><code>p</code> mit Sternen: der <Begriff id="p-wert">p-Wert</Begriff> aus Sitzung 5. Sehr kleine Werte schreibt R als „kleiner als 0.001“.</li>
        <li><code>V = …</code> und in Klammern die Einordnung von mariposa (small, medium, large).</li>
        <li><code>N</code>: die gewichtete Zahl der Befragten in der Tabelle.</li>
        <li><code>cramers_v()</code> im letzten Block ist ein zweiter Weg zu V: Hinter <code>V =</code> steht dasselbe V wie in der Zeile von <code>chi_square()</code>, nur ohne Chi-Quadrat.</li>
      </ul>
      <Frage>Was sagt p, was sagt V?</Frage>
      <p>p sagt, wie oft ein mindestens so großer Abstand in einer Welt ohne Zusammenhang vorkäme. V sagt, wie stark der Zusammenhang ist. Bei fast 2.800 Befragten wird auch ein schwacher Zusammenhang <Begriff id="signifikanzniveau">signifikant</Begriff>; darum gehört V immer dazu.</p>
      <InShort>Ein Bericht über einen Zusammenhang zweier Merkmale mit Kategorien nennt Chi-Quadrat, p, V und N und schreibt „gewichtet“ dazu. Wo der Zusammenhang liegt, bei welchen Parteien die Zufriedenheit hoch oder niedrig ist, zeigen die Zeilenprozente (<a href="#u5">Übung 5</a>).</InShort>
      <Mixup>„p &lt; 0,001 heißt: Mit über 99,9 % Wahrscheinlichkeit gibt es einen Zusammenhang.“ Nein. p rechnet in der Welt ohne Zusammenhang und fragt, wie selten die Daten dort wären.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 3 (Aufgaben-Id a4): Je mehr, desto mehr? ---------- */
const W0 = ANFASSEN_WOLKE.personen, PR = ANFASSEN_PEARSON, PF = W0.find(p => p.name === ANFASSEN_PEARSON.person)!;
export function Verstehen4() {
  return <Abschnitt id="g4" n={3} href="#a4" titel="Je mehr, desto mehr?" frage="Sind Menschen, die mit ihrem Leben zufriedener sind, auch zufriedener mit der Demokratie?"
    ziel="an einem Streudiagramm Schritt für Schritt gebaut, was Pearson-r zählt (Abweichungen vom Mittelwert, ein Rechteck je Person, Summe der Rechtecke, Rahmen aus den Quadratsummen, erreicht ÷ höchstens möglich), gesehen, was r nicht sieht, und kannst r für die echten Befragten ablesen und einordnen."
    weg={[
      ['Schritt 1', '#a4-z', 'Zum Anfassen, Teil 1: das Streudiagramm und das Kreuz der Mittelwerte', 'k4-punktwolke'],
      ['Schritt 1', '#a4-z', 'Zum Anfassen, Teil 2: die Abweichungen einer Person von den Mittelwerten, in Jahren und Minuten', 'k4-pearson'],
      ['Schritt 1', '#a4-z', 'Zum Anfassen, Teil 3: das Rechteck einer Person, Abweichung × Abweichung; Gleichlauf und Gegenlauf', 'k4-pearson'],
      ['Schritt 1', '#a4-z', 'Zum Anfassen, Teil 4: die Summe der Rechtecke und der Rahmen aus den Quadratsummen', 'k4-pearson'],
      ['Schritt 1', '#a4-z', 'Zum Anfassen, Teil 5: r = erreicht ÷ höchstens möglich', 'k4-pearson'],
      ['Schritt 1', '#a4-z', 'Zum Anfassen, Teil 6: was r nicht sieht', 'k4-ausreisser'],
      ['Schritt 2', '#a4-2', 'das echte Streudiagramm und pearson_cor() lesen; Spearman, Tau-b und Gamma zum Vergleich', 'k4-ausgabe'],
      ['Schritt 3', '#a4-4', 'Ergebnis festhalten: r und die Stärke', 'k4-ausgabe'],
    ]}>

    <Card id="k4-punktwolke" title="Das Streudiagramm: jede Person ein Punkt" badge={<Bezug href="#a4-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Zwei Merkmale mit vielen Werten zeigt man als Punkte: Jede Person bekommt einen Punkt, links-rechts steht ihr Wert beim einen Merkmal, unten-oben beim anderen. Im Beispiel aus Schritt 1 sind es acht Personen mit ihrem Alter und den Minuten Nachrichten am Tag.</p>
      <Frage>Was liest du an der Wolke ab?</Frage>
      <p>Ob sie nach rechts ansteigt, abfällt oder flach liegt, und wie eng die Punkte beieinanderliegen. Im Beispiel steigt sie: Wer älter ist, sieht im Schnitt mehr Nachrichten. Ganz eng liegen die Punkte aber nicht.</p>
      <InShort>Ein <b><Begriff id="streudiagramm">Streudiagramm</Begriff></b> zeigt jede Person als Punkt mit ihren zwei Werten; zusammen ergeben die Punkte eine Wolke. Kurz gesagt: ein Bild davon, wie zwei Merkmale gemeinsam verteilt sind. In Sitzung 9 legst du eine Gerade durch genau solche Wolken.</InShort>
      <Mixup>Ein Punkt ist eine Person, keine Gruppe und kein Mittelwert. Liegen viele Personen auf demselben Wert, liegen auch ihre Punkte übereinander; darum streut R sie in Aufgabe 3, Schritt 2 leicht.</Mixup>
    </Card>

    <Card id="k4-pearson" title="Formel lesen lernen: Pearson-r" badge={<Bezug href="#a4-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">{`In Teil 1 hast du die Personen angetippt, die bei beiden Merkmalen auf derselben Seite des Mittelwerts liegen: rechts oben oder links unten vom Kreuz, in den Plus-Feldern. Das ist Gleichlauf; links oben und rechts unten, in den Minus-Feldern, ist Gegenlauf. Im Beispiel liegen ${W0.filter(p => (p.x - ANFASSEN_WOLKE.mx) * (p.y - ANFASSEN_WOLKE.my) > 0).length} von 8 im Gleichlauf. Aber nicht jede Person zählt gleich viel.`}</p>
      <Frage>Wie weit liegt eine Person vom Kreuz entfernt?</Frage>
      <p>Jede Person hat zwei <Begriff id="abweichung">Abweichungen</Begriff>: wie weit sie beim einen Merkmal von seinem <Begriff id="mittelwert">Mittelwert</Begriff> entfernt ist und wie weit beim anderen. Eine Abweichung ist <b>Wert minus Mittelwert</b>, wie an der Wippe aus Sitzung 3: positiv, wenn die Person über dem Mittelwert liegt (rechts vom Kreuz oder darüber), negativ, wenn sie darunter liegt. Im Bild sind die beiden Abweichungen Pfeile vom Kreuz zur Person.</p>
      <Frage>Was misst das Rechteck?</Frage>
      <p>Die beiden Abweichungen sind die Seiten eines Rechtecks zwischen Kreuz und Person: <b>Rechteck = Abweichung beim einen Merkmal × Abweichung beim anderen</b>. Im Gleichlauf sind beide Seiten positiv oder beide negativ, und minus mal minus gibt plus: Das Rechteck zählt plus (grün). Im Gegenlauf ist eine Seite negativ: Es zählt minus (rot). Die Fläche ist das Gewicht. Wer bei beidem weit weg liegt, zählt viel; wer nahe am Kreuz liegt, kaum.</p>
      <Frage>Ist die Summe der Rechtecke viel?</Frage>
      <p>Die Summe der Rechtecke, grün minus rot, sagt, wie viel Gleichlauf erreicht ist. Ob das viel ist, hängt an den Einheiten: In Stunden statt Minuten gerechnet würde dieselbe Summe 60-mal kleiner, obwohl sich an den Personen nichts ändert. Ihr fehlt ein Vergleich: Wie viel Gleichlauf wäre höchstens möglich?</p>
      <Frage>Wie viel Gleichlauf wäre höchstens möglich?</Frage>
      <p>Mit sich selbst läuft jedes Merkmal perfekt gleich: Abweichung mal dieselbe Abweichung ergibt ein Quadrat, und das ist nie negativ. Alle Quadrate eines Merkmals zusammen heißen seine <Begriff id="quadratsumme">Quadratsumme</Begriff>. Die Wurzel aus Quadratsumme mal Quadratsumme ist der Rahmen: Größer als er kann die Summe der Rechtecke nie werden. Die Wurzel bringt dabei die Einheit zurück; aus Jahren mal Jahren und Minuten mal Minuten wird wieder Jahre mal Minuten.</p>
      <p className="hilfe-zeile">r = Summe der Rechtecke ÷ √(Quadratsumme beim einen Merkmal × Quadratsumme beim anderen) = erreicht ÷ höchstens möglich</p>
      <p>Bei +1 ist der Rahmen voll: perfekter Gleichlauf, alle Punkte liegen auf einer steigenden Geraden. Bei −1 perfekter Gegenlauf, bei 0 heben sich Gleichlauf und Gegenlauf auf. Oben und unten stehen dieselben Einheiten, sie kürzen sich weg; darum ist r gleich, ob man in Minuten oder Stunden misst. Im Lehrbuch steht dasselbe in Zeichen: r = Σ(x − x̄)(y − ȳ) ÷ √(Σ(x − x̄)² × Σ(y − ȳ)²). Σ heißt „Summe über alle Personen“; oben stehen die Rechtecke, unten die Quadrate.</p>
      <MoreDetail summary="Zum Nachlesen nach Teil 5 von Schritt 1: die Rechnung im Beispiel">
        <p>{`Person F ist ${PF.x} Jahre alt und sieht ${PF.y} Minuten Nachrichten am Tag; die Mittelwerte sind ${de(ANFASSEN_WOLKE.mx, 0)} Jahre und ${de(PR.quellenF.minuten.mittel, 1)} Minuten. Ihre Abweichungen: ${de(PR.quellenF.alter.abweichung, 0)} Jahre und ${de(PR.quellenF.minuten.abweichung, 1)} Minuten. Ihr Rechteck: ${de(PR.quellenF.alter.abweichung, 0)} × ${de(PR.quellenF.minuten.abweichung, 1)} = ${de(PR.rechteckF, 0)}. Alle acht Rechtecke zusammen: grün ${de(PR.gruen, 1)} minus rot ${de(PR.rot, 1)} = ${de(PR.summe, 0)}. Die Quadratsummen: ${de(PR.qsAlter, 0)} beim Alter, ${de(PR.qsMinuten, 2)} bei den Minuten; der Rahmen √(${de(PR.qsAlter, 0)} × ${de(PR.qsMinuten, 2)}) ≈ ${de(PR.rahmen, 0)}. r = ${de(PR.summe, 0)} ÷ ${de(PR.rahmen, 0)} ≈ ${de(PR.r, 2)}.`}</p>
      </MoreDetail>
      <MoreDetail summary="Eine gleichwertige zweite Lesart: z-Werte">
        <p>Teilt man jede Abweichung durch die <Begriff id="standardabweichung">Standardabweichung</Begriff> ihres Merkmals (das halbe Band aus Sitzung 4), hat sie keine Einheit mehr. Eine solche Abweichung heißt <Begriff id="z-wert">z-Wert</Begriff>: wie viele Standardabweichungen jemand über oder unter dem Mittelwert liegt. Mit z-Werten ist r die Summe der Produkte z mal z, geteilt durch die Zahl der Personen minus 1, also ungefähr das durchschnittliche Produkt. Es kommt genau dasselbe r heraus. Für diese Aufgabe brauchst du die Lesart nicht.</p>
      </MoreDetail>
      <p>Ein zweites Beispiel mit acht Befragten, Alter und Minuten für einen Fragebogen: Fast alle liegen in Plus-Feldern, r ist fast 1.</p>
      <PointLab />
      <InShort><b><Begriff id="pearson">Pearson-r</Begriff></b> misst, wie eng Punkte an einer steigenden oder fallenden Geraden liegen, von −1 bis +1. Kurz gesagt: erreichter Gleichlauf geteilt durch den höchstens möglichen. Es zählt nicht Personen, sondern Rechtecke: wie stark die Rechtecke im Gleichlauf die im Gegenlauf überwiegen, gemessen am Rahmen aus den Quadratsummen. Plus heißt steigend, minus fallend. Für die Stärke gilt die <Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff> wie bei V: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark.</InShort>
      <Mixup>„r = 0,7 heißt: Ältere sehen 70 % mehr Nachrichten.“ r ist keine Prozentzahl und keine Steigung. Es sagt nur, wie eng die Punkte an einer Geraden liegen.</Mixup>
    </Card>

    <Card id="k4-ausreisser" title="Was r nicht sieht: Ausreißer und Bögen" badge={<Bezug href="#a4-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">In Teil 6 hast du eine einzige Person weit hinausgezogen, und r ist deutlich kleiner geworden. Ein Punkt weit draußen spannt ein riesiges Rechteck auf; liegt es in einem Minus-Feld, zieht es r nach unten.</p>
      <Frage>Und warum sieht r keinen Bogen?</Frage>
      <p>Steigt etwas erst an und fällt dann wieder (ein Bogen wie ein umgedrehtes U), liegen die Punkte links und rechts unten, in der Mitte oben. Plus- und Minus-Rechtecke heben sich auf, und r liegt nahe 0 (im Lehrbuch-Bild am Ende von Schritt 1 ist r beim Bogen genau 0), obwohl der Zusammenhang deutlich ist.</p>
      <InShort>Pearson-r misst nur <Begriff id="linear">lineare</Begriff> Zusammenhänge, bei denen die Punkte grob einer Geraden folgen. Bei einem <Begriff id="nichtlinear">nichtlinearen</Begriff> Verlauf kann r nahe 0 liegen, und ein einzelner <Begriff id="ausreisser">Ausreißer</Begriff> kann r stark verändern. Darum schaust du vor jedem r ins Streudiagramm.</InShort>
      <Mixup>„r = 0 heißt: kein Zusammenhang.“ r = 0 heißt nur: kein linearer. Mit Ausreißern oder bei einem Bogen kann trotzdem einer da sein. Und ein kleines r kann auch heißen: Die Punkte streuen breit um eine Gerade. Was man dann rechnet, zeigt Übung 2.</Mixup>
    </Card>

    <Card id="k4-ausgabe" title="Die Zeile von pearson_cor() lesen" badge={<><Bezug href="#a4-2">zu Schritt 2</Bezug><Bezug href="#a4-4">zu Schritt 3</Bezug></>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Lebenszufriedenheit hat elf Ausprägungen von 0 bis 10, die man wie Zahlen mit gleichen Abständen behandeln darf; die umgepolte Zufriedenheit mit der Demokratie behandelst du ebenso. Für zwei <Begriff id="metrisch">metrische</Begriff> Variablen passt Pearson-r.</p>
      <Code k="a4d" />
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li>Oben polt die Vorlage um: <code>rec(ps03, rules = "rev")</code> dreht die Codes, danach heißt ein höherer Code „zufriedener“ (<Begriff id="umpolen">umpolen</Begriff>). Ohne Umpolen dreht sich das Vorzeichen von r, der Zusammenhang bliebe derselbe.</li>
        <li>Dann das Bild, mit <code>zufriedenheit</code> wie in der Vorlage oben gebildet: <code>drop_na(ls01, zufriedenheit)</code> lässt alle weg, denen eine der beiden Angaben fehlt; <code>ggplot(aes(x = ls01, y = zufriedenheit))</code> legt die Lebenszufriedenheit nach rechts und die Zufriedenheit nach oben; <code>geom_jitter(alpha = 0.2)</code> streut die Punkte leicht und macht sie durchscheinend, weil sonst viele übereinanderliegen. Das Bild zeigt alle Befragten ohne Gewicht.</li>
        <li><code>pearson_cor()</code> bekommt die zwei Variablen und das Gewicht.</li>
        <li>Die Ausgabe von <code>pearson_cor()</code> ist eine Zeile: <code>r = …</code>, dahinter p mit Sternen und N, die gewichtete Zahl der Befragten.</li>
      </ul>
      <Frage>Und die drei Blöcke darunter?</Frage>
      <p>Wer die Abstände zwischen den Antworten nicht als gleich behandeln will, nimmt ein Maß, das nur ihre Reihenfolge nutzt. Die Vorlage rechnet zum Schluss drei davon für dieselben Variablen: <code>spearman_rho()</code> für Spearman-ρ und <code>kendall_tau()</code> für Tau-b, beide ohne Gewicht, und <code>goodman_gamma()</code> für Gamma, gewichtet. Wie r zeigen sie mit dem Vorzeichen die Richtung und mit dem Betrag die Stärke. Wie sie rechnen, zeigen <a href="#a3">Übung 1</a> und <a href="#u2">Übung 2</a>.</p>
      <InShort>Ein Bericht über r nennt Richtung und Stärke in Worten, den Wert, „gewichtet“ und N. Und er behauptet keine Ursache: Dass ein Zusammenhang keine Ursache ist, kennst du aus Sitzung 5. Wie man prüft, ob etwas Drittes dahintersteckt, zeigt <a href="#u2">Übung 2</a>.</InShort>
      <Mixup>„r = 0,3 heißt: 30 % der Zufriedenheit kommen von der Lebenszufriedenheit.“ r ist kein Prozentanteil.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 1 (Aufgaben-Id a3): Gamma und Tau-b ---------- */
export function Verstehen3() {
  return <Abschnitt id="g3" n={4} name="Übung 1" marke="Ü1" href="#a3" titel="Gamma und Tau-b: Wirtschaftslage und Demokratie" frage="Sind Menschen, die die Wirtschaftslage in Deutschland schlechter einschätzen, unzufriedener mit der Demokratie?"
    ziel="zu zwei ordinalen Variablen Gamma und Tau-b gerechnet, kannst Stärke und Richtung in einem Satz sagen und erklären, warum die beiden Maße verschieden groß ausfallen."
    weg={[
      ['Schritt 1', '#a3-p', 'Erst festlegen: Welches Vorzeichen erwartest du?', 'k3-richtung'],
      ['Schritt 2', '#a3-1', 'höher soll „zufriedener“ heißen: umpolen', 'k3-umpolen'],
      ['Schritt 3', '#a3-m', 'Welches Maß passt? Das niedrigere Skalenniveau entscheidet', 'k5-baum'],
      ['Schritt 4', '#a3-z', 'Zum Anfassen: Paare einordnen, Gamma und Tau-b an sechs Personen', 'k3-paare'],
      ['Schritt 5', '#a3-2', 'die Formeln und die Ausgabe lesen', 'k3-formel'],
      ['Schritt 6', '#a3-4', 'Ergebnis festhalten: zwei Zahlen, Richtung, Stärke, warum Gamma größer', 'k3-richtung'],
    ]}>

    <Card id="k3-umpolen" title="Umpolen: damit höher „zufriedener“ heißt" badge={<Bezug href="#a3-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Richtung eines Zusammenhangs kannst du nur lesen, wenn klar ist, was ein höherer Code heißt. Im Datensatz heißt bei <code>ps03</code> die 1 „sehr zufrieden“ und die 6 „sehr unzufrieden“. Ein höherer Code heißt also: unzufriedener. Schritt 2 dreht das um.</p>
      <Code k="a3a" />
      <Frage>Was macht <code>rules = "rev"</code>?</Frage>
      <p><code>rec(ps03, rules = "rev")</code> dreht die Reihenfolge der Codes um: Aus 1 wird 6, aus 6 wird 1, und die Wörter wandern mit. <code>mutate()</code> legt das Ergebnis als neue Variable <code>zufriedenheit</code> ab; mit <code>allbus &lt;- </code> davor bleibt sie im Datensatz. Die Kontrolle mit <code>frequency()</code> zeigt, ob es geklappt hat: Bei Code 6 muss jetzt SEHR ZUFRIEDEN stehen.</p>
      <Frage>Und warum bleibt <code>ep01</code>, wie es ist?</Frage>
      <p>Dann heißt ein höherer Code bei den beiden Variablen Verschiedenes: bei <code>zufriedenheit</code> „zufriedener“, bei <code>ep01</code> „schlechter eingeschätzt“. Genau das brauchst du für die Festlegung in Schritt 1 und fürs Deuten in Schritt 6 (<a href="#k3-richtung">Richtung</a>).</p>
      <Frage>Warum steht das Umpolen in den späteren Vorlagen noch einmal?</Frage>
      <p>Jede Vorlage soll auch für sich allein laufen, etwa in RStudio nach einem Neustart. Im Journal schadet die Wiederholung nicht: Die Variable wird einfach noch einmal gleich gebildet. Fehlt sie, meldet R „Column `zufriedenheit` doesn't exist“; dann führst du zuerst den Block mit <code>mutate()</code> aus.</p>
      <InShort><b><Begriff id="umpolen">Umpolen</Begriff></b> dreht die Codes einer Variable um (kennst du aus Aufgabe 3). Man polt meist so, dass ein höherer Code „mehr“ oder „besser“ heißt; dann fallen Sätze über das Vorzeichen leichter.</InShort>
      <Mixup>Umpolen ändert nicht, was jemand geantwortet hat. Wer „sehr zufrieden“ gesagt hat, steht danach bei Code 6 statt bei Code 1.</Mixup>
    </Card>

    <Card id="k3-paare" title="Gleichlauf-Paar oder Gegenlauf-Paar?" badge={<Bezug href="#a3-z">zu Schritt 4 und 5</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Gamma und Tau-b vergleichen Paare von Befragten. Zum Beispiel fünf Befragte, A bis E. Jede Person stuft ihre Schicht ein (1 Unterschicht, 2 Arbeiterschicht, 3 Mittelschicht, 4 obere Mittelschicht) und ihre Gesundheit (1 schlecht, 2 weniger gut, 3 zufriedenstellend, 4 gut). A: Schicht 1, Gesundheit 1. B: 2 und 3. C: 3 und 2. D: 3 und 4. E: 4 und 3. Klick dich durch die zehn Paare.</p>
      <PaareZeigen />
      <Frage>Woran erkennst du, wie ein Paar einzuordnen ist?</Frage>
      <p>Vergleiche zuerst die Schicht: Wer liegt höher? Hat diese Person auch die bessere Gesundheit, ist es ein Gleichlauf-Paar (Fachbegriff: <Begriff id="konkordanz">konkordant</Begriff>), sonst ein Gegenlauf-Paar (diskordant). Liegen beide bei einem Merkmal gleich, ist das ein Gleichstand (Fachbegriff: <Begriff id="bindung">Bindung</Begriff>); das Paar entscheidet dann nichts.</p>
      <InShort>Gamma und Tau-b vergleichen Paare von Befragten. <b>Gleichlauf-Paar</b> (konkordant): Wer bei einem Merkmal höher liegt, liegt auch beim anderen höher. <b>Gegenlauf-Paar</b> (diskordant): umgekehrt. <b>Gleichstand</b> (Bindung): Beide liegen bei mindestens einem Merkmal gleich hoch.</InShort>
      <p>In Schritt 4 ordnest du die Paare an sechs anderen Personen selbst ein, zeichnest Gamma ein, verschiebst Personen und siehst am Ende die Kreuztabelle, mit der Lehrbücher die Paare zählen.</p>
      <Mixup>„Gleichlauf-Paar“ heißt nicht „gleiche Werte“. B (2 und 3) und D (3 und 4) sind ein Gleichlauf-Paar, obwohl keine Zahl gleich ist: D liegt bei beiden höher.</Mixup>
    </Card>

    <Card id="k3-formel" title="Formel lesen lernen: Gamma und Tau-b" badge={<Bezug href="#a3-2">zu Schritt 5 und 6</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Aus den gezählten Paaren werden zwei Zahlen. Hier mit dem Endstand der fünf Befragten: 6 Gleichlauf-Paare, 2 Gegenlauf-Paare, 1 Gleichstand bei der Schicht, 1 bei der Gesundheit.</p>
      <GammaBricks />
      <p className="hilfe-zeile">Gamma = (Gleichlauf − Gegenlauf) ÷ (Gleichlauf + Gegenlauf), immer so, nicht nur im Beispiel.<br />Tau-b = derselbe Überschuss ÷ √(Paare, die sich im einen Merkmal unterscheiden × Paare, die sich im anderen unterscheiden), gebaut wie r.</p>
      <Frage>In einer Tabelle gibt es 30 Gleichlauf-Paare und 10 Gegenlauf-Paare, dazu 20 Paare mit Gleichstand. Wie groß ist Gamma?</Frage>
      <p>(30 − 10) / (30 + 10) = 0,5. Die 20 Gleichstände spielen für Gamma keine Rolle; Tau-b wäre kleiner.</p>
      <InShort><b><Begriff id="gamma">Gamma</Begriff></b> (Fachbegriff: Goodman-Kruskal-Gamma) und <b><Begriff id="tau-b">Tau-b</Begriff></b> (Kendall-Tau-b) reichen von −1 bis +1. Gamma lässt Gleichstände (Bindungen) weg, Tau-b zählt sie im Nenner mit. Darum ist Tau-b dem Betrag nach nie größer als Gamma, meist deutlich kleiner.</InShort>
      <MoreDetail summary="Echte Zahlen und warum Bindungen so wichtig sind">
        <p>Bei Variablen mit wenigen Ausprägungen haben sehr viele Paare einen Gleichstand, eine Bindung: Von Tausenden Befragten mit „Mittelschicht“ liegt jedes Paar bei der Schicht gleich auf. Gamma übergeht all diese Paare und fällt deshalb groß aus.</p>
        <p>Im ALLBUS hängen Schicht und Gesundheit so zusammen: Gamma 0,36 (gewichtet), Tau-b 0,24 (ohne Gewicht), wenn die Gesundheit so gepolt ist, dass ein höherer Code „besser“ heißt (warum das fürs Vorzeichen wichtig ist, zeigt <a href="#k3-richtung">die Karte zur Richtung</a>). Unter denen, die sich der Unterschicht zurechnen, beurteilen 22,9 % ihre Gesundheit als gut oder sehr gut, in der Arbeiterschicht 45,3 %, in der Mittelschicht 58,9 %, in der oberen Mittelschicht 76,8 %, in der Oberschicht 72,6 % (alle Anteile gewichtet; die Oberschicht zählt gewichtet nur 62). Spearman-ρ passt ebenfalls zu geordneten Stufen; es kommt in Übung 2.</p>
        <LayerStack />
      </MoreDetail>
      <Frage>Was steht in der Vorlage von Schritt 5, und wie liest du die Ausgabe?</Frage>
      <Code k="a3b" />
      <p>Oben polt die Vorlage noch einmal um wie in Schritt 2. Dann rechnet <code>goodman_gamma()</code> Gamma und <code>kendall_tau()</code> Tau-b, beide mit denselben zwei Variablen. Die Ausgabe hat zwei Blöcke: zuerst „Goodman-Kruskal Gamma“ mit <code>gamma = …</code>, darunter „Kendall's Tau“ mit <code>tau = …</code>. Wie so ein Block aufgebaut ist, zeigt <a href="#r2">„Ein Zusammenhangsmaß in R“</a>.</p>
      <Frage>Warum hat nur Gamma ein Gewicht?</Frage>
      <p><code>kendall_tau()</code> rundet jedes Gewicht auf eine ganze Zahl, wie SPSS. Im ALLBUS liegen die Gewichte zwischen 0,50 und 1,25; gerundet ist jedes 1, und alle zählen gleich viel. Mit <code>weights = wghtpew</code> käme dieselbe Zahl heraus, dazu die Meldung „The weights have no effect“. Im Bericht schreibst du darum: Gamma gewichtet, Tau-b ohne Gewicht.</p>
      <MoreDetail summary="Gamma braucht eine sinnvolle Reihenfolge">
        <p>Bei nominalen Merkmalen ist jede Reihenfolge willkürlich, und Gamma hängt davon ab. Beispiel Konfession und Gesundheit (gewichtet): In der Reihenfolge evangelisch, katholisch, andere, keine ist Gamma 0,04; in der Reihenfolge keine, evangelisch, katholisch, andere 0,01; in der Reihenfolge katholisch, keine, andere, evangelisch −0,03. Cramér-V bleibt in allen drei Fällen 0,045. Darum gilt: Gamma und Tau-b nur, wenn beide Merkmale eine Reihenfolge haben.</p>
      </MoreDetail>
      <Mixup>„Gamma ist größer, also ist Gamma besser.“ Gamma ist nur großzügiger, weil es die Gleichstände weglässt. Vergleiche nie Gamma des einen mit Tau-b des anderen Zusammenhangs.</Mixup>
    </Card>

    <Card id="k3-richtung" title="Richtung: Das Vorzeichen hängt an der Kodierung" badge={<Bezug href="#a3-4">zu Schritt 1, 5 und 6</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Ein Beispiel außerhalb der Aufgabe: Im Datensatz heißt bei der Gesundheit (<code>hs01</code>) die 1 „sehr gut“ und die 5 „schlecht“. Ein höherer Code ist also eine schlechtere Gesundheit. Bei der Schicht (<code>id02</code>) heißt ein höherer Code eine höhere Schicht.</p>
      <Frage>Ein Zusammenhangsmaß für Schicht und Gesundheit ist −0,36, mit der Gesundheit wie im Datensatz. Was heißt das?</Frage>
      <p>Je höher die Schicht, desto besser die Gesundheit. Ein höherer Schichtcode geht mit kleineren Gesundheitscodes zusammen, und klein heißt hier gut. Schalte die <Begriff id="kodieren">Kodierung</Begriff> um: Der Zusammenhang bleibt derselbe, nur das Vorzeichen dreht sich.</p>
      <RichtungNeutral />
      <InShort>Der <b>Betrag</b> sagt, wie stark ein Zusammenhang ist; das <b>Vorzeichen</b> sagt, in welche Richtung. Positiv: Höhere Codes gehen mit höheren Codes einher. Negativ: Höhere Codes gehen mit niedrigeren einher. Was „höher“ inhaltlich heißt, steht im <Begriff id="codebuch">Codebuch</Begriff>.</InShort>
      <Frage>Wie hilft dir das in Übung 1?</Frage>
      <p>Das Bild in Schritt 5 zeigt die Codes beider Variablen als Pfeile. Für die Festlegung in Schritt 1 und fürs Deuten in Schritt 6 übersetzt du das Vorzeichen so: Du schaust, ob ein höherer Code bei <code>ep01</code> (schlechter eingeschätzt) mit höheren oder niedrigeren Codes bei <code>zufriedenheit</code> zusammengeht, und sagst das in Worten. Das Bild zeigt beide Möglichkeiten.</p>
      <SignSchema />
      <p>Für die Stärke in Schritt 6 nimmst du den Betrag des Maßes, das du in Schritt 3 gewählt hast, und die Faustregel (<a href="#k2-staerke">Cramér-V als Effektstärke</a>); wie die beiden Zahlen zusammenhängen, steht in <a href="#k3-formel">der Karte zu Schritt 5</a>.</p>
      <Mixup>„Negativ heißt schwach.“ Nein: −0,42 ist ein stärkerer Zusammenhang als +0,30. Für die Stärke zählt der Betrag.</Mixup>
    </Card>
  </Abschnitt>;
}

/** Richtungsbild ohne Namen der Maße: k3-richtung ist vom Fenster der Festlegung aus erreichbar, also vor der Maßwahl (a3-mass). */
function RichtungNeutral() { return <Direction neutral />; }

/* ---------- Übung 2: Spearman und die Drittvariable ---------- */
export function VerstehenU2() {
  return <Abschnitt id="gu2" n={5} name="Übung 2" marke="Ü2" href="#u2" titel="Spearman und die Drittvariable" frage="Wie sieht der Zusammenhang aus Aufgabe 3 im Streudiagramm aus, was sagt Spearman-ρ dazu, und gilt er in West und Ost gleichermaßen?"
    ziel="das echte Streudiagramm angesehen, Spearman-ρ neben Pearson-r gelegt und mit dem Landesteil als Drittvariable geprüft, ob der Zusammenhang von etwas Drittem herrührt."
    weg={[
      ['Schritt 1', '#u2-p', 'Erst festlegen: Was wird aus dem Zusammenhang in West und Ost?', 'k4-dritt'],
      ['Schritt 2', '#a4-1', 'erst das Bild: das echte Streudiagramm', 'ku2-bild'],
      ['Schritt 3', '#u2-1', 'Spearman-ρ: Ränge statt Werte', 'ku2-rho'],
      ['Schritt 4', '#a4-3', 'die Drittvariable Landesteil prüfen', 'k4-dritt'],
      ['Schritt 5', '#u2-f', 'Ergebnis festhalten: ρ, West und Ost, ein Satz', 'k4-dritt'],
    ]}>

    <Card id="ku2-bild" title="Das echte Streudiagramm in R" badge={<Bezug href="#a4-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Dasselbe Bild wie in Aufgabe 3, Schritt 2: das Streudiagramm für alle Befragten. Bei so vielen Personen und so wenigen Ausprägungen braucht es zwei Kniffe.</p>
      <Code k="a4a" />
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li>Oben wird umgepolt wie in Aufgabe 3.</li>
        <li><code>drop_na(ls01, zufriedenheit)</code> lässt alle weg, denen bei einer der beiden Variablen die Angabe fehlt.</li>
        <li><code>aes(x = ls01, y = zufriedenheit)</code>: Lebenszufriedenheit nach rechts, Zufriedenheit mit der Demokratie nach oben.</li>
        <li><code>geom_jitter()</code> streut die Punkte leicht, weil sie sonst übereinanderliegen; <code>alpha = 0.2</code> macht sie durchscheinend, damit dichte Stellen dunkler wirken.</li>
      </ul>
      <InShort>Vor jedem r das Bild: Steigt die Wolke, fällt sie, folgt sie einem Bogen, gibt es Ausreißer? Die Grafik, die R zeichnet, zeigt alle Befragten ohne Gewicht; für einen ersten Blick reicht das.</InShort>
    </Card>

    <Card id="ku2-rho" title="Ausreißer und Ränge: Pearson oder Spearman?" badge={<Bezug href="#u2-1">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Brauchen ältere Befragte länger für den Fragebogen? Einzelne Fragebögen lagen wochenlang herum, also Zehntausende Minuten, während die Hälfte nach gut einer Stunde fertig war (<Begriff id="median">Median</Begriff> 65 Minuten). Mit allen <Begriff id="fall">Fällen</Begriff> ergibt Pearson-r 0,003 (gewichtet), Spearman-ρ 0,24. Nur mit Fällen bis 180 Minuten: r = 0,25, ρ = 0,27.</p>
      <OutlierRuler />
      <Frage>Mit allen Fällen: r = 0,003, ρ = 0,24. Welche Zahl beschreibt den Zusammenhang besser?</Frage>
      <p>ρ, weil einzelne Fälle mit Zehntausenden Minuten r verzerren. Ränge stört es nicht, wie weit ein <Begriff id="ausreisser">Ausreißer</Begriff> draußen liegt. Ohne Ausreißer liegt auch r bei 0,25.</p>
      <InShort><b><Begriff id="spearman">Spearman-ρ</Begriff></b> (gesprochen „rho“) ersetzt jede Antwort durch ihren Rang und rechnet dann wie Pearson-r. Kurz gesagt: Es zählt nur, wer vor wem liegt, nicht wie weit. Darum verträgt ρ Ausreißer und passt auch zu geordneten Kategorien.</InShort>
      <MoreDetail summary="ρ und das Gewicht">
        <p><code>spearman_rho()</code> rundet jedes Gewicht auf eine ganze Zahl, wie SPSS. Im ALLBUS ist jedes Gewicht gerundet 1. Mit <code>weights = wghtpew</code> kommt darum derselbe Wert heraus (hier 0,238), und R meldet „The weights have no effect“. Für Aussagen über Deutschland ist das eine kleine Einschränkung, die du im Bericht nennst.</p>
      </MoreDetail>
      <Mixup>„ρ ist immer besser als r.“ Nein: Ohne Ausreißer und bei einem linearen Verlauf nutzt r mehr Information, weil es die Abstände mitzählt.</Mixup>
    </Card>

    <Card id="k4-dritt" title="Zusammenhang ist keine Ursache: die Drittvariable" badge={<><Bezug href="#u2-p">zu Schritt 1</Bezug><Bezug href="#a4-3">zu Schritt 4 und 5</Bezug></>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Dass ein Zusammenhang keine <Begriff id="kausalitaet">Ursache</Begriff> ist, kennst du aus Sitzung 5. Neu ist, wie man eine <Begriff id="drittvariable">Drittvariable</Begriff> prüft. Wer privat das Internet nutzt, beurteilt die eigene Gesundheit deutlich öfter als gut oder sehr gut: 59,0 % gegen 24,0 % (gewichtet, Phi = 0,22). Macht das Internet gesund?</p>
      <ThirdVariable />
      <Frage>Wird der Unterschied zwischen Nutzern und Nicht-Nutzern innerhalb gleich alter Menschen größer oder kleiner?</Frage>
      <p>Kleiner: Er schrumpft von 35 auf 15 bis 19 Prozentpunkte. Das Alter erklärt einen Teil des Zusammenhangs.</p>
      <InShort>Eine <b>Drittvariable</b> kann zwei Merkmale zugleich beeinflussen. Fachbegriff: <b><Begriff id="confounding">Confounding</Begriff></b>; die Drittvariable heißt dann Störvariable (englisch Confounder), weil sie als gemeinsame Ursache dahinterstecken kann. Dann hängen beide zusammen, auch wenn das eine das andere gar nicht bewirkt. Prüfen kannst du das, indem du den Zusammenhang innerhalb der Kategorien der Drittvariable rechnest.</InShort>
      <MoreDetail summary="Schrumpft, bleibt, kehrt sich um">
        <p>Rechnet man innerhalb der Kategorien einer Drittvariable, kann der Zusammenhang bleiben (dann erklärt sie ihn nicht), schrumpfen (sie erklärt einen Teil), verschwinden oder sich sogar umkehren. Hier schrumpft er, verschwindet aber nicht.</p>
        <p>Ob der Rest eine Ursache ist, zeigt auch das nicht: Vielleicht nutzen Gesunde eher das Internet als umgekehrt. Ein Zusammenhangsmaß sagt nie, was was bewirkt.</p>
      </MoreDetail>
      <Frage>Wie prüft Schritt 4 den Landesteil?</Frage>
      <Code k="a4c" />
      <p>Genauso, nur mit r: <code>filter(eastwest == 1)</code> behält den Westen, und <code>pearson_cor()</code> rechnet r nur für diese Befragten. Für den Osten tauschst du im Journal die markierte 1 gegen 2. Dann legst du die zwei Werte neben den Wert für alle aus Schritt 3 und neben deine Festlegung aus Schritt 1: Bleibt der Zusammenhang etwa gleich, schrumpft er, verschwindet er oder kehrt er sich um?</p>
      <Frage>Und wo steht was für Schritt 5?</Frage>
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><b>ρ:</b> Schritt 3, die Zahl hinter <code>rho =</code> (<a href="#ku2-rho">Pearson oder Spearman?</a>).</li>
        <li><b>West und Ost:</b> Schritt 4, einmal mit 1 und einmal mit 2 an der markierten Stelle.</li>
        <li><b>Der Satz für einen Bericht:</b> Was in jeden Bericht über r gehört, steht bei Aufgabe 3 (<a href="#k4-ausgabe">Die Zeile von pearson_cor()</a>) und im Überblick (<a href="#k5-tabelle">Voraussetzungen und Eigenheiten</a>).</li>
      </ul>
      <Mixup>„Wenn der Zusammenhang schrumpft, war er falsch.“ Er war richtig gemessen. Er sagt nur etwas anderes, als man zuerst dachte.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 3: Welches Maß passt? ---------- */
export function VerstehenU3() {
  return <Abschnitt id="gu3" n={6} name="Übung 3" marke="Ü3" href="#u3" titel="Welches Maß passt?" frage="Welches Zusammenhangsmaß passt zu welchem Paar von Variablen, und warum liefern die Maße für dieselben Daten verschiedene Zahlen?"
    ziel="die Skalenniveautafel um die Zeile „welches Zusammenhangsmaß“ ergänzt und weißt, warum man Zusammenhänge nur mit demselben Maß vergleicht."
    weg={[
      ['Schritt 1', '#a3-5', 'Zum Anfassen, Teil 1: zu fünf Paaren das Maß wählen', 'k5-baum'],
      ['Schritt 1', '#a3-5', 'Zum Anfassen, Teil 2: dieselben Daten, fünf Maße', 'k5-vergleich'],
    ]}>

    <Card id="k5-baum" title="Das niedrigere Skalenniveau entscheidet" badge={<><Bezug href="#a3-5">zu Schritt 1</Bezug><Bezug href="#a3-m">zu Übung 1, Schritt 3</Bezug></>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <MeasureTree />
        <p>Die Skalenniveautafel aus Sitzung 2 bekommt damit eine Zeile: welches Zusammenhangsmaß. Nominal: Cramér-V, bei zwei mal zwei Kategorien Phi. Ordinal: Gamma, Tau-b oder Spearman-ρ. Metrisch: Pearson-r, bei Ausreißern Spearman-ρ.</p>
        <InShort>Zähl zuerst nicht die Werte, sondern frag nach der Reihenfolge und den Abständen beider Variablen. Das niedrigere Skalenniveau entscheidet, welches Maß passt. Ein Maß für ein höheres Niveau darfst du nicht nehmen; eins für ein niedrigeres geht, verschenkt aber Information.</InShort>
    </Card>

    <Card id="k5-vergleich" title="Dieselben Daten, verschiedene Maße" badge={<Bezug href="#a3-5">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
        <p className="lead">Für dieselben zwei Variablen liefern verschiedene Maße verschiedene Zahlen. Schicht und Gesundheit (Gesundheit so gepolt, dass höher „besser“ heißt): Gamma 0,36 (gewichtet), Tau-b 0,24 (ohne Gewicht). Konfession und Region (gewichtet): Phi 0,33 für „keine Konfession ja/nein“, Cramér-V 0,34 für vier Konfessionsgruppen.</p>
        <Frage>Warum kommen verschiedene Zahlen heraus?</Frage>
        <p>Weil die Maße Verschiedenes messen: Gamma übergeht die Bindungen, Tau-b zählt sie mit, V und Phi schauen auf den Abstand von „kein Zusammenhang“, r auf einen linearen Zusammenhang, ρ auf Ränge. In Teil 2 von Schritt 1 siehst du, nach deinen Ergebnissen aus Übung 1, fünf Maße für Zufriedenheit und Wirtschaftslage nebeneinander.</p>
        <InShort>Für dieselben Daten liefern die Maße verschiedene Zahlen, weil sie Verschiedenes messen. Vergleiche Zusammenhänge darum nur mit demselben Maß; V hat zudem kein Vorzeichen.</InShort>
        <Mixup>„Der eine Zusammenhang hat ein größeres Gamma als der andere ein V, also ist er stärker.“ Gamma und V sind verschiedene Maßstäbe; so lässt sich das nicht vergleichen.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 4: In die Landesteile schauen ---------- */
export function VerstehenU4() {
  return <Abschnitt id="gu4" n={7} name="Übung 4" marke="Ü4" href="#u4" titel="In die Landesteile schauen" frage="Wie zufrieden sind die Menschen in West und Ost, und warum ändert das Gewicht innerhalb eines Landesteils fast nichts?"
    ziel="den Anteil der Zufriedenen je Landesteil abgelesen und kannst erklären, warum das Gewicht erst wirkt, wenn West und Ost zusammengezählt werden."
    weg={[
      ['Schritt 1', '#a1-2', 'ein Landesteil: filter() und zwei markierte Stellen', 'k1-landesteil'],
      ['Schritt 2', '#u4-f', 'Ergebnis festhalten: Osten und Westen', 'k1-landesteil'],
    ]}>

    <Card id="k1-landesteil" title="Ein Landesteil: filter() und zwei markierte Stellen" badge={<Bezug href="#a1-2">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Schritt 1 rechnet dieselben zwei Tabellen wie Aufgabe 1, Schritt 2, aber nur für einen Landesteil.</p>
      <Code k="a1b" />
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><code>filter(eastwest == 2)</code> behält nur die Befragten im Osten; 1 heißt Westen, 2 Osten. Das doppelte Gleichheitszeichen fragt „ist gleich?“.</li>
        <li>Die Kette steht zweimal da, erst ohne und dann mit Gewicht. Darum gibt es zwei markierte Stellen, und beide müssen gleich sein.</li>
        <li>Für den Westen tauschst du im Journal beide markierten Stellen gegen 1 und führst den Block noch einmal aus.</li>
      </ul>
      <Frage>Warum ändert das Gewicht innerhalb eines Landesteils fast nichts?</Frage>
      <p>Im Osten haben alle fast dasselbe Gewicht, im Westen ebenso. Ob jede Person 1 oder 0,53 zählt, ändert den Anteil im Osten darum kaum. Beim Beispiel Konfession gehören im Osten 77,4 % ohne und 77,5 % mit Gewicht keiner Religionsgemeinschaft an. Gewichtung wirkt erst, wenn man West und Ost zusammenzählt, weil sich dann das Mischungsverhältnis ändert.</p>
      <InShort>Für einen Vergleich West gegen Ost brauchst du das Gewicht nicht; für eine Zahl über ganz Deutschland schon.</InShort>
      <Mixup><code>weights = wghtpew</code> und <code>filter()</code>. Das Gewicht ändert, wie viel jede Person zählt; alle bleiben drin. <code>filter()</code> ändert, wer überhaupt mitzählt.</Mixup>
    </Card>

  </Abschnitt>;
}

/* ---------- Übung 5: Die Parteien vergleichen ---------- */
export function VerstehenU5() {
  return <Abschnitt id="gu5" n={8} name="Übung 5" marke="Ü5" href="#u5" titel="Die Parteien vergleichen" frage="Bei welchen Parteien ist die Zufriedenheit mit der Demokratie hoch, bei welchen niedrig?"
    ziel="mit Zeilenprozenten gezeigt, wo der Zusammenhang aus Aufgabe 2 liegt, und weißt, was V über die Richtung sagt."
    weg={[
      ['Schritt 1', '#u5-p', 'Erst festlegen: Bei welcher Partei sind die wenigsten zufrieden?', 'k2-tabelle'],
      ['Schritt 2', '#a2-1', 'das Skalenniveau bestimmen', 'k2-niveau'],
      ['Schritt 3', '#a2-2', 'die Parteien vergleichen: zwei Kategorien, Kreuztabelle mit Zeilenprozenten', 'k2-tabelle'],
      ['Schritt 4', '#u5-f', 'Ergebnis festhalten: Prozente und Richtung', 'k2-tabelle'],
    ]}>

    <Card id="k2-niveau" title="Welches Maß? Erst das Skalenniveau" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Für jedes Skalenniveau gibt es eigene Zusammenhangsmaße. Darum fragt Schritt 2 zuerst, welches Skalenniveau die Wahlabsicht hat. Die drei Skalenniveaus kennst du aus Sitzung 2.</p>
      <Frage>Woran erkennst du das Skalenniveau?</Frage>
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><b><Begriff id="nominal">Nominal</Begriff>:</b> Kategorien ohne Reihenfolge. Hat der Familienstand eine Reihenfolge? Nein, also ist er nominal.</li>
        <li><b><Begriff id="ordinal">Ordinal</Begriff>:</b> Kategorien mit Reihenfolge, aber ohne gleiche Abstände, etwa das politische Interesse (sehr stark bis überhaupt nicht) oder der Schulabschluss (ohne bis Hochschulreife).</li>
        <li><b><Begriff id="metrisch">Metrisch</Begriff>:</b> Zahlen mit gleichen Abständen, etwa Alter in Jahren oder Arbeitsstunden pro Woche.</li>
      </ul>
      <Frage>Und die Wahlabsicht?</Frage>
      <p>Stell dieselbe Frage an die acht Antworten von <code>pv01</code>: Lässt sich eine Partei sinnvoll über oder unter einer anderen einordnen? Deine Antwort hältst du in Schritt 2 fest. Welches Maß dann passt, erfährst du in der Rückmeldung.</p>
      <InShort>Das <b><Begriff id="skalenniveau">Skalenniveau</Begriff></b> sagt, ob die Werte eine Reihenfolge haben und ob ihre Abstände gleich viel bedeuten. Erst fragst du nach der Reihenfolge, dann nach den Abständen. Bei zwei Variablen entscheidet das niedrigere Skalenniveau.</InShort>
    </Card>

    <Card id="k2-tabelle" title="Zwei Kategorien und Zeilenprozente" badge={<><Bezug href="#u5-p">zu Schritt 1</Bezug><Bezug href="#a2-2">zu Schritt 3</Bezug></>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Schritt 3 fasst die Zufriedenheit zu zwei Kategorien zusammen (<Begriff id="rekodieren">rekodieren</Begriff>) und vergleicht die Parteien in einer <Begriff id="kreuztabelle">Kreuztabelle</Begriff>. Beides kennst du aus Sitzung 5; neu ist nur das Gewicht.</p>
      <Code k="a2b" />
      <Frage>Was macht <code>rec()</code> hier?</Frage>
      <p><code>rules = "1:3=1 [zufrieden]; 4:6=0 [unzufrieden]; else=NA"</code> heißt: Die Codes 1 bis 3 werden zu 1 mit dem Label „zufrieden“, die Codes 4 bis 6 zu 0 mit dem Label „unzufrieden“, alles andere wird <code>NA</code>. <code>mutate()</code> legt das Ergebnis als neue Variable <code>zufrieden</code> ab, und <code>%&gt;%</code> reicht sie an <code>crosstab()</code> weiter.</p>
      <Frage>Wie liest du die Tabelle?</Frage>
      <p>Jede Wahlabsicht hat zwei Zeilen: oben die Anzahl (gewichtet, also Summe der Gewichte), darunter „row %“. In der Spalte „zufrieden“ steht in der Zeile „row %“, wie viel Prozent dieser Partei mindestens etwas zufrieden sind. Dass gewichtet wurde, steht im Kopf der Ausgabe: „Weights variable: wghtpew“.</p>
      <Frage>Warum Zeilenprozente?</Frage>
      <p>Die Wahlabsicht steht in den Zeilen; ihre Parteien vergleichst du. Zeilenprozente teilen jede Zeile durch ihre eigene Summe; so kannst du Parteien mit vielen und mit wenigen Wählenden nebeneinanderstellen.</p>
      <InShort><b><Begriff id="zeilenprozente">Zeilenprozente</Begriff></b> (<code>percentages = "row"</code>) sagen für jede Zeile, wie sie sich auf die Spalten aufteilt. Hier heißt das: je Partei der Anteil der Zufriedenen.</InShort>
      <Mixup>Die obere Zeile jeder Partei ist gewichtet keine Personenzahl, sondern eine Summe der Gewichte.</Mixup>
    </Card>

  </Abschnitt>;
}

/* ---------- Übung 6: Wiederholung „Sitzung 1 bis 6 verknüpfen“ (28.11.2026) ----------
   Verstehen ist jederzeit offen (Fallstricke 15): Offen steht nur, wo jedes Stück gebaut wurde. Die Zusammenfassung, die Fragen eines
   Schritts beantwortet, erscheint erst, wenn alle Fragen dieses Schritts richtig sind (useAufdecken). Keine Zahl aus den Fragen. */
function NachSchritt({ schritt, children }: { schritt: keyof typeof FRAGEN_WIEDERHOLUNG; children: ReactNode }) {
  const nr = schritt.slice(-1);
  return useAufdecken(FRAGEN_WIEDERHOLUNG[schritt])
    ? <>{children}</>
    : <p className="hilfe-zeile">Die Zusammenfassung erscheint, sobald in Übung 6 alle Fragen von Schritt {nr} richtig sind.</p>;
}

export function VerstehenU6() {
  return <Abschnitt id="gu6" n={9} name="Übung 6" marke="Ü6" href="#u6" titel="Wiederholung: Sitzung 1 bis 6 verknüpfen" frage="Welche Mitte, welche Prozentzahl, welches Verfahren passt wann, und was ist vor jeder Zahl schon entschieden?"
    ziel="Begriffe und Verfahren aus Sitzung 1 bis 6 auseinandergehalten und weißt, in welcher Sitzung du jedes noch einmal nachlesen kannst."
    weg={[
      ['Schritt 1', '#u6-1', 'eine Variable beschreiben: Mitte, Streuung, Prozentbasis', 'kw-beschreiben'],
      ['Schritt 2', '#u6-2', 'wer mitzählt, wie viel, in welche Richtung', 'kw-wer'],
      ['Schritt 3', '#u6-3', 'zwei Variablen: Verfahren wählen, Maße und p deuten', 'kw-zusammenhang'],
    ]}>

    <Card id="kw-beschreiben" title="Eine Variable beschreiben" badge={<Bezug href="#u6-1">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Welche Mitte, welche Streuung und welche Prozentzahl passen, hängt an zwei Fragen aus Sitzung 2: Haben die Antworten eine Reihenfolge? Bedeuten die Abstände zwischen ihnen überall gleich viel?</p>
      <Frage>Wo hast du was gebaut?</Frage>
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><b>Das <Begriff id="skalenniveau">Skalenniveau</Begriff>:</b> Sitzung 2, Aufgabe 1.</li>
        <li><b>Modus, Median und Mittelwert:</b> Sitzung 3, Aufgabe 1 und 3; die Mitte einer langen Dauer in Sitzung 3, Übung 3.</li>
        <li><b>Box und Band:</b> Sitzung 4, Aufgabe 2.</li>
        <li><b>Raw % und Valid %:</b> Sitzung 3, Aufgabe 2; Zeilenprozente und Prozentpunkte in Sitzung 5, Aufgabe 2 und Übung 2.</li>
      </ul>
      <NachSchritt schritt="u6-1">
        <table className="daten voll">
          <caption>Was zu welchem Skalenniveau passt</caption>
          <thead><tr><th scope="col">Skalenniveau</th><th scope="col" style={{ textAlign: 'left' }}>Mitte</th><th scope="col" style={{ textAlign: 'left' }}>Streuung</th><th scope="col" style={{ textAlign: 'left' }}>Beispiel</th></tr></thead>
          <tbody>
            <tr><th scope="row">nominal</th><td style={{ textAlign: 'left' }}>Modus</td><td style={{ textAlign: 'left' }}>keine</td><td style={{ textAlign: 'left' }}>Wahlabsicht, Erhebungsweg</td></tr>
            <tr><th scope="row">ordinal</th><td style={{ textAlign: 'left' }}>Modus, Median</td><td style={{ textAlign: 'left' }}>Box (Interquartilsabstand)</td><td style={{ textAlign: 'left' }}>Zufriedenheit mit der Demokratie</td></tr>
            <tr><th scope="row">metrisch</th><td style={{ textAlign: 'left' }}>Modus, Median, Mittelwert</td><td style={{ textAlign: 'left' }}>Box, Standardabweichung</td><td style={{ textAlign: 'left' }}>Arbeitsstunden, Alter</td></tr>
          </tbody>
        </table>
        <InShort>Ein Mittelwert setzt gleiche Abstände voraus. Ziehen wenige sehr hohe Werte, beschreiben <Begriff id="median">Median</Begriff> und <Begriff id="interquartilsabstand">Interquartilsabstand</Begriff> die Verteilung ehrlicher. Zu jeder Prozentzahl gehört ihre <Begriff id="prozentbasis">Prozentbasis</Begriff>: Wer sind die 100 %? Zwei Prozentzahlen vergleichst du in Prozentpunkten.</InShort>
      </NachSchritt>
    </Card>

    <Card id="kw-wer" title="Wer zählt mit, wie viel, in welche Richtung?" badge={<Bezug href="#u6-2">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Bevor eine Zahl entsteht, ist dreierlei entschieden. Gebaut hast du es in verschiedenen Sitzungen:</p>
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><b>Wer mitzählt:</b> <Begriff id="fehlende-werte">fehlende Werte</Begriff> und „nicht gefragt“ in Sitzung 1, Aufgabe 3; <code>drop_na()</code> und n in Sitzung 4, Aufgabe 1.</li>
        <li><b>Wie viel jede Person zählt:</b> das <Begriff id="gewichte">Gewicht</Begriff> in Aufgabe 1 und Übung 4 hier.</li>
        <li><b>Was ein höherer Code heißt:</b> die <Begriff id="polung">Polung</Begriff> in Sitzung 2, Aufgabe 1; Umpolen in Sitzung 5, Übung 4 und in Übung 1 hier.</li>
      </ul>
      <NachSchritt schritt="u6-2">
        <InShort>N schrumpft mit jeder Variable, die dazukommt: Es zählt nur, wer überall gültig geantwortet hat. Das Gewicht ändert, wie viel jemand zählt, nicht wer; es wirkt, wenn West und Ost zusammenkommen und sich unterscheiden. <Begriff id="umpolen">Umpolen</Begriff> dreht das Vorzeichen eines Zusammenhangs, nicht seine Stärke.</InShort>
        <Mixup>„Mit Gewicht fallen Befragte aus dem Osten heraus.“ Alle bleiben drin; sie zählen nur weniger als 1.</Mixup>
      </NachSchritt>
    </Card>

    <Card id="kw-zusammenhang" title="Zwei Variablen: Verfahren, Maß und p" badge={<Bezug href="#u6-3">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Für zwei Variablen hast du in Sitzung 5 die Kreuztabelle mit dem Chi-Quadrat-Test gebaut, in diesem Kapitel zwei Maße für die Stärke und in den Übungen weitere für geordnete Antworten.</p>
      <NachSchritt schritt="u6-3">
        <table className="daten voll">
          <caption>Welches Verfahren zu welchem Paar passt</caption>
          <thead><tr><th scope="col">niedrigeres Skalenniveau der beiden</th><th scope="col" style={{ textAlign: 'left' }}>Verfahren und Maß</th><th scope="col" style={{ textAlign: 'left' }}>gebaut in</th></tr></thead>
          <tbody>
            <tr><th scope="row">nominal</th><td style={{ textAlign: 'left' }}>Kreuztabelle mit Zeilenprozenten, Chi-Quadrat-Test, Cramér-V (0 bis 1)</td><td style={{ textAlign: 'left' }}>Sitzung 5; Aufgabe 2</td></tr>
            <tr><th scope="row">ordinal</th><td style={{ textAlign: 'left' }}>Gamma, Tau-b oder Spearman-ρ (−1 bis +1)</td><td style={{ textAlign: 'left' }}>Übung 1 und 2</td></tr>
            <tr><th scope="row">metrisch</th><td style={{ textAlign: 'left' }}>Streudiagramm, Pearson-r (−1 bis +1)</td><td style={{ textAlign: 'left' }}>Aufgabe 3</td></tr>
          </tbody>
        </table>
        <InShort>Ein Maß sagt, wie stark ein Zusammenhang ist; du legst V und r auf die <Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff>. Der <Begriff id="p-wert">p-Wert</Begriff> sagt, wie selten ein so großer Abstand in einer Welt ohne Zusammenhang wäre, ob du ihn zählst wie in Sitzung 5 oder R ihn rechnet.</InShort>
        <Mixup>„Signifikant heißt stark.“ Bei vielen Befragten wird auch ein schwacher Zusammenhang signifikant.</Mixup>
      </NachSchritt>
    </Card>
  </Abschnitt>;
}

/* ---------- Überblick ---------- */
export function Ueberblick() {
  return <section className="grund-block" id="g5" aria-labelledby="g5-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">✓</span>
      <div><div className="ueber">Überblick über alle Aufgaben</div><h4 id="g5-h">Maß wählen, Grenzen kennen</h4></div>
    </div>
    <p className="g-intro">Im Kern hast du gewichtet und zwei Zusammenhangsmaße gebaut, Cramér-V und Pearson-r; in den Übungen kommen Gamma, Tau-b und Spearman-ρ dazu. Hier steht, was jedes Maß braucht und was es nicht zeigt. Welches Maß zu welchem Skalenniveau passt, steht bei <a href="#gu3">Übung 3</a>.</p>
    <HeadingLevel.Provider value={5}>
      <Card id="k5-tabelle" title="Voraussetzungen und Eigenheiten" badge={<Badge>alle Maße</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <table className="daten voll">
          <caption className="sr-only">Voraussetzungen und Eigenheiten je Maß</caption>
          <thead><tr><th scope="col">Maß</th><th scope="col">braucht</th><th scope="col">Wertebereich</th><th scope="col">Richtung</th><th scope="col">in mariposa gewichtet</th><th scope="col">Vorsicht</th></tr></thead>
          <tbody>
            <tr><th scope="row">Cramér-V</th><td>nominal (oder mehr)</td><td>0 bis 1</td><td>nein</td><td>ja</td><td>Hängt auch von der Tabellengröße und den Gruppengrößen ab; Richtung aus den Prozenten lesen.</td></tr>
            <tr><th scope="row">Phi</th><td>zwei mal zwei Kategorien</td><td>0 bis 1; <code>phi()</code> in R zeigt ein Vorzeichen, −1 bis +1</td><td>nur über die Codes: welche Gruppen zusammen vorkommen</td><td>ja</td><td>Das Vorzeichen dreht sich, wenn man die Codes einer Variable tauscht; Stärke am Betrag lesen, die Gruppen an den Prozenten.</td></tr>
            <tr><th scope="row">Gamma</th><td>ordinal</td><td>−1 bis +1</td><td>ja</td><td>ja</td><td>Lässt Bindungen weg und fällt deshalb größer aus; nur mit sinnvoller Reihenfolge.</td></tr>
            <tr><th scope="row">Tau-b</th><td>ordinal</td><td>−1 bis +1</td><td>ja</td><td>mit dem ALLBUS-Gewicht wirkungslos: Es wird auf 1 gerundet</td><td>Zählt Bindungen mit; gut zum Einordnen der Stärke.</td></tr>
            <tr><th scope="row">Spearman-ρ</th><td>ordinal oder metrisch</td><td>−1 bis +1</td><td>ja</td><td>wie Tau-b</td><td>Robust gegen Ausreißer.</td></tr>
            <tr><th scope="row">Pearson-r</th><td>metrisch</td><td>−1 bis +1</td><td>ja</td><td>ja</td><td>Nur lineare Zusammenhänge; Ausreißer verzerren.</td></tr>
          </tbody>
        </table>
        <p className="box-notiz">Für alle gilt: Für Aussagen über Deutschland gewichtet rechnen, wo das Maß es zulässt, und dazuschreiben, ob gewichtet ist; n nennen; ein Zusammenhang ist keine Ursache.</p>
      </Card>

    </HeadingLevel.Provider>
  </section>;
}

/* ---------- Übung 7: Cramér-V für die große Umfrage (29.11.2026, bis dahin Teil 7 und 8 von Aufgabe 2, Schritt 1) ----------
   Ohne V und Einordnung von Tabelle B: Beides beantwortet die Übung selbst (Fallstricke 15). */
export function VerstehenU7() {
  return <Abschnitt id="gu7" n={10} name="Übung 7" marke="Ü7" href="#u7" titel="Cramér-V für die große Umfrage" frage="Wie stark hängen Region und Konfession in Tabelle B mit 2.000 Befragten zusammen?"
    ziel="Cramér-V ohne Vorbild in seine Formel eingesetzt und weißt, warum die Tabelle mit dem größeren Chi-Quadrat nicht die mit dem stärkeren Zusammenhang sein muss."
    weg={[
      ['Schritt 1', '#u7-z', 'Zum Anfassen, Teil 1: Cramér-V für Tabelle B einsetzen', 'ku7-formel'],
      ['Schritt 1', '#u7-z', 'Zum Anfassen, Teil 2: beide Tabellen nach der Faustregel einordnen', 'ku7-formel'],
    ]}>

    <Card id="ku7-formel" title="Dieselbe Formel, eine größere Tabelle" badge={<Bezug href="#u7-z">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die Formel kennst du aus Aufgabe 2, Teil 6. Für Tabelle B bleibt sie gleich; du suchst nur ihre Teile in einer anderen Tabelle.</p>
      <p className="hilfe-zeile">V = √(χ² ÷ (n × (k − 1)))</p>
      <Frage>Was ändert sich, was bleibt?</Frage>
      <ul className="k6-liste" style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><b>χ²</b> ist das Chi-Quadrat der Tabelle selbst. Es steht nicht in der Tabelle, sondern darunter, wie in Teil 3 von Aufgabe 2.</li>
        <li><b>n</b> sind alle Befragten dieser Tabelle: die Zahl unten rechts in der Zeile „alle“.</li>
        <li><b>k</b> hängt nur an der Form der Tabelle: die kleinere Zahl von Zeilen und Spalten, ohne „alle“. Die Zahl der Befragten spielt dafür keine Rolle.</li>
      </ul>
      <Frage>Warum kann eine Tabelle mit größerem Chi-Quadrat schwächer sein?</Frage>
      <p>Chi-Quadrat wächst mit der Zahl der Befragten, der Höchstwert n × (k − 1) auch. V vergleicht beide. Hat eine Tabelle zwanzigmal so viele Befragte, aber nicht zwanzigmal so viel Chi-Quadrat, erreicht sie einen kleineren Teil ihres Höchstwerts.</p>
      <InShort><b><Begriff id="cramers-v">Cramér-V</Begriff></b> macht Tabellen mit verschieden vielen Befragten vergleichbar. Wie stark ein V ist, liest du an der <Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff> ab: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark (für Tabellen mit zwei Zeilen oder zwei Spalten).</InShort>
      <Mixup>„Mehr Chi-Quadrat heißt stärker.“ Nein: Chi-Quadrat wächst mit der Zahl der Befragten. Für die Stärke steht V.</Mixup>
    </Card>

  </Abschnitt>;
}

/* ---------- Themen für den Reiter „Verstehen“ (Reihenfolge, Karten für die rechte Leiste) ---------- */
export const THEMEN: Thema[] = [
  { id: 'g1', n: '1', kurz: 'Aufgabe 1', titel: 'Wie zufrieden ist Deutschland mit der Demokratie?', minuten: 10, Inhalt: Verstehen1, aufgabe: 1,
    karten: [['k1-ost', 'Der Osten ist stärker vertreten'], ['k1-gewicht', 'Wie groß ist ein Gewicht?'], ['k1-mischung', 'Das Mischpult der Gewichtung'], ['k1-cum', 'Cum. % lesen'], ['k1-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g2', n: '2', kurz: 'Aufgabe 2', titel: 'Wie weit weg von „kein Zusammenhang“?', minuten: 12, Inhalt: Verstehen2, aufgabe: 2,
    karten: [['k2-erwartet', 'Ohne Zusammenhang'], ['k2-chi', 'Chi-Quadrat als Zahl'], ['k2-staerke', 'Cramér-V als Effektstärke'], ['k2-ausgabe', 'Die Zeile von chi_square()']] },
  { id: 'g4', n: '3', kurz: 'Aufgabe 3', titel: 'Je mehr, desto mehr?', minuten: 15, Inhalt: Verstehen4, zu: ['#a4', 'Aufgabe 3'],
    karten: [['k4-punktwolke', 'Das Streudiagramm'], ['k4-pearson', 'Pearson-r'], ['k4-ausreisser', 'Was r nicht sieht'], ['k4-ausgabe', 'Die Zeile von pearson_cor()']] },
  { id: 'g3', n: 'Ü1', kurz: 'Übung 1', titel: 'Gamma und Tau-b: Wirtschaftslage und Demokratie', minuten: 15, Inhalt: Verstehen3, zu: ['#a3', 'Übung 1'],
    karten: [['k3-umpolen', 'Umpolen'], ['k3-paare', 'Gleichlauf- oder Gegenlauf-Paar?'], ['k3-formel', 'Paare zählen: zwei Maße'], ['k3-richtung', 'Richtung und Vorzeichen']] },
  { id: 'gu2', n: 'Ü2', kurz: 'Übung 2', titel: 'Spearman und die Drittvariable', minuten: 12, Inhalt: VerstehenU2, zu: ['#u2', 'Übung 2'],
    karten: [['ku2-bild', 'Das echte Streudiagramm'], ['ku2-rho', 'Pearson oder Spearman?'], ['k4-dritt', 'Die Drittvariable']] },
  { id: 'gu3', n: 'Ü3', kurz: 'Übung 3', titel: 'Welches Maß passt?', minuten: 6, Inhalt: VerstehenU3, zu: ['#u3', 'Übung 3'],
    karten: [['k5-baum', 'Das niedrigere Skalenniveau entscheidet'], ['k5-vergleich', 'Dieselben Daten, verschiedene Maße']] },
  { id: 'gu4', n: 'Ü4', kurz: 'Übung 4', titel: 'In die Landesteile schauen', minuten: 5, Inhalt: VerstehenU4, zu: ['#u4', 'Übung 4'],
    karten: [['k1-landesteil', 'Ein Landesteil']] },
  { id: 'gu5', n: 'Ü5', kurz: 'Übung 5', titel: 'Die Parteien vergleichen', minuten: 8, Inhalt: VerstehenU5, zu: ['#u5', 'Übung 5'],
    karten: [['k2-niveau', 'Erst das Skalenniveau'], ['k2-tabelle', 'Zwei Kategorien und Zeilenprozente']] },
  { id: 'gu6', n: 'Ü6', kurz: 'Übung 6', titel: 'Wiederholung: Sitzung 1 bis 6 verknüpfen', minuten: 5, Inhalt: VerstehenU6, zu: ['#u6', 'Übung 6'],
    karten: [['kw-beschreiben', 'Eine Variable beschreiben'], ['kw-wer', 'Wer zählt mit?'], ['kw-zusammenhang', 'Zwei Variablen']] },
  { id: 'gu7', n: 'Ü7', kurz: 'Übung 7', titel: 'Cramér-V für die große Umfrage', minuten: 3, Inhalt: VerstehenU7, zu: ['#u7', 'Übung 7'],
    karten: [['ku7-formel', 'Dieselbe Formel, eine größere Tabelle']] },
  { id: 'vorweg', n: 'R', kurz: 'R lesen', titel: 'Werkzeug: R lesen', minuten: 10, Inhalt: Vorweg,
    karten: [['r1', 'Ein Gewicht als Argument'], ['r2', 'Ein Zusammenhangsmaß in R']] },
  { id: 'g5', n: '✓', kurz: 'Überblick', titel: 'Maß wählen, Grenzen kennen', minuten: 4, Inhalt: Ueberblick,
    karten: [['k5-tabelle', 'Voraussetzungen und Eigenheiten']] },
];

/* Bilder für die ausgebauten „?“-Fenster in den Aufgaben (Engine: denk(…, { bild: Name })).
   Nur Erklärbilder, die auch in „Verstehen“ stehen; keins zeigt Zahlen, nach denen die Aufgaben fragen. */
export const BILDER = {
  OstStichprobe, Gewicht: WeightBricks, Mischung: MixingDesk, Faustregel: StrengthRuler,
  GammaTau: GammaBricks, Richtung: RichtungNeutral, PunkteLabor: PointLab, Drittvariable: ThirdVariable,
};
