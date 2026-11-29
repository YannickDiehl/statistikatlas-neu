// Das Band: um einen Mittelwert (K04 Standardabweichung), um den Unterschied (K07 Standardfehler), um die Gerade (K09).
// Ein wiederkehrendes Bild (Plan 2026-11-26, §3.1 Nr. 4): Überall dieselbe Form, eigene Bänder gestrichelt, Lösung gefüllt.
// Beide Teile sind SVG-Stücke für das Bild eines Kapitels; die Skala (`x`) bringt das Kapitel mit (1 bis 7, 0 bis 10, Punkte …).
import { Marke } from './Marke';

type Skala = { x: (wert: number) => number };

/** Grenzen des Bands, auf `klemme` beschnitten (etwa die Enden der Achse). */
function raender(mitte: number, halb: number, klemme?: [number, number]): [number, number] {
  return klemme ? [Math.max(klemme[0], mitte - halb), Math.min(klemme[1], mitte + halb)] : [mitte - halb, mitte + halb];
}

/**
 * Ein fertiges Band `mitte ± halb` als Rechteck von `oben` bis `unten`, etwa die Lösung nach dem Prüfen.
 * @param klasse z. B. `af-band a` (Gruppenfarbe a) oder `af-zug-band` (Band auf der Punkte-Achse); `af-erscheint` blendet ein.
 */
export function Band({ x, mitte, halb, oben, unten, klemme, klasse }: Skala & {
  mitte: number; halb: number; oben: number; unten: number; klemme?: [number, number]; klasse: string;
}) {
  const [l, r] = raender(mitte, halb, klemme);
  return <rect x={x(l)} width={x(r) - x(l)} y={oben} height={unten - oben} className={klasse} />;
}

/**
 * Ein eigenes Band `mitte ± halb` (gestrichelt, `af-dein-band`) mit einer Marke am rechten Rand: Die Studierenden ziehen
 * die halbe Breite. Die Marke sitzt unter `unten` (Dreieck 17 hoch, Platz von etwa 25 px einplanen).
 * Tastatur: Pfeile ± `schritt`, Bild auf/ab ± `grossSchritt`; VoiceOver in Schritten von `vSchritt` (höchstens doppelt so groß
 * wie die Toleranz der Prüfung). `wertText` bekommt die halbe Breite und liefert die Textfassung (`aria-valuetext`).
 * @param bis       Ende der Achse: Die Marke geht höchstens bis `min(bis, mitte + maxHalb)`, die Trefferfläche bis `bis`.
 * @param minHalb   kleinste halbe Breite (Standard 0,1).
 * @param maxHalb   größte halbe Breite (Standard 3,5).
 * @param linieVon  Beginn der gestrichelten Linie zur Marke (Standard `oben`).
 * @param zielOben, zielHoehe  Trefferfläche zum Ziehen und Tippen (Standard: von `oben` bis 26 px unter `unten`).
 * @param onHalb    neue halbe Breite (Wert der Marke minus Mitte, ungerundet).
 * @param rechteck  `false`: nur die Marke; das gestrichelte Rechteck zeichnet das Kapitel selbst mit
 *                  `<Band klasse="af-dein-band" …/>`, etwa unter den Punkten statt darüber.
 */
export function BandMarke({ x, wertAusX, mitte, halb, oben, unten, bis, klemme, minHalb = 0.1, maxHalb = 3.5, schritt, grossSchritt, vSchritt,
  linieVon = oben, zielOben = oben, zielHoehe = unten - oben + 26, bearbeitbar, label, wertText, onHalb, rechteck = true }: Skala & {
  wertAusX: (px: number) => number; mitte: number; halb: number; oben: number; unten: number; bis: number; klemme?: [number, number];
  minHalb?: number; maxHalb?: number; schritt?: number; grossSchritt?: number; vSchritt?: number;
  linieVon?: number; zielOben?: number; zielHoehe?: number;
  bearbeitbar: boolean; label: string; wertText: (halb: number) => string; onHalb?: (halb: number) => void; rechteck?: boolean;
}) {
  return <>
    {rechteck ? <Band x={x} mitte={mitte} halb={halb} oben={oben} unten={unten} klemme={klemme} klasse="af-dein-band" /> : null}
    <Marke wert={mitte + halb} min={mitte + minHalb} max={Math.min(bis, mitte + maxHalb)} schritt={schritt} grossSchritt={grossSchritt} vSchritt={vSchritt}
      x={x} wertAusX={wertAusX} y={unten + 5} linieVon={linieVon}
      ziel={{ x: x(mitte), y: zielOben, breite: x(bis) + 8 - x(mitte), hoehe: zielHoehe }} bearbeitbar={bearbeitbar}
      label={label} wertText={v => wertText(v - mitte)} onWert={v => onHalb?.(v - mitte)} />
  </>;
}
