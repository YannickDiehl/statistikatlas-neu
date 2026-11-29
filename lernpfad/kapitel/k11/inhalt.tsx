// Kapitel 11 „Logistische Regression“, Reiter „Verstehen“: je Aufgabe und je Übung ein Abschnitt (Kursplan 26.11.2026): erklären, was in
// jedem Schritt passiert und warum. Die „Kurz überlegen“-Fragen der bisherigen Grundlagen sind hier rhetorische Fragen mit Antwort.
// Beispiele mit echten Zahlen kommen aus dem Smartphone-Modell (lm30 ~ age), damit keine Antwort der Aufgaben vorweggenommen wird.
// Verstehen ist jederzeit offen: Was ein Teil „Zum Anfassen“ löst (dass die Gerade über 100 % kommt, die Karten der drei Sprachen,
// dass derselbe Faktor verschieden viele Prozentpunkte bringt), steht nur zugeklappt („zum Nachlesen nach …“).
import { Card, InShort, Mixup, MoreDetail, Badge } from '@atlas/chapter/blocks/Card';
import { Begriff } from '@lernpfad/Begriff';
import { HeadingLevel } from '@atlas/chapter/blocks/level';
import { ReadR } from '@atlas/chapter/s11/ReadR';
import { Ceiling, LineOrCurve, ThreeLanguages, Translator, ZeroOneTower } from '@atlas/chapter/s11/figures/Topic1';
import { ExpBTable, Factor, FormulaLogit, FormulaPercent, LogitAndCurve, ReadOutput } from '@atlas/chapter/s11/figures/Topic2';
import { WayBack } from '@atlas/chapter/s11/figures/Topic3';
import { FormulaNull, HitRate, MinusTwoLL, WhichRegression } from '@atlas/chapter/s11/figures/Topic4';
import '@atlas/chapter/s11/s11.css';
import type { ComponentType, ReactNode } from 'react';
import { useAufdecken } from '@lernpfad/anfassen';
import { FRAGEN_WIEDERHOLUNG } from '@atlas/chapter/s11/content';
import type { Thema } from '../../react/typen';
import { ZweiSchritte } from './figuren';
import { Abschnitt, Bezug, Code, Frage } from '../../react/gemeinsam';

/* ---------- Werkzeug: R lesen (vor dem Überblick; Id „vorweg“ bleibt für Verweise) ---------- */
export function Vorweg() {
  return <section className="grund-block" id="vorweg" aria-labelledby="vorweg-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">R</span>
      <div><div className="ueber">Werkzeug, für alle Aufgaben</div><h4 id="vorweg-h">R lesen</h4></div>
    </div>
    <p className="g-intro">Aufgabe 2 und die Übungen schätzen ein Modell mit <code>logistic_regression()</code>; Übung 1 braucht dazu vier kleine Werkzeuge. Hier steht, wie du ein <Begriff id="logistische-regression">logistisches Modell</Begriff> in R liest. Alle Zahlen in diesem Kapitel sind <Begriff id="gewichte">gewichtet</Begriff> mit <code>wghtpew</code>, genau wie die Ausgabe deiner Vorlagen (kennst du aus Sitzung 6); darum steht unter N oft eine gewichtete Zahl. Jede Vorlage läuft für sich: Sie bildet die Variablen, die sie braucht, selbst. Steht im Kommentar „wie in Aufgabe 1“, kennst du diesen Teil schon.</p>
    <HeadingLevel.Provider value={5}><ReadR /></HeadingLevel.Provider>
  </section>;
}

/* ---------- Aufgabe 1 ---------- */
export function Verstehen1() {
  return <Abschnitt id="g1" n={1} titel="Wer will wählen gehen?" frage="Wie hängt die Absicht zu wählen damit zusammen, ob jemand Wählen für eine Bürgerpflicht hält?"
    ziel="an einem Beispiel gesehen, warum eine Gerade für Anteile scheitert, einen Anteil als Wahrscheinlichkeit, Chance und Logit geschrieben und für die echten Befragten die Anteile je Stufe und eine Chance bestimmt."
    weg={[
      ['Schritt 1', '#a1-z', 'zum Anfassen, Teil 1: eine Gerade durch drei Anteile verlängern', 'k1-gerade'],
      ['Schritt 1', '#a1-z', 'zum Anfassen, Teil 2: ein Anteil in drei Sprachen', 'k1-sprachen'],
      ['Schritt 2', '#a1-2', 'die Wahlabsicht als 0/1-Variable', 'k1-null-eins'],
      ['Schritt 2', '#a1-2', 'der Anteil je Stufe in der Kreuztabelle', 'k1-kreuz'],
      ['Schritt 3', '#a1-4', 'die Chance mit R als Taschenrechner', 'k1-sprachen'],
      ['Schritt 4', '#a1-5', 'Ergebnis festhalten: wo du was abliest', 'k1-ergebnis'],
    ]}>

    <Card id="k1-worum" title="Worum es geht: Wahlabsicht und Pflichtgefühl" badge={<Bezug href="#a1">zur Aufgabe</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die Aufgabe fragt nach zwei Dingen aus dem ALLBUS: ob jemand wählen würde, wenn am nächsten Sonntag Bundestagswahl wäre (<code>pv01</code>), und wie sehr jemand zustimmt, dass die Beteiligung an Wahlen eine Bürgerpflicht ist (<code>pe09</code>).</p>
      <Frage>Was ist an der Wahlabsicht anders als an den Variablen der letzten Sitzungen?</Frage>
      <p>Bisher hast du <Begriff id="variable">Variablen</Begriff> mit vielen Stufen erklärt, etwa die Lebenszufriedenheit von 0 bis 10. Solche Variablen behandelt man als <Begriff id="metrisch">metrisch</Begriff>. Die Wahlabsicht hat für diese Aufgabe nur zwei Antworten: wählen oder nicht wählen. Darum braucht diese Sitzung ein eigenes Verfahren, die <b><Begriff id="logistische-regression">logistische Regression</Begriff></b>. Aufgabe 1 zeigt, warum, Aufgabe 2 rechnet sie.</p>
      <MoreDetail summary="Zwei Dinge, die du über die Daten wissen solltest">
        <ul>
          <li>Die Frage zur Bürgerpflicht wurde nur einem Teil der Befragten gestellt, gut zwei Dritteln. Die übrigen haben <Begriff id="tnz">TNZ: SPLIT</Begriff> (kennst du aus Sitzung 1). Sie fehlen überall, wo <code>pe09</code> gebraucht wird.</li>
          <li>Es geht um die geäußerte Absicht, nicht um tatsächliches Wählen. Ob jemand am Wahltag wirklich hingeht, weiß der ALLBUS nicht.</li>
        </ul>
      </MoreDetail>
      <Mixup>Pflichtgefühl und Wahlabsicht für dieselbe Frage halten. Es sind zwei verschiedene Fragen; wie eng sie zusammenhängen, zeigt erst die Kreuztabelle in Schritt 2.</Mixup>
    </Card>

    <Card id="k1-gerade" title="Warum eine Gerade scheitert" badge={<Bezug href="#a1-z">zu Schritt 1, Teil 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Ein <Begriff id="relative-haeufigkeit">Anteil</Begriff> sagt, wie viele von allen etwas tun, etwa wie viele von 100 Ja sagen (kennst du aus Sitzung 3). Liest man ihn als <b><Begriff id="wahrscheinlichkeit">Wahrscheinlichkeit</Begriff></b>, heißt das: So oft tritt es auf lange Sicht ein. Kurz gesagt: 0,7 heißt, von 100 Fällen etwa 70. So hast du in Sitzung 5 gelesen, wie selten ein Unterschied ist: „in weniger als 5 von 100 Stichproben“.</p>
      <Frage>Was ist an einem Anteil besonders, wenn man eine Gerade hindurchlegt?</Frage>
      <p>Ein Anteil hat Grenzen: Weniger als keiner und mehr als alle gehen nicht, also bleibt er zwischen 0 und 100 %. Eine <Begriff id="lineare-regression">Regressionsgerade</Begriff> aus Sitzung 9 kennt keine Grenzen; sie macht überall gleich große Schritte.</p>
      <MoreDetail summary="Was eine Gerade durch Anteile voraussagt (zum Nachlesen nach Schritt 1, Teil 1)">
        <p>Am Beispiel des Smartphones: Teil die Internetnutzenden in sieben Altersgruppen und schau, welcher Anteil das Smartphone nennt.</p>
        <LineOrCurve />
        <p>Die Gerade durch die Altersgruppen sagt für 18-Jährige 106,6 % voraus, für alle unter 32 Jahren mehr als 100 %. Mehr als alle geht nicht. Nahe 100 % ist kaum noch Platz, darum werden die Schritte der Anteile oben kleiner, unten genauso: Anteile folgen einer <b>S-Kurve</b>, keiner Geraden.</p>
        <ul>
          <li>Die Zahlen der Geraden: <Begriff id="konstante">Konstante</Begriff> 1,151, B −0,005 (genauer −0,00474), <Begriff id="r-quadrat">R²</Begriff> 0,084, gewichtet. Für 18 Jahre: 1,151 − 0,00474 × 18 = 1,066, also 106,6 %.</li>
          <li>Die <Begriff id="residuum">Residuen</Begriff> einer 0/1-Variable sind keine schöne Wolke um die Gerade: Jede Person liegt entweder auf der 0 oder auf der 1. <Begriff id="gleiche-fehlervarianz">Gleiche Fehlervarianz</Begriff> (Sitzung 9) ist damit verletzt.</li>
        </ul>
      </MoreDetail>
      <InShort>Eine <b>Wahrscheinlichkeit</b> ist ein Anteil auf lange Sicht und liegt zwischen 0 und 1. Eine Gerade kennt diese Grenzen nicht. Darum nimmt man für eine 0/1-Variable eine <b>S-Kurve</b>, die sich 0 und 100 % nähert, ohne sie zu überschreiten. Das Verfahren dazu heißt <b>logistische Regression</b>.</InShort>
      <Mixup>„Die Gerade passt im Großen und Ganzen, also ist sie gut genug.“ An den Rändern sagt sie Unmögliches voraus, und genau dort, nahe 0 oder 100 %, liegen viele Fragen der Sozialforschung, etwa die Wahlabsicht.</Mixup>
    </Card>

    <Card id="k1-sprachen" title="Drei Sprachen: Wahrscheinlichkeit, Odds, Logit" badge={<><Bezug href="#a1-z">zu Schritt 1, Teil 2</Bezug><Bezug href="#a1-4">zu Schritt 3</Bezug></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Denselben Anteil kannst du auf drei Arten sagen. Am Smartphone: Von 100 Internetnutzenden zwischen 70 und 79 nennen 77,7 das Smartphone, 22,3 nicht.</p>
      <ThreeLanguages />
      <ul className="v-liste">
        <li>Die <b>Wahrscheinlichkeit</b> ist der Anteil als Dezimalzahl: 0,777.</li>
        <li>Die <b><Begriff id="odds">Odds</Begriff></b>, auf Deutsch die <b>Chance</b>, teilen Ja durch Nein in derselben Gruppe: 77,7 / 22,3 = 3,48, „3,48 zu 1“. In Schritt 3 rechnest du das mit R als Taschenrechner, Kommazahlen mit Punkt.</li>
        <li>Der <b><Begriff id="logit">Logit</Begriff></b> ist der natürliche Logarithmus der Chance: ln(3,48) = 1,25.</li>
      </ul>
      <Frage>Eine Gruppe hat die Chance 9. Wie viel Prozent der Gruppe sagen Ja?</Frage>
      <p>Chance 9 heißt „9 zu 1“: Auf eine Person mit Nein kommen neun mit Ja. Das sind 9 von 10 Personen. Als Rechnung: Chance / (1 + Chance) = 9 / 10. Wer hier 900 % ausrechnet, hat die Chance als Vielfaches einer Wahrscheinlichkeit gelesen. Mehr als 100 % gibt es nicht.</p>
      <MoreDetail summary="Übersetzer zum Ausprobieren (zum Nachlesen nach Schritt 1, Teil 2)">
        <p className="unter-zwischen">Stell eine Wahrscheinlichkeit ein und lies Chance und Logit ab. Mit den Pfeiltasten gehst du einen Prozentpunkt weiter, mit Bild auf und Bild ab zehn.</p>
        <Translator />
      </MoreDetail>
      <InShort>Die <b>Wahrscheinlichkeit</b> sagt, wie viele von 100 Ja sagen. Die <b>Odds</b> (Chance) teilen Ja durch Nein: „3 zu 1“. Der <b>Logit</b> ist der Logarithmus der Odds. Er hat keine Grenzen nach oben und unten, und darum kann ein Modell in Logits mit einer Geraden rechnen.</InShort>
      <MoreDetail summary="Formel lesen lernen: die drei Übersetzungen">
        <ul>
          <li>Chance = p / (1 − p). Lies: Anteil Ja geteilt durch Anteil Nein. Mit Prozent geht es genauso: 77,7 / 22,3.</li>
          <li>Logit = ln(Chance). Du musst ihn nie selbst rechnen; merk dir drei Punkte: Chance 1 gibt Logit 0, Chance größer als 1 gibt einen positiven Logit, Chance kleiner als 1 einen negativen.</li>
          <li>Zurück: Chance = exp(Logit), Wahrscheinlichkeit = Chance / (1 + Chance). Das brauchst du in Übung 1.</li>
          <li>Warum der Umweg? Die Wahrscheinlichkeit stößt bei 0 und 100 % an. Die Chance stößt nur unten an. Der Logit stößt nirgends an.</li>
        </ul>
      </MoreDetail>
      <Mixup>Im Alltag heißt „Chance“ oft Wahrscheinlichkeit („die Chance liegt bei 80 %“). Hier meint Chance immer die Odds, ein Verhältnis Ja zu Nein in einer Gruppe. Sie ist auch kein Vergleich zweier Gruppen.</Mixup>
    </Card>

    <Card id="k1-null-eins" title="Die 0/1-Variable: ein Turm aus Nullen und Einsen" badge={<Bezug href="#a1-2">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Eine <Begriff id="dichotom">dichotome Variable</Begriff> hat nur zwei <Begriff id="auspraegung">Ausprägungen</Begriff>, und man schreibt sie mit 0 und 1. Am Beispiel des Smartphones: Wer das Smartphone nennt, bekommt bei <code>lm30</code> eine 1, wer es nicht nennt, eine 0. Im Bild steht <code>lm30</code> von zehn Befragten als Turm, zum Beispiel.</p>
      <ZeroOneTower />
      <Frage>Warum ist der Mittelwert hier so nützlich?</Frage>
      <p>Weil er der Anteil der Einsen ist. Jede 1 zählt einmal, jede 0 gar nicht; geteilt durch alle <Begriff id="wert">Werte</Begriff> ergibt sich der Anteil. Gewichtet geben 91,4 % der Internetnutzenden das Smartphone an, der gewichtete <Begriff id="mittelwert">Mittelwert</Begriff> von <code>lm30</code> ist also 0,914: die Wahrscheinlichkeit einer 1 in dieser Gruppe.</p>
      <p>In Schritt 2 bringt die Vorlage die Wahlabsicht schon als 0/1-Variable <code>waehlen</code> mit: 1 = würde wählen, 0 = würde nicht wählen. Wie die Regel dazu gebaut ist, steht bei Aufgabe 2 (<a href="#k2-null-eins">Die abhängige Variable</a>).</p>
      <InShort>Eine Variable mit genau zwei Ausprägungen heißt <b>dichotom</b> (oder binär). Man <Begriff id="kodieren">kodiert</Begriff> sie mit 0 und 1. Ihr Mittelwert ist der Anteil der Einsen.</InShort>
      <Mixup>Die 0 heißt nicht „fehlt“. 0 ist eine gültige Antwort (würde nicht wählen).</Mixup>
    </Card>

    <Card id="k1-kreuz" title="Kreuztabelle: der Anteil je Stufe" badge={<Bezug href="#a1-2">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Schritt 2 fragt: Wie viel Prozent jeder Stufe Pflichtgefühl wollen wählen? Dafür braucht es zwei Dinge, eine <Begriff id="umpolen">umgepolte</Begriff> Skala und <Begriff id="zeilenprozente">Zeilenprozente</Begriff>.</p>
      <Code k="a1k" />
      <Frage>Warum steht da <code>rec(pe09, rules = "rev")</code>?</Frage>
      <p><code>pe09</code> läuft von 1 = stimme voll zu bis 4 = stimme gar nicht zu. Ein höherer Wert hieße also weniger Pflichtgefühl. <code>rules = "rev"</code> dreht die Codes um: Die neue Variable <code>pflicht</code> läuft von 1 = stimme gar nicht zu bis 4 = stimme voll zu. Die Antworten bleiben dieselben, nur ihre Zahlen laufen andersherum. Unter der Vorlage in der Aufgabe steht dazu eine kleine Tabelle.</p>
      <Frage>Und was zeigen die Zeilenprozent?</Frage>
      <p>Die <Begriff id="kreuztabelle">Kreuztabelle</Begriff> aus <code>crosstab(pflicht, waehlen, percentages = "row")</code> setzt die Stufen des Pflichtgefühls in die Zeilen. <code>row %</code> rechnet jede Zeile für sich auf 100 %: Von allen, die etwa „stimme eher zu“ sagen, wie viel Prozent würden wählen, wie viel nicht? So lassen sich die Stufen vergleichen, auch wenn sie verschieden groß sind (kennst du aus Sitzung 5).</p>
      <InShort>Mit <b>Zeilenprozent</b> wird aus der Kreuztabelle der Anteil der Einsen je Stufe, gelesen als Wahrscheinlichkeit, eine 1 zu haben.</InShort>
      <Mixup><Begriff id="spaltenprozente">Spaltenprozent</Begriff> statt Zeilenprozent lesen. Dann steht da, wie sich die Wählenden auf die Stufen verteilen, nicht, wie viele jeder Stufe wählen wollen.</Mixup>
    </Card>

    <Card id="k1-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a1-5">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <ul className="v-liste">
        <li><b>Der Anteil bei „stimme gar nicht zu“:</b> die Kreuztabelle aus Schritt 2, Zeile <code>row %</code>, Spalte „würde wählen“.</li>
        <li><b>Die Chance bei „stimme voll zu“:</b> deine Rechnung aus Schritt 3 (<a href="#k1-sprachen">Drei Sprachen</a>).</li>
        <li><b>Was die Chance heißt:</b> Prüf jede Deutung: Spricht sie über eine Gruppe oder über zwei, über Prozent oder über ein Verhältnis?</li>
      </ul>
      <p>Sind alle drei Fragen richtig, öffnet sich in Schritt 1 der letzte Teil: deine echten Anteile in den drei Sprachen, mit einer S-Kurve.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 2 ---------- */
export function Verstehen2() {
  return <Abschnitt id="g2" n={2} titel="Was heißt Exp(B) für das Pflichtgefühl?" frage="Wie stark hängt die Absicht zu wählen mit dem Pflichtgefühl zusammen, wenn man das politische Interesse berücksichtigt?"
    ziel="an einem Beispiel selbst eine S-Kurve angepasst, ein logistisches Modell gewichtet geschätzt und kannst sagen, welche Antwort die 1 ist und was Exp(B) für das Pflichtgefühl heißt."
    weg={[
      ['Schritt 1', '#a2-z', 'zum Anfassen: eine S-Kurve anpassen, ein Faktor für die Chance (Exp(B))', 'k2-faktor'],
      ['Schritt 2', '#a2-1', 'die abhängige Variable: 0 und 1', 'k2-null-eins'],
      ['Schritt 2', '#a2-1', 'das Modell in R, mit beiden Prädiktoren', 'k2-modell'],
      ['Schritt 2', '#a2-1', 'was das Modell rechnet: eine Gerade im Logit', 'k2-logit'],
      ['Schritt 2', '#a2-1', 'die Ausgabe lesen', 'k2-ausgabe'],
      ['Schritt 2', '#a2-1', 'bei gleichem Interesse', 'k2-zwei'],
      ['Schritt 3', '#a2-5', 'Ergebnis festhalten: wo du was abliest', 'k2-ergebnis'],
      ['Schritt 4', '#a2-6', 'dein Modell in Wahrscheinlichkeiten', 'k2-wahrsch'],
    ]}>

    <Card id="k2-faktor" title="Exp(B): ein Faktor für die Chance" badge={<Bezug href="#a2-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Eine S-Kurve der logistischen Regression wächst auf eine bestimmte Art: Mit jeder Einheit des Prädiktors wird die <Begriff id="odds">Chance</Begriff> mit demselben Faktor malgenommen. Diesen Faktor zeigt R in der Spalte Exp(B). Am Smartphone-Modell aus „R lesen“ ist Exp(B) = 0,927: Mit jedem Lebensjahr wird die Chance, das Smartphone zu nennen, mit 0,927 malgenommen.</p>
      <Factor />
      <ExpBTable />
      <InShort><b>Exp(B)</b>, auch <b><Begriff id="odds-ratio">Odds Ratio</Begriff></b> oder Chancenverhältnis, sagt, mit welchem Faktor sich die Chance ändert, wenn der Prädiktor um eine Einheit steigt. Über 1 heißt: die Chance steigt; unter 1: sie sinkt; genau 1: kein Zusammenhang.</InShort>
      <MoreDetail summary="Faktor und Prozentpunkte (zum Nachlesen nach Schritt 1)">
        <p><b>Bei einem anderen Modell steht Exp(B) = 2. Verdoppelt sich dann die Wahrscheinlichkeit?</b> Nein, die Chance verdoppelt sich je Einheit. Bei 50 % (Chance 1) wird daraus Chance 2, also 67 %, nicht 100 %. Eine Wahrscheinlichkeit von 60 % kann sich gar nicht verdoppeln, das wären 120 %.</p>
        <p>Wie viele Prozentpunkte derselbe Faktor bringt, hängt davon ab, wo man auf der S-Kurve steht: in der Mitte viele, nahe 0 oder 100 % wenige. Mehr dazu in Übung 1.</p>
      </MoreDetail>
      <MoreDetail summary="Zwei Schreibweisen für denselben Zusammenhang">
        <ul>
          <li>B und Exp(B) sagen dasselbe in zwei Sprachen: B in Logits (plus), Exp(B) in Chancen (mal). Ein Logit-Schritt von −0,076 entspricht dem Faktor 0,927; mit <code>exp(-0.076)</code> rechnest du es nach.</li>
          <li>Neben Exp(B) steht ein 95-%-<Begriff id="konfidenzintervall">Konfidenzintervall</Begriff> (kennst du aus Sitzung 7), beim Alter 0,919 bis 0,935. Liegt die 1 nicht darin, ist der Zusammenhang signifikant; dasselbe zeigt die Spalte Sig. (der <Begriff id="p-wert">p-Wert</Begriff> aus Sitzung 5).</li>
          <li>Warum Odds <b>Ratio</b>? Exp(B) ist das Verhältnis zweier Chancen: die Chance bei einer Einheit mehr geteilt durch die Chance davor.</li>
          <li>Die Konstante hat auch ein Exp(B), hier 874,684: die Chance bei Alter 0. Weil es keine Befragten mit 0 Jahren gibt, deutet man sie nicht.</li>
        </ul>
      </MoreDetail>
      <Mixup>B und Exp(B) verwechseln: B steht in Logits und wird addiert, Exp(B) ist der Faktor und wird malgenommen.</Mixup>
    </Card>

    <Card id="k2-null-eins" title="Die abhängige Variable: 0 und 1" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Code lesen' }}>
      <p className="lead">Ein logistisches Modell braucht als <Begriff id="abhaengige-variable">abhängige Variable</Begriff> eine <Begriff id="dichotom">dichotome</Begriff> Variable, mit genau 0 und 1. In Aufgabe 1 war <code>waehlen</code> vorbereitet. Hier steht, wie die Regel dazu gebaut ist.</p>
      <Frage>Warum geht es nicht direkt mit <code>pv01</code>?</Frage>
      <p>In <code>pv01</code> stehen viele Codes: einer für jede Partei, einer für „würde nicht wählen“ und weitere für andere Antworten. Mit so einer Variable meldet <code>logistic_regression()</code> „must be binary“. Darum fasst die Vorlage die Codes zuerst zu zwei Werten zusammen. Das heißt <Begriff id="rekodieren">Umkodieren</Begriff> (kennst du aus Sitzung 5). Am Anfang der Kette steht dafür in <code>mutate()</code> diese Regel:</p>
      <p><code>rec(pv01, rules = "1:90=1 [würde wählen]; 91=0 [würde nicht wählen]; else=NA")</code></p>
      <MoreDetail summary="Die Regel Teil für Teil (zum Nachlesen nach Übung 4)">
        <ul className="v-liste">
          <li><code>1:90=1 [würde wählen]</code>: Alle Codes von 1 bis 90, also alle Parteien, werden zur 1.</li>
          <li><code>91=0 [würde nicht wählen]</code>: Der Code 91 wird zur 0.</li>
          <li><code>else=NA</code>: Alles, was in keiner der beiden Regeln vorkommt, wird zum <Begriff id="fehlende-werte">fehlenden Wert</Begriff> und zählt nicht mit.</li>
        </ul>
      </MoreDetail>
      <InShort>Die abhängige Variable einer logistischen Regression hat genau zwei Werte, 0 und 1. Das Modell spricht immer über die 1. Welche Antworten 1 und 0 werden, legt die Regel in <code>rec()</code> fest; im Bericht sagst du es dazu.</InShort>
      <MoreDetail summary="Wer legt fest, was die 1 ist?">
        <p>Du selbst, mit der Regel. Das Modell sagt immer die Wahrscheinlichkeit der 1 vorher; welche Antwort das ist, zeigt die Ausgabe unter „Dependent Variable Encoding“. In Sitzung 5 hast du <code>nichtwahl</code> gebildet, dort war die Nichtwahl die 1 (91 = 1).</p>
      </MoreDetail>
    </Card>

    <Card id="k2-modell" title="Das Modell in R: logistic_regression()" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage in Schritt 2 hat zwei Teile: Erst bildet sie die Variablen, dann schätzt sie das Modell.</p>
      <Code k="a2" />
      <ul className="v-liste">
        <li><code>mutate()</code> mit drei <code>rec()</code>: <code>waehlen</code> nach der Regel aus <a href="#k2-null-eins">„Die abhängige Variable“</a>, <code>pflicht</code> wie in Aufgabe 1, dazu <code>interesse = rec(pa02a, rules = "rev")</code>. <code>pa02a</code> läuft von 1 = sehr stark bis 5 = überhaupt nicht; umgepolt heißt ein höherer Wert mehr Interesse.</li>
        <li><code>modell &lt;-</code> legt das Modell unter dem Namen <code>modell</code> ab, damit <code>summary()</code> es danach zeigen kann.</li>
        <li><code>logistic_regression(waehlen ~ pflicht, weights = wghtpew)</code> ist aufgebaut wie <code>linear_regression()</code> aus Sitzung 9: links von <code>~</code> die <Begriff id="abhaengige-variable">abhängige Variable</Begriff> (0/1), rechts der <Begriff id="praediktor">Prädiktor</Begriff>, gewichtet.</li>
        <li>Die gelbe Stelle <code>pflicht</code> ergänzt du vor dem Ausführen zu <code>pflicht + interesse</code> (<a href="#k2-zwei">Bei gleichem Interesse</a>).</li>
      </ul>
      <InShort>Die <Begriff id="funktion">Funktion</Begriff> <code>logistic_regression()</code> schätzt eine <Begriff id="logistische-regression">logistische Regression</Begriff>: ein Modell für eine Variable mit 0 und 1. Die Variablen bildet die Vorlage vorher selbst, mit <code>rec()</code> in <code>mutate()</code>.</InShort>
      <Mixup><code>logistic_regression()</code> mit <code>pv01</code> statt <code>waehlen</code>. R meldet dann „must be binary“: <code>pv01</code> hat viele Werte. Erst mit <code>rec()</code> eine 0/1-Variable bilden.</Mixup>
    </Card>

    <Card id="k2-logit" title="Eine Gerade im Logit, eine S-Kurve in Prozent" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Was rechnet so ein Modell? Am Smartphone-Modell: In seiner Ausgabe stehen in der Spalte B zwei Zahlen, die <Begriff id="konstante">Konstante</Begriff> 6,774 und der <Begriff id="regressionskoeffizient">Regressionskoeffizient</Begriff> für das Alter, −0,076. Wie in Sitzung 9 ergeben sie eine Gerade, aber nicht in Prozent, sondern in <Begriff id="logit">Logits</Begriff>.</p>
      <FormulaLogit />
      <p className="unter-zwischen">Der Regler unter dem Bild geht in Schritten von zehn Jahren. Mit den Pfeiltasten gehst du zehn Jahre weiter.</p>
      <LogitAndCurve />
      <InShort>Die <b>logistische Regression</b> rechnet wie die lineare: Konstante + B × Wert, der <Begriff id="vorhersage">lineare Prädiktor</Begriff>. Heraus kommt aber ein <b>Logit</b>. Übersetzt in Wahrscheinlichkeiten wird aus der Geraden eine S-Kurve. B ist der Schritt im Logit, Exp(B) derselbe Schritt als Faktor für die Chance.</InShort>
      <MoreDetail summary="Wie R die Zahlen findet">
        <ul>
          <li>Die lineare Regression sucht die Gerade mit den kleinsten quadrierten Residuen (Sitzung 9). Die logistische sucht die Zahlen, unter denen die beobachteten Nullen und Einsen am wahrscheinlichsten sind. Dieses Verfahren heißt <b><Begriff id="likelihood">Maximum Likelihood</Begriff></b>. Wie gut das gelingt, misst −2LL (Übung 2).</li>
          <li>R rechnet mit mehr Stellen als den drei, die es zeigt (B genauer −0,0758). Rechnest du von Hand mit den gerundeten Zahlen, weicht das Ergebnis leicht ab: für 80 Jahre 66,7 % statt 67,0 % aus <code>predict()</code>.</li>
        </ul>
      </MoreDetail>
      <Mixup>B ist hier keine Änderung in Prozent. −0,076 heißt: Der Logit sinkt je Lebensjahr um 0,076. Was das in Prozent heißt, rechnest du in Übung 1.</Mixup>
    </Card>

    <Card id="k2-ausgabe" title="Die Ausgabe lesen" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead"><code>summary()</code> zeigt viele Tabellen. Für das Deuten brauchst du zuerst drei Stellen. Die übrigen (Model Summary, Classification Table) kommen in Übung 2. Hier am Smartphone-Modell:</p>
      <ReadOutput />
      <InShort>Erst nachsehen, wofür die 1 steht. Dann je Prädiktor B (Richtung), <Begriff id="p-wert">Sig.</Begriff> (<Begriff id="signifikanzniveau">signifikant</Begriff>?) und Exp(B) (Faktor für die Chance) lesen. <code>N:</code> oben ist die gewichtete Zahl der <Begriff id="fall">Fälle</Begriff> im Modell.</InShort>
      <Mixup>Exp(B) der Konstante wird als „Effekt“ gelesen. Die Konstante ist kein Prädiktor; ihr Exp(B) ist nur die Chance beim Wert 0 aller Prädiktoren.</Mixup>
    </Card>

    <Card id="k2-zwei" title="Zwei Prädiktoren: bei gleichem Interesse" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Vor dem Ausführen ergänzt du die Formel, die du aus Aufgabe 1 kennst; beide Variablen bildet die Vorlage selbst. Aus <code>waehlen ~ pflicht</code> wird <code>waehlen ~ pflicht + interesse</code>. Mehrere Prädiktoren mit <code>+</code> kennst du aus Sitzung 10.</p>
      <Frage>Was heißt Exp(B) des Pflichtgefühls, wenn das Interesse im Modell ist?</Frage>
      <p>Dann vergleicht es Menschen mit <b>gleichem Interesse</b>, die sich im Pflichtgefühl um eine Stufe unterscheiden. Genau so hast du in Sitzung 10 B in der multiplen Regression gelesen: „bei gleichen Werten der anderen Prädiktoren“. Das Interesse ist dann eine <Begriff id="kontrollvariable">Kontrollvariable</Begriff>. Sinkt Exp(B) eines Prädiktors, wenn ein zweiter dazukommt, geht meist ein Teil des <Begriff id="zusammenhang">Zusammenhangs</Begriff> auf den zweiten zurück.</p>
      <Frage>Warum zuerst „Dependent Variable Encoding“?</Frage>
      <p>Weil dort steht, wofür das Modell die Wahrscheinlichkeit vorhersagt: für die Antwort mit dem Internal Value 1. Alle Zahlen darunter sprechen über diese Antwort. Wäre die 1 andersherum kodiert, drehten sich alle Vorzeichen um, und Exp(B) würde zum Kehrwert.</p>
      <InShort>Bei zwei Prädiktoren gilt jedes Exp(B) <b>bei gleichem Wert des anderen</b>. In der Ausgabe stehen dann zwei Zeilen unter „Variables in the Equation“, eine je Prädiktor.</InShort>
      <Mixup>Exp(B) deutlich unter 1, obwohl mehr Pflichtgefühl mit mehr Wahlabsicht einhergehen sollte. Dann ist etwas andersherum: Ist „würde wählen“ die 1, und sind <code>pe09</code> und <code>pa02a</code> umgepolt?</Mixup>
    </Card>

    <Card id="k2-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a2-5">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <ul className="v-liste">
        <li><b>Wofür das Modell vorhersagt:</b> „Dependent Variable Encoding“, die Antwort mit dem Internal Value 1 (<a href="#k2-zwei">Bei gleichem Interesse</a>).</li>
        <li><b>Exp(B) des Pflichtgefühls:</b> „Variables in the Equation“, Zeile <code>pflicht</code>, Spalte Exp(B), im Modell mit beiden Prädiktoren. Nicht B.</li>
        <li><b>Der richtige Satz:</b> Worauf wirkt der Faktor, und unter welcher Bedingung gilt er (<a href="#k2-faktor">Exp(B): ein Faktor</a>)?</li>
      </ul>
      <p>Sind alle drei Fragen richtig, öffnet sich in Schritt 1 der letzte Teil: dein Modell als S-Kurve.</p>
    </Card>

    <Card id="k2-wahrsch" title="Dein Modell in Wahrscheinlichkeiten" badge={<Bezug href="#a2-6">zu Schritt 4</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage in Schritt 4 rechnet das Modell aus Schritt 2 noch einmal und schaut es von drei Seiten an.</p>
      <Code k="a2p_lp" />
      <ul className="v-liste">
        <li><code>drop_na(waehlen, pflicht, interesse)</code> behält nur, wer bei allen drei Variablen eine gültige Antwort hat. Genau diese Befragten stecken auch im Modell (<Begriff id="ausschluss">fallweiser Ausschluss</Begriff>).</li>
        <li><code>frequency(waehlen)</code> zählt die <Begriff id="abhaengige-variable">abhängige Variable</Begriff> bei ihnen aus, gezählt, nicht gewichtet. So prüfst du zwei <a href="#k5-voraus">Voraussetzungen</a>: Es gibt nur 0 und 1, und die seltenere Antwort hat genug Fälle.</li>
        <li><code>tibble()</code> baut eine kleine Tabelle von Hand. Jede Zeile ist eine Person, jede Spalte ein <Begriff id="praediktor">Prädiktor</Begriff>; die Spalten heißen genau wie die Prädiktoren im Modell. Hier: die vier Stufen Pflichtgefühl, alle mit mittlerem Interesse.</li>
        <li><code>predict(…, type = "response")</code> sagt für jede Person der Tabelle <code>stufen</code> die Wahrscheinlichkeit einer 1 vorher, mit allen Stellen. Das sind die Punkte der S-Kurve, die der letzte Teil von Schritt 1 zeigt.</li>
        <li><code>marginal_effects()</code> mittelt die Schritte über alle Befragten im Modell, eine Zeile je Prädiktor. Was diese Zahl heißt und für wen sie gilt, klärt Übung 1.</li>
      </ul>
      <InShort>Die <b><Begriff id="vorhergesagte-wahrscheinlichkeit">vorhergesagte Wahrscheinlichkeit</Begriff></b> sagt, wie viele von 100 Menschen mit bestimmten Werten laut Modell die 1 haben. Derselbe Faktor für die Chance bringt je nach Ausgangspunkt verschieden viele <Begriff id="prozentpunkte">Prozentpunkte</Begriff>.</InShort>
      <Mixup><code>predict()</code> ohne <code>type = "response"</code>. Dann stehen da Logits, keine Wahrscheinlichkeiten.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 1 (bisher Aufgabe 3) ---------- */
export function Verstehen3() {
  return <Abschnitt id="g3" n={1} name="Übung 1" marke="Ü1" href="#a3" titel="Was heißt das in Prozent?" frage="Was bringt eine Stufe mehr Pflichtgefühl, in Prozent ausgedrückt, und bringt sie allen gleich viel?"
    ziel="für zwei Beispielpersonen vorhergesagt, wie wahrscheinlich sie wählen wollen, mit und ohne eine Stufe mehr Pflichtgefühl, und kannst die Prozentpunkte der beiden vergleichen. Du kennst den AME als eine Zahl für alle."
    weg={[
      ['Schritt 1', '#a3-p', 'Erst festlegen: Bei wem bringt eine Stufe mehr Prozentpunkte?', 'k3-zwei-schritte'],
      ['Schritt 2', '#a3-1', 'Person A von Hand: vom Logit über die Chance zur Wahrscheinlichkeit', 'k3-rueckweg'],
      ['Schritt 3', '#a3-2', 'vier Personen im Vergleich, mit tibble() und predict()', 'k3-predict'],
      ['Schritt 3', '#a3-2', 'zwei Ausgangspunkte auf der S-Kurve', 'k3-zwei-schritte'],
      ['Schritt 4', '#a3-3', 'eine Zahl für alle: der AME', 'k3-ame'],
      ['Schritt 5', '#a3-4', 'Ergebnis festhalten: wo du was abliest', 'k3-ergebnis'],
      ['Schritt 6', '#a3-5', 'im Bild: Person A und Person B', 'k3-ergebnis'],
    ]}>

    <Card id="k3-rueckweg" title="Vom Logit zurück zur Wahrscheinlichkeit" badge={<Bezug href="#a3-1">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Formel lesen lernen' }}>
      <p className="lead">Wie wahrscheinlich nennt eine 70-Jährige, die das Internet nutzt, das Smartphone? Das Modell beantwortet das in drei Schritten, genau die drei Sprachen aus Aufgabe 1, nur rückwärts.</p>
      <WayBack />
      <Frage>Und wie sieht das für Person A aus?</Frage>
      <p>Genauso, nur mit zwei Prädiktoren: Jeder bekommt sein eigenes „+ B × Wert“. Die Vorlage in Schritt 2 schreibt die drei Schritte als drei Zeilen:</p>
      <Code k="a3h" />
      <ul className="v-liste">
        <li><code>logit &lt;- -2.154 + 1.326 * … + 0.340 * …</code>: Konstante, dann B des Pflichtgefühls mal seinen Wert, dann B des Interesses mal seinen Wert. Die erste markierte Stelle ist das Pflichtgefühl, die zweite das Interesse. So bildet die erste Zeile den Logit.</li>
        <li><code>chance &lt;- exp(logit)</code>: <code>exp()</code> rechnet „e hoch“. So bildet die zweite Zeile aus dem <Begriff id="logit">Logit</Begriff> die Chance, die <Begriff id="odds">Odds</Begriff>.</li>
        <li><code>chance / (1 + chance)</code>: die Wahrscheinlichkeit, als Anteil.</li>
        <li>Die Zeilen, in denen nur <code>logit</code> oder <code>chance</code> steht, zeigen das Zwischenergebnis. So gibt R nacheinander drei Zahlen aus.</li>
      </ul>
      <p>Lässt du 1 und 1 stehen, kommen etwa −0,488, 0,614 und 0,380 heraus: Von 100 Menschen, die gar nicht zustimmen und sich überhaupt nicht interessieren, wollen laut Modell etwa 38 wählen. So kannst du prüfen, ob die Vorlage läuft, bevor du Person A einsetzt.</p>
      <InShort>Eine <b><Begriff id="vorhergesagte-wahrscheinlichkeit">vorhergesagte Wahrscheinlichkeit</Begriff></b> rechnest du in drei Schritten: Logit aus Konstante und B, mit <code>exp()</code> zur Chance, dann Chance durch 1 plus Chance.</InShort>
      <MoreDetail summary="Was eine vorhergesagte Wahrscheinlichkeit nicht ist">
        <ul>
          <li>81,1 % heißt nicht, dass eine bestimmte 70-Jährige zu 81 % ein Smartphone nutzt. Gemeint ist: Von 100 Internetnutzenden dieses Alters nennen laut Modell etwa 81 das Smartphone. Über Menschen ohne Internet sagt das Modell nichts.</li>
          <li>Von Hand rechnest du mit den gerundeten Zahlen der Ausgabe. <code>predict()</code> rechnet mit allen Stellen; darum weichen beide in der letzten Stelle leicht voneinander ab.</li>
        </ul>
      </MoreDetail>
      <Mixup>Eine Chance von 4,28 als Wahrscheinlichkeit lesen. Wahrscheinlichkeiten liegen zwischen 0 und 1; 4,28 heißt „4,28 zu 1“, also 81,1 %.</Mixup>
    </Card>

    <Card id="k3-predict" title="Beispielpersonen mit tibble() und predict()" badge={<Bezug href="#a3-2">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Von Hand geht es für eine Person. Für vier Personen auf einmal lässt du R rechnen. Die Vorlage in Schritt 3 schätzt das Modell wie in Aufgabe 2 und baut dann die Personen als kleine Tabelle.</p>
      <Code k="a3p" />
      <ul className="v-liste">
        <li><code>tibble()</code> baut eine Tabelle von Hand. Jede Zeile ist eine Person, jede Spalte ein <Begriff id="praediktor">Prädiktor</Begriff>.</li>
        <li><code>c()</code> zählt die Werte einer Spalte auf, einen je Person. Vier Personen heißt: in jedem <code>c()</code> vier Zahlen. Die erste Zahl in <code>pflicht</code> gehört zur ersten Zahl in <code>interesse</code>.</li>
        <li>Die Spalten heißen genau wie die Prädiktoren im Modell, hier <code>pflicht</code> und <code>interesse</code>. Sonst findet <code>predict()</code> sie nicht.</li>
        <li><code>predict(newdata = profile, type = "response")</code> sagt für jede Person die Wahrscheinlichkeit einer 1 vorher, mit ungerundeten Zahlen.</li>
      </ul>
      <Frage>Wie liest du die Ausgabe?</Frage>
      <p>Über den Zahlen stehen 1 bis 4: die erste bis vierte Person. Darunter stehen Anteile. Beim Smartphone-Modell aus „R lesen“ kommt für 30 und 80 Jahre <code>0.9890025 0.6698802</code> heraus, also 98,9 % und 67,0 %. Wie viele Prozentpunkte dazwischen liegen, rechnest du als Differenz mal 100: (0,9890 − 0,6699) × 100 = 31,9.</p>
      <InShort><code>tibble()</code> mit <code>c()</code> baut Beispielpersonen, <code>predict(…, type = "response")</code> gibt ihre Wahrscheinlichkeiten. <Begriff id="prozentpunkte">Prozentpunkte</Begriff> sind die Differenz zweier Wahrscheinlichkeiten, mal 100.</InShort>
      <Mixup><code>predict()</code> ohne <code>type = "response"</code>. Dann steht bei der 30-Jährigen 4.499 statt 0.989: Das ist ihr Logit, keine Wahrscheinlichkeit.</Mixup>
    </Card>

    <Card id="k3-zwei-schritte" title="Zwei Ausgangspunkte auf der S-Kurve" badge={<Bezug href="#a3-2">zu Schritt 1 und 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Zwei Internetnutzende werden zehn Jahre älter, zum Beispiel: eine Person von 30 auf 40, eine von 70 auf 80. Für beide wird die Chance mit 0,47 malgenommen (<a href="#k2-faktor">Exp(B): ein Faktor</a>). Verlieren beide gleich viel?</p>
      <MoreDetail summary="Zum Durchklicken und Nachlesen (nach Aufgabe 2, Schritt 1)">
      <ZweiSchritte />
      <Frage>Bei wem sinkt die Wahrscheinlichkeit um mehr Prozentpunkte?</Frage>
      <p>Bei der 70-Jährigen, und zwar zwölfmal so stark: −14,4 statt −1,2 Prozentpunkte. Der Logit sinkt bei beiden um 0,76, die Chance wird bei beiden mit 0,47 malgenommen. Oben auf der S-Kurve ist sie flach, in der Mitte steil.</p>
      <InShort>In Logits und in Chancen wirkt ein Prädiktor überall gleich. In <b>Prozentpunkten</b> hängt seine Wirkung vom Ausgangspunkt ab: in der Mitte der S-Kurve (um 50 %) groß, nahe 0 oder 100 % klein.</InShort>
      <MoreDetail summary="Prozent und Prozentpunkte">
        <ul>
          <li>Prozentpunkte sind die Differenz zweier Prozentzahlen: von 81,1 % auf 66,7 % sind es 14,4 Prozentpunkte weniger. „14,4 % weniger“ hieße etwas anderes (14,4 % von 81,1).</li>
          <li>Die S-Kurve ist um 50 % am steilsten. Dort bringt eine Einheit am meisten Prozentpunkte.</li>
          <li>Darum berichtet man für Laien am besten Wahrscheinlichkeiten für typische Beispielpersonen, mit ihren Werten dazu.</li>
        </ul>
      </MoreDetail>
      <Mixup>„Das Alter wirkt bei Jüngeren kaum.“ In Chancen wirkt es bei allen gleich stark. Bei Jüngeren ist nur kaum noch Platz nach oben, ein <Begriff id="deckeneffekt">Deckeneffekt</Begriff>: Fast alle nennen das Smartphone schon.</Mixup>
      </MoreDetail>
    </Card>

    <Card id="k3-ame" title="Eine Zahl im Mittel: der AME" badge={<Bezug href="#a3-3">zu Schritt 4</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Wenn jeder Mensch eine andere Änderung in Prozentpunkten hat, welche Zahl berichtest du dann? Man kann sie mitteln: Für jede Person im Modell schaut R, wie steil die S-Kurve an ihrer Stelle ist, also wie stark sich ihre Wahrscheinlichkeit bei einem kleinen Schritt ändert, umgerechnet auf eine Einheit. Dann bildet R den gewichteten Durchschnitt.</p>
      <Code k="a3m" />
      <p className="absatz">Die Vorlage schätzt das Modell wie in Aufgabe 2 und reicht es mit <code>%&gt;%</code> an <code>marginal_effects()</code> weiter; <code>summary()</code> zeigt das Ergebnis als Tabelle mit der Spalte AME, eine Zeile je Prädiktor. Beim Smartphone-Modell steht dort −0.005: Im Mittel über alle Internetnutzenden im Modell sinkt die Wahrscheinlichkeit je Lebensjahr um etwa 0,5 Prozentpunkte. Für die 30-Jährige waren es über zehn Jahre nur 1,2 Punkte, für die 70-Jährige 14,4: Der AME ist ein Mittelwert, kein Wert für alle.</p>
      <InShort>Der <b><Begriff id="marginale-effekte">durchschnittliche marginale Effekt</Begriff> (AME)</b> sagt in Prozentpunkten, wie stark sich die Wahrscheinlichkeit je Einheit im Mittel über alle Befragten im Modell ändert. R zeigt ihn als Anteil: −0.005 heißt −0,5 Prozentpunkte.</InShort>
      <MoreDetail summary="Wann welcher Wert?">
        <ul>
          <li>Exp(B): für den Vergleich von Chancen, unabhängig vom Ausgangspunkt. Vorhergesagte Wahrscheinlichkeiten: für Beispielpersonen, am verständlichsten. AME: eine Zahl in Prozentpunkten für alle zusammen.</li>
          <li>Neben dem AME stehen <Begriff id="standardfehler">Standardfehler</Begriff>, Sig. (Spalte p) und ein Konfidenzintervall, wie bei B.</li>
          <li>Genau genommen ist der AME die mittlere Steigung der S-Kurve. Für kleine Schritte wie ein Lebensjahr ist das fast dasselbe wie „ein Jahr mehr“. Bei großen Schritten, etwa einer ganzen Stufe einer Skala mit vier Stufen, ist er nur eine Annäherung: Weil die Kurve oben abflacht, bringt eine ganze Stufe dort meist etwas weniger, als der AME sagt.</li>
          <li>„Factor rows show the average discrete change …“ unter der Tabelle betrifft nur Prädiktoren, die als Gruppen ins Modell gehen. Hier gibt es keine.</li>
        </ul>
      </MoreDetail>
      <Mixup>Den AME für jede Person anwenden. Er ist ein Durchschnitt: Bei manchen ist die Änderung viel kleiner, bei anderen viel größer.</Mixup>
    </Card>

    <Card id="k3-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a3-4">zu Schritt 5 und 6</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die Fragen in Schritt 5 folgen den drei Vorlagen.</p>
      <ul className="v-liste">
        <li><b>Chance und Wahrscheinlichkeit von Person A:</b> die zweite und dritte Zahl der Ausgabe von Schritt 2. Die Wahrscheinlichkeit steht als Anteil da; gefragt ist Prozent (<a href="#k3-rueckweg">Vom Logit zurück</a>).</li>
        <li><b>Prozentpunkte bei A und bei B:</b> die vier Anteile aus Schritt 3, Person 2 minus Person 1 und Person 4 minus Person 3, mal 100 (<a href="#k3-predict">Beispielpersonen</a>).</li>
        <li><b>Was bei beiden gleich ist:</b> die drei Sprachen. In welcher wirkt ein Prädiktor überall gleich (<a href="#k3-zwei-schritte">Gleicher Faktor</a>)?</li>
        <li><b>Der AME:</b> Schritt 4, Zeile <code>pflicht</code>, Spalte AME, mal 100.</li>
        <li><b>Ein Satz für Leserinnen ohne Statistik:</b> Welche der Zahlen aus Schritt 2 bis 4 verstehen sie, und für wen gilt sie? (<a href="#k3-ame">Der AME</a>)</li>
      </ul>
      <p>Das Bild in Schritt 6 erscheint erst nach dem Prüfen. Es zeigt die S-Kurven von A und B über die vier Stufen des Pflichtgefühls und, wie weit jede Person mit ihrer zusätzlichen Stufe nach oben kommt. Danach fragt das Plenum, welche der Zahlen in eine Pressemitteilung gehört.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 2 (bisher Aufgabe 4) ---------- */
export function Verstehen4() {
  return <Abschnitt id="g4" n={2} name="Übung 2" marke="Ü2" href="#a4" titel="Erkennt das Modell, wer nicht wählen will?" frage="Wie gut sagen Pflichtgefühl und Interesse die Wahlabsicht vorher?"
    ziel="die Trefferquote des Modells mit der Basisrate verglichen, das −2LL des Nullmodells ausgerechnet und kannst Nagelkerke R² richtig in einen Satz bringen."
    weg={[
      ['Schritt 1', '#a4-p', 'Erst festlegen: Wie gut sind 95 von 100 Treffern?', 'k4-treffer'],
      ['Schritt 2', '#a4-1', 'wie gut das Modell als Ganzes passt: drei Tabellen in summary()', 'k4-tabellen'],
      ['Schritt 3', '#a4-2', 'die Regel „alle wählen“ nachrechnen', 'k4-treffer'],
      ['Schritt 4', '#a4-3', '−2LL des Nullmodells', 'k4-2ll'],
      ['Schritt 5', '#a4-4', 'Ergebnis festhalten: Pseudo-R²', 'k4-pseudo'],
      ['Schritt 5', '#a4-4', 'Ergebnis festhalten: was in den Bericht gehört', 'k4-ergebnis'],
    ]}>

    <Card id="k4-tabellen" title="Drei Tabellen für die Güte" badge={<Bezug href="#a4-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage in Schritt 2 ist das Modell aus Aufgabe 2 mit <code>summary()</code>. Neu ist nur der Blick: nicht auf die Prädiktoren, sondern auf drei Tabellen, die sagen, wie gut das Modell als Ganzes ist.</p>
      <Code k="a4" />
      <ul className="v-liste">
        <li><b>Classification Table</b>, die <Begriff id="klassifikationstabelle">Klassifikationstabelle</Begriff>: beobachtet gegen vorhergesagt. Das Modell sagt „Ja“, wenn die vorhergesagte Wahrscheinlichkeit über 50 % liegt. Je Zeile steht unter <b>% Correct</b>, wie oft es bei dieser Antwort richtig liegt; <b>Overall Percentage</b> ist die Trefferquote insgesamt.</li>
        <li><b>Model Summary:</b> <Begriff id="minus-2ll">−2 Log Likelihood</Begriff> und drei Pseudo-R² (Cox &amp; Snell, Nagelkerke, McFadden).</li>
        <li><b>Omnibus Tests:</b> Chi-square und Sig., der Vergleich mit einem Modell ohne Prädiktoren.</li>
      </ul>
      <InShort>Die Güte eines logistischen Modells steht in drei Tabellen: Treffer (Classification Table), Abstand zu den Daten (−2LL, Pseudo-R²) und der Test gegen das Nullmodell (Omnibus).</InShort>
    </Card>

    <Card id="k4-treffer" title="Die Trefferquote einordnen" badge={<Bezug href="#a4-2">zu Schritt 1 und 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Das Smartphone-Modell meldet „Accuracy = 91.4%“: Bei 91,4 % der Internetnutzenden im Modell liegt es richtig. Klingt gut. Aber wie oft läge man richtig, wenn man einfach für alle „Ja“ sagt?</p>
      <HitRate />
      <Frage>Wie viele der 415 Internetnutzenden (gewichtet), die das Smartphone nicht nennen, erkennt das Modell?</Frage>
      <p>Fast keine: 4 von 415 (0,9 %). Für fast alle Internetnutzenden liegt die vorhergesagte Wahrscheinlichkeit über 50 %, also sagt das Modell „Ja“. Nur bei den Ältesten fällt sie unter 50 % (ab etwa 90 Jahren).</p>
      <Frage>Wie rechnet die Vorlage in Schritt 3 die Regel „alle Ja“?</Frage>
      <p>Wer allen „Ja“ gibt, liegt genau bei denen richtig, die wirklich Ja sagen: die beiden Zellen ihrer Zeile. Geteilt wird durch alle vier Zellen, das ist N oben in der Ausgabe. Beim Smartphone-Beispiel:</p>
      <Code k="a4r" />
      <p>Für dein Modell tauschst du die drei Zahlen gegen die Zellen deiner Classification Table: oben die Zeile „würde wählen“, unten die Summe aller vier Zellen.</p>
      <InShort>Die <b><Begriff id="trefferquote">Trefferquote</Begriff></b> (Classification Table, Overall Percentage) zählt, wie oft das Modell mit der Schwelle 50 % richtig liegt. Ist eine Antwort selten, trifft schon die Regel „alle bekommen die häufige Antwort“ fast genauso oft. Sie trifft so oft, wie die häufigere Antwort unter denselben Befragten vorkommt: Das ist die <b><Begriff id="basisrate">Basisrate</Begriff></b>. Vergleich die Trefferquote darum immer mit der Basisrate.</InShort>
      <MoreDetail summary="Warum ein Modell trotzdem nützt">
        <ul>
          <li>Das Modell sagt nicht nur Ja oder Nein, sondern Wahrscheinlichkeiten: 99,6 % mit 18 Jahren, 67,0 % mit 80 (aus <code>predict()</code>). Diese Unterschiede gehen in der Trefferquote verloren, weil beide über 50 % liegen.</li>
          <li>Die Spalte % Correct hat je Zeile einen eigenen Namen. Wie viele Ja das Modell als Ja erkennt, heißt <Begriff id="sensitivitaet">Sensitivität</Begriff>, beim Smartphone 99,9 %. Wie viele Nein es als Nein erkennt, heißt <Begriff id="spezifitaet">Spezifität</Begriff>, hier nur 0,9 %. Erst beide zusammen zeigen, ob ein Modell beide Gruppen erkennt.</li>
          <li>Die Zahlen der Tabelle sind gewichtet und gerundet; daraus nachgerechnete Prozente können um ein Zehntel abweichen.</li>
        </ul>
      </MoreDetail>
      <Mixup>„91 % richtig, also ein sehr gutes Modell.“ Bei seltenen Antworten sagt die Trefferquote wenig. Ob das Modell etwas erklärt, zeigen −2LL und Pseudo-R².</Mixup>
    </Card>

    <Card id="k4-2ll" title="−2LL und der Omnibus-Test" badge={<Bezug href="#a4-3">zu Schritt 4</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Das Modell sucht die Zahlen, unter denen die beobachteten Antworten am wahrscheinlichsten sind (<Begriff id="likelihood">Maximum Likelihood</Begriff>, <a href="#k2-logit">Gerade im Logit</a>). −2LL (−2 Log Likelihood) misst, wie schlecht die geschätzten Wahrscheinlichkeiten dann noch zu den beobachteten Nullen und Einsen passen: 0 hieße perfekt, kleiner ist besser. Zum Vergleich braucht man ein <b><Begriff id="nullmodell">Nullmodell</Begriff></b>, das nur die Konstante kennt und allen denselben Anteil vorhersagt.</p>
      <MinusTwoLL />
      <FormulaNull />
      <p>Genau diese Addition rechnet die Vorlage in Schritt 4, mit dem Smartphone-Beispiel:</p>
      <Code k="a4l" />
      <p>Für dein Modell nimmst du −2 Log Likelihood aus der Model Summary und Chi-square aus den Omnibus Tests.</p>
      <InShort><b>−2LL</b> misst, wie schlecht das Modell die Antworten trifft: kleiner ist besser. Der <b>Omnibus-Test</b> prüft, ob das Modell −2LL gegenüber dem Nullmodell deutlich senkt (Chi-square, Sig.). Ist Sig. &lt; .05, verbessern die Prädiktoren zusammen das Modell mehr, als durch Zufall zu erwarten wäre.</InShort>
      <MoreDetail summary="Hosmer-Lemeshow-Test">
        <p>In der Ausgabe steht noch ein Test, der prüft, ob die vorhergesagten Wahrscheinlichkeiten in Gruppen zu den beobachteten Anteilen passen. Beim Smartphone-Modell ist er unauffällig (Sig. .378): Die S-Kurve passt zu den Altersgruppen. Ein Sig. unter .05 hieße: Irgendwo weicht das Modell ab, etwa weil ein Prädiktor nicht gleichmäßig wirkt. Bei sehr vielen Befragten schlägt er aber schnell an.</p>
      </MoreDetail>
      <Mixup>−2LL für sich allein deuten. Die Zahl hängt von der Zahl der Fälle ab. Aussagekräftig ist nur der Vergleich mit dem Nullmodell.</Mixup>
    </Card>

    <Card id="k4-pseudo" title="Pseudo-R²" badge={<Bezug href="#a4-4">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In der Model Summary stehen drei <Begriff id="pseudo-r2">Pseudo-R²</Begriff>, beim Smartphone-Modell Cox &amp; Snell 0,090, Nagelkerke 0,203, McFadden 0,161. Alle drei liegen zwischen 0 und 1 und sind größer, je mehr das Modell −2LL senkt. Am häufigsten berichtet man <b>Nagelkerke R²</b>; die Kopfzeile zeigt nur diesen.</p>
      <Frage>Darf man Nagelkerke R² lesen wie R² aus Sitzung 9?</Frage>
      <p>Nein. „Nagelkerke 0,203 heißt: Das Alter erklärt 20 % der Smartphone-Nutzung“ wäre falsch. So darf man <Begriff id="r-quadrat">R²</Begriff> der linearen Regression lesen, Pseudo-R² nicht. Richtig ist: „Das Modell passt deutlich besser als ohne Alter; Nagelkerke R² = 0,20.“</p>
      <InShort><b>Pseudo-R²</b> ist für die logistische Regression, was R² für die lineare ist: eine Zahl von 0 bis 1 für die Güte. Aber es ist <b>kein Anteil erklärter <Begriff id="varianz">Varianz</Begriff></b>. Als grobe Faustregel gilt Nagelkerke ab 0,20 als brauchbar, ab 0,40 als gut; eine harte Grenze gibt es nicht.</InShort>
      <MoreDetail summary="Warum drei Zahlen?">
        <ul>
          <li>McFadden: um welchen Anteil −2LL gegenüber dem Nullmodell sinkt (<a href="#k4-2ll">−2LL</a>). Cox &amp; Snell: ähnlich, kann aber 1 nie erreichen. Nagelkerke: Cox &amp; Snell, so gestreckt, dass 1 möglich ist.</li>
          <li>Pseudo-R² verschiedener Modelle vergleicht man nur bei derselben abhängigen Variable und denselben Befragten.</li>
        </ul>
      </MoreDetail>
    </Card>

    <Card id="k4-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a4-4">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <ul className="v-liste">
        <li><b>Trefferquote:</b> Classification Table, Overall Percentage. Nicht die Zeile einer einzelnen Antwort.</li>
        <li><b>Regel „alle wählen“:</b> deine Rechnung aus Schritt 3, an denselben Befragten wie das Modell, also mit den Zellen der Classification Table.</li>
        <li><b>Wer nicht wählen will:</b> Classification Table, Zeile „würde nicht wählen“, Spalte % Correct.</li>
        <li><b>−2LL des Nullmodells:</b> deine Rechnung aus Schritt 4.</li>
        <li><b>Nagelkerke R² und der Bericht:</b> <a href="#k4-pseudo">Pseudo-R²</a> und <a href="#k4-treffer">Trefferquote</a>.</li>
      </ul>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 3 ---------- */
export function VerstehenU3() {
  return <Abschnitt id="gu3" n={3} name="Übung 3" marke="Ü3" href="#u3" titel="Wie viele wollen wählen, und was bringt jede Stufe?"
    frage="Wie viel Prozent aller Befragten mit gültiger Antwort wollen wählen, und wie viel bringt die letzte Stufe Pflichtgefühl noch?"
    ziel="eine 0/1-Variable ausgezählt, ihren Mittelwert als Anteil gelesen, mit Prozentpunkten gerechnet und an den echten Anteilen erklärt, warum oben wenig dazukommt."
    weg={[
      ['Schritt 1', '#u3-p', 'Erst festlegen: Wie viel Prozent mit gültiger Antwort wollen wählen?', 'ku3-auszaehlen'],
      ['Schritt 2', '#a1-1', 'wie viele wählen wollen: eine 0/1-Variable auszählen', 'ku3-auszaehlen'],
      ['Schritt 3', '#a1-3', 'Prozentpunkte der letzten Stufe, und warum es so wenige sind', 'ku3-decke'],
      ['Schritt 4', '#u3-f', 'Ergebnis festhalten', 'ku3-ergebnis'],
    ]}>

    <Card id="ku3-auszaehlen" title="Eine 0/1-Variable auszählen" badge={<><Bezug href="#u3-p">zu Schritt 1</Bezug><Bezug href="#a1-1">zu Schritt 2</Bezug></>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage bildet <code>waehlen</code> wie in Aufgabe 1 und zählt sie mit <code>frequency()</code> aus, gewichtet.</p>
      <Code k="a1f" />
      <ul className="v-liste">
        <li>In der Tabelle rechnet <b>Raw %</b> mit allen Befragten, auch denen mit NA. <b>Valid %</b> rechnet nur mit <Begriff id="gueltige-werte">gültigen Antworten</Begriff>. Fehlende Werte stehen unter „System“.</li>
        <li>In der Kopfzeile steht der Mittelwert (<code>mean=</code>). Bei einer <Begriff id="dichotom">0/1-Variable</Begriff> ist er der Anteil der Einsen (<a href="#k1-null-eins">Die 0/1-Variable</a>), als Zahl zwischen 0 und 1.</li>
      </ul>
      <InShort>Der Mittelwert einer 0/1-Variable ist der Anteil der Einsen, also die Wahrscheinlichkeit einer 1. In Prozent steht derselbe Anteil unter Valid %.</InShort>
      <Mixup>Raw % statt Valid % lesen. Raw % rechnet auch mit denen, die keine gültige Antwort haben.</Mixup>
    </Card>

    <Card id="ku3-decke" title="Prozentpunkte und ein Deckeneffekt" badge={<Bezug href="#a1-3">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead"><Begriff id="prozentpunkte">Prozentpunkte</Begriff> sind die Differenz zweier Prozentzahlen: Von 50 % auf 70 % sind es 20 Prozentpunkte. „20 % mehr“ hieße etwas anderes (20 % von 50). In Schritt 3 ziehst du zwei Anteile deiner Kreuztabelle voneinander ab, mit R als Taschenrechner.</p>
      <Frage>Warum werden die Schritte nach oben kleiner?</Frage>
      <p>Je näher ein Anteil an 100 % liegt, desto weniger Platz bleibt. Bei 99 % kann der Anteil höchstens noch um einen Prozentpunkt steigen. Das heißt <Begriff id="deckeneffekt">Deckeneffekt</Begriff>; es ist dasselbe, was du in Aufgabe 1, Schritt 1 an der S-Kurve gesehen hast.</p>
      <MoreDetail summary="Ein Bild dazu (zum Nachlesen nach Aufgabe 1, Schritt 1)">
        <Ceiling />
      </MoreDetail>
      <InShort>Nahe 100 % bringt jede weitere Stufe weniger Prozentpunkte, weil kaum noch Platz ist. Darum folgen Anteile einer S-Kurve, keiner Geraden.</InShort>
      <Mixup>„Bei hohem Pflichtgefühl wirkt es schwächer.“ In Chancen kann es genauso stark wirken; in Prozentpunkten ist oben nur kein Platz mehr.</Mixup>
    </Card>

    <Card id="ku3-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#u3-f">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <ul className="v-liste">
        <li><b>Wie viel Prozent wählen wollen:</b> die Ausgabe von Schritt 2, Spalte Valid %; derselbe Anteil steht bei <code>mean=</code>.</li>
        <li><b>Die letzte Stufe:</b> deine Rechnung aus Schritt 3, die größere Zahl zuerst.</li>
        <li><b>Warum sie so wenig bringt:</b> Prüf jede Erklärung an deinen vier Anteilen (<a href="#ku3-decke">Prozentpunkte und ein Deckeneffekt</a>).</li>
      </ul>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 4 ---------- */
export function VerstehenU4() {
  return <Abschnitt id="gu4" n={4} name="Übung 4" marke="Ü4" href="#u4" titel="Was bringt das Interesse, und wer steckt im Modell?"
    frage="Um wie viel Prozent steigt die Chance zu wählen je Stufe mehr Interesse, und warum stecken im Modell weniger Befragte, als befragt wurden?"
    ziel="Exp(B) in eine Veränderung der Chance in Prozent umgerechnet, Exp(B) des Pflichtgefühls mit und ohne das Interesse verglichen und mit der Regel in rec() und der Zahl N gesagt, wer im Modell steckt."
    weg={[
      ['Schritt 1', '#u4-p', 'Erst festlegen: Um wie viel Prozent wächst die Chance je Stufe Interesse?', 'ku4-prozent'],
      ['Schritt 2', '#a2-3', 'Exp(B) in Prozent', 'ku4-prozent'],
      ['Schritt 3', '#a2-2', 'Ohne das Interesse: zwei Modelle vergleichen', 'ku4-ohne'],
      ['Schritt 4', '#u4-f', 'Ergebnis festhalten: die Regel, der Vergleich und N', 'ku4-ergebnis'],
    ]}>

    <Card id="ku4-prozent" title="Exp(B) in Prozent" badge={<><Bezug href="#u4-p">zu Schritt 1</Bezug><Bezug href="#a2-3">zu Schritt 2</Bezug></>} tag={{ kind: 'interpret', label: 'Formel lesen lernen' }}>
      <p className="lead">Exp(B) ist ein Faktor (<a href="#k2-faktor">Exp(B): ein Faktor</a>). Ein Faktor von 1 heißt „bleibt gleich“, also 0 % Veränderung. Darum ziehst du 1 ab und nimmst mal 100.</p>
      <FormulaPercent />
      <p>Die Vorlage in Schritt 2 rechnet genau diese Formel mit dem Smartphone-Beispiel. Die markierte Zahl tauschst du gegen Exp(B) des Interesses:</p>
      <Code k="a2r" />
      <InShort>(Exp(B) − 1) × 100 ist die Veränderung der <b>Chance</b> in Prozent je Einheit. Es sind Prozent der Chance, keine Prozentpunkte der Wahrscheinlichkeit.</InShort>
      <Mixup>„Exp(B) = 0,927 heißt: Die Wahrscheinlichkeit sinkt um 7,3 % je Jahr.“ Es ist die Chance, nicht die Wahrscheinlichkeit.</Mixup>
    </Card>

    <Card id="ku4-ohne" title="Mit und ohne das Interesse" badge={<Bezug href="#a2-2">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 3 rechnest du dasselbe Modell zweimal: einmal mit dem Interesse als zweitem Prädiktor, wie in Aufgabe 2, und einmal nur mit dem Pflichtgefühl.</p>
      <Frage>Was vergleicht Exp(B) in den beiden Modellen?</Frage>
      <p>Mit dem Interesse im Modell vergleicht Exp(B) des Pflichtgefühls Menschen mit <b>gleichem Interesse</b>: Das Interesse ist eine <Begriff id="kontrollvariable">Kontrollvariable</Begriff>, wie in Sitzung 10. Ohne das Interesse vergleicht Exp(B) alle Befragten, egal wie stark sie sich für Politik interessieren. Kurz gesagt: einmal kontrolliert, einmal nicht, wie <Begriff id="nettoeffekt">Nettoeffekt</Begriff> und <Begriff id="bruttoeffekt">Bruttoeffekt</Begriff> in Sitzung 10.</p>
      <Frage>Was heißt es, wenn sich Exp(B) ändert?</Frage>
      <p>Hängt das Interesse mit beiden zusammen, mit dem Pflichtgefühl und mit der Wahlabsicht, steckt im Modell ohne das Interesse ein Teil seines Zusammenhangs mit drin. Kommt es ins Modell, wird dieser Teil herausgerechnet, und Exp(B) des Pflichtgefühls ändert sich. Bleibt Exp(B) fast gleich, ging kaum etwas davon auf das Interesse zurück. Wie es hier ausgeht, zeigt dir dein Vergleich.</p>
      <Mixup>„Ändert sich Exp(B), war das erste Modell falsch.“ Beide Zahlen stimmen; sie beantworten verschiedene Fragen: mit oder ohne gleiches Interesse.</Mixup>
    </Card>

    <Card id="ku4-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#u4-f">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <ul className="v-liste">
        <li><b>Was mit anderen Antworten passiert:</b> die Regel in <code>rec()</code> am Anfang der Vorlage aus Aufgabe 2, vor allem ihr letzter Teil (<a href="#k2-null-eins">Die abhängige Variable</a>).</li>
        <li><b>Das Interesse in Prozent:</b> deine Rechnung aus Schritt 2.</li>
        <li><b>Ohne das Interesse:</b> dein Vergleich aus Schritt 3, Exp(B) in der Zeile <code>pflicht</code> (<a href="#ku4-ohne">Mit und ohne das Interesse</a>).</li>
        <li><b>Warum so wenige im Modell:</b> <code>N:</code> oben in der Ausgabe aus Aufgabe 2, verglichen mit allen 5.246 Befragten.</li>
      </ul>
      <MoreDetail summary="Wer im Modell steckt (zum Nachlesen nach Übung 4)">
        <p>Ein Modell nutzt nur Personen, die bei allen Variablen des Modells eine gültige Antwort haben (<Begriff id="ausschluss">fallweiser Ausschluss</Begriff>, kennst du aus Sitzung 10). Wer bei einer fehlt, fällt ganz heraus. Beim Smartphone-Modell stecken darum nur Internetnutzende darin, denn <code>lm30</code> wird nur ihnen gestellt.</p>
      </MoreDetail>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 5: Wiederholung „Sitzung 7 bis 11 verknüpfen“ (28.11.2026) ----------
   Verstehen ist jederzeit offen (Fallstricke 15): Offen steht nur, wo jedes Stück gebaut wurde. Die Zusammenfassung, die Fragen eines
   Schritts beantwortet, erscheint erst, wenn alle Fragen dieses Schritts richtig sind (useAufdecken). Keine Zahl aus den Fragen. */
function NachSchritt({ schritt, children }: { schritt: keyof typeof FRAGEN_WIEDERHOLUNG; children: ReactNode }) {
  const nr = schritt.slice(-1);
  return useAufdecken(FRAGEN_WIEDERHOLUNG[schritt])
    ? <>{children}</>
    : <p className="hilfe-zeile">Die Zusammenfassung erscheint, sobald in Übung 5 alle Fragen von Schritt {nr} richtig sind.</p>;
}

export function VerstehenU5() {
  return <Abschnitt id="gu5" n={7} name="Übung 5" marke="Ü5" href="#u5" titel="Wiederholung: Sitzung 7 bis 11 verknüpfen" frage="Welches Verfahren passt zu welcher Frage, was sagen p, Intervall, B und Exp(B), und wer steckt in einem Modell?"
    ziel="Verfahren und Zahlen aus Sitzung 7 bis 11 auseinandergehalten, sie mit Sitzung 1 bis 6 verknüpft und weißt, in welcher Sitzung du jedes noch einmal nachlesen kannst."
    weg={[
      ['Schritt 1', '#u5-1', 'welches Verfahren, und was steckt im Modell?', 'kw-verfahren'],
      ['Schritt 2', '#u5-2', 'p, Intervall, B und Exp(B) deuten', 'kw-zahlen'],
      ['Schritt 3', '#u5-3', 'wer drinsteckt, in welche Richtung, und was folgt', 'kw-drin'],
    ]}>

    <Card id="kw-verfahren" title="Welches Verfahren passt?" badge={<Bezug href="#u5-1">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Seit Sitzung 5 hast du für jede Art von Frage ein Verfahren gebaut. Welches passt, hängt wie in Sitzung 2 und 6 am <Begriff id="skalenniveau">Skalenniveau</Begriff>, jetzt vor allem an dem der abhängigen Variable.</p>
      <Frage>Wo hast du was gebaut?</Frage>
      <ul style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><b>Kreuztabelle und Chi-Quadrat-Test:</b> Sitzung 5; Cramér-V und Pearson-r in Sitzung 6.</li>
        <li><b>t-Test und ANOVA:</b> Sitzung 7, Aufgabe 2 und Übung 3.</li>
        <li><b>Index aus mehreren Aussagen:</b> Sitzung 8.</li>
        <li><b>Lineare Regression:</b> Sitzung 9; mehrere Prädiktoren, Dummies und Kontrolle in Sitzung 10.</li>
        <li><b>Logistische Regression:</b> Aufgabe 1 und 2 hier.</li>
      </ul>
      <NachSchritt schritt="u5-1">
        <table className="daten voll">
          <caption>Verfahren nach der abhängigen Variable</caption>
          <thead><tr><th scope="col">abhängige Variable</th><th scope="col" style={{ textAlign: 'left' }}>die andere</th><th scope="col" style={{ textAlign: 'left' }}>Verfahren</th><th scope="col" style={{ textAlign: 'left' }}>gebaut in</th></tr></thead>
          <tbody>
            <tr><th scope="row">Kategorien</th><td style={{ textAlign: 'left' }}>Kategorien</td><td style={{ textAlign: 'left' }}>Kreuztabelle, Chi-Quadrat-Test, Cramér-V</td><td style={{ textAlign: 'left' }}>Sitzung 5 und 6</td></tr>
            <tr><th scope="row">metrisch</th><td style={{ textAlign: 'left' }}>zwei Gruppen</td><td style={{ textAlign: 'left' }}>t-Test, oder lineare Regression mit einem Dummy</td><td style={{ textAlign: 'left' }}>Sitzung 7 und 10</td></tr>
            <tr><th scope="row">metrisch</th><td style={{ textAlign: 'left' }}>mehr als zwei Gruppen</td><td style={{ textAlign: 'left' }}>ANOVA mit Tukey-Test, oder lineare Regression mit Dummies</td><td style={{ textAlign: 'left' }}>Sitzung 7 und 10</td></tr>
            <tr><th scope="row">metrisch</th><td style={{ textAlign: 'left' }}>metrisch, auch mehrere</td><td style={{ textAlign: 'left' }}>Streudiagramm und Pearson-r, lineare Regression</td><td style={{ textAlign: 'left' }}>Sitzung 6, 9 und 10</td></tr>
            <tr><th scope="row">0 oder 1</th><td style={{ textAlign: 'left' }}>eine oder mehrere</td><td style={{ textAlign: 'left' }}>logistische Regression</td><td style={{ textAlign: 'left' }}>Sitzung 11</td></tr>
          </tbody>
        </table>
        <InShort>Ein <Begriff id="dummy">Dummy</Begriff> verbindet t-Test und Regression: Bei zwei Gruppen ist sein B der Unterschied der Mittelwerte, die Konstante der Mittelwert der <Begriff id="referenzgruppe">Referenzgruppe</Begriff>. Eine dritte Variable berücksichtigst du, indem du nur Befragte mit gleichem Wert vergleichst: getrennt gerechnet wie in Sitzung 6 oder mit <code>+</code> im Modell wie in Sitzung 10.</InShort>
      </NachSchritt>
    </Card>

    <Card id="kw-zahlen" title="p, Intervall, B und Exp(B)" badge={<Bezug href="#u5-2">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Diese Zahlen stehen in fast jeder Ausgabe seit Sitzung 5. Gebaut hast du den <Begriff id="p-wert">p-Wert</Begriff> in Sitzung 5, Aufgabe 3, das <Begriff id="konfidenzintervall">Konfidenzintervall</Begriff> in Sitzung 7, Aufgabe 2, B in Sitzung 9, Aufgabe 1 und Exp(B) in Aufgabe 2 hier.</p>
      <NachSchritt schritt="u5-2">
        <table className="daten voll">
          <caption>Was die Zahl sagt, und wann sie „kein Zusammenhang“ heißt</caption>
          <thead><tr><th scope="col">Zahl</th><th scope="col" style={{ textAlign: 'left' }}>sagt</th><th scope="col" style={{ textAlign: 'left' }}>„kein Zusammenhang“</th></tr></thead>
          <tbody>
            <tr><th scope="row">p</th><td style={{ textAlign: 'left' }}>wie selten ein so großer Unterschied oder Zusammenhang in einer Welt ohne ihn wäre</td><td style={{ textAlign: 'left' }}>gibt es nicht als Wert; ein großes p heißt nur „nicht selten“</td></tr>
            <tr><th scope="row">Konfidenzintervall</th><td style={{ textAlign: 'left' }}>welche Werte der geschätzten Zahl mit den Daten vereinbar sind</td><td style={{ textAlign: 'left' }}>enthält die 0 (bei B) oder die 1 (bei Exp(B))</td></tr>
            <tr><th scope="row">B</th><td style={{ textAlign: 'left' }}>wie viele Punkte die Vorhersage je Einheit dazubekommt</td><td style={{ textAlign: 'left' }}>0</td></tr>
            <tr><th scope="row">Exp(B)</th><td style={{ textAlign: 'left' }}>der Faktor für die Chance je Einheit</td><td style={{ textAlign: 'left' }}>1</td></tr>
          </tbody>
        </table>
        <InShort>Signifikant heißt nicht groß, und nicht signifikant heißt nicht null. Wie groß ein Unterschied ist, sagen er selbst und eine <Begriff id="effektgroesse">Effektstärke</Begriff>.</InShort>
      </NachSchritt>
    </Card>

    <Card id="kw-drin" title="Wer steckt drin, und was folgt daraus?" badge={<Bezug href="#u5-3">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Drei Fragen laufen durch alle Sitzungen: Wer zählt mit? Was heißt ein hoher Wert? Und was darf man aus einem Zusammenhang schließen?</p>
      <ul style={{ margin: "4px 0 10px", paddingLeft: 20 }}>
        <li><b>Wer mitzählt:</b> <Begriff id="fehlende-werte">fehlende Werte</Begriff> in Sitzung 1; die Sample Size Matrix in Sitzung 7, Übung 4; N im Modell in Sitzung 10, Aufgabe 1 und Übung 4 hier.</li>
        <li><b>Was ein hoher Wert heißt:</b> Umpolen in Sitzung 5 und 6; Aussagen in verschiedenen Richtungen in Sitzung 8, Übung 1.</li>
        <li><b>Zusammenhang und Ursache:</b> Sitzung 5, Aufgabe 2; Modelle mit mehreren Prädiktoren in Sitzung 10.</li>
      </ul>
      <NachSchritt schritt="u5-3">
        <InShort>Ein Paar zählt alle, die bei beiden Variablen gültig geantwortet haben; ein Modell nur, wer bei allen seinen Variablen gültig ist. Eine vergessene Polung dreht bei r nur das Vorzeichen, im Index mischt sie Gegenteiliges. Und auch ein Modell mit vielen Prädiktoren zeigt Zusammenhänge, keine <Begriff id="kausalitaet">Ursachen</Begriff>.</InShort>
      </NachSchritt>
    </Card>
  </Abschnitt>;
}

/* ---------- Überblick ---------- */
export function Ueberblick() {
  return <section className="grund-block" id="g5" aria-labelledby="g5-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">✓</span>
      <div><div className="ueber">Überblick über alle Aufgaben</div><h4 id="g5-h">Logistische Regression lesen</h4></div>
    </div>
    <p className="g-intro">Alles zusammen: welche Zahl in welcher Sprache spricht, wann man logistisch rechnet und was ein Modell braucht.</p>
    <HeadingLevel.Provider value={5}>
      <Card id="k5-sprachen" title="Drei Sprachen, eine Zahl" badge={<Badge>Aufgabe 2 und Übung 1</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <p className="lead">Ein logistisches Modell gibt dir denselben Zusammenhang in mehreren Sprachen. Am Smartphone-Modell, zum Nachlesen nach Aufgabe 2:</p>
        <MoreDetail summary="Die Tabelle der Sprachen (zum Nachlesen nach Aufgabe 2, Schritt 1)">
          <table className="daten voll">
            <caption>Drei Sprachen, eine Zahl: das Alter im Smartphone-Modell</caption>
            <thead><tr><th scope="col">Sprache</th><th scope="col">Zahl in der Ausgabe</th><th scope="col">Alter im Smartphone-Modell</th><th scope="col">gilt für alle gleich?</th></tr></thead>
            <tbody>
              <tr><td>Logit</td><td>B</td><td>− 0,076 je Lebensjahr</td><td>ja</td></tr>
              <tr><td>Odds (Chance)</td><td>Exp(B)</td><td>× 0,927 je Lebensjahr, × 0,47 je zehn Jahre</td><td>ja</td></tr>
              <tr><td>Wahrscheinlichkeit</td><td><code>predict()</code></td><td>zehn Jahre älter: − 1,2 Prozentpunkte (von 30 auf 40), − 14,4 (von 70 auf 80)</td><td>nein, hängt vom Ausgangspunkt ab</td></tr>
              <tr><td>Wahrscheinlichkeit im Mittel</td><td>AME</td><td>mittlere Steigung: − 0,5 Prozentpunkte je Lebensjahr</td><td>Mittelwert über alle im Modell</td></tr>
            </tbody>
          </table>
        </MoreDetail>
        <p className="absatz">Alle Zahlen stammen aus demselben Modell, und alle sind richtig. Wer eine Zahl berichtet, sagt dazu, in welcher Sprache sie spricht. Für Laien am verständlichsten: Wahrscheinlichkeiten für Beispielpersonen oder der AME in Prozentpunkten.</p>
      </Card>

      <Card id="k5-welche" title="Welches Regressionsmodell?" badge={<Badge>linear oder logistisch</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <WhichRegression />
        <p className="hilfe-zeile">Mehr als zwei ungeordnete oder geordnete Stufen (etwa die Parteiwahl): eigene Verfahren (multinomiale, ordinale Regression), nicht Teil dieses Kurses. Oft fasst man vorher mit <code>rec()</code> zu zwei Gruppen zusammen, wie bei <code>waehlen</code> in Aufgabe 1.</p>
      </Card>

      <Card id="k5-voraus" title="Voraussetzungen" badge={<Badge>für alle Aufgaben</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <table className="daten voll">
          <caption>Voraussetzungen der logistischen Regression</caption>
          <thead><tr><th scope="col">Voraussetzung</th><th scope="col">heißt</th><th scope="col">prüfen</th><th scope="col">in dieser Sitzung</th></tr></thead>
          <tbody>
            <tr><td><Begriff id="abhaengige-variable">Abhängige Variable</Begriff> 0/1</td><td>genau zwei Ausprägungen, richtig kodiert</td><td>„Dependent Variable Encoding“: Was ist die 1?</td><td><code>waehlen</code>: 1 = würde wählen, 0 = würde nicht wählen</td></tr>
            <tr><td>Genug Fälle in der selteneren Gruppe</td><td>Faustregel: mindestens 10 Fälle der selteneren Ausprägung je Prädiktor</td><td><code>frequency()</code> der abhängigen Variable im Modell</td><td>146 Befragte, die nicht wählen wollen (gezählt), bei 2 Prädiktoren</td></tr>
            <tr><td><Begriff id="linear">Linearität</Begriff> im Logit</td><td>gleichmäßiger Verlauf: jeder Schritt eines Prädiktors ändert den Logit gleich viel</td><td>Anteile je Stufe ansehen (<code>crosstab()</code>), Hosmer-Lemeshow</td><td>Alter beim Smartphone: passt. Interesse: Bei „sehr stark“ wollen etwas weniger wählen als bei „stark“, nicht gleichmäßig; Hosmer-Lemeshow Sig. .039</td></tr>
            <tr><td>Unabhängige Fälle</td><td>jede Person einmal, nicht gruppiert</td><td>Erhebung</td><td>ALLBUS: jede befragte Person zählt einmal</td></tr>
            <tr><td>Keine perfekte Abhängigkeit der Prädiktoren</td><td>wie in Sitzung 10 (<Begriff id="multikollinearitaet">Multikollinearität</Begriff>)</td><td>Prädiktoren vergleichen</td><td>–</td></tr>
            <tr><td><Begriff id="gewichte">Gewichtung</Begriff></td><td>Aussagen über Deutschland</td><td><code>weights = wghtpew</code></td><td>ungewichtet kommt für das Pflichtgefühl ein etwas kleineres Exp(B) heraus</td></tr>
            <tr><td>Keine Ursache aus Zusammenhang</td><td>das Modell vergleicht Menschen</td><td>Begründung, nicht Statistik</td><td>Pflichtgefühl und Wahlabsicht können gemeinsame <Begriff id="kausalitaet">Ursachen</Begriff> haben</td></tr>
          </tbody>
        </table>
        <p className="absatz">Skalen wie „stimme voll zu“ bis „stimme gar nicht zu“ gehen mit ihren Codes ins Modell (die <code>Note</code> in der Ausgabe). Das setzt voraus, dass die Stufen gleich weit auseinanderliegen. Passt das nicht, kann man sie als Gruppen ins Modell nehmen, als <Begriff id="dummy">Dummys</Begriff> mit einer <Begriff id="referenzgruppe">Referenzgruppe</Begriff> (kennst du aus Sitzung 10: <code>to_dummy()</code>; die <code>Note</code> schlägt die Abkürzung <code>to_label()</code> vor).</p>
        <Mixup>„Das Modell sagt, wer wählen geht.“ Es sagt für Menschen mit bestimmten Antworten, wie viele von ihnen wählen wollen. Über eine einzelne Person und über tatsächliches Wählen sagt es nichts.</Mixup>
      </Card>
    </HeadingLevel.Provider>
  </section>;
}

/* ---------- Themen für den Reiter „Verstehen“ (Reihenfolge, Karten für die rechte Leiste) ---------- */
export const THEMEN: Thema[] = [
  { id: 'g1', n: '1', kurz: 'Aufgabe 1', titel: 'Wer will wählen gehen?', minuten: 12, Inhalt: Verstehen1, aufgabe: 1,
    karten: [['k1-worum', 'Worum es geht'], ['k1-gerade', 'Warum eine Gerade scheitert'], ['k1-sprachen', 'Drei Sprachen'], ['k1-null-eins', 'Die 0/1-Variable'], ['k1-kreuz', 'Kreuztabelle je Stufe'], ['k1-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g2', n: '2', kurz: 'Aufgabe 2', titel: 'Was heißt Exp(B) für das Pflichtgefühl?', minuten: 15, Inhalt: Verstehen2, aufgabe: 2,
    karten: [['k2-faktor', 'Exp(B): ein Faktor'], ['k2-null-eins', 'Die abhängige Variable: 0 und 1'], ['k2-modell', 'Das Modell in R'], ['k2-logit', 'Gerade im Logit, S-Kurve in Prozent'], ['k2-ausgabe', 'Die Ausgabe lesen'], ['k2-zwei', 'Bei gleichem Interesse'], ['k2-ergebnis', 'Ergebnis festhalten'], ['k2-wahrsch', 'Dein Modell in Wahrscheinlichkeiten']] },
  { id: 'g3', n: 'Ü1', kurz: 'Übung 1', titel: 'Was heißt das in Prozent?', minuten: 15, Inhalt: Verstehen3, zu: ['#a3', 'Übung 1'],
    karten: [['k3-rueckweg', 'Vom Logit zurück'], ['k3-predict', 'Beispielpersonen mit predict()'], ['k3-zwei-schritte', 'Zwei Ausgangspunkte'], ['k3-ame', 'Der AME'], ['k3-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g4', n: 'Ü2', kurz: 'Übung 2', titel: 'Erkennt das Modell, wer nicht wählen will?', minuten: 12, Inhalt: Verstehen4, zu: ['#a4', 'Übung 2'],
    karten: [['k4-tabellen', 'Drei Tabellen für die Güte'], ['k4-treffer', 'Trefferquote'], ['k4-2ll', '−2LL und Omnibus-Test'], ['k4-pseudo', 'Pseudo-R²'], ['k4-ergebnis', 'Ergebnis festhalten']] },
  { id: 'gu3', n: 'Ü3', kurz: 'Übung 3', titel: 'Wie viele wollen wählen, was bringt jede Stufe?', minuten: 6, Inhalt: VerstehenU3, zu: ['#u3', 'Übung 3'],
    karten: [['ku3-auszaehlen', 'Eine 0/1-Variable auszählen'], ['ku3-decke', 'Prozentpunkte und Deckeneffekt'], ['ku3-ergebnis', 'Ergebnis festhalten']] },
  { id: 'gu4', n: 'Ü4', kurz: 'Übung 4', titel: 'Was bringt das Interesse, wer steckt im Modell?', minuten: 8, Inhalt: VerstehenU4, zu: ['#u4', 'Übung 4'],
    karten: [['ku4-prozent', 'Exp(B) in Prozent'], ['ku4-ergebnis', 'Ergebnis festhalten']] },
  { id: 'gu5', n: 'Ü5', kurz: 'Übung 5', titel: 'Wiederholung: Sitzung 7 bis 11 verknüpfen', minuten: 5, Inhalt: VerstehenU5, zu: ['#u5', 'Übung 5'],
    karten: [['kw-verfahren', 'Welches Verfahren passt?'], ['kw-zahlen', 'p, Intervall, B und Exp(B)'], ['kw-drin', 'Wer steckt drin?']] },
  { id: 'vorweg', n: 'R', kurz: 'R lesen', titel: 'Werkzeug: R lesen', minuten: 10, Inhalt: Vorweg,
    karten: [['r1', 'Ein logistisches Modell'], ['r2', 'Vier neue Werkzeuge']] },
  { id: 'g5', n: '✓', kurz: 'Überblick', titel: 'Logistische Regression lesen', minuten: 5, Inhalt: Ueberblick,
    karten: [['k5-sprachen', 'Drei Sprachen, eine Zahl'], ['k5-welche', 'Welches Regressionsmodell?'], ['k5-voraus', 'Voraussetzungen']] },
];

/* Bilder für die ausgebauten „?“-Fenster in den Aufgaben (Engine: denk(…, { bild: Name })). Nur Erklärbilder aus Verstehen,
   alle mit dem Smartphone-Beispiel, keines mit Zahlen der Wahlabsicht.
   Die Wurzel trägt die Klasse .chapter (Raster mit Randspalte); im Fenster soll das Bild die ganze Breite nutzen, wie bei den Bausteinen. */
const einspaltig = (B: ComponentType) => () => <><style>{'[data-denkbild] > .d-wurzel{display:block}'}</style><B /></>;
export const BILDER = {
  ZeroOneTower: einspaltig(ZeroOneTower), ThreeLanguages: einspaltig(ThreeLanguages), ReadOutput: einspaltig(ReadOutput),
  FormulaPercent: einspaltig(FormulaPercent), WayBack: einspaltig(WayBack), HitRate: einspaltig(HitRate), FormulaNull: einspaltig(FormulaNull),
};
