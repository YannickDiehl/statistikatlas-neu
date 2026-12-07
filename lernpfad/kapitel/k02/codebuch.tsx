// Kapitel 2: ein Codebuch als Tabelle, aufgebaut wie die Ausgabe von codebook() im Lernjournal und im Viewer von RStudio
// (28.11.2026; mariposa 0.7.4, mit 0.7.5 unverändert): Titel „Codebook: …“, darunter die Zeile „… observations | … variables …“, dann je Variable eine Zeile
// mit den Spalten ID, Name, Type, Label, Values, Value Labels und Freq. Die gültigen Codes stehen untereinander, darunter nach einem
// Trennstrich kursiv die fehlenden Werte. Genutzt im Teil zum Anfassen (Codebuch des Beispiels, ohne Freq.) und in Verstehen (pa02a).
// Barrierefrei: echte Tabelle mit Beschriftung und scope-Köpfen; vor den fehlenden Werten sagt ein unsichtbarer Text „fehlende Werte“.
// Die Tabelle scrollt bei 390 px in ihrem eigenen Rahmen, nicht die Seite. Schmal (≤ 520 px) fallen ID und Type weg und das Label
// steht unter dem Namen (k2-cb-neben, k2-cb-label-unter; jeweils nur eine Fassung sichtbar, also auch nur eine für Screenreader),
// damit Values und Value Labels möglichst ohne Verschieben zu sehen sind; ein Satz unter der Tabelle sagt das.
import type { ReactNode } from 'react';
import './codebuch.css';

/** Eine Variable, so wie codebook() sie zeigt. Codes aufsteigend; `bereich` statt einer Liste, wenn R nur „von - bis“ zeigt. */
export type CbVariable = {
  id: number; name: string; typ: string; label: string;
  bereich?: string;
  werte: [number, string][];
  missing: [number, string][];
  /** Anzahl je gültigem Code und je fehlendem Code (nur mit Spalte Freq.). */
  freq?: number[]; freqMissing?: number[];
};

/** Zahl mit echtem Minuszeichen. */
const z = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Eine Zelle: oben die gültigen Einträge, dann der Trennstrich, darunter kursiv die fehlenden. */
function Spalte({ oben, unten }: { oben: ReactNode[]; unten: ReactNode[] }) {
  return <>
    {oben.map((t, i) => <span key={`o${i}`} className="k2-cb-zeile">{t}</span>)}
    {unten.length ? <>
      <span className="k2-cb-trenn" aria-hidden="true" />
      <span className="sr-only">fehlende Werte: </span>
      {unten.map((t, i) => <span key={`u${i}`} className="k2-cb-zeile k2-cb-fehlt">{t}</span>)}
    </> : null}
  </>;
}

export function CodebuchTabelle({ datensatz, info, variablen, mitFreq, beschreibung }: {
  datensatz: string; info: string; variablen: CbVariable[]; mitFreq: boolean; beschreibung: string;
}) {
  const leer = ' ';
  return <div className="k2-cb">
    <p className="k2-cb-titel">{`Codebook: ${datensatz}`}</p>
    <p className="k2-cb-info">{info}</p>
    <div className="k2-cb-rahmen" role="region" tabIndex={0} aria-label={`${beschreibung}, waagerecht verschiebbar`}>
      <table className="k2-cb-tab">
        <caption className="sr-only">{beschreibung}</caption>
        <thead><tr>
          {['ID', 'Name', 'Type', 'Label', 'Values', 'Value Labels', ...(mitFreq ? ['Freq.'] : [])].map(k =>
            <th key={k} scope="col" className={`k2-cb-th${k === 'Freq.' ? ' k2-cb-rechts' : ''}${['ID', 'Type', 'Label'].includes(k) ? ' k2-cb-neben' : ''}`}>{k === 'Name' ? <>Name<span className="k2-cb-label-unter"> und Label</span></> : k}</th>)}
        </tr></thead>
        <tbody>{variablen.map(v => {
          const codes = v.bereich ? [v.bereich] : v.werte.map(([c]) => z(c));
          const worte = v.bereich ? [leer] : v.werte.map(([, l]) => l);
          return <tr key={v.name}>
            <td className="k2-cb-td k2-cb-id k2-cb-neben">{v.id}</td>
            <th scope="row" className="k2-cb-td k2-cb-name">{v.name}<span className="k2-cb-label-unter">{v.label}</span></th>
            <td className="k2-cb-td k2-cb-neben"><span className="k2-cb-typ">{v.typ}</span></td>
            <td className="k2-cb-td k2-cb-label k2-cb-neben">{v.label}</td>
            <td className="k2-cb-td k2-cb-mono"><Spalte oben={codes} unten={v.missing.map(([c]) => z(c))} /></td>
            <td className="k2-cb-td"><Spalte oben={worte} unten={v.missing.map(([, l]) => l)} /></td>
            {mitFreq ? <td className="k2-cb-td k2-cb-rechts k2-cb-zahl">
              <Spalte oben={v.bereich ? [leer] : (v.freq ?? []).map(String)} unten={(v.freqMissing ?? []).map(String)} />
            </td> : null}
          </tr>;
        })}</tbody>
      </table>
    </div>
    <p className="k2-cb-schmal">Auf dem schmalen Bildschirm ohne die Spalten ID und Type, und das Label steht unter dem Namen. In R hat jede dieser Angaben eine eigene Spalte.</p>
  </div>;
}
