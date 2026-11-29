// Formel zum Einsetzen (29.11.2026, zuerst in Kapitel 6, Aufgabe 2): der Rechenteil ohne React, getestet in formel.test.ts.
// Eine Formel ist ein kleiner Baum aus Text, Plätzen, Brüchen, Wurzeln, Klammern und Potenzen. Ein Platz trägt einen Namen;
// steht derselbe Name mehrfach in der Formel (etwa „erwartet“ im Beitrag einer Zelle zu Chi-Quadrat), füllt ein Wert alle Stellen.
import type { ReactNode } from 'react';

/** Ein Teil der Formel: Text oder Rechenzeichen (`'×'`, `'−'`, `'1'`), ein Platz, ein Bruch, eine Wurzel, eine Klammer, eine Potenz. */
export type FormelTeil =
  | string
  | { platz: string }
  | { bruch: [FormelTeil[], FormelTeil[]] }
  | { wurzel: FormelTeil[] }
  | { klammer: FormelTeil[] }
  | { hoch: FormelTeil[]; exponent: string };

/** Farbe eines Platzes (Rahmen gestrichelt, gefüllt hell); dieselbe Farbe trägt seine Zeile im Rechenweg. */
export type FormelFarbe = 'lila' | 'blau' | 'gelb' | 'gruen';

/**
 * Ein Platz der Formel.
 * @param name      wie er heißt, für Bildschirmleser und Rückmeldungen („Chi-Quadrat“, „n, die Befragten“)
 * @param zeichen   was im Platz klein unter dem Wert steht („χ²“, „n“); ohne Angabe der Name
 * @param richtig   der richtige Wert; `toleranz` (Standard 1e-6) für gerundete Zahlen
 * @param text      so steht der richtige Wert nach „Zeig es mir“ im Platz („18,95“, „2.000“)
 * @param bedeutung ein Satz unter der Formel: was der Platz bedeutet (optional)
 */
export type FormelPlatz = {
  name: string; zeichen?: string; farbe: FormelFarbe; richtig: number; text: string; toleranz?: number; bedeutung?: ReactNode;
};

/** Ein eingesetzter Wert: die Zahl und wie sie in der Quelle stand. */
export type FormelWert = { wert: number; text: string };
export type FormelWerte = Record<string, FormelWert>;

/** Die Namen aller Plätze in der Reihenfolge, in der sie zuerst in der Formel stehen (jeder Name einmal). */
export function plaetzeIn(teile: FormelTeil[]): string[] {
  const namen: string[] = [];
  const geh = (t: FormelTeil) => {
    if (typeof t === 'string') return;
    if ('platz' in t) { if (!namen.includes(t.platz)) namen.push(t.platz); return; }
    if ('bruch' in t) { t.bruch[0].forEach(geh); t.bruch[1].forEach(geh); return; }
    if ('wurzel' in t) { t.wurzel.forEach(geh); return; }
    if ('klammer' in t) { t.klammer.forEach(geh); return; }
    t.hoch.forEach(geh);
  };
  teile.forEach(geh);
  return namen;
}

/** Wie oft ein Platz in der Formel steht (für den Hinweis „steht zweimal in der Formel“). */
export function anzahlIn(teile: FormelTeil[], name: string): number {
  let n = 0;
  const geh = (t: FormelTeil) => {
    if (typeof t === 'string') return;
    if ('platz' in t) { if (t.platz === name) n++; return; }
    if ('bruch' in t) { t.bruch[0].forEach(geh); t.bruch[1].forEach(geh); return; }
    if ('wurzel' in t) { t.wurzel.forEach(geh); return; }
    if ('klammer' in t) { t.klammer.forEach(geh); return; }
    t.hoch.forEach(geh);
  };
  teile.forEach(geh);
  return n;
}

/** Der nächste freie Platz nach `ab` (im Kreis), ohne `ab` vom Anfang; `null`, wenn alle voll sind. */
export function naechsterFreier(reihenfolge: string[], werte: FormelWerte, ab: string | null = null): string | null {
  const s = ab ? reihenfolge.indexOf(ab) : -1;
  for (let i = 1; i <= reihenfolge.length; i++) {
    const n = reihenfolge[(s + i + reihenfolge.length) % reihenfolge.length];
    if (!werte[n]) return n;
  }
  return null;
}

/** Plätze ohne Wert, in der Reihenfolge der Formel. */
export const fehlendePlaetze = (reihenfolge: string[], werte: FormelWerte) => reihenfolge.filter(n => !werte[n]);

/** Plätze mit falschem Wert (außerhalb der Toleranz), in der Reihenfolge der Formel. Leere Plätze zählen nicht. */
export const falschePlaetze = (reihenfolge: string[], plaetze: Record<string, FormelPlatz>, werte: FormelWerte) =>
  reihenfolge.filter(n => werte[n] && Math.abs(werte[n].wert - plaetze[n].richtig) > (plaetze[n].toleranz ?? 1e-6));

/** „A“, „A und B“, „A, B und C“. */
export const aufzaehlen = (w: string[]) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} und ${w[w.length - 1]}`);
