// Unsichtbares natives `input type=range` in einem SVG: macht einen gezeichneten Griff für VoiceOver auf iPhone/iPad verstellbar.
import type { KeyboardEvent, Ref } from 'react';

/**
 * Ein `input type=range` in einem `foreignObject` über dem gezeichneten Griff, unsichtbar und ohne Zeigerereignisse
 * (Ziehen bleibt Sache des Bilds). Nur ein natives Feld lässt sich mit VoiceOver auf iOS per Wischen hoch/runter
 * verstellen; `role="slider"` an einem SVG-Element reicht dafür nicht. VoiceOver geht in Schritten von `schritt`,
 * die Tastatur übernimmt `onKeyDown` des Kapitels (es muss `preventDefault()` rufen, sonst springt der native Wert mit).
 * Der gezeichnete Griff bekommt `aria-hidden`; den Fokusring zeichnet das Kapitel über `onFocus`/`onBlur`.
 * @param tabbar `false` nimmt das Feld aus der Tab-Reihenfolge (etwa die zweite Richtung eines ziehbaren Punkts);
 *               Bildschirmleser erreichen es trotzdem.
 */
export function NativSchieber({ x, y, groesse = 30, min, max, schritt, wert, label, wertText, onWert, onKeyDown, onFocus, onBlur, feldRef, tabbar = true, senkrecht = false }: {
  x: number; y: number; groesse?: number; min: number; max: number; schritt: number; wert: number;
  label: string; wertText: string; onWert: (v: number) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void; onFocus?: () => void; onBlur?: () => void;
  feldRef?: Ref<HTMLInputElement>; tabbar?: boolean; senkrecht?: boolean;
}) {
  return <foreignObject x={x - groesse / 2} y={y - groesse / 2} width={groesse} height={groesse} className="af-nativ">
    <input ref={feldRef} type="range" min={min} max={max} step={schritt} value={wert}
      aria-label={label} aria-valuetext={wertText} aria-orientation={senkrecht ? 'vertical' : undefined}
      tabIndex={tabbar ? undefined : -1}
      onChange={e => onWert(Number(e.target.value))} onKeyDown={onKeyDown} onFocus={onFocus} onBlur={onBlur} />
  </foreignObject>;
}
