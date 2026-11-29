// Stichproben aus einer Verteilung ziehen, für die Punkte-Achse „Zum Anfassen“ (K03 Anteil, K05 Prozentpunkte, K07 Mittelwerte).
// Nur Aggregate: Gezogen wird aus Anteilen je Kategorie (Prozent oder beliebige Gewichte), nie aus einzelnen Befragten.
// Fester Startwert (mulberry32 aus stats.ts): Alle sehen dieselbe Folge, und Tests können die Folge festhalten.
// Reihenfolge der Zufallszahlen: Stichprobe für Stichprobe, darin erst Gruppe a (n_a Ziehungen), dann Gruppe b.
import { random } from './stats';

/** Was je Stichprobe zählt.
 *  - `mittelwert`: Mittelwert der Skala; `werte` sind die Werte der Kategorien (Standard 1, 2, …, k).
 *  - `anteil`: Anteil der Kategorien `kategorien` (Indizes ab 0) in Prozent, 0 bis 100. */
export type Kennwert = { art: 'mittelwert'; werte?: number[] } | { art: 'anteil'; kategorien: number[] };

/** Ein Zug aus zwei Gruppen: Kennwert in a und b und ihr Unterschied b − a (bei Anteilen in Prozentpunkten). */
export type Zug = { a: number; b: number; diff: number };

/** Kumulierte Anteile (letzter Wert 1); die Anteile müssen nicht auf 100 summieren. */
export function kumuliert(anteile: number[]): number[] {
  const summe = anteile.reduce((s, v) => s + v, 0);
  let bis = 0;
  return anteile.map(v => (bis += v) / summe);
}

/** Eine Stichprobe von `n` Ziehungen mit Zurücklegen (umgekehrte Verteilungsfunktion): Häufigkeit je Kategorie. */
export function ziehen(zufall: () => number, kum: number[], n: number): number[] {
  const h = kum.map(() => 0);
  for (let i = 0; i < n; i++) {
    const u = zufall(), k = kum.findIndex(c => u < c);
    h[k < 0 ? kum.length - 1 : k]++;
  }
  return h;
}

/** Kennwert einer Stichprobe aus ihren Häufigkeiten. */
export function kennwertAus(h: number[], kennwert: Kennwert): number {
  const n = h.reduce((s, v) => s + v, 0);
  if (kennwert.art === 'mittelwert') {
    const werte = kennwert.werte ?? h.map((_, k) => k + 1);
    return h.reduce((s, c, k) => s + c * werte[k], 0) / n;
  }
  return kennwert.kategorien.reduce((s, k) => s + (h[k] ?? 0), 0) / n * 100;
}

/** Beide Gruppen zusammen, gewichtet mit ihrer Größe (etwa den Fallzahlen der echten Tabelle): die Welt „kein Zusammenhang“. */
export function gepoolt(anteile: number[][], gewichte: number[]): number[] {
  const norm = anteile.map(p => { const s = p.reduce((t, v) => t + v, 0); return p.map(v => v / s); });
  const g = gewichte.reduce((s, v) => s + v, 0);
  return norm[0].map((_, k) => norm.reduce((s, p, j) => s + p[k] * gewichte[j], 0) / g * 100);
}

/** Viele Stichproben aus einer Gruppe: Kennwert je Stichprobe, in fester Folge. (K03: Anteil je Stichprobe.) */
export function ziehenEineGruppe({ anteile, n, anzahl, seed, kennwert }: {
  anteile: number[]; n: number; anzahl: number; seed: number; kennwert: Kennwert;
}): number[] {
  const zufall = random(seed), kum = kumuliert(anteile);
  return Array.from({ length: anzahl }, () => kennwertAus(ziehen(zufall, kum, n), kennwert));
}

/**
 * Viele Stichproben aus zwei Gruppen: je Stichprobe der Kennwert in a und b und der Unterschied b − a, in fester Folge.
 * K07: Unterschied zweier Mittelwerte; K05: Unterschied zweier Anteile in Prozentpunkten.
 * @param n Ziehungen je Gruppe, eine Zahl für beide oder `[n_a, n_b]`.
 * @param ohneZusammenhang Gewichte der Gruppen (etwa ihre Fallzahlen): Dann ziehen beide Gruppen aus derselben gepoolten
 *   Verteilung, der Welt der Nullhypothese; die Unterschiede liegen um 0.
 */
export function ziehenZweiGruppen({ anteile, n, anzahl, seed, kennwert, ohneZusammenhang }: {
  anteile: [number[], number[]]; n: number | [number, number]; anzahl: number; seed: number; kennwert: Kennwert;
  ohneZusammenhang?: [number, number];
}): Zug[] {
  const zufall = random(seed);
  const [na, nb] = typeof n === 'number' ? [n, n] : n;
  const quelle = ohneZusammenhang ? [gepoolt(anteile, ohneZusammenhang), gepoolt(anteile, ohneZusammenhang)] : anteile;
  const [ka, kb] = quelle.map(kumuliert);
  return Array.from({ length: anzahl }, () => {
    const a = kennwertAus(ziehen(zufall, ka, na), kennwert), b = kennwertAus(ziehen(zufall, kb, nb), kennwert);
    return { a, b, diff: b - a };
  });
}

/* ---------- Abzählen auf der Punkte-Achse und im Band ---------- */

/** Mittelwert der ersten `k` Werte (Standard: alle); ohne Werte `leer`. Summiert von vorn, wie die Punkte gezogen werden. */
export function mitteDer(werte: number[], k = werte.length, leer = NaN): number {
  return k ? werte.slice(0, k).reduce((s, v) => s + v, 0) / k : leer;
}

/** Wie viele Werte liegen im Band `mitte ± halb` (Rand zählt mit)? */
export function zaehleImBand(werte: number[], mitte: number, halb: number): number {
  return werte.filter(v => Math.abs(v - mitte) <= halb + 1e-9).length;
}

/** Wie viele Werte liegen zwischen `von` und `bis` (Ränder zählen mit, Reihenfolge egal)? */
export function zaehleZwischen(werte: number[], von: number, bis: number): number {
  const [lo, hi] = von <= bis ? [von, bis] : [bis, von];
  return werte.filter(v => v >= lo - 1e-9 && v <= hi + 1e-9).length;
}

/** Summe der Anteile aller Kategorien, deren Wert im Band `mitte ± halb` liegt (Werte Standard 1, 2, …, k). */
export function anteilImBand(anteile: number[], mitte: number, halb: number, werte?: number[]): number {
  return anteile.reduce((s, p, k) => s + (Math.abs((werte ? werte[k] : k + 1) - mitte) <= halb + 1e-9 ? p : 0), 0);
}
