// Kapitel 3: gemeinsame Teile der Elemente „Zum Anfassen“ in bausteine.tsx (Kern) und anfassen.tsx (Übungen).
// Steine, Auswahl als Chips, Schalter „zählt mit“, Basis-Balken und das waagerechte Balkendiagramm; Zahlen nur aus content.ts.
import { useId, type ReactNode } from 'react';
import { BUECHER20, LA01_LABELS } from '@atlas/chapter/s03/content';
import { de } from '@atlas/chapter/s03/figures/util';

/* ---------- Das Beispiel: 20 Befragte zu den Büchern ---------- */

export const CODES = [1, 2, 3, 4, 5];
export const FEHLT = [-8, -9];
export const LABEL: Record<number, string> = { ...LA01_LABELS, [-8]: 'WEISS NICHT', [-9]: 'KEINE ANGABE' };
export const minus = (c: number) => String(c).replace('-', '−');
export const zeile = (c: number) => `${minus(c)} ${LABEL[c]}`;
export const zaehle = (c: number, werte: number[] = BUECHER20) => werte.filter(v => v === c).length;
const ZAHLWORT: Record<number, string> = { 1: 'eine', 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf' };
export const zahlwort = (n: number) => ZAHLWORT[n] ?? String(n);

export const ALLE = BUECHER20.length;                                                   // 20
export const N: Record<number, number> = Object.fromEntries([...CODES, ...FEHLT].map(c => [c, zaehle(c)]));
export const GUELTIG = CODES.reduce((s, c) => s + N[c], 0);                             // 15
export const FEHLEND = ALLE - GUELTIG;                                                  // 5
export const RAW = (n: number) => n / ALLE * 100;
export const VALID = (n: number) => n / GUELTIG * 100;
export const CUM: Record<number, number> = {};
CODES.reduce((s, c) => (CUM[c] = s + VALID(N[c])), 0);
export const MODUS = CODES.reduce((m, c) => (N[c] > N[m] ? c : m));                      // 4 SELTENER
export const SORTIERT = BUECHER20.filter(v => v > 0).sort((a, b) => a - b);
/** Index der mittleren Person(en) in der sortierten Reihe: bei 15 gültigen nur Person 8. */
export const MITTE = GUELTIG % 2 ? [(GUELTIG - 1) / 2] : [GUELTIG / 2 - 1, GUELTIG / 2];
export const MEDIAN = SORTIERT[MITTE[0]];                                               // 3 MIND. 1X PRO MONAT
export const PERSONEN_MITTE = MITTE.map(i => i + 1).join(' und ');

/** Ein Stein: eine Person mit ihrem Code; fehlende Antworten gestrichelt. */
export function Person({ code, klasse = '' }: { code: number; klasse?: string }) {
  return <span className={`af3-person${code < 0 ? ' af3-ist-fehlt' : ''}${klasse ? ' ' + klasse : ''}`}>{minus(code)}</span>;
}

/** Auswahl als Chips (Radiogruppe): Tastatur, Touch und Bildschirmleser kommen vom nativen input. `aus`: nur anzeigen. */
export function Chips<T extends string | number>({ frage, optionen, wert, setWert, aus }: {
  frage: ReactNode; optionen: [T, string][]; wert: T | null; setWert: (v: T) => void; aus?: boolean;
}) {
  const name = useId();
  return <fieldset className="af3-tipp" disabled={aus}>
    <legend>{frage}</legend>
    <div className="af3-chips">{optionen.map(([v, text]) => <label key={String(v)} className="af3-chip">
      <input type="radio" name={name} checked={wert === v} onChange={() => setWert(v)} /><span>{text}</span>
    </label>)}</div>
  </fieldset>;
}

/** Schalter „zählt mit“ (aria-pressed) mit sichtbarem Haken, damit der Zustand nicht nur an der Farbe hängt. */
export function Schalter({ an, onClick, children, fest }: { an: boolean; onClick?: () => void; children: ReactNode; fest?: boolean }) {
  return <button type="button" className="af3-schalter" aria-pressed={an} aria-disabled={fest || undefined} onClick={fest ? undefined : onClick}>
    <span className="af3-haken" aria-hidden="true">{an ? '✓' : ''}</span>{children}
  </button>;
}

export type Teil = { n: number; art: 'zaehler' | 'gueltig' | 'fehlt'; text?: string };
/** Ein Balken für eine Basis, im Maßstab „alle Befragten = volle Breite“: Zähler dunkel, übrige gültige hell, fehlende gestrichelt. */
export function BasisBalken({ titel, teile, gesamt, rechnung }: { titel: string; teile: Teil[]; gesamt: number; rechnung: string }) {
  return <div className="af3-basis">
    <p className="af3-basis-titel"><b>{titel}</b> <span>{rechnung}</span></p>
    <div className="af3-spur" aria-hidden="true">
      {teile.filter(t => t.n > 0).map((t, i) => <span key={i} className={`af3-stueck af3-s-${t.art} af-erscheint`} style={{ width: `${t.n / gesamt * 100}%` }}>{t.text ?? ''}</span>)}
    </div>
  </div>;
}

export const zeichenZaehler = <rect x={1} y={3} width={20} height={10} className="af3-z-zaehler" />;
export const zeichenGueltig = <rect x={1} y={3} width={20} height={10} className="af3-z-gueltig" />;
export const zeichenFehlt = <rect x={1} y={3} width={20} height={10} className="af3-z-fehlt" />;

/** Klassisches Balkendiagramm: je Antwort ein waagerechter Balken, Achse in Prozent. Gestrichelt: fehlende Antworten in der Basis. */
export function BalkenBild({ W, zeilen, max = 40 }: { W: number; zeilen: { text: string; p: number; fehlt?: boolean }[]; max?: number }) {
  if (W < 120) return null;
  const schmal = W < 480, pr = 66, x0 = schmal ? 16 : 166, bw = W - x0 - pr; // schmal: Beschriftung über dem Balken
  const zeileH = schmal ? 40 : 30, top = 4, yAchse = top + zeilen.length * zeileH + 4, H = yAchse + 24;
  const x = (p: number) => x0 + p / max * bw;
  const ticks = [0, 10, 20, 30, 40].filter(t => t <= max);
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    {ticks.map(t => <line key={t} x1={x(t)} x2={x(t)} y1={top} y2={yAchse} className="af-gitter" />)}
    {zeilen.map((z, i) => {
      const y = top + i * zeileH, bh = schmal ? 16 : 20, by = schmal ? y + 18 : y + 4;
      return <g key={z.text}>
        <text x={schmal ? x0 : x0 - 8} y={schmal ? y + 13 : by + 15} textAnchor={schmal ? 'start' : 'end'} className="af-text">{z.text}</text>
        <rect x={x0} y={by} width={Math.max(0, x(z.p) - x0)} height={bh} className={z.fehlt ? 'af3-balken-fehlt' : 'af-balken a'} />
        <text x={x(z.p) + 6} y={by + bh - 4} className="af-text fett">{`${de(z.p, 2)} %`}</text>
      </g>;
    })}
    <line x1={x0} x2={x(max)} y1={yAchse} y2={yAchse} className="af-achsenlinie" />
    {ticks.map(t => <text key={t} x={x(t)} y={yAchse + 17} textAnchor="middle" className="af-text">{`${t} %`}</text>)}
  </svg>;
}
