// Die Punkte-Achse: Jede gezogene Stichprobe ist ein Punkt (K03 ein Anteil, K05 ein Unterschied in Prozentpunkten,
// K07 ein Unterschied zweier Mittelwerte). Ein wiederkehrendes Bild (Plan 2026-11-26, §3.1 Nr. 4): überall dieselben Knöpfe,
// dieselbe Ansage, derselbe umrandete neueste Punkt, dieselbe gestrichelte Bezugslinie und dasselbe Band.
// Die Werte kommen vorab in fester Folge (src/tasks/kit/stichproben.ts, fester Startwert); gezeigt wird nur, was schon gezogen ist.
import { useState, type ReactNode } from 'react';
import { mitteDer, zaehleImBand } from '@atlas/tasks/kit/stichproben';
import { Band, BandMarke } from './Band';
import { Marke } from './Marke';
import { Legende } from './Stufen';
import { deZahl, klemmen, kopfBeschriftung, normalDichte, stapeln } from './mathe';

/* ---------- Zustand: wie viele Stichproben sind gezogen, was wird angesagt? ---------- */

export type Ziehen = {
  /** Obergrenze: so viele Stichproben gibt es. */
  anzahl: number;
  gezogen: number;
  /** Ansage der letzten Ziehung (für die `aria-live`-Zeile unter den Knöpfen). */
  ansage: string;
  /** `k` weitere Stichproben ziehen, höchstens bis `anzahl`. */
  ziehen: (k: number) => void;
  /** Für „Von vorn“: nichts gezogen, keine Ansage. */
  zuruecksetzen: () => void;
};

/**
 * Zustand der Punkte-Achse im Kapitel halten (damit er beim Blättern zwischen den Teilen bleibt und Prüfen ihn kennt).
 * @param beschreibe Textfassung der Stichprobe mit Index `i` für die Ansage, z. B. `i => `Unterschied ${de(Z[i].diff, 2)}``.
 */
export function useZiehen(anzahl: number, beschreibe: (i: number) => string): Ziehen {
  const [gezogen, setGezogen] = useState(0);
  const [ansage, setAnsage] = useState('');
  const ziehen = (k: number) => {
    const neu = Math.min(anzahl, gezogen + k);
    if (neu === gezogen) { setAnsage(`Alle ${anzahl} Stichproben sind gezogen. Mehr braucht es hier nicht.`); return; }
    const letzte = beschreibe(neu - 1);
    setAnsage(neu - gezogen === 1 ? `Stichprobe ${neu}: ${letzte}.` : `${neu - gezogen} neue Stichproben, jetzt ${neu}. Die letzte: ${letzte}.`);
    setGezogen(neu);
  };
  return { anzahl, gezogen, ansage, ziehen, zuruecksetzen: () => { setGezogen(0); setAnsage(''); } };
}

/** „Neue Stichprobe ziehen“ und, ab `einzeln` gezogenen, „`viele` auf einmal“; darunter die Ansage (`aria-live`). */
export function ZiehKnoepfe({ zug, einzeln = 10, viele = 40 }: { zug: Ziehen; einzeln?: number; viele?: number }) {
  const { anzahl, gezogen } = zug, voll = gezogen >= anzahl;
  return <>
    <div className="af-knoepfe">
      <button type="button" className="knopf" aria-disabled={voll ? true : undefined} onClick={() => zug.ziehen(1)}>Neue Stichprobe ziehen</button>
      {gezogen >= einzeln ? <button type="button" className="knopf hell" aria-disabled={voll ? true : undefined}
        onClick={() => zug.ziehen(viele)}>{`${anzahl - gezogen >= viele || voll ? viele : anzahl - gezogen} auf einmal`}</button> : null}
    </div>
    <p className="af-hilfe-zeile af-ansage" aria-live="polite">{zug.ansage}</p>
  </>;
}

/* ---------- Bild ---------- */

/** Ein eigenes Band um die Mitte der Punkte (Marke am rechten Rand). */
export type AchsenBand = {
  halb: number; bearbeitbar: boolean; setze: (halb: number) => void;
  /** Name der Marke für Bildschirmleser (Standard „Rechter Rand deines Bands“). */
  label?: string;
  /** Textfassung (`aria-valuetext`) aus halber Breite und Mitte. */
  wertText: (halb: number, mitte: number) => string;
  /** Kleinste und größte halbe Breite, in Einheiten der Achse. */
  minHalb: number; maxHalb: number;
  /** Schritte der Marke: Pfeiltasten, Bild auf/ab, VoiceOver (höchstens doppelt so groß wie die Toleranz der Prüfung). */
  schritt: number; grossSchritt: number; vSchritt: number;
};

/** Zwei eigene Grenzen (etwa „95 von 100 dazwischen“, K05); Marken links und rechts. */
export type AchsenGrenzen = {
  werte: [number, number]; bearbeitbar: boolean; setze: (i: number, v: number) => void;
  /** Namen der zwei Marken (Standard „Linke Grenze“, „Rechte Grenze“). */
  label?: [string, string];
  wertText: (v: number) => string;
  schritt: number; grossSchritt: number; vSchritt: number;
};

export type PunkteAchseBildProps = {
  /** Breite in Pixeln (aus `useBreite`, höchstens etwa 680). */
  W: number;
  /** Alle Werte in fester Folge (auch die noch nicht gezogenen: So rutscht beim Ziehen kein Punkt). */
  werte: number[];
  gezogen: number;
  /** Achse von … bis (alle Werte müssen darin liegen; im Test prüfen). */
  von: number; bis: number;
  /** Beschriftete Striche; Hilfslinien an allen außer der Bezugslinie. */
  striche: number[];
  strichText?: (v: number) => string;
  /** Gestrichelte Bezugslinie mit kurzer Beschriftung darüber, z. B. `{ wert: 0, text: 'kein Unterschied' }`. */
  referenz?: { wert: number; text: string };
  /** Linie bei der Mitte der gezogenen Punkte (Standard: wenn es ein eigenes Band gibt). */
  mitte?: boolean;
  /** Eigenes Band um die Mitte der Punkte. */
  band?: AchsenBand;
  /** Lösung: halbe Breite des Bands um die Mitte (gefüllt, nur mit gezogenen Punkten). */
  loesungBand?: number;
  /** Eigene Grenzen zum Ziehen. */
  grenzen?: AchsenGrenzen;
  /** Lösung: Grenzen [von, bis] (gefüllt). */
  loesungGrenzen?: [number, number];
  /** Senkrechte Linie für einen beobachteten Wert (etwa den Unterschied der echten Tabelle), mit Beschriftung. Liegt sie nah an
   *  der Bezugslinie, rückt ihre Beschriftung eine Zeile höher; am Bildrand wechselt sie die Seite (`kopfBeschriftung`). */
  beobachtet?: { wert: number; text: string };
  /** Glatte Kurve über den Punkten, das Lehrbuch-Bild eines Tests (K05): Normalverteilung um `mitte` (Standard 0) mit `sd`;
   *  die Punkte werden dann blass (`af-zug-blass`), damit Kurve und Ränder sichtbar bleiben.
   *  Ihr Gipfel ist so hoch wie der höchste Stapel aller `werte` (fest, ändert sich beim Ziehen nicht); `spitze` (Pixel) setzt
   *  ihn selbst, etwa ohne Punkte (Standard dann 100).
   *  `raender`: zwei markierte Ränder [links, rechts]; die Fläche außerhalb ist gefüllt (die seltenen Ergebnisse). */
  kurve?: { sd: number; mitte?: number; raender?: [number, number]; spitze?: number };
  /** Text, solange nichts gezogen ist (leer lassen, wenn nur die Kurve zu sehen sein soll). */
  leer?: string;
  /** `aria-label` der Gruppe, solange gezogen werden kann. */
  ariaLabel?: string;
  /** Radius der Punkte (Standard: etwa 1,2 % der Breite, 3,5 bis 6 px). */
  radius?: number;
  /** Ohne Sehen (Stufe 2b, 28.11.2026): Die Marken sagen in `aria-valuetext` zusätzlich, wie viele der gezogenen Punkte
   *  im Band bzw. links der linken und rechts der rechten Grenze liegen. Das ist, was ein Sehender beim Ziehen sieht.
   *  `false` schaltet es ab (etwa, wenn die Zahl eine Frage beantworten würde, die das Bild nicht beantwortet). */
  zaehlen?: boolean;
};

const strichStandard = (v: number) => (v === 0 ? '0' : deZahl(v, v % 1 ? 1 : 0));

/** Die glatte Kurve der Punkte-Achse; außerhalb der Ränder gefüllt, an den Rändern ein Strich. */
function KurvenFlaeche({ x, hoehe, von, bis, yB, raender }: {
  x: (v: number) => number; hoehe: (v: number) => number; von: number; bis: number; yB: number; raender?: [number, number];
}) {
  const schritte = 160, vs = Array.from({ length: schritte + 1 }, (_, i) => von + (bis - von) * i / schritte);
  const punkt = (v: number) => `${x(v).toFixed(1)},${(yB - hoehe(v)).toFixed(1)}`;
  const flaeche = (a: number, b: number) => {
    if (b <= a) return '';
    const innen = vs.filter(v => v > a && v < b);
    return `M${x(a).toFixed(1)},${yB} L${[a, ...innen, b].map(punkt).join(' L')} L${x(b).toFixed(1)},${yB} Z`;
  };
  return <g className="af-erscheint">
    {raender ? <>
      <path d={flaeche(von, Math.max(von, raender[0]))} className="af-kurve-rand" />
      <path d={flaeche(Math.min(bis, raender[1]), bis)} className="af-kurve-rand" />
    </> : null}
    <path d={`M${vs.map(punkt).join(' L')}`} className="af-kurve" />
    {raender?.filter(v => v > von && v < bis).map(v => <line key={v} x1={x(v)} x2={x(v)} y1={yB - hoehe(v) - 10} y2={yB} className="af-kurve-grenze" />)}
  </g>;
}

/**
 * Das Bild der Punkte-Achse: je gezogene Stichprobe ein Punkt, gestapelt bei seinem Wert, der neueste dunkel und umrandet;
 * gestrichelt die Bezugslinie. Optional: die Mitte der Punkte, ein eigenes Band mit Marke, zwei eigene Grenzen, die Lösung
 * (gefüllt) und eine Linie für einen beobachteten Wert. Das Bild ist `aria-hidden`, solange nichts zu ziehen ist; die
 * Textfassung steht im Teil (`bild`) und in der Tabelle (`ZugTabelle`).
 */
export function PunkteAchseBild({ W, werte, gezogen, von, bis, striche, strichText = strichStandard, referenz, mitte: mitteZeigen, band, loesungBand,
  grenzen, loesungGrenzen, beobachtet, kurve, leer = 'Noch keine Stichprobe gezogen', ariaLabel, radius, zaehlen = true }: PunkteAchseBildProps) {
  if (W < 120) return null;
  const pl = 16, pr = 16, inner = W - pl - pr;
  const x = (v: number) => pl + (v - von) / (bis - von) * inner;
  const wertAusX = (px: number) => von + (px - pl) / inner * (bis - von);
  const r = radius ?? klemmen(inner / 3 * 0.035, 3.5, 6);
  const xs = werte.map(x), ebenen = stapeln(xs, 2 * r + 1);
  // Kurve: Höhe in Pixeln je Wert; der Gipfel so hoch wie der höchste Stapel (oder `spitze`).
  const kMitte = kurve?.mitte ?? 0;
  const stapelHoehe = werte.length ? (Math.max(...ebenen) + 1) * (2 * r + 1) : 0;
  const kGipfel = !kurve ? 0 : kurve.spitze ?? (stapelHoehe || 100);
  const kHoehe = (v: number) => !kurve ? 0 : kGipfel * normalDichte(v, kMitte, kurve.sd) / normalDichte(kMitte, kMitte, kurve.sd);
  // Beschriftung des beobachteten Werts: Seite und Zeile (bei Enge zur Bezugslinie eine Zeile höher).
  const kopf = beobachtet ? kopfBeschriftung({ ref: referenz ? { x: x(referenz.wert), text: referenz.text } : undefined,
    obs: { x: x(beobachtet.wert), text: beobachtet.text }, links: pl, rechts: W - pr }) : undefined;
  const yTop = kopf?.zweiteZeile ? 42 : 26;
  const plotH = Math.max(stapelHoehe, kGipfel) + 8, yB = yTop + plotH, yA = yB + 30, H = yA + 24;
  const mitte = mitteDer(werte, gezogen);
  const klemme: [number, number] = [von, bis];
  const ziehbar = gezogen > 0 && (!!band?.bearbeitbar || !!grenzen?.bearbeitbar);
  const gv = grenzen?.werte;
  const da = werte.slice(0, gezogen);
  const punkte = (n: number) => `${n} von ${gezogen} ${gezogen === 1 ? 'Punkt' : 'Punkten'}`;
  const imBand = (t: string, h: number) => (zaehlen ? `${t}; im Band ${punkte(zaehleImBand(da, mitte, h))}` : t);
  const aussen = (t: string, v: number, links: boolean) =>
    (zaehlen ? `${t}; ${links ? 'links' : 'rechts'} davon ${punkte(da.filter(w => (links ? w < v - 1e-9 : w > v + 1e-9)).length)}` : t);
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${ziehbar ? ' zieht' : ''}`}
    {...(ziehbar ? { role: 'group', 'aria-label': ariaLabel ?? (band ? 'Band um die Mitte der Punkte einzeichnen' : 'Grenzen einzeichnen') } : { 'aria-hidden': true, focusable: false })}>
    {striche.filter(v => v !== referenz?.wert).map(v => <line key={v} x1={x(v)} x2={x(v)} y1={yTop - 4} y2={yA} className="af-gitter" />)}
    {gezogen && loesungBand !== undefined ? <Band x={x} mitte={mitte} halb={loesungBand} oben={yTop - 4} unten={yB} klemme={klemme} klasse="af-zug-band af-erscheint" /> : null}
    {gezogen && loesungGrenzen ? <Band x={x} mitte={(loesungGrenzen[0] + loesungGrenzen[1]) / 2} halb={Math.abs(loesungGrenzen[1] - loesungGrenzen[0]) / 2}
      oben={yTop - 4} unten={yB} klemme={klemme} klasse="af-zug-band af-erscheint" /> : null}
    {referenz ? <>
      <line x1={x(referenz.wert)} x2={x(referenz.wert)} y1={yTop - 8} y2={yA} className="af-null" />
      <text x={x(referenz.wert)} y={yTop - 12} textAnchor="middle" className="af-text">{referenz.text}</text>
    </> : null}
    {kurve ? <KurvenFlaeche x={x} hoehe={kHoehe} von={von} bis={bis} yB={yB} raender={kurve.raender} /> : null}
    {beobachtet && kopf ? <g className="af-erscheint">
      <line x1={x(beobachtet.wert)} x2={x(beobachtet.wert)} y1={yTop - 8 - (kopf.zweiteZeile ? 16 : 0)} y2={yA} className="af-beobachtet" />
      <text x={kopf.x} y={yTop - 12 - (kopf.zweiteZeile ? 16 : 0)} textAnchor={kopf.anker} className="af-text fett">{beobachtet.text}</text>
      {kopf.fuehrung ? <line x1={x(beobachtet.wert)} x2={kopf.anker === 'end' ? kopf.x - beobachtet.text.length * 6.8 : kopf.x + beobachtet.text.length * 6.8}
        y1={yTop - 24} y2={yTop - 24} className="af-beobachtet" /> : null}
    </g> : null}
    {gezogen || !leer ? null : <text x={W / 2} y={yTop + plotH / 2 + 4} textAnchor="middle" className="af-text">{leer}</text>}
    {werte.slice(0, gezogen).map((_, i) => {
      const cx = xs[i], cy = yB - r - 2 - ebenen[i] * (2 * r + 1), neu = i === gezogen - 1;
      return <g key={i}>
        <circle cx={cx} cy={cy} r={r} className={`af-zug${neu ? ' neu' : ''}${kurve ? ' af-zug-blass' : ''}`} />
        {neu ? <circle cx={cx} cy={cy} r={r + 3.5} className="af-zug-ring" /> : null}
      </g>;
    })}
    {gezogen ? <>
      {(mitteZeigen ?? !!band) ? <line x1={x(mitte)} x2={x(mitte)} y1={yTop - 4} y2={yB} className="af-zug-mitte" /> : null}
      {band ? <BandMarke x={x} wertAusX={wertAusX} mitte={mitte} halb={band.halb} oben={yTop - 4} unten={yB} bis={bis} klemme={klemme}
        minHalb={band.minHalb} maxHalb={band.maxHalb} schritt={band.schritt} grossSchritt={band.grossSchritt} vSchritt={band.vSchritt}
        bearbeitbar={band.bearbeitbar} label={band.label ?? 'Rechter Rand deines Bands'} wertText={h => imBand(band.wertText(h, mitte), h)}
        onHalb={h => band.setze(Number(h.toFixed(6)))} /> : null}
      {grenzen && gv ? <>
        <Band x={x} mitte={(gv[0] + gv[1]) / 2} halb={Math.abs(gv[1] - gv[0]) / 2} oben={yTop - 4} unten={yB} klemme={klemme} klasse="af-dein-band" />
        {[0, 1].map(k => {
          const m = (x(gv[0]) + x(gv[1])) / 2, links = k === 0 ? gv[0] <= gv[1] : gv[1] < gv[0];
          return <Marke key={k} wert={gv[k]} min={von} max={bis} schritt={grenzen.schritt} grossSchritt={grenzen.grossSchritt} vSchritt={grenzen.vSchritt}
            x={x} wertAusX={wertAusX} y={yB + 5} linieVon={yTop - 4}
            ziel={links ? { x: pl - 8, y: yTop - 4, breite: m - pl + 8, hoehe: plotH + 30 } : { x: m, y: yTop - 4, breite: W - pr + 8 - m, hoehe: plotH + 30 }}
            bearbeitbar={grenzen.bearbeitbar} label={(grenzen.label ?? ['Linke Grenze', 'Rechte Grenze'])[k]}
            wertText={v => aussen(grenzen.wertText(v), v, links)} onWert={v => grenzen.setze(k, v)} />;
        })}
      </> : null}
    </> : null}
    <line x1={pl} x2={W - pr} y1={yA} y2={yA} className="af-achsenlinie" />
    {striche.map(v => <text key={v} x={x(v)} y={yA + 17} textAnchor="middle" className="af-text">{strichText(v)}</text>)}
  </svg>;
}

/** Texte der Legende; ein Eintrag erscheint, wenn sein Teil im Bild vorkommt und ein Text da ist. */
export type PunkteTexte = {
  /** „eine Stichprobe: …“ */
  punkt: string;
  neueste?: string;
  mitte?: string;
  band?: string;
  loesung?: string;
  grenzen?: string;
  beobachtet?: string;
  referenz?: string;
  /** Die glatte Kurve und ihre gefüllten Ränder. */
  kurve?: string;
  raender?: string;
};

/** Legende der Punkte-Achse, passend zu den Teilen, die das Bild zeigt. */
export function PunkteLegende({ texte, mitte, band, loesung, grenzen, beobachtet, referenz, kurve = false, raender = false }: {
  texte: PunkteTexte; mitte: boolean; band: boolean; loesung: boolean; grenzen: boolean; beobachtet: boolean; referenz: boolean; kurve?: boolean; raender?: boolean;
}) {
  return <Legende eintraege={[
    [<circle cx={11} cy={8} r={5} className="af-zug" />, texte.punkt],
    [<><circle cx={11} cy={8} r={3.5} className="af-zug neu" /><circle cx={11} cy={8} r={6.5} className="af-zug-ring" /></>, texte.neueste ?? 'die neueste Stichprobe'],
    mitte && !!texte.mitte && [<line x1={11} x2={11} y1={1} y2={15} className="af-zug-mitte" />, texte.mitte],
    (band || grenzen) && [<rect x={1} y={2} width={20} height={12} className="af-dein-band" />, (grenzen ? texte.grenzen : texte.band) ?? (grenzen ? 'deine Grenzen' : 'dein Band')],
    loesung && !!texte.loesung && [<rect x={1} y={2} width={20} height={12} className="af-zug-band" />, texte.loesung],
    beobachtet && !!texte.beobachtet && [<line x1={11} x2={11} y1={1} y2={15} className="af-beobachtet" />, texte.beobachtet],
    referenz && !!texte.referenz && [<line x1={11} x2={11} y1={1} y2={15} className="af-null" />, texte.referenz],
    kurve && !!texte.kurve && [<path d="M1,14 C6,14 7,2 11,2 C15,2 16,14 21,14" className="af-kurve" />, texte.kurve],
    raender && !!texte.raender && [<path d="M1,14 L1,9 C3,11 4,13 6,14 Z M21,14 L21,9 C19,11 18,13 16,14 Z" className="af-kurve-rand" />, texte.raender],
  ]} />;
}

/** Tabelle der gezogenen Stichproben für „Werte als Tabelle“: erste Spalte die Nummer, dann `zeile(i)` je Spalte. */
export function ZugTabelle({ titel, spalten, gezogen, zeile }: { titel: string; spalten: string[]; gezogen: number; zeile: (i: number) => ReactNode[] }) {
  return <table className="daten">
    <caption>{titel}</caption>
    <thead><tr><th scope="col">Stichprobe</th>{spalten.map(s => <th key={s} scope="col">{s}</th>)}</tr></thead>
    <tbody>{Array.from({ length: gezogen }, (_, i) => <tr key={i}><td>{i + 1}</td>{zeile(i).map((z, k) => <td key={k}>{z}</td>)}</tr>)}</tbody>
  </table>;
}

/**
 * Die Punkte-Achse als ganzer Block unter dem Bild eines Teils: Überschrift, Bild, Knöpfe mit Ansage, Achsentext, Legende,
 * eigene Zeilen (`children`, etwa „Dein Band: …“) und, mit `tabelle`, „Werte als Tabelle“. Steht die Tabelle schon in einer
 * gemeinsamen Tabelle des Kapitels, `tabelle` weglassen und `ZugTabelle` dort einsetzen (so K07).
 */
export function PunkteAchse({ zug, titel, achse, texte, tabelle, einzeln, viele, children, ...bild }: Omit<PunkteAchseBildProps, 'gezogen'> & {
  zug: Ziehen; titel: string; achse: ReactNode; texte: PunkteTexte;
  tabelle?: { titel: string; spalten: string[]; zeile: (i: number) => ReactNode[] };
  einzeln?: number; viele?: number; children?: ReactNode;
}) {
  return <>
    <p className="af-unterbild">{titel}</p>
    <div className="af-bild">
      <PunkteAchseBild {...bild} gezogen={zug.gezogen} />
    </div>
    <ZiehKnoepfe zug={zug} einzeln={einzeln} viele={viele} />
    <p className="af-achse">{achse}</p>
    <PunkteLegende texte={texte} mitte={bild.mitte ?? !!bild.band} band={!!bild.band} loesung={bild.loesungBand !== undefined || !!bild.loesungGrenzen}
      grenzen={!!bild.grenzen} beobachtet={!!bild.beobachtet} referenz={!!bild.referenz} kurve={!!bild.kurve} raender={!!bild.kurve?.raender} />
    {children}
    {tabelle && zug.gezogen ? <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <ZugTabelle titel={tabelle.titel} spalten={tabelle.spalten} gezogen={zug.gezogen} zeile={tabelle.zeile} />
    </details> : null}
  </>;
}
