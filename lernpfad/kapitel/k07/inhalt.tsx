// Kapitel 7, Reiter „Verstehen“ (Muster: k04/KONZEPT.md): je Aufgabe erklären, was in jedem Schritt passiert und warum.
// „Verfahren zuerst“ (25.11.2026): g1 Mittelwerte vergleichen (neu), g2 der t-Test (bisher g1 ohne k1-gruppen und k1a), g3 bis g5 wie bisher g2 bis g4,
// „Werkzeug: R lesen“ vor dem Überblick (g6). Kern und Übungen (26.11.2026): g3 bis g5 gehören zu Übung 2 bis 4 im Reiter „Übungsaufgaben“.
// Kursplan (26.11.2026): Mittelwert (Sitzung 3), Band (Sitzung 4), Welt ohne Zusammenhang und p-Wert (Sitzung 5) werden nur aufgefrischt;
// gu5 (Wer passt wohin?) und gu6 (Wann fällt die 0 hinein?) gehören zu den neuen Übungen 5 und 6, gu7 (Das Band von Hand, 29.11.2026) zu Übung 7. Karten-IDs bleiben, wo Karten nur umziehen (begriffe.json und ReadR zeigen auf k1a … k4a).
// Band in Aufgabe 1 (29.11.2026): Die Karte k1-band (bisher ku7-band, ohne den Teil zur Zahl hinter t) erklärt Teil 3 bis 5 von Schritt 2;
// gu7 heißt „Die Zahl hinter t“ mit der Karte ku7-df. Keine Karte nennt eine Lösung der Teile.
// Konzept A (30.11.2026, Prototyp k07-a2-konzept-a.html): Weg zu Teil 1 und 2 von Schritt 1 neu gefasst, k1b erklärt die t-Verteilung, k1c das Band um den wahren Unterschied.
// Aufgabe 2 neu (30.11.2026, Prototyp k07-a2-v3.html): Weg mit drei Teilen von Schritt 1; k1b, k1c, k1d und die Karten zu Übung 3 und 6 sprechen
// vom lila Stück statt vom „Rauschen“; der Warum-Absatz zum Intervall um das eigene Ergebnis steht zugeklappt „Zum Nachlesen nach Schritt 1, Teil 3“.
// Keine Übungsfragen: Die „Kurz überlegen“-Fragen der alten Grundlagen (g1b, g1c, g2c) und das Zuordnen im Überblick (ue1–ue4)
// stehen hier als rhetorische Fragen mit ihrer Antwort. Karten-IDs der alten Grundlagen (k1a … k4a) bleiben, weil
// „Ein t-Test in R“ (ReadR) auf sie verweist.
import { Badge, Card, InShort, Known, Mixup, MoreDetail } from '@atlas/chapter/blocks/Card';
import { HeadingLevel } from '@atlas/chapter/blocks/level';
import { ReadR } from '@atlas/chapter/s07/ReadR';
import { ALT, A2_SHORT } from '@atlas/chapter/s07/content';
import { CorrelationMatrix, DecisionTree, EffectRuler, FFormula, FourStones, Intervals, MeansCI, TFormula, WelchFormula } from '@atlas/chapter/s07/figures/Figures';
import { NSlider } from '@atlas/chapter/s07/figures/Interactive';
import { FarFromZero } from '@atlas/chapter/s07/figures/Machine';
import { ReadAnova, ReadTukey } from '@atlas/chapter/s07/figures/ROutput';
import '@atlas/chapter/s07/s07.css';
import type { Thema } from '../../react/typen';
import { Abschnitt, Bezug, Code, Frage } from '../../react/gemeinsam';
import { Begriff } from '@lernpfad/Begriff';
import { FLabor, PaareZaehlen, StichprobenMaschine } from './figuren';

/* Verweise zwischen den Themen: Liegt die Zielkarte in einem anderen (verborgenen) Thema, schaltet „Verstehen“ dorthin um.
   Verweise in die Aufgaben (#a…) behandelt die Engine selbst. */
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    const a = (e.target as Element | null)?.closest?.('#p-verstehen a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href')!.slice(1);
    if (!id || /^a\d/.test(id)) return;
    const ziel = document.getElementById(id);
    if (!ziel || !ziel.closest('[data-thema][hidden]')) return;
    e.preventDefault();
    (window as unknown as { Verstehen?: { zeige(id: string): void } }).Verstehen?.zeige(id);
  });
}

/* ---------- Werkzeug: R lesen (vor dem Überblick; Id „vorweg“ bleibt für Verweise) ---------- */
export function Vorweg() {
  return <section className="grund-block" id="vorweg" aria-labelledby="vorweg-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">R</span>
      <div><div className="ueber">Werkzeug, für alle Aufgaben</div><h4 id="vorweg-h">R lesen</h4></div>
    </div>
    <p className="g-intro">Aufgabe 1 beschreibt die Gruppen mit <code>describe()</code>. Ab Aufgabe 2 arbeiten die Aufgaben mit Tests aus mariposa: <code>t_test()</code>, <code>oneway_anova()</code> mit <code>tukey_test()</code> und <code>pearson_cor()</code>. Hier steht, wie so eine Kette aufgebaut ist und wie du die Ausgabe eines t-Tests Zeile für Zeile liest.</p>
    <HeadingLevel.Provider value={5}><ReadR /></HeadingLevel.Provider>
  </section>;
}

/* ---------- Aufgabe 1 ---------- */
export function Verstehen1() {
  return <Abschnitt id="g1" n={1} titel="Wer vertraut dem Bundestag mehr?" frage="Vertrauen Menschen mit Abitur dem Bundestag im Mittel mehr als Menschen ohne Abitur?"
    ziel="einen Vergleich der Mittelwerte zweier Gruppen: welche höher liegt, um wie viel, wie das zur Streuung passt, und warum ein Unterschied in einer Stichprobe schwankt."
    weg={[
      ['Schritt 1', '#a1-p', 'Erst festlegen: Welche Gruppe vertraut dem Bundestag mehr?', 'k1-gruppen'],
      ['Schritt 2', '#a1-z', 'zum Anfassen, Teil 1 und 2: Mittelwerte setzen und den Unterschied einzeichnen, an einem Beispiel mit zwei kleinen Gruppen', 'k1-abstand'],
      ['Schritt 2', '#a1-z', 'Teil 3 bis 5: das Band einer Gruppe von Hand, von den Abweichungen über die Freiheitsgrade und die Varianz zur Standardabweichung', 'k1-band'],
      ['Schritt 2', '#a1-z', 'Teil 6: den Unterschied in Bändern messen; daraus das Bild mit zwei Normalverteilungen', 'k1-abstand'],
      ['Schritt 3', '#a1-1', 'die Vorlage lesen: zwei Gruppen, je ein describe()', 'k1-mittel'],
      ['Schritt 4', '#a1-3', 'Unterschied in Punkten und Streuung in den Gruppen', 'k1-abstand'],
      ['Schritt 4', '#a1-3', 'warum der Unterschied von Stichprobe zu Stichprobe schwankt (weiter in Aufgabe 2)', 'k1a'],
      ['Schritt 4', '#a1-3', 'Ergebnis festhalten: ein erster Eindruck', 'k1-eindruck'],
    ]}>

    <Card id="k1-gruppen" title="Worum es geht: zwei Gruppen, ein Mittelwert" badge={<Bezug href="#a1-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die Frage vergleicht zwei Gruppen, Menschen mit und ohne Abitur, und zwar ihr <b>mittleres</b> Vertrauen in den Bundestag (<code>pt03</code>, 1 = gar kein Vertrauen bis 7 = großes Vertrauen).</p>
      <Frage>Darf man bei einer Skala von 1 bis 7 einen Mittelwert rechnen?</Frage>
      <p>Einen <Begriff id="mittelwert">Mittelwert</Begriff> darfst du berechnen, wenn die Abstände zwischen den <Begriff id="wert">Werten</Begriff> gleich viel bedeuten. Skalen mit sieben oder mehr geordneten <Begriff id="auspraegung">Ausprägungen</Begriff> wie das Vertrauen behandelt man in den Sozialwissenschaften meist wie <Begriff id="metrisch">metrisch</Begriff>. Das ist eine Annahme über das <Begriff id="skalenniveau">Skalenniveau</Begriff>, die du nennen solltest (mehr in <a href="#k2b">Verstehen zu Übung 2</a>).</p>
      <Frage>Warum haben nur gut 3.500 Befragte geantwortet?</Frage>
      <p>Die Frage wurde nur etwa zwei Dritteln der Befragten gestellt: 1.596 haben sie nicht bekommen, im <Begriff id="datenmatrix">Datensatz</Begriff> steht bei ihnen „<Begriff id="tnz">TNZ: SPLIT</Begriff>“. Wer noch zur Schule geht oder einen anderen Abschluss hat, gehört zu keiner der beiden Gruppen und fällt ebenfalls heraus.</p>
      <Frage>Und warum sollst du vorher festlegen, was du erwartest?</Frage>
      <p>Wer vorher eine Erwartung notiert, merkt hinterher, wo das eigene Bild danebenlag. Ohne Festlegung wirkt jedes Ergebnis im Nachhinein „klar“. Sind am Ende alle Fragen richtig, steht deine Festlegung aus Schritt 1 neben dem Ergebnis.</p>
      <InShort>Ein <b>Mittelwertvergleich</b> fragt: Liegen zwei Gruppen im Mittel verschieden hoch, und ist der Unterschied größer, als der Zufall erklären kann? Die Variable, deren Mittelwerte du vergleichst, heißt <b><Begriff id="abhaengige-variable">abhängige Variable</Begriff></b> (hier <code>pt03</code>). Die Gruppen bildet eine zweite Variable, die <b><Begriff id="unabhaengige-variable">unabhängige Variable</Begriff></b> (hier der Schulabschluss <code>educ</code>, zusammengefasst zu ohne und mit Abitur).</InShort>
    </Card>

    <Card id="k1-mittel" title="Die Vorlage lesen: zwei Gruppen, je ein describe()" badge={<Bezug href="#a1-1">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage in Schritt 3 rechnet zweimal dasselbe, einmal für jede Gruppe.</p>
      <Code k="a1_mittel" />
      <ul className="v-liste">
        <li><code>filter(educ &lt;= 3)</code> behält nur die Befragten mit den <Begriff id="code">Codes</Begriff> 1 bis 3 von <code>educ</code>: kein Abschluss, Haupt- oder Volksschulabschluss, Mittlere Reife. <code>filter(educ &gt;= 4, educ &lt;= 5)</code> behält die mit Fachhochschulreife oder Hochschulreife. <code>filter()</code> kennst du aus Sitzung 2.</li>
        <li><code>describe(pt03, weights = wghtpew)</code> beschreibt das Vertrauen in den Bundestag in der gefilterten Gruppe, <Begriff id="gewichte">gewichtet</Begriff>. <code>describe()</code> kennst du aus Sitzung 3.</li>
      </ul>
      <Frage>Was steht in der Ausgabe?</Frage>
      <ul className="v-liste">
        <li><b>Mean:</b> der <Begriff id="mittelwert">Mittelwert</Begriff>, also das Vertrauen, das die Befragten der Gruppe im Durchschnitt haben, auf der Skala von 1 bis 7.</li>
        <li><b>SD:</b> die <Begriff id="standardabweichung">Standardabweichung</Begriff>, die halbe Breite des Bands aus Sitzung 4. Sie sagt, wie weit die einzelnen Befragten typischerweise vom Mittelwert entfernt liegen, wie stark sie also <Begriff id="streuung">streuen</Begriff>.</li>
        <li><b>N:</b> die <Begriff id="fallzahl">Fallzahl</Begriff>, mit Gewicht als Summe der Gewichte. <b>Missing:</b> wer in der Gruppe keine gültige Antwort auf <code>pt03</code> hat, vor allem weil die Frage nicht gestellt wurde.</li>
        <li>Median, Range, IQR und Skewness kennst du aus Sitzung 3 und 4; für diese Aufgabe brauchst du sie nicht.</li>
      </ul>
      <Mixup>Die beiden Ausgaben sehen gleich aus. Welche zu welcher Gruppe gehört, sagt nur die Reihenfolge: oben ohne, unten mit Abitur. Lies die Kommentarzeilen mit.</Mixup>
    </Card>

    <Card id="k1-abstand" title="Wie weit auseinander? Unterschied und Streuung" badge={<><Bezug href="#a1-z">zu Schritt 2</Bezug><Bezug href="#a1-3">zu Schritt 4</Bezug><Known session={4} what="das Band" /></>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Zwei Mittelwerte zu vergleichen heißt mehr, als zu sagen, welcher größer ist. Ein Beispiel aus dem ALLBUS mit anderen Variablen: Erwerbstätige Männer arbeiten im Mittel 41,6 Stunden pro Woche, erwerbstätige Frauen 33,6 Stunden.</p>
      <Frage>Um wie viel unterscheiden sie sich?</Frage>
      <p>Um 8,0 Stunden. Dieser Unterschied hat eine Einheit, hier Stunden. Bei einer Skala wie dem Vertrauen (1 bis 7) ist die Einheit ein Skalenpunkt. Ein Unterschied von einem Punkt ist dort schon viel, weil die ganze Skala nur sechs Punkte umfasst.</p>
      <Frage>Ist das viel?</Frage>
      <p>Das hängt davon ab, wie stark die Werte ohnehin <Begriff id="streuung">streuen</Begriff>. Die <Begriff id="standardabweichung">Standardabweichung</Begriff> der Arbeitsstunden liegt bei 8,4 Stunden (Männer) und 10,3 Stunden (Frauen). Der Unterschied ist also fast so groß wie die Streuung in den Gruppen. Bei der Lebenszufriedenheit (0 bis 10) dagegen liegen Männer und Frauen im Mittel fast gleich (7,40 und 7,41), bei einer Standardabweichung von etwa 1,9: Der Unterschied verschwindet in der Streuung.</p>
      <Frage>Heißt ein höherer Mittelwert, dass alle in der Gruppe mehr haben?</Frage>
      <p>Nein. Ist der Unterschied kleiner als die Streuung, überlappen die Gruppen stark: Viele Frauen arbeiten länger als viele Männer, obwohl die Männer im Mittel vorn liegen. Ein Mittelwert beschreibt die Gruppe im Durchschnitt, nicht jede Person.</p>
      <p>Im Schritt „Zum Anfassen“ (Schritt 2) baust du genau diese Fragen an einem Beispiel mit zwei kleinen Gruppen selbst auf: Du setzt die Mittelwerte wie bei der Wippe aus Sitzung 3 und zeichnest ihren Unterschied ein. Dann baust du das Band aus Sitzung 4 für eine Gruppe von Hand (<a href="#k1-band">Von den Abweichungen zum Band</a>) und legst den Pfeil daneben, eine Standardabweichung links und rechts vom Mittelwert. Im Beispiel ist der Unterschied etwa eine Standardabweichung lang. So in Standardabweichungen gemessen, ist er eine <Begriff id="effektgroesse">Effektstärke</Begriff>: eine Zahl dafür, wie groß ein Unterschied ist, wie Cramér-V in Sitzung 6 für einen Zusammenhang.</p>
      <Frage>Und was sind die Glockenkurven am Ende?</Frage>
      <p>Glättet man die Punkte jeder Gruppe zu einer Kurve mit ihrem Mittelwert und ihrer Standardabweichung, entsteht das Bild, mit dem Lehrbücher zwei Gruppen vergleichen: zwei <Begriff id="normalverteilung">Normalverteilungen</Begriff>, grau dahinter beide Gruppen zusammen. Kurz gesagt: eine Glockenkurve als Modell, in der Mitte am höchsten und nach beiden Seiten gleich abfallend. Bei einer Normalverteilung liegen im Band von einer Standardabweichung etwa zwei von drei, im doppelten Band etwa 95 von 100. Echte Antworten auf einer Skala von 1 bis 7 trifft das Modell nur ungefähr; die Kurven reichen sogar über 1 und 7 hinaus.</p>
      <p>Dass trotz verschiedener Mittelwerte viele Personen der anderen Gruppe näher liegen, kannst du in <a href="#u5">Übung 5</a> selbst nachzählen.</p>
      <InShort>Ein <b>Mittelwertvergleich</b> beginnt mit drei Fragen: Welche Gruppe liegt im Mittel höher? Um wie viel, in der Einheit der Frage? Und wie groß ist das im Vergleich zur Streuung in den Gruppen, gemessen in Standardabweichungen? Diese Effektstärke liest du in Aufgabe 2 in R als Hedges&apos; g.</InShort>
      <Mixup>Unterschied und Streuung. Der Unterschied vergleicht zwei Mittelwerte, die Standardabweichung beschreibt, wie weit die Einzelnen in <b>einer</b> Gruppe auseinanderliegen. Erst nebeneinander sagen sie, ob sich die Gruppen deutlich trennen.</Mixup>
    </Card>

    <Card id="k1-band" title="Von den Abweichungen zum Band: Varianz und Standardabweichung" badge={<><Bezug href="#a1-z">zu Schritt 2, Teil 3 bis 5</Bezug><Known session={4} what="Standardabweichung" /></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Das Band aus Sitzung 4 reicht eine <Begriff id="standardabweichung">Standardabweichung</Begriff> nach links und rechts vom Mittelwert. R rechnet sie aus den <Begriff id="abweichung">Abweichungen</Begriff> vom Mittelwert, in drei Schritten. In Schritt 2, Teil 3 bis 5 gehst du sie mit Gruppe B aus dem Beispiel von Hand durch.</p>
      <Frage>Warum nicht einfach die Abweichungen mitteln?</Frage>
      <p>Weil sie zusammen immer 0 ergeben: Der Mittelwert ist der Schwerpunkt aus Sitzung 3, die Abweichungen nach oben und nach unten gleichen sich aus. Darum nimmt man jede Abweichung zum Quadrat. Ein Quadrat ist nie negativ, und weite Abweichungen zählen mehr als knappe.</p>
      <Frage>Warum teilt R durch n − 1 und nicht durch n?</Frage>
      <p>Steht der Mittelwert fest, legen alle Abweichungen bis auf eine die letzte schon fest. Frei sind nur n − 1 davon; diese Zahl heißt <Begriff id="freiheitsgrade">Freiheitsgrade</Begriff>. Kurz gesagt: wie viele Werte noch frei sind, wenn etwas aus denselben Daten schon festliegt. Darum enthält die Summe der Quadrate im Schnitt nur n − 1 Stück der wahren Streuung. Für die Befragten selbst wäre „durch n“ nicht falsch; als Schätzung für alle Erwachsenen fiele das Band damit aber im Schnitt etwas zu schmal aus.</p>
      <Frage>Und wie wird daraus das Band?</Frage>
      <p>Die Summe der Quadrate, geteilt durch die Freiheitsgrade, ist ein Durchschnittsquadrat: die <Begriff id="varianz">Varianz</Begriff>, eine Fläche in Punkten zum Quadrat. Seine Seite, die Wurzel daraus, ist die Standardabweichung, wieder in Punkten der Skala. Genau so rechnet R die Spalte SD in <code>describe()</code> (Schritt 3). In Sitzung 9 kommt die Varianz als Fläche wieder, wenn eine Gerade einen Teil davon erklärt.</p>
      <p>Was die Freiheitsgrade mit der Zahl in Klammern hinter t zu tun haben, zeigt <a href="#u7">Übung 7</a>.</p>
      <InShort>Varianz = Summe der quadrierten Abweichungen ÷ (n − 1), eine Fläche. Standardabweichung = ihre Wurzel, die Seite, das halbe Band. Die Freiheitsgrade n − 1 zählen, wie viele Abweichungen frei sind, wenn der Mittelwert feststeht.</InShort>
      <Mixup>Varianz und Standardabweichung messen dieselbe Streuung, aber in verschiedenen Einheiten: die Varianz in Punkten zum Quadrat, die Standardabweichung in Punkten der Skala. Das Band zeigt die Standardabweichung.</Mixup>
    </Card>

    <Card id="k1a" title="Jede Stichprobe zeigt einen anderen Unterschied" badge={<><Bezug href="#a1-3">zu Schritt 4</Bezug><Known session={5} what="Stichprobe und Stichprobenverteilung" /></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Reicht der Unterschied aus Aufgabe 1 schon als Antwort? Stell dir vor, der ALLBUS wäre die <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff>, also ganz Deutschland. Dort arbeiten erwerbstätige Männer im Mittel 7,99 Stunden pro Woche mehr als erwerbstätige Frauen, und bei der Lebenszufriedenheit (0 bis 10) liegen beide fast gleich: Frauen 0,01 Punkte höher.</p>
      <p className="absatz">Eine Umfrage fragt aber nie alle. Was sieht man, wenn man nur 50 Männer und 50 Frauen zufällig zieht, also eine kleine <Begriff id="stichprobe">Stichprobe</Begriff>? Die Simulation zieht für dich: erst 20 Stichproben einzeln, dann 980 weitere auf einmal. Jeder Unterschied landet als Kästchen in seiner <Begriff id="klasse">Klasse</Begriff>, einem Bereich von gleicher Breite. So wächst ein <Begriff id="histogramm">Histogramm</Begriff>.</p>
      <StichprobenMaschine />
      <p className="absatz">Wie in Sitzung 5 zeigt jede Stichprobe ein etwas anderes Ergebnis. Auch die gut 3.500 Befragten, die die Vertrauensfrage beantwortet haben, sind eine Stichprobe. Was das für ihren Unterschied heißt, siehst du in Aufgabe 2, wenn du die Umfrage in Gedanken wiederholst; ob er über den Zufall hinausgeht, prüft dort der <Begriff id="t-test">t-Test</Begriff>.</p>
      <InShort>Der Unterschied in einer Stichprobe schwankt von Stichprobe zu Stichprobe. Wie er schwankt, zeigt die <b><Begriff id="stichprobenverteilung">Stichprobenverteilung</Begriff></b>: Sie hat annähernd die Form einer <Begriff id="normalverteilung">Normalverteilung</Begriff>, einer Glocke um den wahren Unterschied. Ihre Breite heißt <b><Begriff id="standardfehler">Standardfehler</Begriff></b>: der typische Abstand zwischen dem Unterschied in einer Stichprobe und dem in der Grundgesamtheit.</InShort>
      <MoreDetail summary="Warum eine Normalverteilung, und warum wird sie schmaler?">
        <p>Die <Begriff id="verteilung">Verteilung</Begriff> der Arbeitsstunden selbst ist keine Normalverteilung: Viele arbeiten genau 40 Stunden, wenige 10 oder 60. Mittelwerte aus 50 Personen verteilen sich trotzdem fast normal. Dahinter steht der <b>zentrale Grenzwertsatz</b>: Je mehr Personen in einen Mittelwert eingehen, desto mehr ähnelt die Verteilung solcher Mittelwerte einer Normalverteilung, egal wie die einzelnen Werte verteilt sind. Als Faustregel reichen etwa 30 Personen je Gruppe; bei sehr <Begriff id="schiefe">schief</Begriff> verteilten Werten braucht es mehr.</p>
        <p>Mit mehr Befragten wird die Stichprobenverteilung schmaler, der Standardfehler also kleiner. Bei 50 Männern und 50 Frauen liegt er für die Arbeitsstunden bei etwa 1,88 Stunden (in den 1.000 Stichproben: 1,83). Mit dem ganzen ALLBUS, über 1.400 je Gruppe, sind es nur noch 0,35 Stunden. Wie man ihn ausrechnet, zeigt <a href="#k1b">Der t-Wert</a> in Verstehen zu Aufgabe 2.</p>
        <p>Gezogen wird hier so, dass jede Person mit ihrem Gewicht <code>wghtpew</code> zum Zug kommt; so steht der ALLBUS für Deutschland. Gezeigt werden nur Mittelwerte von je 50 Personen, keine einzelnen Antworten.</p>
      </MoreDetail>
      <Mixup>Standardabweichung und Standardfehler. Die <Begriff id="standardabweichung">Standardabweichung</Begriff> (in Aufgabe 1 das halbe Band) misst, wie stark <b>einzelne Personen</b> <Begriff id="streuung">streuen</Begriff>: Bei den Arbeitsstunden der Männer 8,4 Stunden. Der Standardfehler misst, wie stark <b>Mittelwerte oder Unterschiede</b> von Stichprobe zu Stichprobe schwanken. Er wird mit mehr Befragten kleiner, die Standardabweichung nicht.</Mixup>
    </Card>

    <Card id="k1-eindruck" title="Ergebnis festhalten: ein erster Eindruck" badge={<Bezug href="#a1-3">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die Fragen in Schritt 4 gehen deinen Vergleich durch. Jede Antwort steht in den beiden Ausgaben aus Schritt 3 oder folgt aus ihnen.</p>
      <ul className="v-liste">
        <li><b>Welche Gruppe liegt höher?</b> Spalte Mean: Die größere Zahl liegt höher. Die erste Ausgabe gehört zu ohne, die zweite zu mit Abitur.</li>
        <li><b>Um wie viele Punkte?</b> Größerer minus kleinerer Mittelwert. Gefragt ist der Abstand, also eine Zahl ohne Minus.</li>
        <li><b>Unterschied und Streuung:</b> Leg den Unterschied neben die Spalte SD beider Gruppen, wie den Pfeil neben das Band in Schritt 2 oder wie im Beispiel mit den Arbeitsstunden in <a href="#k1-abstand">Wie weit auseinander?</a>.</li>
      </ul>
      <p>Sind alle Fragen richtig, steht deine Festlegung aus Schritt 1 neben dem Ergebnis. Ob der Unterschied über den Zufall hinausgeht und wie groß er als Effektstärke ist, rechnest du in <a href="#g2">Aufgabe 2</a> nach.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 2 ---------- */
export function Verstehen2() {
  return <Abschnitt id="g2" n={2} titel="Mehr als Zufall?" frage="Geht der Unterschied im Vertrauen in den Bundestag zwischen Menschen mit und ohne Abitur über den Zufall hinaus, und wie groß ist er?"
    ziel="eine Antwort darauf, ob der Unterschied aus Aufgabe 1 über den Zufall hinausgeht, wo er plausibel liegt und wie groß er ist."
    weg={[
      ['Schritt 1', '#a2-z', 'zum Anfassen, Teil 1: die Umfrage in Gedanken wiederholen; jeder Unterschied wird ein Punkt, und das Band um zwei von drei zeigt, wie stark er wackelt (der Standardfehler)', 'k1a'],
      ['Schritt 1', '#a2-z', 'Teil 2: den Unterschied in Standardfehlern messen, der t-Wert; dazu Nullhypothese, t-Verteilung und p-Wert', 'k1b'],
      ['Schritt 1', '#a2-z', 'Teil 3: das Konfidenzintervall um dein Ergebnis legen', 'k1c'],
      ['Schritt 2', '#a2-1', 'die Vorlage lesen: rec() bildet die Gruppen, t_test() vergleicht', 'k1-vorlage'],
      ['Schritt 2', '#a2-1', 'die Zahl t: Unterschied durch Standardfehler', 'k1b'],
      ['Schritt 2', '#a2-1', 'die Vorlage zum Alter: pearson_cor()', 'k1-vorlage'],
      ['Schritt 3', '#a2-2', 'die ganze Tabelle mit summary()', 'k1-tabelle'],
      ['Schritt 3', '#a2-2', 'Vorlage 3: derselbe Vergleich als ANOVA mit Tukey', 'k1-tabelle'],
      ['Schritt 3', '#a2-2', 'p-Wert und Konfidenzintervall', 'k1c'],
      ['Schritt 3', '#a2-2', 'Hedges\' g: Wie groß ist der Unterschied?', 'k1d'],
      ['Schritt 4', '#a2-3', 'Ergebnis festhalten in der Reihenfolge eines Berichts', 'k1-ergebnis'],
    ]}>

    <Card id="k1-test" title="Worum es geht: vom Eindruck zum Test" badge={<Bezug href="#a2-z">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">In Aufgabe 1 hast du gesehen, welche Gruppe im Mittel höher liegt und um wie viel. Die Befragten sind aber eine <Begriff id="stichprobe">Stichprobe</Begriff>: Andere Befragte ergäben einen etwas anderen Unterschied (<a href="#k1a">Jede Stichprobe zeigt einen anderen Unterschied</a>).</p>
      <Frage>Was prüft ein Test?</Frage>
      <p>Ein <Begriff id="t-test">t-Test</Begriff> fragt, ob ein Unterschied dieser Größe auch dann leicht entstehen könnte, wenn es in der <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff> keinen gäbe. Dafür legt er den Unterschied neben das, was der Zufall typischerweise anrichtet. Wie, zeigen die Karten zu Schritt 1 bis 4.</p>
      <InShort>Der Vergleich aus Aufgabe 1 beschreibt die Stichprobe. Der t-Test fragt, ob der Unterschied über den Zufall hinausgeht, und die Effektstärke, wie groß er ist.</InShort>
    </Card>


    <Card id="k1-vorlage" title="Die Vorlage lesen: rec() bildet die Gruppen, t_test() vergleicht" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage in Schritt 2 macht zwei Dinge nacheinander: Sie bildet die Gruppen, und sie rechnet den Test.</p>
      <Frage>Warum nicht wieder zwei <code>filter()</code> wie in Aufgabe 1?</Frage>
      <p>Ein Test vergleicht beide Gruppen in <b>einer</b> Rechnung. Dafür braucht R eine Variable, die für jede Person sagt, zu welcher Gruppe sie gehört. Diese Variable bildet <code>rec()</code> aus <code>educ</code>, mit genau denselben Gruppen wie die beiden <code>filter()</code>-Zeilen.</p>
      <Code k="a2_kurz" />
      <ul className="v-liste">
        <li><code>mutate(abitur = rec(educ, rules = …))</code> bildet die neue <Begriff id="variable">Variable</Begriff> <code>abitur</code>. Dieses <Begriff id="rekodieren">Rekodieren</Begriff> kennst du aus Sitzung 5. <code>1:3=0 [ohne Abitur]</code> heißt: Die <Begriff id="code">Codes</Begriff> 1 bis 3 von <code>educ</code> werden zu 0 mit dem Label „ohne Abitur“. <code>4:5=1 [mit Abitur]</code> macht aus 4 und 5 die 1 „mit Abitur“. <code>else=NA</code>: Alles andere wird zum <Begriff id="fehlende-werte">fehlenden Wert</Begriff>.</li>
        <li>Danach nimmt der Test die Gruppen, die du eben mit <code>rec()</code> bildest: <code>t_test(age, group = abitur, weights = wghtpew)</code> vergleicht die Mittelwerte. Zuerst steht die abhängige Variable, nach <code>group =</code> die unabhängige Variable mit den zwei Gruppen, dann das <Begriff id="gewichte">Gewicht</Begriff>.</li>
      </ul>
      <Frage>Warum rechnet die Vorlage zuerst mit dem Alter?</Frage>
      <p>Zur Kontrolle. So weißt du, wie die Ausgabe aussehen muss, bevor du etwas änderst: <code>{A2_SHORT.age}</code>. Erst dann tauschst du im Journal die markierte Stelle <code>age</code> gegen <code>pt03</code> und führst den Block noch einmal aus. Stimmt danach etwas nicht, liegt es am Tausch.</p>
      <Frage>Was steht in dieser einen Zeile?</Frage>
      <ul className="v-liste">
        <li><code>t(5059.1)</code>: In der Klammer stehen die <Begriff id="freiheitsgrade">Freiheitsgrade</Begriff> (df). Sie hängen vor allem an der Zahl der Befragten. Eine krumme Zahl ist beim Welch-Test richtig so.</li>
        <li><code>= 22.239</code>: der <Begriff id="t-test">t-Wert</Begriff>. R rechnet immer erste minus zweite Gruppe, hier „ohne Abitur“ minus „mit Abitur“. Ein Plus heißt also: Ohne Abitur sind die Befragten im Mittel älter, mit Abitur jünger. Ein Minus hieße: Die zweite Gruppe liegt höher.</li>
        <li><code>p &lt; 0.001 ***</code>: der <Begriff id="p-wert">p-Wert</Begriff>, die Sterne sagen dasselbe.</li>
        <li><code>g = 0.625</code> und dahinter „(medium)“: Hedges&apos; g, die Effektstärke, mit der Einordnung von mariposa.</li>
        <li><code>N = 5067</code>: die <Begriff id="fallzahl">Fallzahl</Begriff>, also wie viele Befragte in den Vergleich eingehen. Mit Gewicht ist es die Summe der Gewichte, gerundet.</li>
      </ul>
      <p>Was t, p und g bedeuten, erklären die nächsten Karten: <a href="#k1b">Der t-Wert</a>, <a href="#k1c">p-Wert und Konfidenzintervall</a>, <a href="#k1d">Effektstärke</a>.</p>
      <Frage>Und die Vorlage zum Alter?</Frage>
      <Code k="a2_alter_lp" />
      <p>Mit Abitur sind die Befragten im Mittel jünger; das zeigt die Kontrolle mit <code>age</code>. Ob das Alter selbst mit dem Vertrauen zusammenhängt, sagt <Begriff id="pearson">Pearsons r</Begriff> aus Sitzung 6: <code>pearson_cor()</code> bekommt die zwei Variablen und das Gewicht und gibt eine Zeile mit r, p und N aus. Das Vorzeichen sagt die Richtung, der Betrag die Stärke, die Sterne nur, ob es über den Zufall hinausgeht. Ob das Alter den Unterschied zwischen den Gruppen erklären könnte, besprecht ihr im Plenum.</p>
      <Mixup>Die Zeile <code>t(…) = …</code> ist nur die Kurzfassung. Mittelwerte und Konfidenzintervall stehen dort nicht; die holt erst <code>summary()</code> in Schritt 3.</Mixup>
    </Card>


    <Card id="k1b" title="Der t-Wert: Unterschied durch Standardfehler" badge={<><Bezug href="#a2-z">zu Schritt 1</Bezug><Bezug href="#a2-1">zu Schritt 2</Bezug></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Wir haben nie 1.000 Stichproben, sondern eine. Wie entscheidet man mit einer einzigen, ob ein Unterschied echt ist? Man vergleicht ihn mit dem <Begriff id="standardfehler">Standardfehler</Begriff>: Ist der Unterschied viel größer als das, was der Zufall typischerweise anrichtet?</p>
      <TFormula />
      <p className="absatz">Ein t von 23 heißt: Der Unterschied ist 23 Standardfehler von der 0 entfernt, der <Begriff id="nullhypothese">Nullhypothese</Begriff> „kein Unterschied“ aus Sitzung 5. Er ist 23-mal so groß wie das, was der Zufall typischerweise anrichtet. Bei der Lebenszufriedenheit ist es umgekehrt: Unterschied −0,010, Standardfehler 0,054, t = −0,19. Der Unterschied ist viel kleiner als sein Standardfehler.</p>
      <p className="absatz">Mit nur 50 je Gruppe wäre der Standardfehler der Arbeitsstunden √(8,443² ÷ 50 + 10,287² ÷ 50) = √(1,4257 + 2,1164) ≈ 1,88 Stunden und t ≈ 7,99 ÷ 1,88 ≈ 4,2. Kleinere Stichprobe, größerer Standardfehler, kleineres t.</p>
      <Frage>Und wenn die Gruppen viermal so groß wären, bei gleichem Unterschied und gleicher Streuung?</Frage>
      <p>Dann würde t etwa doppelt so groß. Unter der Wurzel steht die Anzahl im Nenner. Viermal so viele Befragte machen den Standardfehler halb so groß (die Wurzel aus 4 ist 2), und damit wird t doppelt so groß.</p>
      <p>In der Kurzfassung aus Schritt 2 steht t direkt hinter <code>t(…) =</code>, in der ganzen Tabelle aus Schritt 3 in der Spalte t. Im Schritt „Zum Anfassen“ (Schritt 1) legst du bei einer gedachten Umfrage mit 100 Befragten je Gruppe selbst lila Stücke von je einem Standardfehler an deinen Unterschied und zählst, wie oft er hineinpasst.</p>
      <p>Danach rutschen dort die Punkte der wiederholten Umfragen auf die 0, in die Welt ohne Unterschied. Mit unendlich vielen Punkten würde daraus eine glatte Kurve: die <Begriff id="t-verteilung">t-Verteilung</Begriff>. Kurz gesagt: so verteilen sich Ergebnisse ohne echten Unterschied, in Standardfehlern gemessen. Wie weit ein Ergebnis in ihren Rändern liegt, sagt der p-Wert (nächste Karte).</p>
      <InShort>Der <b><Begriff id="t-test">t-Wert</Begriff></b> teilt den Unterschied der Mittelwerte durch seinen Standardfehler, im Bild aus Schritt 1: wie viele lila Stücke in den orangen Balken passen. Die Formel oben nennt die beiden auch Signal und Rauschen. Je weiter t von 0 weg ist, desto weniger lässt sich der Unterschied mit Zufall erklären. Der <b>t-Test für unabhängige Stichproben</b> vergleicht so die Mittelwerte zweier Gruppen.</InShort>
      <MoreDetail summary="Freiheitsgrade (df)">
        <p>In der Ausgabe steht neben t die Spalte df (<Begriff id="freiheitsgrade">Freiheitsgrade</Begriff>). Sie hängt an der Zahl der Befragten und bestimmt, wie streng R das t beurteilt. Bei mehr als etwa 100 Befragten spielt sie kaum noch eine Rolle. Dass df beim Welch-Test eine krumme Zahl ist (2763.588), ist richtig so.</p>
      </MoreDetail>
      <Mixup>Das Vorzeichen von t sagt nur, welche Gruppe höher liegt, nicht wie deutlich. t = −12 ist genauso deutlich wie t = +12.</Mixup>
    </Card>

    <Card id="k1-tabelle" title="Die ganze Tabelle: summary()" badge={<Bezug href="#a2-2">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Vorlage 2 rechnet denselben Test und hängt <code>summary()</code> an. Dann zeigt R nicht nur eine Zeile, sondern die ganze Tabelle.</p>
      <Code k="a2_tabelle" />
      <Frage>Warum bildet die Vorlage <code>abitur</code> noch einmal?</Frage>
      <p>Jede Vorlage läuft für sich; nur <code>allbus</code> muss es schon geben. Der Kommentar „wie in Vorlage 1“ meint die Kurzfassung aus Schritt 2.</p>
      <Frage>Was zeigt die Tabelle, von oben nach unten?</Frage>
      <ul className="v-liste">
        <li><b>Weighted Group Statistics:</b> je Gruppe N, Mittelwert (Mean), Standardabweichung (Std. Deviation) und Standardfehler des Mittelwerts.</li>
        <li><b>Weighted Independent Samples Test:</b> zwei Zeilen mit t, df, p, dem Unterschied der Mittelwerte (Mean Diff.), seinem Standardfehler (SE Diff.) und dem 95-%-Konfidenzintervall (95% CI Lower bis Upper). Ist die Tabelle breiter als das Fenster, setzt R sie in einem zweiten Block fort und wiederholt die Zeilennamen. Im Journal stehen dort SE Diff. und das Intervall. Du liest die Zeile „Equal variances not assumed“, den <Begriff id="welch-test">Welch-Test</Begriff>. Warum, erklärt <a href="#k2c">Verstehen zu Übung 2</a>.</li>
        <li><b>Effect Sizes:</b> Cohen&apos;s d, Hedges&apos; g, Glass&apos; Delta und die Einordnung (Magnitude). Für die Aufgaben brauchst du nur Hedges&apos; g.</li>
      </ul>
      <p>Wie du so eine Ausgabe Zeile für Zeile liest, zeigt die Karte <a href="#r2">„Ein t-Test in R“</a> unter Werkzeug: R lesen, mit Marken am Rand und den Arbeitsstunden als Beispiel.</p>
      <Frage>Und Vorlage 3?</Frage>
      <Code k="a2_anova_lp" />
      <p><code>oneway_anova()</code> ist die Varianzanalyse, der Test für mehr als zwei Gruppen aus <a href="#a4">Übung 3</a>; <code>tukey_test()</code> vergleicht danach Paar für Paar. Bei zwei Gruppen gibt es nur ein Paar, und die ANOVA kommt zum selben Schluss wie der t-Test: Ihr Kennwert F ist dann t zum Quadrat (mit der Welch-Zeile der ANOVA bis auf Rundung genau, mit der Zeile <code>F(…)</code> fast genau), p ist gleich klein. Wie F entsteht und was er bei fünf Gruppen sagt, zeigt Übung 3.</p>
      <Mixup>Ein Minus vor t und Mean Diff. ist kein Fehler. Es heißt nur: Die zweite Gruppe liegt höher. R schreibt Kommazahlen mit Punkt: <code>-0.123</code> heißt −0,123.</Mixup>
    </Card>

    <Card id="k1c" title="p-Wert und Konfidenzintervall in Worten" badge={<><Bezug href="#a2-z">zu Schritt 1</Bezug><Bezug href="#a2-2">zu Schritt 3</Bezug><Known session={5} what="p-Wert und Nullhypothese" /></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Zurück zur Lebenszufriedenheit, bei der es (fast) keinen Unterschied gibt. In Stichprobe 12 aus der Simulation lagen die Frauen trotzdem 0,60 Punkte vorn. Wie ungewöhnlich ist so ein Unterschied, wenn es in Wahrheit keinen gibt?</p>
      <h6 className="zwischen">Wie oft passiert das ohne echten Unterschied?</h6>
      <FarFromZero />
      <p className="absatz">Genau das misst der <b><Begriff id="p-wert">p-Wert</Begriff></b>, den du in Sitzung 5 gezählt hast: Angenommen, in der Grundgesamtheit gäbe es keinen Unterschied (die <b><Begriff id="nullhypothese">Nullhypothese</Begriff></b>, in Sitzung 5 die Welt ohne Zusammenhang). Wie oft käme dann ein Unterschied heraus, der mindestens so weit von 0 entfernt ist wie der in meiner Stichprobe? Für die 0,60 Punkte aus Stichprobe 12: in 127 von 1.000 Stichproben, also mit einer <Begriff id="relative-haeufigkeit">relativen Häufigkeit</Begriff> von etwa 13 %. Das ist nicht selten. Ein Unterschied von 0,8 Punkten käme dagegen nur in etwa 4 von 100 Stichproben vor. Die Gegenannahme, es gebe einen Unterschied, heißt <b>Alternativhypothese</b>.</p>
      <p className="absatz">R zieht dafür nicht 1.000 Stichproben. Es nimmt die Normalverteilung als Formel, mit dem Standardfehler aus der Karte davor, und liest dort ab, welcher Teil der Fläche unter der Kurve mindestens so weit von 0 entfernt liegt wie der gefundene Unterschied, auf beiden Seiten zusammen. Für Stichprobe 12 kommt R so auf p = 0,11, also nah an den 13 von 100 aus der Simulation. (Ganz gleich sind die Zahlen nicht, weil R nur die eine Stichprobe kennt und deren Standardfehler schätzt.)</p>
      <p className="absatz">Ist p kleiner als 0,05, nennt man den Unterschied <b>signifikant</b>: Er wäre ohne echten Unterschied selten. Die Grenze 0,05 heißt <b><Begriff id="signifikanzniveau">Signifikanzniveau</Begriff></b>, kurz α (Alpha). Sie ist eine Abmachung, keine Naturkonstante.</p>
      <p className="absatz"><Known session={5} /> Ein Stück davon kennst du schon: In Sitzung 5 hat der <Begriff id="chi-quadrat">Chi-Quadrat-Test</Begriff> „p &lt; 0.001“ gemeldet, und dort stand „kaum durch Zufall zu erklären“. In Sitzung 6 standen p-Wert und Sterne neben Zusammenhangsmaßen wie <Begriff id="cramers-v">Cramér-V</Begriff>. Es ist bei allen Tests dieselbe Logik.</p>
      <h6 className="zwischen">20 Konfidenzintervalle</h6>
      <p className="unter-zwischen">Je ein 95-%-Intervall der Arbeitsstunden-Stichproben 1 bis 20 aus der Simulation, der Punkt in der Mitte ist der Unterschied der Stichprobe.</p>
      <Intervals />
      <p className="absatz">Das <b>95-%-Konfidenzintervall</b> ist der Bereich, in dem der Unterschied in der Bevölkerung plausibel liegt. Auf lange Sicht treffen etwa 95 von 100 solcher Intervalle den wahren Wert; hier waren es 963 von 1.000. Liegt die 0 nicht im Intervall, ist der Unterschied signifikant (p &lt; 0,05). Liegt sie darin, kann man „kein Unterschied“ nicht ausschließen. In Schritt 1, Teil 3 legst du so ein Intervall selbst um dein Ergebnis.</p>
      <MoreDetail summary="Zum Nachlesen nach Schritt 1, Teil 3: Warum fängt ein Intervall um mein eigenes Ergebnis den wahren Unterschied ein?">
        <p>Das gelbe Band in Schritt 1, Teil 1 lag um den wahren Unterschied, das Intervall liegt um das eigene Ergebnis. Wie bei den 95-von-100-Grenzen aus Sitzung 5 liegen etwa 95 von 100 Stichprobenergebnisse höchstens zwei Standardfehler von der wahren Mitte entfernt, wenn sich die Ergebnisse etwa wie eine <Begriff id="normalverteilung">Normalverteilung</Begriff> verteilen. Liegt mein Ergebnis so nah, reicht ein Intervall von zwei Standardfehlern um mein Ergebnis bis zur wahren Mitte. Darum trifft es in 95 von 100 Stichproben. Es heißt aber nicht, dass 95 von 100 künftigen Ergebnissen in meinem Intervall liegen.</p>
      </MoreDetail>
      <Frage>Was folgt also aus Stichprobe 12: Frauen 0,60 Punkte vorn, p = 0,11, Intervall −1,33 bis 0,13?</Frage>
      <p>Die Stichprobe reicht nicht als Beleg: Ein Unterschied dieser Größe entsteht auch ohne echten Unterschied leicht. p = 0,11 liegt über 0,05, und die 0 liegt im Intervall. Das heißt aber nicht, dass Männer und Frauen gleich zufrieden sind; diese Stichprobe kann es nur nicht entscheiden. Nicht signifikant heißt „nicht entschieden“.</p>
      <InShort>Der <b>p-Wert</b> sagt, wie oft ein mindestens so großer Unterschied vorkäme, wenn es in der Bevölkerung keinen gäbe (Nullhypothese). Unter 0,05 (dem Signifikanzniveau α) heißt <b>signifikant</b>. Das <b>Konfidenzintervall</b> zeigt, wo der wahre Unterschied plausibel liegt; enthält es die 0, ist der Unterschied nicht signifikant.</InShort>
      <MoreDetail summary="Fehler erster Art und Sterne">
        <p>Auch ohne echten Unterschied meldet der Test manchmal „signifikant“: Bei der Lebenszufriedenheit war das in 54 von 1.000 Stichproben so, gut 5 %. Das ist der Preis der 5-%-Grenze, ein <b><Begriff id="fehlerarten">Fehler 1. Art</Begriff></b> (Fehlalarm, auch Alpha-Fehler, weil seine Wahrscheinlichkeit gerade α ist). Das Gegenstück ist der <b>Fehler 2. Art</b>: Es gibt einen Unterschied, aber der Test findet ihn nicht, etwa weil die Gruppen zu klein sind. Der Fehler 1. Art wird in <a href="#k3a">Übung 3</a> wichtig, wenn man viele Tests auf einmal rechnet.</p>
        <p>Die Sterne in der R-Ausgabe übersetzen p: * heißt p &lt; 0,05, ** p &lt; 0,01, *** p &lt; 0,001. In Sitzung 6 standen sie schon neben den Zusammenhangsmaßen; sie bedeuten dort dasselbe.</p>
      </MoreDetail>
      <Mixup>„p = 0,03 heißt: Mit 3 % Wahrscheinlichkeit ist das Ergebnis Zufall.“ Nein. p setzt voraus, dass es keinen Unterschied gibt, und fragt, wie selten die Daten dann wären. Wie wahrscheinlich die Nullhypothese selbst ist, sagt p nicht.</Mixup>
    </Card>

    <Card id="k1d" title="Wie groß ist der Unterschied? Die Effektstärke" badge={<><Bezug href="#a2-1">zu Schritt 2</Bezug><Bezug href="#a2-2">zu Schritt 3</Bezug><Known session={6} what="Effektstärke" /></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Bei den Arbeitsstunden liegen Männer 7,99 Stunden vorn. Ist das viel? Das hängt davon ab, wie stark die Stunden ohnehin streuen. Die <b><Begriff id="effektgroesse">Effektstärke</Begriff></b> (auch Effektgröße, kennst du aus Sitzung 6 als Cramér-V) sagt, wie groß ein Unterschied ist. <Begriff id="hedges-g">Hedges&apos; g</Begriff> misst ihn in Standardabweichungen: 7,988 ÷ 9,38 (gemeinsame Standardabweichung beider Gruppen) ≈ 0,85. Die beiden Gruppen liegen also knapp eine Standardabweichung auseinander.</p>
      <p className="absatz">Im Bild aus den Aufgaben ist das derselbe Pfeil mit zwei Maßstäben: Hedges&apos; g misst ihn am halben Band, in Standardabweichungen; t misst ihn am lila Stück, in Standardfehlern.</p>
      <EffectRuler />
      <InShort><b>Cohen&apos;s d</b> teilt den Unterschied durch die gemeinsame Standardabweichung. <b>Hedges&apos; g</b> ist dasselbe mit einer kleinen Korrektur; mariposa empfiehlt es und zeigt es in der Kurzfassung. <Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff>: ab 0,2 klein, ab 0,5 mittel, ab 0,8 groß. Das Vorzeichen zeigt nur die Richtung.</InShort>
      <MoreDetail summary="Warum eine eigene Zahl für die Größe?">
        <p>t und p hängen an der Zahl der Befragten, die Effektstärke nicht. Mit sehr vielen Befragten wird auch ein winziger Unterschied signifikant (mehr in <a href="#k2a">Verstehen zu Übung 2</a>). Darum berichtet man immer beides: ob ein Unterschied über den Zufall hinausgeht (p, Konfidenzintervall) und wie groß er ist (Effektstärke). mariposa schreibt die Einordnung gleich dazu: negligible, small, medium, large.</p>
      </MoreDetail>
      <Mixup>Effektstärke und Unterschied in der Einheit. 7,99 Stunden ist ein Unterschied in Stunden, 0,85 eine Effektstärke ohne Einheit. Die Effektstärke erlaubt Vergleiche zwischen Variablen mit verschiedenen Skalen.</Mixup>
    </Card>

    <Card id="k1-ergebnis" title="Ergebnis festhalten: was die Fragen wissen wollen" badge={<><Bezug href="#a2-3">zu Schritt 4</Bezug><Bezug href="#a2-b">zu Übung 1</Bezug></>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die Fragen in Schritt 4 gehen die Ausgabe aus Schritt 3 in der Reihenfolge eines Berichts durch. Jede Antwort hat einen festen Ort.</p>
      <ul className="v-liste">
        <li><b>Wie stark schwankt der Unterschied?</b> Spalte SE Diff. in der Zeile „Equal variances not assumed“: der <Begriff id="standardfehler">Standardfehler</Begriff> des Unterschieds, nicht die Standardabweichung der Befragten (Std. Deviation oben). Was er misst, steht in <a href="#k1b">Der t-Wert</a>.</li>
        <li><b>Geht das über den Zufall hinaus?</b> t und p in derselben Zeile. Was sie heißen, steht in <a href="#k1b">Der t-Wert</a> und <a href="#k1c">p-Wert und Konfidenzintervall</a>.</li>
        <li><b>Wo liegt der Unterschied plausibel?</b> 95% CI Lower bis Upper: ein Bereich für den Unterschied der Mittelwerte, nicht für einzelne Personen.</li>
        <li><b>Wie groß ist er?</b> „Effect Sizes“, Spalte Hedges&apos; g. Das Vorzeichen zeigt nur die Richtung; für die Größe zählt der Betrag. Vergleiche ihn mit den Grenzen in <a href="#k1d">Effektstärke</a>.</li>
      </ul>
      <p>Sind alle Fragen richtig, baust du in Übung 1 (im Reiter Übungsaufgaben) daraus einen Satz wie in einem Bericht, Lücke für Lücke. Was hineingehört und ein Muster mit den Arbeitsstunden steht im <a href="#kue2">Überblick</a>.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 1: das Ergebnis berichten (seit 26.11.2026; erklärt den Bericht-Baukasten, ohne Zahlen der echten Ausgabe) ---------- */
export function VerstehenU1() {
  return <Abschnitt id="gu1" n={6} name="Übung 1" marke="Ü1" href="#u1" titel="Das Ergebnis in einem Satz berichten" frage="Wie hältst du das Ergebnis aus Aufgabe 2 so fest, dass andere es nachprüfen können?"
    ziel="einen Satz wie in einem Bericht und einen Blick für die typischen Fehler, die beim Berichten passieren."
    weg={[
      ['Schritt 1', '#a2-b', 'zum Anfassen: den Satz Lücke für Lücke bauen und jeden Baustein prüfen', 'ku1-luecken'],
    ]}>

    <Card id="ku1-frage" title="Worum es geht: drei Fragen, ein Satz" badge={<Bezug href="#a2-b">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">In Aufgabe 2 hast du eine ganze Tabelle gelesen. Wer dein Ergebnis liest, braucht davon nur das Wichtigste, aber so genau, dass er es nachprüfen kann. Darum hat ein Bericht-Satz eine feste Form.</p>
      <Frage>Was gehört hinein?</Frage>
      <p>Die Mittelwerte beider Gruppen, der Unterschied in Punkten der Skala mit seinem <Begriff id="konfidenzintervall">Konfidenzintervall</Begriff>, der Test mit seinem <Begriff id="p-wert">p-Wert</Begriff>, die <Begriff id="effektgroesse">Effektstärke</Begriff>, dazu Quelle, Fallzahl und der Hinweis „gewichtet“. Ein Muster mit den Arbeitsstunden steht im <a href="#kue2">Überblick</a>.</p>
      <InShort>Ein Bericht-Satz trennt drei Fragen: Geht der Unterschied über den Zufall hinaus (p, Intervall)? Wie groß ist er (Effektstärke)? Und warum gibt es ihn? Die dritte beantwortet kein Test.</InShort>
    </Card>

    <Card id="ku1-luecken" title="Die drei Lücken und ihre Fallen" badge={<Bezug href="#a2-b">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Im Baukasten stehen Mittelwerte und Quelle schon da. Für jede Lücke gibt es einen richtigen Baustein und zwei, die typische Fehler enthalten. Oft stimmt die Zahl, aber nicht, was der Satz über sie sagt.</p>
      <Frage>Lücke 1: der Unterschied mit Intervall</Frage>
      <p>Der Unterschied steht in Punkten der Skala, das ist Mean Diff. in der Ausgabe, nicht Hedges&apos; g. Achte auf die Richtung: R zieht die zweite Gruppe von der ersten ab. Sagt dein Satz es andersherum („die zweite Gruppe höher als die erste“), drehst du das Vorzeichen um: beim Unterschied, bei beiden Enden des Intervalls, bei t und bei Hedges&apos; g.</p>
      <Frage>Lücke 2: der Test</Frage>
      <p>p ist nie genau 0. Druckt R „&lt; .001“, schreibst du „p &lt; 0,001“, nicht „p = 0,000“. Und „signifikant“ heißt: Ein so großer Unterschied wäre ohne echten Unterschied sehr selten. Bewiesen ist damit nichts, schon gar keine <Begriff id="kausalitaet">Ursache</Begriff>.</p>
      <Frage>Lücke 3: die Größe</Frage>
      <p>Die Größe sagt Hedges&apos; g, gelesen an den Grenzen 0,2, 0,5 und 0,8 (<a href="#k1d">Die Effektstärke</a>). Ein signifikanter Unterschied kann klein sein; „signifikant und darum groß“ ist ein Fehlschluss. Auch ein Unterschied in Punkten sagt allein noch nichts über die Größe, weil er nicht an der Streuung gemessen ist.</p>
      <Mixup>Fallzahl: Mit Gewicht druckt R unter N die Summe der Gewichte. Schreib dann „gewichtetes N“.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 2 ---------- */
export function Verstehen3() {
  return <Abschnitt id="g3" n={3} name="Übung 2" marke="Ü2" href="#a3" titel="Macht Abitur zufriedener?" frage="Wie groß ist der Unterschied in der Lebenszufriedenheit zwischen Menschen mit und ohne Abitur, und hängt die Antwort davon ab, wen man fragt?"
    ziel="eine Einschätzung, ob ein signifikanter Unterschied auch groß ist, und eine Begründung, wann die Welch-Zeile ein breiteres Intervall zeigt."
    weg={[
      ['Schritt 1', '#a3-p', 'Erst festlegen: Bei wem ist der Unterschied größer?', 'k2-frage'],
      ['Schritt 2', '#a3-z', 'zum Anfassen: Effektstärke und Befragte getrennt einstellen, an einem Beispiel', 'k2a'],
      ['Schritt 3', '#a3-1', 'alle Befragten: die Vorlage lesen', 'k2-vorlagen'],
      ['Schritt 3', '#a3-1', 'signifikant, aber wie groß?', 'k2a'],
      ['Schritt 4', '#a3-2', 'nur die unter 30-Jährigen: filter() vor dem Test', 'k2-vorlagen'],
      ['Schritt 4', '#a3-2', 'Passt der Test noch? Die Voraussetzungen', 'k2b'],
      ['Schritt 4', '#a3-2', 'zwei Zeilen: Student und Welch', 'k2c'],
      ['Schritt 5', '#a3-3', 'Ergebnis festhalten', 'k2-ergebnis'],
    ]}>

    <Card id="k2-frage" title="Worum es geht: derselbe Vergleich, zweimal gerechnet" badge={<Bezug href="#a3-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Du vergleichst die Lebenszufriedenheit (<code>ls01</code>, 0 bis 10) zwischen Menschen ohne und mit Abitur. Die Gruppen bildest du genau wie in Aufgabe 2.</p>
      <Frage>Warum zweimal?</Frage>
      <p>Die Aufgabe fragt, ob die Antwort davon abhängt, wen man fragt. Darum rechnest du denselben Test einmal mit allen Befragten und einmal nur mit den unter 30-Jährigen. Weniger Befragte heißt dabei: Der <Begriff id="standardfehler">Standardfehler</Begriff> wird größer (<a href="#k1b">Der t-Wert</a>).</p>
      <Frage>Was heißt „größer“ in der Festlegung?</Frage>
      <p>Gemeint ist der Unterschied der Mittelwerte in Punkten der Skala, die Spalte Mean Diff. Ob ein Unterschied signifikant ist und wie groß er im Verhältnis zur Streuung ist, sind zwei weitere Fragen. Um den Unterschied zwischen diesen Aussagen geht es in dieser Aufgabe.</p>
      <InShort>„Signifikant“, „groß“ und „größer als bei anderen“ sind drei verschiedene Aussagen. p sagt das Erste, die Effektstärke das Zweite, der Vergleich zweier Rechnungen das Dritte.</InShort>
    </Card>

    <Card id="k2-vorlagen" title="Zwei Vorlagen, eine Zeile Unterschied: filter() vor dem Test" badge={<><Bezug href="#a3-1">zu Schritt 3</Bezug><Bezug href="#a3-2">zu Schritt 4</Bezug></>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die beiden Vorlagen sind fast gleich. Beide bilden <code>abitur</code> wie in Aufgabe 2, rechnen den t-Test für <code>ls01</code> und holen mit <code>summary()</code> die ganze Tabelle.</p>
      <Code k="a3_alle" />
      <Code k="a3_jung" />
      <Frage>Was macht die zusätzliche Zeile <code>filter(age &lt; 30)</code>?</Frage>
      <p>Sie behält nur die Befragten, die jünger als 30 sind (<code>filter()</code> kennst du aus Sitzung 2). Weil sie vor <code>mutate()</code> und <code>t_test()</code> steht, rechnet alles danach nur noch mit diesen Befragten.</p>
      <Frage>Was liest du in Schritt 3, was in Schritt 4?</Frage>
      <p>In Schritt 3 den Unterschied (Mean Diff.), p und Hedges&apos; g aus der Welch-Zeile und unter „Effect Sizes“. In Schritt 4 zusätzlich beide Zeilen des Tests: „Equal variances assumed“ und „Equal variances not assumed“. Vergleiche dort SE Diff. und das <Begriff id="konfidenzintervall">Konfidenzintervall</Begriff> (95% CI), und oben in der Gruppentabelle N und Std. Deviation.</p>
      <Mixup><code>filter(age &lt; 30)</code> heißt „jünger als 30“; wer genau 30 ist, fällt heraus. Für „30 und älter“ schreibst du <code>age &gt;= 30</code>.</Mixup>
    </Card>

    <Card id="k2a" title="Signifikant oder groß?" badge={<><Bezug href="#a3-z">zu Schritt 2</Bezug><Bezug href="#a3-1">zu Schritt 3</Bezug></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Der ALLBUS fragt auch, wie wichtig einem Politik und öffentliches Leben sind (<code>li07</code>, 1 = unwichtig bis 7 = sehr wichtig). Männer sagen im Mittel 4,52, Frauen 4,41. Der Unterschied ist 0,11 Punkte, p = 0,011: signifikant. Hedges&apos; g ist aber nur 0,07, vernachlässigbar. Wie geht das zusammen? Der Regler zeigt es an einem Beispiel: Der Unterschied bleibt gleich, nur die Zahl der Befragten wächst.</p>
      <NSlider />
      <p className="absatz">Im Schritt „Zum Anfassen“ (Schritt 2) stellst du beides selbst ein: die Effektstärke, gemessen an der Streuung der Befragten, und die Zahl der Befragten, die den Standardfehler und damit t und p bestimmt.</p>
      <InShort>Ob ein Unterschied <b>signifikant</b> ist, hängt an seiner Größe <b>und</b> an der Zahl der Befragten. Mit genug Befragten wird jeder noch so kleine Unterschied signifikant. Ob er <b>bedeutsam</b> ist, sagt die Effektstärke und die inhaltliche Überlegung.</InShort>
      <MoreDetail summary="Was heißt das für den ALLBUS?">
        <p>Mit über 5.000 Befragten sind im ALLBUS viele Unterschiede signifikant, die im Alltag kaum zu spüren sind. Darum gehören zu jedem Testergebnis die Mittelwerte, der Unterschied in der Einheit der Frage und die Effektstärke. Umgekehrt ist ein nicht signifikanter Unterschied in einer kleinen Gruppe kein Beweis, dass es keinen gibt (<a href="#k1c">p-Wert und Konfidenzintervall</a>).</p>
      </MoreDetail>
      <Mixup>„Hochsignifikant“ heißt „großer Unterschied“. Nein: Bei der Wichtigkeit von Politik liegen Männer und Frauen signifikant auseinander (p = 0,011), aber nur um 0,07 Standardabweichungen.</Mixup>
    </Card>

    <Card id="k2b" title="Wann passt ein t-Test? Die Voraussetzungen" badge={<Bezug href="#a3-2">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Ein t-Test rechnet immer, auch wenn er nicht passt. Vor allem wenn eine Gruppe klein wird, wie bei den unter 30-Jährigen, lohnt der Blick auf vier Dinge.</p>
      <FourStones items={[
        <><b>Metrische abhängige Variable.</b> Einen Mittelwert darfst du berechnen, wenn die Abstände zwischen den Werten gleich viel bedeuten (kennst du aus Sitzung 2 und 3). Stunden und Alter sind metrisch. Skalen mit sieben oder mehr geordneten Ausprägungen wie das Vertrauen (1 bis 7) oder die Links-rechts-Einstufung (1 bis 10) behandelt man in den Sozialwissenschaften meist wie metrisch; das ist eine Annahme, die du nennen solltest. Bei wenigen Ausprägungen ohne gleiche Abstände nimmst du die <Begriff id="kreuztabelle">Kreuztabelle</Begriff> (Sitzung 5) oder ein Rangmaß (Sitzung 6).</>,
        <><b>Zwei unabhängige Gruppen.</b> Jede Person gehört zu genau einer Gruppe, und die Gruppen beeinflussen sich nicht. Dieselben Personen zweimal befragt (vorher und nachher) wären verbundene Stichproben; dafür gibt es andere Tests.</>,
        <><b>Genug Befragte je Gruppe.</b> Ab etwa 30 je Gruppe verteilen sich die Mittelwerte annähernd normal, auch wenn die Werte selbst schief verteilt sind (<a href="#k1a">Jede Stichprobe zeigt einen anderen Unterschied</a>); bei sehr schiefen Werten braucht es mehr. Bei sehr kleinen Gruppen müssten die Werte selbst ungefähr normalverteilt sein.</>,
        <><b>Ähnliche Streuung? Nicht nötig mit Welch.</b> Der klassische t-Test (nach Student) nimmt an, dass beide Gruppen gleich stark streuen. Diese Annahme heißt <Begriff id="varianzhomogenitaet">Varianzhomogenität</Begriff>. Der Welch-Test braucht das nicht (<a href="#k2c">Welch oder Student?</a>).</>,
      ]} />
      <p className="absatz">Für Aussagen über ganz Deutschland gewichtest du (Sitzung 6).</p>
      <InShort><b>Voraussetzungen des t-Tests:</b> metrische abhängige Variable, zwei unabhängige Gruppen, genug Befragte je Gruppe (Faustregel 30). Gleiche Streuung braucht nur der klassische Test; der Welch-Test kommt ohne aus.</InShort>
      <MoreDetail summary="Und wenn die unabhängige Variable drei Gruppen hat?">
        <p>Dann rechnet <code>t_test()</code> gar nicht erst und meldet, dass es genau zwei Gruppen braucht. Entweder du fasst mit <code>rec()</code> zu zwei Gruppen zusammen (wie bei <code>abitur</code>), oder du nimmst die Varianzanalyse aus <a href="#k3a">Übung 3</a>.</p>
      </MoreDetail>
      <Mixup>„Der t-Test braucht normalverteilte Daten.“ Bei großen Gruppen nicht: Es genügt, dass die <b>Mittelwerte</b> annähernd normalverteilt sind, und dafür sorgt bei großen Gruppen schon ihre Größe (zentraler Grenzwertsatz).</Mixup>
    </Card>

    <Card id="k2c" title="Welch oder Student? Zwei Zeilen in der Ausgabe" badge={<Bezug href="#a3-2">zu Schritt 4</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">In der ganzen Tabelle stehen zwei Zeilen: „Equal variances assumed“ (Student) und „Equal variances not assumed“ (Welch). Wann gehen sie auseinander? Zum Beispiel: Gruppe A hat 400 Befragte, die eng beieinander liegen (Standardabweichung 1). Gruppe B hat 40 Befragte, die stark streuen (Standardabweichung 3). B liegt im Mittel 0,8 Punkte höher.</p>
      <WelchFormula />
      <p className="absatz">Student nimmt eine gemeinsame Streuung an. Weil Gruppe A groß ist und eng liegt, unterschätzt er, wie unsicher der Mittelwert der kleinen, stark streuenden Gruppe B ist. Welch nimmt jede Gruppe mit ihrer eigenen Streuung und Größe. Sind die Gruppen gleich groß oder streuen sie ähnlich, kommen beide fast auf dasselbe (wie bei den Arbeitsstunden: 23,144 gegen 22,988).</p>
      <Frage>In welcher Lage unterscheiden sich die beiden Zeilen also am stärksten?</Frage>
      <p>Wenn die Gruppen ungleich groß sind und die kleine Gruppe stärker streut. Dann verlässt sich Student zu sehr auf die große Gruppe; Welch rechnet ehrlicher. Bei gleich großen Gruppen oder gleicher Streuung kommen beide fast auf dasselbe, auch bei sehr großen Gruppen.</p>
      <InShort>Der <b><Begriff id="welch-test">Welch-Test</Begriff></b> rechnet den Standardfehler mit der Streuung jeder Gruppe für sich und braucht deshalb keine gleichen Streuungen (<b>Varianzhomogenität</b>). In mariposa ist er die Zeile „Equal variances not assumed“ und steht in der Kurzfassung. Lies immer diese Zeile.</InShort>
      <MoreDetail summary="Wie erkenne ich ungleiche Streuung?">
        <p>Vergleiche in der Gruppentabelle die Spalte „Std. Deviation“. Als Faustregel gilt: Ist die größte Standardabweichung mehr als doppelt so groß wie die kleinste, unterscheiden sich die Streuungen deutlich. Mit Welch bist du in jedem Fall auf der sicheren Seite. Einen eigenen Test dafür (Levene-Test) lernst du in Sitzung 9 kennen.</p>
      </MoreDetail>
      <Mixup>„Equal variances not assumed“ heißt nicht, dass die Streuungen ungleich <b>sind</b>. Es heißt nur, dass der Test es nicht <b>voraussetzt</b>.</Mixup>
    </Card>

    <Card id="k2-ergebnis" title="Ergebnis festhalten: was die Fragen wissen wollen" badge={<Bezug href="#a3-3">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die ersten zwei Fragen gehören zu Schritt 3 (alle Befragten), die letzten zwei zu Schritt 4 (unter 30).</p>
      <ul className="v-liste">
        <li><b>Hedges&apos; g bei allen:</b> unter „Effect Sizes“, mit Minus, so wie R es druckt.</li>
        <li><b>Signifikant oder groß?</b> p sagt, ob der Unterschied über den Zufall hinausgeht; g sagt, wie groß er ist. Die Faustregel steht in <a href="#k1d">Effektstärke</a>, das Zusammenspiel in <a href="#k2a">Signifikant oder groß?</a>.</li>
        <li><b>Unterschied unter 30:</b> Spalte Mean Diff. aus Schritt 4, mit Minus.</li>
        <li><b>Warum ist ein Intervall breiter?</b> Schau oben auf N und Std. Deviation der beiden Gruppen und lies dazu <a href="#k2c">Welch oder Student?</a>.</li>
      </ul>
      <p>Sind alle Fragen richtig, steht deine Festlegung aus Schritt 1 neben dem Ergebnis.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 3 ---------- */
export function Verstehen4() {
  return <Abschnitt id="g4" n={4} name="Übung 3" marke="Ü3" href="#a4" titel="Links, rechts und der Wohnort" frage="Stehen Menschen in der Großstadt politisch weiter links als in Kleinstadt und Dorf?"
    ziel="eine Antwort darauf, ob sich die Wohnorte unterscheiden (F, p), wie stark (η²) und welche genau (Tukey), und weißt, warum ein großer Unterschied in einer kleinen Gruppe nicht signifikant sein kann."
    weg={[
      ['Schritt 1', '#a4-p', 'Erst festlegen: Wo steht man am weitesten links?', 'k3-frage'],
      ['Schritt 2', '#a4-z', 'zum Anfassen: F als Verhältnis von zwischen und innerhalb, an drei kleinen Gruppen', 'k3b'],
      ['Schritt 3', '#a4-1', 'warum nicht zehn t-Tests', 'k3a'],
      ['Schritt 3', '#a4-1', 'die Vorlage: zwei Stellen tauschen, die Ausgabe lesen', 'k3-vorlage'],
      ['Schritt 3', '#a4-1', 'F und η²: zwischen den Gruppen gegen innerhalb', 'k3b'],
      ['Schritt 4', '#a4-2', 'Tukey: welche Paare genau?', 'k3c'],
      ['Schritt 5', '#a4-3', 'Ergebnis festhalten; warum ein großer Unterschied offen bleiben kann', 'k3-ergebnis'],
    ]}>

    <Card id="k3-frage" title="Worum es geht: fünf Wohnorte, eine Skala" badge={<Bezug href="#a4-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die Befragten stufen sich selbst zwischen links und rechts ein (<code>pa01</code>, 1 = links bis 10 = rechts). Ihren Wohnort beschreiben sie ebenfalls selbst (<code>gs01</code>): Großstadt, Vorort einer Großstadt, Mittel- oder Kleinstadt, ländliches Dorf, Einzelgehöft auf dem Land.</p>
      <Frage>Was heißt „weiter links“ in Zahlen?</Frage>
      <p>Ein kleinerer Mittelwert. Wer im Mittel bei 4 steht, steht weiter links als jemand bei 5.</p>
      <Frage>Warum kein t-Test wie in Aufgabe 2?</Frage>
      <p><code>t_test()</code> vergleicht genau zwei Gruppen. Bei mehr Gruppen rechnet es gar nicht erst und meldet, dass die Gruppenvariable genau zwei Gruppen haben muss, und schlägt für drei oder mehr <code>oneway_anova()</code> vor. Fünf Wohnorte, also eine ANOVA. Warum man nicht einfach mehrere t-Tests rechnet, zeigt die nächste Karte.</p>
      <InShort>Die <b><Begriff id="anova">einfaktorielle Varianzanalyse (ANOVA)</Begriff></b> vergleicht die Mittelwerte von drei oder mehr Gruppen. „Einfaktoriell“ heißt: Es gibt eine unabhängige Variable, die die Gruppen bildet, hier den Wohnort.</InShort>
    </Card>

    <Card id="k3a" title="Viele Paare, viele Tests: Alpha-Fehler-Kumulierung" badge={<Bezug href="#a4-1">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Der ALLBUS wurde auf drei <Begriff id="erhebungsweg">Erhebungswegen</Begriff> erhoben: persönliches Interview (CAPI), online (CAWI) und auf Papier (MAIL), kennst du aus Sitzung 4. Sind die Befragten je nach Erhebungsweg unterschiedlich alt? Mit t-Tests bräuchtest du drei Vergleiche: CAPI–CAWI, CAPI–MAIL, CAWI–MAIL. Bei fünf Gruppen, wie den fünf Wohnorten, wären es schon zehn.</p>
      <PaareZaehlen />
      <p className="absatz">Jeder einzelne Test hat ein Risiko von 5 % für einen <Begriff id="fehlerarten">Fehler 1. Art</Begriff>, einen Fehlalarm (bei der Lebenszufriedenheit in der Simulation: 54 von 1.000). Rechnest du zehn Tests, ist die Chance, dass mindestens einer fälschlich anschlägt, schon etwa 40 %. (Gerechnet als 1 − 0,95 hoch Anzahl der Paare, als wären die Tests unabhängig.)</p>
      <InShort>Viele Tests auf einmal häufen Fehler 1. Art an (<b><Begriff id="mehrfachvergleiche">Alpha-Fehler-Kumulierung</Begriff></b>). Die <b>ANOVA</b> prüft deshalb mit einem einzigen Test, ob sich irgendwelche Gruppenmittelwerte unterscheiden. Welche, sagt danach ein Test für Paare, der die Zahl der Vergleiche einrechnet (<a href="#k3c">der Tukey-Test</a>).</InShort>
      <Mixup>„Mehr Tests = gründlicher.“ Ohne Korrektur heißt mehr Tests vor allem: mehr Zufallstreffer, also Fehler 1. Art.</Mixup>
    </Card>

    <Card id="k3-vorlage" title="Die Vorlage: oneway_anova() mit zwei Stellen zum Tauschen" badge={<Bezug href="#a4-1">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Vorlage in Schritt 3 ist kurz. Sie braucht kein <code>mutate()</code>, weil <code>gs01</code> die fünf Wohnorte schon als Gruppen mitbringt.</p>
      <Code k="a4_anova" />
      <ul className="v-liste">
        <li><code>oneway_anova(age, group = mode, weights = wghtpew)</code>: zuerst die abhängige Variable, nach <code>group =</code> die Gruppen, dann das Gewicht. Gleicher Aufbau wie bei <code>t_test()</code>.</li>
        <li><code>summary()</code> holt die ganze Tabelle.</li>
      </ul>
      <Frage>Warum stehen dort <code>age</code> und <code>mode</code>?</Frage>
      <p>Die Vorlage startet mit dem Beispiel dieser Karten: dem Alter nach Erhebungsweg. Führst du sie so aus, muss F = 160.989 herauskommen. Dann weißt du, dass alles läuft. Erst danach tauschst du im Journal beide markierten Stellen: <code>age</code> gegen <code>pa01</code> und <code>mode</code> gegen <code>gs01</code>.</p>
      <Frage>Wie liest du die Ausgabe?</Frage>
      <p>So sieht sie für das Beispiel aus, gekürzt auf die nötigen Zeilen. Die Marken erklärt die Liste darunter.</p>
      <ReadAnova />
      <Mixup>Steht nach dem Tausch noch 160.989 in der Ausgabe, hat R noch mit dem Alter und dem Erhebungsweg gerechnet. Dann ist eine der beiden Stellen nicht getauscht, oder der Block ist nach dem Tausch nicht neu gelaufen.</Mixup>
    </Card>

    <Card id="k3b" title="Zwischen den Gruppen gegen innerhalb der Gruppen: F" badge={<><Bezug href="#a4-z">zu Schritt 2</Bezug><Bezug href="#a4-1">zu Schritt 3</Bezug></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Die <Begriff id="anova">ANOVA</Begriff> stellt dieselbe Frage wie der t-Test, nur mit mehr Gruppen. Sie vergleicht, wie weit die Gruppenmittelwerte auseinanderliegen (wie der Unterschied beim t-Test), mit der Streuung der Befragten <b>innerhalb</b> ihrer Gruppe (wie die Bänder aus Aufgabe 1). Wie beim t-Wert gilt: Bei gleichem Abstand und mehr Befragten wird F größer.</p>
      <h6 className="zwischen">F-Labor</h6>
      <p className="unter-zwischen">Wähl Abstand und Streuung und sieh, wie sich F ändert.</p>
      <FLabor />
      <p className="absatz">Im Schritt „Zum Anfassen“ (Schritt 2) stellst du solche Lagen selbst ein. Dort siehst du F auch als Bild: die Streuung innerhalb hintereinander gelegt, bis sie die Streuung zwischen erreicht, so wie die lila Stücke, die Standardfehler, beim t-Wert.</p>
      <h6 className="zwischen">F als Bausteine</h6>
      <p className="unter-zwischen">Mit den echten Zahlen für das Alter nach Erhebungsweg (gewichtet).</p>
      <FFormula />
      <InShort>Der <b>F-Wert</b> teilt die mittlere Streuung <b>zwischen</b> den Gruppen durch die mittlere Streuung <b>innerhalb</b> der Gruppen. Ist F groß und p &lt; 0,05, unterscheiden sich mindestens zwei Gruppen im Mittel (welche, sagt <a href="#k3c">der Tukey-Test</a>). <b>Eta-Quadrat (η²)</b> ist die Effektstärke: der Anteil der gesamten Streuung, der mit der Gruppe zusammenhängt. Faustregel: ab 0,01 klein, ab 0,06 mittel, ab 0,14 groß.</InShort>
      <MoreDetail summary="Warum „Varianzanalyse“, wenn sie Mittelwerte vergleicht?">
        <p>Weil sie dafür zwei Streuungen (<Begriff id="varianz">Varianzen</Begriff>) vergleicht: die der Gruppenmittelwerte um das Gesamtmittel und die der Befragten um ihr Gruppenmittel. Eine Varianz ist die mittlere quadrierte Abweichung vom Mittelwert; ihre Wurzel ist die Standardabweichung. Fachbegriff für beide ist <b>Quadratsumme</b> (Sum of Squares). Bei zwei Gruppen kommt die ANOVA zum selben p wie der klassische t-Test; F ist dann genau t².</p>
      </MoreDetail>
      <Mixup>η² = 0,058 heißt nicht „5,8 % der Befragten“. Es heißt: 5,8 % der Unterschiede im Alter gehen damit einher, auf welchem Weg jemand befragt wurde. Die übrigen 94,2 % liegen innerhalb der Wege.</Mixup>
    </Card>

    <Card id="k3c" title="Welche Gruppen genau? Der Tukey-Test" badge={<Bezug href="#a4-2">zu Schritt 4</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Die ANOVA für das Alter nach Erhebungsweg ergibt F = 160,99, p &lt; 0,001, η² = 0,058. Irgendwo gibt es also Unterschiede. Wo genau, sagt der <b><Begriff id="tukey">Tukey-Test</Begriff></b> (Fachbegriff: Post-hoc-Test, „danach“). Er vergleicht alle Paare und rechnet dabei ein, dass es mehrere Vergleiche sind.</p>
      <Code k="a4_tukey" />
      <p>Die Tabelle unten zeigt das Beispiel Alter nach Erhebungsweg (drei Paare); mit <code>pa01</code> und <code>gs01</code> stehen dort zehn Paare.</p>
      <Frage>Warum steht <code>tukey_test()</code> zwischen <code>oneway_anova()</code> und <code>summary()</code>?</Frage>
      <p><code>tukey_test()</code> arbeitet mit dem Ergebnis der ANOVA weiter, darum kommt es direkt danach. <code>summary()</code> gehört ans Ende. Steht <code>summary()</code> vor <code>tukey_test()</code>, meldet R einen Fehler. Ohne <code>summary()</code> zählt die Kurzfassung nur, wie viele Paare signifikant sind; mit <code>summary()</code> siehst du jedes Paar.</p>
      <h6 className="zwischen">Mittelwerte mit Intervall</h6>
      <MeansCI />
      <h6 className="zwischen">Tukey-Tabelle lesen</h6>
      <ReadTukey after={<p className="absatz">{ALT.tukeyAge}</p>} />
      <p className="absatz">In der ANOVA-Ausgabe steht außerdem eine Zeile „Welch“ unter „Robust Tests of Equality of Means“. Sie ist die Welch-Fassung der ANOVA und braucht, wie der Welch-Test in <a href="#k2c">Übung 2</a>, keine gleichen Streuungen. Hier: 166,127, ebenfalls p &lt; 0,001. Kommen klassische Zeile und Welch-Zeile zum selben Schluss, kannst du dich auf das Ergebnis verlassen. Die Streuungen liegen hier eng beieinander: größte durch kleinste Standardabweichung 18,26 ÷ 16,59 ≈ 1,10.</p>
      <InShort>Nach einer signifikanten ANOVA zeigt der <b>Tukey-Test</b>, welche Paare sich unterscheiden. Seine p-Werte sind für die Zahl der Vergleiche <b>korrigiert</b> (adjustiert). Ein Paar unterscheidet sich signifikant, wenn p &lt; 0,05 ist; dann enthält auch sein Intervall die 0 nicht.</InShort>
      <MoreDetail summary="Voraussetzungen der ANOVA">
        <p>Dieselben wie beim t-Test: metrische abhängige Variable, unabhängige Gruppen, genug Befragte je Gruppe. Die klassische ANOVA und Tukey setzen zusätzlich ähnliche Streuungen voraus; prüf das an der Spalte Std. Deviation (Faustregel: größte höchstens doppelt so groß wie die kleinste) und an der Welch-Zeile. Bei sehr kleinen Gruppen wird jeder Vergleich mit dieser Gruppe unsicher.</p>
      </MoreDetail>
      <Mixup>„ANOVA signifikant = alle Gruppen unterscheiden sich.“ Nein: Es reicht, dass sich eine Gruppe von einer anderen unterscheidet. Welche, sagt erst Tukey, und oft sind es nicht alle Paare.</Mixup>
    </Card>

    <Card id="k3-ergebnis" title="Ergebnis festhalten: und warum ein großer Unterschied offen bleiben kann" badge={<Bezug href="#a4-3">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die Fragen in Schritt 5 folgen der Ausgabe von oben nach unten.</p>
      <ul className="v-liste">
        <li><b>Wo am weitesten links?</b> „Weighted Descriptive Statistics“, Spalte Mean: der kleinste Mittelwert.</li>
        <li><b>F:</b> „Weighted ANOVA Results“, Zeile „Between Groups“, Spalte F (Marke ② im Beispiel oben).</li>
        <li><b>η²:</b> unter „Effect Sizes“, Spalte Eta Squared. Was der Wert bedeutet, steht in <a href="#k3b">Zwischen den Gruppen gegen innerhalb</a>, „Häufige Verwechslung“.</li>
        <li><b>Signifikante Paare:</b> in der Tukey-Tabelle aus Schritt 4 die Zeilen mit p-value unter .05 zählen, also die mit Sternen.</li>
      </ul>
      <Frage>Wie kann ein großer Unterschied nicht signifikant sein?</Frage>
      <p>Der Standardfehler hängt an der Zahl der Befragten: Sie steht unter dem Bruchstrich (<a href="#k1b">Der t-Wert</a>). Hat eine Gruppe nur wenige Befragte, ist ihr Mittelwert unsicher, der Standardfehler groß und das Intervall breit. Es kann dann über die 0 reichen, obwohl der Unterschied groß aussieht. Nicht signifikant heißt in so einem Fall „nicht entschieden“, nicht „gleich“ (<a href="#k1c">p-Wert und Konfidenzintervall</a>). Darum schaust du für so ein Paar auf N in der Gruppentabelle und auf Std. Error in der Tukey-Zeile.</p>
      <p>Sind alle Fragen richtig, steht deine Festlegung aus Schritt 1 neben dem Ergebnis.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 4 ---------- */
export function Verstehen5() {
  return <Abschnitt id="g5" n={5} name="Übung 4" marke="Ü4" href="#a5" titel="Vertrauen in Institutionen" frage="Hängt das Vertrauen in verschiedene Institutionen zusammen, und spielt das Alter dabei eine Rolle?"
    ziel="einen Blick dafür, wie man eine Korrelationsmatrix liest: das stärkste Paar, signifikante und nicht signifikante Paare, die Fallzahl je Paar."
    weg={[
      ['Schritt 1', '#a5-p', 'Erst festlegen: Welches Paar hängt am stärksten zusammen?', 'k4-frage'],
      ['Schritt 2', '#a5-1', 'die Vorlage und die Matrix lesen', 'k4a'],
      ['Schritt 3', '#a5-2', 'Ergebnis festhalten', 'k4-ergebnis'],
    ]}>

    <Card id="k4-frage" title="Worum es geht: vier Vertrauensfragen und das Alter" badge={<Bezug href="#a5-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Vier Fragen nach dem Vertrauen (1 = gar kein Vertrauen bis 7 = großes Vertrauen): in den Bundestag (<code>pt03</code>), die Bundesregierung (<code>pt12</code>), die Polizei (<code>pt14</code>) und die Hochschulen und Universitäten (<code>pt11</code>). Dazu das Alter (<code>age</code>).</p>
      <Frage>Was heißt hier „hängen zusammen“?</Frage>
      <p>Hier gibt es keine Gruppen, sondern nur Variablen mit vielen Ausprägungen. Ob zwei davon <Begriff id="zusammenhang">zusammenhängen</Begriff>, misst <Begriff id="pearson">Pearsons r</Begriff> (kennst du aus Sitzung 6): Das Vorzeichen sagt die Richtung, der Betrag die Stärke.</p>
      <Frage>Warum eine Matrix?</Frage>
      <p>Fünf Variablen ergeben zehn Paare. Statt zehnmal <code>pearson_cor()</code> mit zwei Variablen zu rechnen, gibst du ihm alle fünf auf einmal. Heraus kommt eine Tabelle mit allen Paaren.</p>
      <InShort>Eine <b><Begriff id="korrelationsmatrix">Korrelationsmatrix</Begriff></b> zeigt die Korrelation jedes Paars aus mehreren Variablen in einer Tabelle.</InShort>
    </Card>

    <Card id="k4a" title="Die Korrelationsmatrix lesen" badge={<><Bezug href="#a5-1">zu Schritt 2</Bezug><Known session={6} what="Pearsons r" /></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Die Vorlage in Schritt 2 gibt <code>pearson_cor()</code> fünf Variablen, dazu das Gewicht. <code>summary()</code> holt die ganze Ausgabe, darin die „Correlation Matrix“ und die „Sample Size Matrix“.</p>
      <Code k="a5_matrix" />
      <p className="absatz">Wie man so eine Matrix liest, zeigt ein Beispiel mit vier anderen Variablen: Hängen Alter, Arbeitsstunden, Lebenszufriedenheit und Gesundheit zusammen? Vier Variablen, sechs Paare.</p>
      <CorrelationMatrix />
      <p className="absatz">Am stärksten hängen Lebenszufriedenheit und Gesundheit zusammen: r = −0,38 (95-%-KI −0,403 bis −0,357). Das Minus erschreckt nur auf den ersten Blick: Bei <code>hs01</code> heißt 1 „sehr gut“ und 5 „schlecht“. Wer seine Gesundheit schlechter einschätzt (höhere Zahl), ist also im Mittel weniger zufrieden. Die Gesundheit hat nur fünf geordnete Ausprägungen; für die Übersicht steht sie hier mit in der Matrix, für eine genaue Aussage über dieses eine Paar wäre <Begriff id="spearman">Spearman-ρ</Begriff> passender (kennst du aus Sitzung 6). Die Arbeitsstunden hängen mit keiner der drei anderen Variablen signifikant zusammen; sie haben nur rund 2.950 Erwerbstätige angegeben.</p>
      <InShort>Eine <b>Korrelationsmatrix</b> zeigt die Korrelation jedes Paars aus mehreren Variablen. Die Diagonale ist immer 1, die beiden Hälften sind gleich. Jedes Paar hat sein eigenes N (<b><Begriff id="ausschluss">paarweiser Ausschluss</Begriff></b>) und seinen eigenen Test. Beim fallweisen Ausschluss fiele dagegen jede Person ganz heraus, der eine Angabe fehlt.</InShort>
      <MoreDetail summary="Viele Paare, viele Tests">
        <p>Vier Variablen ergeben 6 Paare, zehn Variablen schon 45. Jedes Paar ist ein eigener Test mit 5 % Risiko für einen Fehler 1. Art (<a href="#k3a">Viele Paare, viele Tests</a>). Gäbe es zwischen zehn Variablen gar keinen Zusammenhang, würden trotzdem im Mittel etwa zwei Paare (45 × 0,05 = 2,25) Sterne bekommen. Darum achtest du in großen Matrizen vor allem auf starke und inhaltlich erwartete Zusammenhänge, nicht auf einzelne Sterne. Und wie beim t-Test gilt: Bei Tausenden Befragten sind auch sehr kleine r signifikant (age × ls01: r = 0,075).</p>
      </MoreDetail>
      <Mixup>Ein Minus heißt nicht „schlecht“ oder „kein Zusammenhang“. Es sagt nur die Richtung: Steigt die eine Zahl, sinkt die andere. Was das inhaltlich heißt, hängt davon ab, wie die Variablen <Begriff id="kodieren">kodiert</Begriff> sind.</Mixup>
    </Card>

    <Card id="k4-ergebnis" title="Ergebnis festhalten: was die Fragen wissen wollen" badge={<Bezug href="#a5-2">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Alle Antworten stehen in der Ausgabe aus Schritt 2.</p>
      <ul className="v-liste">
        <li><b>r eines Paars:</b> die Zelle in der Zeile der einen und der Spalte der anderen Variable (oder umgekehrt), ohne Sterne gelesen.</li>
        <li><b>Wie viele Paare signifikant?</b> In einer Hälfte der Matrix die Zellen mit Sternen zählen, ohne die Diagonale (Marken ① bis ③ im Beispiel).</li>
        <li><b>Was folgt aus einem kleinen r mit Sternen?</b> Was die Sterne sagen und was die Zahl, steht in <a href="#k4a">„Die Korrelationsmatrix lesen“</a>; denk an <a href="#k2a">„Signifikant oder groß?“</a> (Übung 2).</li>
        <li><b>Warum verschiedene N?</b> Lies Marke ④ im Beispiel, und denk an <a href="#k1-gruppen">Aufgabe 1</a>: Wem wurden die Vertrauensfragen überhaupt gestellt, und wem das Alter?</li>
      </ul>
      <p>Sind alle Fragen richtig, steht deine Festlegung aus Schritt 1 neben dem Ergebnis.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 5: Wer passt wohin? (bisher Aufgabe 1, Teil 4, und Aufgabe 2, Teil 2 „Über Kreuz“ im Schritt „Zum Anfassen“) ---------- */
export function VerstehenU5() {
  return <Abschnitt id="gu5" n={7} name="Übung 5" marke="Ü5" href="#u5" titel="Wer passt wohin?" frage="Beschreibt ein Mittelwert jede Person seiner Gruppe?"
    ziel="einen Blick dafür, wie stark sich zwei Gruppen trotz verschiedener Mittelwerte überlappen können."
    weg={[
      ['Schritt 1', '#u5-z', 'zum Anfassen: im Beispiel die Personen antippen, die näher am Mittelwert der anderen Gruppe liegen, dann bei den echten Befragten die Balken jenseits des Mittelwerts der anderen Gruppe', 'ku5-kreuz'],
    ]}>

    <Card id="ku5-kreuz" title="Gruppe im Mittel, Person im Einzelnen" badge={<Bezug href="#u5-z">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Im Beispiel aus Aufgabe 1 liegen die Mittelwerte 1,7 Punkte auseinander, etwa eine <Begriff id="standardabweichung">Standardabweichung</Begriff>. Das klingt nach einem klaren Unterschied.</p>
      <Frage>Wie findest du heraus, wer eher zur anderen Gruppe passt?</Frage>
      <p>Für jede Person vergleichst du zwei Abstände: zum <Begriff id="mittelwert">Mittelwert</Begriff> der eigenen Gruppe und zum Mittelwert der anderen. Ist der zweite kleiner, beschreibt der Mittelwert der anderen Gruppe diese Person besser. Am einfachsten geht es über die Mitte zwischen beiden roten Strichen: Wer jenseits dieser Mitte liegt, liegt der anderen Gruppe näher.</p>
      <Frage>Was zeigt das?</Frage>
      <p>Auch bei einem Unterschied von einer Standardabweichung liegen mehrere Personen der anderen Gruppe näher, und die Bänder überlappen. Bei den echten Befragten aus Aufgabe 1 zählst du in Teil 2 nicht Personen, sondern Prozente: Die gestrichelte Linie verlängert den Mittelwert der einen Gruppe, und du zählst die Balken der anderen Gruppe zusammen, die jenseits davon liegen.</p>
      <InShort>Ein Mittelwert beschreibt die Gruppe, nicht jede Person. Wie stark sich zwei Gruppen überlappen, hängt davon ab, wie lang der Unterschied im Vergleich zur Standardabweichung ist.</InShort>
      <Mixup>Wer näher an der anderen Gruppe liegt, gehört trotzdem zu seiner eigenen. Die Übung fragt nur, wie gut der Mittelwert jede Person beschreibt.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 6: Wann fällt die 0 hinein? (bisher Aufgabe 2, letzter Teil im Schritt „Zum Anfassen“) ---------- */
export function VerstehenU6() {
  return <Abschnitt id="gu6" n={8} name="Übung 6" marke="Ü6" href="#u6" titel="Wann fällt die 0 hinein?" frage="Ab wie vielen Befragten je Gruppe wäre der Unterschied aus Aufgabe 2 signifikant?"
    ziel="ein Gefühl dafür, wie die Zahl der Befragten das Konfidenzintervall breiter oder schmaler macht, und was es heißt, wenn die 0 darin liegt."
    weg={[
      ['Schritt 1', '#u6-z', 'zum Anfassen: erst schätzen, dann die kleinste Gruppengröße suchen, bei der die 0 noch draußen liegt', 'ku6-null'],
    ]}>

    <Card id="ku6-null" title="Wenige Befragte, breites Intervall" badge={<><Bezug href="#u6-z">zu Schritt 1</Bezug><Known session={5} what="Signifikanz" /></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Das 95-%-<Begriff id="konfidenzintervall">Konfidenzintervall</Begriff> reicht einige <Begriff id="standardfehler">Standardfehler</Begriff> nach links und rechts vom Unterschied (wie viele, zeigt Aufgabe 2, Schritt 1, Teil 3). Der Standardfehler hängt an der Zahl der Befragten: Viermal so viele machen ihn halb so groß.</p>
      <Frage>Was passiert, wenn du den Regler nach links schiebst?</Frage>
      <p>Mit weniger Befragten wird der Standardfehler, das lila Stück, länger und das Intervall breiter. Irgendwann reicht sein linkes Ende über die 0. Dann ist „kein Unterschied“ mit diesen Daten nicht auszuschließen, und der Unterschied ist nicht <Begriff id="signifikanzniveau">signifikant</Begriff>. Derselbe Unterschied, dieselbe Streuung: Es entscheidet nur die Zahl der Befragten.</p>
      <Frage>Und warum zuerst schätzen?</Frage>
      <p>Viele schätzen, dass man für einen Unterschied dieser Größe Hunderte Befragte je Gruppe braucht. Deine Schätzung steht nach dem Prüfen neben dem Ergebnis. In Sitzung 5 hast du dasselbe vielleicht in Übung 5 mit Prozentpunkten gesehen.</p>
      <InShort>Liegt die 0 im Konfidenzintervall, ist der Unterschied nicht signifikant. Das heißt nicht „kein Unterschied“, sondern: Mit so wenigen Befragten lässt es sich nicht entscheiden.</InShort>
      <Mixup>„Nicht signifikant heißt gleich.“ Nein. Mit wenigen Befragten ist das Intervall breit und enthält viele Werte, die 0 ebenso wie einen deutlichen Unterschied.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 7: Die Zahl hinter t (29.11.2026 als „Das Band von Hand“; Teil 1 bis 3 stehen seit dem Umbau in Aufgabe 1, Karte k1-band).
   Nennt keine Lösung. ---------- */
export function VerstehenU7() {
  return <Abschnitt id="gu7" n={9} name="Übung 7" marke="Ü7" href="#u7" titel="Die Zahl hinter t" frage="Was bedeutet die Zahl in Klammern hinter t, wenn man zwei Gruppen vergleicht?"
    ziel="warum die Freiheitsgrade eines t-Tests etwa die Zahl der Befragten minus 2 sind und warum R damit das Intervall bei wenigen Befragten etwas breiter macht."
    weg={[
      ['Schritt 1', '#u7-z', 'zum Anfassen: die freien Abweichungen zweier Gruppen zählen, dann lesen, wie viele Standardfehler R für das Intervall nimmt', 'ku7-df'],
    ]}>

    <Card id="ku7-df" title="Die Zahl hinter t: Freiheitsgrade bei zwei Gruppen" badge={<><Bezug href="#u7-z">zu Schritt 1</Bezug><Bezug href="#k1-band">aus Aufgabe 1</Bezug></>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">In Aufgabe 1 hast du gesehen: Steht der Mittelwert fest, legen alle <Begriff id="abweichung">Abweichungen</Begriff> bis auf eine die letzte schon fest. Frei sind nur n − 1, die <Begriff id="freiheitsgrade">Freiheitsgrade</Begriff> (<a href="#k1-band">Von den Abweichungen zum Band</a>).</p>
      <Frage>Was hat das mit der Zahl hinter t zu tun?</Frage>
      <p>Bei zwei Gruppen hat jede ihren eigenen Mittelwert, und jeder legt eine Abweichung fest. Die Freiheitsgrade des t-Tests sind darum etwa die Zahl der Befragten minus 2; der Welch-Test landet etwas darunter. Mit wenigen Freiheitsgraden sind die Standardabweichungen selbst noch unsicher geschätzt. Dann nimmt R für das 95-%-Intervall etwas mehr als zwei Standardfehler, mit vielen Befragten fast genau 1,96.</p>
      <InShort>Die Zahl in Klammern hinter t sind die Freiheitsgrade: bei zwei Gruppen etwa die Befragten minus 2. Sie bestimmen, wie viele Standardfehler R für das Intervall nimmt; ab einigen Hundert Befragten sind es fast genau 1,96.</InShort>
      <Mixup>Die Freiheitsgrade sind nicht die Zahl der Befragten. Sie zählen, wie viele Abweichungen frei sind, wenn die Mittelwerte feststehen.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Überblick ---------- */
export function Ueberblick() {
  return <section className="grund-block" id="g6" aria-labelledby="g6-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">✓</span>
      <div><div className="ueber">Überblick über alle Aufgaben</div><h4 id="g6-h">Vergleichen, prüfen, berichten</h4></div>
    </div>
    <p className="g-intro">Alle Aufgaben und Übungen zusammen: welches Verfahren wann passt, was es voraussetzt und was in einen Bericht gehört.</p>
    <HeadingLevel.Provider value={5}>
      <Card id="kue1" title="Welches Verfahren?" badge={<Badge>t-Test, ANOVA, Korrelation</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <p className="lead">Welches Verfahren passt, entscheiden zwei Fragen: Ist die Variable, deren Werte du vergleichst, metrisch? Und wie viele Gruppen gibt es?</p>
        <DecisionTree />
        <Frage>Wie passt das zu den Aufgaben?</Frage>
        <ul className="v-liste">
          <li>Aufgabe 1, Aufgabe 2 und Übung 2: eine metrisch behandelte Variable (Vertrauen, Lebenszufriedenheit), zwei Gruppen (ohne und mit Abitur). Erst die Mittelwerte vergleichen (Aufgabe 1), dann testen → <b>t-Test</b>, Welch-Zeile.</li>
          <li>Übung 3: eine metrisch behandelte Variable (Links-rechts), fünf Gruppen (Wohnorte) → <b>ANOVA, danach Tukey</b>.</li>
          <li>Übung 4: mehrere Variablen mit vielen Stufen, keine Gruppen → <b>Korrelationsmatrix</b>.</li>
        </ul>
        <Frage>Und bei anderen Fragen?</Frage>
        <ul className="v-liste">
          <li>„Verdienen Menschen in Ost und West im Mittel gleich viel (Nettoeinkommen in Euro)?“ Eine metrische Variable, zwei Gruppen: <b>t-Test</b>.</li>
          <li>„Unterscheidet sich die Lebenszufriedenheit (0 bis 10) zwischen den fünf Schichten?“ Metrisch behandelt, fünf Gruppen: <b>ANOVA</b>, danach Tukey für die Paare.</li>
          <li>„Hängen Alter, Einkommen und Arbeitsstunden miteinander zusammen?“ Drei metrische Variablen, keine Gruppen: <b>Korrelationsmatrix</b>.</li>
          <li>„Wählen Frauen und Männer verschiedene Parteien?“ Die Partei ist <Begriff id="nominal">nominal</Begriff>, ein Mittelwert ergibt keinen Sinn: <b>Kreuztabelle</b> (Sitzung 5).</li>
        </ul>
        <InShort>Erst das <Begriff id="skalenniveau">Skalenniveau</Begriff>, dann die Zahl der Gruppen. Zwei Gruppen: t-Test. Drei oder mehr: ANOVA mit Tukey. Zwei metrische Variablen: Korrelation.</InShort>
      </Card>

      <Card id="kue2" title="Voraussetzungen und Bericht" badge={<Badge>für alle Aufgaben</Badge>} tag={{ kind: 'interpret', label: 'Deuten' }}>
        <div className="box-gruen">
          <h6>Voraussetzungen je Verfahren</h6>
          <table className="daten voll">
            <caption className="sr-only">Voraussetzungen je Verfahren</caption>
            <thead><tr><th scope="col">Verfahren</th><th scope="col">braucht</th><th scope="col">Vorsicht</th></tr></thead>
            <tbody>
              <tr><td>t-Test</td><td>metrische Variable, zwei unabhängige Gruppen, genug Befragte je Gruppe (Faustregel 30)</td><td>Welch-Zeile lesen. Signifikant heißt nicht groß: Hedges&apos; g nennen.</td></tr>
              <tr><td>ANOVA</td><td>wie t-Test, drei oder mehr Gruppen</td><td>Klassisches F und Tukey setzen ähnliche Streuungen voraus: Std. Deviation vergleichen, Welch-Zeile prüfen. <Begriff id="eta-quadrat">η²</Begriff> nennen.</td></tr>
              <tr><td>Tukey</td><td>eine ANOVA davor</td><td>Kleine Gruppen machen Vergleiche unsicher; nicht signifikant heißt nicht gleich.</td></tr>
              <tr><td>Korrelationsmatrix</td><td>metrische Variablen (oder viele geordnete Stufen)</td><td>Viele Paare, viele Fehler 1. Art; Vorzeichen nach Kodierung lesen; N je Paar verschieden.</td></tr>
            </tbody>
          </table>
          <p className="box-notiz">Für alle gilt: Ein Test sagt, ob ein Unterschied über den Zufall hinausgeht, nicht warum es ihn gibt. Ob das Abitur, der Wohnort oder etwas Drittes dahintersteckt (<Begriff id="drittvariable">Drittvariable</Begriff>, kurz gesagt: ein drittes Merkmal, das mit beiden zusammenhängt; genauer in Sitzung 10), klärt kein Mittelwertvergleich. Und für Aussagen über Deutschland gewichtest du.</p>
        </div>
        <h6 className="zwischen">So berichtest du einen Mittelwertvergleich</h6>
        <p className="unter-zwischen">Ein Muster mit den Arbeitsstunden aus „Ein t-Test in R“:</p>
        <blockquote className="s07-bericht">„Erwerbstätige Männer arbeiten im Mittel 41,6 Stunden pro Woche, erwerbstätige Frauen 33,6 Stunden. Der Unterschied von 8,0 Stunden (95-%-KI 7,3 bis 8,7) ist signifikant (Welch-t = 22,99, p &lt; 0,001) und groß (Hedges&apos; g = 0,85). ALLBUS 2023, gewichtet, gewichtetes N = 2.957.“</blockquote>
        <p className="absatz"><b>Bausteine eines Berichts:</b></p>
        <ul>
          <li>Mittelwerte beider Gruppen</li>
          <li>Unterschied mit Einheit und Intervall</li>
          <li>Test mit p</li>
          <li>Effektstärke</li>
          <li>Quelle, Fallzahl, gewichtet. Zur Fallzahl: Mit Gewicht druckt R unter N die Summe der Gewichte; schreib dann „gewichtetes N“ (gezählt waren es hier 2.933 Erwerbstätige).</li>
        </ul>
        <Mixup>„Signifikant = bewiesen.“ Ein Test macht einen Zufallsbefund unwahrscheinlich, beweist aber nichts, schon gar keine <Begriff id="kausalitaet">Ursache</Begriff>.</Mixup>
      </Card>
    </HeadingLevel.Provider>
  </section>;
}

/* ---------- Bilder für die „?“-Fenster der Aufgaben (nur zeigende Bilder mit Beispielen, keine Aufgabenzahlen) ---------- */
export const BILDER = { TFormula, EffectRuler, WelchFormula, FFormula, MeansCI };

/* ---------- Themen für den Reiter „Verstehen“ (Reihenfolge, Karten für die rechte Leiste) ---------- */
export const THEMEN: Thema[] = [
  { id: 'g1', n: '1', kurz: 'Aufgabe 1', titel: 'Wer vertraut dem Bundestag mehr?', minuten: 15, Inhalt: Verstehen1, aufgabe: 1,
    karten: [['k1-gruppen', 'Zwei Gruppen, ein Mittelwert'], ['k1-mittel', 'Die Vorlage lesen'], ['k1-abstand', 'Unterschied, Streuung, Normalverteilung'], ['k1-band', 'Von den Abweichungen zum Band'], ['k1a', 'Jede Stichprobe ist anders'], ['k1-eindruck', 'Ergebnis festhalten']] },
  { id: 'g2', n: '2', kurz: 'Aufgabe 2', titel: 'Mehr als Zufall?', minuten: 15, Inhalt: Verstehen2, aufgabe: 2,
    karten: [['k1-test', 'Vom Eindruck zum Test'], ['k1-vorlage', 'Die Vorlage lesen'], ['k1b', 'Der t-Wert'], ['k1-tabelle', 'Die ganze Tabelle'], ['k1c', 'p-Wert und Konfidenzintervall'], ['k1d', 'Die Effektstärke'], ['k1-ergebnis', 'Ergebnis festhalten']] },
  { id: 'gu1', n: 'Ü1', kurz: 'Übung 1', titel: 'Das Ergebnis in einem Satz berichten', minuten: 5, Inhalt: VerstehenU1, zu: ['#u1', 'Übung 1'],
    karten: [['ku1-frage', 'Drei Fragen, ein Satz'], ['ku1-luecken', 'Die drei Lücken']] },
  { id: 'g3', n: 'Ü2', kurz: 'Übung 2', titel: 'Macht Abitur zufriedener?', minuten: 12, Inhalt: Verstehen3, zu: ['#a3', 'Übung 2'],
    karten: [['k2-frage', 'Derselbe Vergleich, zweimal'], ['k2-vorlagen', 'filter() vor dem Test'], ['k2a', 'Signifikant oder groß?'], ['k2b', 'Die Voraussetzungen'], ['k2c', 'Welch oder Student?'], ['k2-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g4', n: 'Ü3', kurz: 'Übung 3', titel: 'Links, rechts und der Wohnort', minuten: 15, Inhalt: Verstehen4, zu: ['#a4', 'Übung 3'],
    karten: [['k3-frage', 'Fünf Wohnorte, eine Skala'], ['k3a', 'Viele Paare, viele Tests'], ['k3-vorlage', 'Die Vorlage: oneway_anova()'], ['k3b', 'F und η²'], ['k3c', 'Der Tukey-Test'], ['k3-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g5', n: 'Ü4', kurz: 'Übung 4', titel: 'Vertrauen in Institutionen', minuten: 8, Inhalt: Verstehen5, zu: ['#a5', 'Übung 4'],
    karten: [['k4-frage', 'Vier Vertrauensfragen'], ['k4a', 'Die Korrelationsmatrix lesen'], ['k4-ergebnis', 'Ergebnis festhalten']] },
  { id: 'gu5', n: 'Ü5', kurz: 'Übung 5', titel: 'Wer passt wohin?', minuten: 3, Inhalt: VerstehenU5, zu: ['#u5', 'Übung 5'],
    karten: [['ku5-kreuz', 'Gruppe im Mittel, Person im Einzelnen']] },
  { id: 'gu6', n: 'Ü6', kurz: 'Übung 6', titel: 'Wann fällt die 0 hinein?', minuten: 3, Inhalt: VerstehenU6, zu: ['#u6', 'Übung 6'],
    karten: [['ku6-null', 'Wenige Befragte, breites Intervall']] },
  { id: 'gu7', n: 'Ü7', kurz: 'Übung 7', titel: 'Die Zahl hinter t', minuten: 2, Inhalt: VerstehenU7, zu: ['#u7', 'Übung 7'],
    karten: [['ku7-df', 'Die Zahl hinter t']] },
  { id: 'vorweg', n: 'R', kurz: 'R lesen', titel: 'Werkzeug: R lesen', minuten: 10, Inhalt: Vorweg,
    karten: [['r1', 'Startblock, Kette, Gewicht'], ['r2', 'Ein t-Test in R']] },
  { id: 'g6', n: '✓', kurz: 'Überblick', titel: 'Vergleichen, prüfen, berichten', minuten: 5, Inhalt: Ueberblick,
    karten: [['kue1', 'Welches Verfahren?'], ['kue2', 'Voraussetzungen und Bericht']] },
];
