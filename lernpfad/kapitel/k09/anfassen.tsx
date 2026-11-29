// Kapitel 9: „Verfahren zum Anfassen“ im Kern. Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.11;
// Regeln docs/entwicklung/arbeitsregeln/regeln.md). Jeder Teil ist eine echte Aufgabe (Baukasten `Aufgabe`): ziehen, schieben, schätzen oder
// wählen, dann „Prüfen“, Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten Fehlversuch; erst danach Erklärung und Lehrbuch-Bild.
//  - AnfassenGerade (Aufgabe 1, Schritt 1): Teil 1 eine eigene Gerade ziehen (danach Residuen), Teil 2 die Quadratsumme klein machen
//    (danach kleinste Quadrate und die grüne Gerade), Teil 3 Steigung und Konstante ablesen (danach das Lehrbuch-Bild ŷ = b₀ + b₁ × x).
//  - AnfassenGuete (Aufgabe 2, Schritt 1): Teil 1 die waagerechte Linie mit den kleinsten Quadraten finden (danach Mittelwert und
//    Varianz als Durchschnittsquadrat, seine Seite die Standardabweichung; die Varianz baut seit 29.11.2026 Sitzung 7, Aufgabe 1), Teil 2 den gesparten Anteil der Quadratfläche schätzen
//    (danach R²), Teil 3 das Band um die Gerade mit dem Band um den Mittelwert vergleichen (danach Standardfehler der Schätzung und
//    das Lehrbuch-Bild der Zerlegung).
// Nur das konstruierte Beispiel mit acht Personen (EIGHT, ANFASSEN_KURSPLAN in src/chapter/s09/content.ts; geprüft in content.test.ts
// und sitzung09-zahlen.R). Keine Zahl der echten Befragten, darum keine Sperre. Gerüst, Aufgaben, Regler, Legende, Breite und der
// native Schieber aus dem Baukasten lernpfad/react/anfassen/; die Bänder haben die Form und die Klassen des Baukasten-Bands.
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, NativSchieber, Regler, Stufen, useBreite, useStatus, type Stufe } from '@lernpfad/anfassen';
import { ANFASSEN_GERADE, ANFASSEN_KURSPLAN as K, EIGHT, EIGHT_LINE } from '@atlas/chapter/s09/content';
import { de, num, spread } from '@atlas/chapter/s09/figures/plot';
import './anfassen.css';

/* ---------- Daten (konstruiert) ---------- */

type Linie = 'du' | 'beste' | 'mittel' | 'waagerecht';
type Hoehen = [number, number];

const PUNKTE = spread(EIGHT);
const B0 = EIGHT_LINE.intercept, B1 = EIGHT_LINE.slope, YQUER = EIGHT_LINE.centre.y;
const ZERLEGT = ANFASSEN_GERADE.split, ZP = EIGHT[ZERLEGT.index];
const LISTE = EIGHT.map(p => `${p.x} und ${p.y}`).join('; ');

/** Die eigene Gerade durch die Griffe: Höhe h[0] bei Lage 1, h[1] bei Lage 5. */
const durch = (h: Hoehen) => (x: number) => h[0] + (h[1] - h[0]) * (x - 1) / 4;
const beste = (x: number) => B0 + B1 * x;
const quadratsumme = (f: (x: number) => number) => EIGHT.reduce((s, p) => s + (p.y - f(p.x)) ** 2, 0);
const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const runden1 = (v: number) => Number(klemmen(Math.round(v * 10) / 10, 0, 10).toFixed(1));
const mitVz = (v: number) => (v > 0 ? `+${num(v)}` : num(v));
/** Formel ohne Zeilenumbruch (geschützte Leerzeichen). */
const nb = (t: string) => t.replace(/ /g, ' ');
const R2 = (K.sq - K.sqGerade) / K.sq;

/** Richtung für die Rückmeldung: Wo liegen die Punkte links (Lage 1 und 2) und rechts (Lage 4 und 5) im Mittel, über oder unter der Linie? */
function richtung(f: (x: number) => number): string {
  const mittelRest = (aus: (x: number) => boolean) => { const r = EIGHT.filter(p => aus(p.x)).map(p => p.y - f(p.x)); return r.reduce((s, v) => s + v, 0) / r.length; };
  // Schwelle für „liegen eher darüber/darunter“ (im Mittel fast einen halben Punkt)
  const l = mittelRest(x => x <= 2), r = mittelRest(x => x >= 4), k = 0.45;
  if (l > k && r > k) return 'Die meisten Punkte liegen über deiner Geraden: Schieb sie höher.';
  if (l < -k && r < -k) return 'Die meisten Punkte liegen unter deiner Geraden: Schieb sie tiefer.';
  if (l - r > k) return 'Links liegen die Punkte eher über deiner Geraden, rechts eher darunter: Heb sie links an und senk sie rechts.';
  if (r - l > k) return 'Links liegen die Punkte eher unter deiner Geraden, rechts eher darüber: Senk sie links und heb sie rechts an.';
  return 'Du bist nah dran: Verschieb die Griffe noch ein wenig.';
}

/**
 * Ohne Sehen (Stufe 2b): Was ein Sehender beim Ziehen im Bild sieht, als kurze Zeile für die Ansage des Griffs. `teilen`: nach
 * links (Lage 1 und 2), Mitte (Lage 3) und rechts (Lage 4 und 5), wie in `richtung`; sonst alle acht zusammen (waagerechte Linie).
 * Nennt nur, welche Punkte über, unter oder auf der Linie liegen, keine Summe und keine Lösung.
 */
function lageText(f: (x: number) => number, teilen: boolean): string {
  const zaehle = (ps: typeof EIGHT) => {
    const d = ps.map(p => p.y - f(p.x));
    const ueber = d.filter(v => v > 0.05).length, unter = d.filter(v => v < -0.05).length, auf = ps.length - ueber - unter;
    return [ueber ? `${ueber} darüber` : '', unter ? `${unter} darunter` : '', auf ? `${auf} auf ihr` : ''].filter(Boolean).join(', ');
  };
  if (!teilen) return `von den 8 Punkten ${zaehle(EIGHT)}`;
  const teile: [string, (x: number) => boolean][] = [['links', x => x <= 2], ['Mitte', x => x === 3], ['rechts', x => x >= 4]];
  return teile.map(([wo, aus]) => `${wo} ${zaehle(EIGHT.filter(p => aus(p.x)))}`).join('; ');
}

/* ---------- Bild: Streudiagramm der acht Personen ---------- */

type Flaeche = { seite: number; text: string; unter: string; klasse: 'mittel' | 'beste' };
type Bild = {
  du?: Hoehen; beste?: boolean; mittel?: boolean; waagerecht?: number;
  residuen?: Linie; quadrate?: Linie;
  /** Blasse Quadrate einer zweiten Linie dahinter (Aufgabe 2, Teil 2: die Quadrate um den Mittelwert). */
  geist?: Linie;
  /** Waagerechte Achse ab 0, die grüne Gerade bis Lage 0 gepunktet verlängert (Aufgabe 1, Teil 3). */
  nullAchse?: boolean;
  lehrbuch?: 'gerade' | 'zerlegung';
  /** Bänder ± halbe Breite um die Mittelwert-Linie und um die grüne Gerade. */
  baender?: { mittel?: number; gerade?: number };
};
/** `lage`: was ein Sehender beim Ziehen sieht (welche Punkte über, unter oder auf der Linie liegen), für `aria-valuetext`. */
type Griff = { x: number; wert: number; setze: (v: number) => void; label: string; spalte: [number, number]; lage?: string };
type Zeiger = { currentTarget: Element; clientX: number; clientY: number };

/**
 * Streudiagramm der acht Personen im Baukasten-Stil, für die echte Breite gezeichnet. `griffe` macht Linien verstellbar:
 * senkrecht ziehen (Maus, Finger, Stift), in der Spalte des Griffs tippen, mit den Pfeiltasten oder mit VoiceOver über ein
 * natives Feld (NativSchieber, Schritt 0,5). Dann ist das Bild eine Gruppe, sonst `aria-hidden` (die Textfassung steht im Teil).
 */
function Wolke({ W, bild, griffe, label }: { W: number; bild: Bild; griffe?: Griff[]; label?: string }) {
  const clip = useId().replace(/:/g, '');
  const zieht = useRef<number | null>(null);
  const felder = useRef<(HTMLInputElement | null)[]>([]);
  const [fokus, setFokus] = useState<number | null>(null);
  if (W < 160) return null;

  const schmal = W < 440;
  const xVon = bild.nullAchse || bild.lehrbuch === 'gerade' ? 0 : 0.5, xBis = 5.5;
  const pl = 34, pr = 14, pt = 30, pb = 40;
  const plotH = Math.round(klemmen(W * 0.58, 220, 300));
  const unten = pt + plotH, H = unten + pb;
  const px = (v: number) => pl + (v - xVon) / (xBis - xVon) * (W - pl - pr);
  const py = (v: number) => unten - v / 10 * plotH;
  const ky = plotH / 10;
  const r = schmal ? 6.5 : 7.5;
  const f: Record<Linie, ((x: number) => number) | undefined> = {
    du: bild.du ? durch(bild.du) : undefined, beste, mittel: () => YQUER,
    waagerecht: bild.waagerecht !== undefined ? () => bild.waagerecht! : undefined,
  };

  // Ziehen: Spalte (Maus, Stift) oder Griff (auch Finger). Ein Finger auf der Spalte tippt nur (onClick), damit die Seite scrollen kann.
  const yAus = (e: Zeiger) => {
    const m = (e.currentTarget as SVGGraphicsElement).ownerSVGElement?.getScreenCTM();
    return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).y : e.clientY;
  };
  const setzeAus = (i: number, e: Zeiger) => griffe?.[i].setze((unten - yAus(e)) / ky);
  const runter = (i: number, griff: boolean) => (e: PointerEvent<SVGElement>) => {
    if (!griffe || (!griff && e.pointerType === 'touch')) return;
    e.preventDefault();
    zieht.current = i;
    e.currentTarget.setPointerCapture(e.pointerId);
    setzeAus(i, e);
    felder.current[i]?.focus({ preventScroll: true });
  };
  const bewegen = (i: number) => (e: PointerEvent<SVGElement>) => { if (zieht.current === i) setzeAus(i, e); };
  const los = () => { zieht.current = null; };
  const taste = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (!griffe) return;
    const v = griffe[i].wert;
    const neu = ({ ArrowUp: v + 0.1, ArrowRight: v + 0.1, ArrowDown: v - 0.1, ArrowLeft: v - 0.1, PageUp: v + 1, PageDown: v - 1, Home: 0, End: 10 } as Record<string, number>)[e.key];
    if (neu === undefined) return;
    e.preventDefault();
    griffe[i].setze(neu);
  };
  /** Ein Finger auf dem Griff soll die Seite nicht scrollen (nicht jeder Browser achtet im SVG auf touch-action). */
  const halt = (el: SVGCircleElement | null) => {
    const k = el as (SVGCircleElement & { _halt?: boolean }) | null;
    if (k && !k._halt) { k.addEventListener('touchstart', ev => ev.preventDefault(), { passive: false }); k._halt = true; }
  };

  const linie = (l: Linie, k: string) => {
    const g = f[l]; if (!g) return null;
    return <line x1={px(xVon)} x2={px(xBis)} y1={py(g(xVon))} y2={py(g(xBis))} className={k} />;
  };
  const residuen = (l: Linie) => {
    const g = f[l]; if (!g) return null;
    return PUNKTE.map((p, i) => <line key={`r${l}${i}`} x1={px(p.at)} x2={px(p.at)} y1={py(p.y)} y2={py(g(p.x))} className="k9-residuum" />);
  };
  const quadrate = (l: Linie, k: string) => {
    const g = f[l]; if (!g) return null;
    return PUNKTE.map((p, i) => {
      const s = Math.abs(p.y - g(p.x)) * ky; if (s < 0.5) return null;
      // Von zwei Personen auf derselben Stufe: Quadrat der linken nach links, der rechten nach rechts; bei Lage 5 nach links.
      const links = p.at < p.x - 1e-9 || (Math.abs(p.at - p.x) < 1e-9 && p.x >= 5);
      return <rect key={`q${l}${i}`} x={links ? px(p.at) - s - 1 : px(p.at) + 1} y={Math.min(py(p.y), py(g(p.x)))} width={s} height={s} className={k} />;
    });
  };
  const yTicks = Array.from({ length: 11 }, (_, i) => i);
  const xTicks = xVon === 0 ? [0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5];

  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg k9-wolke${griffe ? ' zieht' : ''}`}
    {...(griffe ? { role: 'group', 'aria-label': label ?? 'Linie einzeichnen' } : { 'aria-hidden': true, focusable: false })}>
    <defs><clipPath id={clip}><rect x={px(xVon)} y={pt} width={px(xBis) - px(xVon)} height={plotH} /></clipPath></defs>
    {yTicks.map(v => <g key={`y${v}`}>
      {v > 0 ? <line x1={px(xVon)} x2={px(xBis)} y1={py(v)} y2={py(v)} className={v % 2 ? 'af-gitter k9-gitter-fein' : 'af-gitter'} /> : null}
      {v % 2 ? null : <text x={pl - 7} y={py(v) + 4} textAnchor="end" className="af-text">{String(v)}</text>}
    </g>)}
    {xTicks.map(v => <g key={`x${v}`}>
      <line x1={px(v)} x2={px(v)} y1={unten} y2={unten + 5} className="af-achsenlinie" />
      <text x={px(v)} y={unten + 19} textAnchor="middle" className="af-text">{String(v)}</text>
    </g>)}
    <line x1={px(xVon)} x2={px(xBis)} y1={unten} y2={unten} className="af-achsenlinie" />
    <line x1={px(xVon)} x2={px(xVon)} y1={pt} y2={unten} className="af-achsenlinie" />
    <text x={4} y={14} className="af-text fett">{bild.lehrbuch ? 'y: Lebenszufriedenheit' : 'Lebenszufriedenheit'}</text>
    <text x={W - pr} y={unten + 36} textAnchor="end" className="af-text fett">{bild.lehrbuch ? 'x: Lage' : 'Lage'}</text>
    {griffe ? griffe.map((g, i) => <rect key={`s${i}`} x={px(g.spalte[0])} width={px(g.spalte[1]) - px(g.spalte[0])} y={pt} height={plotH} className="k9-spalte"
      onPointerDown={runter(i, false)} onPointerMove={bewegen(i)} onPointerUp={los} onPointerCancel={los}
      onClick={e => { if (zieht.current === null) setzeAus(i, e); }} />) : null}
    <g clipPath={`url(#${clip})`}>
      {bild.baender?.mittel ? <rect x={px(xVon)} width={px(xBis) - px(xVon)} y={py(YQUER + bild.baender.mittel)} height={2 * bild.baender.mittel * ky} className="af-band k9-band mittel" /> : null}
      {bild.baender?.gerade ? (() => {
        const h = bild.baender.gerade;
        return <polygon points={[[xVon, beste(xVon) + h], [xBis, beste(xBis) + h], [xBis, beste(xBis) - h], [xVon, beste(xVon) - h]].map(([x, y]) => `${px(x)},${py(y)}`).join(' ')} className="af-band k9-band gerade" />;
      })() : null}
      {bild.geist ? quadrate(bild.geist, 'k9-quadrat geist') : null}
      {bild.quadrate ? quadrate(bild.quadrate, 'k9-quadrat') : null}
      {bild.residuen ? residuen(bild.residuen) : null}
      {bild.mittel ? linie('mittel', 'k9-mittel') : null}
      {bild.beste ? (bild.nullAchse
        ? <><line x1={px(0)} x2={px(0.5)} y1={py(beste(0))} y2={py(beste(0.5))} className="k9-beste verlaengert" />
          <line x1={px(0.5)} x2={px(xBis)} y1={py(beste(0.5))} y2={py(beste(xBis))} className="k9-beste" /></>
        : linie('beste', 'k9-beste')) : null}
      {bild.du ? linie('du', 'k9-du') : null}
      {bild.waagerecht !== undefined ? linie('waagerecht', 'k9-du') : null}
    </g>
    {PUNKTE.map((p, i) => <circle key={`p${i}`} cx={px(p.at)} cy={py(p.y)} r={r} className="af-punkt a k9-punkt" />)}

    {/* Lehrbuch Aufgabe 1: Gerade bis x = 0 (b₀), Steigungsdreieck (b₁), ein Residuum beschriftet, Gleichung */}
    {bild.lehrbuch === 'gerade' ? <g className="af-erscheint">
      <circle cx={px(0)} cy={py(B0)} r={5} className="k9-b0" />
      <text x={px(0) + 8} y={py(B0) + 20} className="af-text fett">{schmal ? 'b₀ = 4' : 'b₀ = 4 (Konstante)'}</text>
      <path d={`M${px(1.5)},${py(5.5)} H${px(2.5)} V${py(6.5)}`} className="k9-dreieck" />
      <text x={px(2)} y={py(5.5) + 16} textAnchor="middle" className="af-text">1</text>
      {/* b₁ innen im Steigungsdreieck, damit es keinen Punkt überdeckt (Gegenlesung K09) */}
      <text x={px(2.5) - 3} y={py(5.5) - 4} textAnchor="end" className="af-text fett">{schmal ? 'b₁' : 'b₁ = 1'}</text>
      <text x={px(PUNKTE[4].at) - r - 4} y={py(7.55)} textAnchor="end" className="af-text">{schmal ? 'e = y − ŷ' : 'Residuum e = y − ŷ'}</text>
      <text x={px(5.45)} y={py(beste(5.45)) - 12} textAnchor="end" className="af-text fett">ŷ = 4 + 1 × x</text>
    </g> : null}

    {/* Lehrbuch Aufgabe 2: Abstand der Person (1 | 4) zum Mittelwert = erklärt + Residuum */}
    {bild.lehrbuch === 'zerlegung' ? <g className="af-erscheint">
      <text x={px(5.45)} y={py(YQUER) + 17} textAnchor="end" className="af-text fett">ȳ = 7</text>
      <text x={px(5.45)} y={py(beste(5.45)) - 12} textAnchor="end" className="af-text fett">ŷ = 4 + 1 × x</text>
      <circle cx={px(ZP.x)} cy={py(ZP.y)} r={r + 5} className="k9-ring" />
      <line x1={px(ZP.x)} x2={px(ZP.x)} y1={py(beste(ZP.x))} y2={py(YQUER)} className="k9-erklaert" />
      <line x1={px(ZP.x)} x2={px(ZP.x)} y1={py(ZP.y) - r} y2={py(beste(ZP.x))} className="k9-residuum dick" />
      <path d={`M${px(ZP.x) - 10},${py(ZP.y)} h-5 V${py(YQUER)} h5`} className="k9-gesamt" />
      <text x={px(ZP.x) + 8} y={py(ZP.y + 0.35) + 4} className="af-text fett">{schmal ? mitVz(ZERLEGT.residual) : `Residuum ${mitVz(ZERLEGT.residual)}`}</text>
      <text x={px(ZP.x) + 8} y={py(5.7) + 4} className="af-text fett">{schmal ? mitVz(ZERLEGT.explained) : `erklärt ${mitVz(ZERLEGT.explained)}`}</text>
      <text x={px(ZP.x) - 15} y={py(ZP.y) + 26} className="af-text fett">{schmal ? `gesamt ${mitVz(ZERLEGT.total)}` : `gesamt y − ȳ = ${mitVz(ZERLEGT.total)}`}</text>
    </g> : null}

    {/* Griffe: gezeichneter Knopf, große Trefferfläche, darüber ein natives Feld für VoiceOver und Tastatur */}
    {griffe ? griffe.map((g, i) => {
      const cx = px(g.x), cy = py(g.wert);
      return <g key={`g${i}`}>
        <g className="af-griff" aria-hidden="true">
          {fokus === i ? <circle cx={cx} cy={cy} r={17} className="af-fokus" /> : null}
          <circle cx={cx} cy={cy} r={10} className="k9-griff-knopf" />
        </g>
        <circle ref={halt} cx={cx} cy={cy} r={22} className="k9-griff-ziel"
          onPointerDown={runter(i, true)} onPointerMove={bewegen(i)} onPointerUp={los} onPointerCancel={los} />
        <NativSchieber x={cx} y={cy} min={0} max={10} schritt={0.5} wert={g.wert} senkrecht label={g.label}
          wertText={`${g.label}: ${de(g.wert, 1)}${g.lage ? `; ${g.lage}` : ''}`} onWert={v => g.setze(v)} onKeyDown={taste(i)}
          feldRef={el => { felder.current[i] = el; }} onFocus={() => setFokus(i)} onBlur={() => setFokus(null)} />
      </g>;
    }) : null}
  </svg>;
}

/**
 * Durchschnittsquadrate unter dem Diagramm (Varianz als Fläche, Seite als Standardabweichung bzw. typischer Fehler), im selben
 * Maßstab wie die senkrechte Achse des Diagramms darüber. Eigenes Bild, damit nichts Punkte, Bänder oder Linien verdeckt (F5).
 */
function Flaechen({ W, flaechen }: { W: number; flaechen: Flaeche[] }) {
  if (W < 160 || !flaechen.length) return null;
  const ky = Math.round(klemmen(W * 0.58, 220, 300)) / 10;
  const spalte = Math.min(220, (W - 8) / flaechen.length);
  const hoch = Math.max(...flaechen.map(f => f.seite * ky));
  const H = hoch + 44;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg k9-flaechen">
    {flaechen.map((fl, i) => {
      const s = fl.seite * ky, x = 4 + i * spalte;
      return <g key={fl.klasse} className="af-erscheint">
        <rect x={x} y={hoch - s + 2} width={s} height={s} className={`k9-flaeche ${fl.klasse}`} />
        <text x={x} y={hoch + 20} className="af-text fett">{fl.text}</text>
        <text x={x} y={hoch + 37} className="af-text">{fl.unter}</text>
      </g>;
    })}
  </svg>;
}

/** Balken für Quadratsummen: je Zeile Beschriftung und Balken; `gespart` zeichnet den Unterschied der ersten zwei Zeilen als Klammer. */
function Summen({ W, zeilen, max, gespart }: { W: number; zeilen: { text: string; wert: number; klasse: string }[]; max: number; gespart?: boolean }) {
  if (W < 160 || !zeilen.length) return null;
  const pl = 4, pr = 14, breite = W - pl - pr, x = (v: number) => pl + Math.min(v, max) / max * breite;
  const zeile = 40, oben = gespart ? 26 : 4, H = oben + zeilen.length * zeile;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg k9-summen">
    {zeilen.map((z, i) => <g key={z.klasse}>
      <text x={pl} y={oben + i * zeile + 13} className="af-text fett">{z.text}</text>
      <rect x={pl} y={oben + i * zeile + 19} width={Math.max(1, x(z.wert) - pl)} height={14} rx={3} className={`k9-balken ${z.klasse}`} />
    </g>)}
    {gespart && zeilen.length > 1 ? <g className="af-erscheint">
      <rect x={x(zeilen[1].wert)} y={oben + zeile + 19} width={x(zeilen[0].wert) - x(zeilen[1].wert)} height={14} rx={3} className="k9-gespart" />
      <path d={`M${x(zeilen[1].wert)},${oben + 2} v-6 H${x(zeilen[0].wert)} v6`} className="k9-klammer" />
      <text x={(x(zeilen[0].wert) + x(zeilen[1].wert)) / 2} y={oben - 9} textAnchor="middle" className="af-text fett">{`gespart: ${num(zeilen[0].wert - zeilen[1].wert)}`}</text>
    </g> : null}
  </svg>;
}

/** Nach „Zeig es mir“: Zusatz an der richtigen Option; die eigene Wahl bleibt markiert. */
const Richtig = () => <span className="k9-richtig"> <span aria-hidden="true">←</span> richtig</span>;

/** Wahl unter einem Bild: native Radios, nach dem Lösen gesperrt mit der eigenen Wahl; `richtig` markiert nach „Zeig es mir“ die Lösung. */
function Wahl({ name, frage, optionen, wahl, setWahl, fertig, richtig, klasse }: {
  name: string; frage: string; optionen: [string, string][]; wahl: string | null; setWahl: (k: string) => void; fertig: boolean; richtig?: string | null; klasse?: string;
}) {
  return <fieldset className={`af-wahl${klasse ? ' ' + klasse : ''}`} disabled={fertig}>
    <legend>{frage}</legend>
    {optionen.map(([k, text]) => <label key={k}><input type="radio" name={name} value={k} checked={wahl === k} onChange={() => setWahl(k)} />{text}{richtig === k ? <Richtig /> : null}</label>)}
  </fieldset>;
}

/* ---------- Zeichen für die Legenden ---------- */

const Z = {
  punkt: <circle cx={11} cy={8} r={5.5} className="af-punkt a" />,
  du: <line x1={1} x2={21} y1={12} y2={4} className="k9-du" />,
  duWaagerecht: <line x1={1} x2={21} y1={8} y2={8} className="k9-du" />,
  beste: <line x1={1} x2={21} y1={12} y2={4} className="k9-beste" />,
  mittel: <line x1={1} x2={21} y1={8} y2={8} className="k9-mittel" />,
  residuum: <line x1={11} x2={11} y1={1} y2={15} className="k9-residuum" />,
  quadrat: <rect x={4} y={2} width={13} height={13} className="k9-quadrat" />,
  geist: <rect x={4} y={2} width={13} height={13} className="k9-quadrat geist" />,
  griff: <circle cx={18} cy={5} r={4} className="k9-griff-knopf" />,
  erklaert: <line x1={11} x2={11} y1={1} y2={15} className="k9-erklaert" />,
  gesamt: <path d="M14,2 h-5 V14 h5" className="k9-gesamt" />,
  dreieck: <path d="M2,14 H18 V2" className="k9-dreieck" />,
  bandMittel: <rect x={1} y={3} width={20} height={10} className="af-band k9-band mittel" />,
  bandGerade: <rect x={1} y={3} width={20} height={10} className="af-band k9-band gerade" />,
  flaecheMittel: <rect x={4} y={1} width={14} height={14} className="k9-flaeche mittel" />,
  flaecheBeste: <rect x={6} y={3} width={10} height={10} className="k9-flaeche beste" />,
};

const BEISPIEL = 'Ein kleines Rechenbeispiel mit acht Personen, keine echten Befragten: wirtschaftliche Lage von 1 = sehr schlecht bis 5 = sehr gut, Lebenszufriedenheit von 0 bis 10.';

/** Werte-Tabelle unter einem Bild (zeigt nur, was im Teil schon zu sehen ist). */
function Tabelle({ titel, spalten, zeile, fuss }: { titel: string; spalten: string[]; zeile: (i: number) => (string | number)[]; fuss?: (string | number)[] }) {
  return <details className="af-werte">
    <summary>Werte als Tabelle</summary>
    <table className="daten">
      <caption>{titel}</caption>
      <thead><tr><th scope="col">Person</th><th scope="col">Lage</th><th scope="col">Zufriedenheit</th>{spalten.map(s => <th key={s} scope="col">{s}</th>)}</tr></thead>
      <tbody>{EIGHT.map((p, i) => <tr key={i}><th scope="row">{i + 1}</th><td>{p.x}</td><td>{p.y}</td>{zeile(i).map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
      {fuss ? <tfoot><tr><th scope="row" colSpan={3}>Quadratsumme</th>{fuss.map((v, j) => <td key={j}>{v}</td>)}</tr></tfoot> : null}
    </table>
  </details>;
}

const BEDIENUNG = ' Ziehen an den runden Griffen mit Maus oder Finger, Tippen in die Spalte über 1 oder 5 setzt den Griff; mit der Tastatur: Tab zum Griff, dann Pfeil hoch oder runter.';

/* =============================================================================================
   Aufgabe 1, Schritt 1: die Gerade mit den kleinsten Quadraten (Residuum, kleinste Quadrate, Steigung und Konstante)
   ============================================================================================= */

const STEIGUNG: [string, string][] = K.steigungOptionen.map(v => [String(v), `${de(v, v % 1 ? 1 : 0)} ${v === 1 ? 'Punkt' : 'Punkte'}`]);
const KONSTANTE: [string, string][] = K.konstanteOptionen.map(v => [String(v), String(v)]);
const HINWEIS_STEIGUNG: Record<string, string> = {
  '0.5': 'Die Steigung ist zu klein: Geh auf der grünen Geraden eine Stufe nach rechts und lies ab, wie viel höher sie dann liegt.',
  '4': 'Das ist der Anstieg über mehrere Stufen. Gefragt ist eine einzige Stufe.',
  '5': 'Das ist eine Höhe der Geraden, nicht ihr Anstieg je Stufe.',
};
const HINWEIS_KONSTANTE: Record<string, string> = {
  '0': 'Die Gerade trifft die senkrechte Achse nicht bei 0. Folge der gepunkteten Verlängerung bis Lage 0.',
  '5': 'Das ist ihre Höhe bei Lage 1. Gefragt ist Lage 0.',
  '6': 'Das ist ihre Höhe bei Lage 2. Gefragt ist Lage 0.',
};

function GeradeAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [h, setH] = useState<Hoehen>(ANFASSEN_GERADE.start);
  const [steig, setSteig] = useState<string | null>(null);
  const [konst, setKonst] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const setze = (i: 0 | 1, v: number) => setH(alt => (i === 0 ? [runden1(v), alt[1]] : [alt[0], runden1(v)]));
  const f = durch(h), sq = quadratsumme(f);

  const stufen: Stufe[] = [
    { titel: 'Eine eigene Gerade',
      aufgabe: {
        auftrag: <>Jeder Punkt ist eine Person: ihre wirtschaftliche Lage und ihre Lebenszufriedenheit. Zieh die beiden Griffe so, dass deine Gerade die Punkte möglichst gut trifft.{BEDIENUNG}</>,
        pruefen: () => (sq <= K.passtSse + 1e-9 ? { ok: true } : { ok: false, hinweis: richtung(f) }),
        hilfe: 'Achte darauf, dass links wie rechts etwa gleich viele Punkte über und unter deiner Geraden liegen.',
        gezeigt: 'So liegt eine gut passende Gerade (grün). Deine Gerade bleibt gestrichelt im Bild; im nächsten Teil verschiebst du sie weiter.',
      },
      satz: <>Die senkrechten Linien zeigen, wie weit jede Person neben deiner Geraden liegt: ihr <Begriff id="residuum">Residuum</Begriff>, beobachtet minus vorhergesagt.</>,
      zahlen: 'Liegt der Punkt über der Geraden, ist es positiv, darunter negativ. Wie man alle Residuen zu einer Zahl zusammenfasst, zeigt der nächste Teil.',
      bild: `Acht Personen als Punkte, Lage und Lebenszufriedenheit: ${LISTE}. Darüber deine Gerade mit je einem Griff über Lage 1 und Lage 5; beim Verstellen sagt der Griff, wie viele Punkte links, in der Mitte und rechts über und unter ihr liegen.${fertig(0) ? ' Von jedem Punkt führt eine senkrechte Linie zu deiner Geraden.' : ''}` },
    { titel: 'Die kleinste Quadratsumme',
      aufgabe: {
        auftrag: <>Jedes Residuum wird quadriert, im Bild als Quadrat: So heben sich Plus und Minus nicht auf, und große Abstände zählen viel mehr. Alle Quadrate zusammen heißen Quadratsumme. Verschieb die Griffe, bis die Quadratsumme höchstens {de(K.zielSse, 1)} ist.</>,
        pruefen: () => (sq <= K.zielSse + 1e-9 ? { ok: true } : { ok: false, hinweis: `Die Quadrate deiner Geraden ergeben zusammen ${num(sq)}. ${richtung(f)}` }),
        hilfe: 'Schau auf das größte Quadrat: Schieb die Gerade näher an diese Person, aber so, dass die anderen Quadrate dabei nicht stärker wachsen.',
      },
      satz: <>Die Regression wählt die Gerade mit der kleinsten Quadratsumme, nach der <Begriff id="kleinste-quadrate">Methode der kleinsten Quadrate</Begriff>. Hier ist das die grüne Gerade.</>,
      zahlen: `Ihre Quadratsumme ist ${EIGHT_LINE.sse}, deine ${num(sq)}. Keine Gerade kommt mit weniger als ${EIGHT_LINE.sse} aus. Die Residuen der grünen Geraden sind ${ANFASSEN_GERADE.residualsLine.map(mitVz).join(', ')}: Zusammen ergeben sie 0, jedes Quadrat zählt 1 oder 0.`,
      bild: `Die Punkte mit deiner Geraden; an jeder senkrechten Linie ein Quadrat, so breit wie die Linie lang ist. Unter dem Bild ein Balken für die Quadratsumme deiner Geraden.${fertig(1) ? ' Dazu die grüne Gerade mit ihren Residuen und Quadraten und ein zweiter Balken für ihre Quadratsumme.' : ''}` },
    { titel: 'Steigung und Konstante',
      aufgabe: {
        auftrag: <>Die grüne Gerade ist jetzt nach links bis Lage 0 verlängert. Lies zwei Zahlen ab: Um wie viel steigt sie, wenn die Lage um eine Stufe steigt? Und wie hoch liegt sie bei Lage 0? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!steig || !konst) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst bei beiden Fragen eine Antwort.' };
          if (steig === String(K.steigung) && konst === String(K.konstante)) return { ok: true };
          return { ok: false, hinweis: [HINWEIS_STEIGUNG[steig], HINWEIS_KONSTANTE[konst]].filter(Boolean).join(' ') };
        },
        hilfe: 'Die Gitterlinien liegen eine Einheit auseinander. Lies die Höhe der grünen Geraden über Lage 1 und über Lage 2 ab.',
        gezeigt: 'Richtig ist: Steigung 1 Punkt, Konstante 4; „← richtig“ steht daneben. Deine Wahl bleibt markiert.',
      },
      satz: <>Den Anstieg je Stufe nennt man <Begriff id="regressionskoeffizient">Steigung</Begriff> (b₁), die Höhe bei Lage 0 Konstante (b₀). Die Gerade sagt also {nb('4 + 1 × Lage')} vorher.</>,
      zahlen: <>Unten siehst du, wie Lehrbücher das zeichnen: {nb('ŷ = b₀ + b₁ × x')}. ŷ („y Dach“) ist die <Begriff id="vorhersage">Vorhersage</Begriff>, {nb('e = y − ŷ')} das Residuum, {nb('b₀ = 4')} die <Begriff id="konstante">Konstante</Begriff>. Die Gerade ist ein Modell: Sie nimmt an, dass jede Stufe gleich viel ausmacht. In Schritt 2 rechnet R die beiden Zahlen für die echten Befragten aus.</>,
      bild: `Die grüne Gerade, nach links bis Lage 0 gepunktet verlängert; die waagerechte Achse beginnt bei 0, Gitterlinien liegen eine Einheit auseinander. Wie hoch die grüne Gerade über Lage 1 bis 5 liegt, steht in der Tabelle (Spalte „grüne Gerade sagt“). Unter dem Bild zwei Fragen zur Wahl.${fertig(2) ? ' Nach dem Prüfen das Lehrbuch-Bild: die Gerade ŷ = 4 + 1 × x trifft die senkrechte Achse bei b₀ = 4, ein Steigungsdreieck zeigt eine Stufe nach rechts und b₁ = 1 nach oben, senkrechte Linien zeigen die Residuen e = y − ŷ.' : ''}` },
  ];

  const ziehen = (stufe === 0 && !fertig(0)) || (stufe === 1 && !fertig(1));
  const bild: Bild = stufe === 0
    ? { du: h, ...(fertig(0) ? { residuen: 'du' as const } : {}), ...(status[0] === 'gezeigt' ? { beste: true } : {}) }
    : stufe === 1
      ? (fertig(1) ? { du: h, beste: true, residuen: 'beste', quadrate: 'beste' } : { du: h, residuen: 'du', quadrate: 'du' })
      : (fertig(2) ? { beste: true, residuen: 'beste', lehrbuch: 'gerade' } : { beste: true, nullAchse: true });
  const vonVorn = () => { setH(ANFASSEN_GERADE.start); setSteig(null); setKonst(null); };
  const Wb = Math.min(W, 680);
  const griffe: Griff[] | undefined = ziehen ? [
    { x: 1, wert: h[0], setze: v => setze(0, v), label: 'Deine Gerade über Lage 1', spalte: [0.62, 1.38], lage: lageText(f, true) },
    { x: 5, wert: h[1], setze: v => setze(1, v), label: 'Deine Gerade über Lage 5', spalte: [4.62, 5.38], lage: lageText(f, true) },
  ] : undefined;

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn}
    stand={JSON.stringify([stufe, steig, konst, stufe === 2 ? 0 : h])}>
    <div className="af-bild" ref={ref}>
      <Wolke W={Wb} bild={bild} griffe={griffe} label="Deine Gerade einzeichnen: zwei Griffe, über Lage 1 und über Lage 5" />
    </div>
    <p className="af-achse">{BEISPIEL}</p>
    <Legende eintraege={[
      [Z.punkt, 'eine Person'],
      !!bild.du && [ziehen ? <>{Z.du}{Z.griff}</> : Z.du, ziehen ? 'deine Gerade mit Griffen' : 'deine Gerade (gestrichelt)'],
      !!bild.beste && [Z.beste, bild.lehrbuch ? 'Regressionsgerade ŷ = 4 + 1 × x' : stufe === 0 ? 'eine gut passende Gerade' : 'Gerade der kleinsten Quadrate'],
      !!bild.residuen && [Z.residuum, 'Residuum'],
      !!bild.quadrate && [Z.quadrat, 'quadriertes Residuum'],
      bild.lehrbuch === 'gerade' && [Z.dreieck, 'Steigungsdreieck'],
    ]} />
    {stufe === 1 ? <>
      <div className="af-bild">
        <Summen W={Wb} max={60} zeilen={[
          { text: `deine Gerade: ${num(sq)}`, wert: sq, klasse: 'du' },
          ...(fertig(1) ? [{ text: `grüne Gerade: ${EIGHT_LINE.sse}`, wert: EIGHT_LINE.sse, klasse: 'beste' }] : []),
        ]} />
      </div>
      {ziehen ? <p className="sr-only" aria-live="polite">{`Quadratsumme deiner Geraden: ${num(sq)}.`}</p> : null}
    </> : null}
    {stufe === 2 ? <>
      <Wahl name="k9-steigung" frage="Um wie viel steigt die grüne Gerade je Stufe Lage?" optionen={STEIGUNG} wahl={steig} setWahl={setSteig}
        fertig={fertig(2)} richtig={status[2] === 'gezeigt' ? String(K.steigung) : null} />
      <Wahl name="k9-konstante" frage="Wie hoch liegt sie bei Lage 0?" optionen={KONSTANTE} wahl={konst} setWahl={setKonst}
        fertig={fertig(2)} richtig={status[2] === 'gezeigt' ? String(K.konstante) : null} />
    </> : null}
    {stufe < 2 ? <Tabelle titel={`Das Beispiel: acht Personen mit deiner Geraden${stufe === 1 && fertig(1) ? ' und der grünen Geraden' : ''}`}
      spalten={['deine Gerade sagt', 'Residuum', ...(stufe === 1 ? ['Quadrat'] : []), ...(stufe === 1 && fertig(1) ? ['grüne Gerade sagt', 'Residuum', 'Quadrat'] : [])]}
      zeile={i => { const p = EIGHT[i], d = f(p.x), b = beste(p.x); return [num(d), num(p.y - d), ...(stufe === 1 ? [num((p.y - d) ** 2)] : []), ...(stufe === 1 && fertig(1) ? [num(b), num(p.y - b), num((p.y - b) ** 2)] : [])]; }}
      fuss={stufe === 1 ? ['', '', num(sq), ...(fertig(1) ? ['', '', String(EIGHT_LINE.sse)] : [])] : undefined} />
      : <Tabelle titel="Das Beispiel: acht Personen und die grüne Gerade" spalten={['grüne Gerade sagt', 'Residuum']}
        zeile={i => { const p = EIGHT[i]; return [num(beste(p.x)), num(p.y - beste(p.x))]; }} />}
  </Stufen>;
}

/* =============================================================================================
   Aufgabe 2, Schritt 1: Besser als der Mittelwert? (Varianz als Bild, R², das Band um die Gerade)
   ============================================================================================= */

const SCHAETZUNG = (i: number) => i * 5;
const BAND: [string, string][] = [['gerade', 'das Band um die Gerade'], ['mittel', 'das Band um den Mittelwert'], ['gleich', 'beide sind gleich breit']];
const HEISST: [string, string][] = [
  ['naeher', 'Mit der Lage liegt die Vorhersage typischerweise näher an den Personen.'],
  ['genau', 'Mit der Lage trifft die Vorhersage jede Person genau.'],
  ['einiger', 'Mit der Lage sind sich die Personen einiger geworden.'],
];
const FL_MITTEL: Flaeche = { seite: K.sd, text: `Varianz ${de(K.varianz, 2)}`, unter: `Seite ${de(K.sd, 2)}`, klasse: 'mittel' };
const FL_GERADE: Flaeche = { seite: K.fehler, text: `Varianz der Residuen ${num(K.fehlerVarianz)}`, unter: `Seite ${num(K.fehler)}`, klasse: 'beste' };

function GueteAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [c, setC] = useState(K.linieStart);
  const [si, setSi] = useState(10);
  const [bewegt, setBewegt] = useState(false);
  const [band, setBand] = useState<string | null>(null);
  const [heisst, setHeisst] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const sqC = quadratsumme(() => c), E = SCHAETZUNG(si);

  const stufen: Stufe[] = [
    { titel: 'Ohne die Lage',
      aufgabe: {
        auftrag: <>Ohne die Lage kannst du allen Personen nur einen Wert vorhersagen: eine waagerechte Linie. Schieb sie dorthin, wo die Quadrate ihrer Residuen zusammen am kleinsten sind. Ziehen am Griff rechts, Tippen ins Bild setzt die Linie; mit der Tastatur: Tab zum Griff, dann Pfeil hoch oder runter.</>,
        pruefen: () => (Math.abs(c - YQUER) <= K.linieTol + 1e-9 ? { ok: true }
          : { ok: false, hinweis: `Deine Linie liegt bei ${de(c, 1)}. Schieb sie ${c > YQUER ? 'tiefer' : 'höher'} und schau, ob die Summe am Balken kleiner wird.` }),
        hilfe: 'Denk an die Wippe aus Sitzung 3: Wo wären die Personen mit ihren Abständen nach oben und nach unten im Gleichgewicht?',
        gezeigt: 'So liegt die Linie mit den kleinsten Quadraten (grau gepunktet). Deine Linie bleibt gestrichelt im Bild.',
      },
      satz: <>Die Quadrate werden am kleinsten, wenn die Linie beim <Begriff id="mittelwert">Mittelwert</Begriff> liegt, hier 7. Ihr Durchschnittsquadrat ist die <Begriff id="varianz">Varianz</Begriff>, die du aus Sitzung 7 kennst.</>,
      zahlen: `Die Quadrate um 7 ergeben zusammen ${K.sq}. R teilt durch n − 1 = 7 statt durch 8, wie in Sitzung 4: Die Abweichungen sind vom Mittelwert derselben Daten aus gemessen und fielen sonst etwas zu klein aus. ${K.sq} ÷ 7 = ${de(K.varianz, 2)} ist das graue Quadrat unter dem Bild. Seine Seite, √${de(K.varianz, 2)} = ${de(K.sd, 2)}, ist die Standardabweichung aus Sitzung 4. Kurz gesagt: Die Varianz ist eine Fläche, die Standardabweichung ihre Seite.`,
      bild: `Die acht Personen als Punkte, Lage und Lebenszufriedenheit: ${LISTE}. Darüber deine waagerechte Linie mit einem Griff am rechten Rand (er sagt, wie viele Punkte über und unter ihr liegen); von jedem Punkt eine senkrechte Linie zu ihr und daran ein Quadrat. Unter dem Bild ein Balken für die Summe der Quadrate.${fertig(0) ? ` Die graue Linie mit den kleinsten Quadraten liegt bei 7; unter dem Bild ein graues Quadrat mit der Fläche ${de(K.varianz, 2)} und der Seite ${de(K.sd, 2)}.` : ''}` },
    { titel: 'Mit der Lage',
      aufgabe: {
        auftrag: <>Mit der Lage sagt die grüne Gerade aus Aufgabe 1 vorher. Ihre Quadrate (orange) sind kleiner als die um den Mittelwert (blass). Welcher Anteil der blassen Fläche fällt mit der Geraden weg? Schätz am Bild oder rechne mit den Summen aus Teil 1 und aus Aufgabe 1; stell deinen Wert am Regler ein.</>,
        pruefen: () => {
          if (!bewegt) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst deine Schätzung am Regler ein.' };
          if (Math.abs(E - R2 * 100) <= K.r2Tol + 1e-9) return { ok: true };
          return { ok: false, hinweis: `Die Gerade spart ${E < R2 * 100 ? 'mehr' : 'weniger'}, als du schätzt.` };
        },
        hilfe: 'Leg die beiden Balken unter dem Bild gedanklich übereinander: Welcher Teil des oberen Balkens fehlt beim unteren? Rechnen geht auch: gesparte Summe geteilt durch die Summe um den Mittelwert.',
        gezeigt: `Richtig sind etwa zwei Drittel (${K.r2Prozent} %). Deine Schätzung bleibt am Regler stehen.`,
      },
      satz: <>Die Gerade spart {K.sq - K.sqGerade} von {K.sq}, also zwei Drittel der Quadratfläche. Diesen Anteil nennt man <Begriff id="r-quadrat">R²</Begriff>, den erklärten Varianzanteil.</>,
      zahlen: nb(`R² = (${K.sq} − ${K.sqGerade}) ÷ ${K.sq} = 1 − ${K.sqGerade} ÷ ${K.sq} ≈ ${de(R2, 2)}`) + `; du hattest ${E} % geschätzt. Kurz gesagt: R² ist der Anteil der Quadrate um den Mittelwert, den die Gerade wegnimmt. 0 heißt: nicht besser als der Mittelwert; 1 heißt: alle Punkte auf der Geraden. Mit einer UV ist R² das Quadrat von Pearsons r aus Sitzung 6: Hier ist r ≈ ${de(K.r, 2)}, und ${de(K.r, 2)} × ${de(K.r, 2)} ≈ ${de(R2, 2)}.`,
      bild: `Die graue Mittelwert-Linie mit ihren Quadraten blass, die grüne Gerade mit ihren Quadraten orange. Unter dem Bild zwei Balken mit den Summen der blassen und der orangen Quadrate, ${K.sq} und ${K.sqGerade}, und ein Regler für deine Schätzung.${fertig(1) ? ` Nach dem Prüfen zeigt eine Klammer den gesparten Teil, ${K.sq - K.sqGerade}.` : ''}` },
    { titel: 'Das Band um die Gerade',
      aufgabe: {
        auftrag: <>Um den Mittelwert liegt das Band aus Sitzung 4: eine Standardabweichung nach oben und nach unten. Um die Gerade liegt ein Band, das genauso aus ihren Residuen gerechnet ist. Vergleich die beiden und wähl unter dem Bild.</>,
        pruefen: () => {
          if (!band || !heisst) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst bei beiden Fragen eine Antwort.' };
          if (band === 'gerade' && heisst === 'naeher') return { ok: true };
          return { ok: false, hinweis: [
            band !== 'gerade' ? 'Miss beide Bänder senkrecht, von der Linie bis zum Rand: Welches reicht weniger weit?' : '',
            heisst === 'genau' ? 'Auch an der Geraden liegen die Personen daneben; schau auf ihre Residuen.' : '',
            heisst === 'einiger' ? 'Die Personen und ihre Antworten sind dieselben wie vorher. Geändert hat sich die Vorhersage.' : '',
          ].filter(Boolean).join(' ') };
        },
        hilfe: 'Ein Band zeigt, wie weit die Personen typischerweise von ihrer Linie entfernt liegen.',
        gezeigt: 'Richtig ist: Das Band um die Gerade ist schmaler, und mit der Lage liegt die Vorhersage typischerweise näher an den Personen; „← richtig“ steht daneben. Deine Wahl bleibt markiert.',
      },
      satz: <>Die halbe Breite des Bands um die Gerade ist ihr typischer Fehler. In der Ausgabe von R heißt er <Begriff id="standardfehler-schaetzung">Standardfehler der Schätzung</Begriff>.</>,
      zahlen: `Gerechnet wird er wie die Standardabweichung, nur aus den Residuen: Quadratsumme ${K.sqGerade}, geteilt durch n − 2 = 6, weil die Gerade zwei Zahlen aus denselben Daten nimmt; die Wurzel ist ${num(K.fehler)}, um den Mittelwert waren es ${de(K.sd, 2)}. Wie viele im Band liegen, steht in Verstehen (Das Band um die Gerade). Nicht verwechseln: Der Standardfehler aus Sitzung 7 sagt, wie stark eine Zahl wie die Steigung von Stichprobe zu Stichprobe schwankt; das Band um die Gerade sagt, wie weit einzelne Personen danebenliegen. In Schritt 2 liest du R² und den Standardfehler der Schätzung für die echten Befragten.`,
      bild: `Die Punkte mit der grauen Mittelwert-Linie und der grünen Geraden; um beide ein Band, grau um die Linie, grün um die Gerade. Senkrecht gemessen reicht das graue Band gut eineinhalb Gitterabstände über und unter die Linie, das grüne einen Gitterabstand über und unter die Gerade. Unter dem Bild zwei Fragen zur Wahl.${fertig(2) ? ` Das grüne Band reicht ${num(K.fehler)} nach oben und unten, das graue ${de(K.sd, 2)}. Unter dem Bild die beiden Durchschnittsquadrate, ${de(K.varianz, 2)} und ${num(K.fehlerVarianz)}.` : ''}` },
  ];

  const bild: Bild = stufe === 0
    ? (fertig(0)
      ? { mittel: true, residuen: 'mittel', quadrate: 'mittel', ...(status[0] === 'gezeigt' ? { waagerecht: c } : {}) }
      : { waagerecht: c, residuen: 'waagerecht', quadrate: 'waagerecht' })
    : stufe === 1
      ? { mittel: true, geist: 'mittel', beste: true, residuen: 'beste', quadrate: 'beste' }
      : { mittel: true, beste: true, baender: { mittel: K.sd, gerade: K.fehler } };
  const flaechen = stufe === 0 && fertig(0) ? [FL_MITTEL] : stufe === 2 && fertig(2) ? [FL_MITTEL, FL_GERADE] : [];
  const vonVorn = () => { setC(K.linieStart); setSi(10); setBewegt(false); setBand(null); setHeisst(null); };
  const Wb = Math.min(W, 680);
  const griffe: Griff[] | undefined = stufe === 0 && !fertig(0)
    ? [{ x: 5.3, wert: c, setze: v => setC(runden1(v)), label: 'Deine waagerechte Linie', spalte: [0.5, 5.5], lage: lageText(() => c, false) }] : undefined;

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn}
    stand={JSON.stringify([stufe, c, si, band, heisst])}>
    {stufe === 1 ? <Regler label="Deine Schätzung: Mit der Geraden fällt von der blassen Fläche weg …" anzahl={21} index={si}
      setIndex={i => { setSi(i); setBewegt(true); }} anzeige={i => `${SCHAETZUNG(i)} %`} wertText={i => `${SCHAETZUNG(i)} Prozent`} /> : null}
    <div className="af-bild" ref={ref}>
      <Wolke W={Wb} bild={bild} griffe={griffe} label="Deine waagerechte Linie einzeichnen: ein Griff am rechten Rand" />
    </div>
    <p className="af-achse">{BEISPIEL} Dieselben acht wie in Aufgabe 1.</p>
    <Legende eintraege={[
      [Z.punkt, 'eine Person'],
      bild.waagerecht !== undefined && [griffe ? <>{Z.duWaagerecht}{Z.griff}</> : Z.duWaagerecht, griffe ? 'deine Linie mit Griff' : 'deine Linie (gestrichelt)'],
      !!bild.mittel && [Z.mittel, 'Mittelwert-Linie (7)'],
      !!bild.beste && [Z.beste, 'grüne Gerade aus Aufgabe 1'],
      !!bild.residuen && [Z.residuum, 'Residuum'],
      !!bild.geist && [Z.geist, 'Quadrate um den Mittelwert'],
      !!bild.quadrate && [Z.quadrat, stufe === 1 ? 'Quadrate um die Gerade' : 'quadriertes Residuum'],
      !!bild.baender && [Z.bandMittel, 'Band um den Mittelwert'],
      !!bild.baender && [Z.bandGerade, 'Band um die Gerade'],
    ]} />
    {flaechen.length ? <>
      <div className="af-bild"><Flaechen W={Wb} flaechen={flaechen} /></div>
      <Legende eintraege={[[Z.flaecheMittel, 'Durchschnittsquadrat um den Mittelwert'], flaechen.length > 1 && [Z.flaecheBeste, 'Durchschnittsquadrat der Residuen um die Gerade']]} />
    </> : null}
    {stufe <= 1 ? <div className="af-bild">
      <Summen W={Wb} max={stufe === 0 ? 60 : 20} gespart={stufe === 1 && fertig(1)} zeilen={stufe === 0
        ? [fertig(0) ? { text: `Mittelwert 7: ${K.sq}`, wert: K.sq, klasse: 'mittel' } : { text: `deine Linie: ${num(sqC)}`, wert: sqC, klasse: 'du' }]
        : [{ text: `nur der Mittelwert: ${K.sq}`, wert: K.sq, klasse: 'mittel' },
          { text: `mit der Geraden: ${K.sqGerade}`, wert: K.sqGerade, klasse: 'beste' }]} />
    </div> : null}
    {stufe === 0 && griffe ? <p className="sr-only" aria-live="polite">{`Summe der Quadrate deiner Linie: ${num(sqC)}.`}</p> : null}
    {stufe === 2 ? <>
      <Wahl name="k9-band" frage="Welches Band ist schmaler?" optionen={BAND} wahl={band} setWahl={setBand} fertig={fertig(2)}
        richtig={status[2] === 'gezeigt' ? 'gerade' : null} />
      <Wahl name="k9-heisst" frage="Was heißt das?" optionen={HEISST} wahl={heisst} setWahl={setHeisst} fertig={fertig(2)} klasse="k9-lang"
        richtig={status[2] === 'gezeigt' ? 'naeher' : null} />
    </> : null}
    <Tabelle titel={`Das Beispiel: acht Personen${stufe === 0 && !fertig(0) ? ' und deine Linie' : ', Residuen zum Mittelwert'}${stufe >= 1 ? ' und zur Geraden' : ''}`}
      spalten={stufe === 0 && !fertig(0) ? ['Residuum zu deiner Linie', 'Quadrat'] : ['Residuum zum Mittelwert', 'Quadrat', ...(stufe >= 1 ? ['Gerade sagt', 'Residuum', 'Quadrat'] : [])]}
      zeile={i => {
        const p = EIGHT[i];
        if (stufe === 0 && !fertig(0)) return [num(p.y - c), num((p.y - c) ** 2)];
        return [num(p.y - YQUER), num((p.y - YQUER) ** 2), ...(stufe >= 1 ? [num(beste(p.x)), num(p.y - beste(p.x)), num((p.y - beste(p.x)) ** 2)] : [])];
      }}
      fuss={stufe === 0 && !fertig(0) ? ['', num(sqC)] : ['', String(K.sq), ...(stufe >= 1 ? ['', '', String(K.sqGerade)] : [])]} />
  </Stufen>;
}

/**
 * Lehrbuch-Bild der Zerlegung (für Verstehen, Karte k2-r2, „Zum Nachspielen nach Teil 3“): der Abstand der markierten Person
 * zum Mittelwert, geteilt in den erklärten Teil und das Residuum; dazu die Summen 18 = 12 + 6.
 */
export function ZerlegungBild() {
  const [ref, W] = useBreite();
  return <div className="af">
    <div className="af-bild" ref={ref}><Wolke W={Math.min(W, 680)} bild={{ mittel: true, beste: true, lehrbuch: 'zerlegung' }} /></div>
    <Legende eintraege={[[Z.mittel, 'Mittelwert ȳ = 7'], [Z.beste, 'Regressionsgerade ŷ'], [Z.residuum, 'Residuum'], [Z.erklaert, 'erklärt: von ȳ bis ŷ'], [Z.gesamt, 'gesamt: von ȳ bis y']]} />
    <p className="af-hilfe-zeile">{`Die acht Personen aus Aufgabe 1 und 2. Den Abstand jeder Person zum Mittelwert teilt die Gerade in einen erklärten Teil und das Residuum, bei der markierten Person (Lage ${ZP.x}, Zufriedenheit ${ZP.y}) ${num(ZERLEGT.total)} = ${num(ZERLEGT.explained)} + (${num(ZERLEGT.residual)}). Für die Quadrate geht das nur in der Summe über alle acht auf: ${K.sq} = ${K.sq - K.sqGerade} erklärt + ${K.sqGerade} Residuen, und R² = ${K.sq - K.sqGerade} ÷ ${K.sq}.`}</p>
  </div>;
}

/** Die Baustein-Wurzel ist ein .chapter-Raster mit Seitenspalte; volle Breite über beide Spalten. */
const Voll = ({ children }: { children: ReactNode }) => <div style={{ gridColumn: '1 / -1' }}>{children}</div>;

export const AnfassenGerade = () => <Voll><GeradeAufbau /></Voll>;
export const AnfassenGuete = () => <Voll><GueteAufbau /></Voll>;
