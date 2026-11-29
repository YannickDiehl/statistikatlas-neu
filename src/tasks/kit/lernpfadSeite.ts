// Die Lernpfad-Seite eines Kapitels als Daten, für die Leck-Prüfung in den Tests (Endprüfung Kursplan, 27.11.2026).
// kapitel.js wird mit Attrappen der Engine-Hilfen ausgewertet (wie in src/chapter/s11/content.test.ts). Ergebnis:
//  - die Fragen so, wie die Fragenschritte sie zeigen (also nach allen Lernpfad-Ersetzungen und Kernauswahlen des Kapitels),
//  - die Hilfen je Aufgabe so, wie die Engine sie zeigt (D.HINTS nach kapitel.js),
//  - alle übrigen offenen Texte: Schritttexte, „?“-Fenster, Plenum, FREI, Bildtexte (BILD), Festlegungen ohne Auflösung, dazu der Quelltext
//    von anfassen.tsx, inhalt.tsx, mitnehmen.tsx (und teile.tsx, wo es ihn gibt).
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import type { LeckFrage } from './antwortLecks';

export type SeitenFrage = LeckFrage & { label: string; [k: string]: unknown };
export type LernpfadSeite = {
  /** Alle Fragen der Fragenschritte, je mit Aufgaben-Id (`aufgabe`), in der Reihenfolge der Seite. */
  fragen: (SeitenFrage & { aufgabe: string; uebung: boolean })[];
  /** Hilfe in drei Stufen je Aufgaben-Id. */
  hilfen: Record<string, string[]>;
  /** Offene Texte außerhalb der Fragen als `[Ort, Text]`. */
  texte: [string, string][];
};

/** Alle Texte einer Frage als `[Ort, Text]`: Stamm, Hilfe, Hinweis, Rückmeldungen, Optionen, Sonderfälle (alles außer Ids und Zielen). */
export function frageTexte(q: Record<string, unknown>): [string, string][] {
  const aus: [string, string][] = [];
  const sammle = (x: unknown, wo: string) => {
    if (typeof x === 'string') aus.push([wo, x]);
    else if (Array.isArray(x)) x.forEach((v, i) => sammle(v, `${wo}[${i}]`));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!['id', 'kind', 'target', 'value', 'aufgabe', 'uebung'].includes(k)) sammle(v, wo ? `${wo}.${k}` : k);
  };
  sammle(q, '');
  return aus;
}

const AUFLOESUNG = new Set(['aufloesung', 'resolution', 'resolve', 'vergleich', 'compare']);

export function lernpfadSeite(kapitel: string, inhalt: Record<string, unknown>): LernpfadSeite {
  const dir = new URL(`../../../lernpfad/kapitel/${kapitel}/`, import.meta.url);
  const D = JSON.parse(JSON.stringify(inhalt)) as Record<string, unknown>;
  // Attrappe für kapitel.js, die beim Laden einen Klick-Lauscher anmelden (K01).
  const ctx: Record<string, unknown> = { console, document: { addEventListener() {} } };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('kapitel.js', dir), 'utf8'), ctx);
  type Schritt = Record<string, unknown> & { id: string; art?: string; fragen?: unknown; vorhersage?: Record<string, unknown>; pred?: string };
  type Aufgabe = Record<string, unknown> & { id: string; uebung?: boolean; schritte: Schritt[] };
  const kap = (ctx.window as { KAPITEL: (h: unknown) => { TASKS: Aufgabe[]; FREI?: unknown; BILD?: unknown } }).KAPITEL({
    D, T: D.TEMPLATES, esc: (x: string) => String(x), codeHtml: (x: string) => String(x),
    warum: (label: string, html: string) => ({ label, html }), denk: (label: string, o: unknown) => ({ label, o }),
    probier: (label: string, html: string) => ({ label, html }), bild: (key: string, label?: string) => ({ key, label }),
  });
  const QS = D.QUESTIONS as Record<string, SeitenFrage[]>;
  const PRED = (D.PREDICTIONS ?? {}) as Record<string, Record<string, unknown>>;
  const fragen: LernpfadSeite['fragen'] = [];
  const texte: [string, string][] = [];
  const sammle = (x: unknown, wo: string) => {
    if (typeof x === 'string') texte.push([wo, x]);
    else if (Array.isArray(x)) x.forEach((v, i) => sammle(v, `${wo}[${i}]`));
    else if (x && typeof x === 'object') {
      for (const [k, v] of Object.entries(x)) {
        if (k === 'fragen' || k === 'code' || AUFLOESUNG.has(k)) continue;
        sammle(v, `${wo}.${k}`);
      }
    }
  };
  for (const t of kap.TASKS) {
    for (const s of t.schritte) {
      if (s.art === 'fragen') {
        const qs = (Array.isArray(s.fragen) ? s.fragen : QS[String(s.fragen)]) as SeitenFrage[];
        for (const q of qs) fragen.push({ ...q, aufgabe: t.id, uebung: !!t.uebung });
      }
      if (s.art === 'festlegen' && !s.vorhersage && s.pred && PRED[s.pred]) sammle(PRED[s.pred], `kapitel.js ${s.id}.pred`);
    }
    sammle(t, `kapitel.js ${t.id}`);
  }
  sammle(kap.FREI, 'kapitel.js FREI');
  sammle(kap.BILD, 'kapitel.js BILD');
  for (const f of ['anfassen.tsx', 'teile.tsx', 'inhalt.tsx', 'mitnehmen.tsx']) {
    const u = new URL(f, dir);
    // Kommentare erscheinen nicht auf der Seite (sonst zählt etwa das Datum 26.11.2026 als „26“).
    if (existsSync(u)) texte.push([f, readFileSync(u, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')]);
  }
  return { fragen, hilfen: (D.HINTS ?? {}) as Record<string, string[]>, texte };
}
