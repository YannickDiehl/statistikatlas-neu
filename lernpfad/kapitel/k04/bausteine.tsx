// Kapitel 4: „Verfahren zum Anfassen“ in den Aufgaben (Design docs/entwicklung/spezifikationen/2026-11-25-lernpfad-anfassen-design.md,
// Kursplan docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.6). Jeder Teil ist eine Aufgabe: einzeichnen, ziehen,
// einstellen oder auswählen, dann Prüfen; nach dem 1. Fehlversuch ein Tipp, nach dem 2. „Zeig es mir“. Erst danach die Erklärung.
//  - Aufgabe 2 (Kern), Schritt 2 „Box und Band“: am Alter aller Befragten Median, Quartile (die Box), Mittelwert und das Band, in dem
//    etwa zwei von drei liegen (die Standardabweichung). Die Faustregel steht im Auftrag. Danach das Lehrbuch-Bild: Histogramm,
//    darunter Box und Band, mit dem eigenen Band gestrichelt daneben. Teil 5 „Box oder Band?“ an der Dauer der Arbeitslosigkeit (dw19):
//    Was ändert sich stärker, wenn die 24 längsten wegfallen?
//  - Aufgabe 1 (Kern), Schritt 4 „Eine Grafik Schicht für Schicht“ (29.11.2026, .superpowers/sdd/k04-grafik/auftrag.md): aus der alten
//    Durchklick-Fassung `Layers` (src/chapter/s04/ReadR.tsx) wird eine Aufgabe. Drei Teile an der Lebenszufriedenheit ls01 (LS01, nicht hs01:
//    deren höchster Balken ist die Antwort von a1d): Zuordnung (welche Zeile legt die Fläche mit der x-Achse an?), Geometrie mit Plus statt
//    Pipe, ein Baustein mehr (coord_flip legt die Balken quer). Danach steht neben jeder Code-Zeile ihr Baustein: die Grammar of Graphics.
//    Drei statt fünf Teile: Mit „Box und Band“ sind es im Kern so 8 Teile zum Anfassen (Budget, regeln.md); Pipe gegen Plus steckt in Teil 2,
//    die Beschriftung (labs) steht in Teil 3 schon da (bekannt aus Schritt 3).
//  - Übung 2, Schritt 2 (Histogramm): die Verteilung des Alters skizzieren (Festlegung), dann höchste Säulen, vollste Klasse,
//    Klassenbreite und Form als Aufgaben, zum Schluss Vergleich mit der Skizze und das Lehrbuch-Histogramm.
//  - Übung 4 „Zwei von drei, 95 von 100“: über pa01 eine Glockenkurve legen (Mitte und Breite), dann das Band verdoppeln.
// Daten: nur Häufigkeiten je Wert (AGE, DW19_WERTE/DW19_ANZAHL, PA01) und Kennwerte daraus. Keine Frage des Kapitels fragt nach dem
// Alter, nach dw19 oder pa01 (Rätselbild D steht in Übung 1, also davor): Keine Sperre nötig. Die Fragen von Aufgabe 2 (Median, SD je
// Erhebungsweg) nennt das Element nicht.
// Gerüst, Aufgaben, Marke, Band, Regler, Breite und Prüfungen aus dem Baukasten lernpfad/react/anfassen/ (README dort).
// Zahlen: src/chapter/s04/content.ts, geprüft in content.test.ts und sitzung04-zahlen.R. Nichts wird gespeichert.
import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import type { Baustein } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';
import {
  Band, BandMarke, Legende, Marke, NativSchieber, Regler, Stufen, normalDichte, pruefAnteilDrin, useBreite, useStatus, type Pruefung, type Stufe,
} from '@lernpfad/anfassen';
import {
  AGE, AGE_BOX, AGE_FROM, AGE_KENNWERTE, AGE_WERTE, DW19_ANZAHL, DW19_BOX, DW19_WERTE, LS01, LS01_N, NORMAL_ANTEILE, PA01, anteilImBandAus, kennwerteAus,
} from '@atlas/chapter/s04/content';
import { ageBins } from '@atlas/chapter/s04/figures/Histogram';
import { de, whole } from '@atlas/chapter/s04/figures/Bars';
import './anfassen.css';

/* ---------- Daten ---------- */

const AGE_TO = AGE_FROM + AGE.length - 1;
const N = AGE_BOX.n;
const ALTER = kennwerteAus(AGE_WERTE, AGE);
/** Klassenbreiten des Reglers (Klassen beginnen bei Vielfachen der Breite, wie boundary = 0). */
const BREITEN = [1, 2, 5, 10];
const JAHRZEHNTE = ageBins(10);
const anzahlJahre = (bis: (a: number) => boolean) => AGE.reduce((s, c, i) => s + (bis(AGE_FROM + i) ? c : 0), 0);
/** Prozent der Befragten jünger als ein Alter, gerundet. */
const juengerAls = (v: number) => Math.round(anzahlJahre(a => a < v) / N * 100);
/** Ohne Sehen (Stufe 2b): Anteile für die Textfassung der Marken, auf 5 gerundet, so grob, wie man eine Fläche im Bild abschätzt. */
const etwa = (prozent: number) => `etwa ${Math.round(prozent / 5) * 5} von 100 Befragten`;

/** „18 und 19 Jahre“, „20 bis 29 Jahre“, „54 Jahre“: Klassen am Rand enthalten nur die Jahre, die es gibt. */
function klassenText(von: number, b: number): string {
  const lo = Math.max(von, AGE_FROM), hi = Math.min(von + b - 1, AGE_TO);
  return lo === hi ? `${lo} Jahre` : hi === lo + 1 ? `${lo} und ${hi} Jahre` : `${lo} bis ${hi} Jahre`;
}
const breiteText = (b: number) => `${b} ${b === 1 ? 'Jahr' : 'Jahre'}`;
const vollste = (b: number) => ageBins(b).reduce((m, k) => (k.n > m.n ? k : m));
const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Bildschirmpunkt in SVG-Koordinaten, unabhängig davon, wie das SVG skaliert ist. */
function svgPunkt(el: SVGGraphicsElement, cx: number, cy: number) {
  const m = el.ownerSVGElement?.getScreenCTM();
  if (!m) return { x: cx, y: cy };
  const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

/** Runder Abstand für die y-Achse der Lehrbuch-Stufe. */
function schrittweite(max: number): number {
  const roh = max / 4, p = 10 ** Math.floor(Math.log10(roh));
  return [1, 2, 5, 10].map(f => f * p).find(s => s >= roh) ?? 10 * p;
}

/** Einfachwahl unter dem Bild (native Radios); nach dem Prüfen gesperrt, die eigene Wahl bleibt sichtbar. */
function Wahl<T extends string>({ name, frage, optionen, wert, setze, fertig, klasse }: {
  name: string; frage: string; optionen: [T, ReactNode][]; wert: T | null; setze: (v: T) => void; fertig: boolean; klasse?: string;
}) {
  return <fieldset className={`af-wahl${klasse ? ` ${klasse}` : ''}`} disabled={fertig}>
    <legend>{frage}</legend>
    {optionen.map(([v, text]) => <label key={v}><input type="radio" name={name} checked={wert === v} onChange={() => setze(v)} />{text}</label>)}
  </fieldset>;
}

/* ---------- Bild: Alter auf einer Achse von 10 bis 100 ---------- */

/** Senkrechte Linie mit Beschriftung oben; `anker`: Beschriftung rechts (start) oder links (end) der Linie statt mittig. */
type Linie = { wert: number; text: string; reihe: 0 | 1; art: 'median' | 'quartil' | 'mittel'; anker?: 'start' | 'end' };
type Skizze = { hoehen: number[]; bearbeitbar: boolean; setze?: (i: number, h: number) => void; ersetze?: (h: number[]) => void };
/** Eine ziehbare Marke unter den Säulen (Median, Quartil, Mittelwert); mehrere teilen sich die Trefferfläche, je bis zur Mitte zum Nachbarn. */
type AlterMarke = { wert: number; bearbeitbar: boolean; setze?: (v: number) => void; label: string; schritt?: number;
  /** Ohne Sehen: Zusatz zur Textfassung des Werts, etwa wie viele links der Marke stehen (was ein Sehender als Fläche sieht). */
  zusatz?: (v: number) => string };
type Ansicht = {
  /** Klassenbreite der Säulen in Jahren (1: eine Säule je Alter). */
  breite: number;
  /** Säulen aus Streifen, einer je Alter (Stufe „Klassen“). */
  streifen?: boolean;
  /** Zahl über jeder Säule. */
  zahlen?: boolean;
  /** Alter, an denen die Färbung wechselt (Mitte des Jahres): Hälften oder Viertel; nur bei Breite 1. */
  teile?: number[];
  /** Hervorgehobene Klasse (Beginn). */
  hervor?: number;
  linien?: Linie[];
  /** 1: Box von Q1 bis Q3 mit Median; 2: dazu die Whisker. */
  box?: 0 | 1 | 2;
  /** Band um den Mittelwert: die Lösung (± 1 SD, gefüllt), das eigene Band (gestrichelt) und ob es noch gezogen wird. */
  band?: { loesung: boolean; dein?: number; bearbeitbar?: boolean; setze?: (h: number) => void; zusatz?: (h: number) => string };
  /** Die eigene Skizze als Säulen (Stufe 1) oder, umgerechnet auf dieselbe Gesamtzahl, als Umriss über den Daten. */
  skizze?: Skizze;
  umriss?: number[];
  marken?: AlterMarke[];
  /** Lehrbuch: y-Achse mit Zahlen und Achsentitel. */
  lehrbuch?: boolean;
  /** Keine Daten (Skizze allein). */
  leer?: boolean;
};

const STUFEN_SKIZZE = 10;
const LINIE_KLASSE = { median: 'k4-median', quartil: 'af-quartil', mittel: 'af-mittel' } as const;

function AlterBild({ W, a }: { W: number; a: Ansicht }) {
  const [zieht, setZieht] = useState(false);
  // Höhen beim Aufsetzen: Wird aus der Berührung ein Rollen der Seite (pointercancel), kommen sie zurück.
  const [vorher, setVorher] = useState<number[] | null>(null);
  const [fokus, setFokus] = useState(-1);
  if (W < 120) return null;
  const pl = a.lehrbuch ? 50 : 16, pr = 16, inner = W - pl - pr;
  const x = (v: number) => pl + (v - 10) / 90 * inner;
  const ausX = (px: number) => 10 + (px - pl) / inner * 90;
  /** Werte (Alter, Mittelwert, Bandränder) in der Mitte ihres Jahres: Die Säule für 54 steht von 54 bis 55. */
  const xv = (v: number) => x(v + 0.5);
  const wertAusX = (px: number) => ausX(px) - 0.5;
  const schmal = W < 440;
  // Beschriftungen: zwei Reihen, wenn es Linien der Reihe 1 gibt (Quartile); sonst stehen alle in der unteren Reihe.
  // Im Lehrbuch steht oben links „Befragte“: Die Beschriftung bekommt dann eine eigene Zeile darüber.
  const zweiReihen = !!a.linien?.some(l => l.reihe === 1);
  const unterste = (l: Linie) => l.reihe === 1 || !zweiReihen;
  const kopf = a.linien?.length ? (zweiReihen ? 40 : 26) + (a.lehrbuch ? 14 : 0) : a.lehrbuch ? 26 : 10;
  const plotTop = kopf + (a.zahlen ? 14 : 0), plotH = schmal ? 130 : 160, base = plotTop + plotH;
  const markeH = a.marken?.length ? 30 : 0;
  const boxTop = base + markeH + 16, boxH = 26;
  const bandTop = (a.box ? boxTop + boxH + 12 : base + markeH + 16) + (a.band?.loesung && a.band.dein !== undefined ? 8 : 0), bandH = 22;
  const bandMarkeH = a.band?.bearbeitbar ? 28 : 0;
  /** Lösung und eigenes Band zugleich: das eigene eine Zeile tiefer, mit Beschriftung. */
  const deinTiefer = !!a.band?.loesung && a.band.dein !== undefined;
  const deinTop = deinTiefer ? bandTop + bandH + 18 : bandTop;
  const yAx = a.band ? deinTop + bandH + bandMarkeH + 10 : a.box ? boxTop + boxH + 14 : base + markeH;
  const H = yAx + 22 + (a.lehrbuch ? 20 : 0);

  const bins = ageBins(a.breite);
  const skizzeAnteile = a.umriss && a.umriss.some(h => h > 0) ? a.umriss.map(h => h / a.umriss!.reduce((s, v) => s + v, 0) * N) : null;
  const yMax = a.leer ? 1 : Math.max(...bins.map(k => k.n), ...(skizzeAnteile ?? [0]));
  const y = (n: number) => base - n / yMax * (plotH - 4);
  const ySkizze = (h: number) => base - h / STUFEN_SKIZZE * (plotH - 4);
  const tickW = (x(20) - x(10));

  // Säulen; bei Breite 1 mit Färbung nach Teilen (Hälften, Viertel), geteilt in der Mitte eines Jahres.
  const saeulen: ReactNode[] = [];
  if (!a.leer) bins.forEach(k => {
    const x0 = x(k.from), x1 = x(k.from + a.breite);
    if (a.streifen) {
      let kum = 0;
      for (let j = Math.max(k.from, AGE_FROM); j < Math.min(k.from + a.breite, AGE_TO + 1); j++) {
        const c = AGE[j - AGE_FROM];
        saeulen.push(<rect key={`${k.from}-${j}`} x={x0} width={x1 - x0} y={y(kum + c)} height={y(kum) - y(kum + c)} className={`af-streifen${j % 2 ? ' alt' : ''}`} />);
        kum += c;
      }
      saeulen.push(<rect key={`${k.from}-rahmen`} x={x0} width={x1 - x0} y={y(k.n)} height={base - y(k.n)} className="af-saeule-rahmen" />);
      return;
    }
    const mitteJahr = (alter: number) => alter + 0.5;
    const schnitte = (a.teile ?? []).map(mitteJahr).filter(c => c > k.from && c < k.from + a.breite);
    const grenzen = [k.from, ...schnitte, k.from + a.breite];
    for (let s = 0; s < grenzen.length - 1; s++) {
      const teil = (a.teile ?? []).filter(t => mitteJahr(t) <= grenzen[s]).length;
      saeulen.push(<rect key={`${k.from}-${s}`} x={x(grenzen[s])} width={x(grenzen[s + 1]) - x(grenzen[s])} y={y(k.n)} height={base - y(k.n)}
        className={a.teile ? `af-teil t${teil % 2}${a.breite === 1 ? ' fein' : ''}` : `af-saeule${a.breite === 1 ? ' fein' : ''}${a.hervor === k.from ? ' hervor' : ''}`} />);
    }
  });

  // y-Achse nur im Lehrbuch
  const yTicks: number[] = [];
  if (a.lehrbuch) { const st = schrittweite(yMax); for (let t = 0; t <= yMax; t += st) yTicks.push(t); }

  const skizze = a.skizze;
  const zeichnen = (e: PointerEvent<SVGRectElement>) => {
    if (!skizze?.bearbeitbar) return;
    const p = svgPunkt(e.currentTarget, e.clientX, e.clientY);
    const i = Math.floor((p.x - x(10)) / tickW);
    if (i < 0 || i >= JAHRZEHNTE.length) return;
    skizze.setze?.(i, klemmen(Math.round((base - p.y) / (plotH - 4) * STUFEN_SKIZZE), 0, STUFEN_SKIZZE));
  };
  const taste = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (!skizze?.bearbeitbar) return;
    const h = skizze.hoehen[i];
    const neu = ({ ArrowUp: h + 1, ArrowRight: h + 1, ArrowDown: h - 1, ArrowLeft: h - 1, PageUp: h + 3, PageDown: h - 3, Home: 0, End: STUFEN_SKIZZE } as Record<string, number>)[e.key];
    if (neu === undefined) return;
    e.preventDefault();
    skizze.setze?.(i, klemmen(neu, 0, STUFEN_SKIZZE));
  };
  const marken = a.marken ?? [];
  const markenAktiv = marken.some(m => m.bearbeitbar);
  const interaktiv = !!skizze?.bearbeitbar || markenAktiv || !!a.band?.bearbeitbar;
  const unten = a.band ? bandTop + bandH : a.box ? boxTop + boxH : base;
  const labelX = (px: number, breite: number) => klemmen(px, pl + breite / 2, W - pr - breite / 2);
  // Trefferflächen mehrerer Marken: je bis zur Mitte zwischen zwei Nachbarn.
  const zielL = (i: number) => (i <= 0 ? pl - 8 : (xv(marken[i - 1].wert) + xv(marken[i].wert)) / 2);
  const zielR = (i: number) => (i >= marken.length - 1 ? W - pr + 8 : (xv(marken[i].wert) + xv(marken[i + 1].wert)) / 2);

  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}
    className={`af-svg${skizze?.bearbeitbar ? ' zeichnet' : ''}${markenAktiv || a.band?.bearbeitbar ? ' zieht' : ''}`}
    {...(interaktiv
      ? { role: 'group', 'aria-label': skizze?.bearbeitbar ? 'Deine Skizze: neun Säulen, eine je Jahrzehnt' : a.band?.bearbeitbar ? 'Den Rand deines Bands einzeichnen' : 'Marken einzeichnen' }
      : { 'aria-hidden': true, focusable: false })}>
    {/* Hilfslinien je Jahrzehnt */}
    {[20, 30, 40, 50, 60, 70, 80, 90].map(v => <line key={v} x1={x(v)} x2={x(v)} y1={plotTop - 2} y2={base} className="af-gitter" />)}
    {yTicks.map(t => <g key={t}>
      <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} className="af-gitter" />
      <text x={pl - 6} y={y(t) + 4} textAnchor="end" className="af-text klein">{whole(t)}</text>
    </g>)}
    {a.lehrbuch ? <text x={4} y={plotTop - (a.linien?.length ? 2 : 12)} className="af-text fett">Befragte</text> : null}
    {saeulen}
    {/* Skizze als Säulen (bearbeitbar) */}
    {skizze ? JAHRZEHNTE.map((k, i) => {
      const x0 = x(k.from), x1 = x(k.from + 10), h = skizze.hoehen[i], yt = ySkizze(h);
      return <g key={k.from}>
        <rect x={x0 + 1} width={x1 - x0 - 2} y={plotTop} height={plotH} className="af-skizze-feld" />
        {h > 0 ? <rect x={x0 + 1} width={x1 - x0 - 2} y={yt} height={base - yt} className="af-skizze af-erscheint" /> : null}
        <g className="af-griff" aria-hidden="true">
          {skizze.bearbeitbar && fokus === i ? <rect x={x0 - 1} width={x1 - x0 + 2} y={plotTop - 3} height={plotH + 6} rx={4} className="af-fokus" /> : null}
          <line x1={x0 + 4} x2={x1 - 4} y1={yt} y2={yt} className="af-skizze-griff" />
        </g>
        {/* Ohne Sehen (Stufe 2b): je Säule ein natives senkrechtes Feld, damit VoiceOver auf dem iPad sie per Wischen hoch/runter verstellt. */}
        {skizze.bearbeitbar ? <NativSchieber x={(x0 + x1) / 2} y={yt} groesse={Math.min(30, x1 - x0 - 2)} min={0} max={STUFEN_SKIZZE} schritt={1} wert={h} senkrecht
          label={`Säule ${klassenText(k.from, 10)}`} wertText={`${klassenText(k.from, 10)}: Höhe ${h} von ${STUFEN_SKIZZE}`}
          onWert={v => skizze.setze?.(i, klemmen(v, 0, STUFEN_SKIZZE))} onKeyDown={taste(i)} onFocus={() => setFokus(i)} onBlur={() => setFokus(-1)} /> : null}
      </g>;
    }) : null}
    {/* Skizze als Umriss über den Daten, auf dieselbe Gesamtzahl umgerechnet */}
    {skizzeAnteile ? JAHRZEHNTE.map((k, i) => skizzeAnteile[i] > 0
      ? <rect key={k.from} x={x(k.from) + 2} width={x(k.from + 10) - x(k.from) - 4} y={y(skizzeAnteile[i])} height={base - y(skizzeAnteile[i])} className="af-skizze-umriss af-erscheint" />
      : <line key={k.from} x1={x(k.from) + 2} x2={x(k.from + 10) - 2} y1={base - 1} y2={base - 1} className="af-skizze-umriss" />) : null}
    <line x1={x(10)} x2={x(100)} y1={base} y2={base} className="af-grundlinie" />
    {a.zahlen && !a.leer ? bins.map(k => tickW * a.breite / 10 >= 26
      ? <text key={k.from} x={(x(k.from) + x(k.from + a.breite)) / 2} y={y(k.n) - 4} textAnchor="middle" className="af-text klein">{whole(k.n)}</text> : null) : null}
    {/* Median, Quartile, Mittelwert: senkrechte Linien mit Beschriftung oben */}
    {a.linien?.map(l => <g key={l.text} className="af-erscheint">
      <line x1={xv(l.wert)} x2={xv(l.wert)} y1={kopf - (unterste(l) ? 8 : 22)} y2={unten} className={LINIE_KLASSE[l.art]} />
      <text x={l.anker === 'start' ? xv(l.wert) + 5 : l.anker === 'end' ? xv(l.wert) - 5 : labelX(xv(l.wert), l.text.length * 7.2)} y={unterste(l) ? kopf - 12 : kopf - 26}
        textAnchor={l.anker ?? 'middle'} className="af-text fett">{l.text}</text>
    </g>)}
    {/* Boxplot unter dem Histogramm */}
    {a.box ? <g className="af-erscheint">
      <rect x={xv(AGE_BOX.q1)} width={xv(AGE_BOX.q3) - xv(AGE_BOX.q1)} y={boxTop} height={boxH} className="af-box" />
      <line x1={xv(AGE_BOX.median)} x2={xv(AGE_BOX.median)} y1={boxTop - 3} y2={boxTop + boxH + 3} className="k4-median" />
      {a.box === 2 ? <g className="af-erscheint">
        <line x1={xv(AGE_BOX.lo)} x2={xv(AGE_BOX.q1)} y1={boxTop + boxH / 2} y2={boxTop + boxH / 2} className="af-whisker" />
        <line x1={xv(AGE_BOX.q3)} x2={xv(AGE_BOX.hi)} y1={boxTop + boxH / 2} y2={boxTop + boxH / 2} className="af-whisker" />
        <line x1={xv(AGE_BOX.lo)} x2={xv(AGE_BOX.lo)} y1={boxTop + 6} y2={boxTop + boxH - 6} className="af-whisker" />
        <line x1={xv(AGE_BOX.hi)} x2={xv(AGE_BOX.hi)} y1={boxTop + 6} y2={boxTop + boxH - 6} className="af-whisker" />
      </g> : null}
    </g> : null}
    {/* Band um den Mittelwert: Lösung gefüllt, eigenes Band gestrichelt mit Marke am rechten Rand */}
    {a.band?.loesung ? <Band x={xv} mitte={ALTER.mean} halb={ALTER.sd} oben={bandTop} unten={bandTop + bandH} klasse="af-band a af-erscheint" /> : null}
    {a.band?.dein !== undefined && !a.band.bearbeitbar ? <>
      {deinTiefer ? <><text x={pl} y={bandTop - 4} className="af-text fett">± 1 Standardabweichung</text><text x={pl} y={deinTop - 4} className="af-text fett">dein Band</text></> : null}
      <Band x={xv} mitte={ALTER.mean} halb={a.band.dein} oben={deinTop} unten={deinTop + bandH} klemme={[AGE_FROM - 0.5, AGE_TO + 0.5]} klasse="af-dein-band" />
    </> : null}
    {a.band?.bearbeitbar && a.band.dein !== undefined ? <BandMarke x={xv} wertAusX={wertAusX} mitte={ALTER.mean} halb={a.band.dein} oben={bandTop} unten={bandTop + bandH}
      bis={AGE_TO} klemme={[AGE_FROM - 0.5, AGE_TO + 0.5]} minHalb={1} maxHalb={45} schritt={0.5} grossSchritt={5} vSchritt={1} linieVon={bandTop}
      zielOben={bandTop - 6} zielHoehe={bandH + 32} bearbeitbar label="Rechter Rand deines Bands um den Mittelwert"
      wertText={h => `Band bis ${de(h, 1)} Jahre vom Mittelwert${a.band!.zusatz ? `; ${a.band!.zusatz(h)}` : ''}`} onHalb={h => a.band!.setze?.(h)} /> : null}
    {/* Marken: deine Schätzungen */}
    {marken.map((m, i) => <Marke key={m.label} wert={m.wert} min={AGE_FROM} max={AGE_TO} schritt={m.schritt ?? 1} grossSchritt={5} vSchritt={m.schritt ?? 1}
      x={xv} wertAusX={wertAusX} y={base + 5} linieVon={plotTop}
      ziel={{ x: zielL(i), y: plotTop, breite: zielR(i) - zielL(i), hoehe: plotH + markeH }} bearbeitbar={m.bearbeitbar}
      label={m.label} wertText={v => `${de(v, (m.schritt ?? 1) < 1 ? 1 : 0)} Jahre${m.zusatz ? `; ${m.zusatz(v)}` : ''}`} onWert={v => m.setze?.(v)} />)}
    {/* Zeichenfläche der Skizze: zuoberst, damit Ziehen über alle Säulen geht */}
    {skizze?.bearbeitbar ? <rect x={x(10)} y={plotTop - 4} width={x(100) - x(10)} height={plotH + 8} className="af-zeichenflaeche"
      onPointerDown={e => {
        // Maus: wie bisher. Finger: kein preventDefault, damit senkrechtes Wischen die Seite rollt (touch-action: pan-y);
        // Tippen setzt die Säule, waagerechtes Ziehen zeichnet über mehrere Säulen.
        if (e.pointerType === 'mouse') e.preventDefault();
        setVorher([...skizze.hoehen]);
        e.currentTarget.setPointerCapture(e.pointerId); setZieht(true); zeichnen(e);
      }}
      onPointerMove={e => { if (zieht) zeichnen(e); }}
      onPointerUp={() => { setZieht(false); setVorher(null); }}
      onPointerCancel={() => { setZieht(false); if (vorher) skizze.ersetze?.(vorher); setVorher(null); }} /> : null}
    <line x1={x(10)} x2={x(100)} y1={yAx} y2={yAx} className="af-achsenlinie" />
    {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(v => <text key={v} x={x(v)} y={yAx + 17} textAnchor="middle" className="af-text">{String(v)}</text>)}
    {a.lehrbuch ? <text x={(x(10) + x(100)) / 2} y={yAx + 36} textAnchor="middle" className="af-text fett">Alter in Jahren</text> : null}
  </svg>;
}

/* ---------- Legenden ---------- */

const zSaeule = <rect x={3} y={3} width={16} height={12} className="af-saeule" />;
const zSkizze = <><rect x={3} y={5} width={16} height={10} className="af-skizze" /><line x1={4} x2={18} y1={5} y2={5} className="af-skizze-griff" /></>;
const zUmriss = <rect x={3} y={3} width={16} height={12} className="af-skizze-umriss" />;
const zMedian = <line x1={11} x2={11} y1={1} y2={15} className="k4-median" />;
const zMittel = <line x1={11} x2={11} y1={1} y2={15} className="af-mittel" />;
const zQuartil = <line x1={11} x2={11} y1={1} y2={15} className="af-quartil" />;
const zBox = <><rect x={4} y={3} width={14} height={10} className="af-box" /><line x1={10} x2={10} y1={2} y2={14} className="k4-median" /></>;
const zWhisker = <><line x1={1} x2={21} y1={8} y2={8} className="af-whisker" /><line x1={1.5} x2={1.5} y1={4} y2={12} className="af-whisker" /><line x1={20.5} x2={20.5} y1={4} y2={12} className="af-whisker" /></>;
const zBand = <rect x={1} y={3} width={20} height={10} className="af-band a" />;
const zDeinBand = <rect x={1} y={3} width={20} height={10} className="af-dein-band" />;
const zDu = <polygon points="11,1 3,15 19,15" className="af-du" />;
const zTeile = <><rect x={2} y={3} width={8} height={12} className="af-teil t0" /><rect x={12} y={3} width={8} height={12} className="af-teil t1" /></>;
const zKurve = (k: string) => <path d="M1,15 C7,15 7,2 11,2 C15,2 15,15 21,15" className={k} />;

/* ---------- Aufgabe 1: eine Grafik Schicht für Schicht (Grammar of Graphics) ---------- */

const G = { ZUORDNUNG: 0, GEOMETRIE: 1, KOORDINATEN: 2 };
/** Wahl je Teil: Code-Zeilen; die richtige steht nicht immer an derselben Stelle. */
const G_WAHL: [string, string][][] = [
  [['geom', 'geom_bar()'], ['aes', 'ggplot(aes(x = ls01))'], ['labs', 'labs(x = "ls01")']],
  [['pipe', '%>% geom_bar()'], ['labs', '+ labs(title = "Lebenszufriedenheit")'], ['plus', '+ geom_bar()']],
  [['facet', '+ facet_wrap(~ mode)'], ['flip', '+ coord_flip()'], ['hist', '+ geom_histogram()']],
];
const G_RICHTIG = ['aes', 'plus', 'flip'];
const G_FRAGE = ['Welche Zeile legt die unterste Schicht an?', 'Welche Zeile zeichnet die Balken?', 'Welche Schicht legt die Balken quer?'];
/** Rückmeldung je falscher Wahl: was diese Zeile täte, ohne die richtige zu nennen. */
const G_FALSCH: Record<string, string>[] = [
  { geom: 'geom_bar() zeichnet Balken, aber worauf? Noch gibt es keine Fläche, und R weiß nicht, welche Variable es zählen soll.',
    labs: 'labs() schreibt nur einen Text an eine Achse. Eine Fläche legt es nicht an, und welche Variable auf die Achse kommt, legt es auch nicht fest.' },
  { pipe: 'Ab ggplot() arbeitest du an einem Bild, nicht mehr am Datensatz. Mit diesem Zeichen meldet R einen Fehler: „`mapping` must be created by `aes()`“.',
    labs: 'labs() beschriftet nur. Gesucht ist die Schicht, die die Antworten als Form zeichnet.' },
  { facet: 'facet_wrap(~ mode) teilt die Grafik in Felder, eins je Erhebungsweg. Die Balken stünden dann in drei Feldern, aber weiter aufrecht.',
    hist: 'geom_histogram() legt eine zweite Geometrie darüber, Säulen ohne Lücken. Aufrecht stünden sie trotzdem.' },
];
const LS_MAX = Math.max(...LS01);
const LS_TITEL = 'ALLGEMEINE LEBENSZUFRIEDENHEIT';
const LS_UNTERSCHRIFT = `ALLBUS 2023, n = ${whole(LS01_N)}, ungewichtet`;

/** Die Leinwand nach dem Stand des Codes: 0 leer, 1 Fläche mit x-Achse, 2 Balken, 3 mit Titel und Bildunterschrift; `quer`: coord_flip().
 *  Wie ggplot2 sie zeichnet (graue Fläche, weiße Rasterlinien, Achsentitel aus dem Wertelabel); die Textfassung steht in `Stufe.bild`. */
function Leinwand({ W, s, quer }: { W: number; s: 0 | 1 | 2 | 3; quer: boolean }) {
  if (W < 120) return null;
  const balken = s >= 2, titel = s >= 3;
  // Quer braucht mehr Höhe: Der gedrehte Achsentitel steht dann links neben den elf Balken.
  const H = Math.round(klemmen(W * 0.62, 200, 280)) + (quer ? 60 : 0);
  if (s === 0) return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <rect x={8} y={8} width={W - 16} height={H - 16} rx={6} className="k4-leer" />
    <text x={W / 2} y={H / 2 + 4} textAnchor="middle" className="af-text">noch leer</text>
  </svg>;
  // Ränder: links Zahlen und gedrehter Achsentitel, unten Zahlen, Achsentitel und (mit labs) die Bildunterschrift.
  const pl = balken || quer ? 54 : 14, pr = 12, top = titel ? 34 : 12, pb = 40 + (titel ? 18 : 0);
  const x0 = pl, y0 = top, w = W - pl - pr, h = H - top - pb;
  /** Lage eines Werts 0 bis 10 entlang der Wert-Achse (ggplot erweitert den Bereich etwas über die Balken hinaus). */
  const anteil = (v: number) => (v + 0.7) / 11.4;
  const zahl = (n: number) => n / (LS_MAX * 1.06);
  const breite = 0.9 / 11.4;
  const WERTE = [0, 2.5, 5, 7.5, 10], ANZAHL = [0, 500, 1000, 1500];
  const gedreht = (x: number, y: number, text: string, groesse?: number) =>
    <text x={x} y={y} transform={`rotate(-90 ${x} ${y})`} textAnchor="middle" className="af-text klein" style={groesse ? { fontSize: groesse } : undefined}>{text}</text>;
  const titelGroesse = Math.min(10.5, h / (LS_TITEL.length * 0.68));
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <rect x={x0} y={y0} width={w} height={h} className="k4-flaeche af-erscheint" />
    {quer ? <>
      {WERTE.map(v => { const y = y0 + h - anteil(v) * h; return <g key={v}>
        <line x1={x0} x2={x0 + w} y1={y} y2={y} className="k4-raster" />
        <text x={x0 - 6} y={y + 4} textAnchor="end" className="af-text klein">{String(v)}</text>
      </g>; })}
      {ANZAHL.map(n => { const x = x0 + zahl(n) * w; return <g key={n}>
        <line x1={x} x2={x} y1={y0} y2={y0 + h} className="k4-raster" />
        <text x={x} y={y0 + h + 14} textAnchor="middle" className="af-text klein">{String(n)}</text>
      </g>; })}
      {LS01.map((n, v) => <rect key={v} x={x0} y={y0 + h - anteil(v) * h - breite * h / 2} width={zahl(n) * w} height={breite * h} className="k4-balken af-erscheint" />)}
      <text x={x0 + w / 2} y={y0 + h + 30} textAnchor="middle" className="af-text klein">count</text>
      {gedreht(14, y0 + h / 2, LS_TITEL, titelGroesse)}
    </> : <>
      {WERTE.map(v => { const x = x0 + anteil(v) * w; return <g key={v}>
        <line x1={x} x2={x} y1={y0} y2={y0 + h} className="k4-raster" />
        <text x={x} y={y0 + h + 14} textAnchor="middle" className="af-text klein">{String(v)}</text>
      </g>; })}
      {balken ? ANZAHL.map(n => { const y = y0 + h - zahl(n) * h; return <g key={n}>
        <line x1={x0} x2={x0 + w} y1={y} y2={y} className="k4-raster" />
        <text x={x0 - 6} y={y + 4} textAnchor="end" className="af-text klein">{String(n)}</text>
      </g>; }) : null}
      {balken ? LS01.map((n, v) => <rect key={v} x={x0 + anteil(v) * w - breite * w / 2} y={y0 + h - zahl(n) * h} width={breite * w} height={zahl(n) * h} className="k4-balken af-erscheint" />) : null}
      <text x={x0 + w / 2} y={y0 + h + 30} textAnchor="middle" className="af-text klein">{LS_TITEL}</text>
      {balken ? gedreht(14, y0 + h / 2, 'count') : null}
    </>}
    {titel ? <>
      <text x={x0} y={20} className="af-text fett">Lebenszufriedenheit</text>
      <text x={W - pr} y={H - 6} textAnchor="end" className="af-text klein">{LS_UNTERSCHRIFT}</text>
    </> : null}
  </svg>;
}

type CodeZeile = { code: string; baustein?: string; neu?: boolean } | 'luecke';

function Schichten() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [wahl, setWahl] = useState<Record<number, string | null>>({});
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const waehle = (i: number) => (v: string) => setWahl(w => ({ ...w, [i]: v }));
  const pruef = (i: number) => (): Pruefung => {
    const w = wahl[i];
    if (!w) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Zeile unter dem Bild.' };
    return w === G_RICHTIG[i] ? { ok: true } : { ok: false, hinweis: G_FALSCH[i][w] };
  };
  const gezeigt = 'So sieht es richtig aus: Die passende Zeile steht jetzt im Code, ihre Schicht auf der Leinwand. Deine Wahl bleibt darunter markiert.';

  // Stand des Codes und der Leinwand: was gelöst (oder gezeigt) ist, steht da; die Beschriftung ist in Teil 3 vorgegeben.
  const zuordnung = stufe > G.ZUORDNUNG || fertig(G.ZUORDNUNG);
  const geometrie = stufe > G.GEOMETRIE || fertig(G.GEOMETRIE);
  const beschriftung = stufe >= G.KOORDINATEN;
  const quer = stufe === G.KOORDINATEN && fertig(G.KOORDINATEN);
  const s: 0 | 1 | 2 | 3 = beschriftung ? 3 : geometrie ? 2 : zuordnung ? 1 : 0;
  const plus = (weiter: boolean) => (weiter ? ' +' : '');
  const zeilen: CodeZeile[] = [
    { code: 'allbus %>%', baustein: zuordnung ? 'Daten' : undefined },
    { code: '  drop_na(ls01) %>%' },
    zuordnung ? { code: `  ggplot(aes(x = ls01))${plus(geometrie)}`, baustein: 'Zuordnung', neu: stufe === G.ZUORDNUNG } : 'luecke',
    ...(stufe >= G.GEOMETRIE ? [geometrie ? { code: `  geom_bar()${plus(beschriftung)}`, baustein: 'Geometrie', neu: stufe === G.GEOMETRIE } : 'luecke' as const] : []),
    ...(beschriftung ? [
      { code: '  labs(title = "Lebenszufriedenheit",', baustein: 'Beschriftung' },
      { code: `       caption = "${LS_UNTERSCHRIFT}")${plus(quer)}` },
      quer ? { code: '  coord_flip()', baustein: 'Koordinaten', neu: true } : 'luecke' as const,
    ] : []),
  ];

  const stufen: Stufe[] = [
    { titel: 'Die Zuordnung',
      aufgabe: {
        auftrag: <>Die Leinwand ist noch leer. Welche Zeile legt die unterste Schicht an: eine Fläche mit der x-Achse für die Lebenszufriedenheit <code>ls01</code> (0 bis 10)?</>,
        pruefen: pruef(G.ZUORDNUNG),
        hilfe: 'Die unterste Schicht braucht zweierlei: eine Fläche und die Angabe, welche Variable auf welche Achse kommt. Welche Zeile sagt beides?',
        gezeigt,
      },
      satz: <><code>ggplot()</code> legt die Fläche an. <code>aes(x = ls01)</code> ist die <Begriff id="aesthetic">Zuordnung</Begriff>: Sie sagt, welche Variable wohin kommt, hier <code>ls01</code> auf die x-Achse.</>,
      zahlen: 'Gezeichnet ist noch nichts: Die Zuordnung legt nur die Achse fest. Den Achsentitel nimmt R aus der Beschriftung der Variable im Datensatz.',
      bild: zuordnung
        ? `die unterste Schicht der Leinwand, eine graue Fläche: unten die x-Achse mit 0, 2.5, 5, 7.5 und 10 und dem Achsentitel ${LS_TITEL}; noch keine Balken und keine y-Achse.`
        : 'eine leere Leinwand, noch ohne Schicht. Daneben der Code: allbus, dann drop_na(ls01), dann eine Lücke. Darunter drei Zeilen zur Wahl.' },
    { titel: 'Die Geometrie',
      aufgabe: {
        auftrag: 'Auf der Fläche fehlt noch die Form. Welche Zeile zeichnet die Antworten als Balken, und mit welchem Zeichen hängst du sie an?',
        pruefen: pruef(G.GEOMETRIE),
        hilfe: 'Prüf zwei Dinge: Welches Zeichen hängt ab ggplot() eine Schicht an? Und welche Funktion zeichnet eine Form?',
        gezeigt,
      },
      satz: <><code>geom_bar()</code> ist die <Begriff id="geometrie">Geometrie</Begriff>: die Form, in der gezeichnet wird. Das Plus heißt „noch eine Schicht drauf“; bis <code>ggplot()</code> reicht die Pipe die Daten weiter.</>,
      zahlen: <><code>geom_bar()</code> zählt die Personen je Antwort. Die Höhe eines Balkens ist ihre Zahl; darum heißt die y-Achse count.</>,
      bild: geometrie
        ? 'auf der Fläche elf dunkelgraue Balken, einer je Antwort von 0 bis 10; links die y-Achse count mit 0, 500, 1000 und 1500. Die Höhe jedes Balkens steht unter „Werte als Tabelle“.'
        : 'die graue Fläche mit der x-Achse für ls01, noch ohne Balken. Im Code fehlt nach ggplot(aes(x = ls01)) eine Schicht. Darunter drei Zeilen zur Wahl.' },
    { titel: 'Ein Baustein mehr',
      aufgabe: {
        auftrag: <>Die Beschriftung mit <code>labs()</code> kennst du aus Schritt 3; sie ist schon da. Jetzt sollen die Balken quer liegen, wie man es bei langen Antworttexten braucht. Daten, Zuordnung und Geometrie bleiben. Welche Schicht kommt dazu?</>,
        pruefen: pruef(G.KOORDINATEN),
        hilfe: 'Daten, Zuordnung und Geometrie bleiben, wie sie sind. Gesucht ist ein Baustein, der nur ändert, wie die Achsen liegen.',
        gezeigt,
      },
      satz: <>Das ist die <Begriff id="grammar-of-graphics">Grammar of Graphics</Begriff>: Daten, Zuordnung, Geometrie, dazu Beschriftung, Koordinaten und Felder. Ein Baustein mehr, und aus denselben Daten wird eine neue Grafik.</>,
      zahlen: <><code>coord_flip()</code> tauscht nur die Koordinaten, also wie die Achsen liegen. In Aufgabe 2 siehst du dieselben Bausteine wieder: andere Geometrien (Histogramm, Violine, Punkte), Felder je Erhebungsweg mit <code>facet_wrap()</code>, quer gelegt.</>,
      bild: quer
        ? 'dieselben elf Balken, jetzt quer: Die Antworten 0 bis 10 stehen links untereinander, die Balken wachsen nach rechts, unten die Achse count. Titel und Bildunterschrift bleiben. Im Code steht neben jeder Zeile ihr Baustein: Daten, Zuordnung, Geometrie, Beschriftung, Koordinaten.'
        : `die Balken wie in Teil 2, dazu oben der Titel Lebenszufriedenheit und unten rechts die Bildunterschrift ${LS_UNTERSCHRIFT}. Die Balken stehen aufrecht, die Antworten 0 bis 10 laufen waagrecht. Darunter drei Zeilen zur Wahl.` },
  ];
  const stand = JSON.stringify([stufe, wahl]);
  const titelId = `k4-code-${stufe}`;

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={() => setWahl({})} stand={stand}>
    <div className="k4-bau">
      <div className="k4-bau-code">
        <p className="k4-code-titel" id={titelId}>Dein Code</p>
        <ol className="k4-zeilen" aria-labelledby={titelId}>
          {zeilen.map((z, i) => z === 'luecke'
            ? <li key={i} className="k4-luecke">hier fehlt eine Zeile</li>
            : <li key={i} className={z.neu ? 'k4-neu af-erscheint' : undefined}>
              <code>{z.neu ? <span className="sr-only">neu: </span> : null}{z.code}</code>
              {z.baustein ? <span className="k4-baustein"><span className="sr-only">Baustein: </span>{z.baustein}</span> : null}
            </li>)}
        </ol>
      </div>
      <div className="k4-bau-bild af-bild" ref={ref}>
        <Leinwand W={Math.min(W, 520)} s={s} quer={quer} />
      </div>
    </div>
    <Wahl name={`k4-schicht-${stufe}`} klasse="k4-wahl" frage={G_FRAGE[stufe]} optionen={G_WAHL[stufe].map(([v, c]) => [v, <code key={v}>{c}</code>])}
      wert={wahl[stufe] ?? null} setze={waehle(stufe)} fertig={fertig(stufe)} />
    <p className="af-achse">{`Lebenszufriedenheit von 0 = ganz unzufrieden bis 10 = ganz zufrieden. ALLBUS 2023, ungewichtet, n = ${whole(LS01_N)}.`}</p>
    {geometrie ? <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>Lebenszufriedenheit: Personen je Antwort (die Höhe der Balken)</caption>
        <thead><tr><th scope="col">Antwort</th><th scope="col">Personen</th></tr></thead>
        <tbody>{LS01.map((n, v) => <tr key={v}><th scope="row">{v}</th><td>{whole(n)}</td></tr>)}</tbody>
      </table>
    </details> : null}
  </Stufen>;
}

/* ---------- Übung 2: ein Histogramm bauen ---------- */

// Seit der Gegenlesung: „Im Lehrbuch“ ist kein eigener Teil mehr, das Bild wird nach dem Prüfen von „Die Form“ zur Lehrbuch-Fassung;
// „Vergleichen“ ist eine Aufgabe gegen die eigene Skizze, „Die Klassenbreite“ eine echte Wahl (5 Jahre).
const S_SKIZZE = 0, S_JAHR = 1, S_KLASSEN = 2, S_BREITE = 3, S_FORM = 4, S_VERGLEICH = 5;
/** Skizze und Daten gelten als „etwa getroffen“, wenn der Anteil ab 70 höchstens so viele Prozentpunkte daneben liegt. */
const TOL_AB70 = 3;
type Treffer = 'ueber' | 'unter' | 'etwa';
/** Antwortmöglichkeiten der Wahl-Teile; die richtige kommt aus den Daten (content.test.ts prüft die Häufigkeiten). */
const HOCH: [string, string][] = [['20', 'zwischen 20 und 34'], ['50', 'zwischen 50 und 64'], ['75', 'zwischen 75 und 89']];
const KLASSEN_WAHL: [string, string][] = [30, 50, 70].map(v => [String(v), klassenText(v, 10)]);
const FORM_WAHL: [string, string][] = [35, vollste(5).from, 75].map(v => [String(v), klassenText(v, 5)]);

function Histogramm({ abSchritt, rSchritt }: { abSchritt: number; rSchritt: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [hoehen, setHoehen] = useState<number[]>(() => JAHRZEHNTE.map(() => 0));
  const [bi, setBi] = useState(0);
  const [wahl, setWahl] = useState<Record<number, string | null>>({});
  const [ref, W] = useBreite();
  const setze = (i: number, h: number) => setHoehen(alt => alt.map((v, k) => (k === i ? h : v)));
  const fertig = (i: number) => !!status[i];
  const waehle = (i: number) => (v: string) => setWahl(w => ({ ...w, [i]: v }));
  const vonVorn = () => { setHoehen(JAHRZEHNTE.map(() => 0)); setBi(0); setWahl({}); };

  const summe = hoehen.reduce((s, v) => s + v, 0);
  const oben = Math.max(...hoehen);
  const deineHoechsten = hoehen.map((h, i) => (h === oben ? klassenText(JAHRZEHNTE[i].from, 10) : '')).filter(Boolean);
  const datenHoechste = vollste(10);
  const ab70 = (anteile: number[]) => anteile.slice(JAHRZEHNTE.findIndex(k => k.from === 70)).reduce((s, v) => s + v, 0);
  const datenAb70 = ab70(JAHRZEHNTE.map(k => k.n)) / N * 100;
  const fuenf = vollste(5), breite = BREITEN[bi];
  const liste = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} und ${xs[xs.length - 1]}` : xs[0]);
  const pruefWahl = (i: number, richtig: string, falsch: string): Pruefung => {
    const w = wahl[i];
    if (!w) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter dem Bild.' };
    return w === richtig ? { ok: true } : { ok: false, hinweis: falsch };
  };
  const skizzeAb70 = summe > 0 ? ab70(hoehen) / summe * 100 : 0;
  const treffer: Treffer = Math.abs(skizzeAb70 - datenAb70) <= TOL_AB70 ? 'etwa' : skizzeAb70 > datenAb70 ? 'ueber' : 'unter';

  const stufen: Stufe[] = [
    { titel: 'Skizzieren',
      satz: <>Wie alt sind die Befragten im ALLBUS 2023? Skizziere die <Begriff id="verteilung">Verteilung</Begriff>: Zieh jede Säule so hoch, wie du es für dieses Jahrzehnt erwartest.</>,
      zahlen: <>Es zählt nur, wie hoch die Säulen im Vergleich zueinander sind; deine Skizze ist eine Festlegung, die du in Teil 6 neben die Daten legst. Befragt wurden Erwachsene ab 18: In die erste Säule fallen nur 18- und 19-Jährige.<span className="af-hilfe"> Tippe in jede Säule auf die Höhe, die du erwartest, oder zieh waagerecht darüber. Mit der Maus: klicken oder ziehen. Mit der Tastatur: Tab zu einer Säule, dann Pfeil hoch oder runter.</span></>,
      // Ohne die Höhen: Die Säulen sagen ihren Wert selbst (aria-valuetext).
      bild: 'neun Säulen, eine je Jahrzehnt von 10 bis 99 Jahren, zum Hochziehen.' },
    { titel: 'Jedes Alter eine Säule',
      aufgabe: {
        auftrag: <>Jetzt die Daten: Jede schmale Säule zählt, wie viele Befragte genau so alt sind, die <Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff> jedes Alters. Wo stehen die höchsten Säulen?</>,
        pruefen: () => pruefWahl(S_JAHR, '50', 'Schau noch einmal, wo die Säulen am höchsten sind. Die Zahlen unter der Achse helfen.'),
        hilfe: 'Such die Stelle, an der die Säulen insgesamt am höchsten stehen, nicht eine einzelne Spitze.',
      },
      satz: 'Die höchsten Säulen stehen zwischen 50 und 64. Von Jahr zu Jahr springen sie auf und ab: Mal sind in einem Jahrgang mehr befragt, mal weniger.',
      zahlen: `${whole(N)} Befragte von ${AGE_FROM} bis ${AGE_TO} Jahren, also ${AGE.length} Säulen.`,
      bild: `${AGE.length} schmale Säulen von ${AGE_FROM} bis ${AGE_TO} Jahren, unruhig auf und ab; darunter drei Antworten zur Wahl. Die Höhe jeder Säule steht unter „Werte als Tabelle“.` },
    { titel: 'Klassen',
      aufgabe: {
        auftrag: <>Jetzt sind je zehn Jahre zu einer <Begriff id="klasse">Klasse</Begriff> zusammengefasst: Die schmalen Säulen eines Jahrzehnts stapeln sich zu einer Säule. Welche Klasse ist die vollste?</>,
        pruefen: () => pruefWahl(S_KLASSEN, String(datenHoechste.from), 'Vergleich die Höhe der ganzen gestapelten Säulen, nicht die einzelnen Streifen darin.'),
        hilfe: 'Jeder Streifen ist ein Jahrgang; eine Säule zählt alle zehn Jahrgänge zusammen.',
      },
      satz: `Die vollste Klasse: ${klassenText(datenHoechste.from, 10)} mit ${whole(datenHoechste.n)} Befragten. Eine Säule steht jetzt für eine ganze Klasse, nicht für ein Alter.`,
      bild: fertig(S_KLASSEN)
        ? `neun Säulen, eine je Jahrzehnt, jede aus Streifen gestapelt, einem je Alter: ${JAHRZEHNTE.map(kl => `${klassenText(kl.from, 10)} ${whole(kl.n)}`).join(', ')}.`
        : 'neun Säulen, eine je Jahrzehnt, jede aus Streifen gestapelt, einem je Alter; darunter drei Klassen zur Wahl. Die Höhe jeder Säule steht unter „Werte als Tabelle“.' },
    { titel: 'Die Klassenbreite',
      aufgabe: {
        auftrag: 'Wie breit die Klassen sind, legst du selbst fest. Schieb den Regler: Bei welcher Klassenbreite springen die Säulen nicht mehr von Jahrgang zu Jahrgang auf und ab, aber du siehst noch, dass der Hügel ab 75 deutlich abfällt? Stell sie ein und prüf.',
        pruefen: () => (breite === 5 ? { ok: true }
          : { ok: false, hinweis: breite === 10 ? 'Bei 10 fällt alles von 70 bis 79 in eine Säule: Wo der Hügel abfällt, siehst du nicht mehr.' : `Bei ${breiteText(breite)} springen die Säulen noch von Klasse zu Klasse auf und ab.` }),
        hilfe: 'Schau bei jeder Breite auf zwei Dinge: Springt fast jede Säule anders hoch als ihre Nachbarin? Und stehen 70 bis 74 und 75 bis 79 noch in getrennten Säulen?',
      },
      satz: 'Bei fünf Jahren ist das Auf und Ab von Jahrgang zu Jahrgang weg. Es bleiben nur breite Formen: ein Tal bei 45 bis 49 und der Abfall ab 75. Breitere Klassen glätten mehr, schmalere zeigen mehr Zufall; es sind immer dieselben Menschen, nur anders sortiert.',
      zahlen: `In R heißt die Klassenbreite binwidth; du stellst sie in Schritt ${rSchritt} ein.`,
      bild: 'Säulen in der eingestellten Klassenbreite; die Zeile unter dem Regler nennt die Zahl der Klassen. „Werte als Tabelle“ zeigt die Säulen der eingestellten Breite: Klasse für Klasse die Zahl der Befragten.' },
    { titel: 'Die Form',
      aufgabe: {
        auftrag: <>Bei fünf Jahren liest du die Form. Wo steht die höchste Säule, der <Begriff id="modus">Modus</Begriff> wie im Balkendiagramm?</>,
        pruefen: () => pruefWahl(S_FORM, String(fuenf.from), 'Vergleich die drei Klassen im Bild: Welche Säule ist am höchsten?'),
        hilfe: 'Jede Säule umfasst jetzt fünf Jahre; die Zahlen unter der Achse stehen alle zehn Jahre.',
      },
      satz: <>Am höchsten ist die Klasse {klassenText(fuenf.from, 5)} ({whole(fuenf.n)} Befragte); ab 75 fällt der Hügel deutlich ab. So zeigen Lehrbücher ein <Begriff id="histogramm">Histogramm</Begriff>: Säulen ohne Lücken und Achsen für Alter und Anzahl.</>,
      zahlen: 'Die Säulen stehen ohne Lücken, weil die Klassen lückenlos aneinandergrenzen. Innen ist jede Säule flach: Wie sich die Befragten in einer Klasse verteilen, zeigt sie nicht, und Breite und Beginn der Klassen hat jemand gewählt. Im Balkendiagramm stehen die Balken mit Abstand, weil jede Ausprägung für sich steht.',
      bild: fertig(S_FORM) ? `Lehrbuch-Histogramm mit Klassen von fünf Jahren, Säulen ohne Lücken, die Klasse ${klassenText(fuenf.from, 5)} hervorgehoben; x-Achse Alter in Jahren, y-Achse Zahl der Befragten.` : 'Säulen in Klassen von fünf Jahren; darunter drei Klassen zur Wahl. Die Höhe jeder Säule steht unter „Werte als Tabelle“.' },
    { titel: 'Vergleichen',
      ...(summe > 0 ? { aufgabe: {
        auftrag: 'Leg deine Skizze neben die Daten. Wie viele Befragte sind 70 oder älter: Hast du sie in deiner Skizze überschätzt, unterschätzt oder etwa getroffen?',
        pruefen: () => pruefWahl(S_VERGLEICH, treffer, 'Vergleich die Zeile „70 Jahre oder älter“ unter dem Bild: deine Skizze gegen die Daten.'),
        hilfe: `Rechne den Abstand der beiden Prozentzahlen aus. „Etwa getroffen“ heißt: höchstens ${TOL_AB70} Prozentpunkte daneben.`,
      } } : {}),
      satz: summe === 0
        ? 'Du hast keine Säule hochgezogen. Geh zurück zu Teil 1, wenn du deine Erwartung neben die Daten legen willst.'
        : `${treffer === 'etwa' ? 'Gut geschätzt' : treffer === 'unter' ? 'Unterschätzt' : 'Überschätzt'}: ${de(skizzeAb70, 0)} % in deiner Skizze, ${de(datenAb70, 0)} % in den Daten. Deine höchste Säule: ${liste(deineHoechsten)}; in den Daten ${klassenText(datenHoechste.from, 10)}.`,
      zahlen: <>Ab Schritt {abSchritt} zeichnest du so ein Histogramm für die Bearbeitungsdauer.</>,
      bild: summe === 0 ? 'die Daten als Säulen je Jahrzehnt.' : 'die Daten als Säulen je Jahrzehnt, deine Skizze als gestrichelter Umriss darüber, auf dieselbe Gesamtzahl umgerechnet; darunter drei Antworten zur Wahl.' },
  ];

  const ansicht: Ansicht =
    stufe === S_SKIZZE ? { breite: 10, leer: true, skizze: { hoehen, bearbeitbar: true, setze, ersetze: setHoehen } }
    : stufe === S_JAHR ? { breite: 1 }
    : stufe === S_KLASSEN ? { breite: 10, streifen: true, zahlen: fertig(S_KLASSEN) }
    : stufe === S_BREITE ? { breite }
    : stufe === S_FORM ? (fertig(S_FORM) ? { breite: 5, lehrbuch: true, hervor: fuenf.from } : { breite: 5 })
    : { breite: 10, zahlen: true, umriss: hoehen };
  const tabelleBreite = stufe === S_BREITE ? breite : ansicht.breite;
  // „Werte als Tabelle“ ist die Textfassung der Säulen (Stufe 2b, 28.11.2026): Sie steht auch vor dem Prüfen da, mit genau den Zahlen,
  // die ein Sehender als Säulenhöhen sieht, ohne die richtige Klasse zu markieren. Vorher war sie bis zum Prüfen zu; ohne Sehen
  // ließen sich die Wahlen dann nur raten. Bei der Klassenbreite folgt sie dem Regler.
  const wahlTeil: [[string, string][], string] | null =
    stufe === S_JAHR ? [HOCH, 'Wo stehen die höchsten Säulen?'] : stufe === S_KLASSEN ? [KLASSEN_WAHL, 'Welche Klasse ist die vollste?'] : stufe === S_FORM ? [FORM_WAHL, 'Welche Klasse ist die höchste?']
    : stufe === S_VERGLEICH && summe > 0 ? [[['ueber', 'überschätzt'], ['unter', 'unterschätzt'], ['etwa', `etwa getroffen (höchstens ${TOL_AB70} Prozentpunkte daneben)`]], 'Die Befragten ab 70: in deiner Skizze …'] : null;
  const stand = JSON.stringify([stufe, bi, wahl]);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      <AlterBild W={Math.min(W, 680)} a={ansicht} />
    </div>
    <p className="af-achse">{stufe === S_SKIZZE ? 'Alter in Jahren, eine Säule je Jahrzehnt.' : `Alter der Befragten in Jahren. ALLBUS 2023, ungewichtet, n = ${whole(N)}.`}</p>
    {wahlTeil ? <Wahl name={`k4-hist-${stufe}`} frage={wahlTeil[1]} optionen={wahlTeil[0]} wert={wahl[stufe] ?? null} setze={waehle(stufe)} fertig={fertig(stufe)} /> : null}
    <Legende eintraege={[
      stufe === S_SKIZZE && [zSkizze, 'deine Skizze'],
      stufe === S_JAHR && [zSaeule, 'Befragte je Alter'],
      stufe === S_KLASSEN && [<><rect x={3} y={2} width={16} height={6} className="af-streifen" /><rect x={3} y={8} width={16} height={6} className="af-streifen alt" /></>, 'ein Streifen: die Befragten eines Alters'],
      (stufe === S_BREITE || stufe === S_VERGLEICH || stufe === S_FORM) && [zSaeule, 'Befragte je Klasse'],
      stufe === S_FORM && fertig(S_FORM) && [<rect x={3} y={3} width={16} height={12} className="af-saeule hervor" />, 'die höchste Klasse'],
      stufe === S_VERGLEICH && summe > 0 && [zUmriss, 'deine Skizze, umgerechnet'],
    ]} />
    {stufe === S_VERGLEICH && summe > 0 ? <p className="af-zahlen af-rechnung">{`70 Jahre oder älter: deine Skizze ${de(skizzeAb70, 0)} %, die Daten ${de(datenAb70, 0)} %.`}</p> : null}
    {stufe === S_BREITE ? <>
      <Regler label="Klassenbreite" anzahl={BREITEN.length} index={bi} setIndex={setBi}
        anzeige={i => breiteText(BREITEN[i])} wertText={i => `Klassen von ${breiteText(BREITEN[i])}`} />
      <p className="af-zahlen af-rechnung" aria-live="polite">{`Klassenbreite ${breiteText(breite)}: ${ageBins(breite).length} Klassen.`}</p>
    </> : null}
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      {stufe === S_SKIZZE
        ? <table className="daten">
          <caption>Deine Skizze: Höhe je Jahrzehnt (0 bis 10)</caption>
          <thead><tr><th scope="col">Alter</th><th scope="col">Höhe</th></tr></thead>
          <tbody>{JAHRZEHNTE.map((kl, i) => <tr key={kl.from}><th scope="row">{klassenText(kl.from, 10)}</th><td>{hoehen[i]}</td></tr>)}</tbody>
        </table>
        : <table className="daten">
          <caption>{`Befragte je Klasse, Klassenbreite ${breiteText(tabelleBreite)}`}</caption>
          <thead><tr><th scope="col">Alter</th><th scope="col">Befragte</th>{stufe === S_VERGLEICH && summe > 0 ? <><th scope="col">Anteil</th><th scope="col">deine Skizze</th></> : null}</tr></thead>
          <tbody>{ageBins(tabelleBreite).map((kl, i) => <tr key={kl.from}><th scope="row">{klassenText(kl.from, tabelleBreite)}</th><td>{whole(kl.n)}</td>
            {stufe === S_VERGLEICH && summe > 0 ? <><td>{`${de(kl.n / N * 100, 0)} %`}</td><td>{`${de(hoehen[i] / summe * 100, 0)} %`}</td></> : null}</tr>)}</tbody>
        </table>}
    </details>
  </Stufen>;
}

/* ---------- Aufgabe 2: Box und Band ---------- */

const B = { MEDIAN: 0, QUARTILE: 1, MITTEL: 2, BAND: 3, SCHIEF: 4 };
const { q1: Q1, median: MD, q3: Q3, lo: LO, hi: HI } = AGE_BOX;
const IQR = Q3 - Q1;
/** Toleranzen in Jahren; die Marken gehen in Schritten von 1 (Mittelwert 0,5), VoiceOver ebenso. */
const TOL_MEDIAN = 2, TOL_QUARTIL = 3, TOL_MITTEL = 2;
/** „Etwa zwei von drei“ im Band: 58 bis 75 von 100 (beim Alter halbe Breiten von 17 bis 22,5 Jahren; content.test.ts). */
const BAND_MIN = 0.58, BAND_MAX = 0.75;
const imAlterBand = (h: number) => anteilImBandAus(AGE_WERTE, AGE, ALTER.mean, h);
type Schief = 'box' | 'band' | 'gleich';
const START = { median: 30, quart: [24, 86], mittel: 80, halb: 5 };

function BoxUndBand() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [median, setMedian] = useState(START.median);
  const [quart, setQuart] = useState(START.quart);
  const [mittel, setMittel] = useState(START.mittel);
  const [halb, setHalb] = useState(START.halb);
  const [schief, setSchief] = useState<Schief | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const vorbei = (i: number) => fertig(i) || stufe > i;
  const vonVorn = () => { setMedian(START.median); setQuart(START.quart); setMittel(START.mittel); setHalb(START.halb); setSchief(null); };
  const juenger = anzahlJahre(a => a < MD), aelter = anzahlJahre(a => a > MD), gleich = N - juenger - aelter;
  const seite = (d: number) => (d > 0 ? 'rechts' : 'links');
  const setzeQuart = (i: number) => (w: number) => setQuart(alt => alt.map((v, k) => (k === i ? w : v)));

  const stufen: Stufe[] = [
    { titel: 'Der Median',
      aufgabe: {
        auftrag: <>Jede Säule zählt die Befragten eines Alters, von 18 bis 99. Zieh die Marke auf den <Begriff id="median">Median</Begriff>: Links und rechts sollen gleich viele Befragte stehen.<span className="af-hilfe"> Ziehen mit Maus oder Finger; mit der Tastatur Tab zur Marke, dann Pfeiltasten.</span></>,
        pruefen: () => (Math.abs(median - MD) <= TOL_MEDIAN ? { ok: true }
          : { ok: false, hinweis: `Links deiner Marke stehen ${juengerAls(median)} von 100 Befragten. Deine Marke liegt zu weit ${seite(median - MD)}.` }),
        hilfe: 'Die hohen Säulen in der Mitte zählen viel mehr als die niedrigen ganz rechts. Such die Stelle, an der die Säulen in zwei gleich große Flächen zerfallen.',
      },
      satz: `Der Median teilt die Befragten in zwei gleich große Hälften: Die eine ist ${MD} oder jünger, die andere ${MD} oder älter.`,
      zahlen: `Jünger als ${MD} sind ${whole(juenger)} Befragte, älter als ${MD} sind ${whole(aelter)}; die übrigen ${whole(gleich)} sind genau ${MD}. Deine Marke: ${median} Jahre.`,
      bild: 'eine schmale Säule je Alter von 18 bis 99, die höchsten zwischen 50 und 64; darunter eine Marke für den Median. Beim Verstellen sagt die Marke, wie viele Befragte etwa links von ihr stehen. Nach dem Prüfen sind die beiden Hälften verschieden gefärbt, getrennt durch einen Strich beim Median.' },
    { titel: 'Quartile und Box',
      aufgabe: {
        auftrag: <>Die <Begriff id="quartil">Quartile</Begriff> teilen jede Hälfte noch einmal. Zieh die linke Marke dorthin, wo das jüngste Viertel endet, und die rechte dorthin, wo das älteste Viertel beginnt.</>,
        pruefen: () => {
          const [l, r] = [...quart].sort((u, v) => u - v);
          const okL = Math.abs(l - Q1) <= TOL_QUARTIL, okR = Math.abs(r - Q3) <= TOL_QUARTIL;
          if (okL && okR) return { ok: true };
          return { ok: false, hinweis: [
            okL ? '' : `Links deiner linken Marke stehen ${juengerAls(l)} von 100 Befragten; gesucht ist ein Viertel.`,
            okR ? '' : `Rechts deiner rechten Marke stehen ${100 - juengerAls(r + 1)} von 100; gesucht ist ein Viertel.`,
          ].filter(Boolean).join(' ') };
        },
        hilfe: 'Ein Viertel heißt 25 von 100. Fang am linken Rand an und schau, wo etwa ein Viertel der Säulenfläche liegt; am rechten Rand genauso.',
      },
      satz: <>Zwischen den Quartilen steht die Box: die mittlere Hälfte der Befragten. Ihre Länge heißt <Begriff id="interquartilsabstand">Interquartilsabstand</Begriff>.</>,
      zahlen: `Q1 = ${Q1}, Median ${MD}, Q3 = ${Q3}: Die Box ist ${Q3} − ${Q1} = ${IQR} Jahre lang. Die Whisker links und rechts reichen hier bis zum jüngsten (${LO}) und ältesten Befragten (${HI}).`,
      bild: 'die Säulen mit dem Median-Strich, darunter zwei Marken für die Quartile. Die linke sagt, wie viele Befragte etwa links von ihr stehen, die rechte, wie viele rechts. Nach dem Prüfen vier abwechselnd gefärbte Viertel und unter den Säulen die Box mit Whiskern.' },
    { titel: 'Der Mittelwert',
      aufgabe: {
        auftrag: <>Den <Begriff id="mittelwert">Mittelwert</Begriff> kennst du aus Sitzung 3: der Schwerpunkt, an dem die Säulen im Gleichgewicht wären. Zieh die Marke dorthin.</>,
        pruefen: () => (Math.abs(mittel - ALTER.mean) <= TOL_MITTEL ? { ok: true } : { ok: false, hinweis: `Deine Marke liegt zu weit ${seite(mittel - ALTER.mean)}.` }),
        hilfe: 'Stell dir die Säulen als Gewichte auf einer Wippe vor: Wo wäre sie im Gleichgewicht? Gewichte weit außen ziehen stärker als Gewichte nah an der Mitte.',
      },
      satz: `Der rote Strich ist der Mittelwert: ${de(ALTER.mean, 1)} Jahre. Er liegt nah am Median, weil das Alter fast symmetrisch verteilt ist.`,
      zahlen: `Alle Altersangaben zusammengezählt und durch ${whole(N)} geteilt ergibt ${de(ALTER.mean, 1)}. Deine Marke: ${de(mittel, 1)} Jahre.`,
      bild: 'die Säulen mit Box, Median und Quartilen, darunter eine Marke für den Mittelwert; nach dem Prüfen ein roter Strich beim Mittelwert.' },
    { titel: 'Das Band',
      aufgabe: {
        auftrag: <>Jede Person liegt ein Stück vom Mittelwert entfernt, ihre <Begriff id="abweichung">Abweichung</Begriff> aus Sitzung 3. Wie weit liegen die Befragten typischerweise weg? Zieh das Band um den Mittelwert so breit, dass etwa <b>zwei von drei</b> Befragten darin liegen.</>,
        pruefen: () => pruefAnteilDrin({ drin: Math.round(imAlterBand(halb) * 100), gesamt: 100, was: 'Befragten', min: BAND_MIN, max: BAND_MAX }),
        hilfe: 'Zwei von drei heißt: Links und rechts außerhalb des Bands bleibt zusammen etwa ein Drittel. Die hohen Säulen nah am Mittelwert zählen viel, die niedrigen am Rand wenig.',
      },
      satz: <>Dein Band zeigt, wie weit die Befragten typischerweise vom Mittelwert weg liegen. R rechnet diesen typischen Abstand aus allen Abweichungen genau aus: die <Begriff id="standardabweichung">Standardabweichung</Begriff>, kurz gesagt der typische Abstand vom Mittelwert. Beim Alter sind es {de(ALTER.sd, 1)} Jahre; das blaue Band reicht eine Standardabweichung nach links und eine nach rechts.</>,
      zahlen: <>Im Band von {de(ALTER.mean - ALTER.sd, 1)} bis {de(ALTER.mean + ALTER.sd, 1)} Jahren liegen {Math.round(AGE_KENNWERTE.imBand)} von 100 Befragten, etwas weniger als zwei von drei: Das Alter hat keinen spitzen Gipfel. „Etwa zwei von drei“ ist eine Faustregel für Verteilungen mit einem Gipfel, die nach beiden Seiten ähnlich auslaufen. Darum ist dein Band meist etwas breiter als das blaue: Ein Band mit genau zwei von drei reicht beim Alter etwa {AGE_KENNWERTE.zweiDrittel} Jahre weit. Dein Band: ± {de(halb, 1)} Jahre. So zeigen Lehrbücher beides: oben das <Begriff id="histogramm">Histogramm</Begriff>, darunter Box und Band auf derselben Achse.</>,
      bild: 'die Säulen mit Box und rotem Mittelwert-Strich, darunter ein Band um den Mittelwert, dessen rechten Rand du ziehst; die Marke sagt, wie viele Befragte etwa darin liegen. Nach dem Prüfen das Lehrbuch-Bild: Histogramm mit Klassen von fünf Jahren, darunter Box und das Band von einer Standardabweichung, dein Band gestrichelt daneben.' },
    { titel: 'Box oder Band?',
      aufgabe: {
        auftrag: <>Eine schiefe Verteilung: Wie viele Wochen waren Berufstätige in den letzten zehn Jahren arbeitslos? Ganz rechts stehen 24, die länger als vier Jahre arbeitslos waren. Ließe man sie weg, was ändert sich stärker?</>,
        pruefen: () => (schief === 'band' ? { ok: true }
          : schief === null ? { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter dem Bild.' }
          : schief === 'box' ? { ok: false, hinweis: 'Die Box hängt an der Reihenfolge: an den Stellen, an denen ein Viertel, die Hälfte und drei Viertel der Befragten stehen. Rutschen diese Stellen weit, wenn ganz rechts 24 von 514 fehlen?' }
          : { ok: false, hinweis: 'Box und Band hängen an verschiedenen Dingen. Überleg für jedes, woran es hängt.' }),
        hilfe: 'Überleg für beide getrennt: Woran hängt die Box, woran das Band? Was davon ändert sich, wenn ganz rechts 24 Befragte fehlen?',
      },
      satz: 'Das Band schrumpft fast auf die Hälfte, die Box bleibt fast gleich. Die Standardabweichung hängt wie der Mittelwert an jedem einzelnen Wert.',
      zahlen: `Mit allen ${DW19_BOX.alle.n}: Box ${DW19_BOX.alle.q1} bis ${DW19_BOX.alle.q3} Wochen, Band ± ${de(DW19_BOX.alle.sd, 1)} um ${de(DW19_BOX.alle.mean, 1)}. Ohne die 24: Box ${DW19_BOX.ohne.q1} bis ${DW19_BOX.ohne.q3}, Band ± ${de(DW19_BOX.ohne.sd, 1)} um ${de(DW19_BOX.ohne.mean, 1)}. Bei schiefen Verteilungen mit wenigen sehr hohen Werten beschreibt die Box die Streuung ehrlicher; das Band reicht hier sogar links unter 0. Im Band mit allen liegen hier ${Math.floor(DW19_BOX.alle.imBand)} von 100, nicht zwei von drei: Bei schiefen Verteilungen passt die Faustregel nicht.`,
      bild: 'Säulen der Arbeitslosigkeit in Wochen von 0 bis 520, je Säule ein halbes Jahr, die 24 längsten ganz rechts dunkel hervorgehoben; darunter Box und Band mit allen Befragten und drei Antworten zur Wahl. Nach dem Prüfen darunter Box und Band ohne die 24.' },
  ];

  const medianLinie: Linie = { wert: MD, text: `Median ${MD}`, reihe: 0, art: 'median' };
  const quartLinien: Linie[] = [{ wert: Q1, text: `Q1 ${Q1}`, reihe: 1, art: 'quartil' }, medianLinie, { wert: Q3, text: `Q3 ${Q3}`, reihe: 1, art: 'quartil' }];
  // Mittelwert und Median liegen 1,5 Jahre auseinander: beide Beschriftungen in die obere Reihe, links und rechts ihrer Linie.
  const mittelLinie: Linie = { wert: ALTER.mean, text: `Mittelwert ${de(ALTER.mean, 1)}`, reihe: 0, art: 'mittel', anker: 'end' };
  const medianNeben: Linie = { ...medianLinie, anker: 'start' };
  const quartNeben: Linie[] = quartLinien.map(l => (l.art === 'median' ? medianNeben : l));
  const quartLabel = ['Linke Marke: Ende des jüngsten Viertels', 'Rechte Marke: Beginn des ältesten Viertels'];
  const ansicht: Ansicht | null =
    stufe === B.MEDIAN ? (fertig(B.MEDIAN)
      ? { breite: 1, teile: [MD], linien: [medianLinie], marken: [{ wert: median, bearbeitbar: false, label: 'Deine Marke für den Median' }] }
      : { breite: 1, marken: [{ wert: median, bearbeitbar: true, setze: setMedian, label: 'Deine Marke für den Median des Alters', zusatz: v => `links davon ${etwa(juengerAls(v))}` }] })
    : stufe === B.QUARTILE ? (fertig(B.QUARTILE)
      ? { breite: 1, teile: [Q1, MD, Q3], linien: quartLinien, box: 2, marken: quart.map((v, i) => ({ wert: v, bearbeitbar: false, label: quartLabel[i] })) }
      : { breite: 1, teile: [MD], linien: [medianLinie], marken: quart.map((v, i) => ({ wert: v, bearbeitbar: true, setze: setzeQuart(i), label: quartLabel[i],
        zusatz: (w: number) => (i === 0 ? `links davon ${etwa(juengerAls(w))}` : `rechts davon ${etwa(100 - juengerAls(w + 1))}`) })) })
    : stufe === B.MITTEL ? { breite: 1, teile: [Q1, MD, Q3], linien: fertig(B.MITTEL) ? [...quartNeben, mittelLinie] : quartLinien, box: 2,
      marken: [{ wert: mittel, bearbeitbar: !fertig(B.MITTEL), setze: setMittel, label: 'Deine Marke für den Mittelwert des Alters', schritt: 0.5 }] }
    : stufe === B.BAND ? (fertig(B.BAND)
      ? { breite: 5, lehrbuch: true, box: 2, linien: [medianNeben, mittelLinie], band: { loesung: true, dein: halb } }
      : { breite: 1, teile: [Q1, MD, Q3], linien: [medianNeben, mittelLinie], box: 2, band: { loesung: false, dein: halb, bearbeitbar: true, setze: setHalb,
        zusatz: h => `darin ${etwa(imAlterBand(h) * 100)}` } })
    : null;
  const stand = JSON.stringify([stufe, median, quart, mittel, halb, schief]);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      {ansicht ? <AlterBild W={Math.min(W, 680)} a={ansicht} /> : <DauerBild W={Math.min(W, 680)} ohne={fertig(B.SCHIEF)} />}
    </div>
    {stufe === B.SCHIEF
      ? <>
        <Wahl name="k4-schief" frage="Was ändert sich stärker, wenn die 24 längsten wegfallen?" optionen={[['box', 'die Box'], ['band', 'das Band'], ['gleich', 'beide etwa gleich']]}
          wert={schief} setze={setSchief} fertig={fertig(B.SCHIEF)} />
        <p className="af-achse">{`Dauer der Arbeitslosigkeit in Wochen (52 Wochen = 1 Jahr), Berufstätige, die in den letzten zehn Jahren arbeitslos waren. ALLBUS 2023, ungewichtet, n = ${DW19_BOX.alle.n}.`}</p>
        <DauerLegende ohne={fertig(B.SCHIEF)} />
      </>
      : <>
        <p className="af-achse">{`Alter der Befragten in Jahren. ALLBUS 2023, ungewichtet, n = ${whole(N)}.`}</p>
        <Legende eintraege={[
          [zSaeule, stufe === B.BAND && fertig(B.BAND) ? 'Befragte je Klasse von fünf Jahren' : 'Befragte je Alter'],
          vorbei(B.MEDIAN) && stufe <= B.MITTEL && [zTeile, stufe === B.MEDIAN ? 'jüngere und ältere Hälfte' : 'die Viertel, abwechselnd'],
          vorbei(B.MEDIAN) && [zMedian, 'Median'],
          vorbei(B.QUARTILE) && stufe <= B.MITTEL && [zQuartil, 'Quartil'],
          vorbei(B.QUARTILE) && [zBox, 'Box von Q1 bis Q3'],
          vorbei(B.QUARTILE) && [zWhisker, 'Whisker'],
          vorbei(B.MITTEL) && [zMittel, 'Mittelwert'],
          stufe === B.BAND && fertig(B.BAND) && [zBand, 'Mittelwert ± eine Standardabweichung'],
          stufe === B.BAND && [zDeinBand, 'dein Band'],
          stufe <= B.MITTEL && [zDu, stufe === B.QUARTILE ? 'deine Marken' : 'deine Marke'],
        ]} />
      </>}
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      {stufe === B.SCHIEF ? <DauerTabelle ohne={fertig(B.SCHIEF)} /> : <>
        {vorbei(B.MEDIAN) ? <table className="daten">
          <caption>Kennzahlen des Alters, soweit schon geprüft</caption>
          <tbody>
            <tr><th scope="row">Median</th><td>{`${MD} Jahre`}</td></tr>
            {vorbei(B.QUARTILE) ? <>
              <tr><th scope="row">unteres und oberes Quartil (Q1, Q3)</th><td>{`${Q1} und ${Q3} Jahre`}</td></tr>
              <tr><th scope="row">Interquartilsabstand Q3 − Q1</th><td>{`${IQR} Jahre`}</td></tr>
              <tr><th scope="row">jüngster und ältester Befragter (Enden der Whisker)</th><td>{`${LO} und ${HI} Jahre`}</td></tr>
            </> : null}
            {vorbei(B.MITTEL) ? <tr><th scope="row">Mittelwert</th><td>{`${de(ALTER.mean, 1)} Jahre`}</td></tr> : null}
            {fertig(B.BAND) ? <tr><th scope="row">Standardabweichung</th><td>{`${de(ALTER.sd, 1)} Jahre`}</td></tr> : null}
          </tbody>
        </table> : null}
        <table className="daten">
          <caption>Befragte je Alter</caption>
          <thead><tr><th scope="col">Alter</th><th scope="col">Befragte</th></tr></thead>
          <tbody>{ageBins(1).map(kl => <tr key={kl.from}><th scope="row">{klassenText(kl.from, 1)}</th><td>{whole(kl.n)}</td></tr>)}</tbody>
        </table>
      </>}
    </details>
  </Stufen>;
}

/* ---------- Teil 5: Dauer der Arbeitslosigkeit, Box und Band mit und ohne die längsten ---------- */

const DW_KLASSE = 26, DW_BIS = 520;
/** Klassen von 26 Wochen, rechts geschlossen: (0, 26], (26, 52], …; `lang`: alle Werte darin liegen über der Grenze (208). */
const DW_KLASSEN = Array.from({ length: DW_BIS / DW_KLASSE }, (_, i) => {
  const lo = i * DW_KLASSE, hi = lo + DW_KLASSE;
  const n = DW19_WERTE.reduce((s, w, k) => s + (w > lo && w <= hi ? DW19_ANZAHL[k] : 0), 0);
  return { lo, hi, n, lang: lo >= DW19_BOX.grenze };
});

function DauerBild({ W, ohne }: { W: number; ohne: boolean }) {
  if (W < 120) return null;
  const pl = 16, pr = 16, inner = W - pl - pr;
  const x = (v: number) => pl + v / DW_BIS * inner;
  const plotTop = 26, plotH = W < 440 ? 120 : 150, base = plotTop + plotH;
  const max = Math.max(...DW_KLASSEN.map(k => k.n));
  const y = (n: number) => base - n / max * (plotH - 4);
  const zeile = (i: number) => base + 12 + i * 64;
  const reihen = ohne ? [DW19_BOX.alle, DW19_BOX.ohne] : [DW19_BOX.alle];
  const yAx = zeile(reihen.length) + 4, H = yAx + 24;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    {[104, 208, 312, 416].map(v => <line key={v} x1={x(v)} x2={x(v)} y1={plotTop - 2} y2={base} className="af-gitter" />)}
    <rect x={x(DW19_BOX.grenze)} width={x(DW_BIS) - x(DW19_BOX.grenze)} y={plotTop - 2} height={plotH + 2} className={`k4-bereich${ohne ? ' k4-weg' : ''}`} />
    {DW_KLASSEN.filter(k => k.lang && k.n > 0).map(k => <text key={`n${k.lo}`} x={(x(k.lo) + x(k.hi)) / 2} y={y(k.n) - 4} textAnchor="middle" className="af-text klein">{k.n}</text>)}
    {DW_KLASSEN.map(k => <rect key={k.lo} x={x(k.lo) + 0.5} width={Math.max(0, x(k.hi) - x(k.lo) - 1)} y={y(k.n)} height={base - y(k.n)}
      className={`af-saeule${k.lang ? ' k4-lang' : ''}${ohne && k.lang ? ' k4-weg' : ''}`} />)}
    <line x1={x(DW19_BOX.grenze)} x2={x(DW19_BOX.grenze)} y1={plotTop - 16} y2={base} className="af-fuehrung" />
    <text x={x(DW19_BOX.grenze) + 5} y={plotTop - 8} className="af-text fett">{W < 440 ? '24 über 4 Jahre' : '24 Befragte: länger als 4 Jahre'}</text>
    <line x1={x(0)} x2={x(DW_BIS)} y1={base} y2={base} className="af-grundlinie" />
    {reihen.map((r, i) => {
      const t = zeile(i), boxTop = t + 16, bandTop = t + 40;
      return <g key={i} className="af-erscheint">
        <text x={pl} y={t + 10} className="af-text fett">{i === 0 ? `alle ${r.n}` : `ohne die 24 (${r.n})`}</text>
        {i === 1 ? <>
          <rect x={x(DW19_BOX.alle.q1)} width={x(DW19_BOX.alle.q3) - x(DW19_BOX.alle.q1)} y={boxTop} height={18} className="k4-vorher" />
          <Band x={x} mitte={DW19_BOX.alle.mean} halb={DW19_BOX.alle.sd} oben={bandTop} unten={bandTop + 16} klemme={[0, DW_BIS]} klasse="k4-vorher" />
        </> : null}
        <rect x={x(r.q1)} width={x(r.q3) - x(r.q1)} y={boxTop} height={18} className="af-box" />
        <line x1={x(r.median)} x2={x(r.median)} y1={boxTop - 2} y2={boxTop + 20} className="k4-median" />
        <Band x={x} mitte={r.mean} halb={r.sd} oben={bandTop} unten={bandTop + 16} klemme={[0, DW_BIS]} klasse="af-band a" />
        <line x1={x(r.mean)} x2={x(r.mean)} y1={bandTop - 2} y2={bandTop + 18} className="af-mittel" />
        {r.mean - r.sd < 0 ? <polygon points={`${x(0)},${bandTop + 8} ${x(0) + 7},${bandTop + 3} ${x(0) + 7},${bandTop + 13}`} className="k4-spitze" /> : null}
      </g>;
    })}
    <line x1={x(0)} x2={x(DW_BIS)} y1={yAx} y2={yAx} className="af-achsenlinie" />
    {[0, 104, 208, 312, 416, 520].map(v => <text key={v} x={x(v)} y={yAx + 17} textAnchor={v === 0 ? 'start' : v === DW_BIS ? 'end' : 'middle'} className="af-text">{String(v)}</text>)}
  </svg>;
}

function DauerLegende({ ohne }: { ohne: boolean }) {
  return <Legende eintraege={[
    [zSaeule, 'Befragte je halbes Jahr'],
    [<rect x={3} y={3} width={16} height={12} className="af-saeule k4-lang" />, 'länger als vier Jahre'],
    [zBox, 'Box von Q1 bis Q3 mit Median'],
    [zBand, 'Mittelwert ± eine Standardabweichung'],
    [zMittel, 'Mittelwert'],
    [<polygon points="2,8 9,3 9,13" className="k4-spitze" />, 'Band reicht unter 0'],
    ohne && [<rect x={1} y={3} width={20} height={10} className="k4-vorher" />, 'vorher, mit allen'],
  ]} />;
}

function DauerTabelle({ ohne }: { ohne: boolean }) {
  return <>
    <table className="daten">
      <caption>Kennzahlen der Dauer in Wochen</caption>
      <thead><tr><td /><th scope="col">alle</th>{ohne ? <th scope="col">ohne die 24</th> : null}</tr></thead>
      <tbody>
        <tr><th scope="row">Befragte</th><td>{DW19_BOX.alle.n}</td>{ohne ? <td>{DW19_BOX.ohne.n}</td> : null}</tr>
        <tr><th scope="row">Box: Q1 bis Q3</th><td>{`${DW19_BOX.alle.q1} bis ${DW19_BOX.alle.q3}`}</td>{ohne ? <td>{`${DW19_BOX.ohne.q1} bis ${DW19_BOX.ohne.q3}`}</td> : null}</tr>
        <tr><th scope="row">Median</th><td>{DW19_BOX.alle.median}</td>{ohne ? <td>{DW19_BOX.ohne.median}</td> : null}</tr>
        <tr><th scope="row">Mittelwert</th><td>{de(DW19_BOX.alle.mean, 1)}</td>{ohne ? <td>{de(DW19_BOX.ohne.mean, 1)}</td> : null}</tr>
        <tr><th scope="row">Standardabweichung</th><td>{de(DW19_BOX.alle.sd, 1)}</td>{ohne ? <td>{de(DW19_BOX.ohne.sd, 1)}</td> : null}</tr>
      </tbody>
    </table>
    <table className="daten">
      <caption>Befragte je halbes Jahr (26 Wochen)</caption>
      <thead><tr><th scope="col">Wochen</th><th scope="col">Befragte</th></tr></thead>
      <tbody>{DW_KLASSEN.map(k => <tr key={k.lo}><th scope="row">{`${k.lo + 1} bis ${k.hi}`}</th><td>{k.n}</td></tr>)}</tbody>
    </table>
  </>;
}

/* ---------- Übung 4: Zwei von drei, 95 von 100 (Normalverteilung über pa01) ---------- */

const NV = { KURVE: 0, DOPPELT: 1 };
const PA_PROZENT = PA01.anzahl.map(c => c / PA01.n * 100);
/** Toleranz für Mitte, Breite und doppeltes Band in Skalenpunkten; Marken in Schritten von 0,1, VoiceOver 0,2. */
const TOL_NV = 0.3;
type Doppelt = 'zwei' | 'fast' | 'alle';
const NV_START = { mitte: 7, sd: 0.8, halb: 2 };

function KurvenBild({ W, kurve, loesung, band }: {
  W: number;
  /** Kurve: Mitte und Breite (Teil 1 eigene, mit Marken; Teil 2 die der Daten). */
  kurve: { mitte: number; sd: number; bearbeitbar: boolean; eigene: boolean; setzeMitte?: (v: number) => void; setzeSd?: (v: number) => void };
  loesung: boolean;
  /** Teil 2: das einfache Band (gefüllt) und das doppelte Band zum Ziehen. */
  band?: { halb: number; bearbeitbar: boolean; setze?: (h: number) => void; loesung: boolean };
}) {
  if (W < 120) return null;
  const pl = 16, pr = 16, inner = W - pl - pr, von = 0, bis = 11;
  const x = (v: number) => pl + (v - von) / (bis - von) * inner;
  const wertAusX = (px: number) => von + (px - pl) / inner * (bis - von);
  const unit = inner / (bis - von);
  const plotTop = 18, plotH = W < 440 ? 130 : 160, base = plotTop + plotH;
  const y = (p: number) => base - p / 30 * (plotH - 4);
  const punkte = Array.from({ length: 121 }, (_, i) => 0.3 + 10.4 * i / 120);
  // Sehr schmale eigene Kurven würden oben aus dem Bild ragen: Die Spitze wird am oberen Rand abgeschnitten.
  const pfad = (m: number, s: number) => punkte.map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)},${Math.max(2, y(normalDichte(v, m, s) * 100)).toFixed(1)}`).join(' ');
  const bandTop = base + 34, bandH = 18;
  const yAx = band ? bandTop + bandH + (band.bearbeitbar ? 34 : 10) : base + (kurve.bearbeitbar ? 30 : 8);
  const H = yAx + 24;
  const ziehbar = kurve.bearbeitbar || !!band?.bearbeitbar;
  const halbeSd = x(kurve.mitte + kurve.sd / 2);
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${ziehbar ? ' zieht' : ''}`}
    {...(ziehbar ? { role: 'group', 'aria-label': kurve.bearbeitbar ? 'Mitte und Rand deiner Kurve einzeichnen' : 'Rand des doppelten Bands einzeichnen' } : { 'aria-hidden': true, focusable: false })}>
    {PA01.werte.map((v, i) => {
      const h = base - y(PA_PROZENT[i]);
      return <g key={v}>
        <rect x={x(v) - unit * 0.38} width={unit * 0.76} y={base - h} height={h} className="af-saeule" />
        {unit >= 30 ? <text x={x(v)} y={base - h - 4} textAnchor="middle" className="af-text klein">{`${Math.round(PA_PROZENT[i])} %`}</text> : null}
      </g>;
    })}
    <line x1={x(0.5)} x2={x(10.5)} y1={base} y2={base} className="af-grundlinie" />
    {[1, 10].map(v => <line key={v} x1={x(v)} x2={x(v)} y1={plotTop} y2={base} className="k4-skalenende" />)}
    {loesung && kurve.eigene ? <path d={pfad(PA01.mean, PA01.sd)} className="k4-kurve af-erscheint" /> : null}
    <path d={pfad(kurve.mitte, kurve.sd)} className={kurve.eigene ? 'k4-dein-kurve' : 'k4-kurve'} />
    {loesung ? <line x1={x(PA01.mean)} x2={x(PA01.mean)} y1={plotTop} y2={band ? bandTop + bandH : base} className="af-mittel af-erscheint" /> : null}
    {kurve.bearbeitbar ? <>
      <Marke wert={kurve.mitte} min={1} max={10} schritt={0.1} grossSchritt={0.5} vSchritt={0.2} x={x} wertAusX={wertAusX} y={base + 5} linieVon={plotTop}
        ziel={{ x: pl - 8, y: plotTop, breite: halbeSd - pl + 8, hoehe: plotH + 30 }} bearbeitbar label="Mitte deiner Kurve"
        wertText={v => `Mitte bei ${de(v, 1)}`} onWert={v => kurve.setzeMitte?.(v)} />
      <Marke wert={kurve.mitte + kurve.sd} min={kurve.mitte + 0.3} max={Math.min(10.5, kurve.mitte + 4)} schritt={0.1} grossSchritt={0.5} vSchritt={0.2} x={x} wertAusX={wertAusX} y={base + 5}
        ziel={{ x: halbeSd, y: plotTop, breite: W - pr + 8 - halbeSd, hoehe: plotH + 30 }} bearbeitbar
        label="Breite deiner Kurve: eine Standardabweichung rechts der Mitte" wertText={v => `Breite ${de(v - kurve.mitte, 1)} Punkte; die Kurve reicht damit eine Standardabweichung weit von ${de(kurve.mitte - (v - kurve.mitte), 1)} bis ${de(v, 1)}`} onWert={v => kurve.setzeSd?.(Math.max(0.3, v - kurve.mitte))} />
    </> : null}
    {band ? <>
      <text x={pl} y={bandTop - 8} className="af-text fett">{band.loesung ? 'einfaches und doppeltes Band' : 'einfaches Band, dein doppeltes Band'}</text>
      {band.loesung ? <Band x={x} mitte={PA01.mean} halb={2 * PA01.sd} oben={bandTop} unten={bandTop + bandH} klemme={[0.5, 10.5]} klasse="k4-band2 af-erscheint" /> : null}
      <Band x={x} mitte={PA01.mean} halb={PA01.sd} oben={bandTop + 4} unten={bandTop + bandH - 4} klasse="af-band a" />
      {band.bearbeitbar
        ? <BandMarke x={x} wertAusX={wertAusX} mitte={PA01.mean} halb={band.halb} oben={bandTop} unten={bandTop + bandH} bis={10.5} klemme={[0.5, 10.5]}
          minHalb={0.5} maxHalb={5.6} schritt={0.1} grossSchritt={0.5} vSchritt={0.2} linieVon={bandTop} zielOben={bandTop - 6} zielHoehe={bandH + 32}
          bearbeitbar label="Rechter Rand des doppelten Bands" wertText={h => `Band bis ${de(h, 1)} Punkte vom Mittelwert`} onHalb={h => band.setze?.(h)} />
        : <Band x={x} mitte={PA01.mean} halb={band.halb} oben={bandTop} unten={bandTop + bandH} klemme={[0.5, 10.5]} klasse="af-dein-band" />}
    </> : null}
    <line x1={x(0.5)} x2={x(10.5)} y1={yAx} y2={yAx} className="af-achsenlinie" />
    {PA01.werte.map(v => <text key={v} x={x(v)} y={yAx + 17} textAnchor="middle" className="af-text">{String(v)}</text>)}
  </svg>;
}

function Normalverteilung() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [mitte, setMitte] = useState(NV_START.mitte);
  const [sd, setSd] = useState(NV_START.sd);
  const [halb, setHalb] = useState(NV_START.halb);
  const [wahl, setWahl] = useState<Doppelt | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const vonVorn = () => { setMitte(NV_START.mitte); setSd(NV_START.sd); setHalb(NV_START.halb); setWahl(null); };
  const p0 = (v: number) => Math.round(v);

  const stufen: Stufe[] = [
    { titel: 'Eine Kurve anlegen',
      aufgabe: {
        auftrag: <>Die Säulen zeigen, wo sich die Befragten politisch einordnen, von 1 (links) bis 10 (rechts). Leg eine glatte Glockenkurve darüber: Zieh die linke Marke auf die Mitte und die rechte so weit, dass die Kurve eine Standardabweichung nach rechts reicht.<span className="af-hilfe"> Ziehen mit Maus oder Finger; mit der Tastatur Tab zur Marke, dann Pfeiltasten.</span></>,
        pruefen: () => {
          const okM = Math.abs(mitte - PA01.mean) <= TOL_NV, okS = Math.abs(sd - PA01.sd) <= TOL_NV;
          if (okM && okS) return { ok: true };
          return { ok: false, hinweis: [okM ? '' : `Die Mitte deiner Kurve liegt zu weit ${mitte > PA01.mean ? 'rechts' : 'links'}.`, okS ? '' : `Deine Kurve ist zu ${sd > PA01.sd ? 'breit' : 'schmal'}.`].filter(Boolean).join(' ') };
        },
        hilfe: 'Die Mitte gehört dorthin, wo die Säulen im Gleichgewicht wären. Die Breite misst du wie das Band in Aufgabe 2: Eine Standardabweichung links und rechts der Mitte fasst etwa zwei von drei Befragten.',
        gezeigt: 'So sieht es richtig aus: die Kurve mit Mittelwert und Standardabweichung der Antworten. Deine Kurve bleibt gestrichelt zum Vergleich im Bild.',
      },
      satz: <>Diese glatte Glockenkurve heißt <Begriff id="normalverteilung">Normalverteilung</Begriff>: ein Modell, festgelegt durch Mittelwert und Standardabweichung.</>,
      zahlen: `Mittelwert ${de(PA01.mean, 1)}, Standardabweichung ${de(PA01.sd, 1)}. Die echten Antworten weichen vom Modell ab: Bei 5 ragt die Säule über die Kurve, weil viele die Mitte wählen, und die Kurve reicht über 1 und 10 hinaus, die Skala nicht. Deine Kurve: Mitte ${de(mitte, 1)}, Breite ${de(sd, 1)}.`,
      bild: 'zehn Säulen in Prozent von 1 bis 10, die höchste bei 5; darüber deine gestrichelte Glockenkurve mit zwei Marken für Mitte und Breite. Nach dem Prüfen die Kurve der Daten als durchgezogene Linie und ein roter Strich beim Mittelwert.' },
    { titel: 'Das doppelte Band',
      aufgabe: {
        auftrag: 'Unter den Säulen steht das Band von einer Standardabweichung. Verdopple es: Zieh den rechten Rand zwei Standardabweichungen weit. Wie viele Befragte liegen dann darin?',
        pruefen: () => {
          if (Math.abs(halb - 2 * PA01.sd) > TOL_NV) return { ok: false, hinweis: `Dein Band ist zu ${halb > 2 * PA01.sd ? 'breit' : 'schmal'}.` };
          if (!wahl) return { ok: false, unvollstaendig: true, hinweis: 'Das Band sitzt. Wähl jetzt unter dem Bild, wie viele darin liegen.' };
          return wahl === 'fast' ? { ok: true } : { ok: false, hinweis: wahl === 'alle' ? 'Schau an die Ränder: Liegen auch die Säulen bei 1, 9 und 10 im doppelten Band?' : 'Im einfachen Band waren es etwa zwei von drei. Im doppelten kommen links und rechts noch Säulen dazu.' };
        },
        hilfe: 'Das doppelte Band ist doppelt so breit wie das gefüllte. Zähl dann die Prozente der Säulen zusammen, die darin liegen; sie stehen über den Säulen und unter „Werte als Tabelle“.',
      },
      satz: 'Im doppelten Band liegen etwa 95 von 100. Das gilt für jede Normalverteilung: zwei von drei im einfachen Band, 95 von 100 im doppelten.',
      zahlen: `Bei pa01 sind es ${p0(PA01.imBand1)} von 100 im einfachen und ${p0(PA01.imBand2)} von 100 im doppelten Band; in der Normalverteilung ${p0(NORMAL_ANTEILE.band1)} und ${p0(NORMAL_ANTEILE.band2)} von 100. Beide Faustregeln brauchst du in Sitzung 7 wieder. Dein Band: ± ${de(halb, 1)}.`,
      bild: 'die Säulen mit der Kurve, darunter das einfache Band und ein Band, dessen rechten Rand du ziehst, dazu drei Antworten zur Wahl. Nach dem Prüfen das doppelte Band gefüllt, dein Band gestrichelt.' },
  ];
  const stand = JSON.stringify([stufe, mitte, sd, halb, wahl]);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      {stufe === NV.KURVE
        ? <KurvenBild W={Math.min(W, 680)} kurve={{ mitte, sd, eigene: true, bearbeitbar: !fertig(NV.KURVE), setzeMitte: setMitte, setzeSd: setSd }} loesung={fertig(NV.KURVE)} />
        : <KurvenBild W={Math.min(W, 680)} kurve={{ mitte: PA01.mean, sd: PA01.sd, eigene: false, bearbeitbar: false }} loesung
            band={{ halb, bearbeitbar: !fertig(NV.DOPPELT), setze: setHalb, loesung: fertig(NV.DOPPELT) }} />}
    </div>
    {stufe === NV.DOPPELT ? <Wahl name="k4-doppelt" frage="Wie viele Befragte liegen im doppelten Band?" optionen={[['zwei', 'etwa zwei von drei'], ['fast', 'etwa 95 von 100'], ['alle', 'alle']]}
      wert={wahl} setze={setWahl} fertig={fertig(NV.DOPPELT)} /> : null}
    <p className="af-achse">{`Politische Selbsteinstufung von 1 = links bis 10 = rechts, Prozent der Befragten. ALLBUS 2023, ungewichtet, n = ${whole(PA01.n)}.`}</p>
    <Legende eintraege={[
      [zSaeule, 'Prozent je Stufe'],
      stufe === NV.KURVE && [zKurve('k4-dein-kurve'), 'deine Kurve'],
      (fertig(NV.KURVE) || stufe > NV.KURVE) && [zKurve('k4-kurve'), 'Normalverteilung mit Mittelwert und SD der Daten'],
      (fertig(NV.KURVE) || stufe > NV.KURVE) && [zMittel, 'Mittelwert'],
      stufe === NV.DOPPELT && [zBand, '± eine Standardabweichung'],
      stufe === NV.DOPPELT && fertig(NV.DOPPELT) && [<rect x={1} y={3} width={20} height={10} className="k4-band2" />, '± zwei Standardabweichungen'],
      stufe === NV.DOPPELT && [zDeinBand, 'dein Band'],
      stufe === NV.KURVE && !fertig(NV.KURVE) && [zDu, 'deine Marken'],
      [<line x1={11} x2={11} y1={1} y2={15} className="k4-skalenende" />, 'Ende der Skala (1 und 10)'],
    ]} />
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>Politische Selbsteinstufung pa01: Prozent je Stufe</caption>
        <thead><tr><th scope="col">Stufe</th><th scope="col">Befragte</th><th scope="col">Prozent</th></tr></thead>
        <tbody>{PA01.werte.map((v, i) => <tr key={v}><th scope="row">{v}</th><td>{whole(PA01.anzahl[i])}</td><td>{`${de(PA_PROZENT[i], 1)} %`}</td></tr>)}</tbody>
      </table>
    </details>
  </Stufen>;
}

export const BAUSTEINE: Record<string, Baustein> = {
  AnfassenSchichten: () => <Schichten />,
  AnfassenHistogramm: () => <Histogramm abSchritt={4} rSchritt={6} />,
  AnfassenBoxplot: () => <BoxUndBand />,
  AnfassenNormal: () => <Normalverteilung />,
};
