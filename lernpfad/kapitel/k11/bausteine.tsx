// Kapitel 11: Bausteine in den Aufgaben und die Antwortprüfung (Kursplan 26.11.2026).
// PRUEFEN: wie der Atlas, dazu die Sonderfälle aus content.ts (SPECIAL: eine typische falsche Zahl mit Spielraum oder eine Option),
// im Wortlaut des Lernpfads (TEXT_LERNPFAD) und mit Verweisen auf die Karten in „Verstehen“ statt auf die Grundlagen.
// Die Elemente „Zum Anfassen“ stehen in anfassen.tsx: AnfassenAnteile (Aufgabe 1, Schritt 1), AnfassenSKurve (Aufgabe 2, Schritt 1).
// Dazu: Umgepolt (Aufgabe 1, Schritt 2: welche Antwort welchen Code hat) und PersonAB (Übung 1: das Bild nach den Fragen).
import { useEffect, useState } from 'react';
import type { Baustein } from '../../react/typen';
import { judgeWithFeedback, type Question } from '@atlas/chapter/answers';
import { CROSSTAB, QUESTIONS, lernpfadText, specialFor } from '@atlas/chapter/s11/content';
import { PersonAB } from '@atlas/chapter/s11/figures/Topic3';
import '@atlas/chapter/s11/s11.css';
import { Begriff } from '@lernpfad/Begriff';
import { AnfassenAnteile, AnfassenSKurve } from './anfassen';

/** Verweise der Rückmeldungen („Grundlage 2b“) auf die Karten in „Verstehen“, wie in kapitel.js. */
const KARTE: Record<string, string> = { '1b': 'Warum eine Gerade scheitert', '1c': 'Drei Sprachen', '2b': 'Exp(B): ein Faktor für die Chance', '3b': 'Zwei Ausgangspunkte auf der S-Kurve', '3c': 'Eine Zahl im Mittel: der AME', '4a': 'Die Trefferquote einordnen', '4c': 'Pseudo-R²' };
const neuerVerweis = (t: string) => t.replace(/Grundlage (\d[a-c])/g, (m, k: string) => KARTE[k] ? `„${KARTE[k]}“ in Verstehen` : m);

/**
 * Prüfung aller Fragen der Seite. `q` kommt schon im Wortlaut der Seite (kapitel.js); nur der Sonderfall wird hier umgeschrieben.
 * Bei Auswahlfragen ersetzt der Sonderfall den allgemeinen Hinweis, bei Zahlen steht er davor.
 */
export function PRUEFEN(q: Question, input: string | undefined): { result: 'open' | 'right' | 'wrong'; text: string } {
  const r = judgeWithFeedback(q, input);
  if (r.result !== 'wrong') return { ...r, text: neuerVerweis(r.text) };
  // Eigene Rückmeldung der Frage (wrongByOption, specialInput; bisher nur die Wiederholung, Übung 5) geht vor; sonst Sonderfall oder Hinweis.
  if (r.text !== q.hint) return { result: 'wrong', text: neuerVerweis(r.text) };
  const s = specialFor(q, input);
  const sonder = s ? lernpfadText(q.id, s.text) : '';
  return { result: 'wrong', text: neuerVerweis(!s ? q.hint : q.kind === 'choice' ? sonder : `${sonder} ${q.hint}`) };
}

/** Die Wurzel eines Bausteins trägt die Klasse .chapter (ein Raster mit Randspalte); in der Aufgabe soll sie einspaltig sein. */
const EINSPALTIG = <style>{'[data-baustein] > .baustein-wurzel{display:block}'}</style>;

/** Aufgabe 1, Schritt 2: welche Antwort welchen Code hat (pe09 und pflicht). */
function Umgepolt() {
  return <>
    {EINSPALTIG}
    <table className="daten" id="umgepolt">
      <caption>umgepolt: <code>pflicht = rec(pe09, rules = "rev")</code></caption>
      <thead><tr><th scope="col">Antwort</th><th scope="col"><code>pe09</code></th><th scope="col"><code>pflicht</code></th></tr></thead>
      <tbody>{[...CROSSTAB].reverse().map(r => <tr key={r.pflicht}><td>{r.answer}</td><td>{String(r.pe09)}</td><td>{String(r.pflicht)}</td></tr>)}</tbody>
    </table>
  </>;
}

/** Gespeicherte Antworten der Engine. Sie liegen unter k11-fokus-v1, mit Speicher-Version aus meta.json als Zusatz (k11-fokus-v1-2). */
function antworten(): Record<string, string> {
  const speicher = (window as unknown as { KMETA?: { speicher?: string } }).KMETA?.speicher;
  try { return JSON.parse(localStorage.getItem('k11-fokus-v1' + (speicher ? '-' + speicher : '')) || '{}').antwort || {}; } catch { return {}; }
}
const alleBeantwortet = () => { const a = antworten(); return QUESTIONS.a3.every(q => (a[q.id] ?? '').trim() !== ''); };

/** Übung 1, Schritt 6: das Bild erscheint erst, wenn jede Frage aus Schritt 5 eine geprüfte Antwort hat. */
const PersonABNachFragen: Baustein = ({ fertig }) => {
  const [da, setDa] = useState(alleBeantwortet);
  useEffect(() => {
    const pruefen = () => setTimeout(() => setDa(alleBeantwortet()));
    document.addEventListener('submit', pruefen);
    return () => document.removeEventListener('submit', pruefen);
  }, []);
  useEffect(() => { if (da) fertig(); }, [da, fertig]);
  return <div aria-live="polite">{EINSPALTIG}{da
    ? <figure className="ebild">
      <PersonAB />
      <figcaption>Person A und Person B bekommen eine Stufe mehr Pflichtgefühl. B steht schon oben, wo kaum noch Platz ist: ein <Begriff id="deckeneffekt">Deckeneffekt</Begriff>. <span>Die Kurven sind mit den gerundeten Zahlen aus Aufgabe 2 gezeichnet, die Punkte stammen aus <code>predict()</code>.</span></figcaption>
    </figure>
    : <p className="hilfe-zeile">Noch verdeckt: Beantworte zuerst alle Fragen in Schritt 5 und drück <b>Prüfen</b>.</p>}</div>;
};

export const BAUSTEINE: Record<string, Baustein> = { AnfassenAnteile, AnfassenSKurve, Umgepolt, PersonAB: PersonABNachFragen };
