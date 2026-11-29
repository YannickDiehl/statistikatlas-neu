// Kapitel 3: Bausteine in den Aufgaben und die eigene Antwortprüfung.
// PRUEFEN nutzt die Prüfung des Atlas (judge) und die Hinweise des Kapitels (hintFor aus content.ts):
// eigene Rückmeldung je typischer falscher Zahl (special, mit Toleranz) und je falscher Option (wrongBy).
//
// „Zum Anfassen“ im Kern (Kursplan 26.11.2026, Plan §3.5). Jeder Teil ist eine Aufgabe: Die Studierenden sortieren ein, wählen aus,
// schalten um und ziehen eine Marke; sie prüfen selbst, nach dem ersten falschen Versuch gibt es einen Tipp, nach dem zweiten
// „Zeig es mir“ (der eigene Versuch bleibt stehen). Erst danach kommt die Erklärung, und das Lehrbuch-Bild wächst aus dem eigenen Bild.
//  - Aufgabe 1 (AnfassenAuszaehlen): 20 Befragte zu den Büchern (BUECHER20, konstruiert). Teil 1 einsortieren und Valid % einer Zeile
//    wählen (danach werden die Steine zu Balken), Teil 2 Modus und Median wählen (danach die sortierte Reihe und die Basis n).
//    Nennt keine Zahl der Wirtschaftslage (ep04).
//  - Aufgabe 2 (AnfassenBasis): dasselbe Beispiel; umschalten, wer zur Basis gehört, das Balkendiagramm geht mit; wählen, bei
//    welcher Basis der Anteil am kleinsten ist und wie die Spalte heißt.
//  - Aufgabe 3 (AnfassenWippe): zehn Arbeitsstunden (WIPPE, konstruiert). Teil 1 die Marke auf den Mittelwert ziehen (nach dem
//    ersten Fehlversuch zeigen Pfeile die Abstände zur eigenen Marke), danach heißen die Pfeile Abweichungen; Teil 2 ein Ausreißer:
//    wählen, was sich bewegt, und die Marke nachziehen. Lehrbuch-Bild: Punkte auf der Achse mit Mittelwert und Median.
// Die Übungen 2 und 5 (echte Wahlabsicht, 30 andere Befragte) stehen in anfassen.tsx, gemeinsame Teile in teile.tsx.
// Gerüst, Marke, Legende und Breite kommen aus dem Baukasten lernpfad/react/anfassen/. Zahlen geprüft in content.test.ts und
// sitzung03-zahlen.R. Nichts wird gespeichert; Auswahl, Sortierung und Marken gelten bis zum Neuladen.
import { useEffect, useId, useState } from 'react';
import type { Baustein } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, Marke, Stufen, klemmen, useBreite, useStatus, type Pruefung, type Stufe } from '@lernpfad/anfassen';
import { judge, type Question } from '@atlas/chapter/answers';
import { BUECHER20, WIPPE, hintFor, type TaskQuestion } from '@atlas/chapter/s03/content';
import { OneNumeratorThreeBases } from '@atlas/chapter/s03/figures/Stones';
import { de, r2 } from '@atlas/chapter/s03/figures/util';
import {
  ALLE, BalkenBild, BasisBalken, CODES, CUM, Chips, FEHLEND, FEHLT, GUELTIG, LABEL, MEDIAN, MITTE, MODUS, N, PERSONEN_MITTE, Person, RAW,
  SORTIERT, Schalter, VALID, minus, zaehle, zahlwort, zeichenFehlt, zeichenGueltig, zeichenZaehler, zeile, type Teil,
} from './teile';
import { BAUSTEINE_UEBUNG } from './anfassen';
import './anfassen.css';

/* ---------- Aufgabe 1: die Häufigkeitstabelle wächst ---------- */

type Spalten = 1 | 3 | 4; // N; N, Raw %, Valid %; dazu Cum. %
type Marken = { modus?: boolean; median?: boolean };
/** Zeile, nach deren Valid % Teil 1 fragt (nicht der Modus, nicht der Median: Teil 2 fragt nach ihnen). */
const ANTEIL_ZEILE = 1;
const ANTEIL_OPTIONEN: [string, string][] = [
  [r2(RAW(N[ANTEIL_ZEILE])), `${de(RAW(N[ANTEIL_ZEILE]))} %`],
  [r2(VALID(N[ANTEIL_ZEILE])), `${de(VALID(N[ANTEIL_ZEILE]))} %`],
  [String(N[ANTEIL_ZEILE]), `${N[ANTEIL_ZEILE]} %`],
];
const ANTEIL_RICHTIG = r2(VALID(N[ANTEIL_ZEILE]));
const BALKEN_MAX = Math.max(...CODES.map(c => VALID(N[c])));

/** Die Häufigkeitstabelle des Beispiels, wie frequency() sie druckt, mit den einsortierten Personen als Steine in ihrer Zeile
 *  oder (ab `balken`) mit einem Balken je gültiger Zeile, so lang wie ihre Valid %. */
function Tabelle({ spalten, sortiert, sortieren, statusId, marken, balken }: {
  spalten: Spalten; sortiert: number; sortieren?: (c: number) => void; statusId?: string; marken?: Marken; balken?: boolean;
}) {
  const da = BUECHER20.slice(0, sortiert);
  const n = (c: number) => zaehle(c, da);
  const nG = CODES.reduce((s, c) => s + n(c), 0), nF = FEHLT.reduce((s, c) => s + n(c), 0);
  const fertig = sortiert === ALLE;
  const zahl = (x: number) => <td>{fertig ? r2(x) : ''}</td>;
  const leer = <td />;
  const sp = (k: number) => spalten >= k;
  const kopf = (c: number) => <th scope="row"><div className="af3-kopf">
    {sortieren
      ? <button type="button" className="af3-zeile" onClick={() => sortieren(c)} aria-describedby={statusId}>{zeile(c)}</button>
      : <span className="af3-name">{zeile(c)}</span>}
    {marken?.modus && c === MODUS ? <span className="af3-marke">Modus</span> : null}
    {marken?.median && c === MEDIAN ? <span className="af3-marke">Median</span> : null}
    {balken && c > 0
      ? <span className="af3-balken-spur" aria-hidden="true"><span className="af3-balken af-erscheint" style={{ width: `${VALID(N[c]) / BALKEN_MAX * 100}%` }} /></span>
      : <span className="af3-reihe" aria-hidden="true">{Array.from({ length: n(c) }, (_, k) => <Person key={k} code={c} klasse="af-erscheint" />)}</span>}
  </div></th>;
  return <div className="af3-tabelle-rahmen">
    <table className="af3-tabelle">
      <caption className="sr-only">Häufigkeitstabelle des Beispiels: wie oft 20 Befragte in der Freizeit Bücher lesen</caption>
      <thead><tr>
        <th scope="col">Value und Label</th>
        {sp(1) ? <th scope="col">N</th> : null}{sp(3) ? <><th scope="col">Raw %</th><th scope="col">Valid %</th></> : null}
        {sp(4) ? <th scope="col">Cum. %</th> : null}
      </tr></thead>
      <tbody>
        {CODES.map(c => <tr key={c}>
          {kopf(c)}
          {sp(1) ? <td>{n(c)}</td> : null}{sp(3) ? <>{zahl(RAW(N[c]))}{zahl(VALID(N[c]))}</> : null}
          {sp(4) ? <td>{fertig ? r2(CUM[c]) : ''}</td> : null}
        </tr>)}
        <tr className="af3-summe">
          <th scope="row">Total valid</th>
          {sp(1) ? <td>{nG}</td> : null}{sp(3) ? <>{zahl(RAW(GUELTIG))}{zahl(100)}</> : null}{sp(4) ? leer : null}
        </tr>
        {FEHLT.map((c, i) => <tr key={c} className={`af3-fehlt${i === 0 ? ' af3-linie' : ''}`}>
          {kopf(c)}
          {sp(1) ? <td>{n(c)}</td> : null}{sp(3) ? <>{zahl(RAW(N[c]))}{leer}</> : null}{sp(4) ? leer : null}
        </tr>)}
        <tr className="af3-summe">
          <th scope="row">Total missing</th>
          {sp(1) ? <td>{nF}</td> : null}{sp(3) ? <>{zahl(RAW(FEHLEND))}{leer}</> : null}{sp(4) ? leer : null}
        </tr>
        <tr className="af3-summe">
          <th scope="row">Total</th>
          {sp(1) ? <td>{sortiert}</td> : null}{sp(3) ? <>{zahl(100)}{leer}</> : null}{sp(4) ? leer : null}
        </tr>
      </tbody>
    </table>
  </div>;
}

/** Die Datenreihe: alle 20 Personen in der Reihenfolge des Datensatzes; einsortierte blass, die nächste hervorgehoben. */
function Menge({ sortiert }: { sortiert: number }) {
  return <div className="af3-menge-block">
    <p className="af-achse">Die Datenreihe: 20 Befragte, in der Reihenfolge des Datensatzes</p>
    <div className="af3-menge" aria-hidden="true">
      {BUECHER20.map((c, i) => <Person key={i} code={c} klasse={i < sortiert ? 'af3-weg' : i === sortiert ? 'af3-jetzt' : ''} />)}
    </div>
  </div>;
}

/** Die 15 gültigen Antworten der Größe nach in einer Reihe, Person 8 in der Mitte. */
function SortierteReihe() {
  return <div className="af3-sortiert" aria-hidden="true">
    <p className="af-achse">Die {GUELTIG} gültigen Antworten, der Größe nach</p>
    <div className="af3-raster" style={{ gridTemplateColumns: `repeat(${GUELTIG}, minmax(0, 30px))` }}>
      {SORTIERT.map((c, i) => <span key={i} className="af3-platz"><Person code={c} klasse={MITTE.includes(i) ? 'af3-ist-mitte' : ''} /><small>{i + 1}</small></span>)}
      <span className="af3-mitte" style={{ gridColumn: `${MITTE[0] + 1} / span ${MITTE.length}` }}>Mitte</span>
    </div>
  </div>;
}

/** Ab wie vielen selbst einsortierten Personen „Alle übrigen einsortieren“ erscheint. */
const SELBST = 3;
const A1 = { TEILEN: 0, MITTE: 1 };

function Auszaehlen({ codeSchritt }: { codeSchritt: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [sortiert, setSortiert] = useState(0);
  const [meldung, setMeldung] = useState('');
  const [anteil, setAnteil] = useState<string | null>(null);
  const [modus, setModus] = useState<number | null>(null);
  const [median, setMedian] = useState<number | null>(null);
  const statusId = useId();
  const fertig = (i: number) => !!status[i];

  // Ab Teil 2 liegen alle Personen in ihrer Zeile (auch wenn Teil 1 gezeigt wurde, ohne alle einzusortieren).
  useEffect(() => { if ((stufe >= A1.MITTE || status[A1.TEILEN]) && sortiert < ALLE) setSortiert(ALLE); }, [stufe, status, sortiert]);
  const vonVorn = () => { setSortiert(0); setMeldung(''); setAnteil(null); setModus(null); setMedian(null); };

  const naechste = (k: number) => (k < ALLE ? `Person ${k + 1} hat den Code ${minus(BUECHER20[k])}. Tipp ihre Zeile an.` : 'Alle 20 sind einsortiert: Die Spalte N ist fertig.');
  const sortiere = (c: number) => {
    if (sortiert >= ALLE) { setMeldung('Alle 20 sind schon einsortiert.'); return; }
    const code = BUECHER20[sortiert];
    if (c !== code) { setMeldung(`Person ${sortiert + 1} hat den Code ${minus(code)}, nicht ${minus(c)}. Ihre Zeile ist ${zeile(code)}.`); return; }
    const neu = sortiert + 1;
    setSortiert(neu);
    setMeldung(`Person ${neu} liegt in der Zeile ${zeile(code)}; dort sind es jetzt ${zaehle(code, BUECHER20.slice(0, neu))}. ${naechste(neu)}`);
  };
  const rest = () => { setSortiert(ALLE); setMeldung('Alle übrigen liegen jetzt in ihrer Zeile: Die Spalte N ist fertig.'); };

  const pruefTeilen = (): Pruefung => {
    if (sortiert < ALLE) return { ok: false, unvollstaendig: true, hinweis: `Sortier zuerst alle 20 ein. Bisher sind es ${sortiert}.` };
    if (anteil === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl unter der Tabelle einen Anteil.' };
    if (anteil === ANTEIL_RICHTIG) return { ok: true };
    return { ok: false, hinweis: anteil === String(N[ANTEIL_ZEILE])
      ? `${N[ANTEIL_ZEILE]} ist die Zahl der Personen in der Zeile, die absolute Häufigkeit. Gefragt ist ein Anteil in Prozent.`
      : 'So teilst du durch alle 20. Wer unter der Linie steht, hat keine gültige Antwort und zählt für Valid % nicht mit.' };
  };
  const pruefMitte = (): Pruefung => {
    if (modus === null || median === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl unter der Tabelle eine Zeile für den Modus und eine für den Median.' };
    const t: string[] = [];
    if (modus !== MODUS) t.push('Beim Modus: Schau in die Spalte N, nicht auf die Mitte der Tabelle.');
    if (median !== MEDIAN) t.push(median === MODUS
      ? 'Beim Median: Das ist die häufigste Antwort. Die Person in der Mitte findest du über Cum. %.'
      : 'Beim Median: Geh in Cum. % von oben nach unten bis zur ersten Zeile mit 50 oder mehr.');
    return t.length ? { ok: false, hinweis: t.join(' ') } : { ok: true };
  };

  const stufen: Stufe[] = [
    { titel: 'Einsortieren und teilen',
      aufgabe: {
        auftrag: <>Jeder Stein ist eine Person, sein Wert ihr Code: wie oft sie in der Freizeit Bücher liest. Sortier jede Person in die Zeile ihres Codes; die Spalte N zählt mit, die <Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff>. Wähl dann: Welcher Anteil der gültigen Antworten ist {LABEL[ANTEIL_ZEILE]}?<span className="af-hilfe"> Zeile antippen mit Maus oder Finger, mit der Tastatur Tab und Enter.</span></>,
        pruefen: pruefTeilen,
        hilfe: 'Zähl die Personen über der Linie: Nur durch sie teilst du. Rechnung: Personen in der Zeile ÷ gültige × 100.',
      },
      satz: <>Valid % teilt durch die {GUELTIG} gültigen, Raw % durch alle {ALLE}. Beides ist eine <Begriff id="relative-haeufigkeit">relative Häufigkeit</Begriff>, ein Anteil in Prozent.</>,
      zahlen: `${zeile(ANTEIL_ZEILE)}: ${N[ANTEIL_ZEILE]} ÷ ${GUELTIG} × 100 = ${de(VALID(N[ANTEIL_ZEILE]))} (Valid %) und ${N[ANTEIL_ZEILE]} ÷ ${ALLE} × 100 = ${de(RAW(N[ANTEIL_ZEILE]))} (Raw %). Die ${FEHLEND} fehlenden Antworten bekommen nur Raw %. Aus den Werten jeder gültigen Zeile, den Steinen, ist ein Balken geworden, so lang wie ihre Valid %.`,
      bild: 'oben die Datenreihe mit 20 Personen, die nächste hervorgehoben; darunter die Tabelle mit einer Zeile je Code. Jede einsortierte Person liegt als Stein mit ihrem Wert, dem Code, in ihrer Zeile; fehlende Antworten stehen unter der Linie. Darunter die Auswahl des Anteils. Nach dem Prüfen kommen die Spalten Raw % und Valid % dazu, und in jeder gültigen Zeile steht ein Balken statt der Steine.' },
    { titel: 'Modus und Median',
      aufgabe: {
        auftrag: <>Neu ist die Spalte Cum. %: Sie zählt die Valid % von oben nach unten zusammen. In welcher Zeile liegt der <Begriff id="modus">Modus</Begriff>, die häufigste Antwort? Und in welcher der Median, die Antwort der Person in der Mitte? Wähl unter der Tabelle.</>,
        pruefen: pruefMitte,
        hilfe: `Stell dir die ${GUELTIG} gültigen der Größe nach in einer Reihe vor: Person ${PERSONEN_MITTE} steht in der Mitte, ${MITTE[0]} davor und ${GUELTIG - MITTE[0] - 1} danach. In welcher Zeile liegt sie?`,
      },
      satz: <>Der Modus ist {zeile(MODUS)} mit {zahlwort(N[MODUS])} Personen. Person {PERSONEN_MITTE} der sortierten Reihe steht in der Mitte: Ihr Code {zeile(MEDIAN)} ist der <Begriff id="median">Median</Begriff>.</>,
      zahlen: <>In der Tabelle ist der Median die erste Zeile, in der Cum. % die 50 erreicht ({de(CUM[MEDIAN])}). Modus und Median sind hier verschiedene Zeilen. So zeigen Lehrbücher eine Auszählung: die Tabelle und ein <Begriff id="balkendiagramm">Balkendiagramm</Begriff>, ein Balken je Antwort, dazu die Basis n = {GUELTIG}. In Schritt {codeSchritt} liest du die echte Tabelle genauso.</>,
      bild: `die fertige Tabelle mit allen 20 Personen und den Spalten N, Raw %, Valid % und Cum. %, in jeder gültigen Zeile ein Balken; darunter je eine Auswahl für den Modus und den Median. Nach dem Prüfen sind Modus und Median in der Tabelle markiert, und darüber stehen die ${GUELTIG} gültigen Antworten der Größe nach in einer Reihe, die Mitte markiert.` },
  ];
  const spalten: Spalten = stufe === A1.TEILEN ? (fertig(A1.TEILEN) ? 3 : 1) : 4;
  const optZeilen: [number, string][] = CODES.map(c => [c, zeile(c)]);
  const stand = JSON.stringify([stufe, sortiert, anteil, modus, median]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    {stufe === A1.TEILEN && !fertig(A1.TEILEN) ? <>
      <Menge sortiert={sortiert} />
      <p className="af-hilfe-zeile af3-status" id={statusId} aria-live="polite">{meldung || naechste(sortiert)}</p>
    </> : null}
    {stufe === A1.MITTE && fertig(A1.MITTE) ? <SortierteReihe /> : null}
    <Tabelle spalten={spalten} sortiert={stufe === A1.TEILEN ? sortiert : ALLE} sortieren={stufe === A1.TEILEN && !fertig(A1.TEILEN) ? sortiere : undefined}
      statusId={statusId} balken={fertig(A1.TEILEN)} marken={stufe === A1.MITTE && fertig(A1.MITTE) ? { modus: true, median: true } : undefined} />
    {stufe === A1.TEILEN && !fertig(A1.TEILEN) && sortiert >= SELBST && sortiert < ALLE
      ? <div className="af3-knoepfe"><button type="button" className="knopf hell" onClick={rest}>Alle übrigen einsortieren</button></div> : null}
    {stufe === A1.TEILEN ? <Chips frage={`Welcher Anteil der gültigen Antworten ist ${LABEL[ANTEIL_ZEILE]} (Valid %)?`} optionen={ANTEIL_OPTIONEN}
      wert={anteil} setWert={setAnteil} aus={fertig(A1.TEILEN)} /> : null}
    {stufe === A1.MITTE ? <>
      <Chips frage="Der Modus liegt in der Zeile …" optionen={optZeilen} wert={modus} setWert={setModus} aus={fertig(A1.MITTE)} />
      <Chips frage="Der Median liegt in der Zeile …" optionen={optZeilen} wert={median} setWert={setMedian} aus={fertig(A1.MITTE)} />
    </> : null}
    {stufe === A1.MITTE && fertig(A1.MITTE) ? <p className="af-achse">Wie oft lesen die Befragten Bücher? Balken: Prozent der gültigen Antworten (Valid %), n = {GUELTIG}. Ein Beispiel mit 20 Befragten.</p> : null}
    <Legende eintraege={[
      !fertig(A1.TEILEN) && [<rect x={4} y={1} width={14} height={14} rx={3} className="af3-z-person" />, 'eine Person mit gültiger Antwort'],
      stufe === A1.TEILEN && [<rect x={4} y={1} width={14} height={14} rx={3} className="af3-z-fehlt" />, 'eine Person ohne gültige Antwort'],
      stufe === A1.TEILEN && !fertig(A1.TEILEN) && [<rect x={4} y={1} width={14} height={14} rx={3} className="af3-z-jetzt" />, 'die nächste Person'],
      fertig(A1.TEILEN) && [<rect x={1} y={3} width={20} height={10} className="af-balken a" />, 'Balken: Valid % der Zeile'],
    ]} />
  </Stufen>;
}

/* ---------- Aufgabe 2: die Prozentbasis umschalten ---------- */

const basisVon = (mit: Record<number, boolean>) => GUELTIG + FEHLT.reduce((s, c) => s + (mit[c] ? N[c] : 0), 0);
const teileBeispiel = (mit: Record<number, boolean>): Teil[] => [
  { n: N[MODUS], art: 'zaehler', text: String(N[MODUS]) },
  { n: GUELTIG - N[MODUS], art: 'gueltig' },
  ...FEHLT.filter(c => mit[c]).map(c => ({ n: N[c], art: 'fehlt' as const, text: minus(c) })),
];
const anteilVon = (basis: number) => N[MODUS] / basis * 100;
const rechnung = (basis: number) => `${N[MODUS]} ÷ ${basis} × 100 = ${de(anteilVon(basis))} %`;
/** Zeilen des Balkendiagramms bei der eingestellten Basis: alle gültigen Codes, dazu die zugeschalteten fehlenden. */
const zeilenFuer = (mit: Record<number, boolean>) => [...CODES, ...FEHLT.filter(c => mit[c])];
const balkenFuer = (mit: Record<number, boolean>) => {
  const b = basisVon(mit);
  return zeilenFuer(mit).map(c => ({ text: zeile(c), p: N[c] / b * 100, fehlt: c < 0 }));
};
type BasisWahl = 'alle-raw' | 'gueltig-valid' | 'alle-valid' | 'wn-raw';
const MIT_WN = basisVon({ [-8]: true });
const BASIS_OPTIONEN: [BasisWahl, string][] = [
  ['gueltig-valid', `nur die ${GUELTIG} gültigen: Valid %`],
  ['alle-raw', `alle ${ALLE} Befragten: Raw %`],
  ['wn-raw', `die ${GUELTIG} gültigen und die ${N[-8]} „weiß nicht“: Raw %`],
  ['alle-valid', `alle ${ALLE} Befragten: Valid %`],
];
const BASIS_HINWEIS: Record<Exclude<BasisWahl, 'alle-raw'>, string> = {
  'gueltig-valid': `Eingestellt sind alle ${ALLE}, nicht nur die ${GUELTIG} gültigen. Wie heißt die Spalte, die durch alle teilt?`,
  'alle-valid': 'Die Basis stimmt. Aber Valid % teilt nur durch die gültigen: Wie heißt die Spalte, die durch alle teilt?',
  'wn-raw': `Eingestellt sind alle ${ALLE}, auch „keine Angabe“. Und ${MIT_WN} wäre eine eigene Basis, keine Spalte der Tabelle.`,
};

function Basis() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [mit, setMit] = useState<Record<number, boolean>>({});
  const [wahl, setWahl] = useState<BasisWahl | null>(null);
  const [ref, W] = useBreite();
  const basis = basisVon(mit);
  const vonVorn = () => { setMit({}); setWahl(null); };
  const pruefen = (): Pruefung => {
    if (basis !== ALLE) return { ok: false, hinweis: 'Bei deiner Basis geht der Anteil noch kleiner: Wer fehlt noch im Nenner?' };
    if (wahl === null) return { ok: false, unvollstaendig: true, hinweis: 'Die Basis stimmt. Wähl unter dem Bild, wie diese Prozentzahl heißt.' };
    return wahl === 'alle-raw' ? { ok: true } : { ok: false, hinweis: BASIS_HINWEIS[wahl] };
  };
  const stufen: Stufe[] = [
    { titel: 'Wer zählt mit?',
      aufgabe: {
        auftrag: <>Jede Prozentzahl hat eine <Begriff id="prozentbasis">Prozentbasis</Begriff>, kurz gesagt: alle, durch die du teilst. Schalt die Basis so, dass der Anteil von {LABEL[MODUS]} am kleinsten ist, und wähl, wie diese Prozentzahl in der Tabelle heißt. Die Balken gehen beim Umschalten mit.</>,
        pruefen,
        hilfe: `Derselbe Zähler, ${zahlwort(N[MODUS])} Personen mit ${LABEL[MODUS]}, geteilt durch eine größere Zahl, ergibt einen kleineren Anteil. Raw % teilt durch alle Befragten, Valid % nur durch die gültigen.`,
      },
      satz: <>Je größer die Basis, desto kleiner der Anteil: {N[MODUS]} von {ALLE} sind {de(anteilVon(ALLE))}&nbsp;% (Raw %), {N[MODUS]} von {GUELTIG} sind {de(anteilVon(GUELTIG))}&nbsp;% (Valid %). Die Antworten bleiben dieselben.</>,
      zahlen: <>Eine eigene Basis geht auch: mit den {zahlwort(N[-8])} „weiß nicht“ {N[MODUS]} von {MIT_WN}, also {de(anteilVon(MIT_WN))}&nbsp;%. In Berichten steht die Basis unter dem Balkendiagramm als n, die <Begriff id="fallzahl">Fallzahl</Begriff>. Ob „weiß nicht“ mitzählt, sagt nur der Text daneben.</>,
      bild: `Schalter für die fehlenden Antworten, darunter ein Balken für die Basis, volle Breite sind alle ${ALLE}: die ${N[MODUS]} mit ${LABEL[MODUS]} dunkel, die übrigen gültigen hell, jede zugeschaltete fehlende Antwort gestrichelt. Darunter ein Balkendiagramm mit einem Balken je Antwort, das mit der Basis mitgeht, und die Auswahl, wie die Prozentzahl heißt.` },
  ];
  const stand = JSON.stringify([mit, wahl]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af3-schalter-reihe" role="group" aria-label="Wer zählt zur Basis?">
      <Schalter an fest>{`${GUELTIG} gültige Antworten`}</Schalter>
      {FEHLT.map(c => <Schalter key={c} an={!!mit[c]} onClick={() => setMit(m => ({ ...m, [c]: !m[c] }))}>{`${zeile(c)} (${N[c]})`}</Schalter>)}
    </div>
    <BasisBalken titel={`Basis: ${basis} Personen`} teile={teileBeispiel(mit)} gesamt={ALLE} rechnung={rechnung(basis)} />
    <p className="af-zahlen af3-rechnung" aria-live="polite">{`Basis: ${GUELTIG} gültige${FEHLT.filter(c => mit[c]).map(c => ` + ${N[c]} ${LABEL[c]}`).join('')} = ${basis}. Anteil ${LABEL[MODUS]}: ${rechnung(basis)}.`}</p>
    <Legende eintraege={[[zeichenZaehler, `Zähler: die ${N[MODUS]} mit ${LABEL[MODUS]}`], [zeichenGueltig, 'übrige gültige Antworten'], [zeichenFehlt, 'fehlende Antwort in der Basis']]} />
    <p className="af-unterbild">Balkendiagramm mit dieser Basis</p>
    <div className="af-bild" ref={ref}><BalkenBild W={Math.min(W, 640)} zeilen={balkenFuer(mit)} /></div>
    <p className="af-achse">{`Wie oft lesen die Befragten Bücher? Prozent von ${basis} Befragten, n = ${basis}.${basis > GUELTIG ? ' Gestrichelt: fehlende Antworten in der Basis.' : ''} Ein Beispiel mit 20 Befragten.`}</p>
    <Chips frage="Wie heißt die Prozentzahl bei der Basis, die du eingestellt hast?" optionen={BASIS_OPTIONEN} wert={wahl} setWert={setWahl} aus={!!status[0]} />
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>{`Das Beispiel: Anteile bei der eingestellten Basis von ${basis} Befragten`}</caption>
        <thead><tr><th scope="col">Antwort</th><th scope="col">Personen</th><th scope="col">Anteil in %</th></tr></thead>
        <tbody>{zeilenFuer(mit).map(c => <tr key={c}><th scope="row">{zeile(c)}</th><td>{N[c]}</td><td>{de(N[c] / basis * 100)}</td></tr>)}</tbody>
      </table>
    </details>
  </Stufen>;
}

/* ---------- Aufgabe 3: die Wippe ---------- */

const W_ = WIPPE;
const summeAb = (werte: number[], m: number, seite: 'links' | 'rechts') =>
  werte.reduce((s, v) => s + (seite === 'links' ? Math.max(0, m - v) : Math.max(0, v - m)), 0);
const deS = (v: number) => de(v, v % 1 ? 1 : 0);
type Was = 'mittel' | 'median' | 'beide' | 'keiner';
const WAS: [Was, string][] = [['mittel', 'nur der Mittelwert'], ['median', 'nur der Median'], ['beide', 'beide'], ['keiner', 'keiner']];
const WAS_HINWEIS: Record<Exclude<Was, 'mittel'>, string> = {
  median: 'Der Median schaut nur auf die Mitte der Reihe. Hat sich in der Mitte etwas verändert?',
  beide: 'Einer der beiden bleibt stehen: Der Median schaut nur auf die Personen in der Mitte der Reihe.',
  keiner: 'Die Summe aller Stunden ist gewachsen. Was heißt das für den Mittelwert?',
};
const medianVon = (w: number[]) => { const s = [...w].sort((a, b) => a - b), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };

/** Das Bild der Wippe: je Person eine Zeile mit ihrem Punkt, unten die Achse als Brett mit der Marke als Drehpunkt. */
function WippeBild({ W, werte, geist, marke, pfeileVon, mittel, median, setze, bearbeitbar }: {
  W: number; werte: number[]; geist?: { index: number; wert: number }; marke: number; pfeileVon?: number; mittel?: number; median?: number;
  setze: (v: number) => void; bearbeitbar: boolean;
}) {
  if (W < 120) return null;
  const pl = 22, pr = 22, x = (v: number) => pl + (v - W_.von) / (W_.bis - W_.von) * (W - pl - pr);
  const wertAusX = (px: number) => W_.von + (px - pl) / (W - pl - pr) * (W_.bis - W_.von);
  const yKopf = 16, y0 = 30, zh = 14, yA = y0 + werte.length * zh + 6, H = yA + 42;
  const yZ = (i: number) => y0 + i * zh + zh / 2;
  const striche = Array.from({ length: (W_.bis - W_.von) / 10 + 1 }, (_, i) => W_.von + i * 10);
  // Beschriftung von Mittelwert und Median: Bei zwei Strichen beschriftet der linke nach links, der rechte nach rechts.
  const labels = [mittel !== undefined && { v: mittel, t: `Mittelwert ${deS(mittel)}`, k: 'af-text fett' }, median !== undefined && { v: median, t: `Median ${deS(median)}`, k: 'af-text' }]
    .filter((l): l is { v: number; t: string; k: string } => !!l);
  const linkerWert = labels.length === 2 ? Math.min(labels[0].v, labels[1].v) : NaN;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${bearbeitbar ? ' zieht' : ''}`}
    {...(bearbeitbar ? { role: 'group', 'aria-label': 'Drehpunkt der Wippe einzeichnen' } : { 'aria-hidden': true, focusable: false })}>
    {striche.map(v => <line key={v} x1={x(v)} x2={x(v)} y1={y0 - 4} y2={yA} className="af-gitter" />)}
    {median !== undefined ? <line x1={x(median)} x2={x(median)} y1={y0 - 6} y2={yA} className="af3-median-linie af-erscheint" /> : null}
    {mittel !== undefined ? <line x1={x(mittel)} x2={x(mittel)} y1={y0 - 6} y2={yA} className="af-mittel af-erscheint" /> : null}
    {labels.map(l => {
      const nachLinks = labels.length === 2 ? l.v === linkerWert : false;
      return <text key={l.t} x={x(l.v) + (nachLinks ? -5 : 5)} y={yKopf} textAnchor={nachLinks ? 'end' : 'start'} className={l.k}>{l.t}</text>;
    })}
    {pfeileVon !== undefined ? werte.map((v, i) => {
      const a = x(pfeileVon), b = x(v), y = yZ(i), d = b - a;
      if (Math.abs(d) < 9) return null;
      const r = d > 0 ? 1 : -1;
      return <g key={`p${i}`} className="af-erscheint">
        <line x1={a} x2={b - r * 13} y1={y} y2={y} className="af3-abweichung" />
        <polygon points={`${b - r * 7},${y} ${b - r * 13},${y - 3.5} ${b - r * 13},${y + 3.5}`} className="af3-abweichung-spitze" />
      </g>;
    }) : null}
    {geist ? <g className="af-erscheint">
      <circle cx={x(geist.wert)} cy={yZ(geist.index)} r={5.5} className="af3-geist" />
      <line x1={x(geist.wert) + 9} x2={x(werte[geist.index]) - 9} y1={yZ(geist.index)} y2={yZ(geist.index)} className="af-fuehrung" />
    </g> : null}
    {werte.map((v, i) => <circle key={i} cx={x(v)} cy={yZ(i)} r={5.5} className="af-punkt a" />)}
    <line x1={pl - 6} x2={W - pr + 6} y1={yA} y2={yA} className="af3-brett" />
    <Marke wert={marke} min={W_.von} max={W_.bis} schritt={0.5} grossSchritt={5} vSchritt={W_.vSchritt} x={x} wertAusX={wertAusX} y={yA + 2}
      ziel={{ x: pl - 10, y: y0 - 6, breite: W - pl - pr + 20, hoehe: yA - y0 + 30 }} bearbeitbar={bearbeitbar}
      label="Drehpunkt der Wippe, deine Marke für den Mittelwert" wertText={v => `Drehpunkt bei ${de(v, 1)} Stunden`} onWert={v => setze(klemmen(v, W_.von, W_.bis))} />
    {striche.map(v => <text key={v} x={x(v)} y={yA + 36} textAnchor="middle" className="af-text">{String(v)}</text>)}
  </svg>;
}

const A3 = { MITTEL: 0, AUSREISSER: 1 };
/** Startlage des Drehpunkts in Teil 1: deutlich rechts neben dem Mittelwert. */
const START = 55;

function Wippe() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [m1, setM1] = useState(START);
  const [m2, setM2] = useState(W_.mittel);
  const [pfeile, setPfeile] = useState(false);
  const [was, setWas] = useState<Was | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const nachher = W_.werte.map((v, i) => (i === W_.ausreisser.index ? W_.ausreisser.nachher : v));
  const vonVorn = () => { setM1(START); setM2(W_.mittel); setPfeile(false); setWas(null); };

  const pruefMittel = (): Pruefung => {
    if (Math.abs(m1 - W_.mittel) <= W_.tol) return { ok: true };
    setPfeile(true);
    const l = summeAb(W_.werte, m1, 'links'), r = summeAb(W_.werte, m1, 'rechts');
    return { ok: false, hinweis: `Links deines Drehpunkts liegen die Personen zusammen ${deS(l)} Stunden entfernt, rechts ${deS(r)}. Die Wippe kippt nach ${l > r ? 'links' : 'rechts'}: Schieb den Drehpunkt in diese Richtung.` };
  };
  const pruefAusreisser = (): Pruefung => {
    if (was === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl unter dem Bild aus, was sich bewegt.' };
    if (was !== 'mittel') return { ok: false, hinweis: WAS_HINWEIS[was] };
    if (Math.abs(m2 - W_.mittelNachher) <= W_.tol) return { ok: true };
    return { ok: false, hinweis: `Deine Wahl stimmt. Der Drehpunkt liegt aber noch zu weit ${m2 < W_.mittelNachher ? 'links' : 'rechts'}.` };
  };

  const stufen: Stufe[] = [
    { titel: 'Mittelwert als Schwerpunkt',
      aufgabe: {
        auftrag: <>Jeder Punkt ist eine Person: wie viele Stunden sie pro Woche arbeitet. Stell dir jede Person als gleich schweres Gewicht an dieser Stelle auf einem Brett vor. Zieh den Drehpunkt dorthin, wo das Brett im Gleichgewicht wäre: auf den <Begriff id="mittelwert">Mittelwert</Begriff>, kurz gesagt den Schwerpunkt der Werte.<span className="af-hilfe"> Ziehen mit Maus oder Finger; mit der Tastatur Tab zur Marke, dann Pfeiltasten.</span></>,
        pruefen: pruefMittel,
        hilfe: 'Die Pfeile zeigen jetzt, wie weit jede Person von deinem Drehpunkt entfernt liegt. Im Gleichgewicht sind die Pfeile links zusammen so lang wie rechts. Schätz mit dem Auge, dann prüf. Oder rechne: alle Stunden zusammen, geteilt durch 10.',
      },
      satz: <>Der rote Strich ist der Mittelwert, {W_.mittel} Stunden. Die Pfeile sind die <Begriff id="abweichung">Abweichungen</Begriff>, kurz gesagt: wie weit jede Person vom Mittelwert entfernt liegt.</>,
      zahlen: `Alle Stunden zusammen: ${W_.summe}, geteilt durch 10 Personen ergibt ${W_.mittel}. Links sind die Abweichungen zusammen ${W_.links} Stunden lang, rechts auch ${W_.rechts}: Darum ist die Wippe hier im Gleichgewicht. Dein Drehpunkt: ${de(m1, 1)}.`,
      bild: `zehn Personen, jede in einer eigenen Zeile, als Punkt bei ihren Arbeitsstunden: ${W_.werte.join(', ')}. Unten die Achse von ${W_.von} bis ${W_.bis} Stunden als Brett einer Wippe, darunter eine Marke als Drehpunkt. Nach einem falschen Versuch führen Pfeile von deinem Drehpunkt zu jeder Person; nach dem Prüfen ein roter Strich beim Mittelwert und Pfeile von dort zu jeder Person.` },
    { titel: 'Ein Ausreißer',
      aufgabe: {
        auftrag: <>Gestrichelt steht jetzt auch der Median, {deS(W_.median)} Stunden; dein Drehpunkt steht noch beim alten Mittelwert. Die Person mit {W_.ausreisser.vorher} Stunden arbeitet ab jetzt {W_.ausreisser.nachher}: ein <Begriff id="ausreisser">Ausreißer</Begriff>, weit weg von den anderen. Was bewegt sich? Wähl unter dem Bild und zieh den Drehpunkt auf den neuen Mittelwert.</>,
        pruefen: pruefAusreisser,
        hilfe: `Die Summe der Stunden wächst um ${W_.ausreisser.nachher - W_.ausreisser.vorher}. Verteilt auf 10 Personen: Wie weit rückt der Mittelwert? Für den Median: Wer steht jetzt in der Mitte der sortierten Reihe, und hat sich ihr Wert geändert?`,
      },
      satz: <>Nur der Mittelwert wandert, von {W_.mittel} auf {W_.mittelNachher} Stunden. Der Median bleibt bei {deS(W_.medianNachher)}: In der Mitte der Reihe hat sich nichts verändert.</>,
      zahlen: <>Der Mittelwert zählt jede Stunde mit: {W_.summe + W_.ausreisser.nachher - W_.ausreisser.vorher} ÷ 10 = {W_.mittelNachher}. Bei wenigen extremen Werten beschreibt darum oft der Median das Typische ehrlicher. So zeigen Lehrbücher es: Punkte auf einer Achse, Mittelwert und Median als zwei Striche. Wie weit die Punkte typischerweise vom Mittelwert weg liegen, baust du in Sitzung 4.</>,
      bild: `dieselben zehn Personen; die Person mit ${W_.ausreisser.vorher} Stunden ist nach ${W_.ausreisser.nachher} gerückt, ihr alter Platz ist leer umrandet. Ein gestrichelter Strich beim Median, darunter die Marke als Drehpunkt; unter dem Bild die Auswahl, was sich bewegt. Nach dem Prüfen ein roter Strich beim neuen Mittelwert.` },
  ];
  const istA = stufe === A3.AUSREISSER;
  const werte = istA ? nachher : W_.werte;
  const mittel = istA ? (fertig(A3.AUSREISSER) ? W_.mittelNachher : undefined) : (fertig(A3.MITTEL) ? W_.mittel : undefined);
  const pfeileVon = !istA ? (fertig(A3.MITTEL) ? W_.mittel : pfeile ? m1 : undefined) : undefined;
  const stand = JSON.stringify([stufe, m1, m2, was]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      <WippeBild W={Math.min(W, 680)} werte={werte} marke={istA ? m2 : m1} setze={istA ? setM2 : setM1} bearbeitbar={!fertig(stufe)}
        pfeileVon={pfeileVon} mittel={mittel} median={istA ? medianVon(nachher) : undefined}
        geist={istA ? { index: W_.ausreisser.index, wert: W_.ausreisser.vorher } : undefined} />
    </div>
    {istA ? <Chips frage="Was bewegt sich durch den Ausreißer?" optionen={WAS} wert={was} setWert={setWas} aus={fertig(A3.AUSREISSER)} /> : null}
    <p className="af-achse">Arbeitsstunden pro Woche, 0 bis 90. Ein Beispiel mit zehn Personen.</p>
    <Legende eintraege={[
      [<circle cx={11} cy={8} r={5} className="af-punkt a" />, 'eine Person'],
      [<polygon points="11,2 4,15 18,15" className="af-du" />, 'dein Drehpunkt'],
      mittel !== undefined && [<line x1={11} x2={11} y1={1} y2={15} className="af-mittel" />, 'Mittelwert'],
      istA && [<line x1={11} x2={11} y1={1} y2={15} className="af3-median-linie" />, 'Median'],
      pfeileVon !== undefined && [<line x1={2} x2={20} y1={8} y2={8} className="af3-abweichung" />, fertig(A3.MITTEL) ? 'Abweichung vom Mittelwert' : 'Abstand zu deinem Drehpunkt'],
      istA && [<circle cx={11} cy={8} r={5} className="af3-geist" />, 'alter Platz der Person'],
    ]} />
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>Das Beispiel: Arbeitsstunden pro Woche von zehn Personen</caption>
        <thead><tr><th scope="col">Person</th><th scope="col">Stunden</th>{fertig(A3.MITTEL) && !istA ? <th scope="col">Abweichung vom Mittelwert</th> : null}</tr></thead>
        <tbody>{werte.map((v, i) => <tr key={i}><th scope="row">{i + 1}</th><td>{v}</td>{fertig(A3.MITTEL) && !istA ? <td>{minus(v - W_.mittel)}</td> : null}</tr>)}</tbody>
      </table>
    </details>
  </Stufen>;
}

export const BAUSTEINE: Record<string, Baustein> = {
  /** Aufgabe 1, Schritt 2: 20 Befragte einsortieren, Valid % wählen, Modus und Median wählen (konstruiertes Beispiel). */
  AnfassenAuszaehlen: () => <Auszaehlen codeSchritt={3} />,
  /** Aufgabe 2, Schritt 2: die Prozentbasis umschalten; das Balkendiagramm geht mit. */
  AnfassenBasis: () => <Basis />,
  /** Aufgabe 3, Schritt 1: die Wippe (Mittelwert, Abweichung, Ausreißer). */
  AnfassenWippe: () => <Wippe />,
  /** Übung 2, Schritt 2: ein Zähler, drei Nenner (statisch, ohne Ergebnisse), wie im Atlas in diesem Schritt. */
  DreiBasen: () => <OneNumeratorThreeBases />,
  ...BAUSTEINE_UEBUNG,
};

export function PRUEFEN(q: Question, input: string | undefined): { result: 'open' | 'right' | 'wrong'; text: string } {
  const result = judge(q, input);
  if (result === 'right') return { result, text: q.right };
  if (result === 'open') return { result, text: '' };
  return { result, text: hintFor(q as TaskQuestion, input) };
}
