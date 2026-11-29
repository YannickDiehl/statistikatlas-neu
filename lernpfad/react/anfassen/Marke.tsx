// Ziehbare Marke in einem SVG („deine Schätzung“): Maus, Finger und Tastatur, mit Fokusring und Textfassung.
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { NativSchieber } from './Nativ';

const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** SVG-x-Koordinate eines Bildschirmpunkts, unabhängig davon, wie das SVG skaliert ist. */
function svgX(el: SVGGraphicsElement, clientX: number, clientY: number): number {
  const svg = el.ownerSVGElement, m = svg?.getScreenCTM();
  if (!svg || !m) return clientX;
  return new DOMPoint(clientX, clientY).matrixTransform(m.inverse()).x;
}

export type MarkeProps = {
  /** Aktueller Wert (in Einheiten der Skala, z. B. 1 bis 7). */
  wert: number;
  min: number;
  max: number;
  /** Schritt für Pfeiltasten und Runden beim Ziehen (Standard 0,1); Bild auf/ab gehen `grossSchritt` (Standard 0,5). */
  schritt?: number;
  grossSchritt?: number;
  /** Schritt, in dem VoiceOver auf iOS die Marke per Wischen verstellt (Standard `grossSchritt`). Wird die Marke geprüft,
   *  höchstens doppelt so groß wie die Toleranz wählen, sonst ist kein erlaubter Wert erreichbar. */
  vSchritt?: number;
  /** Skala: Wert → SVG-x und SVG-x → Wert. */
  x: (wert: number) => number;
  wertAusX: (x: number) => number;
  /** y der Dreiecksspitze; das Dreieck ist 17 hoch und zeigt nach oben. */
  y: number;
  /** Optional: y, ab dem die gestrichelte Linie zur Spitze läuft (etwa die Oberkante der Zeile). */
  linieVon?: number;
  /** Trefferfläche zum Ziehen und Tippen (z. B. die ganze Zeile). Ohne sie lässt sich die Marke nur mit der Tastatur bewegen. */
  ziel?: { x: number; y: number; breite: number; hoehe: number };
  /** `false`: Die Marke steht nur da (nicht fokussierbar, nicht ziehbar), etwa beim späteren Vergleich. */
  bearbeitbar: boolean;
  /** Name für Bildschirmleser, z. B. „Deine Schätzung für den Mittelwert, Gruppe A“. */
  label: string;
  /** Textfassung des Werts (`aria-valuetext`), z. B. `v => `Gruppe A: ${de(v, 1)}``. */
  wertText: (wert: number) => string;
  onWert?: (wert: number) => void;
};

/**
 * Eine Marke als Dreieck mit gestrichelter Linie, im SVG eines Kapitelbilds. Bearbeitbar trägt sie ein unsichtbares
 * natives `input type=range` (in einem `foreignObject` über dem Dreieck): Nur so kann VoiceOver auf iPhone und iPad sie
 * mit Wischen nach oben/unten verstellen (in Schritten von `grossSchritt`). Tastatur wie bei einem Slider:
 * Pfeiltasten ± `schritt`, Bild auf/ab ± `grossSchritt`, Pos1/Ende an die Grenzen; Ziehen und Tippen über `ziel`.
 * Das umgebende `<svg>` bekommt die Klasse `af-svg` und, solange gezogen werden kann, `zieht` (`touch-action: pan-y`:
 * senkrecht scrollt die Seite, waagerecht zieht die Marke) und `role="group"` mit einem `aria-label`.
 */
export function Marke({ wert, min, max, schritt = 0.1, grossSchritt = 0.5, vSchritt, x, wertAusX, y, linieVon, ziel, bearbeitbar, label, wertText, onWert }: MarkeProps) {
  const griff = useRef<HTMLInputElement>(null);
  const zieht = useRef(false);
  const [fokus, setFokus] = useState(false);
  const runden = (v: number) => klemmen(Math.round(v / schritt) * schritt, min, max);
  const setze = (v: number) => onWert?.(Number(runden(v).toFixed(6)));

  const runter = (e: PointerEvent<SVGRectElement>) => {
    if (!bearbeitbar) return;
    e.preventDefault();
    zieht.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setze(wertAusX(svgX(e.currentTarget, e.clientX, e.clientY)));
    griff.current?.focus({ preventScroll: true });
  };
  const bewegen = (e: PointerEvent<SVGRectElement>) => { if (zieht.current) setze(wertAusX(svgX(e.currentTarget, e.clientX, e.clientY))); };
  const los = () => { zieht.current = false; };
  const taste = (e: KeyboardEvent<HTMLInputElement>) => {
    const neu = ({ ArrowLeft: wert - schritt, ArrowDown: wert - schritt, ArrowRight: wert + schritt, ArrowUp: wert + schritt,
      PageDown: wert - grossSchritt, PageUp: wert + grossSchritt, Home: min, End: max } as Record<string, number>)[e.key];
    if (neu === undefined) return;
    e.preventDefault();
    setze(neu);
  };

  const cx = x(wert);
  return <g>
    {bearbeitbar && ziel ? <rect x={ziel.x} y={ziel.y} width={ziel.breite} height={ziel.hoehe} className="af-ziel"
      onPointerDown={runter} onPointerMove={bewegen} onPointerUp={los} onPointerCancel={los} /> : null}
    {linieVon !== undefined ? <line x1={cx} x2={cx} y1={linieVon} y2={y} className="af-du-linie" /> : null}
    <g className="af-griff" aria-hidden="true">
      {bearbeitbar && fokus ? <circle cx={cx} cy={y + 9} r={15} className="af-fokus" /> : null}
      <polygon points={`${cx},${y} ${cx - 9},${y + 17} ${cx + 9},${y + 17}`} className="af-du" />
    </g>
    {bearbeitbar ? <NativSchieber x={cx} y={y + 9} min={min} max={max} schritt={vSchritt ?? grossSchritt} wert={wert} label={label}
      wertText={wertText(wert)} onWert={setze} onKeyDown={taste} feldRef={griff}
      onFocus={() => setFokus(true)} onBlur={() => setFokus(false)} /> : null}
  </g>;
}
