// Kapitel 10: „Verfahren zum Anfassen“. Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.12;
// Regeln docs/entwicklung/arbeitsregeln/regeln.md). Jeder Teil ist eine echte Aufgabe (Baukasten `Aufgabe`): ziehen, einstellen oder
// wählen, dann „Prüfen“, Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten Fehlversuch; erst danach Erklärung und Lehrbuch-Bild.
//  - AnfassenKontrolle (Aufgabe 1, Schritt 1, Kern): Teil 1 die Steigung innerhalb der Gruppen einzeichnen (danach Nettoeffekt und
//    Kontrollvariable), Teil 2 die Gruppen verschieben, bis Brutto- und Nettoeffekt gleich sind (danach die Drittvariable, das
//    Pfaddiagramm aus dem Lehrbuch und „keine Ursache“).
//  - AnfassenDummy (Aufgabe 2, Schritt 1, Kern): Teil 1 einen Maßstab wählen und Pfeile zu den anderen Gruppen ziehen (danach Dummy,
//    Referenzgruppe, Konstante; bei zwei Gruppen der Unterschied der Mittelwerte aus Sitzung 7), Teil 2 die Klammer, die über die 0
//    reicht, und ihr Grund (danach das Lehrbuch-Bild: B mit Konfidenzintervall je Dummy), Teil 3 gesperrt, bis die Fragen von
//    Aufgabe 2 richtig sind (KERN_FRAGEN.a2): dasselbe Bild für Aufgabe 2, ohne die Zahl der Konstante (a2a steht in Übung 3).
//  - AnfassenMassstab (Übung 3, Schritt 2): den Maßstab wechseln (was ändert sich, was bleibt); bisher Teil 2 von Aufgabe 2.
//  - AnfassenGruppen (Übung 1, Schritt 2): Teil 1 den Abstand bei gleichem Einkommen schätzen (Nettounterschied), Teil 2 wie viel
//    vom Bruttounterschied bleibt (danach das Lehrbuch-Bild: zwei parallele Geraden, der Dummy schiebt die Konstante).
// Zahlen: das konstruierte Beispiel mit 16 Personen (ANFASSEN_BEISPIEL, ANFASSEN_VERSCHIEBEN, ANFASSEN_KURSPLAN) und das Rechenbeispiel
// mit vier Gruppen (ANFASSEN_DUMMY), beide keine echten Befragten; echte Zahlen nur im gesperrten Teil 4 (A2). Alles aus
// src/chapter/s10/content.ts, geprüft in content.test.ts und sitzung10-zahlen.R. Gerüst, Marke, Regler, Sperre und Breite aus dem
// Baukasten lernpfad/react/anfassen/. Nichts wird gespeichert.
import { useEffect, useState, type ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, Marke, Regler, Stufen, useAufdecken, useBreite, useStatus, type Stufe } from '@lernpfad/anfassen';
import {
  A2, ANFASSEN_BEISPIEL as B, ANFASSEN_DUMMY as DU, ANFASSEN_KURSPLAN as K, ANFASSEN_VERSCHIEBEN as VERSCHIEBEN, KERN_FRAGEN, QUESTIONS,
} from '@atlas/chapter/s10/content';
import { de } from '@atlas/chapter/s10/figures/common';
import { ols } from '@atlas/tasks/kit/ols';
import './anfassen.css';

/* =============================================================================================
   Gemeinsam: die 16 Personen (Aufgabe 1 und Übung 1)
   ============================================================================================= */

type Person = { x: number; y: number; z: 0 | 1 };
const PERSONEN: Person[] = [
  ...B.nicht.x.map((x, i) => ({ x, y: B.nicht.y[i], z: 0 as const })),
  ...B.erwerb.x.map((x, i) => ({ x, y: B.erwerb.y[i], z: 1 as const })),
];
const BEISPIEL_I = VERSCHIEBEN.length - 1; // Stellung des Reglers, die das Beispiel zeigt (1.500 Euro Unterschied)

/** Beide Gruppen rücken je zur Hälfte entlang ihrer Modelllinie, bis die mittleren Einkommen `abstand` auseinanderliegen. */
function verschoben(abstand: number): Person[] {
  const d = (B.mittelX[1] - B.mittelX[0] - abstand) / 2;
  return PERSONEN.map(p => ({ ...p, x: p.x + (p.z ? -d : d), y: p.y + B.modell.netto * (p.z ? -d : d) }));
}
const gerade = (ps: Person[]) => { const c = ols(ps.map(p => p.y), [ps.map(p => p.x)]).coef; return { a: c[0], b: c[1] }; };
const modell = (ps: Person[]) => { const c = ols(ps.map(p => p.y), [ps.map(p => p.x), ps.map(p => p.z)]).coef; return { a: c[0], b: c[1], c: c[2] }; };
const mittel = (v: number[]) => v.reduce((s, a) => s + a, 0) / v.length;
const gruppe = (ps: Person[], z: 0 | 1) => ps.filter(p => p.z === z);
const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const euro = (tausend: number) => `${Math.round(Math.abs(tausend) * 1000).toLocaleString('de-DE')} Euro`;
const NAMEN = ['nicht erwerbstätig', 'erwerbstätig'];
/** Ohne Sehen (Stufe 2b): senkrechter Abstand jeder Person zu ihrer Linie mit Steigung `s` durch den Mittelpunkt ihrer Gruppe
 *  (wie im Bild) und die Summe der quadrierten Abstände (Sitzung 9). Nennt keine Lösung, nur wie gut deine Linien passen. */
const MITTE = ([0, 1] as const).map(z => { const g = PERSONEN.filter(p => p.z === z); return { x: g.reduce((a, p) => a + p.x, 0) / g.length, y: g.reduce((a, p) => a + p.y, 0) / g.length }; });
const abstandZu = (s: number, p: Person) => p.y - (MITTE[p.z].y + s * (p.x - MITTE[p.z].x));
const quadratsummeZu = (s: number) => PERSONEN.reduce((a, p) => a + abstandZu(s, p) ** 2, 0);
const M = B.modell;
const bruttoT = de(B.brutto, 2), nettoT = de(M.netto, 2), dummyT = de(M.dummy, 2), lueckeT = de(B.luecke, 2), umwegT = de(B.umweg, 2);
const BEISPIEL16 = 'Lebenszufriedenheit: 0 = ganz und gar unzufrieden bis 10 = ganz und gar zufrieden. Ein Rechenbeispiel mit 16 Personen, keine echten Befragten.';
const HILFE_ZIEHEN = ' Ziehen mit Maus oder Finger auf dem Lineal; mit der Tastatur: Tab zur Marke, dann Pfeiltasten.';

/** Pfeilspitze an (x, y) in Richtung `w` (Bogenmaß). */
const spitze = (x: number, y: number, w: number, s = 9) =>
  `${x},${y} ${x - s * Math.cos(w - 0.42)},${y - s * Math.sin(w - 0.42)} ${x - s * Math.cos(w + 0.42)},${y - s * Math.sin(w + 0.42)}`;

/** Doppelpfeil senkrecht (Unterschied zwischen zwei Linien) mit Beschriftung daneben. */
function Senkrecht({ x, y1, y2, text, links, art }: { x: number; y1: number; y2: number; text: string; links?: boolean; art: string }) {
  const o = Math.min(y1, y2), u = Math.max(y1, y2);
  return <g className="af-erscheint">
    <line x1={x} x2={x} y1={o + 3} y2={u - 3} className={`k10-pfeil ${art}`} />
    <polygon points={spitze(x, o, -Math.PI / 2, 8)} className={`k10-spitze ${art}`} />
    <polygon points={spitze(x, u, Math.PI / 2, 8)} className={`k10-spitze ${art}`} />
    <text x={links ? x - 7 : x + 7} y={(o + u) / 2 + 4} textAnchor={links ? 'end' : 'start'} className="af-text fett">{text}</text>
  </g>;
}

/** Nach „Zeig es mir“: Zusatz an der richtigen Option; die eigene Wahl bleibt markiert. */
const Richtig = () => <span className="k10-richtig"> <span aria-hidden="true">←</span> richtig</span>;

/** Wahl unter einem Bild: native Radios, nach dem Lösen gesperrt; `richtig` markiert nach „Zeig es mir“ die Lösung. */
function Wahl({ name, frage, optionen, wahl, setWahl, fertig, richtig, aus }: {
  name: string; frage: string; optionen: [string, string][]; wahl: string | null; setWahl: (k: string) => void; fertig: boolean;
  richtig?: string | null; aus?: string | null;
}) {
  return <fieldset className="af-wahl k10-wahl" disabled={fertig}>
    <legend>{frage}</legend>
    {optionen.map(([k, text]) => <label key={k} className={aus === k ? 'k10-aus' : undefined}>
      <input type="radio" name={name} value={k} checked={wahl === k} disabled={aus === k} onChange={() => setWahl(k)} />{text}{richtig === k ? <Richtig /> : null}
    </label>)}
  </fieldset>;
}

/* ---------- Bild: Punktwolke mit Linien und darunter ein Lineal ---------- */

type Zeige = {
  /** Deine zwei Linien mit der eingestellten Steigung (durch den Mittelpunkt jeder Gruppe). */
  du?: number;
  gesamt?: boolean;
  /** Parallele Linien des Modells mit beiden Prädiktoren; `voll`: über die ganze Achse ab 0 (Lehrbuch). */
  parallel?: boolean; voll?: boolean;
  /** Mittelwert der Zufriedenheit je Gruppe als waagerechte Linie, mit Pfeil für den Bruttounterschied. */
  mittel?: boolean;
  /** Pfeil für den Nettounterschied zwischen den parallelen Linien; Lehrbuch: Konstante, Steigungsdreieck, Punkte blass. */
  nettoPfeil?: boolean; lehrbuch?: boolean;
};
type LinealMarke = { wert: number; text: string; art: 'brutto' | 'netto' };
type Lineal = {
  titel: string; min: number; max: number; ticks: number[]; marken: LinealMarke[];
  /** Beschriftung, wenn zwei Striche weniger als 4 px auseinanderliegen: dann nur ein Strich (Gegenlesung K10, Befund 6). */
  gleich?: string;
  du?: { wert: number; bearbeitbar: boolean; setze: (v: number) => void; label: string; wertText: (v: number) => string; vSchritt: number };
};

const XMAX = 5, YMIN = 2, YMAX = 10;
/** Gleichmäßige Striche einer Achse von `von` in `n` Schritten der Weite `w` (als Rechnung: Der Lecktest in content.test.ts liest den Quelltext, und Achsenstriche sind keine Antworten). */
const striche = (von: number, w: number, n: number) => Array.from({ length: n + 1 }, (_, i) => Math.round((von + i * w) * 100) / 100);

function StreuBild({ W, personen, zeige, lineal }: { W: number; personen: Person[]; zeige: Zeige; lineal?: Lineal }) {
  if (W < 120) return null;
  const pl = 34, pr = 14, top = 10;
  const schmal = W < 440;
  const ph = klemmen(Math.round(W * 0.45), 210, 270);
  const x = (v: number) => pl + v / XMAX * (W - pl - pr);
  const y = (v: number) => top + (YMAX - v) / (YMAX - YMIN) * ph;
  const yAchse = top + ph, yLineal = yAchse + 118, H = lineal ? yLineal + 44 : yAchse + 42;
  const r = schmal ? 5.5 : 6.5;
  const g = [gruppe(personen, 0), gruppe(personen, 1)];
  const bereich = (ps: Person[], rand = 0) => [Math.min(...ps.map(p => p.x)) - rand, Math.max(...ps.map(p => p.x)) + rand];
  const strecke = (a: number, b: number, [x1, x2]: number[], klasse: string, key?: string) =>
    <line key={key} x1={x(x1)} x2={x(x2)} y1={y(a + b * x1)} y2={y(a + b * x2)} className={`${klasse} af-erscheint`} />;
  const m = modell(personen), alle = gerade(personen);
  const my = [mittel(g[0].map(p => p.y)), mittel(g[1].map(p => p.y))];
  const interaktiv = !!lineal?.du?.bearbeitbar;
  const xPfeil = zeige.voll ? 0.15 : 2.5; // Nettopfeil: im Lehrbuch nah an der Konstante, sonst dort, wo beide Gruppen vorkommen
  const lx0 = pl + 4, lx1 = W - pr - 6;
  const lx = (v: number) => (lineal ? lx0 + (v - lineal.min) / (lineal.max - lineal.min) * (lx1 - lx0) : 0);
  const lWert = (px: number) => (lineal ? lineal.min + (px - lx0) / (lx1 - lx0) * (lineal.max - lineal.min) : 0);

  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${interaktiv ? ' zieht' : ''}`}
    {...(interaktiv ? { role: 'group', 'aria-label': 'Einstellen: eine Marke auf dem Lineal unter dem Bild' } : { 'aria-hidden': true, focusable: false })}>
    {[2, 4, 6, 8, 10].map(v => <g key={v}>
      <line x1={pl} x2={W - pr} y1={y(v)} y2={y(v)} className="af-gitter" />
      <text x={pl - 6} y={y(v) + (v === YMIN ? -1 : 4)} textAnchor="end" className="af-text">{String(v)}</text>
    </g>)}
    <line x1={pl} x2={W - pr} y1={yAchse} y2={yAchse} className="af-achsenlinie" />
    <line x1={pl} x2={pl} y1={top} y2={yAchse} className="af-achsenlinie" />
    {[0, 1, 2, 3, 4, 5].map(v => <text key={v} x={x(v)} y={yAchse + 16} textAnchor="middle" className="af-text">{String(v)}</text>)}
    <text x={(pl + W - pr) / 2} y={yAchse + 34} textAnchor="middle" className="af-text">Einkommen in 1.000 Euro</text>

    {zeige.mittel ? g.map((ps, k) => <line key={`m${k}`} x1={x(bereich(ps, 0.25)[0])} x2={x(bereich(ps, 0.25)[1])} y1={y(my[k])} y2={y(my[k])}
      className={`k10-mittel ${k ? 'b' : 'a'} af-erscheint`} />) : null}
    {zeige.gesamt ? strecke(alle.a, alle.b, bereich(personen, 0.15), 'k10-gesamt') : null}
    {zeige.parallel ? g.map((ps, k) => strecke(m.a + (k ? m.c : 0), m.b, zeige.voll ? [0, XMAX] : bereich(ps, 0.3), `k10-parallel ${k ? 'b' : 'a'}`, `p${k}`)) : null}
    {zeige.du !== undefined ? g.map((ps, k) => {
      const mx = mittel(ps.map(p => p.x)), mY = mittel(ps.map(p => p.y)), [x1, x2] = bereich(ps, 0.3);
      return <line key={`d${k}`} x1={x(x1)} x2={x(x2)} y1={y(mY + zeige.du! * (x1 - mx))} y2={y(mY + zeige.du! * (x2 - mx))} className="k10-du" />;
    }) : null}

    {/* Personen: Kreis nicht erwerbstätig, Quadrat erwerbstätig */}
    {/* Im Lehrbuch-Bild blass; bei schmalem Bild ganz weg, damit Konstante und B lesbar bleiben */}
    <g className={zeige.lehrbuch ? 'k10-blass' : undefined}>
      {zeige.lehrbuch && schmal ? null : personen.map((p, i) => p.z === 0
        ? <circle key={i} cx={x(p.x)} cy={y(p.y)} r={r} className="af-punkt a" />
        : <rect key={i} x={x(p.x) - r * 0.9} y={y(p.y) - r * 0.9} width={r * 1.8} height={r * 1.8} rx={1.5} className="af-punkt b" />)}
    </g>

    {zeige.mittel ? <Senkrecht x={x(4.85)} y1={y(my[0])} y2={y(my[1])} text={de(my[1] - my[0], 2)} links art="brutto" /> : null}
    {zeige.nettoPfeil ? <Senkrecht x={x(xPfeil)} y1={y(m.a + m.b * xPfeil)} y2={y(m.a + m.c + m.b * xPfeil)}
      text={zeige.voll ? `B = ${de(m.c, 2)}` : de(m.c, 2)} art="netto" /> : null}
    {zeige.lehrbuch ? <g className="af-erscheint">
      <circle cx={x(0)} cy={y(m.a)} r={4.5} className="k10-konstante a" />
      <circle cx={x(0)} cy={y(m.a + m.c)} r={4.5} className="k10-konstante b" />
      <text x={x(0) + 8} y={y(m.a) + 18} className="af-text fett">{`Konstante ${de(m.a, 2)}`}</text>
      <path d={`M${x(3.4)},${y(m.a + m.b * 3.4)} H${x(4.4)} V${y(m.a + m.b * 4.4)}`} className="k10-dreieck" />
      <text x={x(4.4) + 6} y={(y(m.a + m.b * 3.4) + y(m.a + m.b * 4.4)) / 2 + 4} className="af-text fett">{de(m.b, 2)}</text>
      <text x={x(3.9)} y={y(m.a + m.b * 3.4) + 16} textAnchor="middle" className="af-text">1</text>
    </g> : null}

    {lineal ? <g>
      <text x={8} y={yAchse + 56} className="af-text fett">{lineal.titel}</text>
      <line x1={lx0} x2={lx1} y1={yLineal} y2={yLineal} className="af-achsenlinie" />
      {lineal.ticks.map(t => <g key={t}>
        <line x1={lx(t)} x2={lx(t)} y1={yLineal - 4} y2={yLineal + 4} className="af-achsenlinie" />
        <text x={lx(t)} y={yLineal + 36} textAnchor="middle" className="af-text klein">{de(t, t % 1 ? 1 : 0)}</text>
      </g>)}
      {(lineal.marken.length === 2 && Math.abs(lx(lineal.marken[0].wert) - lx(lineal.marken[1].wert)) < 4
        ? [{ ...lineal.marken[0], text: lineal.gleich ?? lineal.marken[0].text }] : lineal.marken).map((mk, k, alle) => {
        const px = lx(mk.wert);
        // Liegt ein Strich nah am vorigen, steht seine Beschriftung eine Zeile höher.
        const hoch = alle.slice(0, k).some(o => Math.abs(lx(o.wert) - px) < 80);
        return <g key={mk.art} className="af-erscheint">
          <line x1={px} x2={px} y1={yLineal - (hoch ? 36 : 20)} y2={yLineal} className={`k10-strich ${mk.art}`} />
          <text x={klemmen(px, lx0 + 34, lx1 - 34)} y={yLineal - (hoch ? 41 : 25)} textAnchor="middle" className="af-text fett">{mk.text}</text>
        </g>;
      })}
      {lineal.du ? <Marke wert={lineal.du.wert} min={lineal.min} max={lineal.max} schritt={0.05} grossSchritt={0.25} vSchritt={lineal.du.vSchritt}
        x={lx} wertAusX={lWert} y={yLineal + 3} ziel={{ x: lx0 - 10, y: yLineal - 26, breite: lx1 - lx0 + 20, hoehe: 48 }}
        bearbeitbar={lineal.du.bearbeitbar} label={lineal.du.label} wertText={lineal.du.wertText} onWert={lineal.du.setze} /> : null}
    </g> : null}
  </svg>;
}

function StreuLegende({ zeige, du, marke }: { zeige: Zeige; du: boolean; marke: boolean }) {
  return <Legende eintraege={[
    [<><circle cx={6} cy={8} r={5} className="af-punkt a" /><rect x={12} y={3.5} width={9} height={9} className="af-punkt b" /></>, 'eine Person (Kreis: nicht erwerbstätig, Quadrat: erwerbstätig)'],
    du && [<line x1={1} x2={21} y1={13} y2={3} className="k10-du" />, 'deine Linien'],
    !!zeige.gesamt && [<line x1={1} x2={21} y1={13} y2={3} className="k10-gesamt" />, 'Linie für alle'],
    !!zeige.parallel && [<><line x1={1} x2={21} y1={15} y2={9} className="k10-parallel a" /><line x1={1} x2={21} y1={8} y2={2} className="k10-parallel b" /></>, 'Modell mit beiden: parallele Linien'],
    !!zeige.mittel && [<><line x1={1} x2={21} y1={12} y2={12} className="k10-mittel a" /><line x1={1} x2={21} y1={4} y2={4} className="k10-mittel b" /></>, 'Mittelwert der Gruppe'],
    marke && [<polygon points="11,1 3,15 19,15" className="af-du" />, 'deine Marke'],
  ]} />;
}

/** Werte der 16 Personen und, was der Teil schon zeigt, als Tabelle. */
function PersonenTabelle({ personen, verschoben: vs, zeilen, spalte }: { personen: Person[]; verschoben?: boolean; zeilen: [string, string][]; spalte?: { titel: string; wert: (p: Person) => string } }) {
  return <details className="af-werte">
    <summary>Werte als Tabelle</summary>
    <table className="daten">
      <caption>{`Das Beispiel: 16 Personen${vs ? ', verschoben' : ''}`}</caption>
      <thead><tr><th scope="col">Gruppe</th><th scope="col">Einkommen (Euro)</th><th scope="col">Zufriedenheit</th>{spalte ? <th scope="col">{spalte.titel}</th> : null}</tr></thead>
      <tbody>{personen.map((p, i) => <tr key={i}><th scope="row">{NAMEN[p.z]}</th><td>{Math.round(p.x * 1000).toLocaleString('de-DE')}</td><td>{Number.isInteger(p.y) ? String(p.y) : de(p.y, 3)}</td>{spalte ? <td>{spalte.wert(p)}</td> : null}</tr>)}</tbody>
    </table>
    {zeilen.length ? <table className="daten">
      <caption>Was der Teil zeigt</caption>
      <tbody>{zeilen.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody>
    </table> : null}
  </details>;
}

/* ---------- Klassische Darstellung (Aufgabe 1): Pfaddiagramm einer Drittvariable ---------- */

function PfadBild({ W }: { W: number }) {
  if (W < 120) return null;
  const schmal = W < 440, bw = klemmen(Math.round(W * 0.34), 126, 170), bh = 38;
  // Unten so schmal, dass der direkte Pfeil mindestens 70 px lang bleibt.
  const bu = Math.min(bw, Math.floor((W - 4 - 70) / 2));
  const oben = { x: W / 2, y: 6 }, links = { x: 2 + bu / 2, y: 124 }, rechts = { x: W - 2 - bu / 2, y: 124 };
  const yu = links.y + bh / 2, yUnten = links.y + bh + 4, yBogen = yUnten + 46, H = yBogen + 30;
  const Box = ({ p, text, art, b }: { p: { x: number; y: number }; text: string; art: string; b: number }) => <g>
    <rect x={p.x - b / 2} y={p.y} width={b} height={bh} rx={10} className={`k10-box ${art}`} />
    <text x={p.x} y={p.y + 24} textAnchor="middle" className={`af-text${b < 110 ? '' : ' fett'}`}>{text}</text>
  </g>;
  const Pfeil = ({ x1, y1, x2, y2, art }: { x1: number; y1: number; x2: number; y2: number; art: string }) => {
    const w = Math.atan2(y2 - y1, x2 - x1);
    return <g><line x1={x1} y1={y1} x2={x2 - 7 * Math.cos(w)} y2={y2 - 7 * Math.sin(w)} className={`k10-pfeil ${art}`} /><polygon points={spitze(x2, y2, w)} className={`k10-spitze ${art}`} /></g>;
  };
  const qx = W / 2, qy = yBogen + 6, wEnde = Math.atan2(yUnten - qy, rechts.x - qx);
  const pfeilL = [oben.x - bw * 0.25, links.x + bu * 0.15], pfeilR = [oben.x + bw * 0.25, rechts.x - bu * 0.15], yMitte = (oben.y + bh + links.y) / 2 + 4;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    <Pfeil x1={pfeilL[0]} y1={oben.y + bh} x2={pfeilL[1]} y2={links.y} art="umweg" />
    <Pfeil x1={pfeilR[0]} y1={oben.y + bh} x2={pfeilR[1]} y2={rechts.y} art="umweg" />
    <Pfeil x1={links.x + bu / 2} y1={yu} x2={rechts.x - bu / 2} y2={yu} art="netto" />
    {schmal
      ? <><text x={2} y={oben.y + bh + 14} className="af-text klein">verdienen mehr</text>
        <text x={W - 2} y={oben.y + bh + 14} textAnchor="end" className="af-text klein">zufriedener</text></>
      : <><text x={(pfeilL[0] + pfeilL[1]) / 2 - 12} y={yMitte} textAnchor="end" className="af-text">verdienen mehr</text>
        <text x={(pfeilR[0] + pfeilR[1]) / 2 + 12} y={yMitte} className="af-text">sind zufriedener</text></>}
    <text x={W / 2} y={yu - 9} textAnchor="middle" className="af-text fett">{`+${nettoT}`}</text>
    <text x={W / 2} y={yu + 19} textAnchor="middle" className="af-text">netto</text>
    <Box p={oben} text="Erwerbstätigkeit" art="dritt" b={bw} />
    <Box p={links} text="Einkommen" art="x" b={bu} />
    <Box p={rechts} text="Zufriedenheit" art="y" b={bu} />
    <path d={`M${links.x},${yUnten} Q${qx},${qy + 40} ${rechts.x},${yUnten}`} className="k10-bogen" />
    <polygon points={spitze(rechts.x, yUnten, wEnde - 0.35)} className="k10-spitze brutto" />
    <text x={W / 2} y={H - 6} textAnchor="middle" className="af-text fett">{schmal ? `brutto ${bruttoT} = ${nettoT} + ${umwegT}` : `brutto ${bruttoT} = ${nettoT} direkt + ${umwegT} Umweg`}</text>
  </svg>;
}

function PfadLegende() {
  return <Legende eintraege={[
    [<line x1={1} x2={21} y1={8} y2={8} className="k10-pfeil netto" />, 'direkter Pfeil (Nettoeffekt)'],
    [<line x1={1} x2={21} y1={8} y2={8} className="k10-pfeil umweg" />, 'Umweg über die Drittvariable'],
    [<path d="M1,4 Q11,18 21,4" className="k10-bogen" />, 'Bruttoeffekt: beides zusammen'],
  ]} />;
}

/** Die Baustein-Wurzel ist ein .chapter-Raster mit Seitenspalte; volle Breite über beide Spalten. */
const Voll = ({ children }: { children: ReactNode }) => <div style={{ gridColumn: '1 / -1' }}>{children}</div>;

/* =============================================================================================
   Aufgabe 1, Schritt 1: einen Zusammenhang kontrollieren
   ============================================================================================= */

const ANDERS: [string, string][] = [['gleich', 'Beide Gruppen verdienen im Mittel gleich viel.'], ['zufrieden', 'Beide Gruppen sind gleich zufrieden.'], ['gross', 'Beide Gruppen sind gleich groß.']];
const anzeigeV = (i: number) => { const a = VERSCHIEBEN[i].abstand; return a === 0 ? 'gleich viel' : `${a > 0 ? '+' : '−'}${euro(a)}`; };
const abstandText = (a: number) => (a === 0 ? 'gleich viel' : `${euro(a)} ${a > 0 ? 'mehr' : 'weniger'}`);
/** Ohne Sehen (Stufe 2b): wo der Strich für den Bruttoeffekt auf dem Lineal steht, so genau, wie man ihn zwischen den Strichen abliest. */
const bruttoStrich = (b: number) => {
  const lage = Math.abs(b - M.netto) < 0.02 ? 'genau auf dem Strich für den Nettoeffekt' : `${b > M.netto ? 'rechts' : 'links'} vom Strich für den Nettoeffekt`;
  return `der Strich für den Bruttoeffekt steht auf dem Lineal bei etwa ${de(Math.round(b * 10) / 10, 1)}, ${lage}`;
};

function KontrolleAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [s, setS] = useState(0);
  const [bewegtS, setBewegtS] = useState(false);
  const [vi, setVi] = useState(BEISPIEL_I);
  const [bewegtV, setBewegtV] = useState(false);
  const [eigenVi, setEigenVi] = useState<number | null>(null);
  const [anders, setAnders] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  // „Zeig es mir“ in Teil 2: Der Regler springt auf die richtige Stellung; die eigene steht im Text.
  useEffect(() => {
    if (status[1] === 'gezeigt' && eigenVi === null) { setEigenVi(vi); setVi(K.gleichIndex); }
  }, [status, eigenVi, vi]);

  const v = VERSCHIEBEN[stufe === 1 ? vi : BEISPIEL_I];
  const personen = stufe === 1 ? verschoben(v.abstand) : PERSONEN;
  const sT = de(s, 2);

  const stufen: Stufe[] = [
    { titel: 'Innerhalb der Gruppen',
      aufgabe: {
        auftrag: <>Jeder Punkt ist eine Person, Kreise nicht erwerbstätig, Quadrate erwerbstätig. Die graue Linie geht durch alle 16 zugleich; ihre Steigung, {bruttoT}, ist der <Begriff id="bruttoeffekt">Bruttoeffekt</Begriff>. Vergleich jetzt nur innerhalb jeder Gruppe: Zieh die Marke, bis deine zwei Linien mit derselben Steigung durch die Kreise und durch die Quadrate passen.{HILFE_ZIEHEN}</>,
        pruefen: () => {
          if (!bewegtS) return { ok: false, unvollstaendig: true, hinweis: 'Zieh zuerst die Marke auf dem Lineal.' };
          if (Math.abs(s - M.netto) <= K.steigungTol + 1e-9) return { ok: true };
          return { ok: false, hinweis: `Deine Linien steigen ${s > M.netto ? 'steiler' : 'flacher'} als die Punkte innerhalb jeder Gruppe.` };
        },
        hilfe: 'Schau nur auf die Kreise und dann nur auf die Quadrate: Um wie viel steigt die Zufriedenheit dort, wenn das Einkommen um 1.000 Euro steigt?',
        gezeigt: 'So steigen die parallelen Linien des Modells (rotbraun). Deine Linien bleiben gestrichelt im Bild.',
      },
      satz: <>Die Regression mit Einkommen und Erwerbstätigkeit legt genau solche parallelen Linien. Ihre Steigung ist der <Begriff id="nettoeffekt">Nettoeffekt</Begriff>: B bei gleicher Erwerbstätigkeit.</>,
      zahlen: <>Nettoeffekt {nettoT}, Bruttoeffekt {bruttoT}: Gut die Hälfte bleibt. Du hattest {sT} eingestellt. Die Erwerbstätigkeit ist hier die <Begriff id="kontrollvariable">Kontrollvariable</Begriff>, kurz gesagt: Kontrollieren heißt, nur Personen mit gleichem Wert in ihr zu vergleichen. Sie spielt weiter mit: Ihr eigenes B ist der Abstand der beiden parallelen Linien (wie Gruppen ins Modell kommen, baust du in Aufgabe 2).</>,
      bild: `acht Kreise (nicht erwerbstätig) mit 500 bis 3.000 Euro und Zufriedenheit 3 bis 6, acht Quadrate (erwerbstätig) mit 2.000 bis 4.500 Euro und Zufriedenheit 6 bis 8. Die graue Linie für alle steigt steil von links unten nach rechts oben. Durch jede Gruppe läuft eine gestrichelte Linie mit deiner Steigung; darunter ein Lineal mit einem Strich beim Bruttoeffekt und deiner Marke. Wie weit jede Person neben ihrer Linie liegt, steht in der Tabelle; die Marke sagt die Quadratsumme dieser Abstände, wie in Sitzung 9.${fertig(0) ? ` Nach dem Prüfen dazu zwei parallele Linien des Modells mit der Steigung ${nettoT}, flacher als die graue; auf dem Lineal ein Strich bei ${nettoT}.` : ''}` },
    { titel: 'Wann ändert sich B?',
      aufgabe: {
        auftrag: <>Kontrollieren ändert B nicht immer. Schieb mit dem Regler die Gruppen beim Einkommen zusammen oder auseinander. Bei welcher Stellung ist die graue Linie für alle genauso steil wie die parallelen Linien? Und was ist bei dieser Stellung anders als im Beispiel? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!bewegtV) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst den Regler ein.' };
          if (!anders) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter dem Bild.' };
          if (vi === K.gleichIndex && anders === 'gleich') return { ok: true };
          return { ok: false, hinweis: [
            vi !== K.gleichIndex ? `Die graue Linie ist ${VERSCHIEBEN[vi].brutto > M.netto ? 'noch steiler' : 'jetzt flacher'} als die parallelen Linien.` : '',
            anders === 'zufrieden' ? 'Schau auf die Höhe der Punkte: Die Quadrate liegen weiter oben. Was hat der Regler verschoben?' : '',
            anders === 'gross' ? 'Es sind immer acht und acht. Was hat der Regler verschoben?' : '',
          ].filter(Boolean).join(' ') };
        },
        hilfe: 'Achte darauf, wie die graue Linie die beiden Gruppen verbindet: Je weiter rechts die Quadrate beim Einkommen liegen, desto steiler wird sie.',
        gezeigt: `So ist es richtig: Beide Gruppen verdienen im Mittel gleich viel; „← richtig“ steht an der Antwort. Dein Regler stand auf „${anzeigeV(eigenVi ?? vi)}“, deine Wahl bleibt markiert.`,
      },
      satz: <>Verdienen beide Gruppen gleich viel, sind Brutto- und Nettoeffekt gleich. Eine <Begriff id="drittvariable">Drittvariable</Begriff> verändert B nur, wenn sie mit beiden zusammenhängt.</>,
      zahlen: <>Unten siehst du das Bild aus dem Lehrbuch, ein Pfaddiagramm. Im Beispiel verdienen Erwerbstätige mehr und sind zufriedener. Darum steckt im Bruttoeffekt {bruttoT} neben dem direkten Pfeil, {nettoT}, ein Umweg über die Erwerbstätigkeit, {umwegT}. <b>Die Pfeile sind eine Annahme:</b> Die Daten zeigen nur Zusammenhänge. Auch mit Kontrolle beweist eine Regression keine <Begriff id="kausalitaet">Ursache</Begriff>; es kann immer eine Drittvariable fehlen, die niemand gemessen hat. In Schritt 2 und 3 rechnest du dasselbe mit den echten Befragten.</>,
      bild: `die Punkte beider Gruppen rücken mit dem Regler entlang ihrer parallelen Linie, die parallelen Linien bleiben, die graue Linie für alle wird steiler oder flacher. Darunter das Lineal mit dem Strich für den Nettoeffekt, ${nettoT}, und einem Strich für den Bruttoeffekt, der mit dem Regler wandert. Unter dem Bild drei Antworten zur Wahl.${fertig(1) ? ` Nach dem Prüfen darunter das Pfaddiagramm: drei Kästen. Von der Erwerbstätigkeit oben führt ein Pfeil zum Einkommen (Erwerbstätige verdienen mehr) und einer zur Zufriedenheit (sie sind zufriedener). Vom Einkommen zur Zufriedenheit der direkte Pfeil, plus ${nettoT} netto. Darunter ein gebogener Pfeil: brutto ${bruttoT} = ${nettoT} direkt + ${umwegT} Umweg.` : ''}` },
  ];

  const zeige: Zeige = stufe === 0
    ? { gesamt: true, du: s, parallel: fertig(0) }
    : { gesamt: true, parallel: true };
  const marken: LinealMarke[] = stufe === 0
    ? [{ wert: B.brutto, text: `brutto ${bruttoT}`, art: 'brutto' }, ...(fertig(0) ? [{ wert: M.netto, text: `netto ${nettoT}`, art: 'netto' as const }] : [])]
    : [{ wert: M.netto, text: `netto ${nettoT}`, art: 'netto' }, { wert: v.brutto, text: fertig(1) ? `brutto ${de(v.brutto, 2)}` : 'brutto', art: 'brutto' }];
  const lineal: Lineal = { titel: 'Steigung B: Punkte pro 1.000 Euro', min: 0, max: 1.2, ticks: striche(0, 1 / 5, 6), marken,
    gleich: stufe === 1 && fertig(1) ? `brutto = netto ${nettoT}` : `netto ${nettoT}`,
    ...(stufe === 0 ? { du: { wert: s, bearbeitbar: !fertig(0), setze: (w: number) => { setS(w); setBewegtS(true); }, vSchritt: 0.1,
      label: 'Deine Steigung innerhalb der Gruppen',
      wertText: (w: number) => `Steigung ${de(w, 2)} Punkte pro 1.000 Euro; Quadratsumme der Abstände zu deinen Linien ${de(quadratsummeZu(w), 1)}` } } : {}) };
  const vonVorn = () => { setS(0); setBewegtS(false); setVi(BEISPIEL_I); setBewegtV(false); setEigenVi(null); setAnders(null); };
  const Wb = Math.min(W, 680);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn}
    stand={JSON.stringify([stufe, s, vi, anders])}>
    {stufe === 1 ? <>
      <Regler label="Wie viel mehr verdienen die Erwerbstätigen im Mittel?" anzahl={VERSCHIEBEN.length} index={vi}
        setIndex={i => { setVi(i); setBewegtV(true); }} anzeige={anzeigeV}
        wertText={i => `Erwerbstätige verdienen im Mittel ${abstandText(VERSCHIEBEN[i].abstand)}${i === BEISPIEL_I ? ', wie im Beispiel' : ''}; ${bruttoStrich(VERSCHIEBEN[i].brutto)}`} />
    </> : null}
    <div className="af-bild" ref={ref}><StreuBild W={Wb} personen={personen} zeige={zeige} lineal={lineal} /></div>
    <p className="af-achse">{BEISPIEL16}</p>
    <StreuLegende zeige={zeige} du={stufe === 0} marke={stufe === 0} />
    {stufe === 1 ? <Wahl name="k10-anders" frage="Was ist bei dieser Stellung anders als im Beispiel?" optionen={ANDERS} wahl={anders} setWahl={setAnders}
      fertig={fertig(1)} richtig={status[1] === 'gezeigt' ? 'gleich' : null} /> : null}
    {stufe === 1 && fertig(1) ? <>
      <p className="af-unterbild">So zeigen Lehrbücher eine Drittvariable, für das Beispiel aus Teil 1 (Erwerbstätige verdienen 1.500 Euro mehr)</p>
      <div className="af-bild"><PfadBild W={Wb} /></div>
      <PfadLegende />
      <p className="af-hilfe-zeile">{`Bei „gleich viel“: kein Pfeil von der Erwerbstätigkeit zum Einkommen, Umweg 0, brutto = netto ${nettoT}.`}</p>
    </> : null}
    <PersonenTabelle personen={personen} verschoben={stufe === 1 && vi !== BEISPIEL_I}
      spalte={stufe === 0 ? { titel: 'Abstand zu deiner Linie', wert: p => { const d = abstandZu(s, p); return Math.abs(d) < 0.005 ? '0' : `${d > 0 ? '+' : ''}${de(d, 2)}`; } } : undefined} zeilen={[
      ['Bruttoeffekt (Linie für alle)', stufe === 1 && !fertig(1) ? `etwa ${de(Math.round(v.brutto * 10) / 10, 1)}, wandert mit dem Regler` : de(stufe === 1 ? v.brutto : B.brutto, 2)],
      ...(stufe === 0 ? [['deine Steigung', sT] as [string, string], ['Quadratsumme der Abstände zu deinen Linien', de(quadratsummeZu(s), 1)] as [string, string]] : []),
      ...(fertig(0) ? [['Nettoeffekt (parallele Linien)', nettoT] as [string, string]] : []),
    ]} />
  </Stufen>;
}

/* =============================================================================================
   Übung 1, Schritt 2: Brutto- und Nettounterschied zweier Gruppen
   ============================================================================================= */

const ANTEIL: [string, string][] = [['zwei', 'etwa zwei Drittel'], ['drittel', 'etwa ein Drittel'], ['alles', 'fast alles']];

function GruppenAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [s, setS] = useState(0);
  const [bewegt, setBewegt] = useState(false);
  const [anteil, setAnteil] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const sT = de(s, 2);
  const my = B.mittelY.map(m => de(m, 3));

  const stufen: Stufe[] = [
    { titel: 'Bei gleichem Einkommen',
      aufgabe: {
        auftrag: <>Die waagerechten Linien sind die Mittelwerte der Zufriedenheit je Gruppe: Im Mittel liegen die Erwerbstätigen {lueckeT} Punkte höher. Steht nur der <Begriff id="dummy">Dummy</Begriff> „erwerbstätig“ im Modell, ist sein B genau dieser Unterschied, der Bruttoeffekt. Wie groß ist der Unterschied bei gleichem Einkommen? Zieh die Marke.{HILFE_ZIEHEN}</>,
        pruefen: () => {
          if (!bewegt) return { ok: false, unvollstaendig: true, hinweis: 'Zieh zuerst die Marke auf dem Lineal.' };
          if (Math.abs(s - M.dummy) <= K.abstandTol + 1e-9) return { ok: true };
          return { ok: false, hinweis: s > M.dummy
            ? 'Das ist fast noch der Unterschied der Mittelwerte. Vergleich Kreise und Quadrate, die beim Einkommen übereinanderliegen.'
            : 'So klein ist der Unterschied nicht: Auch bei gleichem Einkommen liegen die Quadrate deutlich über den Kreisen.' };
        },
        hilfe: 'Schau auf Kreise und Quadrate zwischen 2.000 und 3.000 Euro: Nur dort gibt es beide Gruppen.',
        gezeigt: `So liegen die parallelen Linien des Modells, überall ${dummyT} auseinander. Deine Marke bleibt auf dem Lineal.`,
      },
      satz: <>Mit dem Einkommen im Modell liegen zwei parallele Linien überall {dummyT} auseinander: B des Dummys bei gleichem Einkommen, der <Begriff id="nettoeffekt">Nettoeffekt</Begriff>.</>,
      zahlen: `Bruttounterschied ${lueckeT}, Nettounterschied ${dummyT}; du hattest ${sT} eingestellt. Ein Teil des Unterschieds hing am Einkommen: Erwerbstätige verdienen im Mittel mehr.`,
      bild: `acht Kreise (nicht erwerbstätig) und acht Quadrate (erwerbstätig), dazu je eine waagerechte Linie beim Mittelwert der Zufriedenheit, ${my[0]} und ${my[1]}, und ein Pfeil von ${lueckeT} Punkten. Darunter ein Lineal mit einem Strich bei ${lueckeT} und deiner Marke. Einkommen und Zufriedenheit aller 16 Personen stehen in der Tabelle.${fertig(0) ? ` Nach dem Prüfen zwei parallele Linien, die obere durch die Quadrate, und ein Pfeil bei 2.500 Euro für ihren Abstand, ${dummyT}; auf dem Lineal ein Strich bei ${dummyT}.` : ''}` },
    { titel: 'Wie viel bleibt?',
      aufgabe: {
        auftrag: <>Wie viel vom Bruttounterschied bleibt bei gleichem Einkommen? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!anteil) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort.' };
          if (anteil === 'zwei') return { ok: true };
          return { ok: false, hinweis: anteil === 'alles' ? 'Der Nettounterschied ist deutlich kleiner als der Bruttounterschied.' : 'Teil den Nettounterschied durch den Bruttounterschied.' };
        },
        hilfe: 'Leg den kurzen Pfeil (netto) neben den langen (brutto): Wie oft passt er hinein?',
        gezeigt: 'Richtig ist: etwa zwei Drittel; „← richtig“ steht daneben. Deine Wahl bleibt markiert.',
      },
      satz: <>{dummyT} von {lueckeT} sind zwei Drittel. So zeigen Lehrbücher einen Dummy im Modell: Er schiebt die Gerade der <Begriff id="referenzgruppe">Referenzgruppe</Begriff> um sein B nach oben.</>,
      zahlen: <>{`Konstante ${de(M.konstante, 2)}, Steigung ${nettoT}, B des Dummys ${dummyT}.`} Parallel heißt: Das Einkommen zählt in beiden Gruppen gleich viel; ob es verschieden zählt, prüft eine Interaktion (Übung 2). Denselben Anteil, netto durch brutto, rechnest du in Schritt 5 für den Ost-West-Unterschied.</>,
      bild: `die Mittelwerte als waagerechte Linien mit dem Pfeil von ${lueckeT}, die parallelen Linien mit dem Pfeil von ${dummyT}. Unter dem Bild drei Antworten zur Wahl.${fertig(1) ? ` Nach dem Prüfen das Lehrbuch-Bild: zwei parallele Geraden über die ganze Achse. Die untere (nicht erwerbstätig) beginnt bei 0 Euro auf der Höhe der Konstante ${de(M.konstante, 2)}, die obere ${dummyT} höher; ein Steigungsdreieck: 1.000 Euro mehr, ${nettoT} Punkte mehr.` : ''}` },
  ];

  const zeige: Zeige = stufe === 0
    ? { mittel: true, parallel: fertig(0), nettoPfeil: fertig(0) }
    : fertig(1) ? { parallel: true, nettoPfeil: true, voll: true, lehrbuch: true } : { mittel: true, parallel: true, nettoPfeil: true };
  const lineal: Lineal | undefined = stufe === 0 ? {
    titel: 'Unterschied der Gruppen in Punkten', min: 0, max: 3, ticks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
    marken: [{ wert: B.luecke, text: `brutto ${lueckeT}`, art: 'brutto' }, ...(fertig(0) ? [{ wert: M.dummy, text: `netto ${dummyT}`, art: 'netto' as const }] : [])],
    du: { wert: s, bearbeitbar: !fertig(0), setze: (w: number) => { setS(w); setBewegt(true); }, vSchritt: 0.25,
      label: 'Deine Schätzung: Unterschied bei gleichem Einkommen', wertText: (w: number) => `Unterschied ${de(w, 2)} Punkte` },
  } : undefined;
  const vonVorn = () => { setS(0); setBewegt(false); setAnteil(null); };
  const Wb = Math.min(W, 680);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn}
    stand={JSON.stringify([stufe, s, anteil])}>
    <div className="af-bild" ref={ref}><StreuBild W={Wb} personen={PERSONEN} zeige={zeige} lineal={lineal} /></div>
    <p className="af-achse">{BEISPIEL16}</p>
    <StreuLegende zeige={zeige} du={false} marke={stufe === 0} />
    {stufe === 1 ? <Wahl name="k10-anteil" frage="Wie viel vom Bruttounterschied bleibt?" optionen={ANTEIL} wahl={anteil} setWahl={setAnteil}
      fertig={fertig(1)} richtig={status[1] === 'gezeigt' ? 'zwei' : null} /> : null}
    <PersonenTabelle personen={PERSONEN} zeilen={[
      ['Bruttounterschied (Mittelwerte)', lueckeT],
      ...(stufe === 0 ? [['deine Schätzung', sT] as [string, string]] : []),
      ...(fertig(0) ? [['Nettounterschied (B des Dummys)', dummyT] as [string, string]] : []),
      ...(fertig(1) ? [['Konstante und Steigung', `${de(M.konstante, 2)} und ${nettoT}`] as [string, string]] : []),
    ]} />
  </Stufen>;
}

/* =============================================================================================
   Aufgabe 2, Schritt 1: vier Gruppen, eine als Maßstab (Dummy, Referenzgruppe, Konfidenzintervall je B)
   ============================================================================================= */

type ZPfeil = { bis: number; art: 'du' | 'loesung' | 'alt'; text?: string };
type BildZeile = { name: string; mittel: number; ref?: boolean; pfeile?: ZPfeil[]; ki?: [number, number]; kiNull?: boolean; marke?: ZMarke };
type ZMarke = { wert: number; setze: (v: number) => void; label: string; bearbeitbar: boolean };
type Achse = { von: number; bis: number; striche: number[]; titel: string; schritt: number };

/**
 * Vier Zeilen, je eine Gruppe: Name über der Zeile, Punkt beim Mittelwert. Die Referenzgruppe hat eine Raute und eine senkrechte
 * Linie (der Maßstab, B = 0); Pfeile laufen von dort zur Spitze (eigene gestrichelt mit Marke, Lösung durchgezogen, alte blass).
 * `ki`: das 95-%-Konfidenzintervall als Klammer unter dem Pfeil. `bAchse`: zweite Achse in B, mit der 0 beim Maßstab (Lehrbuch).
 */
function ZeilenBild({ W, zeilen, achse, refWert, altRef, bAchse, label }: {
  W: number; zeilen: BildZeile[]; achse: Achse; refWert?: number; altRef?: number; bAchse?: { titel: string; striche: number[] }; label: string;
}) {
  if (W < 160) return null;
  const pl = 14, pr = 18, top = 4, zh = 64;
  const x = (v: number) => pl + (v - achse.von) / (achse.bis - achse.von) * (W - pl - pr);
  const wertAusX = (px: number) => achse.von + (px - pl) / (W - pl - pr) * (achse.bis - achse.von);
  const yA = top + zeilen.length * zh + 4;
  const H = yA + (bAchse ? 78 : 42);
  const interaktiv = zeilen.some(z => z.marke?.bearbeitbar);
  const pfeil = (y: number, von: number, bis: number, art: string, key: string) => {
    const x1 = x(von), x2 = x(bis), rechts = x2 >= x1;
    if (Math.abs(x2 - x1) < 2) return null;
    return <g key={key} className={art === 'alt' ? undefined : 'af-erscheint'}>
      <line x1={x1} x2={x2 + (rechts ? -7 : 7)} y1={y} y2={y} className={`k10-zpfeil ${art}`} />
      <polygon points={spitze(x2, y, rechts ? 0 : Math.PI, 9)} className={`k10-zspitze ${art}`} />
    </g>;
  };
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${interaktiv ? ' zieht' : ''}`}
    {...(interaktiv ? { role: 'group', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}>
    {achse.striche.map(v => <line key={`g${v}`} x1={x(v)} x2={x(v)} y1={top} y2={yA} className="af-gitter" />)}
    {altRef !== undefined ? <line x1={x(altRef)} x2={x(altRef)} y1={top} y2={yA} className="k10-reflinie alt" /> : null}
    {refWert !== undefined ? <line x1={x(refWert)} x2={x(refWert)} y1={top} y2={yA} className="k10-reflinie" /> : null}
    {zeilen.map((z, i) => {
      const y0 = top + i * zh, ym = y0 + 37;
      return <g key={z.name}>
        <text x={pl} y={y0 + 13} className={`af-text${z.ref ? ' fett' : ''}`}>{z.name}</text>
        {z.ki ? <g className="af-erscheint">
          <line x1={x(z.ki[0])} x2={x(z.ki[1])} y1={ym + 11} y2={ym + 11} className={`k10-ki${z.kiNull ? ' null-drin' : ''}`} />
          <line x1={x(z.ki[0])} x2={x(z.ki[0])} y1={ym + 5} y2={ym + 17} className={`k10-ki${z.kiNull ? ' null-drin' : ''}`} />
          <line x1={x(z.ki[1])} x2={x(z.ki[1])} y1={ym + 5} y2={ym + 17} className={`k10-ki${z.kiNull ? ' null-drin' : ''}`} />
        </g> : null}
        {(z.pfeile ?? []).map((p, k) => refWert === undefined && p.art !== 'alt' ? null
          : pfeil(p.art === 'alt' ? ym + 11 : ym, p.art === 'alt' ? (altRef ?? 0) : refWert!, p.bis, p.art, `p${k}`))}
        {z.ref
          ? <polygon points={`${x(z.mittel)},${ym - 8} ${x(z.mittel) + 8},${ym} ${x(z.mittel)},${ym + 8} ${x(z.mittel) - 8},${ym}`} className="k10-ref" />
          : <circle cx={x(z.mittel)} cy={ym} r={6} className="af-punkt a k10-zpunkt" />}
        {(z.pfeile ?? []).filter(p => p.text && p.art !== 'alt').map((p, k) => {
          // Rechts neben die Spitze, wenn der Pfeil nach rechts zeigt oder links kein Platz ist (Breite grob 7,2 px je Zeichen)
          const tw = 7.2 * p.text!.length, links = p.bis < (refWert ?? 0) && x(p.bis) - 12 - tw >= pl;
          const tx = links ? x(p.bis) - 12 : Math.min(x(p.bis) + 12, W - pr - tw);
          return <text key={`t${k}`} x={tx} y={ym - 8} textAnchor={links ? 'end' : 'start'} className="af-text fett af-erscheint">{p.text}</text>;
        })}
        {z.marke ? <Marke wert={z.marke.wert} min={achse.von} max={achse.bis} schritt={0.05} grossSchritt={0.25} vSchritt={0.25}
          x={x} wertAusX={wertAusX} y={ym + 3} ziel={{ x: pl, y: y0 + 20, breite: W - pl - pr, hoehe: zh - 22 }}
          bearbeitbar={z.marke.bearbeitbar} label={z.marke.label} wertText={w => `${z.marke!.label}: Spitze bei ${de(w, 2)} Punkten`} onWert={z.marke.setze} /> : null}
      </g>;
    })}
    <line x1={pl} x2={W - pr} y1={yA} y2={yA} className="af-achsenlinie" />
    {achse.striche.filter(v => Math.abs(v / achse.schritt - Math.round(v / achse.schritt)) < 1e-9).map(v =>
      <text key={`a${v}`} x={x(v)} y={yA + 16} textAnchor="middle" className="af-text">{de(v, v % 1 ? 1 : 0)}</text>)}
    <text x={(pl + W - pr) / 2} y={yA + 34} textAnchor="middle" className="af-text">{achse.titel}</text>
    {bAchse && refWert !== undefined ? <g className="af-erscheint">
      {bAchse.striche.map(b => <g key={`b${b}`}>
        <line x1={x(refWert + b)} x2={x(refWert + b)} y1={yA + 40} y2={yA + 46} className="af-achsenlinie" />
        <text x={x(refWert + b)} y={yA + 58} textAnchor="middle" className="af-text fett">{b === 0 ? '0' : `${b > 0 ? '+' : ''}${de(b, b % 1 ? 1 : 0)}`}</text>
      </g>)}
      <text x={(pl + W - pr) / 2} y={yA + 74} textAnchor="middle" className="af-text fett">{bAchse.titel}</text>
    </g> : null}
  </svg>;
}

function ZeilenLegende({ eigene, loesung, alt, ki, kiNull, marke }: { eigene?: boolean; loesung?: boolean; alt?: boolean; ki?: boolean; kiNull?: boolean; marke?: boolean }) {
  return <Legende eintraege={[
    [<circle cx={11} cy={8} r={5.5} className="af-punkt a" />, 'Mittelwert einer Gruppe'],
    [<><line x1={11} x2={11} y1={0} y2={16} className="k10-reflinie" /><polygon points="11,3 16,8 11,13 6,8" className="k10-ref" /></>, 'Maßstab (Referenzgruppe)'],
    !!eigene && [<line x1={1} x2={21} y1={8} y2={8} className="k10-zpfeil du" />, 'dein Pfeil'],
    !!loesung && [<line x1={1} x2={21} y1={8} y2={8} className="k10-zpfeil loesung" />, 'Pfeil zum Mittelwert: B'],
    !!alt && [<line x1={1} x2={21} y1={8} y2={8} className="k10-zpfeil alt" />, 'Pfeile mit dem alten Maßstab'],
    !!ki && [<><line x1={2} x2={20} y1={8} y2={8} className="k10-ki" /><line x1={2} x2={2} y1={3} y2={13} className="k10-ki" /><line x1={20} x2={20} y1={3} y2={13} className="k10-ki" /></>, '95-%-Konfidenzintervall (Klammer)'],
    !!kiNull && [<line x1={2} x2={20} y1={8} y2={8} className="k10-ki null-drin" />, 'Klammer, die über die 0 reicht'],
    !!marke && [<polygon points="11,1 3,15 19,15" className="af-du" />, 'Marke zum Ziehen'],
  ]} />;
}

const WOHN = DU.gruppen.map((g, i) => `${g} (${DU.n[i]})`);
const mitVz = (b: number, d = 1) => (b > 0 ? `+${de(b, d)}` : de(b, d));
const ACHSE_W: Achse = { von: 5, bis: 8.5, striche: [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5], titel: 'Lebenszufriedenheit, Mittelwert je Gruppe', schritt: 1 };
const AENDERT: [string, string][] = [['pfeile', 'die Pfeile, also die B, und die Konstante'], ['mittel', 'die Mittelwerte der Gruppen'], ['nichts', 'gar nichts']];
const VORHER: [string, string][] = [['gleich', 'dasselbe wie vorher: ihren Mittelwert'], ['anders', 'andere Werte, weil die B anders sind'], ['ref', 'nur für den neuen Maßstab dasselbe']];
const GRUND: [string, string][] = [
  ['wenige', '„in einer WG“: Dort sind wenige Personen, der Standardfehler ist groß, die Klammer breit.'],
  ['klein', '„in einer WG“: Ihr Abstand zum Maßstab ist kleiner als bei den anderen Gruppen.'],
  ['eltern', '„bei den Eltern“: Sie liegt unter dem Maßstab.'],
];
/** B der anderen Gruppen, vom Maßstab `r` aus (die Beschriftungen der Pfeile). */
const bVon = (r: number) => DU.gruppen.map((g, i) => (i === r ? '' : `${g} B ${mitVz(DU.mittel[i] - DU.mittel[r])}`)).filter(Boolean).join(', ');
const ANDERE = [1, 2, 3]; // Gruppen neben dem Maßstab „allein“ in Teil 3 (Reihenfolge von DU.b, DU.se, DU.ki)
// Teil 4 (gesperrt): Aufgabe 2 mit den West-Bleibenden als Referenz (A2.west), gezählte Befragte (A2.counted).
const DG03 = ['Ost-Bleibende', 'Ost→West', 'West→Ost', 'West-Bleibende'];
const ACHSE_D: Achse = { von: 3.3, bis: 4.7, striche: striche(3.4, 1 / 5, 6), titel: 'Demokratiezufriedenheit (1 bis 6)', schritt: 1 / 5 };
const FRAGEN_A2 = QUESTIONS.a2.filter(q => (KERN_FRAGEN.a2 as readonly string[]).includes(q.id));

function DummyAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [ref1, setRef1] = useState<number | null>(null);
  const [spitzen, setSpitzen] = useState<number[]>([0, 0, 0, 0]);
  const [bewegt, setBewegt] = useState<boolean[]>([false, false, false, false]);
  const [grund, setGrund] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const offen = useAufdecken(FRAGEN_A2);
  const fertig = (i: number) => !!status[i];
  const name = (i: number) => `„${DU.gruppen[i]}“`;
  const waehleRef1 = (k: string) => { const r = Number(k); setRef1(r); setSpitzen(DU.mittel.map(() => DU.mittel[r])); setBewegt([false, false, false, false]); };
  const andereVon = (r: number) => DU.mittel.map((_, i) => i).filter(i => i !== r);
  const bListe = (r: number) => andereVon(r).map(i => `${name(i)} ${mitVz(DU.mittel[i] - DU.mittel[r])}`).join(', ');

  const pruefePfeile = () => {
    if (ref1 === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Gruppe als Maßstab.' };
    const andere = andereVon(ref1);
    if (andere.some(i => !bewegt[i])) return { ok: false, unvollstaendig: true, hinweis: 'Zieh zuerst alle drei Pfeilspitzen.' };
    const falsch = andere.filter(i => Math.abs(spitzen[i] - DU.mittel[i]) > DU.pfeilTol + 1e-9);
    if (!falsch.length) return { ok: true };
    const r = DU.mittel[ref1];
    return { ok: false, hinweis: falsch.map(i => {
      const soll = DU.mittel[i] - r, ist = spitzen[i] - r;
      if (Math.sign(ist) !== Math.sign(soll)) return `Der Pfeil zu ${name(i)} zeigt in die falsche Richtung.`;
      return `Der Pfeil zu ${name(i)} ist zu ${Math.abs(ist) < Math.abs(soll) ? 'kurz' : 'lang'}.`;
    }).join(' ') };
  };

  const stufen: Stufe[] = [
    { titel: 'Eine Gruppe als Maßstab',
      aufgabe: {
        auftrag: <>Vier Gruppen, je ein Mittelwert der Lebenszufriedenheit. Wähl über dem Bild eine Gruppe als Maßstab. Zieh dann für jede andere Gruppe die Pfeilspitze vom Maßstab bis zu ihrem Mittelwert.{' Ziehen mit Maus oder Finger in der Zeile der Gruppe; mit der Tastatur: Tab zur Marke, dann Pfeiltasten.'}</>,
        pruefen: pruefePfeile,
        hilfe: 'Jeder Pfeil beginnt an der senkrechten Linie des Maßstabs und endet beim Punkt seiner Gruppe. Liegt die Gruppe links vom Maßstab, zeigt er nach links.',
        gezeigt: 'So liegen die Pfeile richtig (durchgezogen). Deine Pfeile bleiben gestrichelt im Bild.',
      },
      satz: <>Jeder Pfeil ist das B einer <Begriff id="dummy">Dummyvariablen</Begriff>: 1 für diese Gruppe, 0 für alle anderen. Vom Maßstab aus gemessen, mit Vorzeichen.</>,
      zahlen: ref1 === null ? '' : <>Der Maßstab heißt <Begriff id="referenzgruppe">Referenzgruppe</Begriff>, kurz gesagt: die Gruppe, mit der das Modell alle anderen vergleicht. Welche Gruppe das ist, legst du fest; sie ist dadurch nicht besser oder normaler. Ihr Mittelwert ist die Konstante, hier {de(DU.mittel[ref1], 1)} für {name(ref1)}; die drei B sind {bListe(ref1)}. Vier Gruppen brauchen also drei Dummies, die Referenzgruppe bekommt keinen. Bei zwei Gruppen gibt es nur einen Dummy und einen Pfeil: den Unterschied der beiden Mittelwerte, wie beim Vergleich zweier Gruppen in Sitzung 7. Was sich mit einem anderen Maßstab ändert, probierst du in Übung 3 aus.</>,
      bild: `vier Zeilen, je eine Gruppe mit der Zahl ihrer Personen und einem Punkt bei ihrem Mittelwert: ${DU.gruppen.map((g, i) => `${g} ${de(DU.mittel[i], 1)}`).join(', ')}. Über dem Bild die Wahl des Maßstabs; danach eine senkrechte Linie bei seinem Mittelwert und in jeder anderen Zeile ein Pfeil vom Maßstab aus, dessen Spitze du mit einer Marke ziehst.${fertig(0) ? ' Nach dem Prüfen die richtigen Pfeile durchgezogen, mit ihrem B beschriftet.' : ''}` },
    { titel: 'Wie sicher ist jeder Pfeil?',
      aufgabe: {
        auftrag: <>Jetzt ist „allein“ der Maßstab. Jeder Pfeil bekommt die Klammer aus Sitzung 7: das 95-%-Konfidenzintervall, B ± etwa zwei Standardfehler. Bei einer Gruppe reicht die Klammer über den Maßstab, also über B = 0. Bei welcher, und woran liegt das? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!grund) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort.' };
          if (grund === 'wenige') return { ok: true };
          return { ok: false, hinweis: grund === 'klein'
            ? 'Vergleich mit „bei den Eltern“: gleich großer Abstand zum Maßstab, aber ihre Klammer bleibt auf einer Seite.'
            : 'Schau, welche Klammer die senkrechte Linie des Maßstabs schneidet.' };
        },
        hilfe: 'Die Breite einer Klammer hängt am Standardfehler. Wovon hing der Standardfehler in Sitzung 7 ab?',
        gezeigt: 'Richtig ist: die Klammer von „in einer WG“, weil dort nur 25 Personen sind; „← richtig“ steht daneben. Deine Wahl bleibt markiert.',
      },
      satz: <>Reicht die Klammer über die 0, ist „kein Unterschied zum Maßstab“ mit den Daten vereinbar. Bei wenigen Personen ist der Standardfehler groß und die Klammer breit.</>,
      zahlen: <>Unten steht jetzt eine zweite Achse in B, die 0 beim Maßstab: So zeigen Lehrbücher die B einer Regression, je Dummy ein Punkt mit Konfidenzintervall. „In einer WG“ und „bei den Eltern“ liegen gleich weit vom Maßstab, aber nur bei den Eltern schließt die Klammer die 0 aus. Eine breite Klammer heißt nicht „kein Unterschied“, sondern: Man weiß es zu ungenau.</>,
      bild: `„allein“ ist der Maßstab, senkrechte Linie bei ${de(DU.mittel[0], 1)}. Pfeile zu den drei anderen Gruppen und unter jedem Pfeil eine Klammer: ${ANDERE.map((g, k) => `${DU.gruppen[g]} (${DU.n[g]} Personen) von ${de(DU.mittel[0] + DU.ki[k][0], 2)} bis ${de(DU.mittel[0] + DU.ki[k][1], 2)}`).join(', ')}. Unter dem Bild drei Antworten zur Wahl.${fertig(1) ? ` Nach dem Prüfen eine zweite Achse in B, die 0 beim Maßstab; die Klammern in B: ${ANDERE.map((g, k) => `${DU.gruppen[g]} ${de(DU.ki[k][0], 2)} bis ${de(DU.ki[k][1], 2)}`).join(', ')}.` : ''}` },
    { titel: 'In Aufgabe 2',
      satz: <>Dasselbe Bild für Aufgabe 2, mit den West-Bleibenden als Referenzgruppe.</>,
      zahlen: `Die Ost-Bleibenden liegen deutlich darunter, mit schmaler Klammer (${A2.counted[0].toLocaleString('de-DE')} Befragte). Die beiden Umzugsgruppen (${A2.counted[1]} und ${A2.counted[2]} Befragte) liegen nah beim Maßstab; ihre Klammern sind breit und reichen über die 0.`,
      bild: `die West-Bleibenden als Maßstab, senkrechte Linie. ${[0, 1, 2].map(k => `${DG03[k]}: B ${de(A2.west.b[k], 3)}, Klammer ${de(A2.west.lower[k], 3)} bis ${de(A2.west.upper[k], 3)}`).join('; ')}.` },
  ];

  // Was das Bild je Teil zeigt.
  let zeilen: BildZeile[] = [], refWert: number | undefined, achse = ACHSE_W, bAchse: { titel: string; striche: number[] } | undefined;
  if (stufe === 0) {
    refWert = ref1 === null ? undefined : DU.mittel[ref1];
    zeilen = DU.gruppen.map((_, i) => {
      const istRef = i === ref1;
      const pfeile: ZPfeil[] = ref1 === null || istRef ? [] : [
        { bis: spitzen[i], art: 'du' },
        ...(fertig(0) ? [{ bis: DU.mittel[i], art: 'loesung' as const, text: `B ${mitVz(DU.mittel[i] - DU.mittel[ref1])}` }] : []),
      ];
      return { name: WOHN[i] + (istRef ? ': Maßstab' : ''), mittel: DU.mittel[i], ref: istRef, pfeile,
        ...(ref1 !== null && !istRef && !fertig(0) ? { marke: { wert: spitzen[i], bearbeitbar: true, label: `Pfeilspitze für ${DU.gruppen[i]}`,
          setze: (v: number) => { setSpitzen(a => a.map((w, j) => (j === i ? v : w))); setBewegt(a => a.map((w, j) => (j === i ? true : w))); } } } : {}) };
    });
  } else if (stufe === 1) {
    refWert = DU.mittel[DU.referenz];
    zeilen = DU.gruppen.map((_, i) => {
      const k = ANDERE.indexOf(i);
      return { name: WOHN[i] + (i === DU.referenz ? ': Maßstab' : ''), mittel: DU.mittel[i], ref: i === DU.referenz,
        pfeile: k < 0 ? [] : [{ bis: DU.mittel[i], art: 'loesung' as const, text: `B ${mitVz(DU.b[k])}` }],
        ...(k < 0 ? {} : { ki: [refWert! + DU.ki[k][0], refWert! + DU.ki[k][1]] as [number, number], kiNull: fertig(1) && DU.ki[k][0] < 0 && DU.ki[k][1] > 0 }) };
    });
    if (fertig(1)) bAchse = { titel: 'B: Abstand zu „allein“', striche: [-1.5, -1, -0.5, 0, 0.5, 1, 1.5] };
  } else if (offen) {
    achse = ACHSE_D;
    refWert = A2.west.intercept;
    zeilen = DG03.map((g, i) => {
      const istRef = i === 3;
      return { name: `${g} (${A2.counted[i].toLocaleString('de-DE')})${istRef ? ': Maßstab' : ''}`, mittel: istRef ? A2.west.intercept : A2.west.intercept + A2.west.b[i], ref: istRef,
        pfeile: istRef ? [] : [{ bis: A2.west.intercept + A2.west.b[i], art: 'loesung' as const, text: `B ${de(A2.west.b[i], 3)}` }],
        ...(istRef ? {} : { ki: [A2.west.intercept + A2.west.lower[i], A2.west.intercept + A2.west.upper[i]] as [number, number], kiNull: A2.west.lower[i] < 0 && A2.west.upper[i] > 0 }) };
    });
    bAchse = { titel: 'B: Abstand zu den West-Bleibenden', striche: striche(-0.8, 1 / 5, 6) };
  }

  const gesperrt = stufe === 2 && !offen
    ? <p className="af-gesperrt">Dieser Teil legt die echten Zahlen aus Aufgabe 2 in dasselbe Bild. Er öffnet sich, sobald in <a href="#a2-5">Schritt 3</a> alle Fragen richtig sind.</p>
    : undefined;
  const vonVorn = () => { setRef1(null); setSpitzen([0, 0, 0, 0]); setBewegt([false, false, false, false]); setGrund(null); };
  const Wb = Math.min(W, 680);
  const refOptionen: [string, string][] = DU.gruppen.map((g, i) => [String(i), g]);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} gesperrt={gesperrt}
    stand={JSON.stringify([stufe, ref1, spitzen, grund])}>
    {stufe === 0 ? <Wahl name="k10-ref1" frage="Welche Gruppe ist dein Maßstab?" optionen={refOptionen} wahl={ref1 === null ? null : String(ref1)}
      setWahl={waehleRef1} fertig={fertig(0)} /> : null}
    <div className="af-bild" ref={ref} hidden={stufe === 2 && !offen}>
      {zeilen.length ? <ZeilenBild W={Wb} zeilen={zeilen} achse={achse} refWert={refWert} bAchse={bAchse}
        label="Pfeile einzeichnen: je Gruppe eine Marke für die Pfeilspitze" /> : null}
    </div>
    {stufe < 2 ? <p className="af-achse">Ein Rechenbeispiel mit vier Gruppen, keine echten Befragten: Lebenszufriedenheit nach Wohnform; in Klammern die Zahl der Personen.</p>
      : offen ? <p className="af-achse">ALLBUS 2023, gewichtet; in Klammern die Zahl der Befragten (gezählt). Die Klammer im Bild ist das 95-%-Konfidenzintervall von B, so wie R es ausgibt.</p> : null}
    {stufe < 2 || offen ? <ZeilenLegende eigene={stufe === 0 && ref1 !== null} loesung={stufe > 0 || fertig(0)} ki={stufe >= 1} kiNull={stufe === 2 || (stufe === 1 && fertig(1))} marke={stufe === 0 && ref1 !== null && !fertig(0)} /> : null}
    {stufe === 1 ? <Wahl name="k10-grund" frage="Welche Klammer reicht über die 0, und woran liegt das?" optionen={GRUND} wahl={grund} setWahl={setGrund}
      fertig={fertig(1)} richtig={status[1] === 'gezeigt' ? 'wenige' : null} /> : null}
    {stufe < 2 ? <WerteGruppen r={stufe === 0 ? ref1 : DU.referenz} eigene={stufe === 0 && ref1 !== null ? spitzen : null} mitB={stufe === 1 || fertig(0)} mitKi={stufe === 1} /> : null}
  </Stufen>;
}

/** Werte des Rechenbeispiels als Tabelle: nur, was der Teil schon zeigt. */
function WerteGruppen({ r, eigene, mitB, mitKi, alt }: { r: number | null; eigene: number[] | null; mitB: boolean; mitKi: boolean; alt?: number }) {
  return <details className="af-werte">
    <summary>Werte als Tabelle</summary>
    <table className="daten">
      <caption>Das Rechenbeispiel: vier Gruppen</caption>
      <thead><tr><th scope="col">Gruppe</th><th scope="col">Personen</th><th scope="col">Mittelwert</th>
        {alt !== undefined ? <th scope="col">B mit „allein“ als Maßstab</th> : null}
        {eigene && r !== null ? <th scope="col">dein Pfeil</th> : null}
        {mitB ? <th scope="col">B</th> : null}
        {mitKi ? <th scope="col">95-%-Konfidenzintervall</th> : null}</tr></thead>
      <tbody>{DU.gruppen.map((g, i) => {
        const k = ANDERE.indexOf(i);
        return <tr key={g}><th scope="row">{g}</th><td>{DU.n[i]}</td><td>{de(DU.mittel[i], 1)}</td>
          {alt !== undefined ? <td>{i === alt ? 'Referenz' : mitVz(DU.mittel[i] - DU.mittel[alt])}</td> : null}
          {eigene && r !== null ? <td>{i === r ? 'Maßstab' : mitVz(eigene[i] - DU.mittel[r], 2)}</td> : null}
          {mitB ? <td>{r === null ? '' : i === r ? 'Referenz' : mitVz(DU.mittel[i] - DU.mittel[r])}</td> : null}
          {mitKi ? <td>{k < 0 ? '' : `${de(DU.ki[k][0], 2)} bis ${de(DU.ki[k][1], 2)}`}</td> : null}</tr>;
      })}</tbody>
    </table>
  </details>;
}

/* =============================================================================================
   Übung 3, Schritt 2: ein anderer Maßstab (bisher Aufgabe 2, Teil 2). Ausgangspunkt ist „allein“, der Maßstab aus Aufgabe 2, Teil 2.
   ============================================================================================= */

function MassstabAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [ref2, setRef2] = useState<number | null>(null);
  const [aend, setAend] = useState<string | null>(null);
  const [vorh, setVorh] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const r1 = DU.referenz;
  const stufen: Stufe[] = [
    { titel: 'Ein anderer Maßstab',
      aufgabe: {
        auftrag: <>Im Rechenbeispiel aus Aufgabe 2 war am Ende „allein“ der Maßstab. Wähl über dem Bild einen anderen. Die Pfeile zeichnen sich neu; die alten stehen blass darunter. Vergleich und wähl unter dem Bild.</>,
        pruefen: () => {
          if (ref2 === null || ref2 === r1) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst einen anderen Maßstab als „allein“.' };
          if (!aend || !vorh) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst bei beiden Fragen eine Antwort.' };
          if (aend === 'pfeile' && vorh === 'gleich') return { ok: true };
          return { ok: false, hinweis: [
            aend === 'mittel' ? 'Die Punkte der Gruppen sind dieselben geblieben; neu ist nur, wo die Pfeile beginnen.' : '',
            aend === 'nichts' ? 'Vergleich die blassen Pfeile mit den neuen: Länge und Richtung sind anders.' : '',
            vorh && vorh !== 'gleich' ? 'Rechne für eine Gruppe Konstante plus Pfeil, einmal mit dem alten, einmal mit dem neuen Maßstab.' : '',
          ].filter(Boolean).join(' ') };
        },
        hilfe: 'Die Vorhersage einer Gruppe ist Konstante plus ihr Pfeil: vom Maßstab bis zu ihr.',
        gezeigt: 'Richtig ist: Die Pfeile und die Konstante ändern sich, die Vorhersagen bleiben dieselben; „← richtig“ steht daneben. Deine Wahl bleibt markiert.',
      },
      satz: <>Andere Referenzgruppe, andere Konstante und andere B, aber dieselben Vorhersagen: Konstante plus Pfeil landet immer beim Mittelwert der Gruppe.</>,
      zahlen: <>Auch der Abstand zwischen zwei Gruppen bleibt, etwa zwischen „mit Partner oder Partnerin“ und „in einer WG“: {de(DU.mittel[1] - DU.mittel[2], 1)} Punkte. Welche Referenz du nimmst, entscheidet nur, welche Abstände du direkt ablesen kannst. In R ist die Referenz die Gruppe, deren Dummy in der Formel fehlt. In Schritt 3 und 4 rechnest du das mit den echten Befragten nach.</>,
      bild: `die vier Gruppen des Rechenbeispiels mit ihren Mittelwerten: ${DU.gruppen.map((g, i) => `${g} ${de(DU.mittel[i], 1)}`).join(', ')}, und Pfeilen von „allein“ aus, beschriftet mit ihrem B: ${bVon(DU.referenz)}. Über dem Bild die Wahl des neuen Maßstabs; dann seine senkrechte Linie und die Pfeile von ihm aus, darunter blass die Pfeile von „allein“. Unter dem Bild zwei Fragen zur Wahl. Nach der Wahl des Maßstabs nennt eine Zeile unter dem Bild die neuen und die alten B.` },
  ];
  const neu = ref2 !== null && ref2 !== r1;
  const zeilen: BildZeile[] = DU.gruppen.map((_, i) => ({
    name: WOHN[i] + ((neu ? i === ref2 : i === r1) ? ': Maßstab' : ''), mittel: DU.mittel[i], ref: neu ? i === ref2 : i === r1,
    pfeile: neu
      ? [...(i !== r1 ? [{ bis: DU.mittel[i], art: 'alt' as const }] : []),
        ...(i !== ref2 ? [{ bis: DU.mittel[i], art: 'loesung' as const, text: `B ${mitVz(DU.mittel[i] - DU.mittel[ref2!])}` }] : [])]
      : (i !== r1 ? [{ bis: DU.mittel[i], art: 'loesung' as const, text: `B ${mitVz(DU.mittel[i] - DU.mittel[r1])}` }] : []),
  }));
  const refOptionen: [string, string][] = DU.gruppen.map((g, i) => [String(i), g]);
  const vonVorn = () => { setRef2(null); setAend(null); setVorh(null); };
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn}
    stand={JSON.stringify([ref2, aend, vorh])}>
    <Wahl name="k10-ref2" frage="Neuer Maßstab" optionen={refOptionen} wahl={ref2 === null ? null : String(ref2)}
      setWahl={k => setRef2(Number(k))} fertig={fertig(0)} aus={String(r1)} />
    <div className="af-bild" ref={ref}>
      <ZeilenBild W={Math.min(W, 680)} zeilen={zeilen} achse={ACHSE_W} refWert={DU.mittel[neu ? ref2! : r1]} altRef={neu ? DU.mittel[r1] : undefined}
        label="Pfeile vom Maßstab aus" />
    </div>
    <p className="af-achse">Das Rechenbeispiel aus Aufgabe 2, keine echten Befragten: Lebenszufriedenheit nach Wohnform; in Klammern die Zahl der Personen.</p>
    <ZeilenLegende loesung alt={neu} />
    {/* Ohne Sehen (Stufe 2b): die Beschriftungen der Pfeile als eigene, kurze Ansage (nicht im Bildtext: der steht in der atomaren Live-Region des Teils) */}
    <p className="sr-only" aria-live="polite">{neu ? `Mit „${DU.gruppen[ref2!]}“ als Maßstab, senkrechte Linie bei ${de(DU.mittel[ref2!], 1)}: ${bVon(ref2!)}. Vorher, mit „allein“: ${bVon(r1)}.` : ''}</p>
    <Wahl name="k10-aend" frage="Was ändert sich mit dem neuen Maßstab?" optionen={AENDERT} wahl={aend} setWahl={setAend} fertig={fertig(0)}
      richtig={status[0] === 'gezeigt' ? 'pfeile' : null} />
    <Wahl name="k10-vorh" frage="Was sagt das Modell jetzt für jede Gruppe vorher?" optionen={VORHER} wahl={vorh} setWahl={setVorh} fertig={fertig(0)}
      richtig={status[0] === 'gezeigt' ? 'gleich' : null} />
    <WerteGruppen r={neu ? ref2 : null} eigene={null} mitB={neu} mitKi={false} alt={r1} />
  </Stufen>;
}

export const AnfassenKontrolle = () => <Voll><KontrolleAufbau /></Voll>;
export const AnfassenGruppen = () => <Voll><GruppenAufbau /></Voll>;
export const AnfassenDummy = () => <Voll><DummyAufbau /></Voll>;
export const AnfassenMassstab = () => <Voll><MassstabAufbau /></Voll>;
