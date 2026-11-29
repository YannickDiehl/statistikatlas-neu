// Regler mit festen Stufen (input type=range): Beschriftung, angezeigter Wert, Textfassung für Bildschirmleser.
import { useId } from 'react';

/**
 * Ein Regler über `anzahl` feste Stellen (0 bis anzahl − 1). Tastatur, Touch und Bildschirmleser bringt das native
 * `input type=range` mit; unter 520 px steht der angezeigte Wert unter dem Regler.
 * @param anzeige    sichtbarer Wert neben dem Regler, z. B. `i => whole(N[i])`
 * @param wertText   Textfassung für Bildschirmleser (`aria-valuetext`), z. B. `i => `${N[i]} Befragte je Gruppe``
 * @param gesperrt   nach dem Prüfen: Der Regler bleibt sichtbar stehen, lässt sich aber nicht mehr verstellen (auch nicht mit VoiceOver).
 */
export function Regler({ label, anzahl, index, setIndex, anzeige, wertText, gesperrt }: {
  label: string; anzahl: number; index: number; setIndex: (i: number) => void; anzeige: (i: number) => string; wertText: (i: number) => string;
  gesperrt?: boolean;
}) {
  const id = useId();
  return <div className="af-regler">
    <label htmlFor={id}>{label}</label>
    <input type="range" id={id} min={0} max={anzahl - 1} step={1} value={index}
      aria-valuetext={wertText(index)} disabled={gesperrt} onChange={e => setIndex(Number(e.target.value))} />
    <output htmlFor={id}>{anzeige(index)}</output>
  </div>;
}
