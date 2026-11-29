// Sitzung 1 „Einstieg“ als Kapitel (Spec §5, Variante B; „Verfahren zuerst“ 25.11.2026: Ziele und Aufgabentitel nennen den Inhalt, R ist Werkzeug):
// Vorweg R lesen → Thema 1–4 je Grundlage und Aufgabe → Überblick → Mitnehmen.
import { workshopUrl } from '../../domain/curriculum';
import { ChapterLayout, Part, type TocGroup } from '../blocks/ChapterLayout';
import { TopicHeading } from '../blocks/Foundation';
import { TakeAway } from '../blocks/TakeAway';
import { chapterStatus, type ChapterState } from '../state';
import { REQUIRED, SCRIPT, SCRIPT_FILE, SELF_TEST } from './content';
import { Foundation1, Foundation2, Foundation3, Foundation4, Overview } from './Foundations';
import { ReadR } from './ReadR';
import { Task1, Task2, Task3, Task4 } from './Tasks';

/** Status for the session rail: done when every required question of tasks 1, 2 and 3 is right. */
export const session1Status = (state: ChapterState) => chapterStatus(state, REQUIRED);

const TOC: TocGroup[] = [
  { group: 'Vorweg', items: [{ href: '#r1', label: 'R lesen' }, { href: '#r2', label: 'Code-Werkstatt' }] },
  { group: 'Themen', items: [{ href: '#thema1', label: '1 Startklar' }, { href: '#thema2', label: '2 Variablen finden' }, { href: '#thema3', label: '3 Variable lesen' }, { href: '#thema4', label: '4 Fehlermeldungen' }] },
  { group: 'Zum Schluss', items: [{ href: '#ueberblick', label: 'Überblick' }, { href: '#mitnehmen', label: 'Das Wichtigste' }, { href: '#selbsttest', label: 'Prüf dich selbst' }, { href: '#skript', label: 'Skript' }] },
];

const TAKE_AWAY = [
  <><b>R</b> rechnet, <b>RStudio</b> ist das Programm drumherum: Im Skript hebst du Code auf, in der Konsole antwortet R, im Environment siehst du deine Objekte.</>,
  <>Ein <b>Projekt</b> hält alles in einem Ordner. Liegt die Datei dort, genügt <code>read_spss("ZA8831_v1-3-0.sav")</code>; sonst hilft <code>file.choose()</code>.</>,
  <>Pakete <b>einmal installieren</b>, in jeder Sitzung <b>laden</b>: Der Startblock lädt erst tidyverse, dann mariposa, und liest die Datei ein.</>,
  <>Eine Zeile lesen: <b>Objekt</b> <code>&lt;-</code> <b>Funktion</b>(<b>Argumente</b>). Text steht in Anführungszeichen, Namen von Objekten und Variablen nicht.</>,
  <><code>find_var()</code> sucht in Variablennamen und Variablenlabels. Kein Treffer heißt nicht „gibt es nicht“ (ae, oe, ue, Wortanfang, anderes Wort), ein Treffer heißt nicht „passt“ (Label lesen).</>,
  <>Codebuch und <code>frequency()</code> zeigen <b>Codes</b>, <b>Wertelabels</b> und <b>fehlende Werte</b>. Negative Codes sind fehlend; <b>TNZ</b> heißt: Die Frage wurde gar nicht gestellt.</>,
  <><b>Gültige Antworten</b> = alle Befragten minus alle fehlenden Werte. Für deine Aussagen zählen nur sie.</>,
  <>Eine <b>Fehlermeldung</b> ist eine Auskunft: Lies, wo und was, und schau auf den Namen in Anführungszeichen.</>,
];

/** The whole session 1 chapter. Expects a `ChapterStateProvider` (sessionId 1) around it; LearningPath keeps the h2 title. */
export function Session1() {
  return <ChapterLayout
    session={1}
    lead="Wie kommst du an die Daten des ALLBUS, und wie findest du darin die Frage, die dich interessiert?"
    route={[
      { href: '#werkzeug', title: 'Vorweg: R lesen', note: 'Eine Zeile lesen, die Code-Werkstatt' },
      { href: '#thema1', title: 'Vier Themen', note: 'je erst die Grundlage, dann die Aufgabe; im Seminar direkt zur Aufgabe springen' },
      { href: '#ueberblick', title: 'Zum Schluss', note: 'Überblick, Wichtigstes, Selbsttest, Skript' },
    ]}
    goals={[
      <><b>Verstehen:</b> den ALLBUS als Datenmatrix lesen: Jede Zeile ist eine befragte Person (ein Fall), jede Spalte eine Variable, in jeder Zelle steht ein Wert</>,
      <><b>Verfahren:</b> von einer eigenen Idee zur passenden Variable kommen: in Variablennamen und Variablenlabels suchen, anders suchen, wenn nichts kommt, und im Codebuch nachlesen, was die Codes und Wertelabels bedeuten</>,
      <><b>Deuten und berichten:</b> entscheiden und begründen, ob eine Variable misst, was du meinst, und in einem Satz beschreiben, was gefragt wurde, wem die Frage gestellt wurde und wie viele gültig geantwortet haben</>,
      <><b>Voraussetzungen und Grenzen:</b> wissen, dass „kein Treffer“ nicht „gibt es nicht“ heißt und ein Treffer noch nicht passt; fehlende Werte, auch weil eine Frage nicht gestellt wurde, von gültigen Antworten unterscheiden; die Zahlen sind ungewichtet und gelten zuerst für die Befragten</>,
      <><b>Werkzeug in R:</b> RStudio mit Projekt und Startblock (<code>library()</code>, <code>read_spss()</code>), eine Zeile lesen (Objekt, <code>&lt;-</code>, Funktion, Argumente), <code>dim()</code>, <code>find_var()</code>, <code>frequency()</code>, <code>codebook()</code> und Fehlermeldungen lesen</>,
    ]}
    jumps={[1, 2, 3, 4].map(n => ({ href: `#a${n}`, label: `Aufgabe ${n}` }))}
    known={<>Variable, Fall und Wert aus Methoden Ia; im Sommer hast du 30 Blobs von Hand ausgezählt. R ist neu: Alles, was du hier brauchst, wird Schritt für Schritt eingeführt.</>}
    knownNote="Stellen, die du aus Methoden Ia kennst, tragen ein graues Schild ‚kennst du aus Methoden Ia‘."
    toc={TOC}>


    <Part id="werkzeug" tone="yellow" title="Vorweg: R lesen" />
    <ReadR />

    <TopicHeading id="thema1" n={1} title="Thema 1: Startklar: R, RStudio und deine Datei" />
    <Foundation1 />
    <Task1 />

    <TopicHeading id="thema2" n={2} title="Thema 2: Variablen finden" />
    <Foundation2 />
    <Task2 />

    <TopicHeading id="thema3" n={3} title="Thema 3: Eine Variable lesen" />
    <Foundation3 />
    <Task3 />

    <TopicHeading id="thema4" n={4} title="Thema 4: Wenn R sich beschwert" />
    <Foundation4 />
    <Task4 />

    <TopicHeading id="ueberblick" n="✓" title="Überblick: Welches Werkzeug für welche Frage?" />
    <Overview />

    <TakeAway points={TAKE_AWAY} selfTest={SELF_TEST} script={SCRIPT} scriptName={SCRIPT_FILE}
      more={{ href: workshopUrl, label: 'Nachlesen im R-Workshop, Kapitel 1 und Abschnitt 4.4' }} />
  </ChapterLayout>;
}
