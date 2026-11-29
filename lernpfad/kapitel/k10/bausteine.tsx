// Kapitel 10, Bausteine in Aufgaben und eigene Antwortprüfung (Kursplan 26.11.2026).
// PRUEFEN: die Prüfung des Kapitels (judge + wrongText aus src/chapter/s10/Check.tsx) mit Sonderfällen je falscher Zahl (cases)
// und einem Text je falscher Option (wrong). Die Engine nutzt sie für alle Fragen dieser Seite.
// Die Elemente „Zum Anfassen“ stehen in anfassen.tsx: AnfassenKontrolle (Aufgabe 1, Schritt 1), AnfassenDummy (Aufgabe 2, Schritt 1)
// AnfassenGruppen (Übung 1, Schritt 2) und AnfassenMassstab (Übung 3, Schritt 2).
import type { Baustein } from '../../react/typen';
import { judge, type Question } from '@atlas/chapter/answers';
import { wrongText } from '@atlas/chapter/s10/Check';
import type { S10Question } from '@atlas/chapter/s10/content';
import { AnfassenDummy, AnfassenGruppen, AnfassenKontrolle, AnfassenMassstab } from './anfassen';

/** Antwortprüfung für alle Fragen der Seite: richtig → `right`, falsch → Sonderfall plus Hinweis bzw. Text der Möglichkeit. */
export function PRUEFEN(q: Question, input: string | undefined): { result: 'open' | 'right' | 'wrong'; text: string } {
  const text = (input ?? '').trim();
  const result = judge(q, text);
  if (result === 'right') return { result, text: q.right };
  if (result === 'wrong') return { result, text: wrongText(q as S10Question, text) };
  return { result, text: '' };
}

export const BAUSTEINE: Record<string, Baustein> = {
  AnfassenKontrolle,
  AnfassenDummy,
  AnfassenGruppen,
  AnfassenMassstab,
};
