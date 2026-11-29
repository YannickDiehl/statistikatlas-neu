// Kapitel 6 „Gewichtung und Zusammenhang“: Atlas-Bilder in Aufgaben-Schritten und die Elemente „Zum Anfassen“.
// Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.8; Regeln docs/entwicklung/arbeitsregeln/regeln.md).
// Jeder Teil ist eine echte Aufgabe (Baukasten `Aufgabe`): einstellen, antippen, verschieben oder wählen, dann „Prüfen“,
// Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten Fehlversuch; danach Erklärung und Lehrbuch-Bild.
//  Kern
//  - AnfassenGewicht (Aufgabe 1, Schritt 1): Gewicht einer Person aus dem Osten einstellen (Anteil in Deutschland ÷ Anteil in der
//    Stichprobe), dann an einem Beispiel mit runden Zahlen festlegen, wohin der Gesamtanteil rückt. Lehrbuch: Kasten im Kasten.
//  - AnfassenAbstand (Aufgabe 2, Schritt 1): konstruierte Tabelle A mit 100 Befragten; Tabelle ohne Zusammenhang (erwartete
//    Häufigkeiten, Sitzung 5), größter Abstand und Chi-Quadrat als Summe; seit 29.11.2026 nach dem gebilligten Prototyp
//    „Von Chi-Quadrat zu Cramér-V“ (Teil 4 = Variante A): warum Chi-Quadrat nicht reicht (Tabelle B mit 2.000 Befragten),
//    (Tabelle A mit 1.000 und 2.000 Befragten nur gezeigt), das größtmögliche Chi-Quadrat selbst bauen (zwei, dann drei Gruppen;
//    n × (k − 1)), Cramér-V als Formel zum Einsetzen für A
//    (Baukasten `FormelEinsetzen`, Rechenweg, Bild „Was die Wurzel macht“, A auf dem Lineal der Faustregel). Tabelle B einsetzen und
//    einordnen steht seit 29.11.2026 (Zeitrahmen des Kerns) in Übung 7 (AnfassenTabelleB).
//  - AnfassenWolke (Aufgabe 3, Schritt 1): acht Personen im Streudiagramm; seit 29.11.2026 sechs Teile nach dem gebilligten
//    Prototyp „Wie Pearson-r rechnet“ (neue Fassung nach Variante A): Personen in den Plus-Feldern antippen, die Abweichungen
//    von F als Pfeile mit Reglern einstellen (Jahre und Minuten, dann in einem eigenen Teil in Standardabweichungen: z-Wert),
//    das Rechteck von F als (Abweichung ÷ SD) × (Abweichung ÷ SD) und r = Summe ÷ (n − 1) als Formeln zum Einsetzen (Baukasten
//    `FormelEinsetzen`), Punkte antippen zeigt oder hebt das Rechteck einer Person hervor; zuletzt eine Person verschieben und
//    wählen, was r nicht sieht. Nach jeder Formel „So steht es im Lehrbuch“; dazu Zahlenstrahl mit r, Reihe von Punktwolken.
//  Übungen
//  - AnfassenPaare (Übung 1): Paare einordnen, Gamma einzeichnen, Tau-b vergleichen, Gamma negativ machen; Lehrbuch: Kreuztabelle.
//  - AnfassenMasse (Übung 3): je Paar von Variablen das Maß wählen (Skalenniveautafel), dann unter fünf Zahlen Cramér-V finden
//    (gesperrt, bis die Fragen von Übung 1 richtig sind: Die Zahlen enthalten Gamma und Tau-b).
//  - AnfassenTabelleB (Übung 7): Cramér-V für Tabelle B (2.000 Befragte) ohne Vorbild einsetzen, dann A und B auf dem Lineal
//    der Faustregel nach Cohen einordnen (bis 29.11.2026 Teil 7 und 8 von AnfassenAbstand).
// Gerüst, Marke, Regler, Sperre und Breite aus dem Baukasten lernpfad/react/anfassen/; Rechnungen in rechnen.ts.
// Zahlen: src/chapter/s06/content.ts (ANFASSEN_*), geprüft in content.test.ts und sitzung06-zahlen.R. Nichts wird gespeichert.
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import type { Baustein } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';
import {
  FormelEinsetzen, FormelQuelle, FormelQuellen, FormelRechenweg, Legende, Marke, NativSchieber, Regler, Stufen, useAufdecken, useBreite, useFormel, useStatus,
  type FormelPlatz, type FormelTeil, type FormelZustand, type Stufe,
} from '@lernpfad/anfassen';
import { CumTable } from '@atlas/chapter/s06/figures/Weighting';
import { SignSchema } from '@atlas/chapter/s06/figures/Pairs';
import { FiveMeasures } from '@atlas/chapter/s06/figures/Overview';
import {
  ANFASSEN_ABSTAND, ANFASSEN_EINORDNEN, ANFASSEN_GEWICHT, ANFASSEN_PAARE, ANFASSEN_PEARSON, ANFASSEN_STAERKER, ANFASSEN_WOLKE, ANFASSEN_WOLKE_KLEINER, ASSIGN, FIVE, MEASURE_OPTIONS, QUESTIONS,
} from '@atlas/chapter/s06/content';
import { de, whole } from '@atlas/chapter/s06/figures/util';
import { bindungen, chiQuadrat, erwartet, galerie, gammaTau, paare, pearsonR, unterhalb, verteile, zaehlen, zWerte, type Paar, type PaarArt, type Punkt } from './rechnen';
import '@atlas/chapter/s06/s06.css';
import './anfassen.css';


const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const zahl = (v: number | null, d = 2) => (v === null ? 'nicht bestimmbar' : de(v, d));

/* ---------- Gemeinsame Teile ---------- */

/** SVG-Koordinaten eines Bildschirmpunkts, unabhängig davon, wie das SVG skaliert ist. */
function svgPunkt(el: SVGGraphicsElement, clientX: number, clientY: number): { x: number; y: number } | null {
  const m = el.ownerSVGElement?.getScreenCTM();
  return m ? new DOMPoint(clientX, clientY).matrixTransform(m.inverse()) : null;
}

/** Eine Richtung eines verschiebbaren Punkts: aktueller Wert, Bereich, Schritt (Tastatur und VoiceOver) und Name. */
type PunktAchse = { wert: number; min: number; max: number; schritt: number; name: string };

/**
 * Eine Person als Kreis mit Buchstaben (Übung 1) oder, mit `punkt`, als kleiner Punkt mit Buchstaben daneben (Aufgabe 3, Teil 6;
 * die unsichtbare Trefferfläche bleibt 44 px). Verschiebbar trägt sie je Richtung ein unsichtbares natives `input type=range`
 * (`NativSchieber` aus dem Baukasten, Stufe 2b 28.11.2026): Nur so lässt VoiceOver auf iPhone/iPad sie per Wischen hoch/runter
 * verstellen; `role="slider"` an einem SVG-Element reichte dafür nicht. Das waagrechte Feld ist in der Tab-Reihenfolge,
 * das senkrechte nur für Bildschirmleser (`tabbar={false}`). Beide nennen in `aria-valuetext` die ganze Lage.
 * Tastatur: Pfeiltasten links/rechts und hoch/runter, mit Umschalt größere Schritte; Ziehen mit Maus oder Finger.
 * Die Felder stehen außerhalb der verschobenen Gruppe (ohne CSS-Transform), weil Safari `foreignObject` darin falsch platziert.
 */
function ZiehPunkt({ cx, cy, name, bearbeitbar, wertText, ax, ay, onZiel, onTaste, onWert, punkt = false }: {
  cx: number; cy: number; name: string; bearbeitbar: boolean; wertText: string; ax: PunktAchse; ay: PunktAchse; punkt?: boolean;
  onZiel?: (x: number, y: number) => void; onTaste?: (dx: number, dy: number, gross: boolean) => void; onWert?: (x: number, y: number) => void;
}) {
  const zieht = useRef(false);
  const feld = useRef<HTMLInputElement>(null);
  const [fokus, setFokus] = useState(false);
  const [aktiv, setAktiv] = useState(false);
  const ziel = (e: PointerEvent<SVGCircleElement>) => { const p = svgPunkt(e.currentTarget, e.clientX, e.clientY); if (p) onZiel?.(p.x, p.y); };
  const runter = (e: PointerEvent<SVGCircleElement>) => {
    if (!bearbeitbar) return;
    e.preventDefault();
    zieht.current = true; setAktiv(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    feld.current?.focus({ preventScroll: true });
  };
  const los = () => { zieht.current = false; setAktiv(false); };
  const taste = (e: KeyboardEvent<HTMLInputElement>) => {
    const r = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[e.key];
    if (!r) return;
    e.preventDefault();
    onTaste?.(r[0], r[1], e.shiftKey);
  };
  return <>
    <g className={`k6-person${aktiv ? ' zieht-jetzt' : ''}`} style={{ transform: `translate(${cx}px, ${cy}px)` }}>
      {bearbeitbar ? <circle r={22} className="k6-treffer" onPointerDown={runter} onPointerMove={e => { if (zieht.current) ziel(e); }} onPointerUp={los} onPointerCancel={los} /> : null}
      {bearbeitbar && fokus ? <circle r={punkt ? 14 : 18} className="af-fokus" /> : null}
      {punkt ? <>
        {bearbeitbar ? <circle r={9} className="k6-griff" /> : null}
        <circle r={5} className="k6-punkt" />
        <text x={12} y={-9} className="k6-pname" aria-hidden="true">{name}</text>
      </> : <>
        <circle r={12.5} className={`k6-person-kreis${bearbeitbar ? ' frei' : ''}`} />
        <text y={4.5} textAnchor="middle" className="k6-person-name" aria-hidden="true">{name}</text>
      </>}
    </g>
    {bearbeitbar ? <>
      <NativSchieber x={cx} y={cy} groesse={26} min={ax.min} max={ax.max} schritt={ax.schritt} wert={ax.wert} label={`Person ${name}: ${ax.name}`}
        wertText={wertText} onWert={v => onWert?.(v, ay.wert)} onKeyDown={taste} feldRef={feld}
        onFocus={() => setFokus(true)} onBlur={() => setFokus(false)} />
      <NativSchieber x={cx} y={cy} groesse={26} min={ay.min} max={ay.max} schritt={ay.schritt} wert={ay.wert} label={`Person ${name}: ${ay.name}`}
        wertText={wertText} onWert={v => onWert?.(ax.wert, v)} onKeyDown={taste} tabbar={false} senkrecht
        onFocus={() => setFokus(true)} onBlur={() => setFokus(false)} />
    </> : null}
  </>;
}

type LinealMarke = { wert: number; text: string; form: 'kreis' | 'raute' };

/**
 * Lineal von −1 bis +1: Maße als Kreis (Gamma, r) und Raute (Tau-b, ρ) über der Linie, die eigene Schätzung als Marke darunter.
 * `baender`: die Faustregel nach Cohen als grau gestufte Bänder (Betrag ab 0,1, 0,3, 0,5).
 */
function Lineal({ W, marken, schaetzung, baender, von = -1 }: {
  W: number; marken: LinealMarke[]; baender?: boolean; von?: -1 | 0;
  schaetzung?: { wert: number; bearbeitbar: boolean; setze?: (v: number) => void; label: string };
}) {
  if (W < 120) return null;
  const pl = 22, pr = 22, inner = W - pl - pr;
  const x = (v: number) => pl + (v - von) / (1 - von) * inner;
  const wertAusX = (px: number) => von + (px - pl) / inner * (1 - von);
  const striche = von === 0 ? [0, 0.1, 0.3, 0.5, 1] : [-1, -0.5, 0, 0.5, 1];
  const interaktiv = !!schaetzung?.bearbeitbar;
  // Nahe Marken: Beschriftungen weisen voneinander weg (links „end“, rechts „start“); fast gleiche Werte oder Platzmangel am Rand
  // gehen in eine zweite Reihe. Oben nur so viel Platz wie nötig.
  const reihen: number[] = [], anker: ('start' | 'middle' | 'end')[] = [];
  marken.forEach((m, i) => {
    const cx = x(m.wert), breit = m.text.length * 7.2;
    const nah = marken.find((n, k) => k !== i && Math.abs(x(n.wert) - cx) < 92);
    let a: 'start' | 'middle' | 'end' = cx < pl + 44 ? 'start' : cx > W - pr - 44 ? 'end' : 'middle';
    if (nah) a = x(nah.wert) > cx || (x(nah.wert) === cx && marken.indexOf(nah) > i) ? 'end' : 'start';
    let reihe = marken.slice(0, i).some((n, k) => reihen[k] === 0 && Math.abs(x(n.wert) - cx) < 18) ? 1 : 0;
    if (a === 'end' && cx - breit < 2) { a = 'start'; if (nah) reihe = 1; }
    if (a === 'start' && cx + breit > W - 2) { a = 'end'; if (nah) reihe = 1; }
    reihen[i] = reihe; anker[i] = a;
  });
  const base = !marken.length ? 18 : reihen.includes(1) ? 70 : 44, H = base + (schaetzung ? 50 : 30);
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${interaktiv ? ' zieht' : ''}`}
    {...(interaktiv ? { role: 'group', 'aria-label': `Zahlenstrahl von ${von === 0 ? '0 bis 1' : '−1 bis +1'} mit deiner Schätzung` } : { 'aria-hidden': true, focusable: false })}>
    {baender ? ([[-1, -0.5, 3], [-0.5, -0.3, 2], [-0.3, -0.1, 1], [0.1, 0.3, 1], [0.3, 0.5, 2], [0.5, 1, 3]] as const).filter(([a]) => a >= von).map(([a, b, k]) =>
      <rect key={a} x={x(a)} width={x(b) - x(a)} y={base - 9} height={9} className={`k6-band b${k}`} />) : null}
    <line x1={x(-1)} x2={x(1)} y1={base} y2={base} className="af-achsenlinie" />
    {striche.map(v => <g key={v}>
      <line x1={x(v)} x2={x(v)} y1={base - 5} y2={base + 5} className="af-achsenlinie" />
      <text x={x(v)} y={base + (schaetzung ? 44 : 20)} textAnchor="middle" className="af-text">{v === 1 ? (von === 0 ? '1' : '+1') : v === 0 ? '0' : de(v, v % 1 ? 1 : 0)}</text>
    </g>)}
    {marken.map((m, i) => {
      const cx = x(m.wert), cy = base - 16 - reihen[i] * 26, a = anker[i];
      return <g key={m.text.split(' ')[0]}>
        <line x1={cx} x2={cx} y1={cy} y2={base} className="af-fuehrung" />
        {m.form === 'kreis' ? <circle cx={cx} cy={cy} r={6.5} className="k6-mass a" /> : <path d={`M${cx},${cy - 8} L${cx + 8},${cy} L${cx},${cy + 8} L${cx - 8},${cy} Z`} className="k6-mass b" />}
        <text x={a === 'end' ? cx + 5 : a === 'start' ? cx - 5 : cx} y={cy - 11} textAnchor={a} className="af-text fett">{m.text}</text>
      </g>;
    })}
    {schaetzung ? <Marke wert={schaetzung.wert} min={von} max={1} schritt={0.05} grossSchritt={0.25} x={x} wertAusX={wertAusX} y={base + 2}
      ziel={{ x: pl - 12, y: Math.max(0, base - 30), breite: inner + 24, hoehe: 58 }} bearbeitbar={interaktiv}
      label={schaetzung.label} wertText={v => de(v, 2)} onWert={v => schaetzung.setze?.(v)} /> : null}
  </svg>;
}

/** Legende der Maße auf dem Lineal: Kreis, Raute (erst ab `zweite`), Marke der Schätzung. */
const massLegende = (a: string, b: string, zweite: boolean, du: boolean): ([ReactNode, ReactNode] | null)[] => [
  [<circle cx={11} cy={8} r={5.5} className="k6-mass a" />, a],
  zweite ? [<path d="M11,1 L18,8 L11,15 L4,8 Z" className="k6-mass b" />, b] : null,
  du ? [<polygon points="11,1 3,15 19,15" className="af-du" />, 'deine Schätzung'] : null,
];

/* ---------- Übung 1: Paare zählen (gemeinsame Teile) ---------- */

const P0: Punkt[] = ANFASSEN_PAARE.personen;
const XS = ANFASSEN_PAARE.x.stufen, YS = ANFASSEN_PAARE.y.stufen;
const lage = (p: Punkt) => `${XS[p.x - 1]}, ${YS[p.y - 1]} interessiert`;
const ART: Record<PaarArt, string> = {
  konkordant: 'konkordant (gleichläufig)', diskordant: 'diskordant (gegenläufig)', bindungX: 'gleichauf beim Abschluss', bindungY: 'gleichauf beim Interesse', bindungXY: 'gleichauf bei beidem',
};
const artKlasse = (a: PaarArt) => (a.startsWith('bindung') ? 'bindung' : a);
/** Ein Paar als Bogen; `notiz` beschriftet ihn (nur bei genug Breite), `seite: -1` setzt die Beschriftung auf die andere Seite. */
type Bogen = { paar: Paar; stil?: 'blass' | 'dick'; notiz?: string; seite?: 1 | -1; neutral?: boolean };

/** Gitter Schulabschluss × Interesse mit den Personen und Paaren als Bögen (gleichläufig durchgezogen, gegenläufig gestrichelt, gleichauf gepunktet). */
function GitterBild({ W, personen, boegen, ziehbar, setze }: {
  W: number; personen: Punkt[]; boegen: Bogen[]; ziehbar: boolean; setze?: (name: string, x: number, y: number) => void;
}) {
  if (W < 120) return null;
  const pl = W < 420 ? 66 : 82, pr = 10, top = 28, cw = Math.min(130, (W - pl - pr) / 3), ch = 50, plotH = 4 * ch, H = top + plotH + 46;
  const xm = (c: number) => pl + (c - 0.5) * cw, ym = (r: number) => top + (4 - r + 0.5) * ch, schmal = cw < 100;
  // Mehrere Personen in einer Zelle stehen nebeneinander (höchstens drei je Reihe).
  const pos = new Map<string, { x: number; y: number }>();
  const zellen = new Map<string, Punkt[]>();
  personen.forEach(p => { const k = `${p.x},${p.y}`; zellen.set(k, [...(zellen.get(k) ?? []), p]); });
  zellen.forEach(ps => ps.forEach((p, i) => {
    const spalten = Math.min(ps.length, 3), reihen = Math.ceil(ps.length / 3), si = i % 3, ri = Math.floor(i / 3);
    pos.set(p.name, { x: xm(p.x) + (si - (spalten - 1) / 2) * 26, y: ym(p.y) + (ri - (reihen - 1) / 2) * 24 });
  }));
  const bogen = (b: Bogen, i: number) => {
    const p = pos.get(b.paar.a.name)!, q = pos.get(b.paar.b.name)!;
    const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy);
    if (len < 1) return null;
    const k = Math.max(10, 0.17 * len), nx = -dy / len, ny = dx / len;
    const cx = (p.x + q.x) / 2 + nx * k, cy = (p.y + q.y) / 2 + ny * k;
    return <g key={i}>
      <path d={`M${p.x},${p.y} Q${cx},${cy} ${q.x},${q.y}`} className={`k6-paar ${b.neutral ? 'neutral' : artKlasse(b.paar.art)}${b.stil ? ' ' + b.stil : ''}`} />
      {b.notiz && !schmal ? (() => { const d = (b.seite ?? 1) === 1 ? k * 0.5 + 14 : -16; return <text x={(p.x + q.x) / 2 + nx * d} y={(p.y + q.y) / 2 + ny * d + 4} textAnchor="middle" className="af-text fett">{b.notiz}</text>; })() : null}
    </g>;
  };
  const ausXY = (px: number, py: number): [number, number] => [klemmen(Math.round((px - pl) / cw + 0.5), 1, 3), klemmen(Math.round(4.5 - (py - top) / ch), 1, 4)];
  const kleinX = schmal;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${ziehbar ? ' zieht k6-frei' : ''}`}
    {...(ziehbar ? { role: 'group', 'aria-label': 'Sechs Personen zum Verschieben' } : { 'aria-hidden': true, focusable: false })}>
    <text x={pl} y={14} className="af-text fett">Interesse an Politik ↑</text>
    {[1, 2, 3].map(c => [1, 2, 3, 4].map(r => <rect key={`${c}${r}`} x={pl + (c - 1) * cw + 1} y={top + (4 - r) * ch + 1} width={cw - 2} height={ch - 2} rx={6} className={`k6-zelle-bg${(c + r) % 2 ? ' alt' : ''}`} />))}
    {YS.map((t, i) => <text key={t} x={pl - 8} y={ym(i + 1) + 4} textAnchor="end" className="af-text">{t}</text>)}
    {XS.map((t, i) => <text key={t} x={xm(i + 1)} y={top + plotH + 17} textAnchor="middle" className={`af-text${kleinX ? ' klein' : ''}`}>{t}</text>)}
    <text x={pl + 1.5 * cw} y={top + plotH + 38} textAnchor="middle" className="af-text fett">Schulabschluss →</text>
    {boegen.map(bogen)}
    {personen.map(p => {
      const q = pos.get(p.name)!;
      return <ZiehPunkt key={p.name} cx={q.x} cy={q.y} name={p.name} bearbeitbar={ziehbar} wertText={lage(p)}
        ax={{ wert: p.x, min: 1, max: 3, schritt: 1, name: 'Schulabschluss' }} ay={{ wert: p.y, min: 1, max: 4, schritt: 1, name: 'Interesse an Politik' }}
        onZiel={(px, py) => { const [x, y] = ausXY(px, py); if (x !== p.x || y !== p.y) setze?.(p.name, x, y); }}
        onTaste={(dx, dy) => setze?.(p.name, klemmen(p.x + dx, 1, 3), klemmen(p.y + dy, 1, 4))}
        onWert={(x, y) => { if (x !== p.x || y !== p.y) setze?.(p.name, klemmen(Math.round(x), 1, 3), klemmen(Math.round(y), 1, 4)); }} />;
    })}
  </svg>;
}

const PaarLegende = () => <Legende eintraege={[
  [<path d="M1,13 Q11,1 21,13" className="k6-paar konkordant" />, 'gleichläufig (konkordant)'],
  [<path d="M1,13 Q11,1 21,13" className="k6-paar diskordant" />, 'gegenläufig (diskordant)'],
  [<path d="M1,13 Q11,1 21,13" className="k6-paar bindung" />, 'gleichauf (Bindung)'],
]} />;

/**
 * Kreuztabelle mit dem Zellen-Schema der Lehrbücher: Bezugszelle umrandet, rechts darunter „+“ (gleichläufige Partner),
 * links darunter „−“ (gegenläufige), gleiche Zeile oder Spalte gepunktet (Bindungen). Jede Zelle ist ein Knopf.
 */
function PaarTabelle({ zellen, zeilen, spalten, ecke, bezug, setBezug, inhalt, beschriftung, blasen, caption }: {
  zellen: number[][]; zeilen: string[]; spalten: string[]; ecke: ReactNode; bezug: [number, number]; setBezug: (b: [number, number]) => void;
  inhalt: (n: number, i: number, j: number) => ReactNode; beschriftung: (n: number, i: number, j: number) => string; blasen?: boolean; caption: string;
}) {
  const [bi, bj] = bezug, max = Math.max(...zellen.flat());
  const art = (i: number, j: number) => (i === bi && j === bj ? 'bezug' : i > bi && j > bj ? 'plus' : i > bi && j < bj ? 'minus' : i === bi || j === bj ? 'gleich' : '');
  return <div className="k6-tabelle-rahmen">
    <table className="k6-paartabelle">
      <caption>{caption}</caption>
      <thead><tr><th scope="col" className="k6-ecke">{ecke}</th>{spalten.map(t => <th key={t} scope="col">{t}</th>)}</tr></thead>
      <tbody>{zellen.map((z, i) => <tr key={i}><th scope="row">{zeilen[i]}</th>{z.map((n, j) => {
        const a = art(i, j), d = blasen ? 6 + 26 * Math.sqrt(n / max) : 0;
        return <td key={j} className={a ? `k6-${a}` : undefined}>
          <button type="button" className="k6-zelle" aria-pressed={a === 'bezug'} onClick={() => setBezug([i, j])}
            aria-label={`${beschriftung(n, i, j)}${a === 'plus' ? ', rechts darunter' : a === 'minus' ? ', links darunter' : ''}`}>
            {blasen && n > 0 ? <span className="k6-blase" aria-hidden="true" style={{ width: d, height: d } as CSSProperties} /> : null}
            <span className="k6-inhalt" aria-hidden="true">{inhalt(n, i, j)}</span>
            {a === 'plus' || a === 'minus' ? <span className="k6-zeichen" aria-hidden="true">{a === 'plus' ? '+' : '−'}</span> : null}
          </button>
        </td>;
      })}</tr>)}</tbody>
    </table>
  </div>;
}

const SchemaLegende = () => <Legende eintraege={[
  [<rect x={2} y={2} width={18} height={12} rx={2} className="k6-leg-bezug" />, 'Bezugszelle'],
  [<><rect x={2} y={2} width={18} height={12} rx={2} className="k6-leg-plus" /><text x={11} y={12} textAnchor="middle" className="k6-leg-text">+</text></>, 'rechts darunter: konkordante Partner'],
  [<><rect x={2} y={2} width={18} height={12} rx={2} className="k6-leg-minus" /><text x={11} y={12} textAnchor="middle" className="k6-leg-text">−</text></>, 'links darunter: diskordante Partner'],
  [<rect x={2} y={2} width={18} height={12} rx={2} className="k6-leg-gleich" />, 'gleiche Zeile oder Spalte: Bindung'],
]} />;

/** Zellen der Beispieltabelle: Zeilen Schulabschluss (1 bis 3), Spalten Interesse (1 bis 4), mit den Personen darin. */
const tabelleAus = (ps: Punkt[]) => XS.map((_, i) => YS.map((__, j) => ps.filter(p => p.x === i + 1 && p.y === j + 1)));
const personen = (n: number) => `${n} ${n === 1 ? 'Person' : 'Personen'}`;
/** „1 konkordantes Paar“, „5 konkordante Paare“ (ebenso diskordant). */
const paarZahl = (n: number, art: 'konkordant' | 'diskordant') => `${whole(n)} ${art}${n === 1 ? 'es Paar' : 'e Paare'}`;

/** Wahl unter einem Bild: native Radios, nach dem Lösen gesperrt mit der eigenen Wahl (wie in Kapitel 7). */
function Wahl({ name, frage, optionen, wahl, setWahl, fertig }: { name: string; frage: string; optionen: [string, string][]; wahl: string | null; setWahl: (k: string) => void; fertig: boolean }) {
  return <fieldset className="af-wahl" disabled={fertig}>
    <legend>{frage}</legend>
    {optionen.map(([k, text]) => <label key={k}><input type="radio" name={name} value={k} checked={wahl === k} onChange={() => setWahl(k)} />{text}</label>)}
  </fieldset>;
}

/* =============================================================================================
   Kern, Aufgabe 1: Die Stichprobe zurechtrücken (Gewichtung)
   ============================================================================================= */

const G = ANFASSEN_GEWICHT;
const GEWICHTE = Array.from({ length: Math.round((G.regler.bis - G.regler.von) / G.regler.schritt) + 1 }, (_, i) => Math.round((G.regler.von + i * G.regler.schritt) * 100) / 100);
const G_START = GEWICHTE.indexOf(G.regler.start);
const OST_S = G.ostStichprobe, OST_D = G.ostDeutschland;
/** Anteil des Ostens, wenn eine Person aus dem Osten `w`-fach zählt und der Westen so ausgleicht, dass alle zusammen 100 bleiben. */
const ostMit = (w: number) => Math.min(100, OST_S * w);

type BalkenZeile = { name: string; anteil: number; links: string; rechts: string; du?: boolean; blass?: boolean };

/** Waagerechte Balken von 0 bis 100: links der Anteil (Klasse b), rechts der Rest (Klasse a), Beschriftung über jedem Balken. */
function AnteilBalken({ W, zeilen, achse }: { W: number; zeilen: BalkenZeile[]; achse: string }) {
  if (W < 120) return null;
  const pl = 8, pr = 8, inner = W - pl - pr, zh = 24, abstand = 50, top = 20, H = top + zeilen.length * abstand + 22;
  const x = (v: number) => pl + v / 100 * inner;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    {zeilen.map((z, i) => {
      const y = top + i * abstand, xa = x(z.anteil), innen = xa - pl > 74, rest = W - pr - xa > 74;
      return <g key={z.name} className={z.blass ? 'k6-blass' : undefined}>
        <text x={pl} y={y - 6} className="af-text fett">{z.name}</text>
        <rect x={pl} y={y} width={Math.max(0, xa - pl)} height={zh} className="af-balken b" />
        <rect x={xa} y={y} width={Math.max(0, W - pr - xa)} height={zh} className="af-balken a" />
        {z.du ? <line x1={xa} x2={xa} y1={y - 4} y2={y + zh + 4} className="af-du-linie" /> : null}
        <text x={innen ? pl + 6 : xa + 6} y={y + 16} className="af-text fett">{z.links}</text>
        {rest ? <text x={W - pr - 6} y={y + 16} textAnchor="end" className="af-text">{z.rechts}</text> : null}
      </g>;
    })}
    <text x={pl} y={H - 6} className="af-text">{achse}</text>
  </svg>;
}

/** Lehrbuch-Bild: die Stichprobe als kleiner Kasten in der Grundgesamtheit, je mit dem Anteil des Ostens (links, Klasse b). */
function KastenImKasten({ W }: { W: number }) {
  if (W < 120) return null;
  const B = Math.min(W - 4, 520), H = 214, x0 = (W - B) / 2, kb = Math.max(B * 0.55, 180), kh = 64, kx = x0 + (B - kb) / 2, ky = 118;
  return <svg width={W} height={H + 8} viewBox={`0 0 ${W} ${H + 8}`} className="af-svg" aria-hidden="true" focusable="false">
    <rect x={x0} y={4} width={B * OST_D / 100} height={H} className="af-balken b" />
    <rect x={x0 + B * OST_D / 100} y={4} width={B * (1 - OST_D / 100)} height={H} className="af-balken a" />
    <text x={x0 + 8} y={24} className="af-text fett">Deutschland (Grundgesamtheit)</text>
    <text x={x0 + 8} y={41} className="af-text">Osten knapp 17 von 100</text>
    <rect x={kx - 4} y={ky - 44} width={kb + 8} height={kh + 48} className="k6-kasten-rand" />
    <text x={kx + 2} y={ky - 26} className="af-text fett">ALLBUS (Stichprobe)</text>
    <text x={kx + 2} y={ky - 9} className="af-text">Osten 32 von 100</text>
    <rect x={kx} y={ky} width={kb * OST_S / 100} height={kh} className="af-balken b" />
    <rect x={kx + kb * OST_S / 100} y={ky} width={kb * (1 - OST_S / 100)} height={kh} className="af-balken a" />
  </svg>;
}

const OstWestLegende = () => <Legende eintraege={[
  [<rect x={2} y={2} width={18} height={12} className="af-balken b" />, 'Osten'],
  [<rect x={2} y={2} width={18} height={12} className="af-balken a" />, 'Westen'],
]} />;

const RICHTUNG: [string, string][] = [['steigt', 'Er steigt.'], ['sinkt', 'Er sinkt.'], ['gleich', 'Er bleibt gleich.']];

function Gewicht() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [gi, setGi] = useState(G_START);
  const [wahl, setWahl] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const w = GEWICHTE[gi], fertig = (i: number) => !!status[i];
  const B = G.beispiel;
  const stufen: Stufe[] = [
    { titel: 'Wie stark zählt eine Person aus dem Osten?',
      aufgabe: {
        auftrag: <>Im ALLBUS wohnen 32 von 100 Befragten im Osten, in Deutschland nur knapp 17 von 100. Stell am Regler ein, wie stark eine Person aus dem Osten zählen muss, damit der mittlere Balken aussieht wie der untere. Der Westen gleicht von selbst aus, sodass alle zusammen weiter 100 zählen.</>,
        pruefen: () => {
          if (gi === G_START) return { ok: false, unvollstaendig: true, hinweis: 'Schieb zuerst den Regler unter dem Bild.' };
          if (Math.abs(w - G.gewichtOst) <= G.toleranz) return { ok: true };
          return { ok: false, hinweis: w > G.gewichtOst ? 'Der Osten ist im mittleren Balken noch breiter als in Deutschland: Eine Person aus dem Osten muss weniger zählen.' : 'Der Osten ist im mittleren Balken jetzt schmaler als in Deutschland: Eine Person aus dem Osten muss mehr zählen.' };
        },
        hilfe: 'Das Gewicht ist ein Bruch: der Anteil in Deutschland geteilt durch den Anteil in der Stichprobe.',
        gezeigt: `So sieht es richtig aus: Mit dem Gewicht ${de(G.gewichtOst, 2)} ist der Osten so breit wie in Deutschland. Dein Versuch bleibt zum Vergleich im Bild.`,
      },
      satz: <>Diese Zahl ist das <Begriff id="gewichte">Gewicht</Begriff> einer Person aus dem Osten: Anteil in Deutschland geteilt durch Anteil in der Stichprobe. Kurz gesagt: wie stark sie zählt.</>,
      zahlen: <>{`Osten: ${de(OST_D, 2)} ÷ ${de(OST_S, 2)} ≈ ${de(G.gewichtOst, 2)}. Westen: ${de(100 - OST_D, 2)} ÷ ${de(100 - OST_S, 2)} ≈ ${de(G.gewichtWest, 2)}. Dein Gewicht: ${de(w, 2)}. `}Der ALLBUS befragt den Osten absichtlich stärker, damit genug Menschen von dort in den Daten sind: eine <Begriff id="disproportionale-stichprobe">disproportionale Stichprobe</Begriff>. In Sitzung 5 wich eine Stichprobe durch Zufall ab, hier nach Plan. Darunter siehst du, wie Lehrbücher das zeigen.</>,
      bild: 'drei Balken von 0 bis 100: oben die Befragten im ALLBUS (Osten 32, Westen 68), in der Mitte die Befragten mit deinem Gewicht, unten Deutschland (Osten knapp 17, Westen gut 83). Darunter ein Regler für das Gewicht einer Person aus dem Osten.' },
    { titel: 'Was ändert das Gewicht am Ergebnis?',
      aufgabe: {
        auftrag: <>Ein Beispiel mit runden Zahlen: Im Osten sind {B.ost} von 100 Befragten zufrieden, im Westen {B.west} von 100. Was passiert mit dem Anteil der Zufriedenen für ganz Deutschland, wenn der Osten mit Gewicht weniger zählt? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!wahl) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter dem Bild.' };
          if (wahl === 'steigt') return { ok: true };
          return { ok: false, hinweis: wahl === 'sinkt' ? 'Wer zählt mit Gewicht weniger: der Landesteil mit weniger oder der mit mehr Zufriedenen?' : 'Der Anteil für ganz Deutschland mischt Ost und West. Ändert das Gewicht das Mischungsverhältnis?' };
        },
        hilfe: `Der Anteil für ganz Deutschland liegt zwischen ${B.ost} und ${B.west}. Er liegt näher an dem Landesteil, der stärker zählt.`,
      },
      satz: <>Mit Gewicht zählt der Westen stärker, darum rückt der Anteil für ganz Deutschland näher an den Westen: Er steigt von {de(B.ohne, 1)} auf {de(B.mit, 1)} %.</>,
      zahlen: `Ohne Gewicht: 0,32 × ${B.ost} + 0,68 × ${B.west} ≈ ${de(B.ohne, 1)} %. Mit Gewicht: 0,17 × ${B.ost} + 0,83 × ${B.west} ≈ ${de(B.mit, 1)} %. Das Gewicht ändert keine Antwort, nur wie stark jede zählt. In Schritt 2 rechnet R dasselbe für die echten Befragten.`,
      bild: `zwei Balken: Osten mit ${B.ost} von 100 zufrieden, Westen mit ${B.west} von 100. Darunter der Anteil für ganz Deutschland, nach dem Prüfen ohne und mit Gewicht.` },
  ];
  const BW = Math.min(W, 680);
  const zeilen1: BalkenZeile[] = [
    { name: 'Befragte im ALLBUS', anteil: OST_S, links: 'Osten 32', rechts: 'Westen 68' },
    { name: 'Befragte, mit deinem Gewicht', anteil: ostMit(w), links: `Osten ${de(ostMit(w), 0)}`, rechts: `Westen ${de(100 - ostMit(w), 0)}`, du: true },
    ...(status[0] === 'gezeigt' ? [{ name: `Befragte, mit dem Gewicht ${de(G.gewichtOst, 2)}`, anteil: ostMit(G.gewichtOst), links: `Osten ${de(ostMit(G.gewichtOst), 0)}`, rechts: `Westen ${de(100 - ostMit(G.gewichtOst), 0)}` }] : []),
    { name: 'Deutschland', anteil: OST_D, links: 'Osten 17', rechts: 'Westen 83' },
  ];
  const zeilen2: BalkenZeile[] = [
    { name: 'Osten', anteil: B.ost, links: `zufrieden ${B.ost}`, rechts: 'nicht zufrieden' },
    { name: 'Westen', anteil: B.west, links: `zufrieden ${B.west}`, rechts: 'nicht zufrieden' },
    ...(fertig(1) ? [
      { name: 'ganz Deutschland, ohne Gewicht', anteil: B.ohne, links: `zufrieden ${de(B.ohne, 1)}`, rechts: '' },
      { name: 'ganz Deutschland, mit Gewicht', anteil: B.mit, links: `zufrieden ${de(B.mit, 1)}`, rechts: '' },
    ] : [{ name: 'ganz Deutschland', anteil: 0, links: '?', rechts: '', blass: true }]),
  ];
  const vonVorn = () => { setGi(G_START); setWahl(null); };
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={JSON.stringify([stufe, gi, wahl])}>
    <div className="af-bild" ref={ref}>
      {stufe === 0 ? <AnteilBalken W={BW} zeilen={zeilen1} achse="Von 100: links der Osten, rechts der Westen" />
        : <AnteilBalken W={BW} zeilen={zeilen2} achse="Von 100: links die Zufriedenen" />}
    </div>
    {stufe === 0 ? <OstWestLegende /> : <Legende eintraege={[
      [<rect x={2} y={2} width={18} height={12} className="af-balken b" />, 'zufrieden'],
      [<rect x={2} y={2} width={18} height={12} className="af-balken a" />, 'nicht zufrieden'],
    ]} />}
    {stufe === 0 && !fertig(0) ? <Regler label="Wie stark zählt eine Person aus dem Osten?" anzahl={GEWICHTE.length} index={gi} setIndex={setGi}
      anzeige={i => `${de(GEWICHTE[i], 2)}-fach`} wertText={i => `Gewicht ${de(GEWICHTE[i], 2)}: Osten ${de(ostMit(GEWICHTE[i]), 0)} von 100`} /> : null}
    {stufe === 1 ? <Wahl name="k6-gewicht-wahl" frage="Was passiert mit dem Anteil für ganz Deutschland?" optionen={RICHTUNG} wahl={status[1] === 'gezeigt' ? 'steigt' : wahl} setWahl={setWahl} fertig={fertig(1)} /> : null}
    {fertig(0) ? <>
      <p className="af-unterbild">So zeigen Lehrbücher die Gewichtung: die Stichprobe als kleiner Kasten in der Grundgesamtheit</p>
      <div className="af-bild"><KastenImKasten W={BW} /></div>
      <p className="af-achse">Im kleinen Kasten ist der Osten breiter als im großen. Das Gewicht zählt jede Person so, dass das Mischungsverhältnis wieder dem großen Kasten entspricht.</p>
      <p className="sr-only">Im Bild: ein großer Kasten Deutschland, links knapp 17 von 100 im Osten; darin ein kleiner Kasten ALLBUS, links 32 von 100 im Osten.</p>
    </> : null}
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>Anteil des Ostens, in Prozent</caption>
        <thead><tr><th scope="col">Wo</th><th scope="col">Osten</th><th scope="col">Westen</th></tr></thead>
        <tbody>
          <tr><th scope="row">Befragte im ALLBUS</th><td>{de(OST_S, 2)}</td><td>{de(100 - OST_S, 2)}</td></tr>
          <tr><th scope="row">Befragte, mit deinem Gewicht {de(w, 2)}</th><td>{de(ostMit(w), 1)}</td><td>{de(100 - ostMit(w), 1)}</td></tr>
          <tr><th scope="row">Deutschland</th><td>{de(OST_D, 2)}</td><td>{de(100 - OST_D, 2)}</td></tr>
        </tbody>
      </table>
    </details>
  </Stufen>;
}

/* =============================================================================================
   Kern, Aufgabe 2: Wie weit weg von „kein Zusammenhang“? (Chi-Quadrat, Cramér-V)
   ============================================================================================= */

const AB = ANFASSEN_ABSTAND;
const T0 = AB.beobachtet;
const RAND0 = erwartet(T0);
const ANTEIL_START = T0.map((r, i) => Math.round(100 * r[2] / RAND0.zeilen[i]));
const KEINE = AB.spalten.length - 1;
const HO = AB.hoechst, FA = AB.formel;
const kopf = (s: string) => s.replace('evangelisch', 'evan­gelisch').replace('katholisch', 'katho­lisch');
/** Zeilenprozent ohne überflüssige Null: 35 %, 32,5 %. */
const prozent = (v: number) => `${de(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1)} %`;

/** Kreuztabelle mit Randsummen; Zellen als Knöpfe (Teil 2), darunter klein die erwartete Zahl und der Beitrag zu Chi-Quadrat. */
function AbstandTabelle({ t, zeigeErwartet, zeigeBeitrag, gewaehlt, waehle, caption }: {
  t: number[][]; zeigeErwartet: boolean; zeigeBeitrag: boolean; gewaehlt?: [number, number] | null; waehle?: (z: [number, number]) => void; caption: string;
}) {
  const r = erwartet(t), c = chiQuadrat(t);
  const zelle = (i: number, j: number) => {
    const o = t[i][j], e = r.e[i][j];
    const inhalt = <>
      <b>{whole(o)}</b>
      {zeigeErwartet ? <small>{`(${de(e, 1)})`}</small> : null}
      {zeigeBeitrag ? <small className="k6-beitrag">{`+${de(c.beitrag[i][j], 1)}`}</small> : null}
    </>;
    const text = `${AB.zeilen[i]}, ${AB.spalten[j]}: beobachtet ${whole(o)}${zeigeErwartet ? `, erwartet ${de(e, 1)}` : ''}${zeigeBeitrag ? `, Beitrag ${de(c.beitrag[i][j], 1)}` : ''}`;
    const an = !!gewaehlt && gewaehlt[0] === i && gewaehlt[1] === j;
    return waehle
      ? <button type="button" className={`k6-zelle${an ? ' k6-an' : ''}`} aria-pressed={an} aria-label={text} onClick={() => waehle([i, j])}><span className="k6-inhalt" aria-hidden="true">{inhalt}</span></button>
      : <div className={`k6-zelle k6-fest${an ? ' k6-an' : ''}`} role="img" aria-label={text}><span className="k6-inhalt" aria-hidden="true">{inhalt}</span></div>;
  };
  return <div className="k6-tabelle-rahmen">
    <table className="k6-paartabelle k6-abstand">
      <caption>{caption}</caption>
      <thead><tr><th scope="col" className="k6-ecke">Region ↓<br />Konfession →</th>{AB.spalten.map(s => <th key={s} scope="col">{kopf(s)}</th>)}<th scope="col">alle</th></tr></thead>
      <tbody>
        {t.map((z, i) => <tr key={i}><th scope="row">{AB.zeilen[i]}</th>{z.map((_, j) => <td key={j}>{zelle(i, j)}</td>)}<td className="k6-rand">{whole(r.zeilen[i])}</td></tr>)}
        <tr><th scope="row">alle</th>{r.spalten.map((s, j) => <td key={j} className="k6-rand">{whole(s)}</td>)}<td className="k6-rand">{whole(r.n)}</td></tr>
      </tbody>
    </table>
  </div>;
}

/**
 * Kreuztabelle Region × Konfession mit Rändern (Teile 3 bis 6, Übung 7): optional klein in Lila die Zeilenprozente (Teil 3) oder jede
 * Zahl samt Rändern als Knopf, der sie in die Formel setzt (Teil 6 und Übung 7; Name „West, alle: 80“).
 */
function KonfTabelle({ t, zeilen, caption, prozente, formel, fertig }: {
  t: number[][]; zeilen: string[]; caption: string; prozente?: boolean; formel?: FormelZustand; fertig?: boolean;
}) {
  const r = erwartet(t);
  const zahl = (v: number, wo: string) => (formel
    ? <FormelQuelle formel={formel} wert={v} text={whole(v)} label={`${wo}: ${whole(v)}`} fertig={fertig} />
    : whole(v));
  return <div className="k6-tabelle-rahmen">
    <table className="k6-konf">
      <caption>{caption}</caption>
      <thead><tr><th scope="col" className="k6-ecke">Region</th>{AB.spalten.map(s => <th key={s} scope="col">{kopf(s)}</th>)}<th scope="col" className="k6-rand">alle</th></tr></thead>
      <tbody>
        {t.map((z, i) => <tr key={i}><th scope="row">{zeilen[i]}</th>
          {z.map((o, j) => <td key={j}>{zahl(o, `${zeilen[i]}, ${AB.spalten[j]}`)}{prozente ? <small><span className="sr-only">, </span>{prozent(100 * o / r.zeilen[i])}</small> : null}</td>)}
          <td className="k6-rand">{zahl(r.zeilen[i], `${zeilen[i]}, alle`)}</td></tr>)}
        <tr><th scope="row" className="k6-rand">alle</th>{r.spalten.map((s, j) => <td key={j} className="k6-rand">{zahl(s, `alle, ${AB.spalten[j]}`)}</td>)}<td className="k6-rand">{zahl(r.n, 'alle, alle')}</td></tr>
      </tbody>
    </table>
  </div>;
}

/** Teil 4 und 5: je Gruppe zwei native Regler (evangelisch, katholisch), „keine“ ist der Rest; `aria-valuetext` nennt Chi-Quadrat. */
function GruppenRegler({ t, zeilen, summen, setT, gesperrt }: {
  t: number[][]; zeilen: string[]; summen: number[]; setT: (t: number[][]) => void; gesperrt: boolean;
}) {
  return <div className="k6-regler-gruppen">
    {zeilen.map((g, i) => <fieldset key={g} className="k6-gruppe">
      <legend>{`${g} (${summen[i]})`}</legend>
      {([0, 1] as const).map(j => <Regler key={j} label={`${g}: ${AB.spalten[j]}`} anzahl={summen[i] + 1} index={t[i][j]} gesperrt={gesperrt}
        setIndex={w => setT(verteile(t, i, j, w, summen[i]))} anzeige={w => String(w)}
        wertText={w => { const neu = verteile(t, i, j, w, summen[i]); return `${w}, keine ${neu[i][2]}; Chi-Quadrat ${de(chiQuadrat(neu).chi2, 2)}`; }} />)}
      <p className="k6-rest">{`keine: ${t[i][2]} (der Rest)`}</p>
    </fieldset>)}
  </div>;
}

/** „Was die Wurzel macht“ (nach Teil 6): oben Chi-Quadrat geteilt durch seinen Höchstwert, unten Cramér-V, Linien verbinden. */
function WurzelBild({ W, anteil, v }: { W: number; anteil: number; v: number }) {
  if (W < 120) return null;
  const pl = 26, pr = 26, H = 184, X1 = W - pr, xv = (u: number) => pl + (X1 - pl) * u, oben = 48, unten = 136;
  const paare: [number, number][] = [[0, 0], [0.01, 0.1], [0.09, 0.3], [0.25, 0.5], [0.49, 0.7], [1, 1]];
  const zahl = (u: number, d: number) => (u === 0 || u === 1 ? String(u) : de(u, d));
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    {([[0.1, 0.3, 1], [0.3, 0.5, 2], [0.5, 1, 3]] as const).map(([a, b, k]) => <rect key={a} x={xv(a)} y={unten - 9} width={xv(b) - xv(a)} height={9} className={`k6-band b${k}`} />)}
    <text x={pl} y={14} className="af-text">{W < 560 ? 'χ² geteilt durch n × (k − 1)' : 'Chi-Quadrat geteilt durch das größtmögliche Chi-Quadrat n × (k − 1)'}</text>
    <text x={pl} y={H - 6} className="af-text">Cramér-V, die Wurzel daraus</text>
    {paare.map(([o, u]) => <g key={o}>
      <line x1={xv(o)} y1={oben} x2={xv(u)} y2={unten} className="af-fuehrung k6-wurzel-linie" />
      <line x1={xv(o)} y1={oben - 6} x2={xv(o)} y2={oben + 6} className="af-achsenlinie" />
      <text x={xv(o)} y={o === 0.01 ? oben + 20 : oben - 10} textAnchor="middle" className="af-text">{zahl(o, 2)}</text>
      <line x1={xv(u)} y1={unten - 6} x2={xv(u)} y2={unten + 6} className="af-achsenlinie" />
      <text x={xv(u)} y={unten + 22} textAnchor="middle" className="af-text">{zahl(u, 1)}</text>
    </g>)}
    <line x1={pl} y1={oben} x2={X1} y2={oben} className="af-achsenlinie" />
    <line x1={pl} y1={unten} x2={X1} y2={unten} className="af-achsenlinie" />
    <line x1={xv(anteil)} y1={oben} x2={xv(v)} y2={unten} className="k6-wurzel-a" />
    <circle cx={xv(anteil)} cy={oben} r={6} className="k6-mass b" />
    <circle cx={xv(v)} cy={unten} r={7} className="k6-mass b" />
    <text x={xv(v) + 10} y={unten - 14} className="af-text fett">{`A: V = ${de(v, 2)}`}</text>
  </svg>;
}

const V_TEILE: FormelTeil[] = [{ wurzel: [{ bruch: [[{ platz: 'chi' }], [{ platz: 'n' }, '×', { klammer: [{ platz: 'k' }, '−', '1'] }]] }] }];
const V_WORTE = 'V ist die Wurzel aus Chi-Quadrat geteilt durch n mal (k minus 1).';
const vPlaetze = (f: typeof FA.a, bedeutung: boolean): Record<string, FormelPlatz> => ({
  chi: { name: 'Chi-Quadrat', zeichen: 'χ²', farbe: 'lila', richtig: f.chi2, toleranz: 0.001, text: de(f.chi2, 2),
    bedeutung: bedeutung ? 'Chi-Quadrat der Tabelle, der Abstand von „kein Zusammenhang“' : undefined },
  n: { name: 'n, die Befragten', zeichen: 'n', farbe: 'blau', richtig: f.n, text: whole(f.n), bedeutung: bedeutung ? 'wie viele Befragte in der Tabelle stehen' : undefined },
  k: { name: 'k', farbe: 'gelb', richtig: f.k, text: String(f.k), bedeutung: bedeutung ? 'die kleinere Zahl von Zeilen und Spalten, ohne „alle“ (aus Teil 5)' : undefined },
});
const PLAETZE_A = vPlaetze(FA.a, true), PLAETZE_B = vPlaetze(FA.b, false);
const tippV = (b: boolean): Record<string, string> => ({
  chi: b ? 'Chi-Quadrat steht nicht in der Tabelle. Welches der beiden gehört zu Tabelle B?' : 'Chi-Quadrat steht nicht in der Tabelle. Du hast es in Teil 2 ausgerechnet.',
  n: 'n sind alle Befragten der ganzen Tabelle: Wo steht die Summe über alle Zellen?',
  k: 'k ist die kleinere der beiden Zahlen: Zeilen oder Spalten, jeweils ohne „alle“.',
});
/** Der Rechenweg nach Teil 6 (A) und in Übung 7 (B), von innen nach außen. */
const rechenwegV = (f: typeof FA.a, b: boolean) => {
  const nen = f.n * (f.k - 1), genau = Math.abs(f.chi2 / nen - f.anteil) < 1e-9;
  return [
    { farbe: 'blau' as const, rechnung: `n × (k − 1) = ${whole(f.n)} × (${f.k} − 1) = ${whole(nen)}`,
      warum: 'Das größtmögliche Chi-Quadrat dieser Tabelle, wie in Teil 4 und 5. Bei zwei Zeilen oder zwei Spalten ist k − 1 = 1, der Höchstwert also einfach n.' },
    { farbe: 'lila' as const, rechnung: `χ² ÷ ${whole(nen)} = ${de(f.chi2, 2)} ÷ ${whole(nen)} ${genau ? '=' : '≈'} ${de(f.anteil, 4)}`,
      warum: `Tabelle ${b ? 'B schafft gut 2 von 100 Teilen' : 'A schafft knapp ein Fünftel'} des größtmöglichen Abstands. Hier ist die Zahl der Befragten herausgerechnet: Doppelt so viele Befragte mit denselben Anteilen ergäben doppeltes Chi-Quadrat und doppelten Höchstwert, der Bruch bliebe gleich.` },
    { farbe: 'gelb' as const, rechnung: `V = √${de(f.anteil, 4)} ≈ ${de(f.v, 2)}`,
      warum: b ? 'Die Wurzel zieht kleine Werte auseinander, wie im Bild von Aufgabe 2, Teil 6.' : 'Die Wurzel zieht kleine Werte auseinander (Bild unten), so dass V auf einer ähnlichen Skala liegt wie Korrelationen. Bei zwei Zeilen und zwei Spalten ist V genau der Betrag von Phi.' },
  ];
};
const gleich = (a: number[][], b: number[][]) => JSON.stringify(a) === JSON.stringify(b);
const S3 = ANFASSEN_STAERKER, S8 = ANFASSEN_EINORDNEN;

function Abstand() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [anteil, setAnteil] = useState<number[]>(ANTEIL_START);
  const [zelle, setZelle] = useState<[number, number] | null>(null);
  const [wahl3, setWahl3] = useState<string | null>(null);
  const [t2, setT2] = useState<number[][]>(HO.zwei.start);
  const [rekord, setRekord] = useState(() => chiQuadrat(HO.zwei.start).chi2);
  const [t3, setT3] = useState<number[][]>(HO.drei.start);
  const fA = useFormel(PLAETZE_A, V_TEILE);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const c0 = chiQuadrat(T0);
  const e = RAND0.e, gap = (i: number, j: number) => Math.abs(T0[i][j] - e[i][j]);
  const maxGap = Math.max(...T0.flatMap((r, i) => r.map((_, j) => gap(i, j))));
  const chi2 = chiQuadrat(t2).chi2, chi3 = chiQuadrat(t3).chi2;
  const setzeT2 = (t: number[][]) => { setT2(t); setRekord(r => Math.max(r, chiQuadrat(t).chi2)); };
  const tippA = tippV(false);
  const stufen: Stufe[] = [
    { titel: 'Eine Tabelle ohne Zusammenhang',
      aufgabe: {
        auftrag: <>Ein Beispiel mit 100 Befragten: Region und Konfession. Die Tabelle zeigt einen klaren Unterschied: Im Osten haben {de(AB.keineA[1], 0)} % keine Konfession ({T0[1][KEINE]} von {RAND0.zeilen[1]}), im Westen {de(AB.keineA[0], 1)} % ({T0[0][KEINE]} von {RAND0.zeilen[0]}). Stell dir eine Welt vor, in der die Region keinen Unterschied macht: Ost und West sehen dort gleich aus. Wie viel Prozent im Osten hätten in dieser Welt keine Konfession? Stell es am Regler ein.</>,
        pruefen: () => {
          if (anteil[1] === ANTEIL_START[1]) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst den Regler unter der Tabelle ein.' };
          if (Math.abs(anteil[1] - AB.anteilKeine) <= AB.toleranz) return { ok: true };
          return { ok: false, hinweis: Math.abs(anteil[1] - ANTEIL_START[0]) <= AB.toleranz ? 'Das ist der Anteil im Westen. Ohne Zusammenhang hätten aber beide Landesteile denselben Anteil, den aller Befragten.' : 'Welcher Anteil wäre es ohne Zusammenhang? Schau in die Zeile „alle“.' };
        },
        hilfe: 'Wie in Sitzung 5: Ohne Zusammenhang hätten West und Ost denselben Anteil wie alle Befragten zusammen.',
      },
      satz: <>In jeder Zelle stünde dann die <Begriff id="erwartete-haeufigkeit">erwartete Häufigkeit</Begriff> aus Sitzung 5: Zeilensumme mal Spaltensumme geteilt durch alle 100.</>,
      zahlen: `Ohne Zusammenhang hätten Ost und West denselben Anteil wie alle: ${AB.anteilKeine} %. Ost, keine: 20 × ${AB.anteilKeine} ÷ 100 = ${de(e[1][KEINE], 1)} statt ${T0[1][KEINE]}. West, keine: 80 × ${AB.anteilKeine} ÷ 100 = ${de(e[0][KEINE], 1)} statt ${T0[0][KEINE]}. Die erwarteten Zahlen stehen jetzt klein in jeder Zelle.`,
      bild: 'eine Kreuztabelle mit 100 Befragten: Zeilen West (80) und Ost (20), Spalten evangelisch, katholisch und keine, dazu die Summen in der Zeile und Spalte „alle“. Darunter ein Regler „Welt ohne Unterschied: Osten“ für den Anteil ohne Konfession in Prozent, er startet beim Wert aus der Tabelle. Nach dem Prüfen steht in jeder Zelle klein die erwartete Häufigkeit.' },
    { titel: 'Wo liegen beobachtet und erwartet am weitesten auseinander?',
      aufgabe: {
        auftrag: 'In jeder Zelle steht jetzt groß die beobachtete und klein in Klammern die erwartete Zahl. Tipp die Zelle an, in der beide am weitesten auseinanderliegen.',
        pruefen: () => {
          if (!zelle) return { ok: false, unvollstaendig: true, hinweis: 'Tipp zuerst eine Zelle in der Tabelle an.' };
          const [i, j] = zelle, g = gap(i, j);
          if (Math.abs(g - maxGap) < 1e-9) return { ok: true };
          return { ok: false, hinweis: `In dieser Zelle liegen ${whole(T0[i][j])} und ${de(e[i][j], 1)} um ${de(g, 1)} auseinander. Gibt es eine Zelle mit mehr Abstand?` };
        },
        hilfe: 'Rechne in jeder Zelle: beobachtet minus erwartet, ohne Vorzeichen.',
        gezeigt: 'So sieht es richtig aus: In der Spalte „keine“ liegen beide Zellen am weitesten auseinander. Deine Wahl bleibt markiert.',
      },
      satz: <><Begriff id="chi-quadrat">Chi-Quadrat</Begriff> fasst die Abstände aller Zellen in einer Zahl zusammen. Kurz gesagt: wie weit die ganze Tabelle von „kein Zusammenhang“ entfernt ist.</>,
      zahlen: `In der Spalte „keine“ liegen beide Zellen ${de(maxGap, 1)} auseinander, einmal zu viel und einmal zu wenig. Jede Zelle trägt (beobachtet − erwartet)² ÷ erwartet bei, das steht jetzt mit + in der Zelle. Die Summe ist Chi-Quadrat = ${de(c0.chi2, 2)}. Am meisten trägt Ost, keine bei: Dort ist der Abstand groß im Vergleich zu den ${de(e[1][KEINE], 1)} erwarteten.`,
      bild: 'dieselbe Tabelle; jede Zelle ist ein Knopf mit der beobachteten und der erwarteten Zahl. Nach dem Prüfen steht in jeder Zelle mit + ihr Beitrag zu Chi-Quadrat.' },
    { titel: 'Warum reicht Chi-Quadrat nicht?',
      aufgabe: {
        auftrag: <>Ist Chi-Quadrat = {de(AB.chi2, 2)} viel, und ist der Zusammenhang damit stark? Neben deiner Tabelle A steht eine zweite Umfrage, Tabelle B, mit 2.000 Befragten. Unter jeder Tabelle steht ihr Chi-Quadrat. In welcher Tabelle hängen Region und Konfession <b>stärker</b> zusammen?</>,
        pruefen: () => {
          if (!wahl3) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter den Tabellen.' };
          if (wahl3 === S3.richtig) return { ok: true };
          return { ok: false, hinweis: S3.falsch[wahl3] };
        },
        hilfe: 'Stärke heißt hier: Wie verschieden antworten Ost und West? Das zeigen die Anteile in den Zeilen.',
        gezeigt: 'So sieht es richtig aus: Tabelle A.',
      },
      satz: `In Tabelle A haben im Osten ${de(AB.keineA[1], 0)} % keine Konfession, im Westen ${de(AB.keineA[0], 1)} %: ein Abstand von ${de(AB.abstandA, 1)} Prozentpunkten. In Tabelle B sind es ${de(AB.keineB[1], 0)} % gegen ${de(AB.keineB[0], 1)} %, nur ${de(AB.abstandB, 1)} Prozentpunkte. Der Zusammenhang ist in A stärker, obwohl B das größere Chi-Quadrat hat.`,
      bild: `zwei Kreuztabellen nebeneinander, je mit den Zeilen West und Ost, den Spalten evangelisch, katholisch und keine und den Summen „alle“; in jeder Zelle groß die Anzahl, klein die Zeilenprozente. Tabelle A: 100 Befragte, Chi-Quadrat ${de(AB.chi2, 2)}. Tabelle B: 2.000 Befragte, Chi-Quadrat ${de(AB.chi2B, 2)}. Darunter drei Antworten zur Wahl.` },
    { titel: 'Wie groß kann Chi-Quadrat höchstens werden?',
      aufgabe: {
        auftrag: <>Ein Maß von 0 bis 1 braucht zwei Enden. Die 0 kennst du: Die Tabelle sieht aus wie ohne Zusammenhang. Für die 1 braucht man das andere Ende, den <b>stärksten möglichen Zusammenhang</b>. Die Regler verteilen die 80 aus dem Westen und die 20 aus dem Osten auf die Konfessionen; „keine“ ist jeweils der Rest. Mach Chi-Quadrat <b>so groß wie möglich</b>.</>,
        pruefen: () => {
          if (gleich(t2, HO.zwei.start)) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst die Regler ein.' };
          if (chi2 >= HO.zweiAb) return { ok: true };
          return { ok: false, hinweis: `Chi-Quadrat ist jetzt ${de(chi2, 2)}. Es geht noch größer.` };
        },
        hilfe: 'Am stärksten ist der Zusammenhang, wenn man an der Antwort sofort die Region erkennt: Keine Konfession darf in beiden Zeilen vorkommen.',
        gezeigt: `So sieht es richtig aus: In der unteren Tabelle hat jede Region ihre eigenen Antworten, Chi-Quadrat = ${HO.zwei.chi2}. Deine Tabelle bleibt darüber stehen.`,
      },
      satz: `Bei ${HO.zwei.chi2} ist Schluss, genau bei n, der Zahl der Befragten. Dann erkennt man an der Antwort sofort die Region: Keine Antwort kommt in beiden Zeilen vor.`,
      bild: 'je Region zwei Regler, für evangelisch und für katholisch; „keine“ ist der Rest. Darunter die Tabelle, die sich mit den Reglern ändert, und ihr Chi-Quadrat. Die Regler sagen bei jedem Schritt Chi-Quadrat an.' },
    { titel: 'Und mit drei Gruppen?',
      aufgabe: {
        auftrag: 'Jetzt drei Gruppen: Nord, Süd und Ost, zusammen wieder 100 Befragte. Schaffst du jetzt mehr als 100? Mach Chi-Quadrat wieder so groß wie möglich.',
        pruefen: () => {
          if (gleich(t3, HO.drei.start)) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst die Regler ein.' };
          if (chi3 >= HO.dreiAb) return { ok: true };
          return { ok: false, hinweis: chi3 > HO.mehrAls ? `Chi-Quadrat ist jetzt ${de(chi3, 2)}: schon über 100, aber es geht noch höher. Hat jede Gruppe ihre ganz eigene Antwort?` : `Chi-Quadrat ist jetzt ${de(chi3, 2)}. Es geht noch höher.` };
        },
        hilfe: 'Gib jeder der drei Gruppen ihre ganz eigene Konfession.',
        gezeigt: `So sieht es richtig aus: In der unteren Tabelle hat jede Gruppe ihre eigene Antwort, Chi-Quadrat = ${HO.drei.chi2}. Deine Tabelle bleibt darüber stehen.`,
      },
      satz: `Mit drei Gruppen und drei Antworten geht es bis ${HO.drei.chi2}, also 2 × n. Mit zwei Gruppen war bei n Schluss, obwohl es auch dort drei Antworten gab: Zwei Gruppen können sich nur auf zwei Antworten ganz aufteilen, die dritte Spalte bringt keine weitere Trennung.`,
      zahlen: 'Es zählt also die kleinere Zahl von Zeilen und Spalten; in der Formel heißt sie k. Kurz gesagt: Das größtmögliche Chi-Quadrat ist n × (k − 1). Was das für deine Tabelle A heißt, setzt du im nächsten Teil selbst ein.',
      bild: 'je Gruppe zwei Regler, für evangelisch und für katholisch; „keine“ ist der Rest. Darunter die Tabelle mit drei Zeilen, die sich mit den Reglern ändert, und ihr Chi-Quadrat. Die Regler sagen bei jedem Schritt Chi-Quadrat an.' },
    { titel: 'Cramér-V, die Formel zum Einsetzen',
      aufgabe: {
        auftrag: 'Setz die Werte für Tabelle A in die Formel ein. Tipp einen Platz in der Formel an und dann die passende Zahl in der Tabelle oder darunter. Tippst du gleich eine Zahl an, kommt sie in den nächsten freien Platz.',
        pruefen: fA.pruefen,
        hilfe: fA.zuletztFalsch.length ? tippA[fA.zuletztFalsch[0]] : undefined,
        gezeigt: 'So sieht es richtig aus. Dein Versuch steht unter der Formel, die Rechnung darunter.',
      },
      satz: <>Cramér-V ist eine <Begriff id="effektgroesse">Effektstärke</Begriff>: Sie sagt, wie stark ein Zusammenhang ist, und hängt nicht an der Zahl der Befragten. Kurz gesagt: V setzt Chi-Quadrat ins Verhältnis zum größtmöglichen Chi-Quadrat aus Teil 4 und 5 und bringt es so auf eine Skala von 0 bis 1.</>,
      zahlen: <>0 heißt: Die Tabelle sieht genau so aus wie ohne Zusammenhang. 1 heißt: der größtmögliche Abstand, jede Gruppe antwortet ganz anders. Die Rechnung steht unter der Tabelle, darunter das Lineal der <Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff>: Tabelle A liegt mit V ≈ {de(FA.a.v, 2)} im mittleren Band. Tabelle B aus Teil 3 hat das größere Chi-Quadrat, aber den schwächeren Zusammenhang; ihr V setzt du in Übung 7 selbst ein. Darum gehören in einen Bericht immer beide: der <Begriff id="p-wert">p-Wert</Begriff> sagt, ob der Abstand mehr ist, als der Zufall der Auswahl oft schafft; Cramér-V sagt, wie stark der Zusammenhang ist.</>,
      bild: 'die Formel V = Wurzel aus Chi-Quadrat geteilt durch n mal (k minus 1) mit drei Plätzen als Knöpfe, lila für Chi-Quadrat, blau für n, gelb für k. Darunter Tabelle A, jede Zahl ein Knopf, und weitere Zahlen: Chi-Quadrat aus Teil 2, die Zahl der Zeilen und die der Spalten. Nach dem Prüfen folgen die Rechnung, ein Bild zur Wurzel und das Lineal der Faustregel nach Cohen von 0 bis 1 mit Tabelle A.' },
  ];
  const vonVorn = () => {
    setAnteil(ANTEIL_START); setZelle(null); setWahl3(null); setT2(HO.zwei.start); setRekord(chiQuadrat(HO.zwei.start).chi2);
    setT3(HO.drei.start); fA.zuruecksetzen();
  };
  const BW = Math.min(W, 680);
  const stand = JSON.stringify([stufe, anteil, zelle, wahl3, t2, t3, fA.stand]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      {stufe < 2 ? <AbstandTabelle t={T0} zeigeErwartet={stufe > 0 || fertig(0)} zeigeBeitrag={stufe === 1 && fertig(1)}
        gewaehlt={stufe === 1 ? zelle : null} waehle={stufe === 1 && !fertig(1) ? setZelle : undefined} caption="Das Beispiel: 100 Befragte" /> : null}

      {stufe === 2 ? <>
        <div className="k6-nebeneinander">
          <div><KonfTabelle t={T0} zeilen={AB.zeilen} caption="Tabelle A: 100 Befragte" prozente /><p className="k6-chi">{`A: Chi-Quadrat = ${de(AB.chi2, 2)}`}</p></div>
          <div><KonfTabelle t={AB.tabelleB} zeilen={AB.zeilen} caption="Tabelle B: 2.000 Befragte" prozente /><p className="k6-chi">{`B: Chi-Quadrat = ${de(AB.chi2B, 2)}`}</p></div>
        </div>
        <p className="af-achse">Groß die Anzahl, klein in Lila die Zeilenprozente (jede Region ist 100 %, wie in Sitzung 5).</p>
        <Wahl name="k6-staerker" frage={S3.frage} optionen={S3.optionen} wahl={status[2] === 'gezeigt' ? S3.richtig : wahl3} setWahl={setWahl3} fertig={fertig(2)} />
        {fertig(2) ? <>
          <p className="af-unterbild">Dieselbe Tabelle A, nur mit mehr Befragten: Die Anteile bleiben genau gleich, der Abstand bleibt {de(AB.abstandA, 1)} Prozentpunkte.</p>
          <ul className="k6-mal">
            {AB.mal.map(m => <li key={m.faktor}><b>{`${whole(100 * m.faktor)} Befragte`}</b>{`: Chi-Quadrat = ${de(m.chi2, 2)}`}</li>)}
          </ul>
          <p className="k6-satz"><b>Chi-Quadrat</b> misst zweierlei auf einmal: wie weit die Tabelle von „kein Zusammenhang“ entfernt ist, <i>und</i> wie viele Befragte es sind. Zehnmal so viele Befragte mit denselben Anteilen ergeben zehnmal so viel Chi-Quadrat. Kurz gesagt: Chi-Quadrat taugt für den Test (Sitzung 5), aber nicht für die Frage „Wie stark?“. Dafür muss die Zahl der Befragten wieder heraus. Genau das macht <b><Begriff id="cramers-v">Cramér-V</Begriff></b>.</p>
        </> : null}
      </> : null}

      {stufe === 3 ? <>
        <GruppenRegler t={t2} zeilen={HO.zwei.zeilen} summen={HO.zwei.summen} setT={setzeT2} gesperrt={fertig(3)} />
        <KonfTabelle t={t2} zeilen={HO.zwei.zeilen} caption={status[3] === 'gezeigt' ? 'Deine Tabelle' : 'Zwei Gruppen, 100 Befragte'} />
        <p className="k6-chi">{`Chi-Quadrat = ${de(chi2, 2)}`}</p>
        <p className="af-achse">{`Dein größtes Chi-Quadrat bisher: ${de(rekord, 2)}`}</p>
        {status[3] === 'gezeigt' ? <><KonfTabelle t={HO.zwei.extrem} zeilen={HO.zwei.zeilen} caption="So geht es am weitesten" /><p className="k6-chi">{`Chi-Quadrat = ${HO.zwei.chi2}`}</p></> : null}
      </> : null}

      {stufe === 4 ? <>
        <GruppenRegler t={t3} zeilen={HO.drei.zeilen} summen={HO.drei.summen} setT={setT3} gesperrt={fertig(4)} />
        <KonfTabelle t={t3} zeilen={HO.drei.zeilen} caption={status[4] === 'gezeigt' ? 'Deine Tabelle' : 'Drei Gruppen, 100 Befragte'} />
        <p className="k6-chi">{`Chi-Quadrat = ${de(chi3, 2)}`}</p>
        {status[4] === 'gezeigt' ? <><KonfTabelle t={HO.drei.extrem} zeilen={HO.drei.zeilen} caption="So geht es am weitesten" /><p className="k6-chi">{`Chi-Quadrat = ${HO.drei.chi2}`}</p></> : null}
      </> : null}

      {stufe === 5 ? <>
        <FormelEinsetzen formel={fA} links="V" worte={V_WORTE} fertig={fertig(5)} gezeigt={status[5] === 'gezeigt'} />
        <KonfTabelle t={T0} zeilen={AB.zeilen} caption="Tabelle A" formel={fA} fertig={fertig(5)} />
        <FormelQuellen formel={fA} fertig={fertig(5)} quellen={[
          { wert: FA.a.chi2, text: de(FA.a.chi2, 2), beschriftung: `Chi-Quadrat aus Teil 2: ${de(FA.a.chi2, 2)}` },
          { wert: 2, text: '2', beschriftung: 'Zeilen: 2' }, { wert: 3, text: '3', beschriftung: 'Spalten: 3' },
        ]} />
        {fertig(5) ? <>
          <p className="af-unterbild">Die Rechnung, von innen nach außen</p>
          <FormelRechenweg zeilen={rechenwegV(FA.a, false)} />
          <p className="af-unterbild">Im Bild: Was die Wurzel macht</p>
          <WurzelBild W={BW} anteil={FA.a.anteil} v={Math.sqrt(FA.a.anteil)} />
          <p className="sr-only">{`Im Bild: zwei Achsen von 0 bis 1. Oben: Chi-Quadrat geteilt durch das größtmögliche Chi-Quadrat. Unten: Cramér-V. Linien verbinden zusammengehörige Werte: oben 0,01 gehört zu V 0,1, oben 0,09 zu V 0,3, oben 0,25 zu V 0,5, oben 0,49 zu V 0,7, oben 1 zu V 1. Tabelle A liegt oben bei 0,19 und unten bei V ${de(FA.a.v, 2)}.`}</p>
          <p className="af-achse">Grau gestuft ab 0,1, ab 0,3 und ab 0,5: die Faustregel nach Cohen, gleich darunter als Lineal.</p>
          <p className="af-unterbild">Tabelle A auf dem Lineal der Faustregel nach Cohen</p>
          <div className="af-bild"><Lineal W={BW} von={0} baender marken={[{ wert: AB.v, text: `A ${de(FA.a.v, 2)}`, form: 'kreis' }]} /></div>
          <p className="sr-only">{`Im Bild: ein Lineal von 0 bis 1, grau gestuft nach der Faustregel nach Cohen: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark. Ein Kreis für Tabelle A bei ${de(FA.a.v, 2)}, im mittleren Band.`}</p>
          <p className="af-achse">Faustregel nach Cohen: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark. So gilt sie für Tabellen mit zwei Zeilen oder zwei Spalten.</p>
        </> : null}
      </> : null}

    </div>
    {stufe === 0 && !fertig(0) ? <>
      <Regler label="Welt ohne Unterschied: Wie viel Prozent im Osten haben keine Konfession?" anzahl={101} index={anteil[1]} setIndex={i => setAnteil([anteil[0], i])}
        anzeige={i => `${i} % im Osten ohne Konfession`} wertText={i => `Welt ohne Unterschied: ${i} % im Osten ohne Konfession`} />
      <p className="af-achse">{`Der Regler startet bei ${ANTEIL_START[1]} %, dem Wert aus der Tabelle. Schieb ihn dorthin, wo der Osten in der Welt ohne Unterschied läge.`}</p>
    </> : null}
    {stufe < 2 ? <p className="af-achse">Ein Beispiel mit 100 Befragten: Zeilen Region, Spalten Konfession{stufe > 0 || fertig(0) ? '; groß die beobachtete, klein in Klammern die erwartete Zahl' : ''}.</p> : null}
  </Stufen>;
}

/* =============================================================================================
   Kern, Aufgabe 3: Je mehr, desto mehr? (Streudiagramm, Pearson-r)
   Seit 29.11.2026 nach dem gebilligten Prototyp „Wie Pearson-r rechnet“ (prototyp/k06-pearson-r.html, neue Fassung nach
   Variante A): Teil 1 Kreuz der Mittelwerte, Teil 2 Abweichungen von F in Jahren und Minuten (Pfeile nur über Regler mit − und +),
   Teil 3 eigener Teil zu den Standardabweichungen (Bänder, Striche je halbe SD, Klammer; Regler in SD mit Umrechnung; z-Wert),
   Teil 4 Rechteck von F als Formel mit vier Plätzen (Abweichung ÷ SD) × (Abweichung ÷ SD), danach jede Person antippen,
   Teil 5 r = Summe ÷ (n − 1) neben der ganzen Formel, Tipp auf einen Punkt hebt das Rechteck hervor, Teil 6 was r nicht sieht.
   Nach jeder Formel „So steht es im Lehrbuch“ (Lehrbuch). Im Bild wird nichts gezogen, außer in Teil 6 (unverändert).
   ============================================================================================= */

const W0: Punkt[] = ANFASSEN_WOLKE.personen;
const X_MIN = 18, X_MAX = 75, Y_MIN = 0, Y_MAX = 80;
/** Die Achse reicht bis 90, damit eine Person bei 80 Minuten nicht an den oberen Rand stößt (Punkte bleiben bei 80 gekappt). */
const Y_ACHSE = 90;
const mittelVon = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const MX = mittelVon(W0.map(p => p.x)), MY = mittelVon(W0.map(p => p.y));
const imPlus = (p: Punkt, mx = MX, my = MY) => (p.x - mx) * (p.y - my) > 0;
const PLUS = W0.filter(p => imPlus(p)).map(p => p.name);
const R0 = pearsonR(W0.map(p => p.x), W0.map(p => p.y))!;
const BOGEN = Array.from({ length: 21 }, (_, i) => ({ x: i / 20, y: 1 - 4 * (i / 20 - 0.5) ** 2 }));
const PR = ANFASSEN_PEARSON, PF = W0.find(p => p.name === PR.person)!;
const SX = PR.sd.alter, SY = PR.sd.minuten;
/** Mit Vorzeichen: „+10“, „−0,61“, „0“. */
const vz = (v: number, d: number) => (Math.abs(v) < 1e-9 ? de(0, d) : `${v > 0 ? '+' : '−'}${de(Math.abs(v), d)}`);
/** Negative Faktoren in Klammern: „(−1,39) × (−1,49)“. */
const faktor = (v: number) => (v < 0 ? `(${de(v, 2)})` : de(v, 2));
/** Auf das Raster eines Reglers bringen, ohne Rundungsreste. */
const raster = (v: number, min: number, max: number, schritt: number) =>
  klemmen(Math.round((min + Math.round((v - min) / schritt) * schritt) * 100) / 100, min, max);

/* ---------- Beschriftungen ohne Überdeckung (Teil 2 bis 5) ---------- */
type Kasten = { x0: number; y0: number; x1: number; y1: number };
type Stelle = { x: number; y: number; anker: 'start' | 'middle' | 'end' };
type Beschriftung = { s: Stelle; zeilen: string[]; groesse: number };
const schneidet = (a: Kasten, b: Kasten) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
/** Ungefährer Kasten einer fetten Beschriftung (Breite gut 0,6 Schriftgrößen je Zeichen, Zeilenabstand 1,15). */
const textKasten = (s: Stelle, zeilen: string[], groesse = 12.5): Kasten => {
  const b = Math.max(...zeilen.map(z => z.length)) * groesse * 0.6, x0 = s.anker === 'start' ? s.x : s.anker === 'end' ? s.x - b : s.x - b / 2;
  return { x0: x0 - 2, y0: s.y - groesse * 0.85, x1: x0 + b + 2, y1: s.y + (zeilen.length - 1) * groesse * 1.15 + groesse * 0.3 };
};
/**
 * Sucht für eine Beschriftung die erste Fassung (lang, dann kürzer) und darin die erste Stelle, an der sie im Bild bleibt und
 * nichts verdeckt; sonst bleibt die erste. `stellen` bekommt die Zahl der Zeilen. Der gewählte Platz gilt danach als belegt.
 */
function platziere(fassungen: string[][], stellen: (zeilen: number, text: string[]) => Stelle[], belegt: Kasten[], rand: Kasten, groesse = 12.5): Beschriftung {
  for (const zeilen of fassungen) for (const s of stellen(zeilen.length, zeilen)) {
    const k = textKasten(s, zeilen, groesse);
    if (k.x0 >= rand.x0 && k.x1 <= rand.x1 && k.y0 >= rand.y0 && k.y1 <= rand.y1 && !belegt.some(h => schneidet(k, h))) { belegt.push(k); return { s, zeilen, groesse }; }
  }
  const s = stellen(fassungen[0].length, fassungen[0])[0];
  belegt.push(textKasten(s, fassungen[0], groesse));
  return { s, zeilen: fassungen[0], groesse };
}
const BText = ({ b, klasse }: { b: Beschriftung; klasse: string }) =>
  <text x={b.s.x} y={b.s.y} textAnchor={b.s.anker} className={klasse}>
    {b.zeilen.length === 1 ? b.zeilen[0] : b.zeilen.map((z, i) => <tspan key={i} x={b.s.x} dy={i ? b.groesse * 1.15 : 0}>{z}</tspan>)}
  </text>;

/** Ein Pfeil als Linie mit gezeichneter Spitze (keine `marker`: die geraten in Safari und bei erzwungenen Farben unzuverlässig). */
function Pfeil({ x1, y1, x2, y2, klasse }: { x1: number; y1: number; x2: number; y2: number; klasse: string }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1) return null;
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len, s = Math.min(11, len), bx = x2 - ux * s, by = y2 - uy * s;
  return <g className={`k6-pfeil ${klasse}`}>
    <line x1={x1} y1={y1} x2={bx + ux * 1} y2={by + uy * 1} />
    <path d={`M${x2},${y2} L${bx - uy * 6},${by + ux * 6} L${bx + uy * 6},${by - ux * 6} Z`} />
  </g>;
}

/** Klammer mit zwei kleinen Spitzen (Teil 3): zeigt, wo eine Standardabweichung im Bild liegt, vom Kreuz bis zum Rand des Bands. */
function Klammer({ x1, y1, x2, y2, klasse }: { x1: number; y1: number; x2: number; y2: number; klasse: string }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 12) return null;
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len, s = 7, b = 3.5;
  const spitze = (px: number, py: number, rx: number, ry: number) =>
    `M${px},${py} L${px - rx * s - ry * b},${py - ry * s + rx * b} L${px - rx * s + ry * b},${py - ry * s - rx * b} Z`;
  return <g className={`k6-klammer ${klasse}`}>
    <line x1={x1 + ux * s} y1={y1 + uy * s} x2={x2 - ux * s} y2={y2 - uy * s} />
    <path d={`${spitze(x1, y1, -ux, -uy)} ${spitze(x2, y2, ux, uy)}`} />
  </g>;
}

/** Pfeile vom Kreuz: `dx` in Jahren, `dy` in Minuten. Der braune Pfeil steht immer bei x = Alter von F. `kurz`: Beschriftung, wenn es eng wird. */
type Pfeilpaar = { dx: number; dy: number; stil: 'eigen' | 'loesung' | 'versuch'; text?: [string, string]; kurz?: [string, string] };

/**
 * Streudiagramm für Teil 2 bis 5 (Alter 18 bis 75, Minuten 0 bis 60): Personen als kleine Punkte mit Buchstaben daneben,
 * eine Person rot mit gestricheltem Ring (`hervor`).
 *  - `art="roh"`: Plus- und Minus-Felder, Mittelwerte am Kreuz beschriftet (Teil 2);
 *  - `art="band"`: ohne Felder, Bänder der Standardabweichung, auf dem Kreuz Striche je halbe Standardabweichung, dazu je eine
 *    Klammer „eine Standardabweichung = 16,5 Jahre“ bzw. „= 12,3 Minuten“ vom Kreuz bis zum Rand des Bands (Teil 3);
 *  - `art="sd"`: Achsen in Standardabweichungen vom Mittelwert, mit Feldern (Teil 4 und 5).
 * Beschriftungen (Mittelwerte, Striche, Klammern, Pfeile) suchen sich eine Stelle, an der sie keinen Punkt und keinen Buchstaben
 * verdecken; bei schmalen Bildern zweizeilig oder kurz.
 * `rechtecke`: je Person ihr Rechteck zum Kreuz. `flaechen="mitte"` schreibt die Fläche in die Mitte jedes Rechtecks (Teil 4);
 * mit `betont` (Teil 5) werden die übrigen Rechtecke blass, und nur das betonte trägt „Rechteck +0,82“ neben seinem Punkt.
 * `waehle`: Punkte antippen (Trefferfläche 44 px); der gleichwertige Weg sind die Knöpfe A bis H. Gezogen wird nichts:
 * Die Pfeile stellen die Regler unter dem Bild ein. Das Bild ist `aria-hidden`; die Textfassung steht im Teil.
 */
function PearsonBild({ W, art, pfeile = [], hervor, rechtecke = [], flaechen = false, betont, waehle }: {
  W: number; art: 'roh' | 'band' | 'sd'; pfeile?: Pfeilpaar[]; hervor?: string; rechtecke?: string[]; flaechen?: boolean;
  betont?: string | null; waehle?: (name: string) => void;
}) {
  if (W < 120) return null;
  const XA = 18, XB = 75, YA = 0, YB = 60;
  const pl = 48, pr = 14, top = 28, plotH = klemmen(W * 0.62, 240, 300), H = top + plotH + 46, inner = W - pl - pr;
  const x = (v: number) => pl + (v - XA) / (XB - XA) * inner, y = (v: number) => top + (YB - v) / (YB - YA) * plotH;
  const cx = x(MX), cy = y(MY), xr = W - pr, yu = top + plotH, felder = art !== 'band', breit = W >= 560;
  const rand: Kasten = { x0: pl + 2, y0: top + 2, x1: xr - 2, y1: yu - 2 };
  // Belegte Flächen: Punkte und Buchstaben aller Personen, dann nach und nach die Beschriftungen.
  const belegt: Kasten[] = W0.flatMap(p => {
    const px = x(p.x), py = y(p.y), gross = p.name === hervor, r = gross ? 10 : 7;
    return [{ x0: px - r, y0: py - r, x1: px + r, y1: py + r }, textKasten({ x: px + 9, y: py - 8, anker: 'start' }, [p.name], gross ? 15 : 13)];
  });
  const halbe = (von: number, bis: number) => Array.from({ length: Math.round((bis - von) / 0.5) + 1 }, (_, i) => von + i * 0.5);
  const sdText = (k: number) => (k === 0 ? '0' : vz(k, Number.isInteger(k) ? 0 : 1));
  const zeile = 14;

  // Mittelwerte am Kreuz (Teil 2), wenn nötig zweizeilig.
  const mittelX = art === 'roh' ? platziere([['Mittelwert 45 Jahre'], ['Mittelwert', '45 Jahre']], n => [
    { x: cx + 6, y: yu - 8 - (n - 1) * zeile, anker: 'start' }, { x: cx - 6, y: yu - 8 - (n - 1) * zeile, anker: 'end' }, { x: cx + 6, y: top + 14, anker: 'start' }], belegt, rand, 12) : null;
  const mittelY = art === 'roh' ? platziere([['Mittelwert 28,4 Minuten'], ['Mittelwert', '28,4 Minuten']], n => [
    { x: pl + 4, y: cy + 16, anker: 'start' }, { x: pl + 4, y: cy - 7 - (n - 1) * zeile, anker: 'start' },
    { x: xr - 4, y: cy + 16, anker: 'end' }, { x: xr - 4, y: cy - 7 - (n - 1) * zeile, anker: 'end' }], belegt, rand, 12) : null;
  // Striche je halbe Standardabweichung auf dem Kreuz (Teil 3), die ganzen beschriftet (links oder rechts, unter oder über dem Kreuz).
  const stricheX = art === 'band' ? halbe(-2, 2).filter(k => k !== 0 && x(MX + k * SX) >= pl && x(MX + k * SX) <= xr) : [];
  const stricheY = art === 'band' ? halbe(-2, 2.5).filter(k => k !== 0 && y(MY + k * SY) >= top && y(MY + k * SY) <= yu) : [];
  const randWeit: Kasten = { x0: pl - 2, y0: top - 2, x1: xr + 2, y1: yu + 2 };
  const textX = new Map(stricheX.filter(Number.isInteger).map(k => [k, platziere([[`${vz(k, 0)} SD`]], () => [
    { x: x(MX + k * SX), y: cy + 22, anker: 'middle' }, { x: x(MX + k * SX), y: cy - 14, anker: 'middle' }], belegt, randWeit, 11)]));
  const textY = new Map(stricheY.filter(Number.isInteger).map(k => [k, platziere([[`${vz(k, 0)} SD`]], () => [
    { x: cx - 12, y: y(MY + k * SY) + 4, anker: 'end' }, { x: cx + 12, y: y(MY + k * SY) + 4, anker: 'start' }], belegt, randWeit, 11)]));

  // Klammern (Teil 3): waagrecht oben vom Kreuz bis zum Rand des blauen Bands, senkrecht links vom Kreuz bis zum Rand des gelben.
  let klammerX: { y: number; text: Beschriftung } | null = null, klammerY: { x: number; y2: number; text: Beschriftung | null } | null = null;
  if (art === 'band') {
    // Oben: Text eine Zeile über der Klammer, mittig über ihr (im Bild gehalten); wird es eng, kürzer („1 SD = 16,5 Jahre“, „1 SD“).
    // Die Kurzfassungen erklärt dann die Legende (`PearsonLegende` mit `klammer`).
    const x2 = x(MX + SX), mitte = (cx + x2) / 2, kx = de(SX, 1), ky = de(SY, 1), yk = top + 22;
    const mittig = (z: string[]) => { const b = Math.max(...z.map(t => t.length)) * 12.5 * 0.6; return klemmen(mitte, pl + 4 + b / 2, xr - 4 - b / 2); };
    belegt.push({ x0: cx, y0: yk - 2, x1: x2, y1: yk + 4 });
    // Je Fassung genau eine Stelle (mittig über der Klammer); `platziere` nimmt die erste, die passt.
    const fX = [[`eine Standardabweichung = ${kx} Jahre`], [`1 SD = ${kx} Jahre`], ['1 SD']];
    const tX = platziere(fX, (_, z) => [{ x: mittig(z), y: yk - 7, anker: 'middle' }], belegt, rand);
    klammerX = { y: yk, text: tX };
    const xk = pl + 14, y2 = y(MY + SY);
    belegt.push({ x0: xk - 4, y0: y2, x1: xk + 4, y1: cy });
    // Links: neben der Klammer, wenn Platz ist; sonst (schmale Bilder, dort liegen B, D und „+1 SD“) „1 SD“ gedreht zwischen
    // Achse und Klammer.
    const lang: string[][] = [['eine Standardabweichung', `= ${ky} Minuten`], ['1 SD =', `${ky} Minuten`]];
    const passt = (z: string[], st: Stelle) => { const k = textKasten(st, z); return k.x0 >= rand.x0 && k.x1 <= rand.x1 && k.y0 >= rand.y0 && k.y1 <= rand.y1 && !belegt.some(h => schneidet(k, h)); };
    const stellenY = (n: number): Stelle[] => [{ x: xk + 8, y: y2 + 13, anker: 'start' }, { x: xk + 8, y: y2 - 6 - (n - 1) * zeile, anker: 'start' }];
    const tY = lang.flatMap(z => stellenY(z.length).map(st => ({ z, st }))).find(({ z, st }) => passt(z, st));
    if (tY) belegt.push(textKasten(tY.st, tY.z));
    klammerY = { x: xk, y2, text: tY ? { s: tY.st, zeilen: tY.z, groesse: 12.5 } : null };
  }

  const xa = x(PF.x);
  // Die Pfeile selbst belegen ihre Linie, damit keine Beschriftung darüber liegt.
  pfeile.forEach(p => {
    const x2 = x(MX + p.dx), y2 = y(MY + p.dy);
    belegt.push({ x0: Math.min(cx, x2), y0: cy - 4, x1: Math.max(cx, x2), y1: cy + 4 }, { x0: xa - 4, y0: Math.min(cy, y2), x1: xa + 4, y1: Math.max(cy, y2) });
  });
  const pfeilTeile = pfeile.map((p, i) => {
    const x2 = x(MX + p.dx), y2 = y(MY + p.dy), dick = art === 'band' ? ' dick' : '', stil = p.stil === 'versuch' ? ' versuch' : '';
    let tx: Beschriftung | null = null, ty: Beschriftung | null = null;
    if (p.text) {
      const mx = (cx + x2) / 2, unten = cy + (art === 'band' ? 38 : 19), hoehe = (f: number) => cy + (y2 - cy) * f + 4;
      if (p.text[0] && Math.abs(x2 - cx) > 2) tx = platziere([[p.text[0]], ...(p.kurz ? [[p.kurz[0]]] : [])], () => [
        { x: mx, y: cy - 9, anker: 'middle' }, { x: mx, y: unten, anker: 'middle' }, { x: xa + 6, y: unten, anker: 'start' },
        { x: cx - 6, y: cy - 9, anker: 'end' }, { x: cx - 6, y: unten, anker: 'end' }], belegt, rand);
      if (p.text[1] && Math.abs(y2 - cy) > 2) ty = platziere([[p.text[1]], ...(p.kurz ? [[p.kurz[1]]] : [])], () => [0.6, 0.4, 0.8, 0.25].flatMap(f => [
        { x: xa + 10, y: hoehe(f), anker: 'start' as const }, { x: xa - 10, y: hoehe(f), anker: 'end' as const }]), belegt, rand);
    }
    // Der eigene Versuch nach „Zeig es mir“ liegt etwas versetzt, damit er neben den richtigen Pfeilen sichtbar bleibt.
    const v = p.stil === 'versuch' ? 7 : 0;
    return <g key={i}>
      <Pfeil x1={cx} y1={cy + v} x2={x2} y2={cy + v} klasse={`x${dick}${stil}`} />
      <Pfeil x1={xa - v} y1={cy} x2={xa - v} y2={y2} klasse={`y${dick}${stil}`} />
      {p.stil !== 'versuch' && Math.abs(y2 - cy) >= 1 ? <circle cx={xa} cy={cy} r={3.5} className="k6-pfeil-fuss" /> : null}
      {tx ? <BText b={tx} klasse="k6-pfeil-text x" /> : null}
      {ty ? <BText b={ty} klasse="k6-pfeil-text y" /> : null}
    </g>;
  });
  // Teil 5: die Fläche des betonten Rechtecks neben seinem Punkt.
  const amPunkt = betont ? (() => {
    const p = W0.find(q => q.name === betont)!, px = x(p.x), py = y(p.y), links = p.x < MX, unten = p.y < MY;
    return platziere([[`Rechteck ${vz(PR.z[betont][2], 2)}`], [vz(PR.z[betont][2], 2)]], () => [
      { x: px + (links ? 8 : -8), y: py + (unten ? 20 : -14), anker: links ? 'start' : 'end' },
      { x: px + (links ? 8 : -8), y: py + (unten ? -14 : 20), anker: links ? 'start' : 'end' },
      { x: px + (links ? -8 : 8), y: py + (unten ? 20 : -14), anker: links ? 'end' : 'start' }], belegt, rand, 13);
  })() : null;

  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <text x={pl} y={14} className="af-text fett">{art === 'sd' ? (breit ? 'Minuten, in Standardabweichungen vom Mittelwert ↑' : 'Minuten, in Standardabweichungen ↑') : 'Minuten Nachrichten am Tag ↑'}</text>
    {felder ? <g>
      <rect x={cx} y={top} width={xr - cx} height={cy - top} className="k6-feld plus" />
      <rect x={pl} y={cy} width={cx - pl} height={yu - cy} className="k6-feld plus" />
      <rect x={pl} y={top} width={cx - pl} height={cy - top} className="k6-feld minus" />
      <rect x={cx} y={cy} width={xr - cx} height={yu - cy} className="k6-feld minus" />
    </g> : null}
    {art === 'band' ? <g>
      <rect x={x(MX - SX)} y={top} width={x(MX + SX) - x(MX - SX)} height={plotH} className="k6-sd-band x" />
      <rect x={pl} y={y(MY + SY)} width={xr - pl} height={y(MY - SY) - y(MY + SY)} className="k6-sd-band y" />
    </g> : null}
    {art === 'sd' ? <>
      {halbe(-1.5, 1.5).map(k => <g key={`x${k}`}><line x1={x(MX + k * SX)} x2={x(MX + k * SX)} y1={top} y2={yu} className="af-gitter" />
        <text x={x(MX + k * SX)} y={yu + 17} textAnchor="middle" className="af-text">{sdText(k)}</text></g>)}
      {halbe(-2, 2.5).map(k => <g key={`y${k}`}><line x1={pl} x2={xr} y1={y(MY + k * SY)} y2={y(MY + k * SY)} className="af-gitter" />
        <text x={pl - 7} y={y(MY + k * SY) + 4} textAnchor="end" className="af-text">{sdText(k)}</text></g>)}
    </> : <>
      {[20, 30, 40, 50, 60, 70].map(v => <text key={v} x={x(v)} y={yu + 17} textAnchor="middle" className="af-text">{String(v)}</text>)}
      {[0, 10, 20, 30, 40, 50, 60].map(v => <g key={v}><line x1={pl} x2={xr} y1={y(v)} y2={y(v)} className="af-gitter" /><text x={pl - 7} y={y(v) + 4} textAnchor="end" className="af-text">{String(v)}</text></g>)}
    </>}
    {felder ? ([[xr - 14, top + 22, '+'], [pl + 14, yu - 8, '+'], [pl + 14, top + 22, '−'], [xr - 14, yu - 8, '−']] as const).map(([tx, ty, t], i) =>
      <text key={i} x={tx} y={ty} textAnchor="middle" className={`k6-feldzeichen ${t === '+' ? 'plus' : 'minus'}`}>{t}</text>) : null}
    <line x1={pl} x2={xr} y1={yu} y2={yu} className="af-achsenlinie" />
    <line x1={pl} x2={pl} y1={top} y2={yu} className="af-achsenlinie" />
    <text x={pl + inner / 2} y={yu + 38} textAnchor="middle" className="af-text fett">{art === 'sd' ? (breit ? 'Alter, in Standardabweichungen vom Mittelwert →' : 'Alter, in Standardabweichungen →') : 'Alter in Jahren →'}</text>
    {rechtecke.map(n => {
      const p = W0.find(q => q.name === n)!, px = x(p.x), py = y(p.y), blass = !!betont && betont !== n;
      return <rect key={n} x={Math.min(px, cx)} y={Math.min(py, cy)} width={Math.abs(px - cx)} height={Math.abs(py - cy)}
        className={`k6-rechteck ${PR.z[n][2] > 0 ? 'plus' : 'minus'}${blass ? ' blass' : ''}${betont === n ? ' betont' : ''}`} />;
    })}
    <line x1={cx} x2={cx} y1={top} y2={yu} className="af-null" />
    <line x1={pl} x2={xr} y1={cy} y2={cy} className="af-null" />
    {mittelX ? <BText b={mittelX} klasse="k6-mittel-text" /> : null}
    {mittelY ? <BText b={mittelY} klasse="k6-mittel-text" /> : null}
    {stricheX.map(k => { const X = x(MX + k * SX), g = Number.isInteger(k), t = textX.get(k); return <g key={`sx${k}`}>
      <line x1={X} x2={X} y1={cy - (g ? 9 : 5)} y2={cy + (g ? 9 : 5)} className="k6-strich" />
      {t ? <BText b={t} klasse="k6-sd-text x" /> : null}</g>; })}
    {stricheY.map(k => { const Y = y(MY + k * SY), g = Number.isInteger(k), t = textY.get(k); return <g key={`sy${k}`}>
      <line x1={cx - (g ? 9 : 5)} x2={cx + (g ? 9 : 5)} y1={Y} y2={Y} className="k6-strich" />
      {t ? <BText b={t} klasse="k6-sd-text y" /> : null}</g>; })}
    {klammerX ? <g>
      <Klammer x1={cx + 2} y1={klammerX.y} x2={x(MX + SX) - 2} y2={klammerX.y} klasse="x" />
      <BText b={klammerX.text} klasse="k6-klammer-text x" />
    </g> : null}
    {klammerY ? <g>
      <Klammer x1={klammerY.x} y1={cy - 2} x2={klammerY.x} y2={klammerY.y2 + 2} klasse="y" />
      {klammerY.text ? <BText b={klammerY.text} klasse="k6-klammer-text y" />
        : <text transform={`translate(${klammerY.x - 4}, ${(cy + klammerY.y2) / 2}) rotate(-90)`} textAnchor="middle" className="k6-klammer-text y">1 SD</text>}
    </g> : null}
    {pfeilTeile}
    {flaechen ? rechtecke.map(n => { const p = W0.find(q => q.name === n)!;
      return <text key={`f${n}`} x={(x(p.x) + cx) / 2} y={(y(p.y) + cy) / 2 + 5} textAnchor="middle" className="k6-flaeche">{vz(PR.z[n][2], 2)}</text>; }) : null}
    {amPunkt ? <BText b={amPunkt} klasse="k6-flaeche" /> : null}
    {W0.map(p => {
      const px = x(p.x), py = y(p.y), an = p.name === hervor;
      return <g key={p.name} className={waehle ? 'k6-tipp' : undefined} onClick={waehle ? () => waehle(p.name) : undefined}>
        {waehle ? <circle cx={px} cy={py} r={22} className="k6-treffer k6-treffer-tipp" /> : null}
        {an ? <circle cx={px} cy={py} r={9.5} className="k6-ring" /> : null}
        <circle cx={px} cy={py} r={an ? 5.5 : 4.5} className={`k6-punkt${an ? ' hervor' : ''}`} />
        <text x={px + 9} y={py - 8} className={`k6-pname${an ? ' hervor' : ''}`}>{p.name}</text>
      </g>;
    })}
  </svg>;
}

/**
 * Regler mit Feinknöpfen − und + (je mindestens 44 px): natives `input type=range` mit Label, angezeigtem Wert und `aria-valuetext`.
 * Der einzige Weg, die Pfeile einzustellen (im Bild wird nichts gezogen); VoiceOver verstellt ihn per Wischen in Schritten von `schritt`.
 */
function FeinRegler({ label, wert, min, max, schritt, setWert, anzeige, wertText, gesperrt, farbe }: {
  label: string; wert: number; min: number; max: number; schritt: number; setWert: (v: number) => void;
  anzeige: (v: number) => string; wertText: (v: number) => string; gesperrt: boolean; farbe: 'x' | 'y';
}) {
  const id = useId();
  const stelle = (v: number) => setWert(raster(v, min, max, schritt));
  return <div className={`k6-fein ${farbe}`}>
    <label htmlFor={id}>{label}</label>
    <div className="k6-fein-zeile">
      <button type="button" className="knopf hell k6-fein-knopf" aria-label={`${label}: ein Schritt weniger`} disabled={gesperrt} onClick={() => stelle(wert - schritt)}>−</button>
      <input type="range" id={id} min={min} max={max} step={schritt} value={wert} aria-valuetext={wertText(wert)} disabled={gesperrt}
        onChange={e => stelle(Number(e.target.value))} />
      <button type="button" className="knopf hell k6-fein-knopf" aria-label={`${label}: ein Schritt mehr`} disabled={gesperrt} onClick={() => stelle(wert + schritt)}>+</button>
      <output htmlFor={id}>{anzeige(wert)}</output>
    </div>
  </div>;
}

/** Streudiagramm Alter × Minuten mit Kreuz der Mittelwerte und Feldern (Teil 1 und 6); Personen antippen (`waehle`) oder ziehen (`ziehbar`). */
function WolkeBild({ W, ps, ziehbar, setze, markiert, waehle }: {
  W: number; ps: Punkt[]; ziehbar: boolean; setze?: (name: string, x: number, y: number) => void;
  markiert?: string[]; waehle?: (name: string) => void;
}) {
  if (W < 120) return null;
  const pl = 44, pr = 14, top = 26, plotH = klemmen(W * 0.55, 210, 290), H = top + plotH + 44, inner = W - pl - pr;
  const x = (v: number) => pl + (v - X_MIN) / (X_MAX - X_MIN) * inner, y = (v: number) => top + (Y_ACHSE - v) / (Y_ACHSE - Y_MIN) * plotH;
  const mx = mittelVon(ps.map(p => p.x)), my = mittelVon(ps.map(p => p.y)), cx = x(mx), cy = y(my), xr = x(X_MAX), yu = top + plotH;
  const ausXY = (px: number, py: number): [number, number] => [
    klemmen(Math.round(X_MIN + (px - pl) / inner * (X_MAX - X_MIN)), X_MIN, X_MAX), klemmen(Math.round(Y_ACHSE - (py - top) / plotH * (Y_ACHSE - Y_MIN)), Y_MIN, Y_MAX)];
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${ziehbar ? ' zieht k6-frei' : ''}`}
    {...(ziehbar ? { role: 'group', 'aria-label': 'Acht Personen zum Verschieben' } : { 'aria-hidden': true, focusable: false })}>
    <text x={pl} y={14} className="af-text fett">Minuten Nachrichten am Tag ↑</text>
    <g>
      <rect x={cx} y={top} width={Math.max(0, xr - cx)} height={Math.max(0, cy - top)} className="k6-feld plus" />
      <rect x={pl} y={cy} width={Math.max(0, cx - pl)} height={Math.max(0, yu - cy)} className="k6-feld plus" />
      <rect x={pl} y={top} width={Math.max(0, cx - pl)} height={Math.max(0, cy - top)} className="k6-feld minus" />
      <rect x={cx} y={cy} width={Math.max(0, xr - cx)} height={Math.max(0, yu - cy)} className="k6-feld minus" />
    </g>
    {[0, 20, 40, 60, 80].map(v => <g key={v}><line x1={pl} x2={xr} y1={y(v)} y2={y(v)} className="af-gitter" /><text x={pl - 7} y={y(v) + 4} textAnchor="end" className="af-text">{String(v)}</text></g>)}
    {[20, 30, 40, 50, 60, 70].map(v => <text key={v} x={x(v)} y={yu + 17} textAnchor="middle" className="af-text">{String(v)}</text>)}
    {([[xr - 14, top + 22, '+'], [pl + 14, yu - 8, '+'], [pl + 14, top + 22, '−'], [xr - 14, yu - 8, '−']] as const).map(([tx, ty, t], i) =>
      <text key={i} x={tx} y={ty} textAnchor="middle" className={`k6-feldzeichen ${t === '+' ? 'plus' : 'minus'}`}>{t}</text>)}
    <line x1={pl} x2={xr} y1={yu} y2={yu} className="af-achsenlinie" />
    <line x1={pl} x2={pl} y1={top} y2={yu} className="af-achsenlinie" />
    <text x={pl + inner / 2} y={yu + 38} textAnchor="middle" className="af-text fett">Alter in Jahren →</text>
    <line x1={cx} x2={cx} y1={top} y2={yu} className="af-null" />
    <line x1={pl} x2={xr} y1={cy} y2={cy} className="af-null" />
    {ps.map(p => {
      const an = !!markiert?.includes(p.name);
      if (waehle) return <g key={p.name} className="k6-tipp" style={{ transform: `translate(${x(p.x)}px, ${y(p.y)}px)` }} onClick={() => waehle(p.name)}>
        <circle r={22} className="k6-treffer" />
        {an ? <circle r={10.5} className="k6-auswahl" /> : null}
        <circle r={5} className="k6-punkt" />
        <text x={12} y={-9} className="k6-pname">{p.name}</text>
      </g>;
      return <ZiehPunkt key={p.name} cx={x(p.x)} cy={y(p.y)} name={p.name} bearbeitbar={ziehbar} punkt
        wertText={`${p.x} Jahre, ${p.y} Minuten`}
        ax={{ wert: p.x, min: X_MIN, max: X_MAX, schritt: 1, name: 'Alter in Jahren' }} ay={{ wert: p.y, min: Y_MIN, max: Y_MAX, schritt: 5, name: 'Minuten Nachrichten am Tag' }}
        onWert={(nx, ny) => { if (nx !== p.x || ny !== p.y) setze?.(p.name, klemmen(Math.round(nx), X_MIN, X_MAX), klemmen(Math.round(ny), Y_MIN, Y_MAX)); }}
        onZiel={(px, py) => { const [nx, ny] = ausXY(px, py); if (nx !== p.x || ny !== p.y) setze?.(p.name, nx, ny); }}
        onTaste={(dx, dy, gross) => setze?.(p.name, klemmen(p.x + dx * (gross ? 5 : 1), X_MIN, X_MAX), klemmen(p.y + dy * (gross ? 20 : 5), Y_MIN, Y_MAX))} />;
    })}
  </svg>;
}

const PUNKT_LEG: [ReactNode, ReactNode] = [<><circle cx={8} cy={9} r={4} className="k6-punkt" /><text x={14} y={8} className="k6-leg-name">A</text></>, 'eine Person'];
const HERVOR_ZEICHEN = <><circle cx={9} cy={8} r={6.5} className="k6-ring" /><circle cx={9} cy={8} r={3.5} className="k6-punkt hervor" /></>;
const WolkeLegende = ({ auswahl }: { auswahl?: boolean }) => <Legende eintraege={[
  PUNKT_LEG,
  !!auswahl && [<circle cx={11} cy={8} r={6.5} className="k6-auswahl" />, 'von dir angetippt'],
  [<line x1={1} x2={21} y1={8} y2={8} className="af-null" />, 'Kreuz der Mittelwerte'],
  [<rect x={2} y={2} width={18} height={12} className="k6-feld plus k6-leg-rand" />, 'Plus-Feld'],
  [<rect x={2} y={2} width={18} height={12} className="k6-feld minus k6-leg-rand" />, 'Minus-Feld'],
]} />;

/** Legende zu Teil 2 bis 5. */
function PearsonLegende({ art, pfeile, versuch, rechtecke, hervor, klammer }: { art: 'roh' | 'band' | 'sd'; pfeile: boolean; versuch?: boolean; rechtecke?: boolean; hervor?: string; klammer?: boolean }) {
  return <Legende eintraege={[
    PUNKT_LEG, hervor ? [HERVOR_ZEICHEN, hervor] : null,
    [<line x1={1} x2={21} y1={8} y2={8} className="af-null" />, 'Kreuz der Mittelwerte'],
    art !== 'band' && [<rect x={2} y={2} width={18} height={12} className="k6-feld plus k6-leg-rand" />, 'Plus-Feld'],
    art !== 'band' && [<rect x={2} y={2} width={18} height={12} className="k6-feld minus k6-leg-rand" />, 'Minus-Feld'],
    art === 'band' && [<rect x={2} y={1} width={18} height={14} className="k6-sd-band x k6-leg-rand" />, 'Alter: Mittelwert ± 1 Standardabweichung'],
    art === 'band' && [<rect x={2} y={1} width={18} height={14} className="k6-sd-band y k6-leg-rand" />, 'Minuten: Mittelwert ± 1 Standardabweichung'],
    !!klammer && [<Klammer x1={1} y1={8} x2={21} y2={8} klasse="x" />, `Klammer „1 SD“: eine Standardabweichung, beim Alter ${de(SX, 1)} Jahre, bei den Minuten ${de(SY, 1)} Minuten`],
    pfeile && [<Pfeil x1={1} y1={8} x2={21} y2={8} klasse={`x${art === 'band' ? ' dick' : ''}`} />, art === 'band' ? 'Abweichung im Alter, in Standardabweichungen' : 'Abweichung im Alter'],
    pfeile && [<Pfeil x1={1} y1={8} x2={21} y2={8} klasse={`y${art === 'band' ? ' dick' : ''}`} />, art === 'band' ? 'Abweichung bei den Minuten, in Standardabweichungen' : 'Abweichung bei den Minuten'],
    !!versuch && [<Pfeil x1={1} y1={8} x2={21} y2={8} klasse="x versuch" />, 'dein Versuch'],
    !!rechtecke && [<rect x={2} y={2} width={18} height={12} className="k6-rechteck plus" />, 'Rechteck zählt plus'],
    !!rechtecke && [<rect x={2} y={2} width={18} height={12} className="k6-rechteck minus" />, 'Rechteck zählt minus (gestrichelt)'],
  ]} />;
}

/* ---------- „So steht es im Lehrbuch“ (nach jeder Formel, Teil 2 bis 5) ---------- */

/**
 * Lehrbuch-Kasten: die Formel in der Schreibweise der Lehrbücher (Bild mit Textfassung in `text`), darunter die Legende, in der
 * jedes Zeichen auf etwas zeigt, das die Studierenden gerade selbst gebaut haben. `children`: etwa ein Satz oder ein `details`.
 * Gedacht zum Herauslösen in den Baukasten, sobald ein zweites Kapitel ihn braucht.
 */
function Lehrbuch({ titel = 'So steht es im Lehrbuch', text, formel, legende, children, klasse = '' }: {
  titel?: string; text: string; formel: ReactNode; legende: [ReactNode, ReactNode][]; children?: ReactNode; klasse?: string;
}) {
  return <div className={`k6-lehrbuch${klasse ? ` ${klasse}` : ''}`}>
    <p className="k6-lb-titel">{titel}</p>
    <div className="k6-lb-formel" role="img" aria-label={text}>{formel}</div>
    <ul className="k6-lb-legende">{legende.map(([z, t], i) => <li key={i}><b className="k6-lb-zeichen">{z}</b>{': '}{t}</li>)}</ul>
    {children}
  </div>;
}
/** Ein Bruch in Lehrbuch-Schreibweise. */
const LbBruch = ({ oben, unten, klasse = '' }: { oben: ReactNode; unten: ReactNode; klasse?: string }) =>
  <span className={`k6-lb-bruch${klasse ? ` ${klasse}` : ''}`}><span className="k6-lb-z">{oben}</span><span className="k6-lb-n">{unten}</span></span>;
const Gl = ({ z = '=' }: { z?: string }) => <span className="k6-lb-gleich">{z}</span>;
const XI = <>x<sub>i</sub> − x̄</>, YI = <>y<sub>i</sub> − ȳ</>;
const LB_ABWEICHUNG = <><span>Abweichung</span><Gl /><span className="k6-lb-blau">{XI}</span></>;
const LB_Z = <><span>z</span><Gl /><LbBruch oben={<span className="k6-lb-blau">{XI}</span>} unten={<span className="k6-lb-gruen">s</span>} /></>;
const LB_RECHTECK = <><span>Rechteck</span><Gl /><span className="k6-lb-blau">z<sub>x</sub></span><Gl z="·" /><span className="k6-lb-gelb">z<sub>y</sub></span><Gl />
  <LbBruch klasse="k6-lb-blau" oben={XI} unten={<>s<sub>x</sub></>} /><Gl z="·" /><LbBruch klasse="k6-lb-gelb" oben={YI} unten={<>s<sub>y</sub></>} /></>;
const LB_GANZ = <><span>r</span><Gl />
  <LbBruch oben={<span className="k6-lb-zeile"><span className="k6-lb-sigma k6-lb-lila">Σ</span>
    <LbBruch oben={<span className="k6-lb-blau">{XI}</span>} unten={<span className="k6-lb-gruen">s<sub>x</sub></span>} /><Gl z="·" />
    <LbBruch oben={<span className="k6-lb-gelb">{YI}</span>} unten={<span className="k6-lb-gruen">s<sub>y</sub></span>} /></span>}
  unten={<span className="k6-lb-blau">n − 1</span>} /></>;
const LB_Z_SUMME = <><span>r</span><Gl /><LbBruch oben={<><span className="k6-lb-sigma k6-lb-lila">Σ</span> <span className="k6-lb-blau">z<sub>x,i</sub></span> · <span className="k6-lb-gelb">z<sub>y,i</sub></span></>}
  unten={<><span className="k6-lb-blau">n</span> − 1</>} /></>;
const LB_ROH = <><span>r</span><Gl /><LbBruch oben={<><span className="k6-lb-sigma k6-lb-lila">Σ</span> (x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ)</>} unten={<>(n − 1) · s<sub>x</sub> · s<sub>y</sub></>} /></>;

const SIEHT: [string, string][] = [['bogen', 'einen Bogen: Die Punkte steigen erst und fallen dann wieder'], ['richtung', 'ob die Punkte steigen oder fallen'], ['eng', 'wie eng die Punkte an einer Geraden liegen']];
const GALERIE_R = [-0.9, -0.5, 0, 0.5, 0.9];

/** Lehrbuch-Reihe: kleine Punktwolken mit r = −0,9 bis 0,9, dazwischen die eigene Wolke (nach ihrem r einsortiert), am Ende ein Bogen mit r = 0. */
function Galerie({ ps, r }: { ps: Punkt[]; r: number | null }) {
  const sk = (v: number[]) => { const lo = Math.min(...v), hi = Math.max(...v); return v.map(w => (w - lo) / (hi - lo || 1)); };
  const ex = sk(ps.map(p => p.x)), ey = sk(ps.map(p => p.y));
  const bilder = [
    ...GALERIE_R.map((g, i) => ({ r: g, punkte: galerie(g, 30, 11 + i), art: 'reihe' })),
    { r: r ?? 0, punkte: ex.map((v, i) => ({ x: v, y: ey[i] })), art: 'eigen' },
  ].sort((a, b) => a.r - b.r || Number(a.art === 'eigen') - Number(b.art === 'eigen'));
  bilder.push({ r: pearsonR(BOGEN.map(p => p.x), BOGEN.map(p => p.y)) ?? 0, punkte: BOGEN, art: 'bogen' });
  // Wie in Teil 1 bis 5: Kreuz der Mittelwerte, Plus- und Minus-Felder, dazu je die zwei größten Plus- und Minus-Rechtecke.
  const GW = 120, GH = 104, l = 9, o = 9, bw = GW - 2 * l, bh = GH - 2 * o;
  const gx = (v: number) => l + v * bw, gy = (v: number) => o + (1 - v) * bh;
  return <ul className="k6-galerie" aria-hidden="true">
    {bilder.map((b, i) => {
      const mx = b.punkte.reduce((a, p) => a + p.x, 0) / b.punkte.length, my = b.punkte.reduce((a, p) => a + p.y, 0) / b.punkte.length;
      const cx = gx(mx), cy = gy(my), flaeche = (p: { x: number; y: number }) => (p.x - mx) * (p.y - my);
      const groesste = (plus: boolean) => b.punkte.filter(p => (flaeche(p) > 0) === plus && Math.abs(flaeche(p)) > 1e-9)
        .sort((u, v) => Math.abs(flaeche(v)) - Math.abs(flaeche(u))).slice(0, 2);
      const rechtecke = [...groesste(true).map(p => ({ p, plus: true })), ...groesste(false).map(p => ({ p, plus: false }))];
      return <li key={i} className={b.art === 'eigen' ? 'eigen' : undefined}>
        <svg width={GW} height={GH} viewBox={`0 0 ${GW} ${GH}`} className="af-svg" focusable="false">
          <rect x={1} y={1} width={GW - 2} height={GH - 2} rx={6} className="k6-galerie-rahmen" />
          <rect x={cx} y={o} width={l + bw - cx} height={cy - o} className="k6-feld plus" />
          <rect x={l} y={cy} width={cx - l} height={o + bh - cy} className="k6-feld plus" />
          <rect x={l} y={o} width={cx - l} height={cy - o} className="k6-feld minus" />
          <rect x={cx} y={cy} width={l + bw - cx} height={o + bh - cy} className="k6-feld minus" />
          {rechtecke.map(({ p, plus }, k) => <rect key={`r${k}`} x={Math.min(gx(p.x), cx)} y={Math.min(gy(p.y), cy)} width={Math.abs(gx(p.x) - cx)} height={Math.abs(gy(p.y) - cy)} className={`k6-rechteck ${plus ? 'plus' : 'minus'}`} />)}
          <line x1={cx} x2={cx} y1={o} y2={o + bh} className="af-null" />
          <line x1={l} x2={l + bw} y1={cy} y2={cy} className="af-null" />
          {b.punkte.map((p, k) => <circle key={k} cx={gx(p.x)} cy={gy(p.y)} r={b.art === 'eigen' ? 4 : 2.6} className={b.art === 'eigen' ? 'k6-person-kreis' : 'k6-galeriepunkt'} />)}
        </svg>
        <span>{b.art === 'eigen' ? <><b>deine Wolke</b><br />r = {zahl(r)}</> : b.art === 'bogen' ? <>ein Bogen<br />r = 0</> : `r = ${b.r === 0 ? '0' : de(b.r, 1)}`}</span>
      </li>;
    })}
  </ul>;
}

/* Teil 4: das Rechteck von F als Formel mit vier Plätzen, (Abweichung ÷ SD) × (Abweichung ÷ SD); Teil 5: r = Summe ÷ (n − 1). */
const QF = PR.quellenF;
/**
 * Kennung für „Minuten, Wert von F“: Die Zahl ist 45 wie „Alter, Mittelwert“. Damit der Tipp weiß, welche der beiden Zellen
 * eingesetzt wurde, trägt die Minuten-Zelle einen um 1/10.000 verschobenen Wert; angezeigt wird „45“. Kein Platz braucht ihn.
 */
const MINUTEN_F = QF.minuten.wert + 1e-4;
const RECHTECK_TEILE: FormelTeil[] = [{ bruch: [[{ platz: 'aA' }], [{ platz: 'sA' }]] }, '×', { bruch: [[{ platz: 'aM' }], [{ platz: 'sM' }]] }];
const RECHTECK_PLAETZE: Record<string, FormelPlatz> = {
  aA: { name: 'Abweichung im Alter', zeichen: 'Abweichung', farbe: 'blau', richtig: QF.alter.abweichung, text: de(QF.alter.abweichung, 0) },
  sA: { name: 'Standardabweichung des Alters', zeichen: 'SD', farbe: 'blau', richtig: QF.alter.sd, text: de(QF.alter.sd, 1) },
  aM: { name: 'Abweichung bei den Minuten', zeichen: 'Abweichung', farbe: 'gelb', richtig: QF.minuten.abweichung, text: de(QF.minuten.abweichung, 1) },
  sM: { name: 'Standardabweichung der Minuten', zeichen: 'SD', farbe: 'gelb', richtig: QF.minuten.sd, text: de(QF.minuten.sd, 1) },
};
const R_TEILE: FormelTeil[] = [{ bruch: [[{ platz: 's' }], [{ platz: 'n' }, '−', '1']] }];
const R_PLAETZE: Record<string, FormelPlatz> = {
  s: { name: 'Summe', farbe: 'lila', richtig: PR.summe, toleranz: 0.001, text: de(PR.summe, 2), bedeutung: 'alle Rechtecke zusammen, Minus-Rechtecke abgezogen' },
  n: { name: 'n', farbe: 'blau', richtig: PR.n, text: String(PR.n), bedeutung: 'wie viele Personen in der Wolke sind' },
};
const ABWEICHUNG_ROH = [PR.abweichung.alter, Math.round(PR.abweichung.minuten * 10) / 10];

/** Teil 4: die Zahlen von F als Tabelle, jede Zelle ein Knopf (Quelle der Formel). */
function QuellenF({ formel, fertig }: { formel: FormelZustand; fertig: boolean }) {
  const spalten: [string, 'wert' | 'mittel' | 'abweichung' | 'sd'][] = [['Wert von F', 'wert'], ['Mittelwert', 'mittel'], ['Abweichung', 'abweichung'], ['Standardabweichung (SD)', 'sd']];
  const zeile = (name: string, q: typeof QF.alter, minuten: boolean) => <tr>
    <th scope="row">{name}</th>
    {spalten.map(([sp, k]) => { const text = de(q[k], k === 'wert' || (k !== 'sd' && !minuten) ? 0 : 1);
      return <td key={k}><FormelQuelle formel={formel} wert={minuten && k === 'wert' ? MINUTEN_F : q[k]} text={text} label={`${name}, ${sp}: ${text}`} fertig={fertig} /></td>; })}
  </tr>;
  return <div className="k6-tabelle-rahmen">
    <table className="k6-konf k6-quellen-f">
      <caption>Person F: Zahlen zur Auswahl</caption>
      <thead><tr><th scope="col">Merkmal</th><th scope="col">Wert von F</th><th scope="col">Mittel&shy;wert</th><th scope="col">Abwei&shy;chung</th><th scope="col">Standard&shy;abwei&shy;chung (SD)</th></tr></thead>
      <tbody>{zeile('Alter', QF.alter, false)}{zeile('Minuten', QF.minuten, true)}</tbody>
    </table>
  </div>;
}

type Fehler = 'vorzeichen' | 'x' | 'y' | 'xy' | null;
/** Prüft zwei Pfeile gegen die Lösung (Teil 2 und 3): nichts bewegt, richtig oder welcher Fehler. */
function pfeilFehler(ist: { x: number; y: number }, soll: { x: number; y: number }, tol: number): Fehler | 'leer' {
  if (!ist.x && !ist.y) return 'leer';
  const fx = Math.abs(ist.x - soll.x) > tol, fy = Math.abs(ist.y - soll.y) > tol;
  if (!fx && !fy) return null;
  if (ist.x < 0 || ist.y < 0) return 'vorzeichen';
  return fx && fy ? 'xy' : fx ? 'x' : 'y';
}
const PFEIL_MELDUNG: Record<Exclude<Fehler, null>, string> = {
  vorzeichen: 'Mindestens ein Pfeil zeigt in die falsche Richtung.',
  x: 'Der blaue Pfeil (Alter) passt noch nicht.',
  y: 'Der braune Pfeil (Minuten) passt noch nicht.',
  xy: 'Beide Pfeile passen noch nicht.',
};
const TIPP_ABWEICHUNG: Record<Exclude<Fehler, null>, string> = {
  vorzeichen: 'F liegt rechts vom Kreuz und darüber: Beide Abweichungen sind positiv.',
  x: 'Lies das Alter von F unten an der Achse oder in „Werte als Tabelle“ ab und zieh den Mittelwert ab, der am Kreuz steht.',
  y: 'Lies die Minuten von F links an der Achse oder in „Werte als Tabelle“ ab und zieh den Mittelwert ab, der am Kreuz steht.',
  xy: 'Lies das Alter von F unten an der Achse oder in „Werte als Tabelle“ ab und zieh den Mittelwert ab, der am Kreuz steht. Bei den Minuten geht es genauso.',
};
const TIPP_SD: Record<Exclude<Fehler, null>, string> = {
  vorzeichen: 'F liegt rechts vom Kreuz und darüber: Beide Pfeile zeigen ins Plus.',
  x: 'Der blaue Pfeil soll so lang sein wie in Teil 2. Neben dem Regler steht, wie viele Jahre er gerade lang ist; vergleich mit deinem Pfeil aus Teil 2. Oder zähl die Striche auf dem Kreuz bis unter F.',
  y: 'Der braune Pfeil soll so lang sein wie in Teil 2. Neben dem Regler steht, wie viele Minuten er gerade lang ist; vergleich mit deinem Pfeil aus Teil 2. Oder zähl die Striche auf dem Kreuz bis neben F.',
  xy: 'Beide Pfeile sollen so lang sein wie in Teil 2. Neben jedem Regler steht, wie viele Jahre oder Minuten er gerade lang ist; vergleich mit deinen Pfeilen aus Teil 2. Oder zähl die Striche auf dem Kreuz bis zu F.',
};
const jahreText = (v: number) => (v === 0 ? 'genau beim Mittelwert' : `${de(Math.abs(v), 0)} ${Math.abs(v) === 1 ? 'Jahr' : 'Jahre'} ${v > 0 ? 'älter' : 'jünger'} als der Mittelwert`);
const minutenText = (v: number) => (v === 0 ? 'genau beim Mittelwert' : `${de(Math.abs(v), 1)} Minuten ${v > 0 ? 'mehr' : 'weniger'} als im Mittel`);
/** Teil 3: Regler in Standardabweichungen, mit Umrechnung in Jahre oder Minuten. */
const sdText = (v: number, s: number, einheit: string) => (v === 0 ? 'genau beim Mittelwert'
  : `${de(Math.abs(v), 2)} Standardabweichungen ${v > 0 ? 'über' : 'unter'} dem Mittelwert, das sind ${de(Math.abs(v * s), 1)} ${einheit}`);
/** Rechnung für eine Person im Bild von Teil 4 (Live-Region). */
const rechnungVon = (n: string) => {
  const [a, m, r] = PR.z[n];
  return `Person ${n}: ${faktor(a)} × ${faktor(m)} ≈ ${de(r, 2)}. ${r > 0 ? (a < 0 ? 'Minus mal minus: Das Rechteck zählt plus.' : 'Plus mal plus: Das Rechteck zählt plus.') : 'Eine Seite ist negativ: Das Rechteck zählt minus.'}`;
};

/** Knöpfe A bis H (Teil 4 und 5), gleichwertig zum Antippen der Punkte im Bild. */
const PersonenKnoepfe = ({ label, wahl, setWahl }: { label: string; wahl: string | null; setWahl: (n: string) => void }) =>
  <div className="k6-filter k6-personen-knoepfe" role="group" aria-label={label}>
    {W0.map(p => <button key={p.name} type="button" className="knopf hell" aria-pressed={wahl === p.name} onClick={() => setWahl(p.name)}>{p.name}</button>)}
  </div>;

function Wolke({ schrittR }: { schrittR: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [gewaehlt, setGewaehlt] = useState<string[]>([]);
  const [ab, setAb] = useState({ x: 0, y: 0 });
  const [sd, setSd] = useState({ x: 0, y: 0 });
  const [fehler2, setFehler2] = useState<Fehler>(null);
  const [fehler3, setFehler3] = useState<Fehler>(null);
  const fRe = useFormel(RECHTECK_PLAETZE, RECHTECK_TEILE);
  const fR = useFormel(R_PLAETZE, R_TEILE);
  const [person, setPerson] = useState(PR.person);
  const [person5, setPerson5] = useState<string | null>(null);
  const [verschoben, setVerschoben] = useState<Punkt[]>(W0);
  const [wahl, setWahl] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const ps = stufe === 5 ? verschoben : W0;
  const rJ = pearsonR(ps.map(p => p.x), ps.map(p => p.y));
  const bewegt = verschoben.filter((p, i) => p.x !== W0[i].x || p.y !== W0[i].y).length;
  const toggle = (n: string) => setGewaehlt(g => (g.includes(n) ? g.filter(x => x !== n) : [...g, n].sort()));
  const A = PR.abweichung, S = PR.inSd;
  const tippRe = () => {
    const f = fRe.zuletztFalsch[0], w = f ? fRe.werte[f]?.wert : undefined;
    if (!f || w === undefined) return undefined;
    const alter = f === 'aA' || f === 'sA', oben = f === 'aA' || f === 'aM';
    const ausAlter = [QF.alter.wert, QF.alter.mittel, QF.alter.abweichung, QF.alter.sd], ausMinuten = [MINUTEN_F, QF.minuten.mittel, QF.minuten.abweichung, QF.minuten.sd];
    if (alter && ausMinuten.includes(w)) return 'Achte auf die Farben: Die blauen Plätze gehören zum Alter, nimm die Zeile Alter.';
    if (!alter && ausAlter.includes(w)) return 'Achte auf die Farben: Die gelben Plätze gehören zu den Minuten, nimm die Zeile Minuten.';
    if (oben && (w === QF.alter.wert || w === MINUTEN_F)) return 'Oben im Bruch steht die Abweichung, der Pfeil vom Kreuz bis F, nicht der Wert von F selbst.';
    if (w === QF.alter.mittel || w === QF.minuten.mittel) return 'Der Mittelwert ist der Ort des Kreuzes. In die Formel gehören der Pfeil und der Maßstab.';
    if (oben) return 'Oben steht der Pfeil, unten der Maßstab, das halbe Band. Tausch die beiden.';
    return 'Unten steht der Maßstab, die Standardabweichung, das halbe Band aus Teil 3.';
  };
  const tippR = () => {
    const f = fR.zuletztFalsch[0], w = f ? fR.werte[f]?.wert : undefined;
    if (!f) return undefined;
    if (f === 's') return w === PR.summePlus ? 'Die Minus-Rechtecke zählen mit, aber abziehend: Nimm die Summe aller Rechtecke, plus und minus zusammen.'
      : w === PR.summeMinus ? 'Das sind nur die Minus-Rechtecke. Oben steht die Summe aller Rechtecke.'
        : 'Oben steht die Summe der Rechtecke, nicht eine Zahl von Personen.';
    return w === PR.plusFelder ? 'n sind alle Personen in der Wolke, nicht nur die in den Plus-Feldern.' : 'Unten steht die Zahl der Personen.';
  };
  const versuch2 = status[1] === 'gezeigt' && (ab.x !== 0 || ab.y !== 0), versuch3 = status[2] === 'gezeigt' && (sd.x !== 0 || sd.y !== 0);
  const stufen: Stufe[] = [
    { titel: 'Das Kreuz der Mittelwerte',
      aufgabe: {
        auftrag: <>Acht Personen in einem <Begriff id="streudiagramm">Streudiagramm</Begriff>: Jede ist ein Punkt, ihr Alter nach rechts, die Minuten Nachrichten am Tag nach oben. Das gestrichelte Kreuz geht durch die beiden <Begriff id="mittelwert">Mittelwerte</Begriff>, die Schwerpunkte der Wippe aus Sitzung 3: {de(MX, 0)} Jahre und gut {de(Math.floor(MY), 0)} Minuten. Tipp alle Personen an, die bei beiden Merkmalen über ihrem Mittelwert liegen oder bei beiden darunter.<span className="af-hilfe"> Antippen im Bild oder mit den Kästchen unter dem Bild.</span></>,
        pruefen: () => {
          if (!gewaehlt.length) return { ok: false, unvollstaendig: true, hinweis: 'Tipp zuerst Personen an.' };
          const falsch = gewaehlt.filter(n => !PLUS.includes(n)).length, fehlt = PLUS.filter(n => !gewaehlt.includes(n)).length;
          if (!falsch && !fehlt) return { ok: true };
          return { ok: false, hinweis: [falsch ? `${falsch} angetippte ${falsch === 1 ? 'Person liegt' : 'Personen liegen'} nicht bei beidem auf derselben Seite.` : '', fehlt ? `${fehlt} ${fehlt === 1 ? 'Person fehlt' : 'Personen fehlen'} noch.` : ''].filter(Boolean).join(' ') };
        },
        hilfe: 'Diese Personen liegen rechts oben oder links unten vom Kreuz.',
        gezeigt: 'So sieht es richtig aus: Die Personen in den Plus-Feldern sind markiert.',
      },
      satz: <>Rechts oben und links unten liegen die Plus-Felder, links oben und rechts unten die Minus-Felder. <Begriff id="pearson">Pearson-r</Begriff> zählt, ob die Personen in den Plus-Feldern die in den Minus-Feldern überwiegen.</>,
      zahlen: `Hier liegen ${PLUS.length} von 8 Personen in Plus-Feldern. Aber nicht jede zählt gleich viel: Wie viel eine Person zählt, zeigen die nächsten Teile, angefangen mit Person ${PR.person}.`,
      bild: `ein Streudiagramm, Alter von 20 bis 70 Jahren nach rechts, Minuten von 0 bis 80 nach oben. ${W0.map(p => `${p.name}: ${p.x} Jahre, ${p.y} Minuten`).join('. ')}. Dazu ein gestricheltes Kreuz durch beide Mittelwerte; Plus-Felder rechts oben und links unten, Minus-Felder links oben und rechts unten. Unter dem Bild ein Kästchen je Person zum Antippen.` },
    { titel: 'Wie weit liegt F vom Kreuz entfernt?',
      aufgabe: {
        auftrag: <>Zeichne ein, wie weit Person F von den beiden Mittelwerten entfernt liegt. Der blaue Pfeil zeigt, wie viele Jahre F älter oder jünger ist als der Durchschnitt, der braune, wie viele Minuten F mehr oder weniger Nachrichten sieht; er steht immer unter oder über F. Stell die Pfeile mit den Reglern ein; mit − und + geht es in kleinen Schritten.</>,
        pruefen: () => {
          const f = pfeilFehler(ab, { x: A.alter, y: A.minuten }, A.toleranz);
          if (f === 'leer') return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst die Pfeile mit den Reglern ein.' };
          setFehler2(f);
          return f ? { ok: false, hinweis: PFEIL_MELDUNG[f] } : { ok: true };
        },
        hilfe: fehler2 ? TIPP_ABWEICHUNG[fehler2] : undefined,
        gezeigt: `So sieht es richtig aus: die beschrifteten Pfeile.${versuch2 ? ' Deine Pfeile bleiben grau gestrichelt im Bild.' : ''}`,
      },
      satz: <>Die beiden Pfeile sind die <Begriff id="abweichung">Abweichungen</Begriff> von F, wie die Pfeile an der Wippe aus Sitzung 3: <b>Wert minus Mittelwert</b>.</>,
      zahlen: 'Sie sind positiv rechts vom und über dem Kreuz, negativ links und darunter. Zusammen sind sie die Seiten eines Rechtecks vom Kreuz bis F. Aber die eine Seite misst Jahre, die andere Minuten: Liegt F beim Alter oder bei den Minuten weiter vom Durchschnitt weg? Das klärt Teil 3. Die Rechnung steht unter dem Bild.',
      bild: `ein Streudiagramm, Alter von 20 bis 70 Jahren nach rechts, Minuten von 0 bis 60 nach oben, mit dem gestrichelten Kreuz der Mittelwerte; am Kreuz steht „Mittelwert 45 Jahre“ und „Mittelwert 28,4 Minuten“. Person F ist rot hervorgehoben. Vom Kreuz gehen zwei Pfeile aus: blau waagrecht für das Alter, braun senkrecht unter oder über F für die Minuten. ${fertig(1) ? 'Die Pfeile reichen jetzt bis F: 10 Jahre und 16,6 Minuten.' : 'Unter dem Bild zwei Regler für die Pfeile, je mit − und +. Die Werte aller Personen stehen in „Werte als Tabelle“.'}` },
    { titel: 'Jahre und Minuten vergleichbar machen',
      aufgabe: {
        auftrag: <>Jahre und Minuten kann man nicht direkt vergleichen. Darum misst man beide Abweichungen mit einem gemeinsamen Maßstab: der <Begriff id="standardabweichung">Standardabweichung</Begriff>, dem halben Band aus Sitzung 4. Im Bild liegen jetzt die beiden Bänder. Beim Alter reicht eine Standardabweichung vom Kreuz bis zum Rand des blauen Bands, <b>{de(SX, 1)} Jahre</b>; bei den Minuten bis zum Rand des gelben Bands, <b>{de(SY, 1)} Minuten</b>. Auf dem Kreuz ist jede halbe Standardabweichung als Strich abgetragen. Stell die Pfeile wieder bis zu F ein. Diesmal zählen die Regler in Standardabweichungen; daneben steht, wie viele Jahre oder Minuten das sind.</>,
        pruefen: () => {
          const f = pfeilFehler(sd, { x: S.alter, y: S.minuten }, S.toleranz);
          if (f === 'leer') return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst die Pfeile mit den Reglern ein.' };
          setFehler3(f);
          return f ? { ok: false, hinweis: PFEIL_MELDUNG[f] } : { ok: true };
        },
        hilfe: fehler3 ? TIPP_SD[fehler3] : undefined,
        gezeigt: `So sieht es richtig aus: die beschrifteten Pfeile.${versuch3 ? ' Deine Pfeile bleiben grau gestrichelt im Bild.' : ''}`,
      },
      satz: <>Eine Abweichung, gemessen in Standardabweichungen, heißt <b><Begriff id="z-wert">z-Wert</Begriff></b>. Kurz gesagt: wie viele halbe Bänder jemand über oder unter dem Mittelwert liegt.</>,
      zahlen: <>{`F liegt beim Alter ${de(S.gerundet[0], 2)} Standardabweichungen über dem Durchschnitt, bei den Minuten ${de(S.gerundet[1], 2)}. In Jahren und Minuten sah es so aus, als lägen die beiden nicht weit auseinander; gemessen am Band liegt F bei den Minuten mehr als doppelt so weit weg. So werden Merkmale mit ganz verschiedenen Einheiten vergleichbar. Die ${de(SX, 1)} und die ${de(SY, 1)} rechnest du hier nicht selbst. Es sind die Zahlen, die R in der Spalte SD von `}<code>describe()</code>{' druckt, wie in Sitzung 4. Wie R sie aus den Abweichungen ausrechnet, baust du in Sitzung 9.'}</>,
      bild: `dasselbe Streudiagramm ohne Plus- und Minus-Felder. Blau das Band des Alters, 45 ± ${de(SX, 1)} Jahre, gelb das Band der Minuten, 28,4 ± ${de(SY, 1)} Minuten. Klammern zeigen: Eine Standardabweichung reicht vom Kreuz bis zum Rand des Bands, oben „eine Standardabweichung = ${de(SX, 1)} Jahre“, links „= ${de(SY, 1)} Minuten“. Auf dem Kreuz ein Strich je halbe Standardabweichung, an den ganzen „+1 SD“ und „−1 SD“ beschriftet. Person F ist rot hervorgehoben. ${fertig(2) ? `Die Pfeile reichen jetzt bis F: ${de(S.gerundet[0], 2)} und ${de(S.gerundet[1], 2)} Standardabweichungen.` : 'Unter dem Bild zwei Regler für die Pfeile in Standardabweichungen, je mit − und + und der Umrechnung in Jahre oder Minuten.'}` },
    { titel: 'Das Rechteck von F',
      aufgabe: {
        auftrag: 'Die beiden z-Werte von F sind die Seiten eines Rechtecks zwischen Kreuz und F. Seine Fläche sagt, wie viel F zu r beiträgt. Setz die Formel zusammen: Tipp einen Platz an und dann die passende Zahl in der Tabelle.',
        pruefen: fRe.pruefen,
        hilfe: tippRe(),
        gezeigt: 'So sieht es richtig aus. Dein Versuch steht unter der Formel, die Rechnung darunter.',
      },
      satz: <>Liegt eine Person bei beidem über dem Mittel, sind beide Seiten positiv: plus mal plus gibt plus. Liegt sie bei beidem darunter, links unten, sind beide negativ, und <b>minus mal minus gibt auch plus</b>.</>,
      zahlen: 'Nur in den Minus-Feldern, links oben und rechts unten, hat eine Seite ein Minus: Das Rechteck zählt minus. Darum heißen die Felder so. Personen nahe am Kreuz haben kleine Rechtecke und zählen kaum. Weiter unten kannst du jede Person antippen und ihr Rechteck sehen.',
      bild: fertig(3)
        ? 'die Formel mit den eingesetzten Zahlen, darunter die Rechnung und ein Streudiagramm mit Achsen in Standardabweichungen vom Mittelwert: Jede Person ist ein Punkt, die gewählte Person hat ihr Rechteck zum Kreuz, grün für plus, rot gestrichelt für minus, mit seiner Fläche. Darunter Knöpfe A bis H zum Wählen der Person und ihre Rechnung, zuletzt die Formel, wie sie im Lehrbuch steht.'
        : 'die Formel „Rechteck von F = Abweichung im Alter geteilt durch Standardabweichung des Alters, mal Abweichung bei den Minuten geteilt durch Standardabweichung der Minuten“ mit vier Plätzen, zwei blauen für das Alter und zwei gelben für die Minuten, je oben die Abweichung und unten die Standardabweichung. Darunter eine Tabelle mit den Zahlen von F: Wert, Mittelwert, Abweichung und Standardabweichung, je für Alter und Minuten.' },
    { titel: 'Aus acht Rechtecken wird r',
      aufgabe: {
        auftrag: <>So wie bei F hat jede Person ihr Rechteck; Bild und Tabelle zeigen alle acht. Pearson-r ist ungefähr das <b>durchschnittliche Rechteck</b>: alle Rechtecke zusammengezählt, Plus-Rechtecke plus und Minus-Rechtecke minus, geteilt durch die Zahl der Personen. R nimmt dabei die Zahl der Personen minus 1; warum, steht nach dem Prüfen. Setz ein.</>,
        pruefen: fR.pruefen,
        hilfe: tippR(),
        gezeigt: 'So sieht es richtig aus. Dein Versuch steht unter der Formel, die Rechnung darunter.',
      },
      satz: <><b>Pearson-r</b> ist das durchschnittliche Rechteck, gemessen in Standardabweichungen: r ≈ {de(PR.r, 2)}.</>,
      zahlen: `Die Plus-Rechtecke überwiegen deutlich, die Wolke steigt, liegt aber nicht ganz eng an einer Geraden. Bei +1 lägen alle Punkte auf einer steigenden Geraden, bei −1 auf einer fallenden, bei 0 wäre keine Gerade zu sehen. Eine zweite Lesart, die dir in Sitzung 9 an der Geraden wieder begegnet: Wer eine Standardabweichung älter ist als der Durchschnitt, sieht nach der Geraden, die am besten durch die Wolke passt, im Schnitt ${de(PR.r, 2)} Standardabweichungen mehr Nachrichten, gut ${de(Math.floor(PR.lesartMinuten), 0)} Minuten.`,
      bild: `ein Streudiagramm mit Achsen in Standardabweichungen vom Mittelwert; jede der acht Personen hat ihr Rechteck zum Kreuz, grün für plus, rot gestrichelt für minus. Darunter Knöpfe A bis H, die ein Rechteck hervorheben, eine Tabelle mit den Rechtecken aller acht Personen und die Formel „r = Summe geteilt durch (n minus 1)“ mit zwei Plätzen, daneben die ganze Formel, wie sie im Lehrbuch steht, und fünf Zahlen zur Auswahl.${fertig(4) ? ' Nach der Rechnung ein Zahlenstrahl von −1 bis +1 mit r und die Formel aus dem Lehrbuch in zwei Schreibweisen.' : ''}` },
    { titel: 'Was r nicht sieht',
      aufgabe: {
        auftrag: <>Verschieb eine einzige Person so, dass r deutlich kleiner wird: höchstens {de(ANFASSEN_WOLKE_KLEINER, 1)}. Wähl dann unter dem Bild, was r nicht sehen kann.<span className="af-hilfe"> Ziehen mit Maus oder Finger; mit der Tastatur Tab zu einer Person, dann Pfeiltasten.</span></>,
        pruefen: () => {
          if (!bewegt) return { ok: false, unvollstaendig: true, hinweis: 'Verschieb zuerst eine Person.' };
          if (bewegt > 1) return { ok: false, hinweis: 'Verschieb nur eine einzige Person. Mit „Personen zurücksetzen“ fängst du neu an.' };
          if (rJ === null || rJ > ANFASSEN_WOLKE_KLEINER) return { ok: false, hinweis: `r ist jetzt ${zahl(rJ)}, noch nicht höchstens ${de(ANFASSEN_WOLKE_KLEINER, 1)}.` };
          if (!wahl) return { ok: false, unvollstaendig: true, hinweis: `r ist jetzt ${zahl(rJ)}, gut. Wähl noch unter dem Bild.` };
          if (wahl === 'bogen') return { ok: true };
          return { ok: false, hinweis: 'Das sieht r durchaus. Was hat mit einer Geraden nichts zu tun?' };
        },
        hilfe: 'Zieh eine Person weit hinaus in ein Minus-Feld, nach links oben oder rechts unten.',
        gezeigt: 'So geht es: Zieh zum Beispiel A ganz nach oben. Und r sieht keinen Bogen. Dein Versuch bleibt im Bild.',
      },
      satz: <>Ein einzelner <Begriff id="ausreisser">Ausreißer</Begriff> kann r stark verändern. Und r misst nur, wie eng die Punkte an einer Geraden liegen: Folgen sie einem Bogen, der erst steigt und dann fällt, liegt r nahe 0, obwohl ein klarer Zusammenhang da ist. Ein kleines r kann also verschiedene Gründe haben: Die Punkte streuen breit um eine Gerade, ein Ausreißer zieht r weg, oder der Verlauf ist kein gerader.</>,
      zahlen: `Dein r: ${zahl(rJ)}. Darum schaust du vor jedem r erst ins Streudiagramm. Unten siehst du, wie Lehrbücher r zeigen: Punktwolken von −0,9 bis 0,9, deine Wolke dazwischen, am Ende ein Bogen mit r = 0. In Schritt ${schrittR} rechnet R r für die echten Befragten.`,
      bild: 'die acht Personen lassen sich verschieben; r steht unter dem Bild. Darunter drei Antworten zur Wahl.' },
  ];
  const vonVorn = () => {
    setGewaehlt([]); setAb({ x: 0, y: 0 }); setSd({ x: 0, y: 0 }); setFehler2(null); setFehler3(null);
    fRe.zuruecksetzen(); fR.zuruecksetzen(); setPerson(PR.person); setPerson5(null); setVerschoben(W0); setWahl(null);
  };
  const BW = Math.min(W, 680);
  const markiert = stufe === 0 ? (status[0] === 'gezeigt' ? PLUS : gewaehlt) : undefined;
  const loesung2: Pfeilpaar = { dx: A.alter, dy: A.minuten, stil: 'loesung', text: [`${de(A.alter, 0)} Jahre`, `${de(ABWEICHUNG_ROH[1], 1)} Minuten`], kurz: [de(A.alter, 0), de(ABWEICHUNG_ROH[1], 1)] };
  const loesung3: Pfeilpaar = { dx: S.alter * SX, dy: S.minuten * SY, stil: 'loesung', text: [`${de(S.gerundet[0], 2)} SD`, `${de(S.gerundet[1], 2)} SD`], kurz: [de(S.gerundet[0], 2), de(S.gerundet[1], 2)] };
  // Eigene Pfeile tragen ihren Wert, wie der Regler ihn anzeigt (der Wert ist die eigene Eingabe, keine Lösung).
  const eigen2: Pfeilpaar = { dx: ab.x, dy: ab.y, stil: 'eigen', text: [ab.x ? `${vz(ab.x, 0)} Jahre` : '', ab.y ? `${vz(ab.y, 1)} Minuten` : ''], kurz: [vz(ab.x, 0), vz(ab.y, 1)] };
  const eigen3: Pfeilpaar = { dx: sd.x * SX, dy: sd.y * SY, stil: 'eigen', text: [sd.x ? `${vz(sd.x, 2)} SD` : '', sd.y ? `${vz(sd.y, 2)} SD` : ''], kurz: [vz(sd.x, 2), vz(sd.y, 2)] };
  const pfeile2: Pfeilpaar[] = !fertig(1) ? [eigen2] : versuch2 ? [{ dx: ab.x, dy: ab.y, stil: 'versuch' }, loesung2] : [loesung2];
  const pfeile3: Pfeilpaar[] = !fertig(2) ? [eigen3] : versuch3 ? [{ dx: sd.x * SX, dy: sd.y * SY, stil: 'versuch' }, loesung3] : [loesung3];
  const stand = JSON.stringify([stufe, gewaehlt, ab, sd, fRe.stand, fR.stand, verschoben, wahl]);
  const QA = QF.alter, QM = QF.minuten;
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      {stufe === 0 || stufe === 5 ? <WolkeBild W={BW} ps={ps} ziehbar={stufe === 5 && !fertig(5)}
        setze={(n, x, y) => setVerschoben(alt => alt.map(p => (p.name === n ? { ...p, x, y } : p)))}
        markiert={markiert} waehle={stufe === 0 && !fertig(0) ? toggle : undefined} /> : null}
      {stufe === 1 ? <PearsonBild W={BW} art="roh" hervor={PR.person} pfeile={pfeile2} /> : null}
      {stufe === 2 ? <PearsonBild W={BW} art="band" hervor={PR.person} pfeile={pfeile3} /> : null}
      {stufe === 4 ? <PearsonBild W={BW} art="sd" rechtecke={W0.map(p => p.name)} betont={person5} hervor={person5 ?? undefined} waehle={setPerson5} /> : null}
    </div>
    {stufe === 0 || stufe === 5 ? <WolkeLegende auswahl={stufe === 0} /> : null}
    {stufe === 1 || stufe === 2 ? <PearsonLegende art={stufe === 1 ? 'roh' : 'band'} pfeile versuch={stufe === 1 ? versuch2 : versuch3} hervor={`Person ${PR.person}`} klammer={stufe === 2 && BW < 560} /> : null}
    {stufe === 4 ? <PearsonLegende art="sd" pfeile={false} rechtecke hervor={person5 ? 'die hervorgehobene Person' : undefined} /> : null}

    {stufe === 0 ? <fieldset className="af-wahl k6-personen" disabled={fertig(0)}>
      <legend>Welche Personen liegen bei beidem auf derselben Seite?</legend>
      {W0.map(p => <label key={p.name}><input type="checkbox" checked={!!markiert?.includes(p.name)} onChange={() => toggle(p.name)} />{p.name}</label>)}
    </fieldset> : null}

    {stufe === 1 ? <>
      <FeinRegler label="Blauer Pfeil: Abweichung im Alter" farbe="x" wert={ab.x} min={A.von} max={A.bis} schritt={A.schrittAlter} gesperrt={fertig(1)}
        setWert={v => setAb(a => ({ ...a, x: v }))} anzeige={v => `${vz(v, 0)} Jahre`} wertText={v => `Blauer Pfeil: ${jahreText(v)}`} />
      <FeinRegler label="Brauner Pfeil: Abweichung bei den Minuten" farbe="y" wert={ab.y} min={A.von} max={A.bis} schritt={A.schrittMinuten} gesperrt={fertig(1)}
        setWert={v => setAb(a => ({ ...a, y: v }))} anzeige={v => `${vz(v, 1)} Minuten`} wertText={v => `Brauner Pfeil: ${minutenText(v)}`} />
      {fertig(1) ? <>
        <p className="af-unterbild">Die Rechnung</p>
        <FormelRechenweg zeilen={[
          { farbe: 'blau', rechnung: `Alter: ${PF.x} − ${de(MX, 0)} = ${de(A.alter, 0)} Jahre`, warum: `Wert von F minus Mittelwert: F ist ${de(A.alter, 0)} Jahre älter als der Durchschnitt.` },
          { farbe: 'gelb', rechnung: `Minuten: ${PF.y} − ${de(MY, 1)} = ${de(ABWEICHUNG_ROH[1], 1)} Minuten`, warum: `F sieht ${de(ABWEICHUNG_ROH[1], 1)} Minuten mehr Nachrichten als der Durchschnitt.` },
        ]} />
        <Lehrbuch text="Abweichung gleich x i minus x quer." formel={LB_ABWEICHUNG} legende={[
          [<>x<sub>i</sub></>, `der Wert einer Person; i zählt die Personen durch, für F das Alter ${PF.x}`],
          [<>x̄ <span className="k6-lb-normal">(„x quer“)</span></>, `der Mittelwert, ${de(MX, 0)}; der Strich oben heißt „gemittelt“`],
          [<span className="k6-lb-blau">{XI}</span>, <>die Abweichung, dein blauer Pfeil, {de(A.alter, 0)} Jahre. Für die Minuten schreibt man dasselbe mit y: y<sub>i</sub> − ȳ</>],
        ]} />
      </> : null}
    </> : null}

    {stufe === 2 ? <>
      <FeinRegler label="Blauer Pfeil: Alter in Standardabweichungen" farbe="x" wert={sd.x} min={S.von} max={S.bis} schritt={S.schritt} gesperrt={fertig(2)}
        setWert={v => setSd(a => ({ ...a, x: v }))} anzeige={v => `${vz(v, 2)} SD = ${vz(v * SX, 1)} Jahre`} wertText={v => `Blauer Pfeil: ${sdText(v, SX, 'Jahre')}`} />
      <FeinRegler label="Brauner Pfeil: Minuten in Standardabweichungen" farbe="y" wert={sd.y} min={S.von} max={S.bis} schritt={S.schritt} gesperrt={fertig(2)}
        setWert={v => setSd(a => ({ ...a, y: v }))} anzeige={v => `${vz(v, 2)} SD = ${vz(v * SY, 1)} Minuten`} wertText={v => `Brauner Pfeil: ${sdText(v, SY, 'Minuten')}`} />
      {fertig(2) ? <Lehrbuch text="z gleich x i minus x quer, geteilt durch s." formel={LB_Z} legende={[
        [<span className="k6-lb-blau">{XI}</span>, `die Abweichung, dein Pfeil aus Teil 2 (${de(A.alter, 0)} Jahre)`],
        [<span className="k6-lb-gruen">s</span>, `die Standardabweichung, das halbe Band (${de(SX, 1)} Jahre); in R die Spalte SD`],
        ['z', `wie oft das halbe Band in den Pfeil passt (${de(S.gerundet[0], 2)})`],
      ]} /> : null}
    </> : null}

    {stufe === 3 ? <>
      <div className="k6-formel-lang">
        <FormelEinsetzen formel={fRe} links={`Rechteck von ${PR.person}`} bedeutungen={false} fertig={fertig(3)} gezeigt={status[3] === 'gezeigt'}
          worte="Alter in Standardabweichungen mal Minuten in Standardabweichungen, also (Abweichung im Alter geteilt durch die Standardabweichung des Alters) mal (Abweichung bei den Minuten geteilt durch die Standardabweichung der Minuten)." />
      </div>
      <ul className="af-formel-bedeutung k6-bedeutung">
        <li><span className="af-f-punkt af-f-blau" aria-hidden="true" /><span><b>Blau, das Alter:</b> oben die Abweichung, unten die Standardabweichung (SD)</span></li>
        <li><span className="af-f-punkt af-f-gelb" aria-hidden="true" /><span><b>Gelb, die Minuten:</b> oben die Abweichung, unten die Standardabweichung (SD)</span></li>
      </ul>
      <QuellenF formel={fRe} fertig={fertig(3)} />
      {fertig(3) ? <>
        <p className="af-unterbild">Die Rechnung</p>
        <FormelRechenweg zeilen={[
          { farbe: 'blau', rechnung: `Alter: ${de(QA.abweichung, 0)} ÷ ${de(QA.sd, 1)} ≈ ${de(S.gerundet[0], 2)}`, warum: 'Wie oft passt eine Standardabweichung in den blauen Pfeil? Gut eine halbe: der z-Wert beim Alter, wie in Teil 3.' },
          { farbe: 'gelb', rechnung: `Minuten: ${de(QM.abweichung, 1)} ÷ ${de(QM.sd, 1)} ≈ ${de(S.gerundet[1], 2)}`, warum: 'Bei den Minuten passt eine Standardabweichung mehr als einmal hinein: der z-Wert bei den Minuten.' },
          { farbe: 'gruen', rechnung: `Rechteck von F = ${de(S.gerundet[0], 2)} × ${de(S.gerundet[1], 2)} ≈ ${de(PR.rechteckF, 2)}`, warum: 'Beide Seiten sind positiv, F liegt im Plus-Feld rechts oben: Das Rechteck zählt plus. Weil beide Seiten in Standardabweichungen gemessen sind, hat die Fläche keine Einheit mehr und lässt sich mit jeder anderen Person vergleichen.' },
        ]} />
        <p className="af-unterbild">Im Bild: die Achsen in Standardabweichungen, mit dem Rechteck einer Person</p>
        <div className="af-bild"><PearsonBild W={BW} art="sd" hervor={person} rechtecke={[person]} flaechen waehle={setPerson} /></div>
        <PearsonLegende art="sd" pfeile={false} rechtecke hervor="die gewählte Person" />
        <p className="af-unterbild"><b>Probier es aus:</b> Tipp einen Punkt im Bild oder einen Knopf an. Das Rechteck dieser Person erscheint, von ihrem Punkt bis zum Kreuz. Es ist bei jeder Person dieselbe Rechnung.</p>
        <PersonenKnoepfe label="Person wählen" wahl={person} setWahl={setPerson} />
        <p className="af-zahlen k6-live" aria-live="polite">{rechnungVon(person)}</p>
        <Lehrbuch text="Rechteck gleich z x mal z y, gleich x i minus x quer durch s x, mal y i minus y quer durch s y." formel={LB_RECHTECK} legende={[
          [<span className="k6-lb-blau">z<sub>x</sub></span>, `der z-Wert beim Alter (x), ${de(QA.abweichung, 0)} ÷ ${de(QA.sd, 1)} ≈ ${de(S.gerundet[0], 2)}`],
          [<span className="k6-lb-gelb">z<sub>y</sub></span>, `der z-Wert bei den Minuten (y), ${de(QM.abweichung, 1)} ÷ ${de(QM.sd, 1)} ≈ ${de(S.gerundet[1], 2)}`],
          [<>s<sub>x</sub>, s<sub>y</sub></>, 'die beiden Standardabweichungen; das kleine x und y sagt, zu welchem Merkmal sie gehören'],
          ['·', 'mal'],
        ]} />
      </> : null}
    </> : null}

    {stufe === 4 ? <>
      <p className="af-unterbild">Tipp einen Punkt im Bild oder einen Knopf an: Das Rechteck dieser Person wird hervorgehoben.</p>
      <PersonenKnoepfe label="Person hervorheben" wahl={person5} setWahl={n => setPerson5(p => (p === n ? null : n))} />
      <p className="sr-only" aria-live="polite">{person5 ? `Hervorgehoben: Person ${person5}, Rechteck ${vz(PR.z[person5][2], 2)}.` : ''}</p>
      <div className="k6-tabelle-rahmen"><table className="daten k6-rtab">
        <caption>Die Rechtecke der acht Personen</caption>
        <thead><tr><th scope="col">Person</th><th scope="col">Alter in SD</th><th scope="col">Minuten in SD</th><th scope="col">Rechteck</th></tr></thead>
        <tbody>{W0.map(p => { const [a, m, r] = PR.z[p.name]; return <tr key={p.name} className={person5 === p.name ? 'k6-gewaehlt' : undefined}><th scope="row">{p.name}</th><td>{de(a, 2)}</td><td>{de(m, 2)}</td>
          <td className={r > 0 ? 'k6-re-plus' : 'k6-re-minus'}>{vz(r, 2)}</td></tr>; })}</tbody>
      </table></div>
      <div className="k6-formel-neben">
        <FormelEinsetzen formel={fR} links="r" worte="die Summe aller Rechtecke geteilt durch die Zahl der Personen minus 1." fertig={fertig(4)} gezeigt={status[4] === 'gezeigt'} />
        <Lehrbuch klasse="k6-lb-ganz" titel="Die ganze Formel: Darin steckt alles, was du gebaut hast"
          text="r gleich: Summe über alle Personen von, Abweichung im Alter geteilt durch s x, mal Abweichung bei den Minuten geteilt durch s y; das Ganze geteilt durch n minus 1."
          formel={LB_GANZ} legende={[
            [<><span className="k6-lb-blau">{XI}</span>, <span className="k6-lb-gelb">{YI}</span></>, 'die Abweichungen einer Person vom Mittelwert, deine Pfeile aus Teil 2'],
            [<span className="k6-lb-gruen">s<sub>x</sub>, s<sub>y</sub></span>, 'die Standardabweichungen; geteilt durch sie werden die Pfeile zu z-Werten (Teil 3)'],
            [<span className="k6-lb-normal">der Bruch mal dem Bruch</span>, 'das Rechteck einer Person (Teil 4)'],
            [<><span className="k6-lb-lila">Σ</span> <span className="k6-lb-normal">(„Summe“)</span></>, 'die Rechtecke aller Personen zusammengezählt. Das ist der lila Platz „Summe“ in der Formel zum Einsetzen'],
            [<span className="k6-lb-blau">n − 1</span>, 'unten, wie der blaue Platz in der Formel zum Einsetzen'],
          ]}>
          <p className="k6-lb-satz">Kurz gesagt: Die Formel zum Einsetzen ist dieselbe, nur hat sie die Teile, die du schon ausgerechnet hast, zu „Summe“ zusammengefasst. Die ganze Formel schreibt die Schritte von Teil 2 bis 5 in eine Zeile.</p>
        </Lehrbuch>
      </div>
      <FormelQuellen formel={fR} fertig={fertig(4)} titel="Zahlen zur Auswahl" quellen={[
        { wert: PR.summePlus, text: de(PR.summePlus, 2), beschriftung: `Summe der Plus-Rechtecke: ${de(PR.summePlus, 2)}` },
        { wert: PR.summeMinus, text: de(PR.summeMinus, 2), beschriftung: `Summe der Minus-Rechtecke: ${de(PR.summeMinus, 2)}` },
        { wert: PR.summe, text: de(PR.summe, 2), beschriftung: `Summe aller Rechtecke: ${de(PR.summe, 2)}` },
        { wert: PR.plusFelder, text: String(PR.plusFelder), beschriftung: `Personen in den Plus-Feldern: ${PR.plusFelder}` },
        { wert: PR.n, text: String(PR.n), beschriftung: `Personen: ${PR.n}` },
      ]} />
      {fertig(4) ? <>
        <p className="af-unterbild">Die Rechnung</p>
        <FormelRechenweg zeilen={[
          { farbe: 'lila', rechnung: `Summe = ${de(PR.summePlus, 2)} + (${de(PR.summeMinus, 2)}) = ${de(PR.summe, 2)}`, warum: `Die Plus-Rechtecke (${de(PR.summePlus, 2)}) überwiegen die Minus-Rechtecke (${de(PR.summeMinus, 2)}) deutlich.` },
          { farbe: 'blau', rechnung: `n − 1 = ${PR.n} − 1 = ${PR.n - 1}`, warum: `Ein Durchschnitt teilt durch die Zahl der Personen. R teilt durch n − 1, weil es auch die Standardabweichungen, durch die du in Teil 3 geteilt hast, mit n − 1 rechnet (so stehen sie in der Spalte SD). Die beiden gleichen sich aus: Rechnet man überall mit n = ${PR.n}, auch bei den Standardabweichungen, kommt genau dasselbe r heraus. Für r ist das n − 1 also nur Buchführung.` },
          { farbe: 'lila', rechnung: `r = ${de(PR.summe, 2)} ÷ ${PR.n - 1} ≈ ${de(PR.r, 2)}`, warum: 'Das durchschnittliche Rechteck: So weit liegen die acht Personen im Schnitt gemeinsam auf der Plus-Seite der beiden Mittelwerte, gemessen in Standardabweichungen.' },
        ]} />
        <p className="af-unterbild">Zahlenstrahl von −1 bis +1</p>
        <div className="af-bild"><Lineal W={BW} marken={[{ wert: R0, text: `r ${de(R0, 2)}`, form: 'kreis' }]} /></div>
        <Legende eintraege={massLegende('Pearson-r', '', false, false)} />
        <p className="sr-only">{`Im Bild: ein Zahlenstrahl von −1 bis +1, ein Kreis für r bei ${de(R0, 2)}.`}</p>
        <Lehrbuch titel="So steht es im Lehrbuch: die ganze Formel" text="r gleich Summe über alle i von z x i mal z y i, geteilt durch n minus 1." formel={LB_Z_SUMME} legende={[
          [<><span className="k6-lb-lila">Σ</span> <span className="k6-lb-normal">(„Summe“, ein großes griechisches S)</span></>, 'über alle Personen zusammenzählen, i = 1 bis n'],
          [<>z<sub>x,i</sub> · z<sub>y,i</sub></>, 'das Rechteck der Person i, wie in Teil 4'],
          [<span className="k6-lb-blau">n − 1</span>, `die Zahl der Personen minus 1, hier ${PR.n - 1}`],
        ]}>
          <details className="k6-lb-mehr">
            <summary>Dieselbe Formel, wie sie in manchen Lehrbüchern steht</summary>
            <div className="k6-lb-formel" role="img" aria-label="r gleich Summe von x i minus x quer mal y i minus y quer, geteilt durch n minus 1 mal s x mal s y.">{LB_ROH}</div>
            <p className="k6-lb-satz">Das ist dieselbe Rechnung, nur in anderer Reihenfolge: Erst werden die Abweichungen in Jahren und Minuten malgenommen und zusammengezählt, die Teilung durch die beiden Standardabweichungen kommt erst am Ende.</p>
          </details>
        </Lehrbuch>
      </> : null}
    </> : null}

    {stufe === 5 ? <>
      <p className="af-zahlen k6-live" aria-live="polite">{`r jetzt: ${zahl(rJ)}. ${bewegt === 1 ? 'Eine Person verschoben.' : bewegt ? `${bewegt} Personen verschoben.` : 'Noch keine Person verschoben.'}`}</p>
      {!fertig(5) ? <div className="af-knoepfe"><button type="button" className="knopf hell" onClick={() => setVerschoben(W0)}>Personen zurücksetzen</button></div> : null}
      <Wahl name="k6-wolke-wahl" frage="Was kann r nicht sehen?" optionen={SIEHT} wahl={status[5] === 'gezeigt' ? 'bogen' : wahl} setWahl={setWahl} fertig={fertig(5)} />
    </> : null}
    {stufe === 5 && fertig(5) ? <>
      <p className="af-unterbild">So zeigen Lehrbücher Pearson-r</p>
      <div className="af-bild"><Galerie ps={verschoben} r={rJ} /></div>
      <p className="af-achse">Fünf Wolken von r = −0,9 bis 0,9, deine nach ihrem r dazwischen, am Ende ein Bogen: ein klarer Zusammenhang mit r = 0. In jeder Wolke wie bei dir: das gestrichelte Kreuz der Mittelwerte, grün die Plus-Felder, rot die Minus-Felder, und die zwei größten Rechtecke je Feldart. Bei 0,9 bleiben fast nur Plus-Rechtecke, bei −0,9 fast nur Minus-Rechtecke; bei 0 und beim Bogen gleichen sie sich aus. Was die Reihe vereinfacht: Ihre Wolken sind gleichmäßig und ohne Ausreißer; dasselbe r kann ganz verschiedene Wolken bedeuten.</p>
      <p className="sr-only">{`Im Bild: fünf kleine Punktwolken mit r = −0,9, −0,5, 0, 0,5 und 0,9, dazwischen deine Wolke mit r = ${zahl(rJ)}, am Ende ein Bogen mit r = 0. In jeder Wolke das Kreuz der Mittelwerte mit Plus- und Minus-Feldern und den größten Rechtecken: bei positivem r überwiegen die Plus-Rechtecke, bei negativem die Minus-Rechtecke, bei r = 0 und beim Bogen gleichen sie sich aus.`}</p>
    </> : null}
    {stufe !== 4 ? <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>{stufe === 5 ? 'Die Personen, wie du sie verschoben hast' : 'Das Beispiel: acht Personen'}</caption>
        <thead><tr><th scope="col">Person</th><th scope="col">Alter</th><th scope="col">Minuten</th>{stufe === 0 && fertig(0) ? <th scope="col">Feld</th> : null}</tr></thead>
        <tbody>{ps.map(p => <tr key={p.name}><th scope="row">{p.name}</th><td>{p.x}</td><td>{p.y}</td>{stufe === 0 && fertig(0) ? <td>{imPlus(p) ? 'Plus' : 'Minus'}</td> : null}</tr>)}</tbody>
        {stufe !== 5 ? <tfoot>
          <tr><th scope="row">Mittelwert</th><td>{de(MX, 0)}</td><td>{de(MY, 1)}</td>{stufe === 0 && fertig(0) ? <td /> : null}</tr>
          {stufe >= 2 ? <tr><th scope="row">Standardabweichung</th><td>{de(SX, 1)}</td><td>{de(SY, 1)}</td></tr> : null}
        </tfoot> : null}
      </table>
    </details> : null}
  </Stufen>;
}

/* =============================================================================================
   Übung 1: Paare zählen (Gamma und Tau-b)
   ============================================================================================= */

const BEISPIEL_PAARE: [string, string][] = [['A', 'D'], ['D', 'E'], ['C', 'E']];
const PAAR_WAHL: [string, string][] = [['konkordant', 'bei beidem höher'], ['diskordant', 'einmal höher, einmal tiefer'], ['bindung', 'gleichauf']];
const Z0 = zaehlen(P0), M0 = gammaTau(Z0), GAMMA0 = M0.gamma!, TAU0 = M0.tau!;
const TB = Math.sqrt((Z0.konkordant + Z0.diskordant + Z0.bindungY) * (Z0.konkordant + Z0.diskordant + Z0.bindungX));
const VERGLEICH: [string, string][] = [['kleiner', 'Tau-b ist kleiner als Gamma.'], ['gleich', 'Beide sind gleich groß.'], ['groesser', 'Tau-b ist größer als Gamma.']];

function Paare({ schrittFragen }: { schrittFragen: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [arten, setArten] = useState<(string | null)[]>([null, null, null]);
  const [g, setG] = useState(0);
  const [vergleich, setVergleich] = useState<string | null>(null);
  const [verschoben, setVerschoben] = useState<Punkt[]>(P0);
  const [bezug, setBezug] = useState<[number, number]>([0, 0]);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const ps = stufe === 3 ? verschoben : P0;
  const alle = paare(ps), zJ = zaehlen(ps), mJ = gammaTau(zJ);
  const finde = (a: string, b: string) => paare(P0).find(p => p.a.name === a && p.b.name === b)!;
  const soll = BEISPIEL_PAARE.map(([a, b]) => artKlasse(finde(a, b).art));
  const tab = tabelleAus(ps), u = unterhalb(tab.map(r => r.map(c => c.length)), ...bezug), zelle = tab[bezug[0]][bezug[1]];
  const stufen: Stufe[] = [
    { titel: 'Drei Paare einordnen',
      aufgabe: {
        auftrag: 'Sechs Personen: ihr Schulabschluss und wie sehr sie sich für Politik interessieren. Drei Paare sind verbunden. Wähl für jedes Paar unter dem Bild: Liegt dieselbe Person bei beidem höher, liegt sie beim einen höher und beim anderen tiefer, oder sind beide bei einem Merkmal gleichauf?',
        pruefen: () => {
          if (arten.some(a => !a)) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst für alle drei Paare.' };
          const falsch = arten.map((a, i) => (a === soll[i] ? 0 : i + 1)).filter(Boolean);
          if (!falsch.length) return { ok: true };
          return { ok: false, hinweis: `Paar ${falsch.join(' und ')} passt noch nicht.` };
        },
        hilfe: 'Frag bei jedem Paar: Wer hat den höheren Abschluss? Hat diese Person auch das stärkere Interesse?',
      },
      satz: <>Ein gleichläufiges Paar heißt <Begriff id="konkordanz">konkordant</Begriff>, ein gegenläufiges diskordant.</>,
      zahlen: <>A und D: D liegt bei beidem höher. D und E: E hat den höheren Abschluss, D das stärkere Interesse. C und E sind beim Interesse gleichauf: eine <Begriff id="bindung">Bindung</Begriff>. Bei einer Bindung lässt sich keine Richtung ablesen.</>,
      bild: `ein Gitter, Schulabschluss nach rechts (Hauptschule, Mittlere Reife, Abitur), Interesse an Politik nach oben (kaum, etwas, ziemlich, sehr). ${P0.map(p => `${p.name}: ${lage(p)}`).join('. ')}. Verbunden sind Paar 1 A und D, Paar 2 D und E, Paar 3 C und E. Nach dem Prüfen zeigt die Linienart die Art des Paars.` },
    { titel: 'Gamma',
      aufgabe: {
        auftrag: <>Sechs Personen bilden 15 Paare: {Z0.konkordant} konkordant, {Z0.diskordant} diskordant, {bindungen(Z0)} gleichauf. <Begriff id="gamma">Gamma</Begriff> nimmt nur die Paare mit einer Richtung: Es zählt, wie stark die konkordanten überwiegen, von −1 bis +1. Zieh die Marke auf Gamma.</>,
        pruefen: () => {
          if (g === 0) return { ok: false, unvollstaendig: true, hinweis: 'Zieh zuerst die Marke.' };
          if (Math.abs(g - GAMMA0) <= 0.06) return { ok: true };
          return { ok: false, hinweis: `Deine Marke liegt zu ${g > GAMMA0 ? 'hoch' : 'tief'}.` };
        },
        hilfe: 'Gamma ist ein Bruch. Oben: konkordante minus diskordante Paare. Unten: konkordante plus diskordante. Die Paare gleichauf zählen nicht.',
      },
      satz: `Gamma = (${Z0.konkordant} − ${Z0.diskordant}) ÷ (${Z0.konkordant} + ${Z0.diskordant}) ≈ ${de(GAMMA0, 2)}: Unter den Paaren mit Richtung überwiegen die konkordanten stark.`,
      zahlen: `Die ${bindungen(Z0)} Paare gleichauf, die Bindungen, lässt Gamma ganz weg. Deine Marke: ${de(g, 2)}.`,
      bild: 'alle 15 Paare als Linien: durchgezogen konkordant, gestrichelt diskordant, gepunktet gleichauf. Darunter ein Zahlenstrahl von −1 bis +1 mit einer Marke.' },
    { titel: 'Tau-b',
      aufgabe: {
        auftrag: <><Begriff id="tau-b">Tau-b</Begriff> hat denselben Zähler wie Gamma, nimmt aber auch die Paare gleichauf in den Nenner. Wähl unter dem Bild: Wie groß ist Tau-b im Vergleich zu Gamma?</>,
        pruefen: () => {
          if (!vergleich) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter dem Bild.' };
          if (vergleich === 'kleiner') return { ok: true };
          return { ok: false, hinweis: 'Was passiert mit einem Bruch, wenn der Zähler bleibt und der Nenner größer wird?' };
        },
        hilfe: 'Der Zähler bleibt gleich. Wird der Nenner größer oder kleiner, wenn Paare dazukommen?',
      },
      satz: `Tau-b = ${Z0.konkordant - Z0.diskordant} ÷ √((${Z0.konkordant} + ${Z0.diskordant} + ${Z0.bindungY}) × (${Z0.konkordant} + ${Z0.diskordant} + ${Z0.bindungX})) = ${Z0.konkordant - Z0.diskordant} ÷ ${de(TB, 0)} ≈ ${de(TAU0, 2)}.`,
      zahlen: `In der einen Klammer stehen zusätzlich die ${Z0.bindungY} Paare gleichauf beim Interesse, in der anderen die ${Z0.bindungX} gleichauf beim Abschluss. Gibt es viele Bindungen, liegen Gamma und Tau-b weit auseinander. Nenn darum immer, welches Maß du gerechnet hast.`,
      bild: `wie vorher; auf dem Zahlenstrahl ein Kreis für Gamma bei ${de(GAMMA0, 2)}. Darunter drei Antworten zur Wahl.` },
    { titel: 'Selbst verschieben',
      aufgabe: {
        auftrag: <>Verschieb Personen, bis Gamma negativ wird. Unter dem Bild stehen die Paare und beide Maße.<span className="af-hilfe"> Ziehen mit Maus oder Finger; mit der Tastatur Tab zu einer Person, dann Pfeiltasten.</span></>,
        pruefen: () => {
          if (verschoben.every((p, i) => p.x === P0[i].x && p.y === P0[i].y)) return { ok: false, unvollstaendig: true, hinweis: 'Verschieb zuerst Personen.' };
          if (mJ.gamma === null) return { ok: false, hinweis: 'Gamma ist gerade nicht bestimmbar: Kein Paar hat eine Richtung.' };
          if (mJ.gamma < 0) return { ok: true };
          return { ok: false, hinweis: `Gamma ist noch ${de(mJ.gamma, 2)}. Es müssen mehr Paare diskordant werden, also gegenläufig.` };
        },
        hilfe: 'Gegenläufig heißt: höherer Abschluss, aber weniger Interesse. Zieh Personen mit Abitur nach unten oder Personen mit Hauptschule nach oben.',
      },
      satz: 'Negativ heißt: Die diskordanten Paare überwiegen, je höher der Abschluss, desto weniger Interesse. Unten siehst du, wie Lehrbücher die Paare zählen.',
      zahlen: `So zählen Lehrbücher die Paare in der Kreuztabelle: Jede Zelle bildet mit allen Zellen rechts darunter konkordante Paare, mit allen links darunter diskordante. Wähl eine Zelle als Bezug. In Schritt ${schrittFragen} liest du Gamma und Tau-b der echten Befragten.`,
      bild: 'die sechs Personen lassen sich verschieben; die Zählung steht unter dem Bild. Nach dem Prüfen folgt die Kreuztabelle deiner Personen.' },
  ];
  const boegen: Bogen[] = stufe === 0
    ? BEISPIEL_PAARE.map(([a, b], i) => ({ paar: finde(a, b), stil: 'dick' as const, notiz: `Paar ${i + 1}`, neutral: !fertig(0), seite: i === 1 ? -1 as const : 1 as const }))
    : alle.map(p => ({ paar: p, stil: stufe === 1 && p.art.startsWith('bindung') && fertig(1) ? 'blass' as const : undefined }));
  const marken: LinealMarke[] = stufe === 3
    ? [...(mJ.gamma !== null ? [{ wert: mJ.gamma, text: `Gamma ${de(mJ.gamma, 2)}`, form: 'kreis' as const }] : []), ...(mJ.tau !== null ? [{ wert: mJ.tau, text: `Tau-b ${de(mJ.tau, 2)}`, form: 'raute' as const }] : [])]
    : [...((stufe === 1 && fertig(1)) || stufe === 2 ? [{ wert: GAMMA0, text: `Gamma ${de(GAMMA0, 2)}`, form: 'kreis' as const }] : []), ...(stufe === 2 && fertig(2) ? [{ wert: TAU0, text: `Tau-b ${de(TAU0, 2)}`, form: 'raute' as const }] : [])];
  const vonVorn = () => { setArten([null, null, null]); setG(0); setVergleich(null); setVerschoben(P0); setBezug([0, 0]); };
  const BW = Math.min(W, 680);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={JSON.stringify([stufe, arten, g, vergleich, verschoben])}>
    <div className="af-bild" ref={ref}>
      <GitterBild W={BW} personen={ps} boegen={boegen} ziehbar={stufe === 3 && !fertig(3)}
        setze={(n, x, y) => setVerschoben(alt => alt.map(p => (p.name === n ? { ...p, x, y } : p)))} />
    </div>
    {stufe > 0 || fertig(0) ? <PaarLegende /> : null}
    {stufe === 0 ? BEISPIEL_PAARE.map(([a, b], i) => <Wahl key={a + b} name={`k6-paar-${i}`} frage={`Paar ${i + 1}: ${a} und ${b}`} optionen={PAAR_WAHL}
      wahl={status[0] === 'gezeigt' ? soll[i] : arten[i]} setWahl={k => setArten(alt => alt.map((x, j) => (j === i ? k : x)))} fertig={fertig(0)} />) : null}
    {stufe === 2 ? <Wahl name="k6-tau-wahl" frage="Wie groß ist Tau-b im Vergleich zu Gamma?" optionen={VERGLEICH} wahl={status[2] === 'gezeigt' ? 'kleiner' : vergleich} setWahl={setVergleich} fertig={fertig(2)} /> : null}
    {stufe === 3 ? <>
      <p className="af-zahlen k6-live" aria-live="polite">{`${zJ.konkordant} konkordant, ${zJ.diskordant} diskordant, ${bindungen(zJ)} gleichauf: Gamma ${zahl(mJ.gamma)}, Tau-b ${zahl(mJ.tau)}.`}</p>
      {!fertig(3) ? <div className="af-knoepfe"><button type="button" className="knopf hell" onClick={() => setVerschoben(P0)}>Personen zurücksetzen</button></div> : null}
    </> : null}
    {stufe >= 1 ? <>
      <p className="af-unterbild">{stufe === 1 && !fertig(1) ? 'Deine Marke für Gamma' : 'Zahlenstrahl von −1 bis +1'}</p>
      <div className="af-bild"><Lineal W={BW} marken={marken} schaetzung={stufe === 1 ? { wert: g, bearbeitbar: !fertig(1), setze: setG, label: 'Deine Marke für Gamma, von −1 bis +1' } : undefined} /></div>
      <Legende eintraege={massLegende('Gamma', 'Tau-b', stufe >= 2, stufe === 1)} />
    </> : null}
    {stufe === 3 && fertig(3) ? <>
      <PaarTabelle caption="Deine Personen als Kreuztabelle" ecke={<>Abschluss ↓<br />Interesse →</>} zeilen={XS} spalten={YS}
        zellen={tab.map(r => r.map(c => c.length))} bezug={bezug} setBezug={setBezug}
        inhalt={(n, i, j) => <>{n ? <b>{n}</b> : <span className="k6-leer">0</span>}{n ? <small>{tab[i][j].map(p => p.name).join(' ')}</small> : null}</>}
        beschriftung={(n, i, j) => `${XS[i]}, ${YS[j]}: ${personen(n)}${n ? ` (${tab[i][j].map(p => p.name).join(', ')})` : ''}`} />
      <SchemaLegende />
      <p className="af-zahlen k6-live" aria-live="polite">{`Bezugszelle ${XS[bezug[0]]}, ${YS[bezug[1]]}: ${personen(zelle.length)}. Rechts darunter ${personen(u.rechts)}: ${zelle.length} × ${u.rechts} = ${paarZahl(zelle.length * u.rechts, 'konkordant')}. Links darunter ${personen(u.links)}: ${zelle.length} × ${u.links} = ${paarZahl(zelle.length * u.links, 'diskordant')}.`}</p>
      <p className="af-achse">In der Tabelle steht der Abschluss in den Zeilen und das Interesse in den Spalten: „rechts darunter“ in der Tabelle ist im Gitter „rechts oben“. Was das Schema vereinfacht: Es markiert nur Paare mit einer Richtung; Zellen in derselben Zeile oder Spalte (Bindungen) bleiben ohne Zeichen.</p>
    </> : null}
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>{stufe === 3 ? 'Die Personen, wie du sie verschoben hast' : 'Das Beispiel: sechs Personen'}</caption>
        <thead><tr><th scope="col">Person</th><th scope="col">Schulabschluss</th><th scope="col">Interesse an Politik</th></tr></thead>
        <tbody>{ps.map(p => <tr key={p.name}><th scope="row">{p.name}</th><td>{XS[p.x - 1]}</td><td>{YS[p.y - 1]}</td></tr>)}</tbody>
      </table>
      {stufe >= 1 ? <table className="daten">
        <caption>Alle 15 Paare</caption>
        <thead><tr><th scope="col">Paar</th><th scope="col">Art</th></tr></thead>
        <tbody>{alle.map(p => <tr key={p.a.name + p.b.name}><th scope="row">{p.a.name + p.b.name}</th><td>{ART[p.art]}</td></tr>)}</tbody>
      </table> : null}
    </details>
  </Stufen>;
}

/* =============================================================================================
   Übung 3: Welches Maß passt? (Skalenniveau-Tafel, dieselben Daten in fünf Maßen)
   ============================================================================================= */

const ZUORDNEN_TIPP: Record<string, string> = { u5: 'Denk an Ausreißer: Was macht ein Punkt weit draußen mit Pearson-r, was mit Rängen?' };
const FUENF: [string, string][] = FIVE.map(f => [f.label, de(f.value, 2)]);

function Masse({ schrittU1 }: { schrittU1: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [zu, setZu] = useState<(number | null)[]>(ASSIGN.map(() => null));
  const [wahl, setWahl] = useState<string | null>(null);
  const offen = useAufdecken(QUESTIONS.a3);
  const fertig = (i: number) => !!status[i];
  const stufen: Stufe[] = [
    { titel: 'Welches Maß passt?',
      aufgabe: {
        auftrag: 'Fünf Paare von Variablen. Wähl zu jedem Paar das Maß, das passt.',
        pruefen: () => {
          if (zu.some(z => z === null)) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst zu allen fünf Paaren ein Maß.' };
          const falsch = ASSIGN.map((a, i) => (zu[i] === a.answer ? null : i)).filter((i): i is number => i !== null);
          if (!falsch.length) return { ok: true };
          const erstes = ASSIGN[falsch[0]];
          return { ok: false, hinweis: `${falsch.length} von 5 ${falsch.length === 1 ? 'passt' : 'passen'} noch nicht. Zu Paar ${falsch[0] + 1}: ${ZUORDNEN_TIPP[erstes.id] ?? erstes.wrong}` };
        },
        hilfe: 'Frag bei jeder Variable: Hat sie eine Reihenfolge? Bedeuten die Abstände gleich viel? Das niedrigere Skalenniveau der beiden entscheidet.',
      },
      satz: <>Das niedrigere <Begriff id="skalenniveau">Skalenniveau</Begriff> der beiden Variablen entscheidet. Die Skalenniveautafel aus Sitzung 2 bekommt damit eine neue Zeile: welches Zusammenhangsmaß.</>,
      zahlen: ASSIGN.map((a, i) => `Paar ${i + 1}: ${MEASURE_OPTIONS[a.answer]}. ${a.right}`).join(' ').replace('Denk an Grundlage 4b.', ''),
      bild: 'fünf Paare von Variablen mit je einer Auswahl für das Maß. Nach dem Prüfen die Skalenniveautafel mit drei Spalten (nominal, ordinal, metrisch) und der Zeile „welches Zusammenhangsmaß“.' },
    { titel: 'Dieselben Daten, fünf Maße',
      aufgabe: {
        auftrag: 'Für Zufriedenheit (umgepolt) und Wirtschaftslage aus Übung 1 rechnet R fünf Maße. Welche der fünf Zahlen ist Cramér-V? Wähl unter dem Bild.',
        pruefen: () => {
          if (!wahl) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Zahl.' };
          if (wahl === 'Cramér-V') return { ok: true };
          return { ok: false, hinweis: 'Diese Zahl hat ein Minus. Kann Cramér-V negativ sein?' };
        },
        hilfe: 'Cramér-V reicht von 0 bis 1.',
      },
      satz: 'Cramér-V hat kein Vorzeichen; die übrigen vier zeigen die Richtung. Für dieselben Daten liefern die Maße verschiedene Zahlen, weil sie Verschiedenes messen.',
      zahlen: 'Vergleiche Zusammenhänge darum nur mit demselben Maß: Ein Gamma von −0,54 ist nicht „stärker“ als ein V von 0,28.',
      bild: 'fünf Zahlen zur Wahl; nach dem Prüfen ein Zahlenstrahl von −1 bis +1 mit allen fünf Maßen.' },
  ];
  const gesperrt = stufe === 1 && !offen
    ? <p className="af-gesperrt">Dieser Teil zeigt Gamma und Tau-b aus Übung 1. Er öffnet sich, sobald dort in <a href="#a3-m">Schritt 3</a> und in <a href="#a3-4">{`Schritt ${schrittU1}`}</a> alle Fragen richtig sind.</p>
    : undefined;
  const vonVorn = () => { setZu(ASSIGN.map(() => null)); setWahl(null); };
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} gesperrt={gesperrt} stand={JSON.stringify([stufe, zu, wahl])}>
    {stufe === 0 ? <ol className="k6-zuordnen">
      {ASSIGN.map((a, i) => {
        const wert = status[0] === 'gezeigt' ? a.answer : zu[i];
        return <li key={a.id}>
          <label><span>{`Paar ${i + 1}: ${a.pair}`}</span>
            <select value={wert === null ? '' : String(wert)} disabled={fertig(0)} onChange={e => setZu(alt => alt.map((x, j) => (j === i ? (e.target.value === '' ? null : Number(e.target.value)) : x)))}>
              <option value="">Maß wählen …</option>
              {MEASURE_OPTIONS.map((m, k) => <option key={m} value={k}>{m}</option>)}
            </select>
          </label>
        </li>;
      })}
    </ol> : null}
    {stufe === 0 && fertig(0) ? <table className="daten k6-tafel">
      <caption>Die Skalenniveautafel: welches Zusammenhangsmaß?</caption>
      <thead><tr><th scope="col">niedrigeres Skalenniveau</th><th scope="col">nominal</th><th scope="col">ordinal</th><th scope="col">metrisch</th></tr></thead>
      <tbody><tr><th scope="row">welches Zusammenhangsmaß</th><td>Phi (zwei mal zwei), Cramér-V</td><td>Gamma, Tau-b, Spearman-ρ</td><td>Pearson-r (bei Ausreißern Spearman-ρ)</td></tr></tbody>
    </table> : null}
    {stufe === 1 && offen ? <>
      <Wahl name="k6-fuenf-wahl" frage="Welche Zahl ist Cramér-V?" optionen={FUENF} wahl={status[1] === 'gezeigt' ? 'Cramér-V' : wahl} setWahl={setWahl} fertig={fertig(1)} />
      {fertig(1) ? <FiveMeasures /> : null}
    </> : null}
  </Stufen>;
}

/* =============================================================================================
   Übung 7: Cramér-V für die große Umfrage (Tabelle B; bis 29.11.2026 Teil 7 und 8 von Aufgabe 2, Schritt 1)
   ============================================================================================= */

function TabelleB() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [wahl, setWahl] = useState<string | null>(null);
  const fB = useFormel(PLAETZE_B, V_TEILE);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const tippB = tippV(true);
  const stufen: Stufe[] = [
    { titel: 'Cramér-V für Tabelle B',
      aufgabe: {
        auftrag: 'In Aufgabe 2 hast du Cramér-V für Tabelle A mit 100 Befragten eingesetzt. Jetzt bist du dran ohne Vorbild: Setz die Werte für Tabelle B mit 2.000 Befragten in die Formel ein. Tipp einen Platz in der Formel an und dann die passende Zahl in der Tabelle oder darunter.',
        pruefen: fB.pruefen,
        hilfe: fB.zuletztFalsch.length ? tippB[fB.zuletztFalsch[0]] : undefined,
        gezeigt: 'So sieht es richtig aus. Dein Versuch steht unter der Formel, die Rechnung darunter.',
      },
      satz: `Tabelle B schafft nur gut 2 von 100 Teilen ihres größtmöglichen Chi-Quadrats: V ≈ ${de(FA.b.v, 2)}. Tabelle A hatte V ≈ ${de(FA.a.v, 2)}.`,
      zahlen: 'Die Rechnung steht unter der Tabelle. Im nächsten Teil ordnest du beide Tabellen mit der Faustregel nach Cohen ein.',
      bild: 'die Formel V = Wurzel aus Chi-Quadrat geteilt durch n mal (k minus 1) mit drei leeren Plätzen. Darunter Tabelle B, jede Zahl ein Knopf, und weitere Zahlen: Chi-Quadrat von B, Chi-Quadrat von A, die Zahl der Zeilen und die der Spalten.' },
    { titel: 'Wie stark ist der Zusammenhang in Tabelle B?',
      aufgabe: {
        auftrag: <>Beide Tabellen liegen jetzt auf dem Lineal, grau gestuft nach der <Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff>. Wie stark ist der Zusammenhang in Tabelle B? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!wahl) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter dem Bild.' };
          if (wahl === S8.richtig) return { ok: true };
          return { ok: false, hinweis: S8.falsch };
        },
        hilfe: 'Vergleich V von Tabelle B mit den Grenzen 0,1, 0,3 und 0,5.',
        gezeigt: `So sieht es richtig aus: schwach (${de(FA.b.v, 2)} liegt zwischen 0,1 und 0,3).`,
      },
      satz: `Jetzt steht es in Zahlen: A hat V = ${de(FA.a.v, 2)} (mittel), B hat V = ${de(FA.b.v, 2)} (schwach). B hat das größere Chi-Quadrat, weil dort viel mehr Menschen befragt wurden; A hat den stärkeren Zusammenhang.`,
      zahlen: <>Ein kleiner <Begriff id="p-wert">p-Wert</Begriff> sagt nur, dass der Abstand mehr ist, als der Zufall der Auswahl oft schafft. Wie stark der Zusammenhang ist, sagt erst Cramér-V. Darum stehen in einem Bericht beide.</>,
      bild: `ein Lineal von 0 bis 1, grau gestuft nach der Faustregel nach Cohen: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark. Ein Kreis für Tabelle A bei ${de(FA.a.v, 2)}, eine Raute für Tabelle B bei ${de(FA.b.v, 2)}. Darunter vier Antworten zur Wahl.` },
  ];
  const vonVorn = () => { setWahl(null); fB.zuruecksetzen(); };
  const BW = Math.min(W, 680);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={JSON.stringify([stufe, fB.stand, wahl])}>
    <div className="af-bild" ref={ref}>
      {stufe === 0 ? <>
        <FormelEinsetzen formel={fB} links="V" worte={V_WORTE} fertig={fertig(0)} gezeigt={status[0] === 'gezeigt'} />
        <KonfTabelle t={AB.tabelleB} zeilen={AB.zeilen} caption="Tabelle B: 2.000 Befragte" formel={fB} fertig={fertig(0)} />
        <FormelQuellen formel={fB} fertig={fertig(0)} quellen={[
          { wert: FA.b.chi2, text: de(FA.b.chi2, 2), beschriftung: `Chi-Quadrat von B: ${de(FA.b.chi2, 2)}` },
          { wert: FA.a.chi2, text: de(FA.a.chi2, 2), beschriftung: `Chi-Quadrat von A: ${de(FA.a.chi2, 2)}` },
          { wert: 2, text: '2', beschriftung: 'Zeilen: 2' }, { wert: 3, text: '3', beschriftung: 'Spalten: 3' },
        ]} />
        {fertig(0) ? <><p className="af-unterbild">Die Rechnung, von innen nach außen</p><FormelRechenweg zeilen={rechenwegV(FA.b, true)} /></> : null}
      </> : null}

      {stufe === 1 ? <>
        <p className="af-unterbild">Beide Tabellen auf dem Lineal der Faustregel nach Cohen</p>
        <div className="af-bild"><Lineal W={BW} von={0} baender marken={[
          { wert: AB.v, text: `A ${de(FA.a.v, 2)}`, form: 'kreis' }, { wert: AB.vB, text: `B ${de(FA.b.v, 2)}`, form: 'raute' },
        ]} /></div>
        <Legende eintraege={massLegende('Tabelle A', 'Tabelle B', true, false)} />
        <p className="af-achse">Grau gestuft nach der Faustregel nach Cohen: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark. So gilt sie für Tabellen mit zwei Zeilen oder zwei Spalten.</p>
        <Wahl name="k6-einordnen" frage={S8.frage} optionen={S8.optionen} wahl={status[1] === 'gezeigt' ? S8.richtig : wahl} setWahl={setWahl} fertig={fertig(1)} />
      </> : null}
    </div>
  </Stufen>;
}

export const BAUSTEINE: Record<string, Baustein> = {
  CumTabelle: () => <CumTable />,
  Vorzeichen: () => <SignSchema />,
  AnfassenGewicht: () => <Gewicht />,
  AnfassenAbstand: () => <Abstand />,
  AnfassenWolke: () => <Wolke schrittR={2} />,
  AnfassenPaare: () => <Paare schrittFragen={6} />,
  AnfassenMasse: () => <Masse schrittU1={6} />,
  AnfassenTabelleB: () => <TabelleB />,
};
