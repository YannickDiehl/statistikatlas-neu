// Kapitel 1, Reiter „Verstehen“: je Aufgabe und je Übung ein Abschnitt, der erklärt, was in jedem Schritt passiert und warum.
// Kursplan (26.11.2026, Plan §3.3): Kern = Aufgabe 1 (g1: Datenmatrix, Größe im Environment, dim() nur zum Aufklappen, Stichprobe als Wort), Aufgabe 2 (g2: find_var(), Validität),
// Aufgabe 3 (g3: fehlende Werte, TNZ, frequency()); Übung 1 = u1 (gu1: rechnen, RStudio), Übung 2 = u2 (gu2: Idee 3 und 4), Übung 3 = u3
// (gu3: die Horoskop-Frage, eine Variable beschreiben), Übung 4 = a4 (g4: Reparieren). Karten-Ids bleiben (begriffe.json verweist darauf);
// neu sind k1-matrix, k1-stichprobe, ku1-ergebnis, ku2-ideen, ku2-ergebnis, ku3-horoskop und ku3-ergebnis.
// Lösungsschutz: Verstehen ist jederzeit offen. Es nennt keine Lösung der Teile zum Anfassen (die Größe der Grundgesamtheit gar nicht).
// Was die Antwort einer Frage zeigt oder ausrechenbar macht, steht hinter useAufdecken: die Größe des ALLBUS (a1-befragte, NachBefragten)
// und die Bedeutung von TNZ: SPLIT (a3-tnz, NachTnz). Tests in src/chapter/s01/content.test.ts und im Headless-Lauf. Die „Kurz überlegen“,
// der Meldungs-Sortierer und die
// Werkzeug-Zuordnung des Atlas stehen hier als rhetorische Fragen mit Antwort.
import { Card, InShort, Known, Mixup, MoreDetail, Badge } from '@atlas/chapter/blocks/Card';
import { HeadingLevel } from '@atlas/chapter/blocks/level';
import { withCode } from '@atlas/chapter/blocks/rich';
import { LineBlocks } from '@atlas/chapter/s01/ReadR';
import type { ReactNode } from 'react';
import { ALT, CAUSES, EAST, ERROR_CASES, QUESTIONS, TNZ, TOOLS, TOOL_QUESTIONS } from '@atlas/chapter/s01/content';
import { RStudioPanes } from '@atlas/chapter/s01/figures/RStudioPanes';
import { SearchLab } from '@atlas/chapter/s01/figures/SearchLab';
import { FrequencyTable } from '@atlas/chapter/s01/figures/FrequencyTable';
import { EnvironmentPicture, ErrorConsole, FindVarPicture, ProjectPicture, RoutePicture } from '@atlas/chapter/s01/figures/Pictures';
import '@atlas/chapter/s01/s01.css';
import type { Thema } from '../../react/typen';
import { Abschnitt, Bezug, Code, Frage } from '../../react/gemeinsam';
import { Begriff } from '@lernpfad/Begriff';
import { useAufdecken } from '@lernpfad/anfassen';

/* ---------- Lösungsschutz (Kursplan, Gegenlesung K01 Nr. 1 und 2) ----------
   Verstehen ist jederzeit offen. Was die Antwort einer Frage zeigt oder ausrechenbar macht, erscheint erst, wenn diese Frage richtig ist:
   die Größe des ALLBUS (a1-befragte, steckt in jeder Ausgabe von frequency()) und die Bedeutung von TNZ: SPLIT (a3-tnz). */
const FRAGE = (id: string) => Object.values(QUESTIONS).flat().filter(q => q.id === id);
const BEFRAGTE = FRAGE('a1-befragte'), TNZ_SPLIT = FRAGE('a3-tnz');
/** Zeigt `children` erst, wenn die Frage nach den Befragten (Aufgabe 1, Schritt 5) richtig ist. */
export function NachBefragten({ children }: { children: ReactNode }) {
  return useAufdecken(BEFRAGTE) ? <>{children}</>
    : <p className="hilfe-zeile">Das Beispiel mit echten Zahlen aus dem ALLBUS erscheint, sobald in Aufgabe 1, Schritt 5, die Frage nach den Befragten richtig ist.</p>;
}
/** Zeigt `children` erst, wenn die Frage nach TNZ: SPLIT (Aufgabe 3, Schritt 3) richtig ist; vorher `ersatz`. */
function NachTnz({ children, ersatz }: { children: ReactNode; ersatz: string }) {
  return useAufdecken(TNZ_SPLIT) ? <>{children}</> : <p className="hilfe-zeile">{ersatz}</p>;
}
/** Das Bild der Klimafrage pi08 (zeigt in der Zeile Total die Zahl aller Befragten), gesperrt wie oben; auch für das „?“-Fenster in Aufgabe 3. */
const FrequencyTableGesperrt = () => <NachBefragten><FrequencyTable /></NachBefragten>;

const Ia = () => <Known label="kennst du aus Methoden Ia" />;

/** Tastenkürzel im Lernjournal (dieselben wie in RStudio). */
function Kuerzel() {
  return <ul className="wk-tasten s1-tasten">
    <li><kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>Enter</kbd>: ausführen</li>
    <li><kbd>Alt</kbd> + <kbd>−</kbd>: Pfeil <code>&lt;-</code></li>
    <li><kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>Umschalt</kbd> + <kbd>M</kbd>: Pipe <code>%&gt;%</code> (brauchst du ab Sitzung 2)</li>
    <li><kbd>Enter</kbd> nach <code>%&gt;%</code> oder <code>+</code> rückt ein</li>
    <li><kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>Umschalt</kbd> + <kbd>C</kbd>: Kommentar an oder aus</li>
  </ul>;
}

/* ---------- Werkzeug: R lesen (vor dem Überblick; Id „vorweg“ bleibt für Verweise) ---------- */
export function Vorweg() {
  return <section className="grund-block" id="vorweg" aria-labelledby="vorweg-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">R</span>
      <div><div className="ueber">Werkzeug, für alle Aufgaben</div><h4 id="vorweg-h">R lesen</h4></div>
    </div>
    <p className="g-intro">R ist in diesem Kapitel dein Werkzeug: Es zählt und sucht für dich im ALLBUS. Alle Aufgaben und Übungen arbeiten mit kurzen Zeilen R. Hier steht, wie du eine Zeile liest und wie du mit Vorlage, Lernjournal und Konsole arbeitest.</p>
    <HeadingLevel.Provider value={5}>
      <Card id="r1" stone="R" title="Eine Zeile R lesen: der Startblock" badge={<Badge>neu</Badge>} tag={{ kind: 'picture', label: 'Code lesen' }}>
        <p className="lead">So beginnt jede Arbeit mit dem ALLBUS in R. Diese vier Zeilen heißen in diesem Kurs <b>Startblock</b>. Du führst sie in RStudio zu Beginn jeder Sitzung aus. Hier ist das schon erledigt: Der Startblock steht ganz oben in deinem Lernjournal.</p>
        <Code k="start" />
        <p className="absatz">Zeilen mit <code>#</code> am Anfang sind <b>Kommentare</b>: Notizen für Menschen, R überspringt sie. <code>library()</code> lädt ein <b><Begriff id="paket">Paket</Begriff></b>, eine Sammlung von Werkzeugen. Die letzte Zeile liest die Datei und legt sie unter dem Namen <code>allbus</code> ab. So liest du sie, Baustein für Baustein:</p>
        <LineBlocks />
        <p className="absatz">Die erste Zeile liest du von rechts nach links: Lies die Datei ‚ZA8831_v1-3-0.sav‘ ein und leg das Ergebnis unter dem Namen <code>allbus</code> ab. Die zweite Zeile von links nach rechts: Such in <code>allbus</code> nach dem Wort ‚klima‘.</p>
        <InShort>Ein <b><Begriff id="objekt">Objekt</Begriff></b> ist ein Name, unter dem R sich etwas merkt. Mit <code>&lt;-</code> legst du etwas unter einem Namen ab. Eine <b><Begriff id="funktion">Funktion</Begriff></b> sagt, was passiert. Ihre <b><Begriff id="argument">Argumente</Begriff></b> in den Klammern sagen, womit und wie. Mehrere Argumente trennt ein Komma.</InShort>
        <MoreDetail summary="Objekt, Funktion, Argument">
          <ul>
            <li><code>allbus</code> ist nach dem Einlesen der ganze <Begriff id="datenmatrix">Datensatz</Begriff>, die Tabelle mit allen Befragten und Variablen. Den Namen hast du selbst vergeben; <code>daten &lt;- read_spss(…)</code> ginge genauso. Wir nehmen in allen Sitzungen <code>allbus</code>, damit jede Vorlage passt.</li>
            <li>Eine Funktion erkennst du an den runden Klammern direkt hinter dem Namen. Sie bekommt etwas, tut etwas und gibt etwas zurück. <code>read_spss()</code> bekommt einen Dateinamen und gibt einen Datensatz zurück.</li>
            <li>Argumente haben Namen. <code>read_spss(path = "ZA8831_v1-3-0.sav")</code> ist dasselbe wie <code>read_spss("ZA8831_v1-3-0.sav")</code>. Den Namen darfst du weglassen, wenn die Argumente in der vorgesehenen Reihenfolge stehen. Was du gar nicht angibst, ist voreingestellt.</li>
            <li><b>Text oder Name?</b> Was in Anführungszeichen steht, ist für R ein Text, etwa ein Dateiname oder ein Suchwort. Was ohne Anführungszeichen steht, ist ein Name: der Name eines Objekts wie <code>allbus</code> oder einer Variable wie <code>pi08</code>.</li>
            <li>Warum erst <code>tidyverse</code>, dann <code>mariposa</code>? Heißen zwei Funktionen aus verschiedenen Paketen gleich, gilt die aus dem zuletzt geladenen Paket. In diesem Kurs ist die Reihenfolge immer dieselbe, damit jede Vorlage bei allen dieselben Funktionen nutzt, zum Beispiel <code>frequency()</code> aus mariposa.</li>
            <li>Mehr dazu im R-Workshop, Kapitel 1.</li>
          </ul>
        </MoreDetail>
        <Mixup><code>&lt;-</code> und <code>=</code>. Mit <code>&lt;-</code> legst du ein Objekt unter einem Namen ab (<code>allbus &lt;- read_spss(…)</code>). Mit <code>=</code> stellst du ein Argument ein (<code>path = "…"</code>). Und: <code>"allbus"</code> mit Anführungszeichen ist nur ein Wort, <code>allbus</code> ohne ist dein Datensatz.</Mixup>
        <p className="absatz">Beim Laden schreibt RStudio farbige Zeilen in die <Begriff id="konsole">Konsole</Begriff>, das Fenster, in dem R antwortet. Das sind etwa ‚Attaching core tidyverse packages‘, ‚Conflicts‘ mit ✖ oder ‚Das folgende Objekt ist maskiert ‘package:stats’: frequency‘. Das sind Hinweise, keine Fehler. Die letzte Zeile heißt: Ab jetzt gilt <code>frequency()</code> aus mariposa, nicht die gleichnamige Funktion aus dem Grundpaket stats. Wie du echte Fehler erkennst, steht in <a href="#k4-lesen">„So liest du eine Fehlermeldung“</a>.</p>
      </Card>

      <Card id="r2" stone="R" title="Vorlage, Lernjournal, Konsole" badge={<Badge>neu</Badge>} tag={{ kind: 'interpret', label: 'Werkzeug' }}>
        <p className="lead">In jeder Aufgabe stehen <b>Vorlagen</b>: Code zum Lesen. Gearbeitet wird in deinem <b>Lernjournal</b> rechts. Dort läuft echtes R, direkt hier im Browser, und gibt dasselbe aus wie in RStudio.</p>
        <Frage>Wie kommt eine Vorlage ins Journal, und was machst du dort?</Frage>
        <ul className="v-liste">
          <li><b>→ Journal</b> holt die Vorlage als Block in dein Journal, einsortiert unter ihrer Aufgabe.</li>
          <li>Gelb markierte Stellen passt du im Block an. Unter dem Block stehen sie noch einmal als Liste.</li>
          <li><b>▶ Ausführen</b> zeigt die Antwort von R direkt unter dem Block.</li>
          <li>Ganz oben im Journal steht der Startblock. <code>allbus</code> ist im Journal schon deine Datei.</li>
          <li>Darunter schreibst du Notizen. Ergebnisse aus „Ergebnis festhalten“ holst du mit <b>→ Ergebnisse ins Journal</b> hierher. Am Ende nimmst du das Journal als Dokument mit.</li>
        </ul>
        <p className="absatz">Die <b>Konsole</b> unter dem Journal ist zum schnellen Ausprobieren. Was dort läuft, kommt nicht ins Journal. Was du mit <code>&lt;-</code> speicherst, steht im Environment. Das Journal hat dieselben <b>Tastenkürzel wie RStudio</b>:</p>
        <Kuerzel />
        <InShort>Vorlagen liest du in der Aufgabe. Mit <b>→ Journal</b> holst du sie in dein Lernjournal, passt die gelben Stellen an und führst sie dort aus. Die Vorlage in der Aufgabe bleibt, wie sie ist; geändert wird nur dein Block.</InShort>
        <MoreDetail summary="Lernjournal und RStudio">
          <ul>
            <li>Steht eine Zeile mit <code>library(tidyverse)</code> oder <code>library(mariposa)</code> in einem Block, überspringt das Journal sie: Die Pakete sind hier schon geladen. So kannst du denselben Code nach RStudio kopieren.</li>
            <li>Sobald deine Datei da ist, startet R von selbst, auch nach jedem Neuladen der Seite: je nach Verbindung eine halbe bis eine ganze Minute, die Datei eingeschlossen. Die Statuszeile zeigt, wann R bereit ist.</li>
            <li>Ohne Internet startet R im Browser nicht. Dann kopierst du den Code und führst ihn in RStudio aus.</li>
            <li>Der Lernpfad ersetzt RStudio nicht: Für eigene Auswertungen arbeitest du in RStudio. Der Lernpfad ist zum Üben da.</li>
          </ul>
        </MoreDetail>
        <Mixup>Ausführen und Prüfen. <span aria-hidden="true">▶</span> Ausführen zeigt dir, was R ausgibt. Ob deine Antwort stimmt, prüfst du in jeder Aufgabe unter „Ergebnis festhalten“: Dort trägst du ein, was du in der Ausgabe gelesen hast.</Mixup>
      </Card>
    </HeadingLevel.Provider>
  </section>;
}

/* ---------- Aufgabe 1 ---------- */
export function Verstehen1() {
  return <Abschnitt id="g1" n={1} titel="Was steckt im ALLBUS?" frage="Wie sind die Daten des ALLBUS aufgebaut, wie groß ist er, und für wen stehen die Befragten?"
    ziel="eine Datenmatrix gelesen (Zeile, Spalte, Zelle), deine ALLBUS-Datei geholt, die Befragten und Variablen gezählt und geschätzt, für wen die Befragten stehen sollen."
    weg={[
      ['Schritt 1', '#a1-p', 'Erst festlegen: Wie viele Menschen hat der ALLBUS befragt?', 'k1-allbus'],
      ['Schritt 2', '#a1-z', 'zum Anfassen: eine Antwort finden, eine Spalte lesen', 'k1-matrix'],
      ['Schritt 3', '#a1-1', 'die Daten: deine ALLBUS-Datei', 'k1-datei'],
      ['Schritt 4', '#a1-2', 'Fälle und Variablen im Environment ablesen', 'k1-groesse'],
      ['Schritt 5', '#a1-5', 'Ergebnis festhalten: wo du was abliest', 'k1-ergebnis'],
      ['Schritt 6', '#a1-g', 'zum Anfassen: Für wen stehen die Befragten?', 'k1-stichprobe'],
    ]}>

    <Card id="k1-allbus" title="Woher die Datei kommt: ALLBUS und GESIS" badge={<Bezug href="#a1-p">zu Schritt 1</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die Daten dieses Semesters stammen aus einer echten Befragung: der <b>Allgemeinen Bevölkerungsumfrage der Sozialwissenschaften</b>, kurz <b>ALLBUS</b>.</p>
      <div className="box-gruen s1-steckbrief">
        <p><b>Steckbrief</b></p>
        <ul>
          <li>Seit 1980 befragt, meist alle zwei Jahre.</li>
          <li>Betreut von GESIS, dem Leibniz-Institut für Sozialwissenschaften. Für Wissenschaft und Lehre kostenlos.</li>
          <li>Zufallsstichprobe aus den Einwohnermelderegistern: Erwachsene in Privathaushalten in Deutschland.</li>
          <li>{`Der Osten ist absichtlich stärker vertreten: ${EAST.percent} % der Befragten leben dort, deutlich mehr als im Anteil an der Bevölkerung.`}</li>
          <li>Jede Frage und jeder Code ist dokumentiert: im Codebuch, im Fragebogen und im Methodenbericht.</li>
          <li>Wir nutzen den ALLBUScompact 2023: Studiennummer ZA8831, Version 1.3.0, als SPSS-Datei <code>ZA8831_v1-3-0.sav</code>.</li>
        </ul>
      </div>
      <Frage>Und warum sollst du vorher festlegen, wie viele Menschen befragt wurden?</Frage>
      <p>Wer vorher eine Erwartung notiert, merkt hinterher, wo das eigene Bild danebenlag. Wie groß der ALLBUS wirklich ist, zählt R für dich in Schritt 4. Holst du am Ende deine Ergebnisse ins Journal, steht deine Festlegung daneben.</p>
      <InShort>Der <b>ALLBUS</b> ist eine wiederholte Bevölkerungsumfrage. Ein Datensatz, den andere erhoben haben und den du auswertest, heißt <b>Sekundärdaten</b>.</InShort>
      <MoreDetail summary="Warum Zahlen hier ungewichtet sind">
        <p>Weil der Osten absichtlich stärker vertreten ist, sprechen einfache Zählungen nicht direkt für ganz Deutschland. Dafür gibt es eine <b>Gewichtung</b>; sie ist Thema in Sitzung 6. Bis dahin sind alle Zahlen im Lernpfad ungewichtet, also einfach gezählt. Für die Fragen dieser Sitzung (Wer wurde was gefragt? Wie viele haben geantwortet?) ist das genau richtig.</p>
      </MoreDetail>
      <Mixup>Befragte und Bevölkerung. Der ALLBUS befragt eine <Begriff id="stichprobe">Stichprobe</Begriff>, also nur einen Teil der Menschen in Deutschland. Was in der Datei steht, gilt zuerst für die Befragten. Für wie viele Menschen sie sprechen sollen, schätzt du in Schritt 6.</Mixup>
    </Card>

    <Card id="k1-matrix" title="Die Datenmatrix: Zeile, Spalte, Zelle" badge={<Bezug href="#a1-z">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Daten aus einer Befragung stehen in einer Tabelle, in der Fachsprache einer <b><Begriff id="datenmatrix">Datenmatrix</Begriff></b>. Im Schritt „Zum Anfassen“ liest du eine kleine, ausgedachte: acht Personen, fünf Fragen.</p>
      <Frage>Was ist eine Zeile, was eine Spalte, was eine Zelle?</Frage>
      <p>Jede Zeile gehört zu einer befragten Person, einem <b><Begriff id="fall">Fall</Begriff></b>. Jede Spalte gehört zu einer Frage, einer <b><Begriff id="variable">Variable</Begriff></b>. Wo sich eine Zeile und eine Spalte kreuzen, steht, was diese Person auf diese Frage geantwortet hat, ihr <b><Begriff id="wert">Wert</Begriff></b>.</p>
      <Frage>Warum stehen in den Zellen Zahlen statt Wörter?</Frage>
      <p>Gespeichert wird für jede Antwort eine Zahl, ein <b><Begriff id="code">Code</Begriff></b>. Was ein Code heißt, steht im <b><Begriff id="codebuch">Codebuch</Begriff></b>: zu jeder Spalte die Frage, ihre Codes und das Wort zu jedem Code, das <b><Begriff id="wertelabel">Wertelabel</Begriff></b>.</p>
      <Frage>Wie zeigen Lehrbücher das?</Frage>
      <p>Als Tabelle mit n Zeilen und k Spalten: n Fälle × k Variablen. Die Zelle in Zeile i und Spalte j heißt x<sub>ij</sub>. Eine Spalte ist dann eine Variable mit einem Wert für jeden Fall. In Sitzung 2 schaust du dir genauer an, wie eine Zeile entsteht.</p>
      <InShort>Eine <b>Zeile</b> ist ein Fall, eine <b>Spalte</b> eine Variable, eine <b>Zelle</b> ein Wert. Im Datensatz steht dort meist ein Code; was er heißt, sagt das Codebuch.</InShort>
      <Mixup>Code und Anzahl. Eine 2 in einer Zelle heißt nicht „zwei Personen“, sondern die Antwort mit dem Code 2. Wie viele Personen eine Antwort gegeben haben, zählst du in der Spalte aus.</Mixup>
    </Card>

    <Card id="k1-datei" title="Deine Datei bleibt bei dir" badge={<Bezug href="#a1-1">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die Datei bekommst du bei GESIS: kostenlos registrieren, nach ZA8831 suchen, die SPSS-Datei (.sav) herunterladen.</p>
      <Frage>Warum wählst du die Datei selbst, statt dass der Lernpfad sie mitbringt?</Frage>
      <p>Die Nutzung ist an dich gebunden: Gib die Datei nicht weiter und lade sie nirgends hoch. Deshalb liefert auch der Lernpfad keine Daten mit. In Schritt 3 wählst du deine eigene Datei. Hochgeladen wird dabei nichts: Die Datei verlässt deinen Rechner nicht.</p>
      <Frage>Und wo ist sie danach?</Frage>
      <p>In deinem Browser, auf deinem Rechner. Du wählst sie <b>einmal</b>; danach gilt sie für alle Sitzungen des Lernpfads, auch wenn du die Seite neu lädst oder den Browser schließt. Neu wählen musst du sie auf einem anderen Gerät oder in einem anderen Browser, oder wenn die Website-Daten gelöscht wurden, von dir oder vom Browser selbst (manche Browser räumen sie nach einiger Zeit ohne Besuch weg).</p>
      <Frage>Wozu braucht der Lernpfad die Datei?</Frage>
      <p>Damit R im Lernjournal und in der Konsole mit echten Daten rechnet: Aus der Datei wird das <Begriff id="objekt">Objekt</Begriff> <code>allbus</code>, ein Name, unter dem R die Daten ablegt. Ohne Datei kannst du alles lesen und deine Antworten prüfen; nur <span aria-hidden="true">▶</span> Ausführen braucht sie.</p>
      <InShort>Die ALLBUS-Datei ist an dich gebunden. Du wählst sie einmal; sie bleibt in deinem Browser auf deinem Rechner und wird nirgends hochgeladen.</InShort>
    </Card>

    <Card id="k1-groesse" title="Wie groß ist der ALLBUS? Das Environment" badge={<Bezug href="#a1-2">zu Schritt 4</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Der ALLBUS ist eine Datenmatrix wie die kleine Befragung aus Schritt 2, nur viel größer: für jede befragte Person eine Zeile, für jede Variable eine Spalte. Im Sommer hattest du 30 Blobs und eine Variable. <Ia /> Wie groß die Tabelle beim ALLBUS ist, musst du nicht zählen: R zeigt es dir im Environment.</p>
      <EnvironmentPicture caption={<>So steht <code>allbus</code> im Environment, im Lernpfad unter dem Lernjournal, in RStudio oben rechts. Die Zahlen siehst du bei dir.</>} />
      <Frage>Was ist das Environment?</Frage>
      <p>Aus deiner Datei macht R das <Begriff id="objekt">Objekt</Begriff> <code>allbus</code>, einen Namen, unter dem R die Daten ablegt. Das <Begriff id="environment">Environment</Begriff> listet alle Objekte auf, die R gerade kennt. Bei einer Tabelle steht dahinter, wie groß sie ist.</p>
      <Frage>Was sagt dir die Zeile von <code>allbus</code>?</Frage>
      <p><i>obs.</i> ist kurz für <i>observations</i>, Beobachtungen: Das sind die Zeilen, also die Fälle, hier die Befragten. <i>variables</i> sind die Spalten, also die Variablen. Erst kommen die Zeilen, dann die Spalten.</p>
      <Frage>Warum ist <code>allbus</code> schon da?</Frage>
      <p>Weil der Startblock im Lernjournal schon erledigt ist: Sobald deine Datei geladen ist, ist <code>allbus</code> dort deine Datei (<a href="#r1">Der Startblock</a>). In RStudio führst du den Startblock selbst aus; das ist Übung 1.</p>
      <InShort>Eine Zeile ist ein <b>Fall</b>, hier eine befragte Person. Eine Spalte ist eine <b>Variable</b>. Das <b>Environment</b> zeigt alle Objekte, die R kennt, und bei einer Tabelle beides: obs. (Zeilen) und variables (Spalten).</InShort>
      <Mixup>Zeilen und Spalten. Die Zahl vor obs. sind die Zeilen, also die Fälle; die Zahl vor variables die Spalten, also die Variablen. Zu jeder Frage gibt es eine Variable, dazu kommen Angaben über das Interview.</Mixup>
      <MoreDetail summary="Dasselbe mit Code: dim()">
        <Code k="a1_dim" />
        <p><code>dim()</code> steht für <i>dimensions</i>. Die <Begriff id="funktion">Funktion</Begriff> gibt dieselben zwei Zahlen als Text aus, erst die Zeilen, dann die Spalten. Davor steht <code>[1]</code>; das heißt nur: Hier beginnt die Ausgabe. Das hilft zum Beispiel mit Screenreader, weil das Environment dort mühsam zu lesen ist.</p>
      </MoreDetail>
    </Card>

    <Card id="k1-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a1-5">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 5 hältst du zwei Dinge fest. Beide stehen in derselben Zeile des Environments.</p>
      <ul className="v-liste">
        <li><b>Befragte:</b> die Zahl vor „obs.“ in der Zeile von <code>allbus</code>, die Zeilen (<a href="#k1-groesse">Das Environment</a>).</li>
        <li><b>Variablen:</b> die Zahl vor „variables“ in derselben Zeile, die Spalten.</li>
      </ul>
      <p>Holst du die Ergebnisse ins Journal, steht dort deine Festlegung aus Schritt 1 daneben. Lag sie daneben, ist das kein Fehler, sondern genau der Moment, für den man vorher festlegt.</p>
    </Card>

    <Card id="k1-stichprobe" title="Für wen stehen die Befragten?" badge={<Bezug href="#a1-g">zu Schritt 6</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Der ALLBUS befragt nicht alle Menschen in Deutschland, sondern eine Zufallsauswahl: Erwachsene, die in Privathaushalten leben, gezogen aus den Einwohnermelderegistern. Die Befragten sollen für alle sprechen, aus denen sie gezogen wurden.</p>
      <Frage>Wie heißen die beiden Gruppen?</Frage>
      <p>Die Befragten sind die <b><Begriff id="stichprobe">Stichprobe</Begriff></b>, kurz gesagt: der Teil, den man wirklich fragt. Alle, über die man etwas wissen will, heißen <b><Begriff id="grundgesamtheit">Grundgesamtheit</Begriff></b>. Wie groß sie beim ALLBUS ist, schätzt du in Schritt 6.</p>
      <Frage>Was heißt das für deine Zahlen?</Frage>
      <p>Was im Datensatz steht, gilt zuerst für die Befragten. Wie man von einer Stichprobe auf die Grundgesamtheit schließt und wie sicher das ist, baust du in Sitzung 5 auf. Bis dahin schreibst du: „Von den Befragten …“.</p>
      <p>Wie groß die Grundgesamtheit des ALLBUS ist und für wie viele Erwachsene eine befragte Person im Schnitt steht, erfährst du nach dem Prüfen in Schritt 6.</p>
      <InShort>Die <b>Stichprobe</b> sind die Befragten, die <b>Grundgesamtheit</b> alle, für die sie sprechen sollen. Zahlen aus dem Datensatz gelten zuerst für die Stichprobe.</InShort>
      <Mixup>Viele Befragte und alle. Auch tausende Befragte sind nicht „alle“. Und weil der Osten absichtlich stärker vertreten ist (<a href="#k1-allbus">Steckbrief</a>), gibt es in Sitzung 6 eine Gewichtung.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 2 ---------- */
export function Verstehen2() {
  return <Abschnitt id="g2" n={2} titel="Schon gefragt?" frage="Hat der ALLBUS 2023 schon gefragt, was dich interessiert?"
    ziel="für eine Idee geprüft, ob der ALLBUS sie schon fragt, und kannst erklären, warum ‚kein Treffer‘ noch nicht ‚gibt es nicht‘ heißt und ein Treffer nicht immer passt."
    weg={[
      ['Schritt 1', '#a2-p', 'Erst festlegen: Was heißt es, wenn find_var() nichts findet?', 'k2-label'],
      ['Schritt 2', '#a2-2', 'suchen mit find_var()', 'k2-suchen'],
      ['Schritt 2', '#a2-2', 'kein Treffer? anders suchen', 'k2-anders'],
      ['Schritt 3', '#a2-5', 'ein Treffer ist ein Kandidat: Passt die Variable?', 'k2-passt'],
      ['Schritt 3', '#a2-5', 'Ergebnis festhalten: lesen und entscheiden', 'k2-ergebnis'],
    ]}>

    <Card id="k2-label" title="Name und Variablenlabel" badge={<Bezug href="#a2-p">zu Schritt 1 und 2</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Der ALLBUS fragt, wie oft Menschen Bücher lesen. In der Datei heißt diese <Begriff id="variable">Variable</Begriff> <code>la01</code>. Daneben steht eine kurze Beschreibung: FREIZEIT: BUECHER LESEN.</p>
      <p className="absatz">Jede Variable hat zwei Kennzeichen:</p>
      <ul className="s1-liste">
        <li>den <b>Variablennamen</b>, kurz und ohne Leerzeichen, etwa <code>la01</code>. Mit ihm sprichst du die Variable in R an.</li>
        <li>das <b><Begriff id="variablenlabel">Variablenlabel</Begriff></b>, eine kurze Beschreibung der Frage, etwa FREIZEIT: BUECHER LESEN.</li>
      </ul>
      <Frage>Wie sind die Labels geschrieben, und warum ist das für die Suche wichtig?</Frage>
      <p>Die Variablenlabels im ALLBUS stehen in GROSSBUCHSTABEN, ohne Umlaute (ü wird UE) und oft abgekürzt. Gesucht wird in genau dieser Schreibweise. Sie entscheidet in Schritt 2, ob eine Suche etwas findet. Variablen, die zusammengehören, haben oft ähnliche Namen: <code>lm27</code> bis <code>lm34</code> fragen alle, mit welchen Geräten jemand das Internet nutzt.</p>
      <InShort>Der <b>Variablenname</b> ist der Rufname in R (<code>la01</code>). Das <b>Variablenlabel</b> beschreibt kurz, was gefragt wurde (FREIZEIT: BUECHER LESEN).</InShort>
      <MoreDetail summary="Wo steht die ganze Frage?">
        <p>Das Variablenlabel ist eine Kurzfassung. Den genauen Wortlaut der Frage findest du im Fragebogen und im Variablenbericht zum ALLBUS 2023 bei GESIS (Suche nach ZA8831). Für die Suche in R reicht das Variablenlabel.</p>
      </MoreDetail>
      <Mixup>Variablenlabel und Frage. FREIZEIT: BUECHER LESEN ist nicht der Fragetext. Ob gefragt wurde ‚Wie oft lesen Sie Bücher?‘ oder ‚Lesen Sie gern?‘, zeigt erst der Fragebogen; die Antwortmöglichkeiten zeigt das <Begriff id="codebuch">Codebuch</Begriff>.</Mixup>
    </Card>

    <Card id="k2-suchen" title="Suchen mit find_var()" badge={<Bezug href="#a2-2">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead"><code>find_var(allbus, "buecher")</code> sucht in allen Variablennamen und Variablenlabels nach dem Wortteil ‚buecher‘ und findet <code>la01</code>.</p>
      <FindVarPicture />
      <p className="absatz">Das erste <Begriff id="argument">Argument</Begriff> in den Klammern ist der Datensatz (<code>allbus</code>, ohne Anführungszeichen), das zweite das Suchwort (in Anführungszeichen). In der Ausgabe zeigt <code>col</code>, an welcher Stelle die Variable im Datensatz steht, daneben stehen Name und Variablenlabel. Die Vorlage in Schritt 2 sucht genauso, nur mit einem anderen Suchwort.</p>
      <h6 className="zwischen">Suchwort-Labor</h6>
      <p className="unter-zwischen">Wähl ein Suchwort und lies, was R antwortet. Die Ausgaben stammen aus dem ALLBUS 2023.</p>
      <SearchLab />
      <InShort><code>find_var()</code> sucht ein Wort oder einen Wortteil in Variablennamen und Variablenlabels. Groß- und Kleinschreibung ist egal.</InShort>
      <MoreDetail summary="Wie find_var() sucht">
        <ul>
          <li>Gefunden wird jedes Label, in dem das Suchwort irgendwo vorkommt, auch mitten in einem Wort.</li>
          <li>Mit dem Argument <code>search</code> kannst du die Suche einschränken: <code>search = "name"</code> sucht nur in den Namen, <code>search = "label"</code> nur in den Labels. Voreingestellt ist beides.</li>
          <li>Findet <code>find_var()</code> nichts, schreibt R: No variables found matching … Das ist ein Hinweis, kein Fehler.</li>
          <li>Mehr im R-Workshop, Abschnitt 4.4.1 <code>find_var()</code>.</li>
        </ul>
      </MoreDetail>
    </Card>

    <Card id="k2-anders" title="Kein Treffer? Anders suchen" badge={<Bezug href="#a2-2">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">In Schritt 2 steht das Suchwort gelb markiert. Du führst die Vorlage im Journal erst so aus, wie sie ist, und änderst das Wort, wenn R nichts findet.</p>
      <Code k="a2_idee2" />
      <Frage>Was probierst du, wenn R „No variables found matching …“ meldet?</Frage>
      <ul className="v-liste">
        <li><b>ae, oe, ue statt ä, ö, ü:</b> ‚bücher‘ findet nichts, ‚buecher‘ findet <code>la01</code>.</li>
        <li><b>einen kürzeren Wortanfang:</b> Labels sind oft abgekürzt. Ein kurzer Wortanfang wie ‚fernseh‘ findet FERNSEHER und FERNSEHEN.</li>
        <li><b>ein anderes Wort:</b> Der ALLBUS sagt nicht Handy, sondern Smartphone. Probier Wörter mit gleicher Bedeutung.</li>
      </ul>
      <Frage>Du willst wissen, ob der ALLBUS nach Sport fragt, und ‚sport‘ findet nichts. Was nun?</Frage>
      <p>Ein allgemeineres Wort, etwa ‚freizeit‘. Es findet <code>la01</code> (FREIZEIT: BUECHER LESEN) und <code>li03</code> (WICHTIGKEIT: FREIZEIT UND ERHOLUNG). Eine Sportfrage ist nicht dabei; sicher bist du erst nach mehreren Suchwörtern und einem Blick ins Codebuch. ‚SPORT‘ in Großbuchstaben findet genauso wenig, denn <code>find_var()</code> achtet nicht auf Groß- und Kleinschreibung. Aufgeben ist zu früh.</p>
      <InShort><b>Kein Treffer</b> heißt nicht ‚gibt es nicht‘: Probier ae, oe, ue statt ä, ö, ü, einen kürzeren Wortanfang oder ein anderes Wort.</InShort>
      <Mixup>Kein Treffer und keine Frage. ‚bücher‘ findet nichts, ‚buecher‘ findet la01. Bevor du sagst ‚Der ALLBUS fragt das nicht‘, probier mindestens zwei, drei Suchwörter.</Mixup>
    </Card>

    <Card id="k2-passt" title="Ein Treffer ist ein Kandidat: Passt die Variable?" badge={<Bezug href="#a2-5">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Findet R etwas, beginnt die eigentliche Arbeit: Misst einer der Treffer, was die Idee meint?</p>
      <Frage>Warum findet R manchmal etwas, das gar nicht passt?</Frage>
      <p>Weil <code>find_var()</code> das Suchwort auch mitten in einem anderen Wort findet. ‚tier‘ steckt in RESPEKTIEREN; mit Tieren hat diese Frage nichts zu tun. So ein Treffer heißt <b>Scheintreffer</b>. Darum liest du jedes Label Wort für Wort.</p>
      <Frage>Und wenn ein Treffer nah dran ist, aber nicht genau?</Frage>
      <p>Dann geht es um <b><Begriff id="validitaet">Validität</Begriff></b> (Gültigkeit), kurz gesagt: Misst die Variable, was du meinst? Ob man eine Variable trotzdem nimmt, ist eine Entscheidung, die du begründest. Eine Idee in eine genaue Frage mit Antwortvorgaben zu übersetzen, heißt <b><Begriff id="operationalisierung">Operationalisierung</Begriff></b>. Manchmal musst du das selbst tun: Die Frage müsste man neu stellen.</p>
      <InShort><b>Ein Treffer</b> heißt nicht ‚passt‘: Lies das Variablenlabel. Ob eine Variable misst, was du meinst, heißt <b>Validität</b> (Gültigkeit).</InShort>
      <Mixup>Suchwort im Label und Thema der Frage. Dass dein Suchwort im Label steht, heißt nur, dass die Buchstaben vorkommen. Worum es in der Frage geht, sagt erst das ganze Label.</Mixup>
    </Card>

    <Card id="k2-ergebnis" title="Ergebnis festhalten: lesen und entscheiden" badge={<Bezug href="#a2-5">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die Fragen in Schritt 3 wollen von dir zweierlei: etwas ablesen und etwas entscheiden.</p>
      <ul className="v-liste">
        <li><b>Wie viele Treffer?</b> Zähl die Zeilen der Ausgabe. R nummeriert sie am linken Rand.</li>
        <li><b>Misst sie, was die Idee meint?</b> Das ist die Frage nach der Validität (<a href="#k2-passt">Ein Treffer ist ein Kandidat</a>).</li>
        <li><b>Was folgt daraus?</b> Es gibt drei Ausgänge: Eine Variable passt, eine ist nah dran, oder man müsste neu fragen.</li>
      </ul>
      <p>Fürs Plenum bringst du zu Idee 2 deine Entscheidung und einen Satz Begründung mit.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Aufgabe 3 ---------- */
export function Verstehen3() {
  return <Abschnitt id="g3" n={3} titel="Was misst die Variable genau?" frage="Wem wurde eine Frage gestellt, und wie viele haben gültig geantwortet?"
    ziel="gültige Antworten von fehlenden Werten unterschieden, bei den fehlenden gesagt, ob die Person gefragt wurde, und für die Vertrauensfrage pt03 abgelesen, wem sie gestellt wurde und wie viele gültig geantwortet haben."
    weg={[
      ['Schritt 1', '#a3-z', 'zum Anfassen: gültig, fehlend, nicht gefragt, an der kleinen Befragung', 'k3-fehlend'],
      ['Schritt 2', '#a3-3', 'Codes und Wertelabels lesen, mit frequency() und codebook()', 'k3-codes'],
      ['Schritt 2', '#a3-3', 'fehlende Werte und TNZ bei der Vertrauensfrage', 'k3-fehlend'],
      ['Schritt 3', '#a3-4', 'Ergebnis festhalten: wo du was abliest', 'k3-ergebnis'],
    ]}>

    <Card id="k3-fehlend" title="Fehlende Werte: wer nicht geantwortet hat und wer gar nicht gefragt wurde" badge={<><Bezug href="#a3-z">zu Schritt 1</Bezug><Bezug href="#a3-3">zu Schritt 2</Bezug></>} tag={{ kind: 'picture', label: 'Formel lesen' }}>
      <p className="lead">Nicht jede Zelle enthält eine Antwort. Steht dort ein negativer Code, ist es ein <b><Begriff id="fehlende-werte">fehlender Wert</Begriff></b>: Von dieser Person gibt es keine Antwort, mit der du rechnen kannst. Mit welchen Zellen du rechnen kannst, das sind die <b><Begriff id="gueltige-werte">gültigen Antworten</Begriff></b>.</p>
      <Frage>Fehlt jeder Wert aus demselben Grund?</Frage>
      <p>Nein. Manche Menschen wurden gefragt, haben aber keine gültige Antwort gegeben: KEINE ANGABE, WEISS NICHT, DATENFEHLER. Anderen wurde die Frage <b>gar nicht gestellt</b>. Dafür steht <b><Begriff id="tnz">TNZ</Begriff></b>, kurz für ‚trifft nicht zu‘. Warum sie nicht gestellt wurde, sagt das Wort nach dem Doppelpunkt. Im Schritt „Zum Anfassen“ (Schritt 1) sortierst du das an der kleinen Befragung aus Aufgabe 1 selbst.</p>
      <div className="formel s1-formel" role="group" aria-label="Formel für die gültigen Antworten">
        <div className="s1-formel-reihe" aria-hidden="true">
          <span className="s1-f gueltig">gültige Antworten</span><span>=</span><span className="s1-f alle">alle Befragten</span><span>−</span><span className="s1-f fehlend">alle fehlenden Werte</span>
        </div>
        <span className="sr-only">Gültige Antworten gleich alle Befragten minus alle fehlenden Werte.</span>
        <NachBefragten>
          <p className="s1-formel-klein" aria-hidden="true">Bei der Klimafrage pi08: 3.507 gültige Antworten. Die 1.739 fehlenden Werte sind 1.647 nicht gefragt (TNZ) + 52 keine Angabe + 20 weiß nicht + 20 Datenfehler.</p>
          <span className="sr-only">Bei der Klimafrage pi08 sind es 3.507 gültige Antworten; die 1.739 fehlenden Werte sind 1.647 nicht gefragt, 52 keine Angabe, 20 weiß nicht und 20 Datenfehler.</span>
        </NachBefragten>
      </div>
      <NachBefragten>
        <Frage>Wie vielen Befragten wurde die Klimafrage dann überhaupt gestellt?</Frage>
        <p>Allen außer den 1.647 mit TNZ, also 3.599. Wer KEINE ANGABE oder WEISS NICHT hat, wurde gefragt, hat aber nicht gültig geantwortet.</p>
      </NachBefragten>
      <p>Ob die Vertrauensfrage <code>pt03</code> genauso aufgeteilt ist, liest du in Schritt 2 ab. Bei ihren Codes 2 bis 6 steht als Wertelabel nur ‚..‘: Diese Ausprägungen liegen zwischen GAR KEIN VERTRAUEN (1) und GROSSES VERTRAUEN (7) und haben kein eigenes Wort.</p>
      <InShort><b>Fehlende Werte</b> haben im ALLBUS negative Codes. <b>TNZ</b> (trifft nicht zu) heißt: Die Frage wurde dieser Person nicht gestellt. <b>Gültige Antworten</b> sind alle Befragten minus alle fehlenden Werte. Nur mit ihnen rechnest du.</InShort>
      <NachTnz ersatz="Die drei Arten von TNZ erscheinen hier, sobald in Schritt 3 die Frage nach TNZ: SPLIT richtig ist.">
      <MoreDetail summary="Drei Arten von TNZ">
        <ul>
          <li><b>TNZ: SPLIT</b> (−11): Die Frage stand nur in einer Fassung des Fragebogens; der ALLBUS hat mehrere. Bei pi08 betrifft das 1.647 Befragte.</li>
          <li><b>TNZ: FILTER</b> (−10): Die Frage wurde nur gestellt, wenn eine frühere Antwort passte. Mit welchen Geräten jemand das Internet nutzt (<code>lm27</code> bis <code>lm34</code>), fragt man nur Menschen, die das Internet nutzen. {`Bei `}<code>lm30</code>{` (Smartphone) haben ${TNZ.lm30Filter} Befragte TNZ: FILTER.`}</li>
          <li><b>TNZ: MODE</b> (−15): Die Frage gab es nicht auf jedem <b><Begriff id="erhebungsweg">Erhebungsweg</Begriff></b>. Der ALLBUS befragt im persönlichen Interview, online oder auf Papier. ‚Nutzen Sie privat das Internet?‘ (<code>xr19</code>){` wurde den ${TNZ.xr19Mode.toLocaleString('de-DE')} Befragten, die online geantwortet haben, nicht gestellt; die Antwort ergibt sich ja aus dem Erhebungsweg.`}</li>
          <li>Beim Einlesen hat <code>read_spss()</code> alle negativen Codes als fehlend markiert. Darum rechnet R später nur mit den gültigen Antworten. Mehr zu fehlenden Werten in Sitzung 2 und 3.</li>
        </ul>
      </MoreDetail>
      </NachTnz>
      <Mixup>Total und Total valid. Die letzte Zeile ‚Total‘ sind alle Befragten, nicht alle Antworten. Wie viele geantwortet haben, steht in ‚Total valid‘.</Mixup>
    </Card>

    <Card id="k3-codes" title="Codes und Wertelabels: frequency() lesen" badge={<Bezug href="#a3-3">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Die Klimafrage <code>pi08</code> (MEINUNG UEBER DEN KLIMAWANDEL) hat vier Antwortmöglichkeiten, also vier <b><Begriff id="auspraegung">Ausprägungen</Begriff></b>. Im Datensatz steht aber kein Wort, sondern eine Zahl, ein <b><Begriff id="code">Code</Begriff></b>: 1 für ‚keine Klimaänderung‘, 4 für ‚menschliche Ursachen‘. Das Wort zum Code heißt <b><Begriff id="wertelabel">Wertelabel</Begriff></b>. So sieht die Variable aus, wenn R sie auszählt:</p>
      <NachBefragten><FrequencyTable /></NachBefragten>
      <p className="absatz">Die Prozent-Spalten (Raw %, Valid %, Cum. %) und die Kennzahlen in der Kopfzeile (mean, sd, skewness) schauen wir uns in Sitzung 3 und 4 genauer an. Heute zählen Codes, Wertelabels und N.</p>
      <Frage>Und wie liest du die Vorlage in Schritt 2?</Frage>
      <Code k="a3_pt03_lp" />
      <p><code>frequency()</code> zählt aus, wie oft jeder Code in einer Spalte vorkommt. Erstes Argument: der Datensatz, zweites: die Variable, ohne Anführungszeichen. Value ist der Code, Label das Wertelabel, N die Anzahl. Oben stehen die Antworten, dann ‚Total valid‘, darunter die fehlenden Werte mit negativen Codes. Ausführlich kommt <code>frequency()</code> in Sitzung 3.</p>
      <Frage>Und die zweite Vorlage?</Frage>
      <Code k="a3_pt03_cb_lp" />
      <p>Sie schlägt dieselbe Variable im <Begriff id="codebuch">Codebuch</Begriff> nach. Im Lernjournal zeigt <code>codebook(allbus, pt03)</code> eine Tabelle mit einer Zeile für <code>pt03</code>: In der Spalte Label steht das Variablenlabel, in Values die Codes, in Value Labels ihre Wertelabels und in Freq., wie oft jeder Code vorkommt. Kursiv unter dem Trennstrich stehen die fehlenden Codes mit ihrem Grund und ihrer Anzahl. Wie viele insgesamt gültig geantwortet haben, steht dort nicht als eine Zahl; die zählt <code>frequency()</code> in ‚Total valid‘. In RStudio zeigt dieselbe Zeile die Tabelle im Viewer (unten rechts).</p>
      <InShort>Ein <b>Code</b> ist die Zahl im Datensatz, ein <b>Wertelabel</b> das Wort dazu. Das <b>Variablenlabel</b> beschreibt die ganze Variable. Alle Antwortmöglichkeiten zusammen heißen <b>Ausprägungen</b>.</InShort>
      <Mixup>Code und Menge. Code 4 heißt nicht ‚vier Personen‘ oder ‚viermal so stark‘. Die 4 ist nur die Nummer der Antwort MENSCHL. URSACHEN. Wie viele so geantwortet haben, steht in Spalte N.</Mixup>
    </Card>

    <Card id="k3-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#a3-4">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 3 liest du die Ausgabe von Schritt 2, die Vertrauensfrage <code>pt03</code>.</p>
      <ul className="v-liste">
        <li><b>Wem die Frage nicht gestellt wurde:</b> die Zeile mit TNZ unter ‚Total valid‘. KEINE ANGABE heißt dagegen: gefragt, aber nicht geantwortet (<a href="#k3-fehlend">Fehlende Werte</a>).</li>
        <li><b>Gültige Antworten:</b> die Zeile ‚Total valid‘, nicht ‚Total‘.</li>
        <li><b>Was TNZ: SPLIT heißt:</b> Das Wort nach dem Doppelpunkt sagt, warum die Frage nicht gestellt wurde. In Schritt 1 hast du TNZ: FILTER kennengelernt; vergleich die beiden.</li>
      </ul>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 1 ---------- */
export function VerstehenU1() {
  return <Abschnitt id="gu1" n={1} name="Übung 1" marke="Ü1" href="#u1" titel="Mit R rechnen, in RStudio arbeiten" frage="Wie viele Werte stecken im ALLBUS, und wo kommen die Daten in RStudio an?"
    ziel="mit R gerechnet und ein Ergebnis unter einem Namen abgelegt, den Startblock in RStudio ausgeführt und weißt, wo allbus dort ankommt."
    weg={[
      ['Schritt 1', '#a1-3', 'Wie viele Werte? Zellen zählen und unter einem Namen ablegen', 'k1-rechnen'],
      ['Schritt 2', '#a1-4', 'dieselben Daten in RStudio: die vier Fenster', 'k1-fenster'],
      ['Schritt 2', '#a1-4', 'RStudio über ein Projekt öffnen', 'k1-projekt'],
      ['Schritt 2', '#a1-4', 'Pakete laden, Startblock ausführen', 'k1-pakete'],
      ['Schritt 3', '#u1-f', 'Ergebnis festhalten: wo du was abliest', 'ku1-ergebnis'],
    ]}>

    <Card id="k1-rechnen" title="Wie viele Werte? Ein Ergebnis unter einem Namen ablegen" badge={<Bezug href="#a1-3">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Jede Befragte hat für jede Variable eine Zelle. Darin steht ihr <b><Begriff id="wert">Wert</Begriff></b>, meist ihre Antwort auf diese Frage. Wie viele Zellen sind das? R ist auch ein Taschenrechner.</p>
      <Code k="a1_zellen" />
      <Frage>Was passiert in den drei Teilen der Vorlage?</Frage>
      <ul className="v-liste">
        <li><code>zellen &lt;- … * …</code> rechnet Befragte mal Variablen und legt das Ergebnis unter dem Namen <code>zellen</code> ab. Das Sternchen heißt „mal“.</li>
        <li>Die Zeile <code>zellen</code> allein zeigt, was unter diesem Namen liegt.</li>
        <li>Die letzte Zeile rechnet Sekunden in Tage um: durch 60 (Minuten), durch 60 (Stunden), durch 24 (Tage). So siehst du, wie lange du bei einer Zelle pro Sekunde bräuchtest.</li>
      </ul>
      <Frage>Was gehört an die gelben Stellen?</Frage>
      <p>Die beiden Zahlen aus dem Environment in Aufgabe 1, Schritt 4, so wie sie dort stehen: ohne Tausenderpunkt. Für R ist der Punkt ein Komma. Umgekehrt schreibt R auch Kommazahlen mit Punkt: <code>2.5</code> heißt zweieinhalb.</p>
      <Frage>Und warum meldet R „object 'Befragte' not found“, wenn du nichts änderst?</Frage>
      <p>Ohne Anführungszeichen liest R <code>Befragte</code> als Namen eines Objekts, und ein Objekt mit diesem Namen gibt es nicht (<a href="#r1">Text oder Name?</a>). Erst wenn dort Zahlen stehen, kann R rechnen.</p>
      <InShort>Mit <code>&lt;-</code> legst du ein Ergebnis unter einem Namen ab, als <b>Objekt</b>. Danach steht es im Environment, und du kannst damit weiterrechnen.</InShort>
      <Mixup>Ablegen und anzeigen. <code>zellen &lt;- …</code> zeigt nichts an; R merkt sich das Ergebnis nur. Erst die Zeile <code>zellen</code> zeigt es.</Mixup>
    </Card>

    <Card id="k1-fenster" title="Vier Fenster: R und RStudio" badge={<Bezug href="#a1-4">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Im Sommer hast du 30 Blobs mit Strichliste und Taschenrechner ausgezählt: eine Variable, 30 Werte. <Ia /> Beim ALLBUS geht das von Hand nicht mehr, dafür nimmst du <b>R</b>. R ist die Sprache, die rechnet. <b>RStudio</b> ist das Programm, in dem du mit R arbeitest. Es hat vier Fenster. Wähl ein Fenster und lies, wofür es da ist.</p>
      <RStudioPanes />
      <Frage>Wo schreibst du Code, den du nächste Woche wieder brauchst?</Frage>
      <p>Im <Begriff id="skript">Skript</Begriff>. Das Skript speicherst du als .R-Datei. Die <Begriff id="konsole">Konsole</Begriff> führt aus, vergisst aber alles, sobald du RStudio schließt; das Environment zeigt nur, was R gerade kennt. Aufheben kannst du Code nur im Skript.</p>
      <InShort><b>R</b> ist die Sprache, die rechnet. <b>RStudio</b> ist das Programm drumherum, eine sogenannte Entwicklungsumgebung. Im <b>Skript</b> schreibst du, in der <b>Konsole</b> antwortet R, im <b>Environment</b> siehst du deine Objekte.</InShort>
      <MoreDetail summary="Anordnung und Screenreader">
        <ul>
          <li>Die Fenster können bei dir anders angeordnet sein. Die Namen in den Kopfzeilen bleiben gleich.</li>
          <li>Mit Screenreader: Unter Tools → Global Options → Accessibility schaltest du die Unterstützung für Screenreader ein. Das Environment ist mit Screenreader mühsam; die Zahl der Befragten und Variablen bekommst du auch mit <code>dim(allbus)</code> als Text (<a href="#k1-groesse">Wie groß ist der ALLBUS?</a>).</li>
          <li>So installierst du: erst R von cran.r-project.org, dann RStudio Desktop von posit.co. Hakt es, hilft der Setup-Guide in ILIAS.</li>
        </ul>
      </MoreDetail>
      <Mixup>R und RStudio sind zwei Programme. RStudio braucht R, nicht umgekehrt. Deshalb installierst du zuerst R, dann RStudio. Arbeiten tust du immer in RStudio.</Mixup>
    </Card>

    <Card id="k1-projekt" title="Ein Projekt für das ganze Semester" badge={<Bezug href="#a1-4">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Der Startblock sagt <code>read_spss("ZA8831_v1-3-0.sav")</code>. Aber wo soll R nach dieser Datei suchen? R schaut in genau einem Ordner nach, dem <b>Arbeitsordner</b>. Ein <b>RStudio-Projekt</b> macht einen Ordner zu deinem Arbeitsordner, jedes Mal, wenn du das Projekt öffnest.</p>
      <ProjectPicture />
      <p className="absatz"><b>So legst du das Projekt an:</b></p>
      <ol className="s1-liste">
        <li>In RStudio: File → New Project … → New Directory → New Project.</li>
        <li>Gib einen Namen (zum Beispiel „methoden-ib“) und einen Ort an, den du wiederfindest. Create Project.</li>
        <li>Verschieb die heruntergeladene Datei <code>ZA8831_v1-3-0.sav</code> in diesen Ordner. Unten rechts unter Files siehst du sie dann.</li>
        <li>Leg ein Skript an (File → New File → R Script) und speichere es im selben Ordner, etwa als <code>sitzung1.R</code>.</li>
        <li>Ab jetzt öffnest du RStudio über dein Projekt: Doppelklick auf „methoden-ib.Rproj“ oder in RStudio über File → Open Project.</li>
      </ol>
      <Frage>Dein Skript liegt im Projektordner, die ALLBUS-Datei aber noch in Downloads. Was passiert beim Einlesen?</Frage>
      <p>R meldet, dass die Datei nicht existiert (‚does not exist‘). R sucht nicht auf dem ganzen Rechner, sondern nur im Arbeitsordner, beim Projekt also im Projektordner. Die Funktion kennt R, sobald mariposa geladen ist; nur die Datei fehlt dort. Verschieb sie in den Projektordner.</p>
      <InShort>Der <b>Arbeitsordner</b> ist der Ordner, in dem R nach Dateien sucht. Ein <b>Projekt</b> setzt ihn automatisch auf deinen Projektordner. Liegen Skript und Datei dort, genügt der Dateiname.</InShort>
      <MoreDetail summary="Der Ausweg file.choose()">
        <ul>
          <li>Findet R die Datei nicht, nimm <code>allbus &lt;- read_spss(file.choose())</code>. Dann öffnet sich ein Fenster, in dem du die Datei auswählst. Unter macOS erscheint dieses Fenster manchmal hinter RStudio; schau dann in der Taskleiste nach.</li>
          <li>Wo R gerade sucht, zeigt <code>getwd()</code> (get working directory) in der Konsole.</li>
          <li>Der Dateiname muss genau stimmen: Bindestriche, Unterstrich, die Endung .sav. Am sichersten kopierst du ihn aus der Vorlage.</li>
        </ul>
      </MoreDetail>
      <Mixup>Projekt und Skript. Das Projekt ist der Ordner mit der Datei <code>.Rproj</code>; das Skript ist eine einzelne <code>.R</code>-Datei darin. Wer nur das Skript öffnet (Doppelklick auf <code>sitzung1.R</code>), hat oft den falschen Arbeitsordner.</Mixup>
    </Card>

    <Card id="k1-pakete" title="Pakete: einmal installieren, jedes Mal laden" badge={<Bezug href="#a1-4">zu Schritt 2</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead"><code>read_spss()</code> und <code>find_var()</code> gehören nicht zu R selbst. Sie stecken im <b><Begriff id="paket">Paket</Begriff></b> mariposa, das für diesen Kurs geschrieben ist. Ein Paket ist wie eine Werkzeugkiste: Du besorgst sie einmal und holst sie dann jedes Mal hervor, wenn du sie brauchst.</p>
      <div className="lesehilfe s1-pakete" role="img" aria-label={ALT.pakete}>
        <span><b style={{ background: 'var(--gruenh)' }}>install.packages("mariposa")</b><small>einmal: besorgen (aus dem Internet installieren)</small></span>
        <span><b style={{ background: 'var(--gruenh)' }}>library(mariposa)</b><small>jedes Mal: hervorholen (für diese Sitzung laden)</small></span>
      </div>
      <p className="hilfe-zeile">Bei <code>install.packages()</code> stehen Anführungszeichen, weil der Name hier ein Text ist.</p>
      <Frage>Du öffnest RStudio am nächsten Tag. Was führst du aus, bevor du arbeitest?</Frage>
      <p>Nur den Startblock: <code>library()</code> und <code>read_spss()</code>. <code>install.packages()</code> brauchst du nur einmal pro Rechner; installiert bleibt installiert. Nach dem Schließen vergisst R aber, welche Pakete geladen waren und was <code>allbus</code> ist. Darum steht der Startblock am Anfang jedes Skripts (<a href="#r1">Der Startblock</a>).</p>
      <InShort>Ein <b>Paket</b> bringt Funktionen mit. <code>install.packages()</code> installiert es einmal pro Rechner, <code>library()</code> lädt es in jeder Sitzung. Wir laden immer zuerst <code>tidyverse</code>, dann <code>mariposa</code>.</InShort>
      <MoreDetail summary="das tidyverse und fehlende Pakete">
        <p>Das tidyverse ist eine Sammlung vieler Pakete; daraus brauchst du ab Sitzung 2 etwa die Pipe <code>%&gt;%</code> und <code>filter()</code>. Fehlt ein Paket, meldet R ‚es gibt kein Paket namens …‘ (englisch: there is no package called …). Dann einmal <code>install.packages("…")</code> mit diesem Namen ausführen. Im Lernjournal sind die Pakete schon geladen.</p>
      </MoreDetail>
      <Mixup>Bei <code>install.packages("mariposa")</code> stehen Anführungszeichen, bei <code>library(mariposa)</code> braucht es keine. Beides funktioniert nur so, wie es in der Vorlage steht.</Mixup>
    </Card>

    <Card id="ku1-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#u1-f">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 3 hältst du zwei Dinge fest, aus zwei verschiedenen Orten.</p>
      <ul className="v-liste">
        <li><b>Wie lange bei einer Zelle pro Sekunde:</b> die letzte Zeile der Ausgabe von Schritt 1. Denk daran, dass R Kommazahlen mit Punkt schreibt (<a href="#k1-rechnen">R rechnet</a>).</li>
        <li><b>Wo RStudio zeigt, dass <code>allbus</code> angekommen ist:</b> Welches der vier Fenster deine Objekte auflistet, steht in <a href="#k1-fenster">Vier Fenster</a>.</li>
      </ul>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 2 ---------- */
export function VerstehenU2() {
  return <Abschnitt id="gu2" n={2} name="Übung 2" marke="Ü2" href="#u2" titel="Zwei weitere Ideen" frage="Fragt der ALLBUS nach dem Vertrauen in die Politik und nach Einsamkeit?"
    ziel="für Idee 3 und 4 gesucht, die Treffer gelesen und entschieden, ob eine Variable passt oder man neu fragen müsste."
    weg={[
      ['Schritt 1', '#a2-3', 'Idee 3: Treffer lesen, passendes Wort finden', 'ku2-ideen'],
      ['Schritt 2', '#a2-4', 'Idee 4: Scheintreffer erkennen', 'ku2-ideen'],
      ['Schritt 3', '#u2-f', 'Ergebnis festhalten und entscheiden', 'ku2-ergebnis'],
    ]}>

    <Card id="ku2-ideen" title="Treffer lesen: Was heißt „die Politik“, was ist ein Scheintreffer?" badge={<Bezug href="#a2-3">zu Schritt 1 und 2</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Bei Idee 3 und 4 findet R etwas. Jetzt beginnt die eigentliche Arbeit: Misst einer der Treffer, was die Idee meint?</p>
      <Code k="a2_idee3" />
      <Code k="a2_idee4" />
      <Frage>Was heißt eigentlich „die Politik“?</Frage>
      <p>‚Die Politik‘ kann Verschiedenes meinen: den Bundestag, die Bundesregierung, die Parteien. Du musst entscheiden, was die Idee meint. Findet die Suche nichts Passendes, frag dich: Welches Wort aus der Idee würde im Label stehen? Das änderst du im Journal an der gelben Stelle.</p>
      <Frage>Und wenn ein Treffer gar nicht zum Thema passt?</Frage>
      <p>Dann ist es oft ein <b>Scheintreffer</b>: Das Suchwort steckt mitten in einem anderen Wort (<a href="#k2-passt">Ein Treffer ist ein Kandidat</a>). Darum liest du jedes Label Wort für Wort und probierst in Schritt 2 weitere Wörter, etwa ‚allein‘ oder ‚freund‘.</p>
      <InShort>Ein Treffer ist erst ein Kandidat. Ob er misst, was die Idee meint, entscheidest du mit dem ganzen Label; manchmal müsste man die Frage neu stellen (<Begriff id="operationalisierung">Operationalisierung</Begriff>).</InShort>
      <Mixup>Suchwort im Label und Thema der Frage. Dass dein Suchwort im Label steht, heißt nur, dass die Buchstaben vorkommen.</Mixup>
    </Card>

    <Card id="ku2-ergebnis" title="Ergebnis festhalten: entscheiden und begründen" badge={<Bezug href="#u2-f">zu Schritt 3</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Beide Fragen in Schritt 3 verlangen eine Entscheidung mit dem Blick auf die Idee.</p>
      <ul className="v-liste">
        <li><b>Idee 3:</b> Lies die Labels der Treffer zu ‚vertrauen‘. Worauf bezieht sich jedes Vertrauen?</li>
        <li><b>Idee 4:</b> Lies jedes Label Wort für Wort. Steht dort Einsamkeit, oder stehen dort nur dieselben Buchstaben?</li>
      </ul>
      <p>Für die nächste Sitzung bringst du zu beiden Ideen deine Entscheidung und einen Satz Begründung mit.</p>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 3 ---------- */
export function VerstehenU3() {
  return <Abschnitt id="gu3" n={3} name="Übung 3" marke="Ü3" href="#u3" titel="Die Horoskop-Frage lesen und beschreiben" frage="Was bedeuten die Codes der Horoskop-Frage, und wie beschreibst du eine Variable in einem Satz?"
    ziel="vorher festgelegt, wem die Horoskop-Frage gestellt wurde, die Frage gefunden und an ihrem Variablenlabel geprüft, ihre Codes und fehlenden Werte gelesen und sie in einem Satz beschrieben, wie in einem Bericht."
    weg={[
      ['Schritt 1', '#u3-p', 'Erst festlegen: Wem wurde die Horoskop-Frage gestellt?', 'ku3-horoskop'],
      ['Schritt 2', '#a2-1', 'Idee 1: suchen mit find_var() und das Variablenlabel prüfen', 'ku3-horoskop'],
      ['Schritt 3', '#a3-1', 'im Codebuch nachschlagen (in RStudio)', 'k3-codebuch'],
      ['Schritt 4', '#a3-2', 'Codes und fehlende Werte auszählen', 'ku3-horoskop'],
      ['Schritt 5', '#u3-f', 'Ergebnis festhalten: wo du was abliest', 'ku3-ergebnis'],
      ['Schritt 6', '#a3-5', 'die Variable in einem Satz beschreiben', 'k3-bericht'],
    ]}>

    <Card id="ku3-horoskop" title="Erst finden, dann auszählen" badge={<><Bezug href="#u3-p">zu Schritt 1</Bezug><Bezug href="#a2-1">zu Schritt 2</Bezug><Bezug href="#a3-2">zu Schritt 4</Bezug></>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Die Übung geht den Weg aus Aufgabe 2 und 3 noch einmal, mit einer neuen Idee: erst festlegen, wem die Frage wohl gestellt wurde, dann die Variable suchen und an ihrem Variablenlabel prüfen, dann ihre Codes auszählen.</p>
      <Frage>Warum legst du vorher fest, wem die Frage gestellt wurde?</Frage>
      <p>Bei der Vertrauensfrage in Aufgabe 3 hast du gesehen, dass nicht jede Frage allen gestellt wird. Wer vorher eine Erwartung notiert, merkt beim Auszählen, ob das eigene Bild gestimmt hat. Woran du es abliest, kennst du: an den Zeilen unter ‚Total valid‘.</p>
      <Code k="a2_idee1" />
      <Frage>Ein Treffer: Passt er?</Frage>
      <p>Ein Treffer ist erst ein Kandidat, wie bei Idee 2 in Aufgabe 2 (<a href="#k2-passt">Ein Treffer ist ein Kandidat</a>). Lies das <Begriff id="variablenlabel">Variablenlabel</Begriff> Wort für Wort: Fragt es nach dem, was die Idee wissen will, oder nur nach etwas Ähnlichem?</p>
      <Code k="a3_rh08b" />
      <Frage>Was ist anders als bei der Vertrauensfrage?</Frage>
      <p>Die Ausgabe ist gleich aufgebaut: oben die Antworten, dann ‚Total valid‘, darunter die fehlenden Werte. Welche fehlenden Werte es gibt, unterscheidet sich von Frage zu Frage. Lies jede Zeile unter ‚Total valid‘ und frag dich, ob die Person gefragt wurde.</p>
      <InShort>Erst <code>find_var()</code>, dann <code>frequency()</code>: So kommst du von einer Idee zu den Codes einer Variable.</InShort>
    </Card>

    <Card id="k3-codebuch" title="Das Codebuch" badge={<Bezug href="#a3-1">zu Schritt 3</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">Das <b><Begriff id="codebuch">Codebuch</Begriff></b> listet für jede Variable Name, Variablenlabel, Codes mit Wertelabels und wie oft jeder Code vorkommt.</p>
      <Code k="a3_codebuch" />
      <Frage>Wie liest du die Vorlage?</Frage>
      <p>In RStudio öffnet <code>codebook(allbus)</code> das ganze Codebuch im Viewer (unten rechts). Mit dem Symbol ‚Show in new window‘ öffnest du es im Browser und suchst mit Strg + F (Mac: Cmd + F) nach einem Variablennamen. Mit einem Variablennamen schlägt <code>codebook(allbus, rh08b)</code> nur diese eine Variable nach.</p>
      <Frage>Warum ist das ein Schritt in RStudio und nicht im Lernjournal?</Frage>
      <p>Das ganze Codebuch mit allen Variablen durchsuchst du im Viewer von RStudio. Eine einzelne Variable schlägst du auch im Journal nach, wie in Aufgabe 3 mit <code>codebook(allbus, pt03)</code>: Das Journal zeigt dieselbe Tabelle wie der Viewer, nur für diese Variable. Mehrere auf einmal kommen in Sitzung 2. Die gültigen Antworten als eigene Zeile zeigt <code>frequency()</code> (Schritt 4).</p>
      <InShort>Das <b>Codebuch</b> beschreibt jede Variable: Name, Variablenlabel, Codes und Wertelabels. <code>codebook()</code> schlägt darin nach und zeigt eine Tabelle, im Journal und in RStudio im Viewer.</InShort>
      <MoreDetail summary="Mehr zu codebook()">
        <p>Mehr im R-Workshop, Abschnitt 4.4.2 <code>codebook()</code>.</p>
      </MoreDetail>
    </Card>

    <Card id="ku3-ergebnis" title="Ergebnis festhalten: wo du was abliest" badge={<Bezug href="#u3-f">zu Schritt 5</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">In Schritt 5 liest du die Ausgaben von Schritt 2 und Schritt 4.</p>
      <ul className="v-liste">
        <li><b>Was die Variable fragt:</b> das Variablenlabel in der Ausgabe von Schritt 2, Wort für Wort gelesen.</li>
        <li><b>Was ein Code bedeutet:</b> In der Zeile mit diesem Value steht rechts das Wertelabel (<a href="#k3-codes">Codes und Wertelabels</a>).</li>
        <li><b>Wie viele Horoskope nicht kennen:</b> Such die Antwort unter ‚Total valid‘ und lies Spalte N.</li>
        <li><b>Gültige Antworten:</b> die Zeile ‚Total valid‘, nicht ‚Total‘.</li>
      </ul>
    </Card>

    <Card id="k3-bericht" title="Eine Variable beschreiben: ein Satz für den Bericht" badge={<Bezug href="#a3-5">zu Schritt 6</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Wer eine Zahl aus dem ALLBUS berichtet, sagt zuerst, woher sie kommt. Ein Satz reicht, wenn er drei Dinge nennt: was gefragt wurde, wem die Frage gestellt wurde und wie viele gültig geantwortet haben.</p>
      <Frage>Wie sieht so ein Satz aus?</Frage>
      <NachBefragten><NachTnz ersatz="Das Beispiel erscheint hier, sobald in Aufgabe 3 die Frage nach TNZ: SPLIT richtig ist.">
        <p>Am Beispiel der Klimafrage <code>pi08</code>: „Gefragt wurde nach der Meinung über den Klimawandel: ob es keine Klimaänderung gibt oder ob sie natürliche, menschliche oder beide Ursachen hat. Die Frage stand nur in einem Teil der Fassungen des Fragebogens und wurde 3.599 Befragten gestellt, gut zwei Dritteln; gültig geantwortet haben 3.507.“</p>
      </NachTnz></NachBefragten>
      <Frage>Warum nicht einfach den Variablennamen nennen?</Frage>
      <p>Weil <code>pi08</code> nur dir etwas sagt. Wer deinen Bericht liest, will wissen, welche Frage dahintersteht. Das Variablenlabel ist eine Kurzfassung; den genauen Wortlaut zeigt der Fragebogen (<a href="#k2-label">Name und Variablenlabel</a>). Ob die Frage misst, was du meinst, ist eine Frage der <b><Begriff id="validitaet">Validität</Begriff></b>. Dafür muss man sie erst einmal kennen.</p>
      <Frage>Und warum gehören die Zahlen dazu?</Frage>
      <p>Weil sie sagen, auf wen sich jedes spätere Ergebnis bezieht. Rechnen kannst du nur mit den <Begriff id="gueltige-werte">gültigen Antworten</Begriff>. Wurde die Frage nur einem Teil gestellt, gilt jedes Ergebnis zuerst für diesen Teil der Befragten.</p>
      <InShort>Bevor du mit einer Variable rechnest, beschreibst du sie: <b>was gefragt wurde</b>, <b>wem</b> die Frage gestellt wurde und <b>wie viele gültig geantwortet</b> haben.</InShort>
      <Mixup>Variablenname und Frage. <code>pi08</code> ist der Name, unter dem R die Variable kennt. Im Bericht steht, was gefragt wurde.</Mixup>
    </Card>
  </Abschnitt>;
}

/* ---------- Übung 4 ---------- */
const ursache = (k: string) => CAUSES.find(([b]) => b === k)?.[1] ?? '';

export function Verstehen4() {
  return <Abschnitt id="g4" n={4} name="Übung 4" marke="Ü4" href="#a4" titel="Reparieren" frage="Was will R dir mit einer Fehlermeldung sagen?"
    ziel="vier kaputte Zeilen im Lernjournal mit Hilfe der Fehlermeldungen repariert und aus den reparierten Ausgaben je eine Zahl abgelesen."
    weg={[
      ['Schritt 1', '#a4-p', 'Erst festlegen: Was machst du zuerst?', 'k4-lesen'],
      ['Schritt 2 bis 5', '#a4-1', 'im Journal ausführen und reparieren', 'k4-reparieren'],
      ['Schritt 2 bis 5', '#a4-1', 'die häufigsten Meldungen und ihre Ursachen', 'k4-meldungen'],
      ['Schritt 6', '#a4-5', 'Ergebnis festhalten: ablesen nach der Reparatur', 'k4-ergebnis'],
    ]}>

    <Card id="k4-lesen" title="So liest du eine Fehlermeldung" badge={<Bezug href="#a4-p">zu Schritt 1</Bezug>} tag={{ kind: 'picture', label: 'Im Bild' }}>
      <p className="lead">Jemand will nach ‚klima‘ suchen und schreibt <code>find_var(allbus, klima)</code>. R antwortet in Rot. Das wirkt erschreckend, ist aber eine Auskunft: Die Meldung sagt, wo und was schiefging, und oft auch, wie du es behebst.</p>
      <ErrorConsole />
      <InShort>Eine <b>Fehlermeldung</b> (Error, Fehler) heißt: R hat aufgehört, es gibt kein Ergebnis. Lies sie von vorn: Wo (welche <Begriff id="funktion">Funktion</Begriff>)? Was? Der Name in Anführungszeichen oder Backticks zeigt meist die Stelle, die du ändern musst.</InShort>
      <MoreDetail summary="Fehler, Warnung, Hinweis">
        <ul>
          <li><b>Fehler</b> (Error, Fehler): kein Ergebnis. Du musst etwas ändern.</li>
          <li><b>Warnung</b> (Warning, Warnmeldung): Es gibt ein Ergebnis, aber R macht dich auf etwas aufmerksam. Lies sie trotzdem.</li>
          <li><b>Hinweis</b> (Message): Information, etwa ‚No variables found matching …‘ oder die Zeilen beim Laden der Pakete. Kein Fehler.</li>
          <li>Manchmal steht hinter ‚Fehler in‘ eine Hilfsfunktion mit seltsamem Namen wie <code>.process_variables(data, ...)</code>. Dann zählt der Text danach.</li>
          <li>RStudio schreibt die Meldungen meist auf Deutsch, das Lernjournal auf Englisch. ‚Objekt nicht gefunden‘ heißt dort ‚object not found‘.</li>
        </ul>
      </MoreDetail>
      <Mixup>Rot und Fehler. Auch die Meldungen beim Laden der Pakete sind farbig, etwa ‚Attaching core tidyverse packages‘ oder ‚Das folgende Objekt ist maskiert‘. Fehler beginnen mit ‚Fehler‘ oder ‚Error‘.</Mixup>
    </Card>

    <Card id="k4-reparieren" title="Reparieren im Lernjournal" badge={<Bezug href="#a4-1">zu Schritt 2 bis 5</Bezug>} tag={{ kind: 'picture', label: 'Code lesen' }}>
      <p className="lead">In jeder der vier Vorlagen steckt genau ein Fehler. Gelbe Stellen gibt es hier nicht: Wo der Fehler steckt, sagt dir die Meldung.</p>
      <Code k="a4_1" />
      <Code k="a4_2" />
      <Code k="a4_3" />
      <Code k="a4_4" />
      <Frage>Wie gehst du bei jeder Vorlage vor?</Frage>
      <ol className="v-liste">
        <li>Mit <b>→ Journal</b> holst du die kaputte Vorlage in dein Lernjournal und führst sie dort aus.</li>
        <li>Unter dem Block steht die Meldung. Lies sie: Wo, was, welcher Name?</li>
        <li>Du reparierst die Zeile im Journal und führst den Block noch einmal aus. Läuft er ohne Fehler, ist der Schritt erledigt.</li>
      </ol>
      <Frage>Woher weißt du, was die Zeile eigentlich tun soll?</Frage>
      <p>Aus der Kommentarzeile darüber, und aus Aufgabe 2 und 3: <code>find_var()</code> sucht mit einem Suchwort in Anführungszeichen (Aufgabe 2), <code>frequency()</code> zählt eine Variable aus, deren Name klein und ohne Anführungszeichen steht (Aufgabe 3). Vergleiche jede kaputte Zeile mit diesen Vorlagen.</p>
      <InShort>Erst lesen, dann ändern: Die Meldung zeigt, wo der Fehler steckt. Repariert wird dein Block im Journal; die Vorlage in der Aufgabe bleibt, wie sie war.</InShort>
    </Card>

    <Card id="k4-meldungen" title="Die häufigsten Meldungen" badge={<Bezug href="#a4-1">zu Schritt 2 bis 5</Bezug>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
      <p className="lead">Die meisten Fehler am Anfang sind Tippfehler. Hier stehen sieben Meldungen mit ihrer Ursache und dem, was hilft.</p>
      <ul className="v-liste">{ERROR_CASES.map((c, i) => <li key={i}>
        <code>{c.code}</code> → {c.only ? 'nur im Lernjournal: ' : ''}<code>{c.message}</code>{c.en ? <>{' (im Lernjournal: '}<code>{c.en}</code>{')'}</> : null}{c.note ? <>{'. '}{withCode(c.note)}</> : null}
        <br /><b>Ursache:</b> {ursache(c.target)}. <b>Das hilft:</b> {withCode(c.right)}
      </li>)}</ul>
      <p className="hilfe-zeile">RStudio schreibt die Meldungen deutsch, das Lernjournal englisch (in Klammern). ‚unexpected end of input‘ gibt es nur im Lernjournal; RStudio wartet mit <code>+</code>, beim Ausführen der ganzen Datei mit Source meldet es ‚unerwartetes Ende der Eingabe‘.</p>
      <InShort>Die meisten Fehlermeldungen am Anfang haben eine von sechs Ursachen: vertippter Funktionsname, falsch geschriebener Name, fehlende Anführungszeichen, fehlende Klammer, Datei am falschen Ort, Paket nicht installiert.</InShort>
      <MoreDetail summary="Wenn die Konsole + zeigt">
        <p>Steht in der <Begriff id="konsole">Konsole</Begriff> von RStudio am Anfang ein <code>+</code> statt <code>&gt;</code>, wartet R auf den Rest einer Zeile, meist auf eine Klammer oder ein Anführungszeichen. Drück Esc, reparier die Zeile im <Begriff id="skript">Skript</Begriff> und führ sie neu aus. Ein vergessenes Komma zwischen zwei <Begriff id="argument">Argumenten</Begriff> meldet R als ‚unerwartete Zeichenkettenkonstante‘ (unexpected string constant).</p>
      </MoreDetail>
      <Mixup>Variablenname und Suchwort. Bei <code>frequency(allbus, pi08)</code> steht der Variablenname ohne Anführungszeichen, bei <code>find_var(allbus, "klima")</code> das Suchwort mit.</Mixup>
    </Card>

    <Card id="k4-ergebnis" title="Ergebnis festhalten: ablesen nach der Reparatur" badge={<Bezug href="#a4-5">zu Schritt 6</Bezug>} tag={{ kind: 'interpret', label: 'Deuten' }}>
      <p className="lead">Die Zahlen in Schritt 6 stehen erst in der Ausgabe, wenn die Zeile repariert ist. Vorher gibt es nur die Meldung.</p>
      <ul className="v-liste">
        <li><b>Bei <code>frequency()</code>:</b> Such die Zeile mit dem gefragten Code oder Wertelabel und lies Spalte N. Fehlende Werte stehen unter ‚Total valid‘ (<a href="#k3-codes">Codes und Wertelabels</a>).</li>
        <li><b>Bei <code>find_var()</code>:</b> Zähl die Treffer, also die Zeilen der Ausgabe.</li>
        <li><b>Die Frage zur RStudio-Konsole:</b> Was ein <code>+</code> am Zeilenanfang heißt, steht in <a href="#k4-meldungen">Die häufigsten Meldungen</a> unter „Wenn die Konsole + zeigt“.</li>
      </ul>
    </Card>
  </Abschnitt>;
}

/* ---------- Überblick ---------- */
/** Im Lernpfad liest der Kern die Größe im Environment ab; dim() steht dort nur zum Aufklappen (27.11.2026). */
/* Seit 28.11.2026 zeigt das Journal auch codebook() (als Tabelle wie im Viewer); der Grund „Viewer nur in RStudio“ trägt dort nicht mehr. */
const WERKZEUG_LP: Record<string, [string, string]> = {
  dim: ['Environment (oder dim())', 'Das Environment zeigt bei `allbus` die Zeilen (obs.) und Spalten (variables); `dim(allbus)` gibt dieselben Zahlen als Text aus.'],
  freq: ['frequency()', 'Codes, Anzahlen und die gültigen Antworten in einer Zeile (‚Total valid‘): `frequency()`. `codebook()` zeigt die Codes mit ihrer Anzahl auch, aber keine Summe der gültigen Antworten.'],
};
const FRAGE_LP: Record<string, string> = { freq: 'Welche Codes hat pi08, und wie viele haben gültig geantwortet?' };
const werkzeug = (k: string) => WERKZEUG_LP[k]?.[0] ?? TOOLS.find(([id]) => id === k)?.[1] ?? '';

export function Ueberblick() {
  return <section className="grund-block" id="g5" aria-labelledby="g5-h">
    <div className="g-kopf">
      <span className="st m c7" aria-hidden="true">✓</span>
      <div><div className="ueber">Überblick über alle Aufgaben</div><h4 id="g5-h">Von den Daten zur passenden Variable</h4></div>
    </div>
    <p className="g-intro">Alle Aufgaben und Übungen zusammen: welcher Schritt wann dran ist und was dafür stimmen muss.</p>
    <HeadingLevel.Provider value={5}>
      <Card id="ue" title="Welches Werkzeug für welche Frage?" badge={<Badge>Aufgaben und Übungen</Badge>} tag={{ kind: 'interpret', label: 'Hintergrund' }}>
        <RoutePicture />
        <Frage>Welches Werkzeug nimmst du wann?</Frage>
        <ul className="v-liste">{TOOL_QUESTIONS.map((q, i) => <li key={i}>{withCode(FRAGE_LP[q.target] ?? q.question)} <b>{`→ ${werkzeug(q.target)}`}</b>. {withCode(WERKZEUG_LP[q.target]?.[1] ?? q.why)}</li>)}</ul>
        <InShort>Erst die Datei an den richtigen Ort, dann der Startblock, dann suchen, dann lesen, dann entscheiden. Bei jedem Schritt kann R sich beschweren; die Meldung sagt dir, wo.</InShort>
        <div className="box-gruen">
          <h6>Voraussetzungen: Was jeder Schritt braucht und wo er täuschen kann</h6>
          <table className="daten voll">
            <caption className="sr-only">Voraussetzungen je Schritt</caption>
            <thead><tr><th scope="col">Schritt</th><th scope="col">braucht</th><th scope="col">Vorsicht</th></tr></thead>
            <tbody>
              <tr><td>Pakete laden: <code>library()</code></td><td>einmal <code>install.packages()</code></td><td>in jeder neuen R-Sitzung neu laden; erst tidyverse, dann mariposa</td></tr>
              <tr><td>Einlesen: <code>read_spss()</code></td><td>die Datei im Projektordner, Name genau so</td><td>sonst <code>file.choose()</code>; die Datei nicht weitergeben (GESIS)</td></tr>
              <tr><td>Suchen: <code>find_var()</code></td><td>Suchwort in Anführungszeichen, kurzer Wortanfang, ae/oe/ue</td><td>kein Treffer heißt nicht „gibt es nicht“; ein Treffer heißt nicht „passt“</td></tr>
              <tr><td>Lesen: <code>frequency()</code>, <code>codebook()</code></td><td>Variablenname genau, klein, ohne Anführungszeichen</td><td>Total ist nicht Total valid; TNZ heißt: nicht gefragt; Zahlen sind ungewichtet</td></tr>
            </tbody>
          </table>
          <p className="box-notiz">Für alle gilt: Das Variablenlabel ist eine Kurzfassung. Ob eine Variable deine Idee misst (ihre <b><Begriff id="validitaet">Validität</Begriff></b>, <a href="#k2-passt">Aufgabe 2</a>), entscheidest du mit Label, Wertelabels und notfalls dem Fragebogen.</p>
        </div>
        <Mixup>Eine Variable finden und eine Variable verstehen. <code>find_var()</code> sagt dir, dass es eine Variable gibt. Erst <code>frequency()</code> oder das Codebuch zeigt, wem sie gestellt wurde und was ihre <Begriff id="auspraegung">Ausprägungen</Begriff> bedeuten.</Mixup>
      </Card>
    </HeadingLevel.Provider>
  </section>;
}

/* ---------- Themen für den Reiter „Verstehen“ (Reihenfolge, Karten für die rechte Leiste) ---------- */
export const THEMEN: Thema[] = [
  { id: 'g1', n: '1', kurz: 'Aufgabe 1', titel: 'Was steckt im ALLBUS?', minuten: 12, Inhalt: Verstehen1, aufgabe: 1,
    karten: [['k1-allbus', 'ALLBUS und GESIS'], ['k1-matrix', 'Die Datenmatrix'], ['k1-datei', 'Deine Datei bleibt bei dir'], ['k1-groesse', 'Wie groß ist der ALLBUS?'], ['k1-ergebnis', 'Ergebnis festhalten'], ['k1-stichprobe', 'Für wen stehen die Befragten?']] },
  { id: 'g2', n: '2', kurz: 'Aufgabe 2', titel: 'Schon gefragt?', minuten: 8, Inhalt: Verstehen2, aufgabe: 2,
    karten: [['k2-label', 'Name und Variablenlabel'], ['k2-suchen', 'Suchen mit find_var()'], ['k2-anders', 'Kein Treffer? Anders suchen'], ['k2-passt', 'Ein Treffer ist ein Kandidat'], ['k2-ergebnis', 'Lesen und entscheiden']] },
  { id: 'g3', n: '3', kurz: 'Aufgabe 3', titel: 'Was misst die Variable genau?', minuten: 10, Inhalt: Verstehen3, aufgabe: 3,
    karten: [['k3-fehlend', 'Fehlende Werte'], ['k3-codes', 'Codes und Wertelabels'], ['k3-ergebnis', 'Ergebnis festhalten']] },
  { id: 'gu1', n: 'Ü1', kurz: 'Übung 1', titel: 'Mit R rechnen, in RStudio arbeiten', minuten: 10, Inhalt: VerstehenU1, zu: ['#u1', 'Übung 1'],
    karten: [['k1-rechnen', 'Wie viele Werte?'], ['k1-fenster', 'Vier Fenster'], ['k1-projekt', 'Ein Projekt'], ['k1-pakete', 'Pakete'], ['ku1-ergebnis', 'Ergebnis festhalten']] },
  { id: 'gu2', n: 'Ü2', kurz: 'Übung 2', titel: 'Zwei weitere Ideen', minuten: 5, Inhalt: VerstehenU2, zu: ['#u2', 'Übung 2'],
    karten: [['ku2-ideen', 'Treffer lesen'], ['ku2-ergebnis', 'Entscheiden und begründen']] },
  { id: 'gu3', n: 'Ü3', kurz: 'Übung 3', titel: 'Die Horoskop-Frage lesen und beschreiben', minuten: 10, Inhalt: VerstehenU3, zu: ['#u3', 'Übung 3'],
    karten: [['ku3-horoskop', 'Erst finden, dann auszählen'], ['k3-codebuch', 'Das Codebuch'], ['ku3-ergebnis', 'Ergebnis festhalten'], ['k3-bericht', 'Eine Variable beschreiben']] },
  { id: 'g4', n: 'Ü4', kurz: 'Übung 4', titel: 'Reparieren', minuten: 8, Inhalt: Verstehen4, zu: ['#a4', 'Übung 4'],
    karten: [['k4-lesen', 'Eine Fehlermeldung lesen'], ['k4-reparieren', 'Reparieren im Journal'], ['k4-meldungen', 'Die häufigsten Meldungen'], ['k4-ergebnis', 'Ergebnis festhalten']] },
  { id: 'vorweg', n: 'R', kurz: 'R lesen', titel: 'Werkzeug: R lesen', minuten: 10, Inhalt: Vorweg,
    karten: [['r1', 'Eine Zeile R lesen'], ['r2', 'Vorlage, Lernjournal, Konsole']] },
  { id: 'g5', n: '✓', kurz: 'Überblick', titel: 'Von den Daten zur passenden Variable', minuten: 5, Inhalt: Ueberblick,
    karten: [['ue', 'Welches Werkzeug für welche Frage?']] },
];

/* Bilder für die ausgebauten „?“-Fenster in den Aufgaben (Engine: denk(…, { bild: Name })). */
export const BILDER = { ProjectPicture, FindVarPicture, SearchLab, ErrorConsole, FrequencyTableGesperrt };
