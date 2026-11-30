// Kapitel 7, Aufgabe 2, Schritt 1 „Zum Anfassen“ (Baustein AnfassenSignal, eingebunden über BAUSTEINE in bausteine.tsx).
// Konzept A „Ein Pfeil wird ein Punkt“ (30.11.2026) nach dem freigegebenen Prototyp
// docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/prototyp/k07-a2-konzept-a.html (Auftrag .superpowers/sdd/s7-a2-konzept-a/
// einbau-auftrag.md); die Texte sind die des Prototyps. Vorher (bis 30.11.2026 morgens) Prototyp k07-a2-v3.html mit zwei Reihen von
// Mittelwerten, Standardfehlern je Gruppe, der Tabelle „Zwei typische Abstände“ und einer Glocke; davor vier Teile mit grauem Balken.
// Oben stehen der Kasten „Deine Frage in Aufgabe 2“ und die Hinführung (nur bei Teil 1). Ein Bild für alle Teile: die Achse für den Unterschied.
//  Teil 1 „Wie stark wackelt dein Unterschied?“: Gedankenspiel, die Befragten im ALLBUS sind ganz Deutschland. Die Umfrage 30-mal wiederholen;
//     oben zeigt eine Mini-Skala die beiden Mittelwerte und den Pfeil, unten landet seine Länge als Punkt. Handgriff: das gelbe Band um 0,66 für
//     zwei von drei Punkten. Danach der Standardfehler des Unterschieds und grau gestrichelt zwei einzelne Personen (zehnmal so breit).
//  Teil 2 „Ist 0,66 mehr als Zufall?“: lila Stücke von je einem Standardfehler an den orangen Balken legen (3). Danach rutschen die Punkte
//     auf die 0, darüber blendet die t-Verteilung ein (195 Freiheitsgrade): grüner Bereich ± 2 Standardfehler, schraffierte Ränder (etwa 5 von
//     100), dunkel die winzige p-Fläche jenseits von ± 0,66, darunter eine Achse in Standardfehlern.
//  Teil 3 „Welche wahren Unterschiede passen?“: Stücke zu jeder Seite um dein Ergebnis (2): das Konfidenzintervall 0,21 bis 1,11; danach ein
//     Schlussbild ohne Zahlen, die Wolke bei 100 und bei rund 1.700 je Gruppe.
// Jeder Teil endet mit „Für deine Frage“ und dem zugeklappten Kasten „So steht es im Lehrbuch“. Alle Teile zeigen Ergebnisse von Aufgabe 1 und
// öffnen sich erst, wenn deren Fragen richtig sind. Der Stand bleibt beim Blättern erhalten; „Von vorn“ (am letzten Teil) setzt alles zurück.
// Gerüst, Sperre und Breite aus dem Baukasten (lernpfad/react/anfassen/); Regler mit − und + und Lehrbuch-Kasten aus bandvonhand.tsx.
// Zahlen: ANFASSEN_UNTERSCHIED, ANFASSEN_MESSEN, ANFASSEN_N (n = 100) und ANFASSEN_BAND_VON_HAND (1,97) in src/chapter/s07/content.ts,
// geprüft in content.test.ts und sitzung07-zahlen.R. Nichts wird gespeichert.
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, Stufen, useAufdecken, useBreite, useStatus, type Pruefung, type Stufe } from '@lernpfad/anfassen';
import {
  ANFASSEN_BAND_VON_HAND, ANFASSEN_MESSEN, ANFASSEN_N, ANFASSEN_UNTERSCHIED, KERN_FRAGEN, PT03_ABITUR, QUESTIONS, punktSpalte, umfragenUnterschied,
} from '@atlas/chapter/s07/content';
import { de as deZahl } from '@atlas/chapter/s07/format';
import { FeinRegler, Gl, LbBruch, Lehrbuch } from './bandvonhand';
import './anfassen.css';

/* ---------- Daten ---------- */

/** Die Fragen von Aufgabe 1, die der Lernpfad im Kern zeigt; ihre Antworten öffnen Aufgabe 2. */
const KERN_A1 = QUESTIONS.a1.filter(q => KERN_FRAGEN.a1.includes(q.id));
const U = ANFASSEN_UNTERSCHIED, MS = ANFASSEN_MESSEN;
const UMFRAGEN = umfragenUnterschied();
const DS = UMFRAGEN.map(u => u.diff);
const ANZ = U.anzahl;
const [O, MI] = PT03_ABITUR.groups;
/** Unterschied mit minus ohne Abitur, wie in Aufgabe 1 (0,660). */
const DIFF = MI.mean - O.mean;
const Z100 = ANFASSEN_N.find(r => r.n === U.n)!;
/** Standardfehler des Unterschieds bei 100 je Gruppe (0,223): eine Seite des Bands, ein lila Stück. */
const SE = Z100.se;
/** t-Quantil bei 195 Welch-Freiheitsgraden (1,972), für den Lehrbuch-Kasten in Teil 3. */
const Q_R = ANFASSEN_BAND_VON_HAND.quantile[1].q;
/** Schlussbild ohne Zahlen: Mit den echten Gruppen (rund 1.700 je Gruppe) wird die Wolke um SE echt ÷ SE bei 100 schmaler (0,24). */
const FAKTOR_ECHT = PT03_ABITUR.welch.se / SE;
/** Halbe Breite des Bands in Teil 1: 0,04 bis 0,60 in Schritten von 0,02. */
const HALB = Array.from({ length: Math.round((U.band.bis - U.band.von) / U.band.schritt) + 1 }, (_, i) => Math.round((U.band.von + i * U.band.schritt) * 100) / 100);
const I_ZEIG = HALB.indexOf(U.zeig);
const MAX_STUECKE = 6, MAX_SEITEN = 4;
/** Geschützter Bindestrich: „95‑%‑Konfidenzintervall“, „30‑mal“ und „t‑Wert“ brechen nicht um. */
const NB = '‑';
const T = { WACKELN: 0, STUECKE: 1, INTERVALL: 2 };

/** Zahl mit zwei Nachkommastellen (wie im Prototyp), echtes Minus, −0,00 wird 0,00. */
const de = (v: number, d = 2) => deZahl(Math.abs(v) < 1e-12 ? 0 : v, d);
const stuecke = (s: number) => (s === 1 ? '1 Stück' : `${s} Stücke`);
const imBand = (k: number, h: number) => DS.slice(0, k).filter(d => Math.abs(d - DIFF) <= h + 1e-9).length;
/** t-Dichte (ohne Vorfaktor) mit 195 Freiheitsgraden, auf der Punkte-Achse mit dem Standardfehler skaliert; 1 bei der 0. */
const tDichte = (v: number) => Math.pow(1 + (v / SE) ** 2 / U.df, -(U.df + 1) / 2);

/* ---------- Bilder ---------- */

type X = ((v: number) => number) & { pl: number; pr: number };
function achse(W: number, von: number, bis: number, pl = 16, pr = 16): X {
  const x = ((v: number) => pl + (Math.min(bis, Math.max(von, v)) - von) / (bis - von) * (W - pl - pr)) as X;
  x.pl = pl; x.pr = pr;
  return x;
}
function Striche({ x, W, von, bis, y, schritt }: { x: X; W: number; von: number; bis: number; y: number; schritt: number }) {
  const jede = (schritt / (bis - von)) * (W - x.pl - x.pr) < 34 ? 2 : 1;
  const werte: number[] = [];
  for (let v = Math.ceil(von / schritt - 1e-9) * schritt; v <= bis + 1e-9; v += schritt) werte.push(Math.round(v * 10) / 10);
  return <>
    <line className="k7-w-strich" x1={x.pl} x2={W - x.pr} y1={y} y2={y} />
    {werte.map(r => <g key={r}>
      <line className="k7-w-strich" x1={x(r)} x2={x(r)} y1={y} y2={y + 5} />
      {Math.round(r / schritt) % jede === 0 ? <text x={x(r)} y={y + 18} textAnchor="middle" className="af-text klein">{de(r, 1)}</text> : null}
    </g>)}
  </>;
}
/** Punkte gestapelt in Fächern von Punktbreite (wie die Punkte-Achse aus Sitzung 5). */
function Stapel({ x, werte, yBase, r, klasse = 'k7-w-punkt', neu = -1 }: { x: X; werte: number[]; yBase: number; r: number; klasse?: string; neu?: number }) {
  const sch = 2 * r + 1, z: Record<number, number> = {};
  return <>{werte.map((v, i) => {
    const f = Math.round((x(v) - x.pl) / sch); z[f] = (z[f] ?? 0) + 1;
    return <circle key={i} className={`${klasse}${i === neu ? ' neu' : ''}`} cx={x.pl + f * sch} cy={yBase - (z[f] - 1) * sch - r - 1} r={r} />;
  })}</>;
}
/** Teil 1: Punkte in Spalten von 0,02 Punkten (punktSpalte in content.ts). Die Bandränder liegen auf ungeraden Hundertsteln, die Spalten auf
 *  geraden: Kein gezeichneter Punkt liegt auf dem Rand, und im Band liegt im Bild genau, was gezählt wird (Einbau-Prüfung, 30.11.2026). */
function Spalten({ x, werte, yBase, r, neu = -1 }: { x: X; werte: number[]; yBase: number; r: number; neu?: number }) {
  const sch = 2 * r + 1, z: Record<string, number> = {};
  return <>{werte.map((v, i) => {
    const c = punktSpalte(v), key = c.toFixed(2); z[key] = (z[key] ?? 0) + 1;
    return <circle key={i} className={`k7-w-punkt${i === neu ? ' neu' : ''}`} cx={x(c)} cy={yBase - (z[key] - 1) * sch - r - 1} r={r} />;
  })}</>;
}
const spaltenHoehe = (werte: number[], r: number) => {
  const z: Record<string, number> = {};
  werte.forEach(v => { const key = punktSpalte(v).toFixed(2); z[key] = (z[key] ?? 0) + 1; });
  return Math.max(0, ...Object.values(z)) * (2 * r + 1);
};
const hoehe = (x: X, werte: number[], r: number) => {
  const sch = 2 * r + 1, z: Record<number, number> = {};
  werte.forEach(v => { const f = Math.round((x(v) - x.pl) / sch); z[f] = (z[f] ?? 0) + 1; });
  return Math.max(0, ...Object.values(z)) * sch;
};
const Svg = ({ W, H, children }: { W: number; H: number; children: ReactNode }) =>
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">{children}</svg>;

/** Teil 1: oben die gerade wiederholte Umfrage (zwei Mittelwerte, Pfeil), unten die Achse für den Unterschied mit Punkten und Band. */
function Bild1({ W, k, h, fertig }: { W: number; k: number; h: number; fertig: boolean }) {
  const xo = achse(W, 2.5, 5.5);
  const u = k ? UMFRAGEN[k - 1] : null;
  const x = achse(W, -0.4, 1.8);
  // Punktgröße nach der Spaltenbreite von 0,02 Punkten: höchstens 4,5, mindestens 2 px Radius.
  const r = Math.max(2, Math.min(4.5, (x(U.spalte) - x(0)) / 2 - 0.2));
  const H = Math.max(6 * (2 * r + 1), spaltenHoehe(DS, r));
  const yT = 104, yTop = yT + (fertig ? 26 : 12), yBase = yTop + H + 8, yp = yT + 18;
  return <Svg W={W} H={yBase + 40}>
    <text x={xo.pl} y={14} className="af-text fett">{k ? `Umfrage ${k}: die beiden Mittelwerte` : 'Noch keine Umfrage wiederholt'}</text>
    {u ? <>
      <line className="k7-w-wahr" x1={xo(u.ohne)} x2={xo(u.ohne)} y1={24} y2={58} />
      <line className="k7-w-wahr" x1={xo(u.mit)} x2={xo(u.mit)} y1={24} y2={58} />
      <line className="k7-pfeil" x1={xo(u.ohne)} x2={xo(u.mit) - 8} y1={41} y2={41} />
      <path className="k7-pfeilkopf" d={`M${xo(u.mit) - 9},34 L${xo(u.mit)},41 L${xo(u.mit) - 9},48 Z`} />
      <text x={xo(u.ohne) - 5} y={33} textAnchor="end" className="af-text">{`ohne ${de(u.ohne)}`}</text>
      <text x={xo(u.mit) + 5} y={33} className="af-text">{`mit ${de(u.mit)}`}</text>
    </> : null}
    <Striche x={xo} W={W} von={2.5} bis={5.5} y={62} schritt={0.5} />
    <text x={x.pl} y={yT} className="af-text fett">{W < 440 ? 'Jeder Pfeil wird ein Punkt' : 'Unterschied je Umfrage: Jeder Pfeil wird ein Punkt'}</text>
    {fertig ? <>
      <line className="k7-personen" x1={x(DIFF - U.einzel)} x2={x(DIFF + U.einzel)} y1={yp} y2={yp} />
      <path className="k7-personen" d={`M${x(-0.4) + 9},${yp - 6} L${x(-0.4) + 1},${yp} L${x(-0.4) + 9},${yp + 6}`} />
      <path className="k7-personen" d={`M${x(1.8) - 9},${yp - 6} L${x(1.8) - 1},${yp} L${x(1.8) - 9},${yp + 6}`} />
      <text x={W / 2} y={yp - 4} textAnchor="middle" className="af-text klein">zwei einzelne Personen: reicht weit aus dem Bild</text>
    </> : null}
    <rect className="k7-w-band" x={x(DIFF - h)} y={yTop} width={Math.max(2, x(DIFF + h) - x(DIFF - h))} height={yBase - yTop} rx={3} />
    <line className="af-null" x1={x(0)} x2={x(0)} y1={yTop} y2={yBase} />
    <Spalten x={x} werte={DS.slice(0, k)} yBase={yBase} r={r} neu={fertig ? -1 : k - 1} />
    <line className="k7-m-erg" x1={x(DIFF)} x2={x(DIFF)} y1={yTop - 4} y2={yBase + 2} />
    <Striche x={x} W={W} von={-0.4} bis={1.8} y={yBase + 2} schritt={0.2} />
    <text x={x(0)} y={yBase + 34} textAnchor="middle" className="af-text klein">0: kein Unterschied</text>
    <text x={x(DIFF)} y={yBase + 34} textAnchor="middle" className="af-text fett k7-m-erg-t">wahr: 0,66</text>
  </Svg>;
}

/** Teil 2: oranger Balken und lila Stücke; nach dem Prüfen rutschen die Punkte aus Teil 1 auf die 0, darüber die t-Verteilung. */
function Bild2({ W, stuecke: n, fertig, gerutscht }: { W: number; stuecke: number; fertig: boolean; gerutscht: boolean }) {
  const muster = useId().replace(/:/g, '');
  const r = W < 500 ? 3.5 : 4.5, x = achse(W, -0.8, 1.4), H = Math.max(hoehe(x, DS, r), 72);
  const yTop = 22, yBase = yTop + H + 6, ySig = yBase + 10, ySt = ySig + 26, yAx = ySt + 26;
  const dx = x(0) - x(DIFF), hk = H - 2;
  const yv = (v: number) => yBase - hk * tDichte(v);
  const pkt = (a: number, b: number, n2 = 60) => Array.from({ length: n2 + 1 }, (_, i) => { const v = a + (b - a) * i / n2; return `${x(v).toFixed(1)},${yv(v).toFixed(1)}`; }).join(' ');
  const flaeche = (a: number, b: number, cls: string, fill?: string) => <polygon className={cls} style={fill ? { fill } : undefined} points={`${x(a)},${yBase} ${pkt(a, b)} ${x(b)},${yBase}`} />;
  const txt = 'dein Unterschied 0,66', breit = x(DIFF) - x(0) > txt.length * 6.6 + 8;
  const yT = yAx + 38, H2 = fertig ? yT + 28 : yAx + 24;
  return <Svg W={W} H={H2}>
    <defs>
      <pattern id={`${muster}-r`} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={6} height={6} className="k7-t-rand-grund" /><line x1={0} y1={0} x2={0} y2={6} className="k7-t-rand-linie" />
      </pattern>
    </defs>
    {fertig ? <g className="k7-einblenden">
      {flaeche(-0.8, -2 * SE, 'k7-t-rand', `url(#${muster}-r)`)}{flaeche(-2 * SE, 2 * SE, 'k7-t-mitte')}{flaeche(2 * SE, 1.4, 'k7-t-rand', `url(#${muster}-r)`)}
      {flaeche(-0.8, -DIFF, 'k7-t-p')}{flaeche(DIFF, 1.4, 'k7-t-p')}
    </g> : null}
    <g className="k7-wolke" style={fertig && gerutscht ? { transform: `translate(${dx}px,0)` } : undefined}>
      <Stapel x={x} werte={DS} yBase={yBase} r={r} klasse="k7-w-punkt blass" />
    </g>
    {fertig ? <g className="k7-einblenden">
      <polyline className="k7-t-kurve" points={pkt(-0.8, 1.4, 120)} />
      {[-2 * SE, 2 * SE].map(v => <line key={v} className="k7-t-grenze" x1={x(v)} x2={x(v)} y1={yv(v) - 8} y2={yBase} />)}
    </g> : null}
    <text x={x.pl} y={12} className="af-text fett">{fertig ? (W < 440 ? 'Auf die 0 gerutscht: die t-Verteilung' : 'Dieselben 30 Punkte, auf die 0 gerutscht, und die t-Verteilung') : 'Deine 30 Punkte aus dem Gedankenspiel'}</text>
    <rect className="af-signal" x={x(0)} y={ySig} width={x(DIFF) - x(0)} height={18} rx={3} />
    {breit ? <text x={(x(0) + x(DIFF)) / 2} y={ySig + 13} textAnchor="middle" className="af-text fett">{txt}</text>
      : <text x={x(DIFF) + 5} y={ySig + 13} className="af-text fett">0,66</text>}
    {Array.from({ length: n }, (_, i) => { const a = x(i * SE), b = x((i + 1) * SE); return <g key={i}>
      <rect className={`k7-se-stueck${i % 2 ? ' alt' : ''}`} x={a} y={ySt} width={b - a} height={18} rx={3} />
      {b - a > 14 ? <text x={(a + b) / 2} y={ySt + 13} textAnchor="middle" className="k7-m-stueck-t">{String(i + 1)}</text> : null}
    </g>; })}
    <line className="af-null" x1={x(0)} x2={x(0)} y1={yTop - 6} y2={yAx} />
    <line className="k7-m-erg" x1={x(DIFF)} x2={x(DIFF)} y1={yTop - 6} y2={yAx} />
    {fertig ? <g className="k7-einblenden">
      <line className="k7-spiegel" x1={x(-DIFF)} x2={x(-DIFF)} y1={yTop - 6} y2={yBase} />
      <text x={x(-DIFF)} y={yBase + 14} textAnchor="middle" className="af-text fett k7-m-erg-t">{de(-DIFF)}</text>
    </g> : null}
    <Striche x={x} W={W} von={-0.8} bis={1.4} y={yAx} schritt={0.2} />
    {fertig ? <>
      <line className="k7-lila-achse" x1={x.pl} x2={W - x.pr} y1={yT - 12} y2={yT - 12} />
      {Array.from({ length: 10 }, (_, i) => i - 3).filter(k => k * SE >= -0.8 && k * SE <= 1.4).map(k => <g key={k}>
        <line className="k7-lila-achse" x1={x(k * SE)} x2={x(k * SE)} y1={yT - 12} y2={yT - 7} />
        <text x={x(k * SE)} y={yT + 4} textAnchor="middle" className="af-text k7-lila-t">{k < 0 ? `−${-k}` : String(k)}</text>
      </g>)}
      <text x={W - x.pr} y={yT + 22} textAnchor="end" className="af-text klein">obere Zahlen: Punkte, lila: Standardfehler (t)</text>
    </> : null}
  </Svg>;
}

/** Teil 3: Stücke zu jeder Seite um dein Ergebnis; nach dem Prüfen das Intervall und das Schlussbild 100 gegen 1.700 je Gruppe (ohne Zahlen). */
function Bild3({ W, k, fertig }: { W: number; k: number; fertig: boolean }) {
  const x = achse(W, -0.4, 1.8), r = W < 500 ? 3 : 3.5;
  const teile: ReactNode[] = [];
  let y = 26;
  for (let i = 0; i < k; i++) [[DIFF - (i + 1) * SE, DIFF - i * SE], [DIFF + i * SE, DIFF + (i + 1) * SE]].forEach(([a, b], j) => {
    teile.push(<g key={`s${i}-${j}`}>
      <rect className={`k7-se-stueck${i % 2 ? ' alt' : ''}`} x={x(a)} y={y} width={x(b) - x(a)} height={18} rx={3} />
      <text x={(x(a) + x(b)) / 2} y={y + 13} textAnchor="middle" className="k7-m-stueck-t">{String(i + 1)}</text>
    </g>);
  });
  y += 26;
  if (fertig) {
    const [lo, hi] = [MS.lo, MS.hi], yy = y + 8;
    teile.push(<g key="ki">
      <line className="k7-m-ki" x1={x(lo)} x2={x(hi)} y1={yy} y2={yy} />
      <line className="k7-m-ki" x1={x(lo)} x2={x(lo)} y1={yy - 8} y2={yy + 8} />
      <line className="k7-m-ki" x1={x(hi)} x2={x(hi)} y1={yy - 8} y2={yy + 8} />
      <text x={x(lo)} y={yy + 24} textAnchor="middle" className="af-text fett">{de(lo)}</text>
      <text x={x(hi)} y={yy + 24} textAnchor="middle" className="af-text fett">{de(hi)}</text>
    </g>);
    y += 44;
    const y1 = y + 16 + hoehe(x, DS, r);
    const eng = DS.map(d => DIFF + (d - DIFF) * FAKTOR_ECHT), y2 = y1 + 26 + hoehe(x, eng, 2);
    teile.push(<g key="schluss">
      <text x={W - x.pr} y={y + 10} textAnchor="end" className="af-text fett">100 je Gruppe</text>
      <Stapel x={x} werte={DS} yBase={y1} r={r} klasse="k7-w-punkt blass" />
      <text x={W - x.pr} y={y1 + 18} textAnchor="end" className="af-text fett">{W < 440 ? '1.700 je Gruppe' : 'rund 1.700 je Gruppe: viel schmaler'}</text>
      <Stapel x={x} werte={eng} yBase={y2} r={2} />
    </g>);
    y = y2 + 4;
  }
  return <Svg W={W} H={y + 42}>
    <line className="af-null" x1={x(0)} x2={x(0)} y1={4} y2={y + 4} />
    <line className="k7-m-erg" x1={x(DIFF)} x2={x(DIFF)} y1={4} y2={y + 4} />
    <text x={x(DIFF) + 6} y={14} className="af-text fett k7-m-erg-t">dein Ergebnis 0,66</text>
    {teile}
    <Striche x={x} W={W} von={-0.4} bis={1.8} y={y + 4} schritt={0.2} />
    <text x={x(0)} y={y + 36} textAnchor="middle" className="af-text klein">0: kein Unterschied</text>
  </Svg>;
}

/* ---------- Legenden ---------- */

const LG = {
  mw: <line x1={11} x2={11} y1={1} y2={15} className="k7-w-wahr" />,
  pfeil: <><line className="k7-pfeil" x1={2} x2={15} y1={8} y2={8} /><path className="k7-pfeilkopf" d="M14,3 L21,8 L14,13 Z" /></>,
  punkt: <circle cx={11} cy={8} r={5} className="k7-w-punkt" />,
  blass: <circle cx={11} cy={8} r={5} className="k7-w-punkt blass" />,
  band: <rect x={2} y={3} width={18} height={10} rx={2} className="k7-w-band" />,
  erg: <line x1={11} x2={11} y1={1} y2={15} className="k7-m-erg" />,
  null: <line x1={11} x2={11} y1={1} y2={15} className="af-null" />,
  personen: <line x1={1} x2={21} y1={8} y2={8} className="k7-personen" />,
  signal: <rect x={1} y={3} width={20} height={10} rx={2} className="af-signal" />,
  stueck: <rect x={1} y={3} width={20} height={10} rx={2} className="k7-se-stueck" />,
  kurve: <path d="M1,14 C6,14 7,2 11,2 C15,2 16,14 21,14" className="k7-t-kurve" />,
  tmitte: <path d="M5,14 C7,10 8,2 11,2 C14,2 15,10 17,14 Z" className="k7-t-mitte" />,
  trand: <><defs><pattern id="k7-a2-lg-rand" width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width={4} height={4} className="k7-t-rand-grund" /><line x1={0} y1={0} x2={0} y2={4} className="k7-t-rand-linie" />
  </pattern></defs><rect x={2} y={2} width={18} height={12} className="k7-t-rand" style={{ fill: 'url(#k7-a2-lg-rand)' }} /></>,
  tp: <><rect x={2} y={9} width={5} height={5} className="k7-t-p" /><rect x={15} y={9} width={5} height={5} className="k7-t-p" /></>,
  ki: <><line x1={2} x2={20} y1={8} y2={8} className="k7-m-ki" /><line x1={2} x2={2} y1={2} y2={14} className="k7-m-ki" /><line x1={20} x2={20} y1={2} y2={14} className="k7-m-ki" /></>,
};

/* ---------- So steht es im Lehrbuch (zugeklappt) ---------- */

const Wurzel = ({ children }: { children: ReactNode }) => <span className="k7-lb-wurzel">
  <svg className="k7-lb-radix" viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M1,64 L7,57 L13,98 L23.5,1" /></svg>
  <span className="k7-lb-radikand">{children}</span>
</span>;
const DIFF_X = <>x̄<sub>1</sub> − x̄<sub>2</sub></>;

function LehrbuchSE() {
  return <Lehrbuch zu text="S E des Unterschieds ist gleich die Wurzel aus s 1 Quadrat durch n 1 plus s 2 Quadrat durch n 2"
    formel={<><span>SE</span><Gl /><Wurzel>
      <LbBruch oben={<span className="k7-lb-lila">s<sub>1</sub><sup>2</sup></span>} unten={<span className="k7-lb-blau">n<sub>1</sub></span>} /><Gl z="+" />
      <LbBruch oben={<span className="k7-lb-lila">s<sub>2</sub><sup>2</sup></span>} unten={<span className="k7-lb-blau">n<sub>2</sub></span>} />
    </Wurzel></>}
    legende={[[<span className="k7-lb-lila">s</span>, 'die Standardabweichungen der beiden Gruppen aus Aufgabe 1'], [<span className="k7-lb-blau">n</span>, 'die Zahl der Befragten je Gruppe']]}>
    <p className="k7-lb-zahlen">{`Mit deinen Zahlen: √(${deZahl(O.sd, 3)}² ÷ 100 + ${deZahl(MI.sd, 3)}² ÷ 100) ≈ ${deZahl(SE, 3)}.`}</p>
    <p className="k7-lb-zahlen">{`Für eine einzelne Gruppe heißt die Formel SE = s ÷ √n. Ohne Abitur ist das ${deZahl(O.sd, 3)} ÷ 10 ≈ ${deZahl(O.sd / 10, 3)}, mit Abitur ${deZahl(MI.sd, 3)} ÷ 10 ≈ ${deZahl(MI.sd / 10, 3)}.`}</p>
    <p className="k7-lb-zahlen">{`Zwei einzelne Personen streuen um √(${deZahl(O.sd, 3)}² + ${deZahl(MI.sd, 3)}²) ≈ ${de(U.einzel)}. Geteilt durch √100 = 10 ergibt das wieder ${deZahl(SE, 3)}. Im Mittelwert aus 100 Antworten gleichen sich hohe und niedrige Antworten aus.`}</p>
    <p>R braucht keine wiederholten Umfragen. Es rechnet mit den Standardabweichungen deiner einen Umfrage.</p>
  </Lehrbuch>;
}

function LehrbuchT() {
  return <Lehrbuch zu text="t ist gleich x quer 1 minus x quer 2, geteilt durch S E"
    formel={<><span>t</span><Gl /><LbBruch oben={<span className="k7-lb-orange">{DIFF_X}</span>} unten={<span className="k7-lb-lila">SE</span>} /></>}
    legende={[[<span className="k7-lb-orange">{DIFF_X}</span>, 'der Unterschied der Mittelwerte, dein oranger Balken'], [<span className="k7-lb-lila">SE</span>, 'der Standardfehler, dein lila Stück']]}>
    <p className="k7-lb-zahlen">{`Mit deinen Zahlen: t = ${deZahl(DIFF, 3)} ÷ ${deZahl(SE, 3)} ≈ ${de(DIFF / SE)}. Mit dem ungerundeten Standardfehler kommt R auf ${de(Z100.t)}.`}</p>
    <p>{`Die Kurve ist die t-Verteilung mit rund ${U.df} Freiheitsgraden. Bei so vielen Befragten gleicht sie fast der Normalverteilung, mehr dazu in Übung 7.`}</p>
  </Lehrbuch>;
}

function LehrbuchKI() {
  return <Lehrbuch zu text="Konfidenzintervall: x quer 1 minus x quer 2, plus minus t mal S E"
    formel={<><span className="k7-lb-orange">({DIFF_X})</span><Gl z="±" /><span className="k7-lb-gruen">t<sub>0,975</sub></span><Gl z="×" /><span className="k7-lb-lila">SE</span></>}
    legende={[
      [<span className="k7-lb-orange">{DIFF_X}</span>, 'dein Ergebnis, die Mitte des Intervalls'],
      [<span className="k7-lb-gruen">t<sub>0,975</sub></span>, `etwa 2. Der genaue Wert hängt von den Freiheitsgraden ab. Bei 100 Befragten je Gruppe ist er ${de(Q_R)}.`],
      [<span className="k7-lb-lila">SE</span>, 'der Standardfehler'],
    ]}>
    <p className="k7-lb-zahlen">{`Mit deinen Zahlen rechnet R: ${deZahl(DIFF, 3)} ± ${de(Q_R)} × ${deZahl(SE, 3)}, also ${deZahl(Z100.lo, 3)} bis ${deZahl(Z100.hi, 3)} Punkte.`}</p>
  </Lehrbuch>;
}

const FuerDich = ({ children }: { children: ReactNode }) => <div className="k7-fuerdich">
  <h5 className="k7-fuerdich-titel">Für deine Frage</h5>
  <p>{children}</p>
</div>;
/** Mehrere Absätze in der einen Zeile `zahlen` des Baukastens (ein `<p>`): als Blöcke. */
const Absatz = ({ children }: { children: ReactNode }) => <span className="k7-absatz-block">{children}</span>;

/* ---------- Aufgabe 2, Schritt 1 ---------- */

export function Signal({ schrittA1 }: { schrittA1: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [k, setK] = useState(0);
  const [hi, setHiRoh] = useState(0);
  const [letzte, setLetzte] = useState<'ziehen' | 'regler' | null>(null);
  const [s, setS] = useState(0);
  const [kk, setKk] = useState(0);
  const [gerutscht, setGerutscht] = useState(false);
  const [ref, Wroh] = useBreite();
  const a1Frei = useAufdecken(KERN_A1);
  const frageId = useId();
  const fertig = (i: number) => !!status[i];
  const gezeigt = (i: number) => status[i] === 'gezeigt';
  const W = Math.max(280, Math.min(680, Wroh || 680));
  const vonVorn = () => { setK(0); setHiRoh(0); setLetzte(null); setS(0); setKk(0); setGerutscht(false); };
  const ziehe = (n: number) => { setK(alt => Math.min(ANZ, alt + n)); setLetzte('ziehen'); };
  const setHi = (i: number) => { setHiRoh(i); setLetzte('regler'); };
  // Teil 2: Nach dem Prüfen stehen die Punkte erst um 0,66 und rutschen dann auf die 0 (CSS-Übergang; bei weniger Bewegung sofort).
  const fertig2 = fertig(T.STUECKE);
  useEffect(() => {
    if (!fertig2 || gerutscht || stufe !== T.STUECKE) return;
    let b = 0;
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setGerutscht(true)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, [fertig2, gerutscht, stufe]);

  // Was im Bild steht: nach „Zeig es mir“ die Lösung; der eigene Versuch bleibt im Zustand für den Satz danach.
  const k1 = gezeigt(T.WACKELN) ? ANZ : k, h1 = HALB[gezeigt(T.WACKELN) ? I_ZEIG : hi];
  const s2 = gezeigt(T.STUECKE) ? MS.stuecke : s;
  const k3 = gezeigt(T.INTERVALL) ? MS.seiten : kk;
  const h = HALB[hi];

  // Live-Zeile: nur was sich beim Bedienen ändert, aus dem eigenen Stand (nach „Zeig es mir“ keine neue Ansage).
  const live1 = letzte === 'ziehen' && k
    ? `Umfrage ${k}: ohne ${de(UMFRAGEN[k - 1].ohne)}, mit ${de(UMFRAGEN[k - 1].mit)}, Unterschied ${de(UMFRAGEN[k - 1].diff)}. ${imBand(k, h)} von ${k} im Band.`
    : k ? `± ${de(h)} Punkte: ${imBand(k, h)} von ${k} im Band.` : `Dein Band: ± ${de(h)} Punkte.`;
  const live2 = `${stuecke(s)}, zusammen ${de(s * SE)} Punkte, dein Unterschied 0,66 Punkte.`;
  const live3 = `${kk} Standardfehler zu jeder Seite: ${de(DIFF - kk * SE)} bis ${de(DIFF + kk * SE)} Punkte.`;
  // Zahlenzeile (sichtbar, für Bildschirmleser verborgen): was im Bild steht.
  const u1 = k1 ? UMFRAGEN[k1 - 1] : null;
  const zeile1 = u1 ? `Umfrage ${k1} von ${ANZ}: ohne ${de(u1.ohne)}, mit ${de(u1.mit)}, Unterschied ${de(u1.diff)}. In deinem Band (± ${de(h1)}): ${imBand(k1, h1)} von ${k1} Punkten.`
    : `Noch keine Umfrage wiederholt. Dein Band: ± ${de(h1)} Punkte.`;
  const zeile2 = `Angelegt: ${stuecke(s2)} von je 0,22 Punkten, zusammen ${de(s2 * SE)} Punkte. Dein Unterschied: 0,66 Punkte.`;
  const zeile3 = `Dein Bereich: 0,66 ± ${k3} × 0,22, also ${de(DIFF - k3 * SE)} bis ${de(DIFF + k3 * SE)} Punkte.`;

  const stufen: Stufe[] = [
    { titel: 'Wie stark wackelt dein Unterschied?',
      aufgabe: {
        auftrag: <>Wiederhol die Umfrage {`30${NB}mal`}. Oben zeigt ein Pfeil jedes Mal den Unterschied der beiden Mittelwerte. Unten landet seine Länge als Punkt. Stell dann das gelbe Band um die 0,66 so breit, dass etwa <b>zwei von drei</b> Punkten darin liegen, wie beim Band aus Sitzung 4.</>,
        pruefen: (): Pruefung => {
          if (k < ANZ) return { ok: false, unvollstaendig: true, hinweis: `Wiederhol zuerst alle ${ANZ} Umfragen. Bisher sind es ${k}.` };
          const d = imBand(ANZ, h);
          if (d >= U.fastAlle) return { ok: false, hinweis: `Fast alle Punkte liegen in deinem Band (${d} von 30). Ein Drittel darf draußen liegen.` };
          if (d > U.drinMax) return { ok: false, hinweis: `Dein Band ist noch zu breit: ${d} von 30 Punkten liegen darin.` };
          if (d < U.drinMin) return { ok: false, hinweis: `Dein Band ist noch zu schmal: Nur ${d} von 30 Punkten liegen darin.` };
          return { ok: true };
        },
        hilfe: 'Wie das Band aus Sitzung 4, nur für Unterschiede statt für Personen. Zwei von drei sind bei 30 Punkten etwa 20. Unter dem Bild steht, wie viele gerade darin liegen.',
        gezeigt: `Gezeigt: Ein Band von ± ${de(U.zeig)} Punkten fasst etwa zwei von drei Punkten. Du hattest ± ${de(h)} eingestellt.`,
      },
      satz: <>{status[T.WACKELN] === 'richtig' ? `${imBand(ANZ, h)} von 30 Punkten liegen in deinem Band. ` : ''}Eine Seite des Bands ist der <b><Begriff id="standardfehler">Standardfehler</Begriff></b> des Unterschieds, genau gerechnet 0,22 Punkte. Kurz gesagt: So weit liegt das Ergebnis einer Umfrage typischerweise neben dem wahren Unterschied.</>,
      zahlen: <>Das ist wie die <Begriff id="standardabweichung">Standardabweichung</Begriff> aus Aufgabe 1, nur für Ergebnisse statt für Personen. Vergleichst du nur eine Person ohne mit einer Person mit Abitur, streut der Unterschied zehnmal so breit, grau gestrichelt im Bild. Im Mittelwert aus 100 Antworten gleichen sich hohe und niedrige Antworten aus.</>,
      bild: `oben eine Skala von 2,5 bis 5,5 mit den beiden Mittelwerten der gerade wiederholten Umfrage als roten Strichen und einem orangen Pfeil dazwischen. Darunter eine Achse für den Unterschied der Mittelwerte, gestrichelt die 0, orange der wahre Unterschied 0,66. Jede Umfrage setzt einen Punkt bei ihrem Unterschied. Um die 0,66 liegt dein gelbes Band.${fertig(T.WACKELN) ? ` Darüber grau gestrichelt der Unterschied zweier einzelner Personen, plus minus ${de(U.einzel)}: Er reicht weit aus dem Bild.` : ''}` },
    { titel: a1Frei ? 'Ist 0,66 mehr als Zufall?' : 'Ist der Unterschied mehr als Zufall?',
      aufgabe: {
        auftrag: 'Unten ist der orange Balken dein Unterschied, von der 0 bis 0,66. Ein lila Stück ist ein Standardfehler: eine Seite des Bands aus Teil 1, genau 0,22 Punkte. Leg Stücke ab der 0 an, bis sie das Ende des Balkens erreichen.',
        pruefen: (): Pruefung => {
          if (s === 0) return { ok: false, unvollstaendig: true, hinweis: 'Leg zuerst ein Stück an.' };
          if (s < MS.stuecke) return { ok: false, hinweis: 'Die Stücke reichen noch nicht bis zum Ende des orangen Balkens.' };
          if (s > MS.stuecke) return { ok: false, hinweis: 'Das letzte Stück liegt ganz hinter dem Ende des orangen Balkens. Nimm eins weg.' };
          return { ok: true };
        },
        hilfe: 'Zähl die Stücke bis zum Ende des orangen Balkens. Ragt das letzte nur knapp darüber hinaus, zählt es mit.',
        gezeigt: `Gezeigt: Der Standardfehler passt etwa dreimal in deinen Unterschied. Du hattest ${stuecke(s)} angelegt.`,
      },
      satz: <>Dein Unterschied ist etwa drei Standardfehler lang: Das ist der <b><Begriff id="t-test">{`t${NB}Wert`}</Begriff></b>. Kurz gesagt: so oft passt das Wackeln in deinen Unterschied.</>,
      zahlen: <>
        <Absatz>Wie in Aufgabe 1, Teil 6, nur in Standardfehlern statt in Standardabweichungen.</Absatz>
        <Absatz>Oben sind deine Punkte auf die 0 gerutscht: So wackeln Ergebnisse, wenn es keinen Unterschied gibt. Diese Annahme heißt <b><Begriff id="nullhypothese">Nullhypothese</Begriff></b>. Kurz gesagt: Der wahre Unterschied ist 0. Aus unendlich vielen Punkten wird eine glatte Kurve, die <b><Begriff id="t-verteilung">t-Verteilung</Begriff></b>, kurz gesagt: diese Ergebnisse, in Standardfehlern gemessen.</Absatz>
        <Absatz>Im grünen Bereich liegen etwa 95 von 100 Ergebnissen. Deine 0,66 liegt deutlich draußen, weit außen in den Rändern. Die Fläche jenseits von ± 0,66 ist so schmal, dass man sie kaum sieht: Das ist der <b><Begriff id="p-wert">p-Wert</Begriff></b>. Kurz gesagt: wie oft der Zufall allein ein mindestens so großes Ergebnis liefert. R rechnet ihn aus: unter 1 von 100.</Absatz>
      </>,
      bild: `eine Achse für den Unterschied der Mittelwerte, gestrichelt die 0: kein Unterschied. Dein Unterschied als oranger Balken von 0 bis 0,66. Darunter die angelegten lila Stücke von je 0,22 Punkten.${fertig2 ? ` Darüber deine 30 Punkte aus dem Gedankenspiel, jetzt um die 0 gerutscht, und über ihnen eine glatte Glockenkurve, die t-Verteilung. Ihr grüner Bereich reicht zwei Standardfehler zu jeder Seite, von ${de(-2 * SE)} bis ${de(2 * SE)}: Dort landen etwa 95 von 100. Die Ränder außerhalb sind schraffiert: Dort liegen etwa 5 von 100. Jenseits von ± 0,66, gestrichelt auch bei −0,66, ist die Kurve fast auf null. Diese winzige, dunkel gefüllte Fläche ist der p-Wert. Von den 30 Punkten liegen ${U.inZwei} im grünen Bereich, der weiteste ${de(U.weitNull)} neben der 0, keiner reicht bis 0,66. Unter der Achse eine zweite Beschriftung in Standardfehlern von −3 bis 6: Die 0,66 liegt bei etwa 3.` : ' Darüber deine 30 Punkte aus dem Gedankenspiel um die 0,66.'}` },
    { titel: 'Welche wahren Unterschiede passen?',
      aufgabe: {
        auftrag: <>Leg lila Stücke links und rechts an dein Ergebnis, die orange Linie. Wie viele braucht es zu jeder Seite, damit der Bereich die Wahrheit bei <b>95 von 100</b> Umfragen einfängt? Denk an den grünen Bereich aus Teil 2.</>,
        pruefen: (): Pruefung => {
          if (kk === 0) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst ein, wie weit dein Bereich reicht.' };
          if (kk === 1) return { ok: false, hinweis: 'Ein Standardfehler zu jeder Seite fängt nur etwa zwei von drei ein, wie dein Band in Teil 1. Für 95 von 100 muss der Bereich breiter sein.' };
          if (kk > MS.seiten) return { ok: false, hinweis: `${kk === 3 ? 'Drei' : 'Vier'} Standardfehler zu jeder Seite fangen fast alle ein, mehr als 95 von 100. Der Bereich darf schmaler sein.` };
          return { ok: true };
        },
        hilfe: 'Geh mit „Zurück“ zu Teil 2: Wie viele lila Stücke passen dort zu jeder Seite in den grünen Bereich?',
        gezeigt: `Gezeigt: zwei Standardfehler zu jeder Seite. Du hattest ${kk} eingestellt.`,
      },
      satz: <>Dein Bereich reicht von {de(MS.lo)} bis {de(MS.hi)} Punkte. Das ist das {`95${NB}%${NB}`}<b><Begriff id="konfidenzintervall">Konfidenzintervall</Begriff></b>. Kurz gesagt: der Bereich, in dem der wahre Unterschied plausibel liegt.</>,
      zahlen: 'Das ist wie dein Band aus Teil 1, nur um dein Ergebnis und doppelt so breit: Es fängt etwa 95 von 100 statt zwei von drei ein. Ist dein Ergebnis höchstens zwei Standardfehler von der Wahrheit entfernt, dann ist auch die Wahrheit höchstens so weit von deinem Ergebnis entfernt.',
      bild: `eine Achse für den Unterschied der Mittelwerte. Orange dein Ergebnis 0,66, gestrichelt die 0: kein Unterschied. Links und rechts von deinem Ergebnis liegen die lila Stücke von je 0,22 Punkten.${fertig(T.INTERVALL) ? ` Darunter das 95-%-Konfidenzintervall von ${de(MS.lo)} bis ${de(MS.hi)}. Die 0 liegt außerhalb. Ganz unten zwei Punktwolken ohne Zahlen: oben die 30 Umfragen mit 100 Befragten je Gruppe, darunter, wie eng dieselbe Wolke mit rund 1.700 je Gruppe wäre, etwa viermal schmaler.` : ''}` },
  ];

  const gesperrt = !a1Frei
    ? <p className="af-gesperrt">Dieser Teil zeigt die Ergebnisse von Aufgabe 1. Er öffnet sich, sobald in <a href="#a1-3">{`Aufgabe 1, Schritt ${schrittA1}`}</a>, alle Fragen richtig sind.</p>
    : undefined;
  const schild = [
    'Gedankenspiel: Die Befragten im ALLBUS sind ganz Deutschland. Jede neue Umfrage zieht daraus per Zufall 100 Befragte je Gruppe. Bei 1.700 wäre das Wackeln zu klein zum Sehen.',
    'Zurück aus dem Gedankenspiel: 0,66 ist wieder dein Ergebnis, gerechnet mit 100 Befragten je Gruppe. Den wahren Unterschied kennt niemand.',
    'Dein Ergebnis: 0,66 Punkte, gerechnet mit 100 Befragten je Gruppe. Den wahren Unterschied kennt niemand.',
  ][stufe];

  const stand = JSON.stringify([stufe, k, hi, s, kk]);
  return <>
    {a1Frei ? <section className="k7-frage" aria-labelledby={frageId}>
      <h4 className="k7-frage-titel" id={frageId}>Deine Frage in Aufgabe 2</h4>
      <p>{`Aus Aufgabe 1 kennst du die echten Zahlen aus dem ALLBUS. Ohne Abitur liegt das Vertrauen in den Bundestag im Mittel bei ${deZahl(O.mean, 2)} Punkten, mit Abitur bei ${deZahl(MI.mean, 2)}. Der Unterschied beträgt ${deZahl(DIFF, 2)} Punkte.`}</p>
      <p className="k7-frage-gross"><b>Gilt dieser Unterschied auch für alle Erwachsenen in Deutschland? Oder ist er nur zufällig entstanden, weil gerade diese Menschen befragt wurden?</b></p>
    </section> : null}
    {a1Frei && stufe === T.WACKELN ? <p className="k7-hin">Der ALLBUS ist nur eine <Begriff id="stichprobe">Stichprobe</Begriff>: rund 1.700 Befragte je Gruppe. Den wahren Unterschied bei allen Erwachsenen kennt niemand. Wir haben immer nur Stichproben wie den ALLBUS, und eine andere Umfrage hätte einen etwas anderen Unterschied ergeben. Trotzdem können wir abschätzen, wo der wahre Unterschied ungefähr liegt. Wie das geht, zeigt ein Gedankenspiel. Stell dir vor, die Befragten im ALLBUS wären ganz Deutschland. Dann wüssten wir: Der wahre Unterschied ist 0,66 Punkte. Aus diesem „Deutschland“ ziehen wir jetzt immer wieder neue Umfragen und schauen, wie stark ihr Ergebnis schwankt.</p> : null}
    <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} gesperrt={gesperrt} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
      {gesperrt ? null : <p className="k7-schild">{schild}</p>}
      <div className="af-bild" ref={ref} hidden={!!gesperrt}>
        {gesperrt ? null
          : stufe === T.WACKELN ? <Bild1 W={W} k={k1} h={h1} fertig={fertig(T.WACKELN)} />
            : stufe === T.STUECKE ? <Bild2 W={W} stuecke={s2} fertig={fertig2} gerutscht={gerutscht} />
              : <Bild3 W={W} k={k3} fertig={fertig(T.INTERVALL)} />}
      </div>
      {gesperrt ? null : stufe === T.WACKELN ? <>
        <Legende eintraege={[
          [LG.mw, 'Mittelwert einer Umfrage'], [LG.pfeil, 'ihr Unterschied'], [LG.punkt, 'ein Unterschied als Punkt'],
          [LG.erg, 'wahrer Unterschied (Gedankenspiel)'], [LG.band, 'dein Band'], fertig(T.WACKELN) && [LG.personen, 'zwei einzelne Personen'],
        ]} />
        <p className="sr-only" aria-live="polite">{live1}</p>
        <p className="k7-zahlenzeile" aria-hidden="true">{zeile1}</p>
        <div className="k7-ziehknoepfe">
          {([[1, '1 Umfrage wiederholen'], [10, '10 wiederholen'], [ANZ, `Alle ${ANZ} wiederholen`]] as [number, string][]).map(([n, text]) =>
            <button key={n} type="button" className="knopf hell" disabled={k >= ANZ || fertig(T.WACKELN)} onClick={() => ziehe(n)}>{text}</button>)}
        </div>
        <FeinRegler label="Halbe Breite deines Bands" wert={gezeigt(T.WACKELN) ? I_ZEIG : hi} min={0} max={HALB.length - 1} schritt={1} setWert={setHi} gesperrt={fertig(T.WACKELN)}
          anzeige={i => `± ${de(HALB[i])} Punkte`} wertText={i => `± ${de(HALB[i])} Punkte`} />
        {fertig(T.WACKELN) ? <>
          <FuerDich>In Teil 2 misst du deine 0,66 mit diesem Standardfehler.</FuerDich>
          <LehrbuchSE />
        </> : null}
        <details className="af-werte">
          <summary>Werte als Tabelle</summary>
          {k1 ? <div className="k7-tabbox" tabIndex={0} role="region" aria-label="Die wiederholten Umfragen als Tabelle">
            <table className="daten">
              <caption>{`Die wiederholten Umfragen, je 100 Befragte pro Gruppe: ${k1} von ${ANZ}`}</caption>
              <thead><tr><th scope="col">Umfrage</th><th scope="col">ohne Abitur</th><th scope="col">mit Abitur</th><th scope="col">Unterschied</th></tr></thead>
              <tbody>{UMFRAGEN.slice(0, k1).map((u, i) => <tr key={i}><th scope="row">{i + 1}</th><td>{de(u.ohne)}</td><td>{de(u.mit)}</td><td>{de(u.diff)}</td></tr>)}</tbody>
            </table>
          </div> : <p className="af-hilfe-zeile">Noch keine Umfrage wiederholt.</p>}
        </details>
      </> : stufe === T.STUECKE ? <>
        <Legende eintraege={[
          [LG.signal, 'dein Unterschied, ab der 0'], [LG.stueck, 'ein Standardfehler (0,22 Punkte)'], [LG.blass, 'deine 30 Punkte aus dem Gedankenspiel'],
          fertig2 && [LG.kurve, 't-Verteilung'], fertig2 && [LG.tmitte, 'grüner Bereich, zwei Standardfehler zu jeder Seite: etwa 95 von 100'],
          fertig2 && [LG.trand, 'Ränder jenseits von zwei Standardfehlern: etwa 5 von 100'],
          fertig2 && [LG.tp, 'jenseits von ± 0,66 (gestrichelt −0,66): der p-Wert, kaum zu sehen'], [LG.null, 'kein Unterschied'],
        ]} />
        <p className="sr-only" aria-live="polite">{live2}</p>
        <p className="k7-zahlenzeile" aria-hidden="true">{zeile2}</p>
        <FeinRegler label="Angelegte Stücke" wert={s2} min={0} max={MAX_STUECKE} schritt={1} setWert={setS} gesperrt={fertig2}
          anzeige={stuecke} wertText={stuecke} />
        {fertig2 ? <>
          <FuerDich>Der Zufall allein liefert deine 0,66 also kaum.</FuerDich>
          <LehrbuchT />
        </> : null}
        <details className="af-werte">
          <summary>Werte als Tabelle</summary>
          <table className="daten">
            <caption>Dein Unterschied und die angelegten Stücke, in Punkten</caption>
            <thead><tr><th scope="col">Was</th><th scope="col">von</th><th scope="col">bis</th></tr></thead>
            <tbody>
              <tr><th scope="row">dein Unterschied</th><td>0</td><td>0,66</td></tr>
              {Array.from({ length: s2 }, (_, i) => <tr key={i}><th scope="row">{`Stück ${i + 1}`}</th><td>{de(i * SE)}</td><td>{de((i + 1) * SE)}</td></tr>)}
              {fertig2 ? <>
                <tr><th scope="row">grüner Bereich</th><td>{de(-2 * SE)}</td><td>{de(2 * SE)}</td></tr>
                <tr><th scope="row">die 30 Punkte um die 0</th><td>{de(Math.min(...DS) - DIFF)}</td><td>{de(Math.max(...DS) - DIFF)}</td></tr>
              </> : null}
            </tbody>
          </table>
        </details>
      </> : <>
        <Legende eintraege={[
          [LG.erg, 'dein Ergebnis'], [LG.stueck, 'ein Standardfehler (0,22 Punkte)'], fertig(T.INTERVALL) && [LG.ki, `95${NB}%${NB}Konfidenzintervall`], [LG.null, 'kein Unterschied'],
        ]} />
        <p className="sr-only" aria-live="polite">{live3}</p>
        <p className="k7-zahlenzeile" aria-hidden="true">{zeile3}</p>
        <FeinRegler label="Standardfehler zu jeder Seite" wert={k3} min={0} max={MAX_SEITEN} schritt={1} setWert={setKk} gesperrt={fertig(T.INTERVALL)}
          anzeige={n => `${n} Standardfehler zu jeder Seite`} wertText={n => `${n} Standardfehler zu jeder Seite`} />
        {fertig(T.INTERVALL) ? <>
          <FuerDich>Die 0 liegt draußen: Der Unterschied ist wohl mehr als Zufall und besteht auch bei allen Erwachsenen.</FuerDich>
          <LehrbuchKI />
        </> : null}
        <details className="af-werte">
          <summary>Werte als Tabelle</summary>
          <table className="daten">
            <caption>Dein Bereich um das Ergebnis, in Punkten</caption>
            <thead><tr><th scope="col">Was</th><th scope="col">von</th><th scope="col">bis</th></tr></thead>
            <tbody>
              <tr><th scope="row">{`${k3} Standardfehler zu jeder Seite`}</th><td>{de(DIFF - k3 * SE)}</td><td>{de(DIFF + k3 * SE)}</td></tr>
              {fertig(T.INTERVALL) ? <tr><th scope="row">95-%-Konfidenzintervall, so rechnet R</th><td>{deZahl(Z100.lo, 3)}</td><td>{deZahl(Z100.hi, 3)}</td></tr> : null}
            </tbody>
          </table>
        </details>
      </>}
    </Stufen>
  </>;
}
