// Kapitel 9, Bausteine in Aufgaben und eigene Antwortprüfung (Kursplan 26.11.2026).
// PRUEFEN: die Prüfung des Kapitels (feedbackFor aus src/chapter/s09/check.tsx) mit Sonderfällen je falscher Zahl (special)
// und je falscher Option (wrong). Die Engine nutzt sie für alle Fragen dieser Seite.
// LinksRechts: das Bild zu Übung 2 (Mittelwerte gegen Gerade). Es zeigt die Antworten und erscheint darum erst,
// wenn alle Fragen von Übung 2 richtig sind (useAufdecken aus dem Baukasten; Gegenlesung K09, F4).
// AnfassenGerade (Aufgabe 1, Schritt 1) und AnfassenGuete (Aufgabe 2, Schritt 1): siehe anfassen.tsx.
import { useEffect } from 'react';
import { useAufdecken } from '@lernpfad/anfassen';
import type { Baustein } from '../../react/typen';
import { feedbackFor } from '@atlas/chapter/s09/check';
import { QUESTIONS, type S9Question } from '@atlas/chapter/s09/content';
import { LeftRight } from '@atlas/chapter/s09/figures/LeftRight';
import { AnfassenGerade, AnfassenGuete } from './anfassen';

export function PRUEFEN(q: S9Question, input: string | undefined) {
  return feedbackFor(q, input);
}

/** Übung 2, Schritt 6: Das Bild zeigt die Antworten und öffnet sich erst, wenn alle Fragen von Übung 2 richtig sind (useAufdecken). */
function LinksRechts({ fertig }: { fertig: () => void }) {
  const offen = useAufdecken(QUESTIONS.a4, (q, e) => feedbackFor(q, e).result === 'right');
  useEffect(() => { if (offen) fertig(); }, [offen, fertig]);
  if (offen) return <LeftRight />;
  return <p className="hilfe-zeile">Das Bild erscheint, sobald alle Fragen in Schritt 5 richtig sind.</p>;
}

export const BAUSTEINE: Record<string, Baustein> = {
  LinksRechts,
  AnfassenGerade,
  AnfassenGuete,
};
