// Aufdecken-Sperre für Elemente „Zum Anfassen“: Liest die gespeicherten Antworten der Seite und sagt, ob bestimmte Fragen richtig sind.
import { useEffect, useState } from 'react';
import { judge, type Question } from '@atlas/chapter/answers';

type Meta = { nr: number; speicher?: string };

/**
 * Speicherschlüssel der Engine für dieses Kapitel: `kNN-fokus-v1`, mit Speicher-Version aus meta.json als Zusatz (`kNN-fokus-v1-2`).
 * Muss zu `KEY` in lernpfad/engine/engine.js passen.
 */
export function speicherSchluessel(): string {
  const m = (window as unknown as { KMETA?: Meta }).KMETA;
  const nr = String(m?.nr ?? 0).padStart(2, '0');
  return `k${nr}-fokus-v1${m?.speicher ? '-' + m.speicher : ''}`;
}

/** Gespeicherte Antworten der Seite, `{ [frageId]: eingabe }`. Ohne Speicher (privates Fenster): leer. */
export function antworten(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(speicherSchluessel()) || '{}').antwort || {}; } catch { return {}; }
}

/** Die gespeicherten Antworten als Zustand; neu gelesen nach jedem „Prüfen“ (Formular-`submit` und Ereignis `lernpfad:antworten`). */
export function useAntworten(): Record<string, string> {
  const [a, setA] = useState(antworten);
  useEffect(() => {
    const neu = () => setTimeout(() => setA(antworten()));
    document.addEventListener('submit', neu);
    document.addEventListener('lernpfad:antworten', neu);
    return () => { document.removeEventListener('submit', neu); document.removeEventListener('lernpfad:antworten', neu); };
  }, []);
  return a;
}

/**
 * `true`, sobald alle `fragen` richtig beantwortet sind. So bleibt eine Stufe mit echten Ergebnissen zu, bis die Fragen
 * beantwortet sind, die diese Ergebnisse abfragen (Lösungsschutz, „Aufdecken“ wie in K05/K08).
 * @param fragen  die Fragen, die zuerst richtig sein müssen (aus `content.ts`, gleiche ids wie auf der Seite)
 * @param richtig eigene Prüfung, wenn das Kapitel eine hat (etwa `PRUEFEN` in bausteine.tsx); Standard: `judge()` des Atlas
 */
export function useAufdecken<Q extends { id: string }>(fragen: Q[], richtig?: (q: Q, eingabe: string | undefined) => boolean): boolean {
  const a = useAntworten();
  const pruefe = richtig ?? ((q: Q, e: string | undefined) => judge(q as unknown as Question, e) === 'right');
  return fragen.every(q => pruefe(q, a[q.id]));
}
