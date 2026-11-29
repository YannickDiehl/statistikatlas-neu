// Kapitel 6, „Zum Anfassen“: kleine Rechnungen ohne React (Paare zählen, Gamma, Tau-b, r, ρ, Lehrbuch-Galerie).
// Ohne Importe, damit src/chapter/s06/content.test.ts sie direkt prüfen kann.

/** Eine Person mit ihren zwei Werten (x nach rechts, y nach oben). */
export type Punkt = { name: string; x: number; y: number };
/** Art eines Paars: gleichläufig, gegenläufig oder gleichauf (bei x, bei y oder bei beidem). */
export type PaarArt = 'konkordant' | 'diskordant' | 'bindungX' | 'bindungY' | 'bindungXY';
export type Paar = { a: Punkt; b: Punkt; art: PaarArt };
export type Zaehlung = Record<PaarArt, number>;

export function paarArt(a: Punkt, b: Punkt): PaarArt {
  const dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y);
  if (dx === 0 && dy === 0) return 'bindungXY';
  if (dx === 0) return 'bindungX';
  if (dy === 0) return 'bindungY';
  return dx === dy ? 'konkordant' : 'diskordant';
}

/** Alle Paare in der Reihenfolge AB, AC, …, EF. */
export const paare = (ps: Punkt[]): Paar[] => ps.flatMap((a, i) => ps.slice(i + 1).map(b => ({ a, b, art: paarArt(a, b) })));

export function zaehlen(ps: Punkt[]): Zaehlung {
  const z: Zaehlung = { konkordant: 0, diskordant: 0, bindungX: 0, bindungY: 0, bindungXY: 0 };
  for (const p of paare(ps)) z[p.art]++;
  return z;
}

/** Paare mit einer Bindung (gleichauf bei mindestens einem Merkmal). */
export const bindungen = (z: Zaehlung) => z.bindungX + z.bindungY + z.bindungXY;

/**
 * Gamma = (K − D) ÷ (K + D); Tau-b = (K − D) ÷ √((K + D + nur bei y gleichauf) × (K + D + nur bei x gleichauf)).
 * `null`, wenn der Nenner 0 ist (dann ist das Maß nicht bestimmbar).
 */
export function gammaTau(z: Zaehlung): { gamma: number | null; tau: number | null } {
  const k = z.konkordant, d = z.diskordant;
  const nenner = Math.sqrt((k + d + z.bindungY) * (k + d + z.bindungX));
  return { gamma: k + d > 0 ? (k - d) / (k + d) : null, tau: nenner > 0 ? (k - d) / nenner : null };
}

const mittel = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;

/** Pearson-r; `null`, wenn eine Variable nicht streut. */
export function pearsonR(x: number[], y: number[]): number | null {
  const mx = mittel(x), my = mittel(y);
  let sxy = 0, sx = 0, sy = 0;
  x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sx += (v - mx) ** 2; sy += (y[i] - my) ** 2; });
  return sx > 0 && sy > 0 ? sxy / Math.sqrt(sx * sy) : null;
}

/** Ränge 1 bis n; gleiche Werte bekommen den mittleren Rang. */
export function raenge(v: number[]): number[] {
  const order = v.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(v.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    for (let k = i; k <= j; k++) out[order[k][1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return out;
}

export const spearmanRho = (x: number[], y: number[]) => pearsonR(raenge(x), raenge(y));

/** z-Werte (Abstand vom Mittelwert in Standardabweichungen, mit n − 1). */
export function zWerte(v: number[]): number[] {
  const m = mittel(v), s = Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (v.length - 1));
  return v.map(x => (s > 0 ? (x - m) / s : 0));
}

/**
 * Kreuztabelle (Zeilen und Spalten aufsteigend geordnet): Personen in den Zellen rechts unterhalb und links unterhalb einer Zelle.
 * So zählen Lehrbücher die Paare: Zelle × rechts unterhalb = konkordant, Zelle × links unterhalb = diskordant.
 */
export function unterhalb(t: number[][], i: number, j: number): { rechts: number; links: number } {
  let rechts = 0, links = 0;
  for (let a = i + 1; a < t.length; a++) t[a].forEach((n, b) => { if (b > j) rechts += n; else if (b < j) links += n; });
  return { rechts, links };
}

/**
 * Paare einer Kreuztabelle mit ganzen Zahlen: konkordant, diskordant, alle Paare (n · (n − 1) ÷ 2) und Tau-b aus der Tabelle
 * (Paare in derselben Zeile bzw. Spalte als Bindungen; ohne Gewicht je Paar).
 */
export function tabellenPaare(t: number[][]): { konkordant: number; diskordant: number; alle: number; tau: number } {
  let konkordant = 0, diskordant = 0;
  t.forEach((zeile, i) => zeile.forEach((n, j) => { const u = unterhalb(t, i, j); konkordant += n * u.rechts; diskordant += n * u.links; }));
  const paareIn = (v: number) => v * (v - 1) / 2;
  const n = t.flat().reduce((s, x) => s + x, 0), alle = paareIn(n);
  const zeilen = t.reduce((s, z) => s + paareIn(z.reduce((a, b) => a + b, 0)), 0);
  const spalten = t[0].reduce((s, _, j) => s + paareIn(t.reduce((a, z) => a + z[j], 0)), 0);
  return { konkordant, diskordant, alle, tau: (konkordant - diskordant) / Math.sqrt((alle - zeilen) * (alle - spalten)) };
}

/**
 * Lehrbuch-Galerie: `n` Punkte (zwischen 0 und 1 skaliert), deren Pearson-r genau `r` ist.
 * Fester Zufall (Startwert `saat`), damit das Bild bei jedem Laden gleich aussieht.
 */
export function galerie(r: number, n = 30, saat = 7): { x: number; y: number }[] {
  let s = saat;
  const zufall = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const x = zWerte(Array.from({ length: n }, zufall));
  const e0 = zWerte(Array.from({ length: n }, () => zufall() + zufall() + zufall()));
  const proj = e0.reduce((a, v, i) => a + v * x[i], 0) / x.reduce((a, v) => a + v * v, 0);
  const e = zWerte(e0.map((v, i) => v - proj * x[i]));
  const y = x.map((v, i) => r * v + Math.sqrt(Math.max(0, 1 - r * r)) * e[i]);
  const skala = (v: number[]) => { const lo = Math.min(...v), hi = Math.max(...v); return v.map(w => (w - lo) / (hi - lo || 1)); };
  const sx = skala(x), sy = skala(y);
  return sx.map((v, i) => ({ x: v, y: sy[i] }));
}

/* ---------- Kursplan (26.11.2026): Kern A2, Chi-Quadrat und Cramér-V ---------- */

/** Zeilen- und Spaltensummen, Gesamtzahl und erwartete Häufigkeiten (Zeilensumme × Spaltensumme ÷ N). */
export function erwartet(t: number[][]): { zeilen: number[]; spalten: number[]; n: number; e: number[][] } {
  const zeilen = t.map(r => r.reduce((a, b) => a + b, 0));
  const spalten = t[0].map((_, j) => t.reduce((a, r) => a + r[j], 0));
  const n = zeilen.reduce((a, b) => a + b, 0);
  return { zeilen, spalten, n, e: zeilen.map(z => spalten.map(s => z * s / n)) };
}

/** Beitrag jeder Zelle (beobachtet − erwartet)² ÷ erwartet, Chi-Quadrat als Summe und Cramér-V = √(χ² ÷ (N × (kleinere Seite − 1))). */
export function chiQuadrat(t: number[][]): { beitrag: number[][]; chi2: number; v: number } {
  const { n, e } = erwartet(t);
  const beitrag = t.map((r, i) => r.map((o, j) => (e[i][j] > 0 ? (o - e[i][j]) ** 2 / e[i][j] : 0)));
  const chi2 = beitrag.flat().reduce((a, b) => a + b, 0);
  const k = Math.min(t.length, t[0].length) - 1;
  return { beitrag, chi2, v: Math.sqrt(chi2 / (n * k)) };
}

/**
 * Regler in Teil 4 und 5 von Aufgabe 2 (29.11.2026): In Zeile `i` stellt der Regler für Spalte `j` (0 evangelisch, 1 katholisch)
 * den Wert `w` ein; die letzte Spalte („keine“) ist der Rest bis zur Zeilensumme `summe`. Passen beide Regler zusammen nicht mehr
 * in die Zeile, weicht der andere aus. Die Zeilensummen bleiben, keine Zelle wird negativ.
 */
export function verteile(t: number[][], i: number, j: 0 | 1, w: number, summe: number): number[][] {
  const neu = t.map(r => r.slice()), ander = j === 0 ? 1 : 0;
  neu[i][j] = Math.max(0, Math.min(summe, w));
  if (neu[i][0] + neu[i][1] > summe) neu[i][ander] = summe - neu[i][j];
  neu[i][2] = summe - neu[i][0] - neu[i][1];
  return neu;
}
