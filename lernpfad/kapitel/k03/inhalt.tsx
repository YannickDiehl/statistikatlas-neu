// Kapitel 3, Reiter „Verstehen“ (Muster aus k04/KONZEPT.md): je Aufgabe und je Übung erklären, was in jedem Schritt passiert und warum.
// Kursplan (26.11.2026): Abschnitte für Aufgabe 1 bis 3 (g1, g2, ga5) und Übung 1 bis 5 (gu1, gu2, g3, g4, gu5); THEMEN mit `zu`.
// Im Reiter „Verstehen“ wird nichts geprüft: Die „Kurz überlegen“-Fragen, das Regal-Zuordnen und das Mitten-Ankreuzen der Grundlagen
// sind hier Fließtext oder rhetorische Fragen mit Antwort. Beispiele (la01, st01, dh04, fünf Arbeitsstunden) sind andere als in den Aufgaben.
// „Verfahren zuerst“ (25.11.2026): „Werkzeug: R lesen“ steht vor dem Überblick; die Id „vorweg“ bleibt für Verweise.
import { Card, InShort, Mixup, MoreDetail, Badge } from '@atlas/chapter/blocks/Card';
import { HeadingLevel } from '@atlas/chapter/blocks/level';
import { ReadR } from '@atlas/chapter/s03/ReadR';
import { TowerToTable } from '@atlas/chapter/s03/figures/TowerToTable';
import { FrequencyTable, PercentFormula } from '@atlas/chapter/s03/figures/FrequencyTable';
import { HundredStones, ThreeBases } from '@atlas/chapter/s03/figures/Stones';
import { MeanFormula } from '@atlas/chapter/s03/figures/HouseholdRow';
import { DescribeOutput, ScaleLevels } from '@atlas/chapter/s03/figures/Middles';
import '@atlas/chapter/s03/s03.css';
import type { Thema } from '../../react/typen';
import { BuecherStreifen, HaushaltsReihe, HaushaltsStreifen, MitteBaum, RegaleErklaert, WIPPE_BEISPIEL, WippeBeispiel } from './figuren';
import { Abschnitt, Bezug, Code, Frage } from '../../react/gemeinsam';
import { Begriff } from '@lernpfad/Begriff';

/* ---------- Werkzeug: R lesen (vor dem Überblick; Id „vorweg“ bleibt für Verweise) ---------- */
export function Vorweg() {
  return <section className="grund-block" id="vorweg" aria-labelledby="vorweg-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">R</span>
      <div><div className="ueber">Werkzeug, für alle Aufgaben</div><h4 id="vorweg-h">R lesen</h4></div>
    </div>
    <p className="g-intro">Alle Aufgaben und Übungen zählen aus, bestimmen Anteile und suchen die Mitte. In R helfen dabei drei Werkzeuge: die beiden <Begriff id="funktion">Funktionen</Begriff> <code>frequency()</code> und <code>describe()</code> und R als Taschenrechner. Hier steht, wie du eine Zeile wie <code>allbus %&gt;% frequency(la01)</code> liest und was die drei Werkzeuge tun. Alle Zahlen in diesem Kapitel sind ungewichtet, genau wie die Ausgabe deiner Vorlagen. Gewichtet ändern sie sich etwas; das ist Thema in Sitzung 6.</p>
    <HeadingLevel.Provider value={5}><ReadR /></HeadingLevel.Provider>
  </section>;
}

/* ---------- Aufgabe 1 ---------- */
export function Verstehen1() {
  return <Abschnitt id="g1" n={1} titel="Wie geht es der Wirtschaft in einem Jahr?"
    frage="Erwarten die Befragten, dass es der Wirtschaft in Deutschland in einem Jahr besser oder schlechter geht?"
    ziel="eine ausgezählte Häufigkeitstabelle und kannst sagen, wie viele gültig geantwortet haben, welche Erwartung am häufigsten ist und wo die Mitte liegt."
    weg={[
      ['Schritt 1', '#a1-p', 'Erst festlegen: Erwarten mehr eine bessere oder eine schlechtere Lage?', 'k1-turm'],
      ['Schritt 2', '#a1-z', 'Zum Anfassen: 20 Befragte auszählen, Anteil, Modus und Median', 'k1-turm'],
      ['Schritt 2', '#a1-z', 'Teil 2: Modus und Median wählen', 'k1-mitte'],
      ['Schritt 3', '#a1-1', 'Die echte Tabelle lesen: gültig, Modus, Median', 'k1-spalten'],
      ['Schritt 4', '#a1-6', 'Ergebnis festhalten', 'k1-ergebnis'],
    ]}>

    <Card id="k1-turm" title="Von der Variable zur Tabelle: was frequency() zählt" badge={<Bezug href="#a1-p">zu Schritt 1 bis 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Die Frage der Aufgabe fragt nicht nach einer einzelnen Zahl, sondern danach, wie viele Befragte welche Antwort gegeben haben. Genau das zählt <code>frequency()</code> aus. Woher kommen die Zahlen in der Tabelle? Nimm als Beispiel eine andere <Begriff id="variable">Variable</Begriff>: wie oft man in der Freizeit Bücher liest (<code>la01</code>, fünf <Begriff id="auspraegung">Ausprägungen</Begriff> von „täglich“ bis „nie“). Das Bild zeigt ein Beispiel mit zwölf Befragten: ihre <Begriff id="datenreihe">Datenreihe</Begriff> als Turm, ein Stein je Person. Jeder Stein ist ein <Begriff id="wert">Wert</Begriff>. Der Aufkleber daneben ist das <Begriff id="wertelabel">Wertelabel</Begriff>: Es sagt, was der Code bedeutet. Eine Person hat nichts angegeben: Ihr Stein ist leer, trägt aber ein Wertelabel mit dem Grund, KEINE ANGABE. Geh die drei Schritte durch.</p>
      <TowerToTable />
      <p>In Schritt 2 zählst du so ein Beispiel selbst aus, mit 20 Befragten: Jede Person kommt in die Zeile ihres Codes, und aus den Steinen werden Spalten und Balken. Die Vorlage in Schritt 3 macht dasselbe mit <code>ep04</code> und allen 5.246 Befragten. Lies sie wie in <a href="#r1">„Werkzeug: R lesen“</a>: Nimm den ALLBUS, und dann zähl aus, wie oft jede Antwort bei <code>ep04</code> vorkommt. Das „und dann“ ist die <Begriff id="pipe">Pipe</Begriff> <code>%&gt;%</code>; <code>ep04</code> steht als <Begriff id="argument">Argument</Begriff> in den Klammern. Als Werte stehen dort die Codes 1 „wesentlich besser“ bis 5 „wesentlich schlechter“.</p>
      <Code k="a1" />
      <Frage>Und warum sollst du in Schritt 1 vorher festlegen, was du erwartest?</Frage>
      <p>Wer vorher eine Erwartung notiert, merkt hinterher, wo das eigene Bild danebenlag. Ohne Festlegung wirkt jedes Ergebnis im Nachhinein „klar“. Darum wählst du zuerst, ob wohl mehr eine bessere oder eine schlechtere Lage erwarten. Holst du am Ende deine Ergebnisse ins Journal, steht deine Festlegung daneben.</p>
      <InShort>Eine Häufigkeitstabelle zählt, wie oft jeder Wert vorkommt. Diese Zahl heißt <b><Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff></b>, in R die Spalte <b>N</b>; im Bild ist sie die Höhe eines Stapels. Alle Zeilen zusammen zeigen die <Begriff id="verteilung">Verteilung</Begriff> der Variable: welche Werte vorkommen und wie oft. Werte mit einem <Begriff id="missing-code">Missing-Code</Begriff> zählt die Tabelle getrennt: unter „Total missing“.</InShort>
      <MoreDetail summary="Warum ein fehlender Wert ein Wertelabel hat">
        <p>Im ALLBUS fehlt keine Antwort einfach so. Statt der Antwort steht ein Code mit Grund, etwa −9 KEINE ANGABE oder −11 TNZ: SPLIT. <code>read_spss()</code> macht daraus in R einen <Begriff id="fehlende-werte">fehlenden Wert</Begriff> (NA), behält den Grund aber als Wertelabel. Darum kann <code>frequency()</code> dir unten in der Tabelle zeigen, warum wie viele Antworten fehlen. Mehr dazu in <a href="#k2-gruende">Verstehen zu Aufgabe 2</a>.</p>
      </MoreDetail>
      <Mixup>Die Spalte <b>Value</b> ist der Code, nicht die Anzahl. „4“ in der Spalte Value heißt bei den Büchern SELTENER; wie viele das gesagt haben, steht in der Spalte N.</Mixup>
    </Card>

    <Card id="k1-spalten" title="Die Spalten von frequency(): von unten gelesen" badge={<Bezug href="#a1-1">zu Schritt 2 und 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">In Schritt 3 liest du die Tabelle von unten. So sieht die echte Tabelle zu den Büchern für alle 5.246 Befragten aus. Wähl eine Spalte und schau, was sie zählt.</p>
      <FrequencyTable />
      <Frage>Wo stehen die gültigen und wo die fehlenden Antworten?</Frage>
      <p>Oben stehen die <Begriff id="gueltige-werte">gültigen Antworten</Begriff> 1 bis 5, darunter die Zeile <b>Total valid</b>: alle gültigen zusammen, bei den Büchern 5.223. Unter der Linie folgen die fehlenden Antworten, jede mit ihrem Code und Grund, hier −42 DATENFEHLER: MFN (4) und −9 KEINE ANGABE (19). <b>Total missing</b> zählt sie zusammen (23), <b>Total</b> sind alle Befragten, also alle <Begriff id="fall">Fälle</Begriff> (5.246). Bei <code>ep04</code> liest du in Schritt 3 genauso: Total valid, Total missing, und darüber die Codes mit ihren Gründen.</p>
      <p><b>Formel lesen lernen:</b> So entsteht jede Prozentzahl der Tabelle. Oben steht die absolute Häufigkeit, unten die <Begriff id="prozentbasis">Prozentbasis</Begriff>: die Zahl, durch die du teilst.</p>
      <PercentFormula />
      <InShort>Die Häufigkeitstabelle zeigt für jeden Wert die <b>absolute Häufigkeit</b> (N, wie viele) und die <b><Begriff id="relative-haeufigkeit">relative Häufigkeit</Begriff></b> (Prozent, welcher Anteil). Raw % rechnet mit allen Befragten, Valid % nur mit denen, die gültig geantwortet haben. <b><Begriff id="kumulierte-haeufigkeit">Kumulierte Prozent</Begriff></b> (Cum. %) zählen die Valid % von oben nach unten zusammen: „bis einschließlich dieser Zeile“.</InShort>
      <MoreDetail summary="Die Kopfzeile und die Summenzeilen">
        <ul>
          <li>Die Kopfzeile <code># total N=5246 valid N=5223</code> nennt dieselben Zahlen wie Total und Total valid. Dahinter rechnet R Mittelwert (mean), sd und skewness mit den Codes aus, ob das sinnvoll ist oder nicht. Den Mittelwert baust du in Aufgabe 3, die <Begriff id="standardabweichung">Standardabweichung</Begriff> (sd) in Sitzung 4. Wann ein Mittelwert sinnvoll ist, klärt <a href="#km-describe">Verstehen zu Aufgabe 3</a>.</li>
          <li>Raw % ergibt über alle Zeilen 100, Valid % nur über die gültigen. Darum steht bei den fehlenden Werten keine Valid-%-Zahl.</li>
          <li>Cum. % ergibt nur Sinn, wenn die Codes eine Reihenfolge haben, wie hier von „täglich“ bis „nie“. Bei Parteien oder Konfessionen hängt die Summe davon ab, in welcher Reihenfolge die Codes zufällig stehen.</li>
          <li>Die Prozentzahlen sind auf zwei Stellen gerundet. Zählst du gerundete Zahlen zusammen, kann am Ende 99,99 oder 100,01 herauskommen.</li>
        </ul>
      </MoreDetail>
      <Mixup>Cum. % ist nicht der Anteil einer einzelnen Antwort. 52,04 in der Zeile MIND. 1X PRO MONAT heißt: 52,04 % lesen mindestens einmal im Monat (täglich, wöchentlich oder monatlich), nicht: 52,04 % lesen genau einmal im Monat. Das sind 13,48 %.</Mixup>
    </Card>

    <Card id="k1-mitte" title="Modus und Median aus der Tabelle" badge={<Bezug href="#a1-z">zu Schritt 2 und 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Welche Antwort ist am häufigsten, und was antwortet die Person in der Mitte? Beides baust du in Schritt 2 am Beispiel selbst auf: den <Begriff id="modus">Modus</Begriff> und den <Begriff id="median">Median</Begriff>. Stell dir vor, alle 5.223 gültigen Antworten zu den Büchern liegen sortiert hintereinander, von „täglich“ bis „nie“. Das Bild zeigt diese Rangfolge auf 100 % gestaucht, mit der Mitte bei 50 %.</p>
      <BuecherStreifen />
      <Frage>Die Person genau in der Mitte: Wie oft liest sie Bücher?</Frage>
      <p>Geh in der Spalte Cum. % von oben nach unten. Bis „mindestens einmal pro Woche“ kommen erst 38,56 % zusammen, bis „mindestens einmal pro Monat“ sind es 52,04 %. Die 50-%-Marke liegt also in der Kategorie „mindestens einmal pro Monat“: Das ist der <b>Median</b>. Allgemein: Die erste Zeile, in der Cum. % die 50 erreicht oder überschreitet, ist die Kategorie der mittleren Person.</p>
      <Frage>Und warum ist „seltener“ dann nicht die Mitte?</Frage>
      <p>„Seltener“ ist die häufigste Antwort, mit 1.551 die größte Zahl in N: der <b>Modus</b>. Die größte absolute Häufigkeit, im Bild der höchste Stapel, muss nicht in der Mitte liegen. In Schritt 3 suchst du bei <code>ep04</code> genauso: den Modus an der größten Zahl in N, den Median an der ersten Zeile mit Cum. % ab 50.</p>
      <InShort>Der <b>Modus</b> ist der häufigste Wert: die Zeile mit dem größten N. Der <b>Median</b> ist der Wert der Person in der Mitte, wenn alle gültigen Antworten der Größe nach sortiert sind. In der Tabelle ist das die erste Zeile, in der Cum. % die 50 erreicht.</InShort>
      <MoreDetail summary="Warum der Median eine Reihenfolge braucht">
        <ul>
          <li>Der Median setzt voraus, dass die Antworten eine Reihenfolge haben (ordinal oder metrisch). „Täglich“ liest mehr als „pro Woche“, das ergibt eine Rangfolge. Bei Parteien gibt es keine Rangfolge und damit keine Mitte, nur einen Modus.</li>
          <li>Bei <code>la01</code> liegt der Median bei „mindestens einmal pro Monat“, der Modus bei „seltener“. Beides stimmt: Die häufigste Antwort ist „seltener“, aber gut die Hälfte (52,04 %) liest mindestens einmal im Monat.</li>
          <li>Trifft Cum. % genau die 50, liegt die Mitte zwischen dieser und der nächsten Kategorie. Bei Tausenden Befragten kommt das kaum vor.</li>
          <li>Die Kopfzeile nennt mean=3.08. Bei Kategorien wie „täglich“ bis „nie“ sind die Abstände nicht gleich groß; ein Mittelwert von 3,08 lässt sich deshalb nur mit Vorsicht deuten. Mehr in <a href="#k5-tafel">„Die Tafel der Skalenniveaus“</a> im Überblick.</li>
        </ul>
      </MoreDetail>
      <Mixup>Modus und Median verwechseln. Der Modus ist nicht die mittlere Zeile der Tabelle, sondern die Zeile mit dem größten N. Und die Mitte liegt dort, wo Cum. % die 50 erreicht.</Mixup>
    </Card>

    <Card id="k1-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a1-6">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 4 hältst du drei Dinge fest. Jedes hat einen festen Ort in der Ausgabe von <code>frequency(ep04)</code>.</p>
      <ul className="s3-liste">
        <li><b>Gültige Antworten:</b> Zeile „Total valid“, Spalte N. Gemeint sind nur die Antworten 1 bis 5.</li>
        <li><b>Modus:</b> die Zeile mit dem größten N, nicht die mittlere Zeile der Tabelle.</li>
        <li><b>Median:</b> die erste Zeile, in der Cum. % die 50 erreicht.</li>
      </ul>
      <p>Holst du die Ergebnisse ins Journal, steht deine Festlegung aus Schritt 1 daneben. Lag sie daneben, ist das kein Fehler, sondern genau der Moment, für den man vorher festlegt. Wie viele eine schlechtere Lage erwarten und welcher Satz die Tabelle richtig beschreibt, übst du in Übung 1.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 2 ---------- */
export function Verstehen2() {
  return <Abschnitt id="g2" n={2} titel="Wahlabsicht: zwei Prozentzahlen für dieselbe Partei"
    frage="Wie groß ist die Union, je nachdem, wen du mitzählst, und warum fehlen so viele Antworten?"
    ziel="für eine Partei Raw % und Valid %, jede mit ihrer Basis, und kannst sagen, aus welchem Grund die meisten Antworten fehlen."
    weg={[
      ['Schritt 1', '#a2-z', 'Zum Anfassen: Wer zählt mit? Die Prozentbasis umschalten', 'k2-basis'],
      ['Schritt 2', '#a2-1', 'Warum fehlen Antworten? Raw % und Valid % für CDU/CSU', 'k2-gruende'],
      ['Schritt 3', '#a2-5', 'Ergebnis festhalten', 'k2-ergebnis'],
    ]}>

    <Card id="k2-gruende" title="Warum eine Antwort fehlt" badge={<Bezug href="#a2-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Aus Sitzung 2 weißt du: Im ALLBUS steht hinter jedem <Begriff id="fehlende-werte">fehlenden Wert</Begriff> ein negativer Code mit einem Grund, ein <Begriff id="missing-code">Missing-Code</Begriff>. Wo ein Wert verloren geht, sortieren drei Regale. Hier stehen die sieben Codes, die dir in diesem Kapitel begegnen, schon im richtigen Regal. Fünf kennst du, −7 VERWEIGERT und −41 DATENFEHLER sind neu, aber ihre Namen verraten viel.</p>
      <RegaleErklaert />
      <p>Dazu kommen Codes, die zu einer bestimmten Frage gehören, etwa −6 KENNE ICH NICHT (Sitzung 1 und 2). −50 heißt bei der Wahlabsicht NICHT WAHLBERECHTIGT, bei der Schichteinstufung KEINER DER SCHICHTEN (15 Befragte). −32 NICHT GENERIERBAR steht bei Variablen, die der ALLBUS aus anderen Angaben berechnet, etwa die Zahl der Personen im Haushalt (102 Befragte). Was ein Code bei einer Variable heißt, steht im <Begriff id="codebuch">Codebuch</Begriff> und unten in der Tabelle von <code>frequency()</code>.</p>
      <Frage>Was hat das mit Schritt 2 zu tun?</Frage>
      <Code k="a2" />
      <p>Die Vorlage in Schritt 2 zählt die Wahlabsicht aus, genauso wie <code>frequency(ep04)</code> in Aufgabe 1. „Weiß nicht“ (−8) steht bei der Wahlabsicht als eigene Zeile unter der Linie. Wie viele das sind, steht in der Spalte N, ihr Anteil an allen Befragten in Raw %. In Schritt 2 vergleichst du die Zahlen in N unter der Linie: Die größte gehört zum häufigsten Grund.</p>
      <InShort><b>Fehlende Werte</b> (Fachbegriff auch Missing) sind Antworten, die nicht in die Auswertung eingehen. Im ALLBUS trägt jede einen Code mit Grund: nie gefragt (Studiendesign), nicht beantwortet (Befragte) oder beim Erfassen verloren, etwa beim <Begriff id="kodieren">Kodieren</Begriff>. <code>frequency()</code> zeigt sie unter der Linie mit Grund und Anzahl und zählt sie zusammen unter „Total missing“.</InShort>
      <MoreDetail summary="Was R aus den Codes macht">
        <ul>
          <li>Wie in Sitzung 2: <code>read_spss()</code> aus mariposa liest jeden Missing-Code als fehlenden Wert (NA), behält aber den Code und sein Wertelabel. Deshalb kann <code>frequency()</code> die Gründe getrennt zählen, während <code>describe()</code> alle zusammen unter „Missing“ meldet.</li>
          <li>Für Mittelwert und Prozent zählen fehlende Werte nicht mit. Das ist meistens richtig. Aber nicht jeder fehlende Wert ist gleich: Wer nie gefragt wurde, hat keine Meinung verweigert. Und „weiß nicht“ kann selbst eine Aussage sein, etwa bei einer Wahlabsicht.</li>
          <li>Fehlende Werte ausdrücklich weglassen, etwa für eine Grafik, lernst du in Sitzung 4.</li>
          <li>Mehr dazu im R-Workshop, Kapitel 4.8.</li>
        </ul>
      </MoreDetail>
      <Mixup>Fehlend heißt nicht „hat die Antwort verweigert“. Bei der Frage nach dem Vertrauen zu Mitmenschen (st01) fehlen 1.686 Antworten, aber 1.647 davon tragen −11 TNZ: SPLIT: Diese Menschen wurden nie gefragt.</Mixup>
    </Card>

    <Card id="k2-basis" title="Prozent wovon? Raw % und Valid %" badge={<Bezug href="#a2-z">zu Schritt 1 und 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">„Kann man den meisten Menschen vertrauen, oder muss man im Umgang mit anderen vorsichtig sein?“ Antworten: man kann trauen, man muss vorsichtig sein, kommt darauf an. Diese Frage (st01) kennst du vom Fragebogen in Sitzung 2. Wie viele sagen „kommt darauf an“? Das hängt davon ab, wen du mitzählst. Schalte die Basis um.</p>
      <HundredStones />
      <p>Niemand hat seine Antwort geändert. Nur die Basis ist eine andere: einmal alle Befragten, einmal nur die, die gültig geantwortet haben. Die Tabelle von <code>frequency(st01)</code> zeigt beides nebeneinander: Raw % 27.89 und Valid % 41.10. Die beiden Zahlen liegen 13,21 <Begriff id="prozentpunkte">Prozentpunkte</Begriff> auseinander, nicht 13,21 Prozent.</p>
      <p>In Schritt 1 schaltest du die Basis an einem Beispiel mit 20 Befragten selbst um: Wer mitzählt, ändert die Prozent, nicht die Antworten. Das Balkendiagramm geht mit, und unter ihm steht die Basis als n.</p>
      <Frage>Und bei der CDU/CSU in Schritt 2?</Frage>
      <p>Dort liest du in der Zeile CDU-CSU dieselben zwei Spalten ab. Raw % teilt die Stimmen für die Union durch alle 5.246 Befragten, Valid % nur durch die 3.984 mit gültiger Antwort. Je mehr Antworten fehlen, desto weiter liegen die beiden Zahlen auseinander.</p>
      <InShort>Jede Prozentzahl hat eine <b><Begriff id="prozentbasis">Prozentbasis</Begriff></b>: die Zahl der Fälle, durch die du teilst. Raw % teilt durch alle Befragten, Valid % nur durch die gültigen Antworten. Wenn du eine Prozentzahl nennst, sag dazu, wovon.</InShort>
      <Mixup>Valid % heißt nicht „Prozent aller Befragten“. Valid % gilt nur für die, die gültig geantwortet haben. Wer fehlt, zählt dort nicht mit.</Mixup>
    </Card>

    <Card id="k2-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a2-5">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 3 hältst du drei Dinge fest, alle aus der Ausgabe von <code>frequency(pv01)</code>.</p>
      <ul className="s3-liste">
        <li><b>Häufigster Grund:</b> unter der Linie, die größte Zahl in N.</li>
        <li><b>Raw %:</b> die Zeile CDU-CSU, Spalte Raw %: geteilt durch alle Befragten.</li>
        <li><b>Valid %:</b> dieselbe Zeile, Spalte Valid %: geteilt nur durch die gültigen Antworten.</li>
      </ul>
      <p>Welche der beiden Zahlen in einen Satz gehört und wie du eine eigene Basis festlegst, übst du in Übung 2.</p>
      <MoreDetail summary="Ungewichtet">
        <p>Alle Zahlen hier sind ungewichtet, genau wie die Ausgabe deiner Vorlagen. Gewichtet ändern sie sich etwas; das ist Thema in Sitzung 6.</p>
      </MoreDetail>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 3 (neu): die Wippe ---------- */
export function VerstehenA5() {
  return <Abschnitt id="ga5" n={3} href="#a5" titel="Wo liegt die Mitte? Mittelwert und Median"
    frage="Wie viele Stunden arbeiten die Befragten pro Woche, und welche Zahl beschreibt die Mitte?"
    ziel="den Mittelwert als Schwerpunkt selbst eingezeichnet, kannst sagen, was eine Abweichung ist und warum ein Ausreißer den Mittelwert zieht, den Median kaum, und hast beide mit describe() abgelesen."
    weg={[
      ['Schritt 1', '#a5-z', 'Zum Anfassen, Teil 1: der Mittelwert als Schwerpunkt, die Abweichungen', 'km-wippe'],
      ['Schritt 1', '#a5-z', 'Teil 2: ein Ausreißer', 'km-ausreisser'],
      ['Schritt 2', '#a5-1', 'Mittelwert und Median der Arbeitsstunden: describe(), dazu codebook() und filter()', 'km-describe'],
      ['Schritt 3', '#a5-q', 'Ergebnis festhalten', 'km-ergebnis'],
    ]}>

    <Card id="km-wippe" title="Die Wippe: Mittelwert und Abweichung" badge={<Bezug href="#a5-z">zu Schritt 1, Teil 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Den <Begriff id="mittelwert">Mittelwert</Begriff> rechnest du so: alle Werte zusammenzählen und durch ihre Anzahl teilen. Was er bedeutet, zeigt die Wippe. Leg jede Person als gleich schweres Gewicht an die Stelle ihres Werts auf ein Brett. Der Mittelwert ist der Punkt, an dem das Brett im Gleichgewicht liegt: der Schwerpunkt. Das Bild zeigt ein anderes Beispiel als die Aufgabe, fünf Personen mit ihren Arbeitsstunden.</p>
      <WippeBeispiel />
      <Frage>Was zeigen die Pfeile?</Frage>
      <p>Jeder Pfeil führt vom Mittelwert zu einer Person. Seine Länge ist ihre <Begriff id="abweichung">Abweichung</Begriff>, kurz gesagt: wie weit sie vom Mittelwert entfernt liegt. Links vom Mittelwert ist sie negativ, rechts positiv. Hier sind die Pfeile links zusammen {WIPPE_BEISPIEL.links} Stunden lang, rechts ebenfalls {WIPPE_BEISPIEL.rechts}. Das gilt immer: Am Mittelwert heben sich die Abweichungen auf, zusammengezählt ergeben sie null. Darum ist die Wippe dort im Gleichgewicht.</p>
      <Frage>Warum liegt der Mittelwert nicht in der Mitte der Personen?</Frage>
      <p>In der Mitte der sortierten Reihe steht die dritte Person mit {WIPPE_BEISPIEL.median} Stunden: der Median. Der Mittelwert liegt mit {WIPPE_BEISPIEL.mittel} etwas rechts davon, weil die Person mit 60 Stunden weit draußen sitzt. Ein Gewicht weit außen zieht stärker als eines nah am Drehpunkt. Auf die Zahl der Personen links und rechts kommt es nicht an, sondern auf ihre Abstände.</p>
      <InShort>Der <b>Mittelwert</b> ist die Summe aller Werte geteilt durch ihre Anzahl, der Schwerpunkt der Werte. Die <b>Abweichung</b> einer Person ist ihr Abstand zum Mittelwert. Links und rechts sind die Abweichungen zusammen gleich lang.</InShort>
      <MoreDetail summary="Formel lesen lernen: der Mittelwert">
        <MeanFormula />
        <p>Von innen nach außen gelesen: Erst zählst du alle Werte zusammen (Σx). Dann teilst du durch ihre Anzahl (n). Weil jeder Wert in die Summe eingeht, verschiebt ein einziger großer Wert das Ergebnis. Das Beispiel unter der Formel ist ein anderes: neun Haushalte.</p>
      </MoreDetail>
      <MoreDetail summary="Wohin führt die Abweichung?">
        <p>Die Abweichung ist ein Baustein für vieles, was noch kommt. In Sitzung 4 fasst du alle Abweichungen in einer Zahl zusammen: wie weit die Antworten typischerweise vom Mittelwert entfernt liegen, die <Begriff id="standardabweichung">Standardabweichung</Begriff>. In der Regression (Sitzung 9) heißen die Abstände zu einer Geraden Residuen.</p>
      </MoreDetail>
      <Mixup>Der Mittelwert liegt nicht dort, wo links und rechts gleich viele Personen stehen; das ist der Median. Am Mittelwert sind die Abstände links und rechts zusammen gleich lang.</Mixup>
    </Card>

    <Card id="km-ausreisser" title="Mittelwert oder Median? Ein Ausreißer" badge={<Bezug href="#a5-z">zu Schritt 1, Teil 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Was passiert, wenn ein einzelner Wert weit weg von allen anderen liegt? So ein Wert heißt <Begriff id="ausreisser">Ausreißer</Begriff>. Im Bild ein Beispiel mit neun Haushalten; der letzte Schritt nimmt eine zehnte Person dazu, die in einer Wohngemeinschaft mit 12 Personen lebt.</p>
      <HaushaltsReihe />
      <Frage>Was passiert mit Mittelwert und Median?</Frage>
      <p>Der Mittelwert steigt von 2,44 auf 3,4, weil die 12 mit ihrem ganzen Gewicht in die Summe eingeht: 34 geteilt durch 10. Auf der Wippe rutscht ein Gewicht weit nach außen, und der Drehpunkt muss hinterher. Der Median bleibt 2, weil sich in der Mitte der sortierten Werte nichts ändert. Dort stehen weiter zwei Werte mit 2.</p>
      <Frage>Welche Zahl beschreibt dann das Typische?</Frage>
      <p>Der Median sagt, was für die Person in der Mitte gilt. Der Mittelwert ist richtig gerechnet, beschreibt bei wenigen extremen Werten aber nicht die typische Person. Liegen beide weit auseinander, gehören beide in den Bericht, und ein Satz sagt dazu, was den Mittelwert zieht.</p>
      <InShort>Der Mittelwert folgt wenigen extremen Werten, der Median bleibt in der Mitte. Bei Ausreißern beschreibt oft der Median das Typische ehrlicher.</InShort>
      <Mixup>„Durchschnitt“ und „Mitte“ sind nicht dasselbe. Im Alltag sagt man „im Durchschnitt“ und meint oft „das Übliche“. Statistisch ist der Durchschnitt der Mittelwert, und der kann weit von der mittleren Person entfernt liegen.</Mixup>
    </Card>

    <Card id="km-describe" title="Kennwerte mit describe()" badge={<Bezug href="#a5-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Hat eine Variable viele verschiedene Werte, wird ihre Häufigkeitstabelle lang, und die Mitte ist schwer abzulesen. Dafür gibt es ein neues Werkzeug: <code>describe()</code> fasst eine Variable mit Zahlen in wenigen Kennwerten zusammen. So sieht die Ausgabe für ein anderes Beispiel aus, die Zahl der Personen im Haushalt.</p>
      <DescribeOutput />
      <p>So liest du die Zeile:</p>
      <ul className="s3-liste">
        <li><b>Mean</b> ist der Mittelwert: 2.342, also 2,34 Personen.</li>
        <li><b>Median</b>: 2.000, also 2 Personen. Die Person in der Mitte der sortierten Werte lebt zu zweit.</li>
        <li><b>N</b> ist die <Begriff id="fallzahl">Fallzahl</Begriff>: 5144 Befragte mit gültiger Angabe gehen in die Rechnung ein.</li>
        <li><b>Missing</b>: 102 ohne gültige Angabe. <code>describe()</code> zählt alle Gründe zusammen; welche es sind, zeigt <code>frequency()</code> ganz unten oder <code>codebook()</code> kursiv unter dem Trennstrich.</li>
        <li><b>SD</b>, die <Begriff id="standardabweichung">Standardabweichung</Begriff>, liest du in Sitzung 4, ebenso <b>Range</b>, <b>IQR</b> und <b>Skewness</b>.</li>
      </ul>
      <Frage>Wann darf ich einen Mittelwert überhaupt rechnen?</Frage>
      <p>Wenn die Abstände zwischen den Werten überall gleich viel bedeuten: bei einer <Begriff id="metrisch">metrischen</Begriff> Variable. Eine Stunde ist überall gleich lang, eine Person im Haushalt auch. Bei „etwas besser“ und „wesentlich besser“ weiß niemand, ob die Abstände gleich sind; dort berichtest du den Median. Welche Mitte zu welchem <Begriff id="skalenniveau">Skalenniveau</Begriff> passt, zeigt <a href="#k5-tafel">die Tafel im Überblick</a>.</p>
      <p>Die Vorlage in Schritt 2 macht dasselbe mit <code>dw15</code>, den Arbeitsstunden pro Woche, in drei Teilen.</p>
      <Code k="a5" />
      <ul className="s3-liste">
        <li><b>Erster Teil:</b> <code>codebook(allbus, dw15)</code> schlägt die Variable im <Begriff id="codebuch">Codebuch</Begriff> nach, wie in Sitzung 2. In der Spalte Label steht das Variablenlabel; kursiv unter dem Trennstrich steht jeder Grund für eine fehlende Angabe, mit seiner Anzahl in der Spalte Freq. So weißt du, wer in N gar nicht vorkommen kann.</li>
        <li><b>Zweiter Teil:</b> <code>describe(dw15)</code> für alle Befragten. Hier liest du Mean und Median für die Fragen ab.</li>
        <li><b>Dritter Teil:</b> <code>filter(eastwest == 2)</code> behält nur die Befragten aus den neuen Bundesländern und legt sie unter <code>osten</code> ab. Dann beschreibt <code>describe(dw15)</code> ihre Stunden genauso. Gilt dasselbe Muster aus Mittelwert und Median auch in einem Teil der Befragten?</li>
      </ul>
      <InShort><code>describe()</code> fasst eine Variable in Kennwerten zusammen. Für die Mitte schaust du auf <b>Mean</b> (Mittelwert) und <b>Median</b>, für die Basis auf <b>N</b> (wie viele gültige Werte eingehen) und <b>Missing</b> (wie viele fehlen).</InShort>
      <Mixup>N in <code>describe()</code> ist nicht die Zahl aller Befragten, sondern die Zahl der gültigen Werte. Alle Befragten sind N plus Missing: 5.144 + 102 = 5.246.</Mixup>
    </Card>

    <Card id="km-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a5-q">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 3 hältst du zwei Dinge fest.</p>
      <ul className="s3-liste">
        <li><b>Mittelwert:</b> in <code>describe(dw15)</code> die Spalte Mean. R schreibt drei Nachkommastellen mit Punkt.</li>
        <li><b>Warum er unter dem Median liegt:</b> Denk an die Wippe. Auf welcher Seite des Medians liegen bei den Arbeitsstunden Werte weit weg von der Mitte?</li>
      </ul>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 1 ---------- */
export function VerstehenU1() {
  return <Abschnitt id="gu1" n={1} name="Übung 1" marke="Ü1" href="#u1" titel="Wie viele erwarten eine schlechtere Lage?"
    frage="Wie viel Prozent der Befragten erwarten eine schlechtere Wirtschaftslage, wie viele Antworten fehlen dabei, und welcher Satz beschreibt das richtig?"
    ziel="zwei Kategorien zu einem Anteil zusammengefasst, abgelesen, wie viele Antworten fehlen, und geprüft, welcher Satz zur Tabelle passt."
    weg={[
      ['Schritt 1', '#a1-4', 'Zwei Kategorien zusammenfassen: R als Taschenrechner', 'k1-rechnen'],
      ['Schritt 2', '#u1-q', 'Deuten und festhalten: Wer fehlt, welcher Satz passt?', 'k1-satz'],
    ]}>

    <Card id="k1-rechnen" title="Zwei Kategorien zusammenfassen: ein Anteil aus zwei Zeilen" badge={<Bezug href="#a1-4">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Wie viele erwarten eine schlechtere Lage? Dafür gibt es keine eigene Zeile: „etwas schlechter“ und „wesentlich schlechter“ sind zwei Kategorien. Du fasst sie zusammen, indem du ihre Anteile addierst. Das Rechnen übernimmt R als Taschenrechner aus Sitzung 1.</p>
      <Code k="a1r" />
      <Frage>Was rechnet die Vorlage?</Frage>
      <p>Sie zählt die Valid % der beiden „besser“-Zeilen zusammen: <code>0.66 + 15.67</code> ergibt 16.33. Das ist genau die Zahl in Cum. % bei ETWAS BESSER, denn Cum. % zählt die Valid % von oben zusammen. Die beiden markierten Zahlen tauschst du im Journal gegen die Valid % der beiden „schlechter“-Zeilen.</p>
      <Frage>Warum Valid % und nicht Raw %?</Frage>
      <p>Gefragt ist der Anteil der gültigen Antworten. Raw % teilt durch alle 5.246 Befragten, auch durch die ohne gültige Antwort. Valid % teilt nur durch die, die geantwortet haben. Weil diese Basis kleiner ist, ist Valid % ein wenig größer als Raw %.</p>
      <Frage>Geht es auch von unten?</Frage>
      <p>Ja. Bei den Büchern: Wie viel Prozent der gültigen Antworten lesen seltener als einmal im Monat oder nie? Das sind die beiden untersten Zeilen, SELTENER und NIE: 29,70 + 18,27 = 47,97. Oder von oben: 100 minus Cum. % der Zeile darüber (MIND. 1X PRO MONAT), 100 − 52,04 = 47,96. Der Unterschied von 0,01 <Begriff id="prozentpunkte">Prozentpunkten</Begriff> kommt vom Runden; Prozentpunkte messen den Abstand zwischen zwei Prozentzahlen. Nur NIE (18,27) wäre zu wenig, und Cum. % bei SELTENER (81,73) zählt alle von „täglich“ bis „seltener“.</p>
      <InShort>Zwei Kategorien zusammen sind die Summe ihrer Valid %. Mit Cum. % geht es auch: 100 minus Cum. % der Zeile darüber.</InShort>
      <Mixup>Kommazahlen mit Komma: <code>29,70 + 18,27</code> ergibt in R einen Fehler („Unerwartete(s) ','“). In R schreibst du Kommazahlen mit Punkt, <code>29.70 + 18.27</code>, und Tausender ohne Punkt.</Mixup>
    </Card>

    <Card id="k1-satz" title="Deuten: ein Satz zur Tabelle" badge={<Bezug href="#u1-q">zu Schritt 2</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 2 prüfst du einen Satz, der die Tabelle richtig beschreibt. Drei Dinge entscheiden, ob ein Satz stimmt.</p>
      <ul className="s3-liste">
        <li><b>„Die meisten“</b> heißt mehr als die Hälfte. Bei den Büchern ist „seltener“ mit 29,70 % die häufigste Antwort, aber nicht die Antwort der meisten.</li>
        <li><b>„Im Mittel“</b> klingt nach der Mitte. Die Mitte einer geordneten Antwortreihe ist der Median, nicht die häufigste Antwort. Modus und Median können verschiedene Kategorien sein (<a href="#k1-mitte">Modus und Median</a>).</li>
        <li><b>Die Basis:</b> Ein Anteil in Valid % gilt für die Befragten mit gültiger Antwort. Ein ehrlicher Satz sagt das dazu (mehr in <a href="#k2-satz">Verstehen zu Aufgabe 2</a>).</li>
      </ul>
      <p>Die Zahl für die schlechtere Lage ist das Ergebnis deiner Vorlage aus Schritt 1, in Valid %. Den Satz prüfst du an den drei Punkten oben.</p>
      <Frage>Und wer fehlt in Valid %?</Frage>
      <p>Alle ohne gültige Antwort. Wie viele das sind, liest du die Tabelle von unten: Unter der Linie stehen die <Begriff id="fehlende-werte">fehlenden Werte</Begriff>, jeder mit Code und Grund, und die Zeile Total missing zählt sie zusammen (<a href="#k1-spalten">Verstehen zu Aufgabe 1</a>). Sind es wenige, liegen Raw % und Valid % nah beieinander.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 2 ---------- */
export function VerstehenU2() {
  return <Abschnitt id="gu2" n={2} name="Übung 2" marke="Ü2" href="#u2" titel="Wer soll mitzählen? Eine eigene Basis"
    frage="Wie groß ist die Union, wenn alle Wahlberechtigten zählen, wie groß sind die Unentschlossenen, wenn sie mitzählen, und welcher Satz ist ehrlich?"
    ziel="für die Wahlabsicht eine eigene Prozentbasis festgelegt und gerechnet, abgelesen, wie viele keine gültige Antwort haben, und kannst begründen, welche Zahl zu welchem Satz passt."
    weg={[
      ['Schritt 1', '#u2-z', 'Zum Anfassen: Wer darf wählen?', 'ku2-wahl'],
      ['Schritt 2', '#a2-3', 'Die Unentschlossenen: eine eigene Basis in R', 'k2-eigen'],
      ['Schritt 3', '#u2-q', 'Deuten und festhalten: wer fehlt, und der Zeitungssatz', 'k2-satz'],
    ]}>

    <Card id="ku2-wahl" title="Wer gehört in die Basis einer Wahlumfrage?" badge={<Bezug href="#u2-z">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Welche Basis passt, hängt davon ab, über wen du etwas sagen willst. Eine Wahlumfrage spricht über die Menschen, die wählen dürfen. Für jeden Grund einer fehlenden Antwort fragst du darum: Gehört diese Person zu den Menschen, über die du sprichst?</p>
      <Frage>Wie entscheidest du das bei den Gründen?</Frage>
      <p>Geh die Codes unter der Linie einzeln durch. „Weiß nicht“, „verweigert“ und „keine Angabe“ sagen etwas über die Antwort, nicht darüber, ob jemand wählen darf. Ein Datenfehler ist beim Erfassen entstanden. Nur ein Code sagt etwas über das Wahlrecht selbst. Das ist dieselbe Frage wie bei den drei Regalen in <a href="#k2-gruende">Verstehen zu Aufgabe 2</a>: Wer wurde gefragt, wer hat geantwortet, wer gehört dazu?</p>
      <InShort>Die <Begriff id="prozentbasis">Prozentbasis</Begriff> legst du nach der Frage fest, die du beantworten willst. Raw % und Valid % sind nur zwei Möglichkeiten, die die Tabelle schon ausrechnet.</InShort>
      <Mixup>Fehlend heißt nicht „gehört nicht dazu“. Wer „weiß nicht“ sagt, kann trotzdem wählen gehen; in einer Wahlumfrage ist gerade diese Gruppe oft wichtig.</Mixup>
    </Card>

    <Card id="k2-eigen" title="Eine eigene Basis festlegen" badge={<Bezug href="#a2-3">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Manchmal passt keine der beiden Spalten. Soll „weiß nicht“ mitzählen, weil es auch eine Aussage ist, rechnest du die Basis selbst. Bei st01 sieht das so aus: dieselben 1.463 Antworten „kommt darauf an“, geteilt durch drei verschiedene Basen.</p>
      <ThreeBases />
      <p>Mit „weiß nicht“ in der Basis rechnest du <code>1463 / (3560 + 5) * 100</code>. Bei st01 macht das kaum etwas aus, weil nur 5 Befragte „weiß nicht“ sagen. Bei der Wahlabsicht ist das anders.</p>
      <Code k="a2r" />
      <Frage>Was steht wo in der Vorlage?</Frage>
      <ul className="s3-liste">
        <li><b>Zähler:</b> vor dem Schrägstrich, die absolute Häufigkeit der Kategorie, deren Anteil du willst. In der Vorlage ist das die CDU/CSU mit 988 Stimmen.</li>
        <li><b>Basis:</b> hinter dem Schrägstrich in Klammern, 3984 gültige plus 603 „weiß nicht“. Die Klammer sorgt dafür, dass R erst die Basis zusammenzählt und dann teilt.</li>
        <li><b>Mal 100:</b> <code>* 100</code> macht aus dem Anteil eine Prozentzahl.</li>
      </ul>
      <Frage>Und für die Unentschlossenen?</Frage>
      <p>Dann wechselt nur der Zähler: Statt der CDU/CSU steht dort die Zahl der Antworten „weiß nicht“. Die Basis bleibt, wie sie ist, denn die Unentschlossenen gehören selbst zu der Basis, die du festgelegt hast.</p>
      <InShort>Eine <b>eigene Basis</b> legst du selbst fest, wenn keine Spalte der Tabelle passt. Je kleiner die Basis, desto größer der Anteil. Sag im Satz dazu, wer in der Basis steckt.</InShort>
      <Mixup>Ohne Klammer gilt Punkt vor Strich: <code>988 / 3984 + 603 * 100</code> teilt nur durch 3984 und zählt dann 60.300 dazu. Die Klammer um die Basis gehört immer dazu.</Mixup>
    </Card>

    <Card id="k2-satz" title="Ein ehrlicher Satz nennt die Basis" badge={<Bezug href="#u2-q">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Prozentzahlen mit verschiedenen Basen können alle richtig gerechnet sein, nur sagen sie Verschiedenes. Welche in einen Satz gehört, entscheidet, was der Satz behauptet.</p>
      <Frage>Eine Zeitung will schreiben, wie viele bei st01 „kommt darauf an“ sagen. Welcher Satz ist am ehrlichsten?</Frage>
      <p>„28 % der Befragten sagen: kommt darauf an“ ist richtig gerechnet, aber irreführend: 28 % aller Befragten schließt die 1.647 ein, die die Frage nie bekommen haben. Ein knappes Drittel der Basis konnte gar nicht „kommt darauf an“ sagen. Am ehrlichsten ist Valid % mit Basis: „41 % derer, die geantwortet haben (n = 3.560)“. Der Zusatz sagt, für wen die Zahl gilt; n ist dabei die <Begriff id="fallzahl">Fallzahl</Begriff> der Basis. Ohne ihn klänge 41 % so, als gälte die Zahl für alle Befragten.</p>
      <Frage>Woran erkennst du, auf welche Basis sich ein Satz bezieht?</Frage>
      <p>An den Wörtern. Bei st01 klingt „28 % der Befragten“ nach allen Befragten, und das stimmt dort auch. „41 % derer, die geantwortet haben“ nennt die kleinere Basis. Stünde dort „41 % der Befragten“, wäre die Zahl richtig gerechnet und der Satz trotzdem irreführend, weil seine Wörter eine andere Basis versprechen.</p>
      <Frage>Und wo liest du ab, was Schritt 3 wissen will?</Frage>
      <ul className="s3-liste">
        <li><b>Keine gültige Antwort:</b> die Zeile Total missing in der Tabelle aus Aufgabe 2, Spalte N.</li>
        <li><b>Die eigene Basis:</b> das Ergebnis deiner Vorlage aus Schritt 2, mit getauschtem Zähler.</li>
        <li><b>Der Zeitungssatz:</b> die beiden Fragen oben.</li>
      </ul>
      <MoreDetail summary="Ungewichtet">
        <p>Alle Zahlen hier sind ungewichtet, genau wie die Ausgabe deiner Vorlagen. Gewichtet ändern sie sich etwas; das ist Thema in Sitzung 6.</p>
      </MoreDetail>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 3 (bisher Aufgabe 3) ---------- */
export function Verstehen3() {
  return <Abschnitt id="g3" n={3} name="Übung 3" marke="Ü3" href="#a3" titel="Wie lange dauert Arbeitslosigkeit?"
    frage="Wie lange waren Menschen ohne Arbeit, und welche Zahl beschreibt das ehrlich?"
    ziel="Mittelwert, Median und N abgelesen und kannst sagen, wer in diesen Zahlen fehlt und welche Zahl die typische Dauer besser beschreibt."
    weg={[
      ['Schritt 1', '#a3-p', 'Erst festlegen: Mittelwert im Vergleich zum Median', 'k3-reihe'],
      ['Schritt 2', '#a3-1', 'Mittelwert, Median und Fallzahl: describe() fasst zusammen', 'k3-describe'],
      ['Schritt 3', '#a3-2', 'Wer fehlt? Die Gründe ganz unten in frequency()', 'k3-wer'],
      ['Schritt 4', '#a3-3', 'Mittelwert und Median vergleichen', 'k3-schief'],
      ['Schritt 5', '#a3-4', 'Deuten: ein Satz für den Bericht, und ep04 aus Aufgabe 1', 'k3-skala'],
      ['Schritt 6', '#a3-5', 'Ergebnis festhalten', 'k3-ergebnis'],
    ]}>

    <Card id="k3-reihe" title="Die Mitte sortierter Werte: Mittelwert und Median" badge={<Bezug href="#a3-p">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">In Schritt 1 legst du dich fest, bevor du rechnest: So merkst du hinterher, ob dein Bild von den Daten gestimmt hat. Den <Begriff id="mittelwert">Mittelwert</Begriff> und den <Begriff id="median">Median</Begriff> kennst du aus Aufgabe 3, von der Wippe. Neun Befragte sagen, wie viele Personen in ihrem Haushalt leben, zum Beispiel. Geh die Schritte durch; der letzte zeigt, was ein einzelner großer Wert macht.</p>
      <HaushaltsReihe />
      <Frage>Was passiert, wenn eine zehnte Person dazukommt, die in einer Wohngemeinschaft mit 12 Personen lebt?</Frage>
      <p>Der Mittelwert steigt von 2,44 auf 3,4, weil die 12 mit ihrem ganzen Gewicht in die Summe eingeht: 34 geteilt durch 10. Der Median bleibt 2, weil sich in der Mitte der sortierten Werte nichts ändert. Dort stehen weiter zwei Werte mit 2.</p>
      <InShort>Der <b>Mittelwert</b> (arithmetisches Mittel) ist die Summe aller Werte geteilt durch ihre Anzahl, der Schwerpunkt der Werte. Der <b>Median</b> ist der Wert in der Mitte der sortierten Werte. Ein einzelner Wert weit draußen zieht den Mittelwert mit, den Median kaum.</InShort>
      <MoreDetail summary="Formel lesen lernen: der Mittelwert">
        <MeanFormula />
        <p>Von innen nach außen gelesen: Erst zählst du alle Werte zusammen (Σx). Dann teilst du durch ihre Anzahl (n). Weil jeder Wert in die Summe eingeht, verschiebt ein einziger großer Wert das Ergebnis.</p>
        <p>Beim Median gibt es keine Rechnung mit allen Werten: Du sortierst und nimmst den mittleren. Bei einer geraden Anzahl liegt die Mitte zwischen zwei Werten; dann ist der Median der Wert genau dazwischen.</p>
        <p>Der <b>Modus</b>, der häufigste Wert, ist hier ebenfalls 2: Vier der neun Befragten leben zu zweit.</p>
      </MoreDetail>
      <Mixup>„Durchschnitt“ und „Mitte“ sind nicht dasselbe. Im Alltag sagt man „im Durchschnitt“ und meint oft „das Übliche“. Statistisch ist der Durchschnitt der Mittelwert, und der kann weit von der mittleren Person entfernt liegen.</Mixup>
    </Card>

    <Card id="k3-describe" title="Kennwerte der Dauer mit describe()" badge={<Bezug href="#a3-1">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead"><code>describe()</code> kennst du aus Aufgabe 3: Es fasst eine Variable mit Zahlen in wenigen Kennwerten zusammen. Zur Erinnerung die Ausgabe für die Zahl der Personen im Haushalt, für alle Befragten.</p>
      <DescribeOutput />
      <p>So liest du die Zeile:</p>
      <ul className="s3-liste">
        <li><b>Mean</b> ist der Mittelwert: 2.342, also 2,34 Personen.</li>
        <li><b>Median</b>: 2.000, also 2 Personen. Die Person in der Mitte der sortierten Werte lebt zu zweit; allein oder zu zweit leben mindestens die Hälfte der Befragten.</li>
        <li><b>N</b> ist die <Begriff id="fallzahl">Fallzahl</Begriff>: 5144 Befragte mit gültiger Angabe gehen in die Rechnung ein.</li>
        <li><b>Missing</b>: 102 ohne gültige Angabe, hier alle mit −32 NICHT GENERIERBAR. <code>describe()</code> zählt alle Gründe zusammen; welche es sind, zeigt <code>frequency()</code>.</li>
        <li><b>SD</b>, <b>Range</b>, <b>IQR</b> und <b>Skewness</b> liest du in Sitzung 4.</li>
      </ul>
      <Frage>Warum liegt der Mittelwert mit 2,34 über dem Median 2?</Frage>
      <p>An den größeren Haushalten: Nach oben reichen die Werte viel weiter als nach unten. Unter dem Median 2 gibt es nur noch Haushalte mit 1 Person, darüber Haushalte mit 3, 4, 5 und mehr Personen. Diese größeren Haushalte ziehen den Mittelwert nach oben, der Median bleibt bei 2. An den 102 fehlenden Angaben liegt es nicht: Fehlende Angaben gehen gar nicht in die Rechnung ein, weder in den Mittelwert noch in den Median. Und R rundet nicht ab: 2.000 ist genau 2.</p>
      <p>Die Vorlage in Schritt 2 macht dasselbe mit <code>dw19</code>, der Dauer der Arbeitslosigkeit in Wochen.</p>
      <Code k="a3" />
      <InShort><code>describe()</code> fasst eine Variable in Kennwerten zusammen. Für die Mitte schaust du auf <b>Mean</b> (Mittelwert) und <b>Median</b>, für die Basis auf <b>N</b> (wie viele gültige Werte eingehen) und <b>Missing</b> (wie viele fehlen).</InShort>
      <Mixup>N in <code>describe()</code> ist nicht die Zahl aller Befragten, sondern die Zahl der gültigen Werte. Alle Befragten sind N plus Missing: 5.144 + 102 = 5.246.</Mixup>
    </Card>

    <Card id="k3-wer" title="Wer fehlt? Die Gründe stehen ganz unten" badge={<Bezug href="#a3-2">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead"><code>describe()</code> meldet unter Missing nur, wie viele fehlen, nicht warum. Die Gründe zeigt die Häufigkeitstabelle derselben Variable, ganz unten unter der Linie.</p>
      <Code k="a3f" />
      <Frage>Warum ist diese Tabelle so lang?</Frage>
      <p>Weil jede Wochenzahl eine eigene Zeile hat. Bei einer Variable mit vielen verschiedenen Werten wird die Häufigkeitstabelle lang. Die gültigen Werte stehen der Größe nach untereinander, die längsten Zeiten am Ende der gültigen Zeilen. Darunter folgen die fehlenden, jede mit Code, Grund und Anzahl.</p>
      <Frage>Welche Gründe können hinter den fehlenden Angaben stecken?</Frage>
      <p>Dieselben drei Regale wie in <a href="#k2-gruende">Verstehen zu Aufgabe 2</a>: nie gefragt, nicht beantwortet oder beim Erfassen verloren. Bei dieser Frage hilft es, sich an den Weg durch den Fragebogen zu erinnern: Der ALLBUS fragt alle, die in Voll- oder Teilzeit berufstätig sind, ob sie in den letzten zehn Jahren arbeitslos waren. Wer ja sagt, wird gefragt, wie lange. Wer an einer Frage vorbeigeleitet wurde, steht mit einem eigenen Code unter der Linie. Welcher Code bei den meisten steht, siehst du ganz unten in der Tabelle.</p>
      <InShort>Missing ist nur eine Summe. Welcher Grund dahintersteckt, zeigt der Code unter der Linie von <code>frequency()</code>.</InShort>
      <Frage>Was heißt das für die Kennwerte aus Schritt 2?</Frage>
      <p>Sie beschreiben nur die, an die die Frage ging und die gültig geantwortet haben. Wer nie gefragt wurde, hat nichts verweigert. Darum gehört zu jedem Kennwert die Angabe, für wen er gilt.</p>
      <Mixup>Missing in <code>describe()</code> ist kein Grund, sondern eine Summe. Welche Codes dahinterstecken und wie viele es je Code sind, zeigt nur <code>frequency()</code>.</Mixup>
    </Card>

    <Card id="k3-schief" title="Mittelwert und Median vergleichen" badge={<Bezug href="#a3-3">zu Schritt 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 4 vergleichst du die beiden Zahlen aus Schritt 2. Liegen sie weit auseinander, lohnt die Frage: Was zieht den Mittelwert weg?</p>
      <Frage>Was kann einen Mittelwert so weit ziehen?</Frage>
      <p>Wenige sehr große Werte. Der Mittelwert zählt jeden Wert zusammen, auch die wenigen sehr großen. Der Median schaut nur auf die Person in der Mitte. Bei den neun Haushalten reichte eine einzige WG mit 12 Personen, um den Mittelwert von 2,44 auf 3,4 zu heben; der Median blieb bei 2 (<a href="#k3-reihe">Die Mitte sortierter Werte</a>). Bei der Arbeitslosigkeit reichen die längsten Zeiten bis 520 Wochen, das sind zehn Jahre. Wo sie stehen, siehst du am Ende der gültigen Zeilen der Tabelle aus Schritt 3.</p>
      <Frage>Welche Zahl beschreibt dann das Typische?</Frage>
      <p>Der Median sagt, was für die Person in der Mitte gilt: Die eine Hälfte liegt darunter oder gleichauf, die andere darüber. Der Mittelwert ist richtig gerechnet, beschreibt bei wenigen sehr großen Werten aber nicht die typische Person. Liegen beide weit auseinander, gehören beide in den Bericht, und der Satz sagt dazu, was den Mittelwert zieht.</p>
      <InShort>Der Mittelwert folgt wenigen extremen Werten, der Median bleibt in der Mitte. Liegen sie weit auseinander, gehören beide in den Bericht.</InShort>
      <Mixup>„Im Schnitt“ heißt im Alltag oft „normalerweise“. Statistisch ist der Schnitt der Mittelwert, und der kann weit von der mittleren Person entfernt liegen.</Mixup>
    </Card>

    <Card id="k3-skala" title="Welche Mitte passt zu welcher Variable?" badge={<Bezug href="#a3-4">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">In Sitzung 2 hast du gesehen: Der Mittelwert der Partei-Codes, 16,1, sagt nichts über die Wahlabsicht. Genau diese Zahl steht in der Kopfzeile von <code>frequency(pv01)</code>: <code>frequency()</code> rechnet dort immer einen Mittelwert aus, auch wo er nichts bedeutet. Bei der Konfession (rd01) steht mean=4.06. Die Codes sind dort 1 evangelisch (ohne Freikirchen), 3 römisch-katholisch, 6 keiner Religionsgemeinschaft und so weiter. Was wäre eine Konfession „4,06“? Ob eine Mitte sinnvoll ist, hängt vom <b><Begriff id="skalenniveau">Skalenniveau</Begriff></b> ab.</p>
      <ScaleLevels />
      <Frage>Wie wendet man das auf eine Variable an?</Frage>
      <ul className="s3-liste">
        <li><b>Wahlabsicht, Parteien:</b> <Begriff id="nominal">nominal</Begriff>, nur der Modus. Parteien haben keine Reihenfolge, also keine Mitte. Ein Mittelwert aus Parteicodes ergibt keinen Sinn; die Codes sind nur Namen.</li>
        <li><b>Gesundheitszustand, sehr gut bis schlecht:</b> <Begriff id="ordinal">ordinal</Begriff>, Modus und Median. Ein Mittelwert setzt gleiche Abstände zwischen den Kategorien voraus. Ob „gut“ und „sehr gut“ so weit auseinanderliegen wie „schlecht“ und „weniger gut“, weiß niemand.</li>
        <li><b>Alter in Jahren:</b> <Begriff id="metrisch">metrisch</Begriff>, alle drei sind sinnvoll. Ein Jahr ist überall gleich lang; hier darfst du rechnen. Liegen Mittelwert und Median weit auseinander, gehören beide in den Bericht.</li>
      </ul>
      <Frage>Und der Blick zurück auf Aufgabe 1?</Frage>
      <p>In der Kopfzeile jeder Tabelle von <code>frequency()</code> steht ein Mittelwert, auch bei <code>ep04</code>. R rechnet ihn immer aus, ob er etwas bedeutet oder nicht. Ob er in deinen Bericht gehört, entscheiden zwei Fragen: Haben die Kategorien eine Reihenfolge? Und sind die Abstände zwischen ihnen gleich groß?</p>
      <InShort>Das <b>Skalenniveau</b> sagt, was die Codes einer Variable bedeuten. <b>Nominal</b>: nur Namen, dann gibt es nur den Modus. <b>Ordinal</b>: eine Reihenfolge, dazu der Median. <b>Metrisch</b>: gleiche Abstände, erst dann ist der Mittelwert sicher sinnvoll.</InShort>
      <MoreDetail summary="Nominal und der Median">
        <p>Auch bei der Konfession kannst du in <code>frequency(rd01)</code> die Spalte Cum. % lesen. Sie erreicht die 50 erst beim Code 5, „andere nicht-christliche Religion“ (Cum. % 49,31 bei Code 4, 52,32 bei Code 5). Ein „Median“ wäre das trotzdem nicht: Er hängt nur davon ab, in welcher Reihenfolge die Codes zufällig vergeben wurden. Stünde „keiner Religionsgemeinschaft“ vorn, käme etwas anderes heraus.</p>
      </MoreDetail>
      <MoreDetail summary="Ordinal und der Mittelwert">
        <p>In der Forschung werden Skalen wie „1 sehr gut bis 5 schlecht“ oft wie metrisch behandelt und gemittelt. Das ist eine Annahme: dass der Schritt von „gut“ zu „sehr gut“ genauso groß ist wie der von „schlecht“ zu „weniger gut“. Wer einen Mittelwert einer ordinalen Variable berichtet, sollte Median und Häufigkeiten danebenstellen.</p>
      </MoreDetail>
      <Mixup>Eine Zahl im Datensatz macht eine Variable nicht metrisch. Auch Parteien und Konfessionen sind im ALLBUS als Zahlen gespeichert. R rechnet mit ihnen, ob es Sinn ergibt oder nicht. Ob es Sinn ergibt, entscheidest du.</Mixup>
    </Card>

    <Card id="k3-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a3-5">zu Schritt 6</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 6 hältst du sechs Dinge fest. Jedes hat einen Ort, an dem du es ablesen oder begründen kannst.</p>
      <ul className="s3-liste">
        <li><b>Mittelwert und Median:</b> in <code>describe(dw19)</code> die Spalten Mean und Median. R schreibt drei Nachkommastellen mit Punkt.</li>
        <li><b>N:</b> in derselben Ausgabe die Spalte N, nicht Missing und nicht alle Befragten (<a href="#km-describe">Kennwerte mit describe()</a>).</li>
        <li><b>Warum die Dauer fehlt:</b> die Codes ganz unten in <code>frequency(dw19)</code> (<a href="#k3-wer">Wer fehlt?</a>).</li>
        <li><b>Die typische Dauer:</b> <a href="#k3-schief">Mittelwert und Median vergleichen</a>.</li>
        <li><b>Der Bericht zu ep04:</b> <a href="#k3-skala">Welche Mitte passt zu welcher Variable?</a></li>
      </ul>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 4 (bisher Aufgabe 4) ---------- */
export function Verstehen4() {
  return <Abschnitt id="g4" n={4} name="Übung 4" marke="Ü4" href="#a4" titel="Wie viele liegen über dem Mittelwert?"
    frage="Wie viele waren länger arbeitslos als im Mittel?"
    ziel="mit Cum. % bestimmt, wie viel Prozent über dem Mittelwert liegen, und kannst sagen, was das über die Verteilung verrät."
    weg={[
      ['Schritt 1', '#a4-p', 'Erst festlegen: Liegt die Hälfte über dem Mittelwert?', 'k4-cum'],
      ['Schritt 2', '#a4-1', 'Wer liegt unter dem Mittelwert? Die letzte Zeile darunter', 'k4-zeile'],
      ['Schritt 3', '#a4-2', 'Wer liegt darüber? 100 minus Cum. %', 'k4-cum'],
      ['Schritt 4', '#a4-3', 'Ergebnis festhalten: was das über die Verteilung sagt', 'k4-zeile'],
    ]}>

    <Card id="k4-cum" title="Cum. % und der Mittelwert" badge={<Bezug href="#a4-p">zu Schritt 1 und 3</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Im Mittel leben 2,34 Personen im Haushalt der Befragten (<a href="#km-describe">Kennwerte mit describe()</a>). Wie viele leben in einem größeren Haushalt als im Durchschnitt, also über dem <Begriff id="mittelwert">Mittelwert</Begriff>? Die Spalte Cum. % von <code>frequency(dh04)</code> verrät es. Das Bild zeigt die Haushaltsgrößen als Streifen von 0 bis 100 %.</p>
      <HaushaltsStreifen />
      <Frage>Wie viel Prozent leben in einem Haushalt mit mehr Personen als im Mittel?</Frage>
      <p>Such in Cum. % die letzte Zeile unter dem Mittelwert 2,34: Das ist 2 Personen, mit 67,42. So viele leben höchstens zu zweit, also höchstens beim Mittelwert. Über dem Mittelwert liegt der Rest: 100 − 67,42 = 32,58 %. Nur ein Drittel liegt über dem Mittelwert. 50 % lägen darüber, wenn der Mittelwert genau in der Mitte der sortierten Werte stünde.</p>
      <Code k="a4r" />
      <p>Genau diese Rechnung steht in der Vorlage von Schritt 3. Die markierte Zahl tauschst du im Journal gegen den Wert aus Cum. %, den du in Schritt 2 bei der Dauer der Arbeitslosigkeit findest.</p>
      <InShort>Cum. % sagt, wie viel Prozent höchstens bis zu einem Wert kommen. <b>100 minus Cum. %</b> sind die, die darüber liegen. Über dem Median liegt höchstens die Hälfte, bei Variablen mit vielen verschiedenen Werten fast genau die Hälfte. Über dem Mittelwert können es bei einer <Begriff id="schiefe">schiefen</Begriff> <Begriff id="verteilung">Verteilung</Begriff> viel weniger oder viel mehr sein.</InShort>
      <MoreDetail summary="Schiefe Verteilungen">
        <p>Eine rechtsschiefe Verteilung läuft zu großen Werten lang aus, im Bild ein langer Auslauf nach rechts (mehr zur Schiefe in Sitzung 4). Den Auslauf bilden wenige sehr große Werte; liegen sie weit abseits der übrigen, heißen sie <Begriff id="ausreisser">Ausreißer</Begriff>. Dann liegt der Mittelwert meist über dem Median, und meist liegt deutlich weniger als die Hälfte über dem Mittelwert. Bei wenigen Kategorien wie hier kann auch über dem Median weniger als die Hälfte liegen: 44,46 % leben genau zu zweit, also genau auf dem Median, und über ihm liegen nur 32,58 %. Läuft die Verteilung zu kleinen Werten lang aus (linksschief), ist es umgekehrt. Wie viele über dem Mittelwert liegen, ist darum ein schneller Test, ob „Durchschnitt“ und „Mitte“ zusammenpassen.</p>
      </MoreDetail>
      <Mixup>„Durchschnitt“ heißt nicht, dass die Hälfte darüber liegt. Für den Median gilt: Über ihm liegt höchstens die Hälfte, unter ihm ebenso.</Mixup>
    </Card>

    <Card id="k4-zeile" title="Die letzte Zeile unter dem Mittelwert" badge={<Bezug href="#a4-1">zu Schritt 2 und 4</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 2 suchst du in der langen Tabelle der Wochen die richtige Zeile. Die Vorlage ist dieselbe Häufigkeitstabelle wie in Übung 3, Schritt 3.</p>
      <Code k="a4" />
      <p>In der Spalte <b>Value</b> stehen die Wochenzahlen der Größe nach. Der Mittelwert aus Übung 3 ist selbst keine Wochenzahl, die jemand angegeben hat. Gesucht ist die größte Wochenzahl unter dem Mittelwert aus Übung 3, die in der Tabelle steht, und in ihrer Zeile die Zahl in Cum. %.</p>
      <Frage>Warum genau diese Zeile?</Frage>
      <p>Cum. % zählt von oben bis einschließlich dieser Zeile zusammen. In der letzten Zeile unter dem Mittelwert stehen also alle, die höchstens so lange arbeitslos waren, wie der Mittelwert angibt. Nimmst du eine Zeile zu früh, fehlen dir die Wochenzahlen danach, die noch unter dem Mittelwert liegen. Nimmst du die erste Zeile über dem Mittelwert, zählst du schon Menschen über dem Mittelwert mit.</p>
      <Frage>Was verrät das Ergebnis über die Verteilung?</Frage>
      <p>Das fragt Schritt 4. Vergleiche dein Ergebnis mit der Hälfte und denk an das Haushaltsbeispiel oben und an Mittelwert und Median aus <a href="#k3-schief">Übung 3</a>.</p>
      <InShort>Eine Verteilung mit einem langen Auslauf zu großen Werten heißt <b>rechtsschief</b>. Wenige sehr große Werte ziehen dann den Mittelwert nach oben.</InShort>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 5 (neu) ---------- */
export function VerstehenU5() {
  return <Abschnitt id="gu5" n={5} name="Übung 5" marke="Ü5" href="#u5" titel="Dieselbe Frage, 30 andere Befragte"
    frage="Wie genau ist ein Anteil, wenn du nur wenige Menschen fragst?"
    ziel="gesehen, wie stark ein Anteil von Stichprobe zu Stichprobe schwankt und wie viel weniger mit mehr Befragten."
    weg={[
      ['Schritt 1', '#u5-z', 'Zum Anfassen: Stichproben mit 30 und mit 1.000 Befragten', 'ku5-stichproben'],
    ]}>

    <Card id="ku5-stichproben" title="Dieselbe Frage, andere Befragte: Ergebnisse schwanken" badge={<Bezug href="#u5-z">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Der ALLBUS befragt nicht alle Erwachsenen in Deutschland, sondern eine <Begriff id="stichprobe">Stichprobe</Begriff> von gut 5.000. Über wen du etwas wissen willst, heißt <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff>; kurz gesagt: alle, für die deine Zahl gelten soll. Eine andere Stichprobe hätte ein etwas anderes Ergebnis gebracht. Wie stark es schwankt, probierst du in der Übung aus: Dort spielen die Befragten aus Aufgabe 1 die Grundgesamtheit, und du ziehst viele kleine Stichproben aus ihnen.</p>
      <Frage>Was zeigt jeder Punkt?</Frage>
      <p>Jeder Punkt ist eine ganze Stichprobe: der Anteil einer Antwort unter ihren Befragten. Gezogen wird zufällig aus der Verteilung, nur aus den Häufigkeiten. Viele Punkte zusammen zeigen, wie weit die Ergebnisse solcher Stichproben auseinanderliegen. In Lehrbüchern heißt so ein Bild <Begriff id="stichprobenverteilung">Stichprobenverteilung</Begriff>.</p>
      <Frage>Warum werden die Grenzen mit mehr Befragten enger?</Frage>
      <p>In einer kleinen Stichprobe macht jede einzelne Person viel aus: Bei 30 Befragten ändert eine Person mehr den Anteil um über 3 Prozentpunkte. Bei 1.000 Befragten ist es nur ein Zehntel Prozentpunkt, und Zufälle in die eine Richtung werden eher von Zufällen in die andere ausgeglichen. Darum liegen die Ergebnisse großer Stichproben dicht beieinander.</p>
      <InShort>Ergebnisse schwanken von Stichprobe zu Stichprobe. Je mehr Befragte, desto weniger schwankt das Ergebnis, und desto genauer trifft es den Anteil in der Grundgesamtheit.</InShort>
      <MoreDetail summary="Wie geht es weiter?">
        <p>Dieselbe Punkte-Achse kommt in Sitzung 5 wieder, dann für den Unterschied zweier Gruppen in Prozentpunkten, und in Sitzung 7 für den Unterschied zweier Mittelwerte. Dort lernst du auch, wie man aus einer einzigen Stichprobe abschätzt, wie stark sie schwanken würde.</p>
      </MoreDetail>
      <Mixup>Ein Punkt ist nicht eine Person, sondern eine ganze Stichprobe mit 30 oder 1.000 Befragten.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Überblick ---------- */
export function Ueberblick() {
  return <section className="grund-block" id="g5" aria-labelledby="g5-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">✓</span>
      <div><div className="ueber">Überblick über alle Aufgaben</div><h4 id="g5-h">Eine Tabelle lesen, eine Mitte wählen</h4></div>
    </div>
    <p className="g-intro">Alle Aufgaben und Übungen zusammen: welche Zahl wofür steht und welche Mitte wann passt.</p>
    <HeadingLevel.Provider value={5}>
      <Card id="k5-tabelle" title="Vier Fragen an eine Häufigkeitstabelle" badge={<Badge>für alle Aufgaben</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <div className="s3-tabelle">
          <table className="daten voll">
            <caption className="sr-only">Vier Fragen an eine Häufigkeitstabelle</caption>
            <thead><tr><th scope="col">Frage</th><th scope="col">Wo in der Ausgabe</th><th scope="col">So schreibst du es</th></tr></thead>
            <tbody>
              <tr><td>Wie viele?</td><td>Spalte N</td><td>„1.551 Befragte lesen seltener als einmal im Monat Bücher.“</td></tr>
              <tr><td>Welcher Anteil derer, die geantwortet haben?</td><td>Valid % (Basis: Total valid)</td><td>„29,7 % der Befragten mit gültiger Antwort lesen seltener als einmal im Monat Bücher.“</td></tr>
              <tr><td>Welcher Anteil aller Befragten?</td><td>Raw % (Basis: Total)</td><td>„29,6 % aller Befragten, auch derer ohne gültige Antwort, lesen seltener als einmal im Monat Bücher.“</td></tr>
              <tr><td>Wie viele bis zu einer Kategorie?</td><td>Cum. %</td><td>„38,6 % der Befragten mit gültiger Antwort lesen mindestens einmal pro Woche Bücher.“</td></tr>
            </tbody>
          </table>
        </div>
        <p>Die Beispiele stammen aus der Tabelle zu den Büchern (<code>la01</code>, <a href="#k1-spalten">Die Spalten von frequency()</a>). Und immer dazu: wie viele fehlen (Total missing) und warum (Codes unten in der Tabelle). Alle Zahlen hier sind ungewichtet.</p>
      </Card>

      <Card id="k5-tafel" title="Die Tafel der Skalenniveaus: welche Mitte?" badge={<Badge>nominal, ordinal, metrisch</Badge>} tag={{ kind: 'picture', label: 'Im Bild' }}>
        <p className="lead">Die Tafel der Skalenniveaus aus Sitzung 2 bekommt hier die Zeile „welche Mitte“. Welche Mitte du berichtest, hängt davon ab, was die Codes einer Variable bedeuten.</p>
        <table className="daten voll">
          <caption className="sr-only">Welche Mitte je Skalenniveau</caption>
          <thead><tr><td /><th scope="col"><Begriff id="nominal">nominal</Begriff></th><th scope="col"><Begriff id="ordinal">ordinal</Begriff></th><th scope="col"><Begriff id="metrisch">metrisch</Begriff></th></tr></thead>
          <tbody>
            <tr><th scope="row">Was die Codes sind</th><td>nur Namen</td><td>eine Reihenfolge</td><td>Zahlen mit gleichen Abständen</td></tr>
            <tr><th scope="row">Welche Mitte</th><td>Modus</td><td>Median (dazu der Modus)</td><td>Mittelwert, bei Ausreißern oder Schiefe dazu der Median</td></tr>
          </tbody>
        </table>
        <MitteBaum />
        <InShort>Erst prüfen, wer mitzählt; dann die Mitte nach dem <Begriff id="skalenniveau">Skalenniveau</Begriff> wählen. Eine Prozentzahl ohne Basis und ein Mittelwert ohne Median können in die Irre führen.</InShort>
      </Card>

      <Card id="k5-voraus" title="Voraussetzungen" badge={<Badge>je Kennwert</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <div className="s3-tabelle">
          <table className="daten voll">
            <caption className="sr-only">Voraussetzungen je Kennwert</caption>
            <thead><tr><th scope="col">Kennwert</th><th scope="col">braucht</th><th scope="col">Vorsicht</th></tr></thead>
            <tbody>
              <tr><td>Raw %, Valid %</td><td>jede Variable, auch nominal</td><td>Basis nennen; bei <Begriff id="tnz">TNZ</Begriff> durch Split oder Filter ist Raw % fast immer irreführend.</td></tr>
              <tr><td>Cum. %</td><td>geordnete Codes</td><td>Bei nominalen Variablen hängt Cum. % von der zufälligen Reihenfolge der Codes ab.</td></tr>
              <tr><td>Modus</td><td>jede Variable, auch nominal</td><td>Bei mehreren fast gleich großen absoluten Häufigkeiten wenig aussagekräftig.</td></tr>
              <tr><td>Median</td><td>geordnete Codes</td><td>Liegt Cum. % genau bei 50, liegt er zwischen zwei Kategorien.</td></tr>
              <tr><td>Mittelwert</td><td>gleiche Abstände (metrisch)</td><td>Wird von wenigen extremen Werten gezogen; die Kopfzeile von <code>frequency()</code> rechnet ihn auch dort, wo er nichts bedeutet.</td></tr>
            </tbody>
          </table>
        </div>
        <Mixup>Fehlende Werte „verschwinden“ nicht. Sie stehen in jeder Tabelle unten, mit Grund. Wer sie nicht nennt, verschweigt, für wen die Zahl gilt.</Mixup>
      </Card>
    </HeadingLevel.Provider>
  </section>;
}

/* ---------- Themen für den Reiter „Verstehen“ (Reihenfolge, Karten für die rechte Leiste) ---------- */
export const THEMEN: Thema[] = [
  { id: 'g1', n: '1', kurz: 'Aufgabe 1', titel: 'Wie geht es der Wirtschaft in einem Jahr?', minuten: 12, Inhalt: Verstehen1, zu: ['#a1', 'Aufgabe 1'],
    karten: [['k1-turm', 'Von der Variable zur Tabelle'], ['k1-spalten', 'Die Spalten von frequency()'], ['k1-mitte', 'Modus und Median'], ['k1-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g2', n: '2', kurz: 'Aufgabe 2', titel: 'Wahlabsicht: zwei Prozentzahlen', minuten: 10, Inhalt: Verstehen2, zu: ['#a2', 'Aufgabe 2'],
    karten: [['k2-gruende', 'Warum eine Antwort fehlt'], ['k2-basis', 'Prozent wovon?'], ['k2-ergebnis', 'Ergebnis festhalten']] },
  { id: 'ga5', n: '3', kurz: 'Aufgabe 3', titel: 'Wo liegt die Mitte?', minuten: 12, Inhalt: VerstehenA5, zu: ['#a5', 'Aufgabe 3'],
    karten: [['km-wippe', 'Die Wippe: Mittelwert und Abweichung'], ['km-ausreisser', 'Mittelwert oder Median?'], ['km-describe', 'Kennwerte mit describe()'], ['km-ergebnis', 'Ergebnis festhalten']] },
  { id: 'gu1', n: 'Ü1', kurz: 'Übung 1', titel: 'Wie viele erwarten eine schlechtere Lage?', minuten: 5, Inhalt: VerstehenU1, zu: ['#u1', 'Übung 1'],
    karten: [['k1-rechnen', 'Zwei Kategorien zusammenfassen'], ['k1-satz', 'Ein Satz zur Tabelle']] },
  { id: 'gu2', n: 'Ü2', kurz: 'Übung 2', titel: 'Wer soll mitzählen?', minuten: 8, Inhalt: VerstehenU2, zu: ['#u2', 'Übung 2'],
    karten: [['ku2-wahl', 'Wer gehört in die Basis?'], ['k2-eigen', 'Eine eigene Basis festlegen'], ['k2-satz', 'Ein ehrlicher Satz']] },
  { id: 'g3', n: 'Ü3', kurz: 'Übung 3', titel: 'Wie lange dauert Arbeitslosigkeit?', minuten: 12, Inhalt: Verstehen3, zu: ['#a3', 'Übung 3'],
    karten: [['k3-reihe', 'Die Mitte sortierter Werte'], ['k3-describe', 'Kennwerte der Dauer'], ['k3-wer', 'Wer fehlt?'], ['k3-schief', 'Mittelwert und Median vergleichen'], ['k3-skala', 'Welche Mitte passt?'], ['k3-ergebnis', 'Ergebnis festhalten']] },
  { id: 'g4', n: 'Ü4', kurz: 'Übung 4', titel: 'Wie viele liegen über dem Mittelwert?', minuten: 5, Inhalt: Verstehen4, zu: ['#a4', 'Übung 4'],
    karten: [['k4-cum', 'Cum. % und der Mittelwert'], ['k4-zeile', 'Die letzte Zeile unter dem Mittelwert']] },
  { id: 'gu5', n: 'Ü5', kurz: 'Übung 5', titel: 'Dieselbe Frage, 30 andere Befragte', minuten: 5, Inhalt: VerstehenU5, zu: ['#u5', 'Übung 5'],
    karten: [['ku5-stichproben', 'Ergebnisse schwanken']] },
  { id: 'vorweg', n: 'R', kurz: 'R lesen', titel: 'Werkzeug: R lesen', minuten: 10, Inhalt: Vorweg,
    karten: [['r1', 'Startblock und eine Zeile'], ['r2', 'Drei Werkzeuge für heute']] },
  { id: 'g5', n: '✓', kurz: 'Überblick', titel: 'Eine Tabelle lesen, eine Mitte wählen', minuten: 5, Inhalt: Ueberblick,
    karten: [['k5-tabelle', 'Vier Fragen an eine Tabelle'], ['k5-tafel', 'Die Tafel: welche Mitte?'], ['k5-voraus', 'Voraussetzungen']] },
];

/* Bilder für die ausgebauten „?“-Fenster in den Aufgaben (Engine: denk(…, { bild: Name })). Nur Bilder, die schon in Verstehen stehen. */
export const BILDER = { TowerToTable, FrequencyTable, BuecherStreifen, RegaleErklaert, HundredStones, ThreeBases, DescribeOutput, HaushaltsReihe, ScaleLevels, HaushaltsStreifen };
