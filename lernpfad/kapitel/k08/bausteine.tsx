// Kapitel 8: React-Bausteine in den Aufgaben und die Antwortprüfung des Kapitels (Kursplan 26.11.2026).
// AlphaWithout mit der echten Korrelationsmatrix und dem Mustersatz (Übung 4) und BeforeAfter (Übung 1) zeigen Lösungen von Fragen.
// Sie stehen darum in einem Schritt nach „Ergebnis festhalten“ und lassen sich erst aufklappen, wenn die Fragen richtig sind.
// MinValid (Übung 3) ist ein konstruiertes Beispiel und steht direkt im Schritt.
// AnfassenIndex (Aufgabe 1, Schritt 1), AnfassenReihe (Aufgabe 2, Schritt 1), AnfassenUmpolen (Übung 1, Schritt 2): siehe anfassen.tsx.
import { useEffect, useState, type ReactNode } from 'react';
import { AnfassenIndex, AnfassenReihe, AnfassenUmpolen } from './anfassen';
import type { Baustein } from '../../react/typen';
import { verdict } from '@atlas/chapter/s08/Checks';
import { PA_COR, PA_IDS, PA_REL, QUESTIONS, type S8Question } from '@atlas/chapter/s08/content';
import { de } from '@atlas/chapter/s08/figures/kit';
import { MinValid } from '@atlas/chapter/s08/figures/Theme1';
import { AlphaWithout } from '@atlas/chapter/s08/figures/Theme2';
import { BeforeAfter } from '@atlas/chapter/s08/figures/Theme3';
import '@atlas/chapter/s08/s08.css';

/** Die Baustein-Wurzel ist ein .chapter-Raster mit Seitenspalte; volle Breite über beide Spalten. */
const VOLL = { gridColumn: '1 / -1' } as const;

/** Gespeicherte Antworten der Seite. Die Engine legt sie unter k08-fokus-v1 ab, mit Speicher-Version aus meta.json als Zusatz (k08-fokus-v1-2). */
function antworten(): Record<string, string> {
  const speicher = (window as unknown as { KMETA?: { speicher?: string } }).KMETA?.speicher;
  try { return JSON.parse(localStorage.getItem('k08-fokus-v1' + (speicher ? '-' + speicher : '')) || '{}').antwort || {}; } catch { return {}; }
}
/** Gespeicherte Antworten, neu gelesen nach jedem Prüfen (die Engine speichert beim Absenden des Formulars). */
function useAntworten(): Record<string, string> {
  const [a, setA] = useState(antworten);
  useEffect(() => {
    const neu = () => setTimeout(() => setA(antworten()));
    document.addEventListener('submit', neu);
    document.addEventListener('lernpfad:antworten', neu);
    return () => { document.removeEventListener('submit', neu); document.removeEventListener('lernpfad:antworten', neu); };
  }, []);
  return a;
}
const alleRichtig = (fragen: S8Question[], a: Record<string, string>) => fragen.every(q => verdict(q, a[q.id]).result === 'right');

/**
 * Ein Bild, das Lösungen zeigt: gesperrt, bis alle `fragen` richtig sind; danach auf Klick, der den Schritt als erledigt meldet.
 * `extra` (etwa der Mustersatz) erscheint im aufgeklappten Teil nur, wenn auch `extraFragen` richtig sind.
 */
function Nachher({ fertig, was, fragen, wo, children, extra, extraFragen = [], extraHinweis = '' }: {
  fertig: () => void; was: string; fragen: S8Question[]; wo: string; children: ReactNode;
  extra?: ReactNode; extraFragen?: S8Question[]; extraHinweis?: string;
}) {
  const a = useAntworten();
  const [offen, setOffen] = useState(false);
  if (!alleRichtig(fragen, a)) {
    return <div style={VOLL}><p className="s-text" style={{ margin: 0 }}>{`Aufklappen kannst du das hier, sobald ${wo} alle Fragen richtig sind. Es zeigt Antworten.`}</p></div>;
  }
  return <div style={VOLL}>
    <button type="button" className="knopf hell" aria-expanded={offen} onClick={() => { setOffen(o => !o); fertig(); }}>
      {offen ? `${was} verbergen` : `${was} zeigen`}
    </button>
    {offen ? <div style={{ marginTop: 10 }}>{children}
      {extra ? (alleRichtig(extraFragen, a) ? extra : <p className="s-text" style={{ margin: '12px 0 0' }}>{extraHinweis}</p>) : null}
    </div> : null}
  </div>;
}

/** Mustersatz für den Bericht über den Populismus-Index: enthält Lösungen (n aus A1, α aus A2), darum nur nach dem Prüfen. */
function MusterBericht() {
  return <div style={{ marginTop: 12 }}>
    <p style={{ margin: 0 }}><b>Mustersatz für den Bericht:</b></p>
    <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
      <li>Der Populismus-Index ist der Mittelwert der sieben Aussagen pa29 bis pa35.</li>
      <li>Ein niedriger Wert heißt mehr Zustimmung, also eher populistisch, denn 1 steht für „stimme voll zu“.</li>
      <li>Einen Wert bekommt, wer mindestens fünf der sieben beantwortet hat (n = 3.595, ungewichtet).</li>
      <li>Cronbachs α ist 0,833 (gut). Ohne pa29 stiege α nur auf 0,842.</li>
    </ul>
    <p style={{ margin: '6px 0 0' }}>Ob pa29 bleibt, begründest du am Inhalt. Streichst du sie, nennst du das mit Grund und berichtest α ohne sie.</p>
  </div>;
}

/** Die echte Korrelationsmatrix der sieben Populismus-Aussagen (Zahlen rechts oben wie in Aufgabe 2, Felder nach r getönt). Zeigt die Antwort von a2b. */
function PaMatrix() {
  const d2 = (x: number) => de(x, 2);
  return <div style={{ marginTop: 14 }}>
    <p style={{ margin: '0 0 6px' }}><b>Die Korrelationsmatrix der sieben Aussagen</b>, wie in Aufgabe 2, Teil 3 und 4, jetzt mit den echten Befragten:</p>
    <div className="k8-tabelle-rahmen">
      <table className="daten k8-pamatrix">
        <caption>Korrelationen r der sieben Populismus-Aussagen. ALLBUS 2023, ungewichtet, n = 3.427.</caption>
        <thead><tr><th scope="col">Aussage</th>{PA_IDS.map(p => <th key={p} scope="col">{p}</th>)}</tr></thead>
        <tbody>{PA_COR.map((row, i) => <tr key={PA_IDS[i]}><th scope="row">{PA_IDS[i]}</th>
          {row.map((r, j) => <td key={j} style={j > i ? { background: `rgba(44,108,168,${(0.06 + 0.45 * r).toFixed(2)})` } : undefined}>{j > i ? d2(r) : j === i ? '1' : ''}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p style={{ margin: '6px 0 0' }}>{`Die Zahlen von pa29 (ihre Zeile rechts oben) sind die kleinsten (${d2(Math.min(...PA_COR[0].slice(1)))} bis ${d2(Math.max(...PA_COR[0].slice(1)))}); die übrigen Paare liegen meist um 0,4 bis 0,5. Darum ist die Trennschärfe von pa29 mit ${de(PA_REL.corrected[0], 3)} die schwächste.`}</p>
  </div>;
}

export const BAUSTEINE: Record<string, Baustein> = {
  AnfassenIndex,
  AnfassenReihe,
  AnfassenUmpolen,
  MinValid: () => <div style={VOLL}><MinValid /></div>,
  AlphaOhne: ({ fertig }) => <Nachher fertig={fertig} was="Bilder und Mustersatz" fragen={QUESTIONS.a2} wo="in Aufgabe 2 und in Schritt 4 dieser Übung"
    extra={<MusterBericht />} extraFragen={QUESTIONS.a1.filter(q => ['a1a', 'a1b'].includes(q.id))}
    extraHinweis="Der Mustersatz erscheint hier, sobald auch in Übung 3 die Zahlen richtig sind. Er nennt n aus Übung 3."><AlphaWithout /><PaMatrix /></Nachher>,
  VorherNachher: ({ fertig }) => <Nachher fertig={fertig} was="Bild" fragen={QUESTIONS.a3} wo="in Schritt 6"><BeforeAfter /></Nachher>,
};

/**
 * Antwortprüfung von Sitzung 8 (Checks.tsx): erst das Ziel, dann eine zweite richtige Möglichkeit (alsoRight),
 * dann die eigenen Rückmeldungen zu bekannten Fehlantworten (special), sonst der Hinweis.
 */
export function PRUEFEN(q: S8Question, input: string | undefined): { result: 'open' | 'right' | 'wrong'; text: string } {
  return verdict(q, input);
}
