// Kapitel 7: „Verfahren zum Anfassen“ in den Aufgaben (Design docs/entwicklung/spezifikationen/2026-11-25-lernpfad-anfassen-design.md).
// Jeder Teil ist eine Aufgabe: Die Studierenden setzen Mittelwerte, zeichnen den Unterschied ein, messen ihn an den Bändern, ziehen
// Stichproben, stellen Regler ein und ziehen ein Intervall. Sie prüfen selbst; nach dem ersten falschen Versuch gibt es einen Tipp,
// nach dem zweiten „Zeig es mir“ (der eigene Versuch bleibt im Bild). Erst danach kommt die Erklärung.
// Kursplan 26.11.2026 (docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md, §4): Mittelwert (K03), Band (K04), Punkte-Achse,
// Welt ohne Zusammenhang und p-Wert (K05) sind bekannt und werden nur aufgefrischt. Neu gebaut werden Standardfehler, t-Wert und
// Konfidenzintervall; die Normalverteilung bekommt im Kern ihr Wort (das Bild nach Teil 6 von Aufgabe 1).
//  - Aufgabe 1, Schritt 2 (Beispiel): ein kleines konstruiertes Beispiel mit zwei Gruppen. Sechs Teile (seit „Band in Aufgabe 1“,
//    29.11.2026, .superpowers/sdd/s7-band-in-a1/): Mittelwerte, Unterschied, dann das Band von Gruppe B von Hand (Teil 3 bis 5 aus
//    bandvonhand.tsx: eine verdeckte Person und die Freiheitsgrade, die Varianz als Durchschnittsquadrat, die Standardabweichung als
//    seine Seite), zuletzt den Unterschied in Bändern messen (die Bänder stehen da, der Pfeil wird daneben gelegt). Danach wächst darunter
//    das Lehrbuch-Bild (zwei Glockenkurven, grau beide Gruppen zusammen). Es nennt keine Zahl der echten Daten.
//  - Aufgabe 2, Schritt 1 (Signal; seit dem Kursplan ohne „Erst festlegen“): die echten Aggregate von pt03 nach Abitur (Anteile je Stufe, Mittelwerte, SD, n); Mittelwerte,
//    Pfeil und Bänder stehen da. Vier Teile: Stichproben ziehen (je 25 Befragte pro Gruppe; ein Band um zwei Drittel der Unterschiede
//    ist der Standardfehler), der Standardfehler am Regler (nur das Rauschen), der t-Wert (die gestrichelte 0 als Nullhypothese),
//    das Konfidenzintervall selbst ziehen. Alle Teile zeigen die Antworten von Aufgabe 1 und öffnen sich erst, wenn deren Fragen richtig sind.
//  - Übung 5 (Wer passt wohin?) und Übung 6 (Wann fällt die 0 hinein?) stehen im Reiter „Übungsaufgaben“; Übung 6 zeigt zum Schluss
//    die echte Stichprobe (Antworten von a2a bis a2c) und öffnet sich erst nach den Fragen von Aufgabe 2. Übung 5 hat seit dem
//    Aufgaben-Abgleich (28.11.2026) einen zweiten Teil „Über Kreuz“ mit den echten Anteilen; er öffnet sich nach den Fragen von Aufgabe 1.
// Drei weitere Aufgaben (Bericht in Übung 1, Signifikant oder groß in Übung 2, Zwischen gegen innerhalb in Übung 3) stehen in anfassen.tsx,
// Übung 7 „Die Zahl hinter t“ in bandvonhand.tsx (29.11.2026 als „Das Band von Hand“ mit vier Teilen; die ersten drei stehen jetzt
// in Aufgabe 1). Im Kern stehen außerdem A1 Teil 6 die Brücke zum z-Wert und A2 Teil 4 „die 1,97 hängt an den Freiheitsgraden“.
// Gerüst mit Aufgaben, Marken, Regler, Sperre und Breite kommen aus dem Baukasten lernpfad/react/anfassen/ (README dort), ebenso die
// wiederkehrenden Bilder: das Band (Band) und die Punkte-Achse mit dem Stichprobenziehen (PunkteAchse, useZiehen, pruefZweiVonDrei).
// Alle Zahlen: src/chapter/s07/content.ts, geprüft in content.test.ts, allbus.local.test.ts und sitzung07-zahlen.R.
// Nichts wird gespeichert; die Zeichnung gilt bis zum Neuladen.
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Baustein } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';
import {
  Band, Legende, Marke, PunkteAchse, Regler, Stufen, ZugTabelle, klemmen, mitteDer, normalDichte, pruefZweiVonDrei,
  useAufdecken, useBreite, useStatus, useZiehen, zaehleImBand, type Pruefung, type Stufe,
} from '@lernpfad/anfassen';
import {
  ANFASSEN_BEISPIEL, ANFASSEN_IN_BAENDERN, ANFASSEN_N, ANFASSEN_N_MIN, ANFASSEN_STICHPROBEN, ANFASSEN_UEBER_KREUZ, KERN_FRAGEN, PT03_ABITUR, PT03_ABITUR_STUFEN, QUESTIONS, stichprobenZiehen,
} from '@atlas/chapter/s07/content';
import { de, whole } from '@atlas/chapter/s07/format';
import { BAUSTEINE_WEITER } from './anfassen';
import { BAUSTEINE_BAND, useBandVonHand } from './bandvonhand';
import './anfassen.css';

/* ---------- Daten ---------- */

/** Die Fragen von Aufgabe 1, die der Lernpfad im Kern zeigt; ihre Antworten öffnen Aufgabe 2. */
const KERN_A1 = QUESTIONS.a1.filter(q => KERN_FRAGEN.a1.includes(q.id));

type Gruppe = { name: string; n: number; mean: number; sd: number; werte?: number[]; prozent?: number[] };

const mittel = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
const stdabw = (x: number[]) => { const m = mittel(x); return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1)); };

const BEISPIEL: Gruppe[] = [ANFASSEN_BEISPIEL.a, ANFASSEN_BEISPIEL.b].map((w, i) => ({ name: `Gruppe ${'AB'[i]}`, n: w.length, mean: mittel(w), sd: stdabw(w), werte: w }));
const ECHT: Gruppe[] = PT03_ABITUR.groups.map((g, i) => ({ name: g.label, n: g.n, mean: g.mean, sd: g.sd, prozent: PT03_ABITUR_STUFEN[i] }));
const DIFF = ECHT[1].mean - ECHT[0].mean; // 0,660: mit minus ohne Abitur, wie in Aufgabe 1
const SE_ECHT = Math.sqrt(ECHT[0].sd ** 2 / ECHT[0].n + ECHT[1].sd ** 2 / ECHT[1].n);
const SCHAETZ_N = [10, 20, 30, 50, 75, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000];
/** Gruppengröße, bei der in Aufgabe 2 der t-Wert geschätzt und das Intervall gezogen wird. */
const N_T = 100;
const T_SCHAETZ = Array.from({ length: 25 }, (_, i) => i / 2); // 0 bis 12 in halben Schritten
const UNTERSCHIEDE = Array.from({ length: 31 }, (_, i) => i / 10); // 0 bis 3 Punkte in Zehnteln
/** Kleinste Gruppengröße im Regler, bei der die 0 nicht mehr im 95-%-Konfidenzintervall liegt. */
const N_NULL = ANFASSEN_N.find(r => r.lo > 0)!.n;
/** Unterschied im Beispiel (Gruppe B minus A): die Länge des Pfeils in Teil 2 und 6. */
const DIFF_BSP = BEISPIEL[1].mean - BEISPIEL[0].mean;
/** Übung 5, Teil 2 „Über Kreuz“: Regler für den geschätzten Anteil, 0 bis 100 Prozent in Fünferschritten. */
const ANTEILE = Array.from({ length: 21 }, (_, i) => i * 5);
/** Übung 5, Teil 2: Stufen ohne Abitur (Index 0 bis 6), die über dem Mittelwert mit Abitur liegen; als Text „5, 6 und 7“. */
const KREUZ_STUFEN = PT03_ABITUR_STUFEN[0].map((_, k) => k).filter(k => k + 1 > ECHT[1].mean);
const KREUZ_TEXT = KREUZ_STUFEN.map(k => String(k + 1)).join(', ').replace(/, (\d+)$/, ' und $1');

/** Personen, deren Antwort näher am Mittelwert der anderen Gruppe liegt als am eigenen (Kennung „Gruppe-Index“). */
const UEBER_KREUZ = BEISPIEL.flatMap((g, i) => g.werte!.map((v, j) => {
  const andere = BEISPIEL[1 - i].mean;
  return Math.abs(v - andere) < Math.abs(v - g.mean) ? `${i}-${j}` : null;
})).filter((k): k is string => !!k);

/** Tastatur für SVG-Knöpfe (Personen): Enter und Leertaste lösen aus. */
const tasteKnopf = (f: () => void) => (e: KeyboardEvent<SVGGElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };

/** Doppelpfeil zwischen zwei x-Werten mit Beschriftung darunter (Unterschied der Mittelwerte). */
function Abstand({ x1, x2, y, text, links, rechts }: { x1: number; x2: number; y: number; text: string; links: number; rechts: number }) {
  const l = Math.min(x1, x2), r = Math.max(x1, x2);
  return <g className="af-erscheint">
    <line x1={l + 2} x2={r - 2} y1={y} y2={y} className="af-pfeil" />
    <polygon points={`${l},${y} ${l + 7},${y - 4.5} ${l + 7},${y + 4.5}`} className="af-pfeilspitze" />
    <polygon points={`${r},${y} ${r - 7},${y - 4.5} ${r - 7},${y + 4.5}`} className="af-pfeilspitze" />
    {text ? <text x={klemmen((l + r) / 2, links + 70, rechts - 70)} y={y + 24} textAnchor="middle" className="af-text fett">{text}</text> : null}
  </g>;
}

/** Wahl unter einem Bild: native Radios, nach dem Prüfen gesperrt mit der eigenen Wahl. */
function Wahl({ name, frage, optionen, wahl, setWahl, fertig }: { name: string; frage: string; optionen: [string, string][]; wahl: string | null; setWahl: (k: string) => void; fertig: boolean }) {
  return <fieldset className="af-wahl" disabled={fertig}>
    <legend>{frage}</legend>
    {optionen.map(([k, text]) => <label key={k}><input type="radio" name={name} value={k} checked={wahl === k} onChange={() => setWahl(k)} />{text}</label>)}
  </fieldset>;
}

/* ---------- Bild: zwei Gruppen auf der Skala 1 bis 7 ---------- */

type Zeige = { werte: boolean; mittel: boolean; abstand: boolean; band: boolean; ueberlapp: boolean };
/** Eigene Marken in einer Reihe: Werte je Gruppe (Mittelwert) oder [von, bis] für den Pfeil. */
type Marken = { werte: number[]; bearbeitbar: boolean; setze?: (i: number, v: number) => void };
/** Der Pfeil zum Messen in der Zeile von Gruppe A: fester Länge, der Anfang wird gezogen. */
type MessPfeil = { start: number; laenge: number; bearbeitbar: boolean; setze?: (v: number) => void };
/** Personen antippen: Kennungen „Gruppe-Index“; `richtig` hebt nach dem Prüfen die gesuchten hervor. */
type Wahlen = { gewaehlt: string[]; umschalten?: (id: string) => void; richtig?: string[] };
/** Balken der ersten Gruppe antippen (Stufen-Index 0 bis 6); `linie` verlängert den Mittelwert der zweiten Gruppe gestrichelt nach oben (Übung 5, Teil 2). */
type BalkenWahl = { gewaehlt: number[]; umschalten?: (k: number) => void; richtig?: number[]; linie: number };
function GruppenBild({ W, gruppen, dm, zeige, mittelMarken, pfeilMarken, messPfeil, wahl, balkenWahl }: {
  W: number; gruppen: Gruppe[]; dm: number; zeige: Zeige;
  mittelMarken?: Marken; pfeilMarken?: Marken; messPfeil?: MessPfeil; wahl?: Wahlen; balkenWahl?: BalkenWahl;
}) {
  const muster = useId().replace(/:/g, '');
  const pl = 16, pr = 16, inner = W - pl - pr, unit = inner / 7;
  const x = (v: number) => pl + (v - 0.5) * unit;
  const wertAusX = (px: number) => 0.5 + (px - pl) / unit;
  const plotH = 74, labelH = 24, griffH = mittelMarken || messPfeil ? 30 : 6, rowH = labelH + plotH + griffH;
  const rowTop = (i: number) => 4 + i * (rowH + 8);
  const py0 = (i: number) => rowTop(i) + labelH, py1 = (i: number) => py0(i) + plotH;
  const pfeilZeile = zeige.abstand || !!pfeilMarken;
  const yD = rowTop(1) + rowH + 2, dH = pfeilZeile ? (pfeilMarken ? 56 : 42) : 0, yA = yD + dH + 6, H = yA + 24;
  const r = klemmen(unit / 5.2, 4.5, 8);
  const schmal = W < 440;

  if (W < 120) return null;
  const [g0, g1] = gruppen;
  const lo = Math.max(g0.mean - g0.sd, g1.mean - g1.sd), hi = Math.min(g0.mean + g0.sd, g1.mean + g1.sd);
  const ziehbar = !!(mittelMarken?.bearbeitbar || pfeilMarken?.bearbeitbar || messPfeil?.bearbeitbar);
  const interaktiv = ziehbar || !!wahl?.umschalten || !!balkenWahl?.umschalten;
  const pv = pfeilMarken?.werte;
  // Der Pfeil zum Messen liegt oben in der Zeile von Gruppe A, über den gestapelten Punkten.
  const yMess = py0(0) + 9;

  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${ziehbar ? ' zieht' : ''}`}
    {...(interaktiv ? { role: 'group', 'aria-label': wahl?.umschalten ? 'Personen antippen: Kreise Gruppe A, Quadrate Gruppe B' : balkenWahl?.umschalten ? `Balken antippen: ${g0.name}` : 'Marken einzeichnen' } : { 'aria-hidden': true, focusable: false })}>
    <defs>
      <pattern id={`${muster}-s`} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={7} height={7} className="af-schraffur-grund" /><line x1={0} y1={0} x2={0} y2={7} className="af-schraffur" />
      </pattern>
    </defs>
    {/* Hilfslinien 1 bis 7 */}
    {[1, 2, 3, 4, 5, 6, 7].map(v => <line key={v} x1={x(v)} x2={x(v)} y1={py0(0) - 2} y2={yA} className="af-gitter" />)}
    {zeige.ueberlapp && hi > lo ? <rect x={x(lo)} width={x(hi) - x(lo)} y={py0(0) - 2} height={py1(1) - py0(0) + 2} fill={`url(#${muster}-s)`} className="af-ueberlapp af-erscheint" /> : null}
    {gruppen.map((g, i) => {
      const k = i === 0 ? 'a' : 'b';
      const gestapelt: Record<number, number> = {};
      return <g key={g.name}>
        <text x={pl} y={rowTop(i) + 16} className="af-text fett">{schmal ? g.name : `${g.name}, ${whole(g.n)} Befragte${g.prozent ? ' (gewichtet)' : ''}`}</text>
        {zeige.mittel ? <text x={W - pr} y={rowTop(i) + 16} textAnchor="end" className="af-text">{`Mittelwert ${de(g.mean, dm)}${zeige.band ? ` ± ${de(g.sd, 2)}` : ''}`}</text> : null}
        {zeige.band ? <Band x={x} mitte={g.mean} halb={g.sd} oben={py0(i) - 2} unten={py1(i)} klasse={`af-band ${k} af-erscheint`} /> : null}
        {zeige.werte && g.werte ? g.werte.map((v, j) => {
          const stufe = gestapelt[v] ?? 0; gestapelt[v] = stufe + 1;
          const cx = x(v), cy = py1(i) - r - 1 - stufe * (2 * r + 2);
          const id = `${i}-${j}`, an = wahl?.gewaehlt.includes(id), treffer = wahl?.richtig?.includes(id);
          const form = i === 0
            ? <circle cx={cx} cy={cy} r={r} className="af-punkt a af-erscheint" />
            : <rect x={cx - r * 0.9} y={cy - r * 0.9} width={r * 1.8} height={r * 1.8} rx={1.5} className="af-punkt b af-erscheint" />;
          const ring = <>
            {treffer ? <circle cx={cx} cy={cy} r={r + 5} className="k7-treffer" /> : null}
            {an ? <circle cx={cx} cy={cy} r={r + 2.5} className="k7-gewaehlt" /> : null}
          </>;
          return wahl?.umschalten
            ? <g key={j} role="button" tabIndex={0} aria-pressed={!!an} className="k7-person"
                aria-label={`${g.name}, Person mit Antwort ${v}`} onClick={() => wahl.umschalten!(id)} onKeyDown={tasteKnopf(() => wahl.umschalten!(id))}>
                <circle cx={cx} cy={cy} r={r + 4} className="k7-person-ziel" />{form}{ring}
              </g>
            : <g key={j}>{form}{ring}</g>;
        }) : null}
        {zeige.werte && g.prozent ? g.prozent.map((p, j) => {
          const h = p / 32 * (plotH - 4), bx = x(j + 1) - unit * 0.34;
          const bw = i === 0 ? balkenWahl : undefined, an = bw?.gewaehlt.includes(j), treffer = bw?.richtig?.includes(j);
          const inhalt = <>
            {treffer ? <rect x={bx - 4} y={py1(i) - h - 4} width={unit * 0.68 + 8} height={h + 4} rx={3} className="k7-treffer" /> : null}
            <rect x={bx} y={py1(i) - h} width={unit * 0.68} height={h} className={`af-balken ${k}`} />
            {an ? <rect x={bx - 2} y={py1(i) - h - 2} width={unit * 0.68 + 4} height={h + 2} className="k7-gewaehlt" /> : null}
            {unit >= 34 ? <text x={x(j + 1)} y={py1(i) - h - (an || treffer ? 8 : 3)} textAnchor="middle" className="af-text klein">{`${Math.round(p)} %`}</text> : null}
          </>;
          return bw?.umschalten
            ? <g key={j} role="button" tabIndex={0} aria-pressed={!!an} className="k7-person af-erscheint" aria-label={`${g.name}, Stufe ${j + 1}: ${de(p, 1)} %`}
                onClick={() => bw.umschalten!(j)} onKeyDown={tasteKnopf(() => bw.umschalten!(j))}>
                <rect x={x(j + 1) - unit / 2 + 1} y={py0(i)} width={unit - 2} height={plotH} className="k7-person-ziel" />{inhalt}
              </g>
            : <g key={j} className="af-erscheint">{inhalt}</g>;
        }) : null}
        <line x1={x(0.5)} x2={x(7.5)} y1={py1(i)} y2={py1(i)} className="af-grundlinie" />
        {zeige.mittel ? <line x1={x(g.mean)} x2={x(g.mean)} y1={py0(i) - 4} y2={py1(i) + 3} className="af-mittel af-erscheint" /> : null}
        {mittelMarken ? <Marke wert={mittelMarken.werte[i]} min={1} max={7} x={x} wertAusX={wertAusX} y={py1(i) + 5} linieVon={py0(i)}
          ziel={{ x: pl - 8, y: py0(i), breite: inner + 16, hoehe: plotH + griffH }} bearbeitbar={mittelMarken.bearbeitbar} vSchritt={0.1}
          label={`Dein Mittelwert, ${g.name}`} wertText={v => `${g.name}: ${de(v, 1)}`} onWert={v => mittelMarken.setze?.(i, v)} /> : null}
      </g>;
    })}
    {balkenWahl ? <line x1={x(balkenWahl.linie)} x2={x(balkenWahl.linie)} y1={py0(0) - 4} y2={py1(1)} className="k7-linie" /> : null}
    {messPfeil ? <g>
      <line x1={x(messPfeil.start) + 2} x2={x(messPfeil.start + messPfeil.laenge) - 2} y1={yMess} y2={yMess} className="k7-mess-pfeil" />
      <polygon points={`${x(messPfeil.start)},${yMess} ${x(messPfeil.start) + 7},${yMess - 4.5} ${x(messPfeil.start) + 7},${yMess + 4.5}`} className="k7-mess-spitze" />
      <polygon points={`${x(messPfeil.start + messPfeil.laenge)},${yMess} ${x(messPfeil.start + messPfeil.laenge) - 7},${yMess - 4.5} ${x(messPfeil.start + messPfeil.laenge) - 7},${yMess + 4.5}`} className="k7-mess-spitze" />
      <Marke wert={messPfeil.start} min={0.5} max={7.5 - messPfeil.laenge} x={x} wertAusX={wertAusX} y={py1(0) + 5} linieVon={yMess}
        ziel={{ x: pl - 8, y: py0(0), breite: inner + 16, hoehe: plotH + griffH }} bearbeitbar={messPfeil.bearbeitbar} vSchritt={0.1}
        label="Anfang deines Pfeils in der Zeile von Gruppe A" wertText={v => `Pfeil von ${de(v, 1)} bis ${de(v + messPfeil.laenge, 1)}`} onWert={v => messPfeil.setze?.(v)} />
    </g> : null}
    {zeige.abstand ? <>
      <line x1={x(g0.mean)} x2={x(g0.mean)} y1={py1(0) + 3} y2={yD + 18} className="af-fuehrung af-erscheint" />
      <line x1={x(g1.mean)} x2={x(g1.mean)} y1={py1(1) + 3} y2={yD + 18} className="af-fuehrung af-erscheint" />
      <Abstand x1={x(g0.mean)} x2={x(g1.mean)} y={yD + 12} text={`Unterschied ${de(Math.abs(g1.mean - g0.mean), dm)} Punkte`} links={pl} rechts={W - pr} />
    </> : null}
    {pv ? <>
      <line x1={x(pv[0])} x2={x(pv[1])} y1={yD + 30} y2={yD + 30} className="k7-dein-pfeil" />
      {[0, 1].map(k => {
        const mitte = (x(pv[0]) + x(pv[1])) / 2, links = k === 0 ? pv[0] <= pv[1] : pv[1] < pv[0];
        return <Marke key={k} wert={pv[k]} min={0.5} max={7.5} x={x} wertAusX={wertAusX} y={yD + 32}
          ziel={links ? { x: pl - 8, y: yD + 6, breite: mitte - pl + 8, hoehe: 48 } : { x: mitte, y: yD + 6, breite: W - pr + 8 - mitte, hoehe: 48 }}
          bearbeitbar={pfeilMarken!.bearbeitbar} vSchritt={0.1} label={`${k === 0 ? 'Erstes' : 'Zweites'} Ende deines Pfeils`}
          wertText={v => `Pfeilende bei ${de(v, 1)}`} onWert={v => pfeilMarken!.setze?.(k, v)} />;
      })}
    </> : null}
    <line x1={pl} x2={W - pr} y1={yA} y2={yA} className="af-achsenlinie" />
    {[1, 2, 3, 4, 5, 6, 7].map(v => <text key={v} x={x(v)} y={yA + 17} textAnchor="middle" className="af-text">{String(v)}</text>)}
  </svg>;
}

function GruppenLegende({ zeige, punkte, mittelMarken, pfeilMarken, messPfeil, wahl, linie }: {
  zeige: Zeige; punkte: boolean; mittelMarken?: boolean; pfeilMarken?: boolean; messPfeil?: boolean; wahl?: boolean; linie?: string;
}) {
  return <Legende eintraege={[
    zeige.werte && (punkte
      ? [<><circle cx={6} cy={8} r={5} className="af-punkt a" /><rect x={12} y={3.5} width={9} height={9} className="af-punkt b" /></>, 'eine Person (Kreis: A, Quadrat: B)']
      : [<><rect x={2} y={4} width={8} height={12} className="af-balken a" /><rect x={12} y={1} width={8} height={15} className="af-balken b" /></>, 'Prozent je Stufe']),
    zeige.mittel && [<line x1={11} x2={11} y1={1} y2={15} className="af-mittel" />, 'Mittelwert'],
    !!mittelMarken && [<polygon points="11,1 3,15 19,15" className="af-du" />, 'dein Mittelwert'],
    !!pfeilMarken && [<line x1={2} x2={20} y1={8} y2={8} className="k7-dein-pfeil" />, 'dein Pfeil'],
    !!messPfeil && [<><line x1={2} x2={20} y1={8} y2={8} className="k7-mess-pfeil" /><polygon points="11,10 5,16 17,16" className="af-du" /></>, 'dein Pfeil zum Messen, so lang wie der Unterschied'],
    zeige.band && [<rect x={1} y={2} width={20} height={12} className="af-band a" />, 'Mittelwert ± eine Standardabweichung'],
    !!linie && [<line x1={11} x2={11} y1={1} y2={15} className="k7-linie" />, linie],
    !!wahl && [punkte ? <circle cx={11} cy={8} r={6} className="k7-gewaehlt" /> : <rect x={4} y={3} width={14} height={12} className="k7-gewaehlt" />, 'von dir angetippt'],
    zeige.ueberlapp && [<rect x={1} y={2} width={20} height={12} className="af-ueberlapp af-legende-schraffur" />, 'Überlappung der Bänder'],
  ]} />;
}

/* ---------- Klassische Darstellung: zwei Glockenkurven, grau dahinter beide Gruppen zusammen ---------- */

/**
 * Lehrbuch-Bild: Jede Gruppe als Normalverteilung mit ihrem Mittelwert und ihrer Standardabweichung, gewichtet mit ihrem Anteil
 * an allen (so liegen beide Glocken in der grauen Fläche für beide Gruppen zusammen, ihrer Summe). Mittelwerte als Striche, ihr Abstand
 * als Pfeil, gestrichelt das Ende der Skala bei 1 und 7: Das Modell reicht darüber hinaus. Die Antworten stehen blass darunter,
 * im selben Maßstab wie die Kurven (Anteil der Gruppe an allen × Anteil je Stufe), damit man sieht, woraus die Kurven entstehen.
 */
function GlockenBild({ W, gruppen, dm }: { W: number; gruppen: Gruppe[]; dm: number }) {
  if (W < 120) return null;
  const pl = 16, pr = 16, inner = W - pl - pr, von = -0.5, bis = 8.5;
  const x = (v: number) => pl + (v - von) / (bis - von) * inner;
  const unit = inner / (bis - von);
  const nAlle = gruppen.reduce((s, g) => s + g.n, 0);
  const teil = (g: Gruppe, v: number) => g.n / nAlle * normalDichte(v, g.mean, g.sd);
  const gesamt = (v: number) => gruppen.reduce((s, g) => s + teil(g, v), 0);
  const punkte = Array.from({ length: 161 }, (_, i) => von + (bis - von) * i / 160);
  const anteile = (g: Gruppe) => g.prozent
    ? g.prozent.map(p => p / 100)
    : [1, 2, 3, 4, 5, 6, 7].map(k => (g.werte ?? []).filter(w => w === k).length / g.n);
  const saeule = (g: Gruppe, k: number) => g.n / nAlle * anteile(g)[k];
  const hoch = Math.max(...punkte.map(gesamt), ...gruppen.flatMap(g => anteile(g).map((_, k) => saeule(g, k))));
  const yTop = 44, plotH = 150, yBasis = yTop + plotH, H = yBasis + 26;
  const y = (d: number) => yBasis - d / hoch * (plotH - 6);
  const flaeche = (f: (v: number) => number) => `M${x(von)},${yBasis} ` + punkte.map(v => `L${x(v).toFixed(1)},${y(f(v)).toFixed(1)}`).join(' ') + ` L${x(bis)},${yBasis} Z`;
  const [g0, g1] = gruppen;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <path d={flaeche(gesamt)} className="af-gesamt af-erscheint" />
    {gruppen.map((g, i) => anteile(g).map((_, k) => {
      const h = yBasis - y(saeule(g, k)), b = unit * 0.3;
      return <rect key={`${i}-${k}`} x={x(k + 1) + (i === 0 ? -b - 1 : 1)} y={yBasis - h} width={b} height={h} className={`af-balken ${i === 0 ? 'a' : 'b'} k7-blass`} />;
    }))}
    {gruppen.map((g, i) => <path key={g.name} d={flaeche(v => teil(g, v))} className={`af-glocke ${i === 0 ? 'a' : 'b'} af-erscheint`} />)}
    {[1, 7].map(v => <line key={v} x1={x(v)} x2={x(v)} y1={yTop - 4} y2={yBasis} className="af-skalenende" />)}
    {gruppen.map(g => <line key={g.name} x1={x(g.mean)} x2={x(g.mean)} y1={yBasis} y2={y(teil(g, g.mean))} className="af-mittel af-erscheint" />)}
    {gruppen.map(g => <line key={g.name} x1={x(g.mean)} x2={x(g.mean)} y1={y(teil(g, g.mean))} y2={yTop - 18} className="af-fuehrung af-erscheint" />)}
    <Abstand x1={x(g0.mean)} x2={x(g1.mean)} y={yTop - 24} text="" links={pl} rechts={W - pr} />
    <text x={klemmen((x(g0.mean) + x(g1.mean)) / 2, pl + 70, W - pr - 70)} y={14} textAnchor="middle" className="af-text fett">{`Unterschied ${de(Math.abs(g1.mean - g0.mean), dm)} Punkte`}</text>
    <line x1={pl} x2={W - pr} y1={yBasis} y2={yBasis} className="af-achsenlinie" />
    {[1, 2, 3, 4, 5, 6, 7].map(v => <text key={v} x={x(v)} y={yBasis + 17} textAnchor="middle" className="af-text">{String(v)}</text>)}
  </svg>;
}

function GlockenLegende({ namen }: { namen: [string, string] }) {
  const glocke = "M1,15 C7,15 7,2 11,2 C15,2 15,15 21,15";
  return <Legende eintraege={[
    [<rect x={1} y={2} width={20} height={12} className="af-gesamt" />, 'beide Gruppen zusammen'],
    [<><rect x={2} y={6} width={8} height={10} className="af-balken a k7-blass" /><rect x={12} y={3} width={8} height={13} className="af-balken b k7-blass" /></>, 'die Antworten (blass)'],
    [<path d={glocke} className="af-glocke a" />, namen[0]],
    [<path d={glocke} className="af-glocke b" />, namen[1]],
    [<line x1={11} x2={11} y1={1} y2={15} className="af-mittel" />, 'Mittelwert'],
    [<line x1={11} x2={11} y1={1} y2={15} className="af-skalenende" />, 'Ende der Skala (1 und 7)'],
  ]} />;
}

/* ---------- Bild: Signal und Rauschen (Aufgabe 2 und Übung 6) ---------- */

/**
 * Signal (Unterschied als Balken ab 0), darunter das Rauschen (ein Standardfehler, nach dem t-Wert hintereinander gelegt).
 * `klammer`: der Unterschied ± 1 Standardfehler als Klammer (nur beim Intervall, als halbe Breite des Intervalls).
 * `ki`: das 95-%-Konfidenzintervall; Enden außerhalb der Achse werden abgeschnitten und mit einer Spitze markiert. Liegt die 0 darin,
 * ist es gestrichelt und grau (nicht nur an der Farbe erkennbar). `kiMarken`: die Enden eines eigenen Intervalls zum Ziehen.
 */
function SignalBild({ W, se, t, zaehlen, klammer = false, ki, kiMarken }: { W: number; se: number; t: number; zaehlen: boolean; klammer?: boolean; ki?: [number, number]; kiMarken?: Marken }) {
  const pl = 16, pr = 16, inner = W - pl - pr, a = -0.25, b = 1.5;
  const x = (v: number) => pl + (v - a) / (b - a) * inner;
  const wertAusX = (px: number) => a + (px - pl) / inner * (b - a);
  const kiZeile = !!ki || !!kiMarken;
  const ySig = 22, bh = 14, yW = ySig + bh + 8, yUnter = klammer ? yW + 8 : ySig + bh;
  const yKi = kiZeile ? yUnter + 26 : 0, yRau = kiZeile ? yKi + (kiMarken ? 52 : 36) : yUnter + 30, yAx = yRau + 32, H = yAx + 24;
  const stuecke = zaehlen ? Math.max(1, Math.ceil(DIFF / se - 1e-9)) : 1;
  const kurz = W < 420;
  if (W < 120) return null;
  const drin = !!ki && ki[0] <= 0 && ki[1] >= 0;
  const kv = ki ? [Math.max(ki[0], a), Math.min(ki[1], b)] : null;
  const km = kiMarken?.werte;
  const ziehbar = !!kiMarken?.bearbeitbar;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${ziehbar ? ' zieht' : ''}`}
    {...(ziehbar ? { role: 'group', 'aria-label': 'Enden des Intervalls einzeichnen' } : { 'aria-hidden': true, focusable: false })}>
    <line x1={x(0)} x2={x(0)} y1={6} y2={yAx} className="af-null" />
    {zaehlen ? <line x1={x(DIFF)} x2={x(DIFF)} y1={ySig + bh} y2={yRau + bh + 4} className="af-fuehrung" /> : null}
    <text x={pl} y={ySig - 6} className="af-text fett">{`Signal: Unterschied ${de(DIFF, 2)}${kurz ? '' : ' Punkte'}`}</text>
    <rect x={x(0)} y={ySig} width={x(DIFF) - x(0)} height={bh} className="af-signal" />
    {/* Klammer: der Unterschied ± 1 Standardfehler, knapp unter dem Signalbalken (nur beim Intervall) */}
    {klammer ? <g className="af-erscheint" key={`w${se}`}>
      <line x1={x(DIFF - se)} x2={x(DIFF + se)} y1={yW} y2={yW} className="af-wackeln" />
      <line x1={x(DIFF - se)} x2={x(DIFF - se)} y1={yW - 5} y2={yW + 5} className="af-wackeln" />
      <line x1={x(DIFF + se)} x2={x(DIFF + se)} y1={yW - 5} y2={yW + 5} className="af-wackeln" />
      {(() => {
        const label = kurz ? '± SE' : '± 1 Standardfehler', breite = label.length * 6.6;
        const rechts = x(Math.min(DIFF + se, b)) + 6;
        return rechts + breite <= W - pr
          ? <text x={rechts} y={yW + 4} className="af-text">{label}</text>
          : <text x={x(Math.max(DIFF - se, a)) - 6} y={yW + 4} textAnchor="end" className="af-text">{x(Math.max(DIFF - se, a)) - 6 - breite >= pl ? label : ''}</text>;
      })()}
    </g> : null}
    {ki && kv ? <g className="af-erscheint" key={`k${ki.join()}`}>
      <text x={pl} y={yKi - 10} className="af-text fett">{`${kurz ? '95-%-KI' : '95-%-Konfidenzintervall'}: ${de(ki[0], 2)} bis ${de(ki[1], 2)}`}</text>
      <line x1={x(kv[0])} x2={x(kv[1])} y1={yKi} y2={yKi} className={`af-ki${drin ? ' k7-null-drin' : ''}`} />
      {ki[0] >= a
        ? <line x1={x(ki[0])} x2={x(ki[0])} y1={yKi - 6} y2={yKi + 6} className={`af-ki${drin ? ' k7-null-drin' : ''}`} />
        : <polygon points={`${x(a)},${yKi} ${x(a) + 8},${yKi - 5} ${x(a) + 8},${yKi + 5}`} className="k7-ki-spitze" />}
      {ki[1] <= b
        ? <line x1={x(ki[1])} x2={x(ki[1])} y1={yKi - 6} y2={yKi + 6} className={`af-ki${drin ? ' k7-null-drin' : ''}`} />
        : <polygon points={`${x(b)},${yKi} ${x(b) - 8},${yKi - 5} ${x(b) - 8},${yKi + 5}`} className="k7-ki-spitze" />}
    </g> : null}
    {km ? <>
      {!ki ? <text x={pl} y={yKi - 10} className="af-text fett">Dein Intervall</text> : null}
      <line x1={x(km[0])} x2={x(km[1])} y1={yKi + (ki ? 8 : 0)} y2={yKi + (ki ? 8 : 0)} className="k7-dein-pfeil" />
      {[0, 1].map(k => {
        const mitte = (x(km[0]) + x(km[1])) / 2, links = k === 0 ? km[0] <= km[1] : km[1] < km[0];
        return <Marke key={k} wert={km[k]} min={a} max={b} schritt={0.01} grossSchritt={0.1} vSchritt={0.05} x={x} wertAusX={wertAusX} y={yKi + 10}
          ziel={links ? { x: pl - 8, y: yKi - 22, breite: mitte - pl + 8, hoehe: 52 } : { x: mitte, y: yKi - 22, breite: W - pr + 8 - mitte, hoehe: 52 }}
          bearbeitbar={kiMarken!.bearbeitbar} label={`${k === 0 ? 'Linkes' : 'Rechtes'} Ende deines Intervalls`}
          wertText={v => `Ende bei ${de(v, 2)} Punkten`} onWert={v => kiMarken!.setze?.(k, v)} />;
      })}
    </> : null}
    <text x={pl} y={yRau - 6} className="af-text fett">{!zaehlen ? 'Rauschen: ein Standardfehler' : t < 1 ? 'Standardfehler: länger als das Signal' : `Standardfehler ${de(t, 1)}-mal${kurz ? '' : ' hintereinander'}`}</text>
    {Array.from({ length: stuecke }, (_, k) => <rect key={k} x={x(k * se)} y={yRau} width={Math.max(0, Math.min(x((k + 1) * se), x(b)) - x(k * se))} height={bh} className={`af-rauschen${k % 2 ? ' alt' : ''} af-erscheint`} />)}
    <line x1={pl} x2={W - pr} y1={yAx} y2={yAx} className="af-achsenlinie" />
    {[0, 0.5, 1, 1.5].map(v => <text key={v} x={x(v)} y={yAx + 17} textAnchor="middle" className="af-text">{v === 0 ? '0' : de(v, v % 1 ? 1 : 0)}</text>)}
  </svg>;
}

function SignalLegende({ ki, dein, klammer = false }: { ki: boolean; dein?: boolean; klammer?: boolean }) {
  return <Legende eintraege={[
    [<rect x={1} y={3} width={20} height={10} className="af-signal" />, 'Signal: Unterschied der Mittelwerte'],
    klammer && [<><line x1={2} x2={20} y1={8} y2={8} className="af-wackeln" /><line x1={2} x2={2} y1={3} y2={13} className="af-wackeln" /><line x1={20} x2={20} y1={3} y2={13} className="af-wackeln" /></>, 'Klammer: Unterschied ± 1 Standardfehler'],
    [<rect x={1} y={3} width={20} height={10} className="af-rauschen" />, 'Rauschen: 1 Standardfehler'],
    !!dein && [<><line x1={2} x2={20} y1={8} y2={8} className="k7-dein-pfeil" /><polygon points="6,8 2,15 10,15" className="af-du" /></>, 'dein Intervall'],
    ki && [<><line x1={2} x2={20} y1={8} y2={8} className="af-ki" /><line x1={2} x2={2} y1={2} y2={14} className="af-ki" /><line x1={20} x2={20} y1={2} y2={14} className="af-ki" /></>, '95-%-Konfidenzintervall (gestrichelt und grau, wenn die 0 darin liegt)'],
    [<line x1={11} x2={11} y1={1} y2={15} className="af-null" />, 'die 0: kein Unterschied (die Nullhypothese)'],
  ]} />;
}

/* ---------- Punkte-Achse: Unterschiede vieler Stichproben (nur Aufgabe 2; Bild und Knöpfe aus dem Baukasten) ---------- */

/** Alle Stichproben des Teils in fester Folge (fester Startwert, geprüft in content.test.ts); gezogen wird nur, was schon gezeigt ist. */
const ZUEGE = stichprobenZiehen();
const ZUG_DIFF = ZUEGE.map(z => z.diff);
const ZUG = ANFASSEN_STICHPROBEN;
/** Achse des Punktbilds in Punkten (mit minus ohne Abitur); alle Unterschiede liegen darin (content.test.ts). */
const ZUG_VON = -1, ZUG_BIS = 2;
const ZUG_STRICHE = [-1, -0.5, 0, 0.5, 1, 1.5, 2];
/** Halbe Breite des Bands zu Beginn: deutlich zu schmal. */
const BAND_START = 0.15;
/** Ab so vielen einzeln gezogenen Stichproben gibt es „40 auf einmal“. */
const ZUG_EINZELN = 10;

/** Unterschied als Text; −0,00 wird zu 0,00. */
const deDiff = (v: number) => de(Math.abs(v) < 1e-9 ? 0 : v, 2);
/** Mitte (Mittelwert) der ersten k gezogenen Unterschiede; vor dem ersten Zug der echte Unterschied. */
const mitteVon = (k: number) => mitteDer(ZUG_DIFF, k, DIFF);
/** Wie viele der ersten k Unterschiede liegen im Band Mitte ± w? */
const imZugBand = (k: number, mitte: number, w: number) => zaehleImBand(ZUG_DIFF.slice(0, k), mitte, w);
/** Ansage einer Stichprobe (Index i) nach dem Ziehen. */
const zugText = (i: number) => `ohne Abitur ${de(ZUEGE[i].ohne, 2)}, mit Abitur ${de(ZUEGE[i].mit, 2)}, Unterschied ${deDiff(ZUEGE[i].diff)}`;

/* ---------- Prüfungen ---------- */

/** Mittelwert-Marken: je Gruppe höchstens `tol` daneben; sonst sagt der Hinweis, in welche Richtung es nicht passt. */
function pruefMittel(werte: number[], gruppen: Gruppe[], tol: number): Pruefung {
  const daneben = gruppen.map((g, i) => ({ g, d: werte[i] - g.mean })).filter(e => Math.abs(e.d) > tol);
  if (!daneben.length) return { ok: true };
  return { ok: false, hinweis: daneben.map(e => `${e.g.name}: deine Marke liegt zu weit ${e.d > 0 ? 'rechts' : 'links'}.`).join(' ') };
}

const tausche = <T,>(f: (u: (alt: T[]) => T[]) => void) => (i: number, v: T) => f(alt => alt.map((x, k) => (k === i ? v : x)));

/* ---------- Aufgabe 1: kleines Beispiel ---------- */

// Teile: 0 Mittelwerte setzen (Auffrischung: Wippe aus Sitzung 3), 1 Unterschied als Pfeil einzeichnen und benennen,
// 2 bis 4 das Band von Gruppe B von Hand (useBandVonHand aus bandvonhand.tsx: verdeckte Person, Varianz, Standardabweichung; eigenes
// Bild statt GruppenBild, eigener Zustand, den „Von vorn“ mit zurücksetzt), 5 Miss den Unterschied in Bändern (die Bänder stehen da; den
// Pfeil an den Mittelwert von A legen und wählen, wie viele Standardabweichungen er lang ist). Nach Teil 6 wächst darunter das
// Lehrbuch-Bild mit zwei Normalverteilungen. „Werte als Tabelle“ steht nur bei den Teilen mit GruppenBild: In Teil 3 verriete die
// Liste von Gruppe B die verdeckte Person; Teil 3 bis 5 haben eigene Textfassungen, Live-Zeilen und eine Tabelle.
const A1 = { MITTEL: 0, PFEIL: 1, VERDECKT: 2, VARIANZ: 3, SEITE: 4, BAENDER: 5 };
const B = ANFASSEN_IN_BAENDERN;
/** Anfang des Pfeils zum Messen: links von Gruppe A, damit er erst gelegt werden muss. */
const MESS_START = 0.7;

function Beispiel() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [mw, setMw] = useState([4, 4]);
  const [pfeil, setPfeil] = useState([2, 6]);
  const [pfeilWert, setPfeilWert] = useState(0); // Index in UNTERSCHIEDE
  const [mess, setMess] = useState(MESS_START);
  const [laengeWahl, setLaengeWahl] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const [a, b] = BEISPIEL;
  const band = useBandVonHand(status, A1.VERDECKT);
  const fertig = (i: number) => !!status[i];
  const vonVorn = () => { setMw([4, 4]); setPfeil([2, 6]); setPfeilWert(0); setMess(MESS_START); setLaengeWahl(null); band.vonVorn(); };
  const summe = (g: Gruppe) => g.werte!.reduce((s, v) => s + v, 0);
  const liste = (g: Gruppe) => g.werte!.join(', ');

  const stufen: Stufe[] = [
    { titel: 'Die Mittelwerte',
      aufgabe: {
        auftrag: <>Jeder Punkt ist eine Person: ihr Vertrauen in den Bundestag von 1 bis 7. Zieh unter jeder Gruppe die Marke auf ihren <Begriff id="mittelwert">Mittelwert</Begriff>, den Schwerpunkt, wie bei der Wippe aus Sitzung 3.<span className="af-hilfe"> Ziehen mit Maus oder Finger; mit der Tastatur Tab zur Marke, dann Pfeiltasten.</span></>,
        pruefen: () => pruefMittel(mw, BEISPIEL, 0.25),
        hilfe: 'Wo wäre die Wippe im Gleichgewicht? Links und rechts der Marke sollen die Abstände zusammen gleich lang sein. Oder rechne: alle Antworten zusammen, geteilt durch die Zahl der Personen.',
      },
      satz: 'Der rote Strich zeigt den Mittelwert: alle Antworten zusammengezählt und durch die Zahl der Personen geteilt. Dort ist die Wippe im Gleichgewicht.',
      zahlen: `Gruppe A: ${summe(a)} ÷ ${a.n} = ${de(a.mean, 1)}. Gruppe B: ${summe(b)} ÷ ${b.n} = ${de(b.mean, 1)}. Deine Marken: ${de(mw[0], 1)} und ${de(mw[1], 1)}.`,
      bild: `Gruppe A als Kreise bei ${liste(a)}. Gruppe B als Quadrate bei ${liste(b)}. Unter jeder Gruppe eine Marke für deinen Mittelwert; nach dem Prüfen rote Striche bei den Mittelwerten.` },
    { titel: 'Der Unterschied',
      aufgabe: {
        auftrag: 'Zeichne den Unterschied der beiden Mittelwerte ein: Zieh die zwei Enden des Pfeils unter den Gruppen auf die beiden roten Striche. Stell dann ein, wie groß der Unterschied ist.',
        pruefen: () => {
          const [l, r] = [...pfeil].sort((u, v) => u - v);
          const okL = Math.abs(l - a.mean) <= 0.15, okR = Math.abs(r - b.mean) <= 0.15;
          if (!okL || !okR) return { ok: false, hinweis: !okL && !okR ? 'Keines der beiden Enden liegt unter einem roten Strich.' : `Das ${okL ? 'rechte' : 'linke'} Ende liegt noch nicht unter dem roten Strich.` };
          if (pfeilWert === 0) return { ok: false, unvollstaendig: true, hinweis: 'Der Pfeil sitzt. Stell jetzt unter dem Bild ein, wie groß der Unterschied ist.' };
          const d = UNTERSCHIEDE[pfeilWert] - DIFF_BSP;
          return Math.abs(d) < 0.05 ? { ok: true } : { ok: false, hinweis: `Der Pfeil sitzt, aber der Unterschied ist ${d > 0 ? 'kleiner' : 'größer'} als ${de(UNTERSCHIEDE[pfeilWert], 1)}.` };
        },
        hilfe: 'Ein Ende gehört senkrecht unter den Strich von Gruppe A, das andere unter den Strich von Gruppe B. Die Mittelwerte stehen rechts über den Gruppen; der Unterschied ist ihr Abstand.',
      },
      satz: <>Der Pfeil misst den Unterschied der Mittelwerte in Punkten der Skala: {de(b.mean, 1)} − {de(a.mean, 1)} = {de(DIFF_BSP, 1)} Punkte. Ob {de(DIFF_BSP, 1)} Punkte viel sind, hängt davon ab, wie weit die Antworten streuen. Dafür baust du jetzt den Maßstab, das Band von Gruppe B.</>,
      bild: `rechts über jeder Gruppe ihr Mittelwert, darunter je ein roter Strich: Gruppe A ${de(a.mean, 1)}, Gruppe B ${de(b.mean, 1)}. Ein Pfeil mit zwei ziehbaren Enden unter den Gruppen, darunter ein Regler für die Größe des Unterschieds; nach dem Prüfen der Pfeil zwischen den Mittelwerten mit seiner Länge in Punkten.` },
    ...band.stufen,
    { titel: 'Miss den Unterschied in Bändern',
      aufgabe: {
        auftrag: <>Das Band von Gruppe B hast du eben gebaut; Gruppe A hat genauso eines. Jetzt liegt um jeden Mittelwert sein Band: eine <Begriff id="standardabweichung">Standardabweichung</Begriff> nach links und eine nach rechts. Kurz gesagt: so weit liegen die Antworten typischerweise vom Mittelwert entfernt. Weil sie wie der Unterschied in Punkten der Skala misst, nicht in Punkten zum Quadrat wie die Varianz, taugt sie als Maßstab. Ist der Unterschied groß im Vergleich dazu? Zieh deinen Pfeil in der Zeile von Gruppe A so, dass er an ihrem roten Strich beginnt. Wähl dann unter dem Bild, wie viele Standardabweichungen er lang ist.<span className="af-hilfe"> Den Pfeil ziehst du an der Marke unter der Zeile; mit der Tastatur Tab zur Marke, dann Pfeiltasten.</span></>,
        pruefen: () => {
          const d = mess - a.mean;
          if (mess === MESS_START) return { ok: false, unvollstaendig: true, hinweis: 'Zieh zuerst deinen Pfeil in der Zeile von Gruppe A an die Marke unter der Zeile.' };
          if (Math.abs(d) > B.tol) return { ok: false, hinweis: `Dein Pfeil beginnt ${d > 0 ? 'rechts' : 'links'} vom roten Strich von Gruppe A. Leg seinen Anfang genau auf den Strich.` };
          if (laengeWahl === null) return { ok: false, unvollstaendig: true, hinweis: 'Der Pfeil liegt richtig. Wähl jetzt unter dem Bild, wie viele Standardabweichungen er lang ist.' };
          return laengeWahl === B.richtig ? { ok: true }
            : { ok: false, hinweis: laengeWahl === 'halb' ? 'Dein Pfeil reicht weiter als bis zur Mitte zwischen rotem Strich und Rand des Bands.' : 'Reicht dein Pfeil wirklich über ein zweites halbes Band hinaus?' };
        },
        hilfe: 'Ein halbes Band reicht vom roten Strich bis zum Rand des Bands: Das ist eine Standardabweichung. Vergleich damit, wie weit dein Pfeil reicht.',
      },
      satz: <>Der Unterschied ist etwa eine Standardabweichung lang. Einen Abstand in Standardabweichungen kennst du vom <Begriff id="z-wert">z-Wert</Begriff> aus Sitzung 6. Hier misst du so den Unterschied zweier Mittelwerte. In Standardabweichungen gemessen ist er eine <Begriff id="effektgroesse">Effektstärke</Begriff>: eine Zahl für „wie groß“, wie Cramér-V in Sitzung 6 für einen Zusammenhang; in Aufgabe 2 liest du sie in R.</>,
      zahlen: `Der Pfeil ist ${de(DIFF_BSP, 1)} Punkte lang, die Standardabweichungen sind ${de(a.sd, 2)} und ${de(b.sd, 2)}: etwa ${de(DIFF_BSP / a.sd, 1)}- bis ${de(DIFF_BSP / b.sd, 1)}-mal ein halbes Band. Dein Pfeil: von ${de(mess, 1)} bis ${de(mess + DIFF_BSP, 1)}.`,
      bild: `je Gruppe ein Band um den Mittelwert, eine Standardabweichung nach links und rechts; rechts über den Gruppen steht „Mittelwert ± Standardabweichung“: Gruppe A ${de(a.mean, 1)} ± ${de(a.sd, 2)}, Gruppe B ${de(b.mean, 1)} ± ${de(b.sd, 2)}. Darunter der Pfeil für den Unterschied. Oben in der Zeile von Gruppe A ein zweiter Pfeil, so lang wie der Unterschied, mit einer Marke für seinen Anfang; darunter drei Antworten. Nach dem Prüfen erscheint unter dem Bild das Bild aus dem Lehrbuch: zwei Glockenkurven (Normalverteilungen), eine weiter links, eine weiter rechts, grau beide Gruppen zusammen, blass die Antworten darunter.` },
  ];
  const zeige: Zeige = { werte: true, mittel: fertig(A1.MITTEL), abstand: stufe >= A1.PFEIL && fertig(A1.PFEIL), band: stufe >= A1.BAENDER, ueberlapp: false };
  const mittelMarken = stufe === A1.MITTEL ? { werte: mw, bearbeitbar: !fertig(A1.MITTEL), setze: tausche(setMw) } : undefined;
  const pfeilMarken = stufe === A1.PFEIL ? { werte: pfeil, bearbeitbar: !fertig(A1.PFEIL), setze: tausche(setPfeil) } : undefined;
  const messPfeil = stufe === A1.BAENDER ? { start: mess, laenge: DIFF_BSP, bearbeitbar: !fertig(A1.BAENDER), setze: setMess } : undefined;
  const kurven = stufe === A1.BAENDER && fertig(A1.BAENDER);
  const vonHand = stufe >= A1.VERDECKT && stufe <= A1.SEITE;
  const breite = Math.min(W, 680);
  const stand = JSON.stringify([stufe, mw, pfeil, pfeilWert, mess, laengeWahl, band.stand]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      {vonHand ? band.bild(stufe, breite)
        : <GruppenBild W={breite} gruppen={BEISPIEL} dm={1} zeige={zeige} mittelMarken={mittelMarken} pfeilMarken={pfeilMarken} messPfeil={messPfeil} />}
    </div>
    {vonHand ? band.unten(stufe, breite) : <>
    {stufe === A1.PFEIL ? <Regler label="Wie groß ist der Unterschied?" anzahl={UNTERSCHIEDE.length} index={pfeilWert} setIndex={setPfeilWert}
      anzeige={i => `${de(UNTERSCHIEDE[i], 1)} Punkte`} wertText={i => `${de(UNTERSCHIEDE[i], 1)} Punkte`} /> : null}
    {stufe === A1.BAENDER ? <Wahl name="k7-baender" frage="Der Unterschied ist … Standardabweichungen lang." optionen={B.optionen} wahl={laengeWahl} setWahl={setLaengeWahl} fertig={fertig(A1.BAENDER)} /> : null}
    <p className="af-achse">Vertrauen in den Bundestag: 1 = gar kein Vertrauen bis 7 = großes Vertrauen. Ein Beispiel mit zwei kleinen Gruppen.</p>
    <GruppenLegende zeige={zeige} punkte mittelMarken={!!mittelMarken} pfeilMarken={!!pfeilMarken} messPfeil={!!messPfeil} />
    {kurven ? <>
      <p className="af-unterbild">Dasselbe als Bild aus dem Lehrbuch: zwei Normalverteilungen</p>
      <p className="af-achse">Jede Gruppe ist eine glatte Kurve mit ihrem Mittelwert und ihrer Standardabweichung, eine <Begriff id="normalverteilung">Normalverteilung</Begriff>. Kurz gesagt: eine Glockenkurve als Modell, in der Mitte am höchsten und nach beiden Seiten gleich abfallend. Echte Antworten auf sieben Stufen folgen ihr nur ungefähr.</p>
      <div className="af-bild"><GlockenBild W={breite} gruppen={BEISPIEL} dm={1} /></div>
      <GlockenLegende namen={['Gruppe A', 'Gruppe B (gestrichelt)']} />
    </> : null}
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>Das Beispiel: zwei kleine Gruppen</caption>
        <thead><tr><th scope="col">Gruppe</th><th scope="col">Antworten</th><th scope="col">Befragte</th>{fertig(A1.MITTEL) ? <th scope="col">Mittelwert</th> : null}{stufe >= A1.BAENDER ? <th scope="col">Standardabweichung</th> : null}</tr></thead>
        <tbody>{BEISPIEL.map(g => <tr key={g.name}><th scope="row">{g.name}</th><td>{liste(g)}</td><td>{g.n}</td>{fertig(A1.MITTEL) ? <td>{de(g.mean, 1)}</td> : null}{stufe >= A1.BAENDER ? <td>{de(g.sd, 2)}</td> : null}</tr>)}</tbody>
      </table>
    </details>
    </>}
  </Stufen>;
}

/* ---------- Übung 5: Wer passt wohin? (bisher Aufgabe 1, Teil 4, und Aufgabe 2, Teil 2) ---------- */

// Teile: 0 Wer passt wohin? (Beispiel: Personen antippen, die näher am Mittelwert der anderen Gruppe liegen), 1 Über Kreuz (die echten
// Anteile aus Aufgabe 1: die Balken ohne Abitur rechts vom Mittelwert mit Abitur antippen und ihren Anteil schätzen). Teil 2 zeigt die
// Mittelwerte von Aufgabe 1 und bleibt zu, bis deren Fragen richtig sind (Aufgaben-Abgleich 28.11.2026: alter Teil „Über Kreuz“ von cf7d91a).
const U5 = { BEISPIEL: 0, ECHT: 1 };

function Kreuz({ schrittA1 }: { schrittA1: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [gewaehlt, setGewaehlt] = useState<string[]>([]);
  const [balken, setBalken] = useState<number[]>([]);
  const [anteilI, setAnteilI] = useState(0);
  const [ref, W] = useBreite();
  const a1Frei = useAufdecken(KERN_A1);
  const [a, b] = BEISPIEL;
  const [o, m] = ECHT;
  const fertig = (i: number) => !!status[i];
  const umschalten = (id: string) => setGewaehlt(alt => (alt.includes(id) ? alt.filter(k => k !== id) : [...alt, id]));
  const umschaltenBalken = (k: number) => setBalken(alt => (alt.includes(k) ? alt.filter(x => x !== k) : [...alt, k]));
  const vonVorn = () => { setGewaehlt([]); setBalken([]); setAnteilI(0); };
  const kreuz = (i: number) => UEBER_KREUZ.filter(k => k.startsWith(`${i}-`)).length;
  const liste = (g: Gruppe) => g.werte!.join(', ');
  // Ohne Sehen (Stufe 2b): Welche Personen nach dem Prüfen hervorgehoben sind, steht sonst nur im Bild.
  const hervor = BEISPIEL.map((g, i) => {
    const w = UEBER_KREUZ.filter(k => k.startsWith(`${i}-`)).map(k => g.werte![Number(k.split('-')[1])]);
    return w.length ? `${g.name} ${w.length === 1 ? 'die Person mit Antwort' : 'die Personen mit den Antworten'} ${w.join(', ').replace(/, (\d+)$/, ' und $1')}` : '';
  }).filter(Boolean).join('; ');
  const stufen: Stufe[] = [
    { titel: 'Wer passt wohin?',
      aufgabe: {
        auftrag: <>Das Beispiel aus Aufgabe 1, mit Mittelwerten und Bändern. Der Mittelwert beschreibt die Gruppe. Gilt er für jede Person? Tipp alle Personen an, deren Antwort näher am Mittelwert der anderen Gruppe liegt als am eigenen.<span className="af-hilfe"> Antippen im Bild oder mit den Kästchen unter dem Bild.</span></>,
        pruefen: () => {
          if (!gewaehlt.length) return { ok: false, unvollstaendig: true, hinweis: 'Tipp zuerst mindestens eine Person an.' };
          const falsch = gewaehlt.filter(k => !UEBER_KREUZ.includes(k)).length, fehlt = UEBER_KREUZ.filter(k => !gewaehlt.includes(k)).length;
          if (!falsch && !fehlt) return { ok: true };
          return { ok: false, hinweis: [falsch ? `${falsch} von dir angetippte ${falsch === 1 ? 'Person liegt' : 'Personen liegen'} näher am eigenen Mittelwert.` : '', fehlt ? `${fehlt === 1 ? 'Eine Person fehlt' : `${fehlt} Personen fehlen`} noch.` : ''].join(' ').trim() };
        },
        hilfe: 'Vergleich für jede Person die Entfernung zu beiden roten Strichen. Nochmal antippen nimmt eine Person wieder heraus.',
      },
      satz: <>{UEBER_KREUZ.length} von {a.n + b.n} Personen liegen näher am Mittelwert der anderen Gruppe, und die Bänder überlappen. Der Mittelwert beschreibt die Gruppe, nicht jede Person.</>,
      zahlen: `In Gruppe A sind es ${kreuz(0)}, in Gruppe B ${kreuz(1)}${hervor ? ` (hervorgehoben: ${hervor})` : ''}. Der Unterschied (${de(DIFF_BSP, 1)}) ist nur etwa eine Standardabweichung lang. Darum überlappen die Gruppen so stark.`,
      bild: `Gruppe A als Kreise bei ${liste(a)}, Gruppe B als Quadrate bei ${liste(b)}; jede Person lässt sich antippen. Je Gruppe der Mittelwert als roter Strich und das Band von einer Standardabweichung; rechts über den Gruppen steht „Mittelwert ± Standardabweichung“: Gruppe A ${de(a.mean, 1)} ± ${de(a.sd, 2)}, Gruppe B ${de(b.mean, 1)} ± ${de(b.sd, 2)}. Nach dem Prüfen sind die Personen hervorgehoben, die näher am Mittelwert der anderen Gruppe liegen, und die Überlappung der Bänder ist schraffiert.` },
    { titel: 'Über Kreuz',
      aufgabe: {
        auftrag: 'Gilt das auch für die echten Befragten aus Aufgabe 1? Die Balken zeigen, wie viel Prozent jeder Gruppe welche Stufe gewählt haben. Die gestrichelte Linie verlängert den Mittelwert mit Abitur nach oben. Tipp die Balken ohne Abitur an, die rechts davon liegen: Diese Befragten vertrauen dem Bundestag mehr als der Durchschnitt mit Abitur. Stell dann unter dem Bild ein, wie viel Prozent das zusammen sind.',
        pruefen: () => {
          if (!balken.length) return { ok: false, unvollstaendig: true, hinweis: 'Tipp zuerst die Balken ohne Abitur an, die rechts der gestrichelten Linie liegen.' };
          const falsch = balken.filter(k => !KREUZ_STUFEN.includes(k)).length, fehlt = KREUZ_STUFEN.filter(k => !balken.includes(k)).length;
          if (falsch || fehlt) return { ok: false, hinweis: [falsch ? `${falsch === 1 ? 'Ein angetippter Balken liegt' : `${falsch} angetippte Balken liegen`} links der Linie.` : '', fehlt ? `${fehlt === 1 ? 'Ein Balken fehlt' : `${fehlt} Balken fehlen`} noch.` : ''].join(' ').trim() };
          if (anteilI === 0) return { ok: false, unvollstaendig: true, hinweis: 'Die Balken stimmen. Stell jetzt unter dem Bild ein, wie viel Prozent das zusammen sind.' };
          const d = ANTEILE[anteilI] - ANFASSEN_UEBER_KREUZ;
          return Math.abs(d) <= 5 ? { ok: true } : { ok: false, hinweis: `Die Balken stimmen, aber zusammen sind es ${d > 0 ? 'weniger' : 'mehr'} als ${ANTEILE[anteilI]} %.` };
        },
        hilfe: 'Rechts der Linie heißt: Die Stufe ist größer als der Mittelwert mit Abitur. Über jedem Balken steht, wie viel Prozent der Gruppe ihn gewählt haben (genauer unter „Werte als Tabelle“); zähl sie zusammen.',
        gezeigt: 'So ist es richtig: Die hervorgehobenen Balken liegen rechts der Linie. Deine Auswahl und deine Schätzung bleiben stehen.',
      },
      satz: 'Etwa jeder Dritte ohne Abitur vertraut dem Bundestag mehr als der Durchschnitt mit Abitur. Wie im Beispiel beschreibt der Mittelwert die Gruppe, nicht jede Person.',
      zahlen: `Die Stufen ${KREUZ_TEXT} ohne Abitur liegen über ${de(m.mean, 2)}: zusammen ${de(ANFASSEN_UEBER_KREUZ, 1)} % (ungerundet gezählt).${anteilI ? ` Du hattest ${ANTEILE[anteilI]} % geschätzt.` : ''} Die beiden Gruppen überlappen stark, obwohl sich ihre Mittelwerte unterscheiden.`,
      bild: `Balken je Stufe für beide Gruppen mit ihren Mittelwerten (${o.name} ${de(o.mean, 2)}, ${m.name} ${de(m.mean, 2)}); die Prozent je Balken stehen in seinem Namen und unter „Werte als Tabelle“. Eine gestrichelte Linie verlängert den Mittelwert mit Abitur nach oben durch die Balken ohne Abitur, die sich antippen lassen. Darunter ein Regler für deine Schätzung. Nach dem Prüfen sind die Balken rechts der Linie hervorgehoben.` },
  ];
  const gesperrt = stufe === U5.ECHT && !a1Frei
    ? <p className="af-gesperrt">Dieser Teil zeigt die Ergebnisse von Aufgabe 1. Er öffnet sich, sobald in <a href="#a1-3">{`Aufgabe 1, Schritt ${schrittA1}`}</a>, alle Fragen richtig sind.</p>
    : undefined;
  const echt = stufe === U5.ECHT;
  const zeige: Zeige = echt ? { werte: true, mittel: true, abstand: false, band: false, ueberlapp: false }
    : { werte: true, mittel: true, abstand: false, band: true, ueberlapp: fertig(U5.BEISPIEL) };
  const wahl = echt ? undefined : { gewaehlt, umschalten: fertig(U5.BEISPIEL) ? undefined : umschalten, richtig: fertig(U5.BEISPIEL) ? UEBER_KREUZ : undefined };
  const balkenWahl = echt ? { gewaehlt: balken, umschalten: fertig(U5.ECHT) ? undefined : umschaltenBalken, richtig: fertig(U5.ECHT) ? KREUZ_STUFEN : undefined, linie: m.mean } : undefined;
  const stand = JSON.stringify([stufe, gewaehlt, balken, anteilI]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} gesperrt={gesperrt} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref} hidden={!!gesperrt}>
      {gesperrt ? null : <GruppenBild W={Math.min(W, 680)} gruppen={echt ? ECHT : BEISPIEL} dm={echt ? 2 : 1} zeige={zeige} wahl={wahl} balkenWahl={balkenWahl} />}
    </div>
    {gesperrt ? null : echt ? <>
      <Regler label="Wie viel Prozent der Befragten ohne Abitur sind das zusammen?" anzahl={ANTEILE.length} index={anteilI} setIndex={setAnteilI}
        anzeige={i => `${ANTEILE[i]} %`} wertText={i => `${ANTEILE[i]} Prozent`} />
      <p className="af-achse">Vertrauen in den Bundestag (<code>pt03</code>): 1 = gar kein Vertrauen bis 7 = großes Vertrauen. ALLBUS 2023, gewichtet.</p>
      <GruppenLegende zeige={zeige} punkte={false} wahl linie="Mittelwert mit Abitur, nach oben verlängert" />
      <details className="af-werte">
        <summary>Werte als Tabelle</summary>
        <table className="daten">
          <caption>Vertrauen in den Bundestag nach Abitur: Prozent je Stufe, gewichtet</caption>
          <thead><tr><th scope="col">Gruppe</th>{[1, 2, 3, 4, 5, 6, 7].map(k => <th key={k} scope="col">{k}</th>)}<th scope="col">Mittelwert</th></tr></thead>
          <tbody>{ECHT.map(g => <tr key={g.name}><th scope="row">{g.name}</th>{g.prozent!.map((p, i) => <td key={i}>{de(p, 1)}</td>)}<td>{de(g.mean, 3)}</td></tr>)}</tbody>
        </table>
        <p className="af-hilfe-zeile">{`${o.name}: ${whole(o.n)} Befragte, ${m.name}: ${whole(m.n)} Befragte (gewichtet).`}</p>
      </details>
    </> : <>
      {/* Ohne Sehen und auf Touch (Stufe 2b): dieselbe Wahl als native Kästchen, groß genug für den Finger (die Punkte im Bild sind klein). */}
      {BEISPIEL.map((g, i) => <fieldset key={g.name} className="af-wahl k7-personen" disabled={fertig(U5.BEISPIEL)}>
        <legend>{`${g.name} (Mittelwert ${de(g.mean, 1)}): Wer liegt näher am Mittelwert der anderen Gruppe?`}</legend>
        {g.werte!.map((v, j) => {
          const id = `${i}-${j}`;
          return <label key={id}><input type="checkbox" checked={gewaehlt.includes(id)} onChange={() => umschalten(id)} />
            {`Antwort ${v}`}<span className="sr-only">{`, Person ${j + 1} von ${g.name}${fertig(U5.BEISPIEL) && UEBER_KREUZ.includes(id) ? ', hervorgehoben: näher am anderen Mittelwert' : ''}`}</span></label>;
        })}
      </fieldset>)}
      <p className="af-achse">Vertrauen in den Bundestag: 1 = gar kein Vertrauen bis 7 = großes Vertrauen. Ein Beispiel mit zwei kleinen Gruppen.</p>
      <GruppenLegende zeige={zeige} punkte wahl />
    </>}
  </Stufen>;
}

/* ---------- Aufgabe 2: echte Aggregate über „Signal durch Rauschen“ bis zum Konfidenzintervall ---------- */

// Teile: 0 Stichproben ziehen (je 25 Befragte pro Gruppe aus den Anteilen, Unterschiede als Punkte auf der Achse aus Sitzung 5; ein Band
// um die Mitte so breit ziehen, dass etwa zwei Drittel darin liegen: der Standardfehler), 1 Der Standardfehler (n-Regler ganz nach links
// und rechts, Wirkung auf das Rauschen benennen), 2 t-Wert (die gestrichelte 0 als Nullhypothese wählen, bei 100 je Gruppe t schätzen),
// 3 Das Intervall (bei 100 je Gruppe die Enden ziehen). Mittelwerte, Pfeil und Bänder stehen von Anfang an im Bild.
// Alle Teile bleiben zu, bis die Fragen von Aufgabe 1 richtig sind. Die echte Stichprobe im Bild zeigt erst Übung 6.
const A2 = { STICHPROBEN: 0, STANDARDFEHLER: 1, TWERT: 2, INTERVALL: 3 };
const ZEILE_T = ANFASSEN_N.find(r => r.n === N_T)!;
const NI_T = ANFASSEN_N.findIndex(r => r.n === N_T);
/** t-Quantil bei N_T je Gruppe (aus den geprüften Intervallgrenzen zurückgerechnet) für den Satz „genau mit … statt 2“. */
const Q_T = (ZEILE_T.hi - ZEILE_T.lo) / (2 * ZEILE_T.se);
/** Toleranz für die Enden des eigenen Intervalls (Punkte); die Marken gehen mit VoiceOver in Schritten von 0,05. */
const KI_TOL = 0.04;
/** Der n-Regler beginnt bei 25 je Gruppe, so viele wie beim Stichprobenziehen. */
const NI_START = ANFASSEN_N.findIndex(r => r.n === ZUG.n);
const NULL_OPTIONEN: [string, string][] = [
  ['genau', 'alle genau auf der 0'],
  ['diff', `um ${de(DIFF, 2)}, nur enger`],
  ['null', 'um die gestrichelte 0, ähnlich breit gestreut'],
];

function Signal({ schrittA1, schrittA2 }: { schrittA1: number; schrittA2: number }) {
  const [stufe, setStufeRoh] = useState(0);
  const [status, setStatus] = useStatus();
  const zug = useZiehen(ZUG.anzahl, zugText);
  const gezogen = zug.gezogen;
  const [zugBand, setZugBand] = useState(BAND_START);
  const [ni, setNiRoh] = useState(NI_START);
  const [besucht, setBesucht] = useState<number[]>([]);
  const [seWahl, setSeWahl] = useState<string | null>(null);
  const [nullWahl, setNullWahl] = useState<string | null>(null);
  const [tI, setTI] = useState(0);
  const [kiM, setKiM] = useState([0.5, 0.8]);
  const [ref, W] = useBreite();
  const a1Frei = useAufdecken(KERN_A1);
  const fertig = (i: number) => !!status[i];
  const zeile = ANFASSEN_N[ni];
  const [o, m] = ECHT;
  const se = zeile.se, t = zeile.t;
  const ki: [number, number] = [zeile.lo, zeile.hi];
  const [kiL, kiR] = [...kiM].sort((u, v) => u - v);
  const setNi = (i: number) => { setNiRoh(i); setBesucht(alt => (alt.includes(i) ? alt : [...alt, i])); };
  // Beim t-Wert und beim Intervall steht der Regler schon auf 100 je Gruppe (eine Einstellung weniger).
  const setStufe = (s: number) => { if ((s === A2.TWERT || s === A2.INTERVALL) && s !== stufe) setNiRoh(NI_T); setStufeRoh(s); };
  const vonVorn = () => { zug.zuruecksetzen(); setZugBand(BAND_START); setNiRoh(NI_START); setBesucht([]); setSeWahl(null); setNullWahl(null); setTI(0); setKiM([0.5, 0.8]); };

  const zugMitte = mitteVon(gezogen), zugDrin = imZugBand(gezogen, zugMitte, zugBand);
  const zugUnterNull = ZUG_DIFF.slice(0, gezogen).filter(d => d < 0).length;
  const nicht100: Pruefung = { ok: false, unvollstaendig: true, hinweis: `Stell den Regler wieder auf ${N_T} Befragte je Gruppe.` };
  const stufen: Stufe[] = [
    { titel: 'Stichproben ziehen',
      aufgabe: {
        auftrag: <>Oben stehen die echten Antworten aus Aufgabe 1 mit Mittelwerten, Unterschied und den Bändern. Stell dir vor, die Balken zeigen alle Erwachsenen in Deutschland, die <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff>. Wie in Sitzung 5 zieht jede Stichprobe daraus Befragte, hier {ZUG.n} je Gruppe, und ihr Unterschied der Mittelwerte landet als Punkt auf der Achse. Zieh alle {ZUG.anzahl} Stichproben. Zieh dann das Band um die Mitte der Punkte so breit, dass etwa zwei von drei Unterschieden darin liegen, wie beim Band um die Befragten.<span className="af-hilfe"> Den rechten Rand ziehst du mit Maus oder Finger; mit der Tastatur Tab zur Marke, dann Pfeiltasten.</span></>,
        pruefen: () => pruefZweiVonDrei({ drin: zugDrin, gesamt: gezogen, noetig: ZUG.anzahl, was: 'Unterschieden' }),
        hilfe: 'Wie das Band aus Sitzung 4, nur für Unterschiede statt für Personen. Zwei von drei sind bei 50 Punkten etwa 33; ein Drittel liegt draußen, links und rechts zusammen.',
        gezeigt: 'So sieht es richtig aus: das Band von einem Standardfehler um die Mitte. Dein Band bleibt gestrichelt zum Vergleich im Bild.',
      },
      satz: <>Die halbe Breite dieses Bands heißt <Begriff id="standardfehler">Standardfehler</Begriff>. Kurz gesagt: So stark wackelt ein Ergebnis, wenn man neu zieht.</>,
      zahlen: <>{`Bei ${ZUG.n} Befragten je Gruppe sind das ${de(ZUG.se, 3)} Punkte, aus den Standardabweichungen beider Gruppen gerechnet; im Band von ± ${de(ZUG.se, 3)} liegen ${imZugBand(gezogen, zugMitte, ZUG.se)} von ${gezogen} Unterschieden, in deinem (± ${de(zugBand, 2)}) ${zugDrin}. Die Punkte häufen sich in der Mitte und laufen nach beiden Seiten ähnlich aus; darum passt die Faustregel „zwei von drei“ hier. Die Bänder oben zeigen die Standardabweichung der Personen, dieses Band zeigt den Standardfehler der Unterschiede. `}
        {zugUnterNull ? `Von deinen ${gezogen} Stichproben zeigen ${zugUnterNull} einen Unterschied unter 0, also in die andere Richtung.` : ''}</>,
      bild: 'Oben die Balken beider Gruppen mit Mittelwerten, dem Pfeil für ihren Unterschied und je einem Band von einer Standardabweichung. Darunter eine Achse für den Unterschied der Mittelwerte, gestrichelt die 0: kein Unterschied. Jede gezogene Stichprobe setzt dort einen Punkt, die neueste ist umrandet. Um die Mitte der Punkte liegt ein Band, dessen rechten Rand du ziehst; nach dem Prüfen das Band von einem Standardfehler, dein Band gestrichelt daneben. Alle gezogenen Stichproben stehen unter „Werte als Tabelle“.' },
    { titel: 'Der Standardfehler',
      aufgabe: {
        auftrag: `Unten siehst du den Unterschied als Signal (orange) und darunter das Rauschen, den grauen Balken: einen Standardfehler, so lang wie die halbe Breite deines Bands eben, bei ${ZUG.n} je Gruppe. Schieb den Regler einmal ganz nach links und ganz nach rechts. Was passiert mit dem grauen Balken, wenn mehr Befragte dabei sind?`,
        pruefen: () => {
          if (!besucht.includes(0) || !besucht.includes(ANFASSEN_N.length - 1)) return { ok: false, unvollstaendig: true, hinweis: `Schieb den Regler einmal ganz nach links (${whole(ANFASSEN_N[0].n)} je Gruppe) und ganz nach rechts (${whole(ANFASSEN_N[ANFASSEN_N.length - 1].n)} je Gruppe).` };
          if (seWahl === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl unter dem Regler eine Antwort.' };
          if (seWahl !== 'schmaler') return { ok: false, hinweis: `Vergleich den grauen Balken bei ${whole(ANFASSEN_N[0].n)} und bei ${whole(ANFASSEN_N[ANFASSEN_N.length - 1].n)} Befragten noch einmal.` };
          return { ok: true };
        },
        hilfe: 'Achte nur auf den grauen Balken unten. Die Bänder oben bleiben, wie sie sind: Sie zeigen die Befragten.',
      },
      satz: <>Mit mehr Befragten wackelt der Unterschied weniger: Der <Begriff id="standardfehler">Standardfehler</Begriff> wird kleiner. Die Befragten streuen aber gleich breit, die Bänder oben bleiben.</>,
      zahlen: `Bei ${whole(ANFASSEN_N[0].n)} je Gruppe ist ein Standardfehler ${de(ANFASSEN_N[0].se, 3)} Punkte, bei ${whole(ANFASSEN_N[ANFASSEN_N.length - 1].n)} je Gruppe nur ${de(ANFASSEN_N[ANFASSEN_N.length - 1].se, 3)}. Viermal so viele Befragte machen ihn halb so groß: Er schrumpft mit der Wurzel aus der Zahl der Befragten.`,
      bild: 'oben die Balken mit Mittelwerten, Pfeil und Bändern wie eben; darunter das Signal als oranger Balken und das Rauschen als grauer Balken von einem Standardfehler, darunter ein Regler für die Befragten je Gruppe und drei Antworten.' },
    { titel: 'Der t-Wert',
      aufgabe: {
        auftrag: <>Die gestrichelte 0 im Bild steht für eine Welt ohne Unterschied, wie die Welt ohne Zusammenhang aus Sitzung 5: Mit und ohne Abitur vertrauen im Mittel gleich viel. Wähl zuerst, wo die Punkte vom Stichprobenziehen in dieser Welt lägen. Der Regler steht auf {N_T} Befragten je Gruppe: Schätz dann, wie oft das Rauschen, der graue Balken für einen Standardfehler, in das Signal passt.</>,
        pruefen: () => {
          if (zeile.n !== N_T) return nicht100;
          if (nullWahl === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst unter dem Bild, wo die Punkte in der Welt ohne Unterschied lägen.' };
          const tipps: string[] = [];
          if (nullWahl === 'genau') tipps.push('Auch ohne Unterschied zieht der Zufall: Jede Stichprobe zeigt einen etwas anderen Unterschied, wie in Sitzung 5.');
          if (nullWahl === 'diff') tipps.push(`In der Welt ohne Unterschied gibt es keinen Unterschied von ${de(DIFF, 2)}. Um welchen Wert streuen die Stichproben dann?`);
          const d = T_SCHAETZ[tI] - ZEILE_T.t;
          if (Math.abs(d) > 0.5) tipps.push(`Deine Schätzung für t ist zu ${d > 0 ? 'groß' : 'klein'}.`);
          return tipps.length ? { ok: false, hinweis: tipps.join(' ') } : { ok: true };
        },
        hilfe: <>Die <Begriff id="nullhypothese">Nullhypothese</Begriff> legt fest, wo die Mitte der Punkte läge. Denk an Sitzung 5: Landeten dort alle Stichproben genau auf demselben Wert? Für t: Leg den grauen Balken gedanklich so oft hintereinander, bis er das Ende des orangen Balkens erreicht.</>,
        gezeigt: `So ist es richtig: Ohne Unterschied lägen die Punkte ähnlich breit um die gestrichelte 0, und das Rauschen, ein Standardfehler, passt etwa ${de(ZEILE_T.t, 0)}-mal in das Signal. Deine Wahl und deine Schätzung bleiben stehen.`,
      },
      satz: <>Signal geteilt durch Rauschen ist der <Begriff id="t-test">t-Wert</Begriff>. Er zählt, wie viele Standardfehler dein Unterschied von der gestrichelten 0 entfernt liegt, der <Begriff id="nullhypothese">Nullhypothese</Begriff> „kein Unterschied“.</>,
      zahlen: `Je größer t, desto seltener käme so ein Unterschied vor, wenn die Nullhypothese stimmt. Wie selten, sagt der p-Wert: In Sitzung 5 hast du ihn gezählt, als Anteil der Zufallsstichproben, die mindestens so weit von der 0 entfernt lagen. Bei ${N_T} je Gruppe: t = ${de(DIFF, 2)} ÷ ${de(ZEILE_T.se, 3)} ≈ ${de(ZEILE_T.t, 1)}; du hattest ${de(T_SCHAETZ[tI], 1)} geschätzt. Mehr Befragte, kleinerer Standardfehler, größeres t: Schieb den Regler weiter und sieh, wie t wächst.`,
      bild: 'das Signal als oranger Balken, darunter das Rauschen (ein Standardfehler), senkrecht gestrichelt die 0; darunter drei Antworten und ein Regler für deine Schätzung. Nach dem Prüfen ist das Rauschen so oft hintereinander gelegt, bis es das Signal erreicht. Wie oft es passt, ist t.' },
    { titel: 'Das Intervall',
      aufgabe: {
        auftrag: <>Neu ist die Klammer ± 1 Standardfehler um das Ende des Signals, deinen Unterschied: ein Band wie beim Stichprobenziehen, hier für 100 Befragte je Gruppe und um dein eigenes Ergebnis gelegt. Zieh unter dem Signal die Enden eines Intervalls, je etwa zwei Standardfehler links und rechts von deinem Unterschied. Dein Intervall ist also doppelt so breit wie die Klammer.</>,
        pruefen: () => {
          if (zeile.n !== N_T) return nicht100;
          const dl = kiL - ZEILE_T.lo, dr = kiR - ZEILE_T.hi;
          if (Math.abs(dl) <= KI_TOL && Math.abs(dr) <= KI_TOL) return { ok: true };
          return { ok: false, hinweis: [Math.abs(dl) > KI_TOL ? `Das linke Ende liegt zu weit ${dl > 0 ? 'rechts' : 'links'}.` : '', Math.abs(dr) > KI_TOL ? `Das rechte Ende liegt zu weit ${dr > 0 ? 'rechts' : 'links'}.` : ''].join(' ').trim() };
        },
        hilfe: `Bei ${N_T} je Gruppe ist ein Standardfehler ${de(ZEILE_T.se, 3)} Punkte, zwei sind knapp ${de(2 * ZEILE_T.se, 2)}. Rechne ${de(DIFF, 2)} minus und plus das; unter dem Bild stehen deine Enden als Zahlen.`,
      },
      satz: <>Unterschied ± etwa zwei Standardfehler: Das ist das 95-%-<Begriff id="konfidenzintervall">Konfidenzintervall</Begriff>. Kurz gesagt: ein Bereich, so breit, dass er bei 95 von 100 Stichproben den Unterschied der Grundgesamtheit einfängt.</>,
      zahlen: `Das Band beim Stichprobenziehen lag um die Mitte der Punkte, also um den Unterschied der Grundgesamtheit, die wahre Mitte. Das Intervall liegt um dein eigenes Ergebnis. Wie bei den 95-von-100-Grenzen aus Sitzung 5 liegen etwa 95 von 100 Stichproben höchstens zwei Standardfehler von der wahren Mitte entfernt, wenn sich ihre Ergebnisse etwa wie eine Normalverteilung verteilen, so wie deine Punkte. Bei diesen 95 reicht das Intervall um das eigene Ergebnis bis zur wahren Mitte; darum fängt es sie bei 95 von 100 Stichproben ein. R rechnet genau mit ${de(Q_T, 2)} statt 2 Standardfehlern: ${de(ZEILE_T.lo, 2)} bis ${de(ZEILE_T.hi, 2)} Punkte. Die ${de(Q_T, 2)} hängt an den Freiheitsgraden: Je mehr es sind, desto näher rückt sie an 1,96. Warum, zeigt Übung 7. Deine Enden: ${de(kiL, 2)} und ${de(kiR, 2)}.`,
      bild: 'das Signal mit der Klammer ± 1 Standardfehler und dem Rauschen; dazwischen zwei Marken für die Enden deines Intervalls. Nach dem Prüfen das 95-%-Konfidenzintervall, dein Intervall gestrichelt darunter.' },
  ];

  const gesperrt = !a1Frei
    ? <p className="af-gesperrt">Dieser Teil zeigt die Ergebnisse von Aufgabe 1. Er öffnet sich, sobald in <a href="#a1-3">{`Aufgabe 1, Schritt ${schrittA1}`}</a>, alle Fragen richtig sind.</p>
    : undefined;
  const zeige: Zeige = { werte: true, mittel: true, abstand: true, band: true, ueberlapp: false };
  const signal = stufe >= A2.STANDARDFEHLER;
  const zaehlen = stufe > A2.TWERT || (stufe === A2.TWERT && fertig(A2.TWERT));
  const klammer = stufe === A2.INTERVALL;
  const kiZeigen = stufe === A2.INTERVALL && fertig(A2.INTERVALL);
  const kiMarken = stufe === A2.INTERVALL ? { werte: kiM, bearbeitbar: !fertig(A2.INTERVALL), setze: tausche(setKiM) } : undefined;
  const zeileSe = `Standardfehler bei ${whole(zeile.n)} je Gruppe: ${de(se, 3)} Punkte.`;
  const zeileT = ` t = ${de(DIFF, 2)} ÷ ${de(se, 3)} ≈ ${de(t, 1)}. ${t < 1 ? 'Das Signal ist kleiner als der Standardfehler.' : `Der Standardfehler passt etwa ${de(t, 1)}-mal in das Signal.`}`;
  const zeileKi = kiZeigen ? ` 95-%-Konfidenzintervall: ${de(ki[0], 2)} bis ${de(ki[1], 2)} Punkte; die 0 liegt ${ki[0] <= 0 ? 'darin' : 'draußen'}.` : '';
  const breite = Math.min(W, 680);

  const stand = JSON.stringify([stufe, gezogen, zugBand, besucht, seWahl, nullWahl, tI, ni, kiM]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} gesperrt={gesperrt} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref} hidden={!!gesperrt}>
      {gesperrt ? null : <GruppenBild W={breite} gruppen={ECHT} dm={2} zeige={zeige} />}
    </div>
    {gesperrt ? null : <>
      {/* Ohne Sehen (Stufe 2b): die Zahlen, die im oberen Bild stehen (das Signal brauchen Teil 3 und 4). */}
      <p className="sr-only">{`Im Bild oben: ${o.name}, Mittelwert ${de(o.mean, 2)} ± ${de(o.sd, 2)}; ${m.name}, Mittelwert ${de(m.mean, 2)} ± ${de(m.sd, 2)}; dazwischen der Pfeil: Unterschied ${de(DIFF, 2)} Punkte. Die Prozent je Stufe stehen unter „Werte als Tabelle“.`}</p>
      <p className="af-achse">Vertrauen in den Bundestag (<code>pt03</code>): 1 = gar kein Vertrauen bis 7 = großes Vertrauen. ALLBUS 2023, gewichtet.</p>
      <GruppenLegende zeige={zeige} punkte={false} />
      {stufe === A2.STICHPROBEN ? <PunkteAchse zug={zug} einzeln={ZUG_EINZELN} viele={40} W={breite} werte={ZUG_DIFF}
          titel={`Unterschiede der gezogenen Stichproben (${ZUG.n} Befragte je Gruppe): ${gezogen} von ${ZUG.anzahl}`}
          von={ZUG_VON} bis={ZUG_BIS} striche={ZUG_STRICHE} referenz={{ wert: 0, text: 'kein Unterschied' }}
          band={{ halb: zugBand, bearbeitbar: !fertig(A2.STICHPROBEN), setze: setZugBand, minHalb: 0.05, maxHalb: 1.5, schritt: 0.01, grossSchritt: 0.1, vSchritt: 0.05,
            wertText: (h, mitte) => `Band ± ${de(h, 2)} Punkte um die Mitte ${deDiff(mitte)}` }}
          loesungBand={fertig(A2.STICHPROBEN) ? ZUG.se : undefined} ariaLabel="Band um die Mitte der Unterschiede einzeichnen"
          achse="Unterschied der Mittelwerte in Punkten: mit minus ohne Abitur. Gezogen wird aus den Anteilen je Stufe oben."
          texte={{ punkt: 'eine Stichprobe: Unterschied der Mittelwerte', mitte: 'Mitte der Unterschiede', band: 'dein Band', loesung: 'Mitte ± 1 Standardfehler', referenz: 'die 0: kein Unterschied' }}>
        {gezogen ? <p className="af-hilfe-zeile">{`Dein Band: Mitte ${deDiff(zugMitte)}, ± ${de(zugBand, 2)} Punkte.`}</p> : null}
      </PunkteAchse> : null}
      {signal ? <div>
        <p className="af-unterbild">Signal und Rauschen (Standardfehler)</p>
        <div className="af-bild">
          <SignalBild W={breite} se={se} t={t} zaehlen={zaehlen} klammer={klammer} ki={kiZeigen ? ki : undefined} kiMarken={kiMarken} />
        </div>
        <SignalLegende ki={kiZeigen} dein={!!kiMarken} klammer={klammer} />
        <Regler label="Befragte je Gruppe" anzahl={ANFASSEN_N.length} index={ni} setIndex={setNi}
          anzeige={i => whole(ANFASSEN_N[i].n)} wertText={i => `${whole(ANFASSEN_N[i].n)} Befragte je Gruppe`} />
        {stufe === A2.STANDARDFEHLER ? <Wahl name="k7-se-wahl" frage="Mit mehr Befragten wird der graue Balken, das Rauschen (ein Standardfehler), …"
          optionen={[['schmaler', 'kürzer'], ['breiter', 'länger'], ['gleich', 'gleich lang']]} wahl={seWahl} setWahl={setSeWahl} fertig={fertig(A2.STANDARDFEHLER)} /> : null}
        {stufe === A2.TWERT ? <Wahl name="k7-null-wahl" frage="Gäbe es keinen Unterschied (die Nullhypothese): Wo lägen die Punkte vom Stichprobenziehen?"
          optionen={NULL_OPTIONEN} wahl={nullWahl} setWahl={setNullWahl} fertig={fertig(A2.TWERT)} /> : null}
        {stufe === A2.INTERVALL ? <p className="af-hilfe-zeile">{`Deine Enden: ${de(kiL, 2)} und ${de(kiR, 2)} Punkte.`}</p> : null}
        {stufe === A2.TWERT && !fertig(A2.TWERT)
          ? <Regler label="Deine Schätzung: Wie oft passt das Rauschen (der Standardfehler) in das Signal?" anzahl={T_SCHAETZ.length} index={tI} setIndex={setTI}
              anzeige={i => `${de(T_SCHAETZ[i], 1)}-mal`} wertText={i => `${de(T_SCHAETZ[i], 1)}-mal`} />
          : null}
        {/* Ohne Sehen (Stufe 2b): Beim Schätzen sieht man das Rauschen als Balken; ohne Bild steht seine Länge hier. */}
        {stufe === A2.TWERT && !fertig(A2.TWERT) ? <p className="sr-only" aria-live="polite">{`Im Bild: das Signal ${de(DIFF, 2)} Punkte; das Rauschen, ein Standardfehler bei ${whole(zeile.n)} je Gruppe, ${de(se, 3)} Punkte.`}</p>
          : <p className="af-zahlen af-rechnung" aria-live="polite">{`${zeileSe}${zaehlen ? zeileT : ''}${zeileKi}`}</p>}
        <p className="af-hilfe-zeile">{`Der Regler zeigt gedachte, gleich große Gruppen mit denselben Mittelwerten und Streuungen. Die echte Stichprobe hat rund 1.700 je Gruppe; ihren Standardfehler liest du in Schritt ${schrittA2 - 1} in der Spalte SE Diff.`}</p>
      </div> : null}
      <details className="af-werte">
        <summary>Werte als Tabelle</summary>
        <table className="daten">
          <caption>Vertrauen in den Bundestag nach Abitur: Prozent je Stufe, gewichtet</caption>
          <thead><tr><th scope="col">Gruppe</th>{[1, 2, 3, 4, 5, 6, 7].map(k => <th key={k} scope="col">{k}</th>)}<th scope="col">Befragte</th><th scope="col">Mittelwert</th><th scope="col">SD</th></tr></thead>
          <tbody>{ECHT.map(g => <tr key={g.name}><th scope="row">{g.name}</th>{g.prozent!.map((p, i) => <td key={i}>{de(p, 1)}</td>)}<td>{whole(g.n)}</td><td>{de(g.mean, 3)}</td><td>{de(g.sd, 3)}</td></tr>)}</tbody>
        </table>
        {stufe === A2.STICHPROBEN && gezogen ? <ZugTabelle titel={`Gezogene Stichproben, je ${ZUG.n} Befragte pro Gruppe: Mittelwerte und Unterschied (mit minus ohne)`}
          spalten={['ohne Abitur', 'mit Abitur', 'Unterschied']} gezogen={gezogen}
          zeile={i => [de(ZUEGE[i].ohne, 2), de(ZUEGE[i].mit, 2), deDiff(ZUEGE[i].diff)]} /> : null}
        {fertig(A2.STANDARDFEHLER) ? <table className="daten">
          <caption>{`Gedachte gleich große Gruppen: Standardfehler des Unterschieds √(${de(o.sd, 3)}² ÷ n + ${de(m.sd, 3)}² ÷ n)${zaehlen ? ', t = Unterschied ÷ Standardfehler' : ''}${fertig(A2.INTERVALL) ? ' und 95-%-Konfidenzintervall' : ''}`}</caption>
          <thead><tr><th scope="col">Befragte je Gruppe</th><th scope="col">Standardfehler</th>{zaehlen ? <th scope="col">t</th> : null}{fertig(A2.INTERVALL) ? <th scope="col">95-%-Konfidenzintervall</th> : null}</tr></thead>
          <tbody>
            {ANFASSEN_N.map(r => <tr key={r.n}><td>{whole(r.n)}</td><td>{de(r.se, 3)}</td>{zaehlen ? <td>{de(r.t, 2)}</td> : null}{fertig(A2.INTERVALL) ? <td>{`${de(r.lo, 3)} bis ${de(r.hi, 3)}`}</td> : null}</tr>)}
          </tbody>
        </table> : null}
      </details>
    </>}
  </Stufen>;
}

/* ---------- Übung 6: Wann fällt die 0 hinein? (bisher Aufgabe 2, Teil 6) ---------- */

/** Der Regler beginnt ganz rechts (1.000 je Gruppe): Die 0 liegt draußen; geschoben wird nach links. */
const NI_NULL_START = ANFASSEN_N.length - 1;

function NullImIntervall({ schrittA2 }: { schrittA2: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [schaetzI, setSchaetzI] = useState(5);
  const [geschaetzt, setGeschaetzt] = useState(false);
  const [ni, setNiRoh] = useState(NI_NULL_START);
  const [nullGesehen, setNullGesehen] = useState(false);
  const [ref, W] = useBreite();
  const reglerRef = useRef<HTMLDivElement>(null);
  const frei = useAufdecken(QUESTIONS.a2);
  const fertig = !!status[0];
  const positionen = fertig ? ANFASSEN_N.length + 1 : ANFASSEN_N.length;
  const nIndex = Math.min(ni, positionen - 1), echt = nIndex === ANFASSEN_N.length;
  const zeile = echt ? undefined : ANFASSEN_N[nIndex];
  const [o, m] = ECHT, w = PT03_ABITUR.welch, E = SCHAETZ_N[schaetzI];
  const se = zeile ? zeile.se : SE_ECHT, t = zeile ? zeile.t : Math.abs(w.t);
  const ki: [number, number] = zeile ? [zeile.lo, zeile.hi] : [-w.hi, -w.lo];
  const nText = zeile ? whole(zeile.n) : `${whole(o.n)} und ${whole(m.n)}`;
  const setNi = (i: number) => { setNiRoh(i); if (i < ANFASSEN_N.length && ANFASSEN_N[i].lo <= 0) setNullGesehen(true); };
  const festlegen = () => { setGeschaetzt(true); requestAnimationFrame(() => reglerRef.current?.querySelector('input')?.focus()); };
  const vonVorn = () => { setSchaetzI(5); setGeschaetzt(false); setNiRoh(NI_NULL_START); setNullGesehen(false); };
  const signifikant = <Begriff id="signifikanzniveau">signifikant</Begriff>;
  const bewertung = E <= 20 ? 'Das ist deutlich zu wenig.' : E < ANFASSEN_N_MIN ? 'Das ist etwas zu wenig.' : E <= 75 ? 'Das trifft es gut.' : E <= 150 ? 'Es reichen weniger.' : 'Es reichen viel weniger.';

  const stufen: Stufe[] = [
    { titel: 'Wann fällt die 0 hinein?',
      aufgabe: {
        auftrag: geschaetzt
          ? 'Schieb den Regler nach links, bis die 0 ins Intervall fällt. Stell dann die kleinste Gruppengröße ein, bei der die 0 noch draußen liegt.'
          : 'Das Bild kennst du aus Aufgabe 2: Signal, Rauschen (der Standardfehler) und das 95-%-Konfidenzintervall bei gedachten, gleich großen Gruppen. Bevor du schiebst: Ab wie vielen Befragten je Gruppe wäre ein Unterschied wie dieser kaum noch durch Zufall zu erklären? Stell deine Schätzung ein und leg sie fest.',
        pruefen: () => {
          if (!geschaetzt) return { ok: false, unvollstaendig: true, hinweis: 'Leg zuerst unter dem Bild deine Schätzung fest.' };
          if (!nullGesehen) return { ok: false, unvollstaendig: true, hinweis: 'Schieb den Regler zuerst so weit nach links, dass die 0 ins Intervall fällt.' };
          if (!zeile) return { ok: false, hinweis: 'Stell eine der gedachten Gruppengrößen ein.' };
          if (zeile.n === N_NULL) return { ok: true };
          return { ok: false, hinweis: zeile.lo <= 0 ? `Bei ${whole(zeile.n)} je Gruppe liegt die 0 im Intervall.` : `Bei ${whole(zeile.n)} je Gruppe liegt die 0 draußen, aber es geht noch kleiner.` };
        },
        hilfe: 'Achte auf das linke Ende des Intervalls: Liegt es links oder rechts der senkrechten Linie bei 0?',
      },
      satz: <>Ab {N_NULL} je Gruppe liegt die 0 draußen: Dann wäre der Unterschied {signifikant}. Du hattest geschätzt: ab {whole(E)} je Gruppe. {bewertung}</>,
      zahlen: <>Liegt die 0 im Intervall, heißt das nicht „kein Unterschied“, sondern „mit so wenigen Befragten nicht entschieden“. Genau gerechnet reicht es ab {ANFASSEN_N_MIN} je Gruppe (p knapp unter 0,05). Die echte Stichprobe hat rund 1.700 je Gruppe, jetzt ganz rechts im Regler: Standardfehler {de(w.se, 3)}, t = {de(Math.abs(w.t), 2)}, p &lt; 0,001, Intervall {de(-w.hi, 2)} bis {de(-w.lo, 2)} Punkte. <span className="af-hilfe">R druckt t = {de(w.t, 3)} und das Intervall {de(w.lo, 3)} bis {de(w.hi, 3)}: Das Minus heißt nur, dass R ohne minus mit Abitur rechnet.</span></>,
      bild: 'das Signal mit dem Rauschen (Standardfehler), darunter das 95-%-Konfidenzintervall bei der eingestellten Gruppengröße und eine senkrechte Linie bei 0; liegt die 0 darin, ist das Intervall gestrichelt und grau. Vor dem Schieben ein Regler für deine Schätzung. Nach dem Prüfen steht ganz rechts im Regler zusätzlich die echte Stichprobe.' },
  ];
  const gesperrt = frei ? undefined
    : <p className="af-gesperrt">Diese Übung zeigt zum Schluss die echte Stichprobe, also Antworten auf die Fragen von Aufgabe 2. Sie öffnet sich, sobald dort in <a href="#a2-3">{`Schritt ${schrittA2}`}</a> alle Fragen richtig sind.</p>;
  const breite = Math.min(W, 680);
  const zeileT = zeile
    ? `Standardfehler bei ${nText} je Gruppe: ${de(se, 3)} Punkte, t ≈ ${de(t, 1)}.`
    : `Echte Stichprobe (${nText} Befragte): Standardfehler ${de(se, 3)} Punkte, t ≈ ${de(t, 1)}.`;
  const stand = JSON.stringify([stufe, geschaetzt, schaetzI, nIndex, nullGesehen]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} gesperrt={gesperrt} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref} hidden={!!gesperrt}>
      {gesperrt ? null : <SignalBild W={breite} se={se} t={t} zaehlen ki={geschaetzt ? ki : undefined} />}
    </div>
    {gesperrt ? null : <>
      <SignalLegende ki={geschaetzt} />
      {!geschaetzt ? <>
        <Regler label="Deine Schätzung: ab wie vielen Befragten je Gruppe kaum noch Zufall?" anzahl={SCHAETZ_N.length} index={schaetzI} setIndex={setSchaetzI}
          anzeige={i => `ab ${whole(SCHAETZ_N[i])}`} wertText={i => `ab ${whole(SCHAETZ_N[i])} Befragten je Gruppe`} />
        <div className="af-knoepfe"><button type="button" className="knopf" onClick={festlegen}>Schätzung festlegen</button></div>
      </> : <div ref={reglerRef}>
        <Regler label="Befragte je Gruppe" anzahl={positionen} index={nIndex} setIndex={setNi}
          anzeige={i => (i === ANFASSEN_N.length ? `echt: ${whole(o.n)} und ${whole(m.n)}` : whole(ANFASSEN_N[i].n))}
          wertText={i => (i === ANFASSEN_N.length ? `echte Stichprobe, ${whole(o.n)} und ${whole(m.n)} Befragte` : `${whole(ANFASSEN_N[i].n)} Befragte je Gruppe`)} />
        <p className="af-zahlen af-rechnung" aria-live="polite">{`${zeileT} 95-%-Konfidenzintervall: ${de(ki[0], 2)} bis ${de(ki[1], 2)} Punkte; die 0 liegt ${ki[0] <= 0 ? 'darin' : 'draußen'}.`}</p>
        <p className="af-hilfe-zeile">{fertig
          ? 'Der Regler zeigt gedachte, gleich große Gruppen mit denselben Mittelwerten und Streuungen; ganz rechts steht die echte Stichprobe.'
          : `Deine Schätzung: ab ${whole(E)} Befragten je Gruppe. Der Regler zeigt gedachte, gleich große Gruppen mit denselben Mittelwerten und Streuungen.`}</p>
      </div>}
    </>}
  </Stufen>;
}

export const BAUSTEINE: Record<string, Baustein> = {
  AnfassenBeispiel: () => <Beispiel />,
  AnfassenSignal: () => <Signal schrittA1={4} schrittA2={4} />,
  AnfassenKreuz: () => <Kreuz schrittA1={4} />,
  AnfassenNull: () => <NullImIntervall schrittA2={4} />,
  ...BAUSTEINE_WEITER,
  ...BAUSTEINE_BAND,
};
