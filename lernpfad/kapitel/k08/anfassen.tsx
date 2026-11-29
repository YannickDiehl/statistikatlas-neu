// Kapitel 8: „Verfahren zum Anfassen“ in den Aufgaben. Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.10;
// Regeln docs/entwicklung/arbeitsregeln/regeln.md). Jeder Teil ist eine echte Aufgabe (Baukasten `Aufgabe`): einzeichnen, wählen, ankreuzen
// oder umpolen, dann „Prüfen“, Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten Fehlversuch; erst danach Erklärung und Lehrbuch-Bild.
//  Kern
//  - AnfassenIndex (Aufgabe 1, Schritt 1): Person A (1, 2, 3, 2, 2, 4, 3). Teil 1 Indexwert einzeichnen (Schwerpunkt, Mittelwertindex),
//    Teil 2 ein Ausrutscher (Messfehler; danach das Messmodell der Lehrbücher), Teil 3 wer bekommt einen Wert (min_valid = 5 an fünf Zeilen).
//  - AnfassenReihe (Aufgabe 2, Schritt 1): sechs Personen, vier Aussagen. Teil 1 die Aussage finden, bei der die Linien gegeneinander laufen,
//    Teil 2 ihre Trennschärfe schätzen (Streudiagramm gegen den Mittelwert der übrigen drei), Teil 3 Grund wählen und umpolen (danach die
//    Korrelationsmatrix), Teil 4 die schwächste Aussage in der Matrix finden und festlegen, ob Cronbachs α ohne sie steigt oder fällt.
//  Übung
//  - AnfassenUmpolen (Übung 1, Schritt 2): pa33 als Beispiel andersherum gefragt; Teil 1 die umgepolte Zahl wählen (danach einfach gemittelt
//    gegen richtig gepolt, Messmodell mit Minus), Teil 2 dieselbe Regel auf der Skala 1 bis 7 der Übung.
// Nur konstruierte Beispiele (ANFASSEN, ANFASSEN_REIHE in src/chapter/s08/content.ts, geprüft in content.test.ts und sitzung08-zahlen.R).
// Lösungsschutz: keine Zahl aus den Populismus-Aussagen (kein α, keine Trennschärfe, kein Mittelwert der Befragten), keine Aussage zu Islam
// und Muslimen. Gerüst, Marke, Legende und Breite aus dem Baukasten lernpfad/react/anfassen/. Nichts wird gespeichert.
import { useId, useState, type ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, Marke, Stufen, useBreite, useStatus, type Stufe } from '@lernpfad/anfassen';
import { ANFASSEN, ANFASSEN_INDEX_TOLERANZ, ANFASSEN_MIN_VALID, ANFASSEN_REIHE, FIVE_ROWS, PA_IDS, PA_SHORT } from '@atlas/chapter/s08/content';
import { de } from '@atlas/chapter/s08/figures/kit';
import './anfassen.css';

/* ---------- Daten (konstruiert) ---------- */

const SKALA = ['stimme voll zu', 'stimme eher zu', 'teils/teils', 'lehne eher ab', 'lehne ganz ab'];
const summe = (w: readonly number[]) => w.reduce((s, v) => s + v, 0);
const mittel = (w: readonly number[]) => summe(w) / w.length;
const d2 = (x: number) => de(x, 2);
const d3 = (x: number) => de(x, 3);
const runden1 = (v: number) => Math.round(v * 10) / 10;
const rechnung = (w: readonly number[]) => `${w.join(' + ')} = ${summe(w)}, und ${summe(w)} ÷ ${w.length} = ${d2(mittel(w))}`;

const A = [...ANFASSEN.personA];
const M_A = mittel(A);
const AUS = ANFASSEN.ausrutscher;
const A_AUS = A.map((v, i) => (i === AUS.stelle ? AUS.wert : v));
const M_AUS = mittel(A_AUS);
const UM = ANFASSEN.andersherum.stelle;
const A_ROH = A.map((v, i) => (i === UM ? 6 - v : v)); // so antwortet Person A, wenn pa33 andersherum gefragt ist
const M_ROH = mittel(A_ROH);

const daneben = (s: number, m: number) => {
  const d = runden1(s - m);
  return Math.abs(d) < 0.05 ? 'genau richtig' : `${de(Math.abs(d), 1)} Punkte zu ${d > 0 ? 'hoch' : 'niedrig'}`;
};

/** Nach „Zeig es mir“: Zusatz an der richtigen Option; die eigene Wahl bleibt markiert. */
/** Der Pfeil ist nur Zeichen (Bildschirmleser lasen „Pfeil nach links richtig“, Stufe 2b). */
const Richtig = () => <span className="k8-richtig"> <span aria-hidden="true">←</span> richtig</span>;

/** Wahl unter einem Bild: native Radios, nach dem Lösen gesperrt mit der eigenen Wahl; `richtig` markiert nach „Zeig es mir“ die Lösung. */
function Wahl({ name, frage, optionen, wahl, setWahl, fertig, klasse, richtig }: {
  name: string; frage: string; optionen: [string, string][]; wahl: string | null; setWahl: (k: string) => void; fertig: boolean; klasse?: string; richtig?: string | null;
}) {
  return <fieldset className={`af-wahl${klasse ? ' ' + klasse : ''}`} disabled={fertig}>
    <legend>{frage}</legend>
    {optionen.map(([k, text]) => <label key={k}><input type="radio" name={name} value={k} checked={wahl === k} onChange={() => setWahl(k)} />{text}{richtig === k ? <Richtig /> : null}</label>)}
  </fieldset>;
}

/* ---------- Bild: Profil einer Person über die sieben Aussagen ---------- */

type Strich = { wert: number; text: string; art: 'a' | 'geist' };
type Geist = { zeile: number; wert: number; von: number; nach?: number };
type Schaetzung = { wert: number; bearbeitbar: boolean; setze?: (v: number) => void };

/** Grobe Textbreite für die Lage einer Beschriftung (12,5 px Schrift). */
const textBreite = (t: string) => t.length * 6.6;

/**
 * Profil: je Aussage eine Zeile, die Antwort als Kreis auf der Skala 1 bis 5, verbunden zu einer Linie. Unten eine Zeile für den
 * Indexwert: Striche (Mittelwert) mit Beschriftung und, solange eingezeichnet wird, die Marke. `plaetze` hält die Höhe gleich.
 */
function ProfilBild({ W, a, striche, geist, andersherum, schaetzung, plaetze }: {
  W: number; a: number[]; striche: Strich[]; geist?: Geist; andersherum?: number; schaetzung?: Schaetzung; plaetze: number;
}) {
  if (W < 160) return null;
  const breit = W >= 600;
  const pl = breit ? 268 : 50, pr = 14;
  const xl = pl + 16, xr = W - pr - 12;
  const x = (v: number) => xl + (v - 1) / 4 * (xr - xl);
  const wertAusX = (px: number) => 1 + (px - xl) / (xr - xl) * 4;
  const zH = 30, top = 28;
  const zy = (i: number) => top + i * zH + zH / 2;
  const yTrenn = top + 7 * zH + 3, iTop = yTrenn + 6;
  const yMarke = iTop + 12 + plaetze * 16;
  const yA = yMarke + 24, H = yA + 22;
  const interaktiv = !!schaetzung?.bearbeitbar;
  const label = (i: number) => {
    const [id, text] = PA_SHORT[i];
    if (!breit) return id;
    return i === andersherum ? `${id} ${ANFASSEN.andersherum.kurz}` : text;
  };
  const linie = (w: number[]) => w.map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)},${zy(i).toFixed(1)}`).join(' ');

  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${interaktiv ? ' zieht' : ''}`}
    {...(interaktiv ? { role: 'group', 'aria-label': 'Eine Marke für den Indexwert von Person A' } : { 'aria-hidden': true, focusable: false })}>
    <text x={x(1) - 6} y={15} className="af-text">{SKALA[0]}</text>
    <text x={x(5) + 6} y={15} textAnchor="end" className="af-text">{SKALA[4]}</text>
    {PA_IDS.map((id, i) => <g key={id}>
      <rect x={4} y={top + i * zH + 1} width={W - 8} height={zH - 2} rx={4} className={i === andersherum ? 'k8-andersherum' : i % 2 ? 'k8-zeile' : 'k8-zeile hell'} />
      <text x={12} y={zy(i) + 4.5} className="af-text fett">{label(i)}</text>
    </g>)}
    {[1, 2, 3, 4, 5].map(v => <line key={v} x1={x(v)} x2={x(v)} y1={top} y2={yA} className="af-gitter" />)}
    <line x1={4} x2={W - 4} y1={yTrenn} y2={yTrenn} className="af-grundlinie" />
    <text x={12} y={iTop + 13} className="af-text fett">{breit ? 'Indexwert' : 'Wert'}</text>
    {striche.map((s, k) => {
      const sx = x(s.wert), ty = iTop + 13 + k * 16, tb = textBreite(s.text);
      const gekreuzt = striche.slice(k + 1).some(t => x(t.wert) > sx + 2 && x(t.wert) < sx + 8 + tb);
      const rechts = sx + 6 + tb <= W - 4 && !(gekreuzt && sx - 6 - tb >= 4);
      return <g key={s.art + s.wert} className="af-erscheint">
        <line x1={sx} x2={sx} y1={top - 3} y2={ty + 3} className={s.art === 'geist' ? 'k8-geist-strich' : 'af-mittel'} />
        <text x={rechts ? sx + 6 : sx - 6} y={ty} textAnchor={rechts ? 'start' : 'end'} className="af-text fett">{s.text}</text>
      </g>;
    })}
    {geist ? <g className="af-erscheint">
      <circle cx={x(geist.wert)} cy={zy(geist.zeile)} r={6.5} className="k8-geist" />
      {geist.nach !== undefined ? <>
        <line x1={x(geist.von) + (geist.nach > geist.von ? 8 : -8)} x2={x(geist.nach) + (geist.nach > geist.von ? -11 : 11)} y1={zy(geist.zeile)} y2={zy(geist.zeile)} className="af-pfeil" />
        <polygon points={spitze(x(geist.nach) + (geist.nach > geist.von ? -8 : 8), zy(geist.zeile), geist.nach > geist.von ? 1 : -1)} className="af-pfeilspitze" />
      </> : null}
    </g> : null}
    <path d={linie(a)} className="k8-linie a" />
    {a.map((v, i) => <circle key={i} cx={x(v)} cy={zy(i)} r={6} className="af-punkt a" />)}
    {schaetzung ? <Marke wert={schaetzung.wert} min={1} max={5} schritt={0.05} grossSchritt={0.25} vSchritt={0.1} x={x} wertAusX={wertAusX} y={yMarke} linieVon={top}
      ziel={{ x: xl - 14, y: top, breite: xr - xl + 28, hoehe: yA - top }} bearbeitbar={interaktiv}
      label="Deine Marke für den Indexwert von Person A" wertText={v => `Person A: ${de(v, 2)}`} onWert={v => schaetzung.setze?.(v)} /> : null}
    <line x1={xl - 10} x2={xr + 10} y1={yA} y2={yA} className="af-achsenlinie" />
    {[1, 2, 3, 4, 5].map(v => <text key={v} x={x(v)} y={yA + 17} textAnchor="middle" className="af-text">{String(v)}</text>)}
  </svg>;
}

/** Pfeilspitze (waagerecht) mit der Spitze bei (x, y); richtung 1 nach rechts, −1 nach links. */
function spitze(x: number, y: number, richtung: 1 | -1): string {
  return `${x},${y} ${x - 8 * richtung},${y - 4.5} ${x - 8 * richtung},${y + 4.5}`;
}

function ProfilLegende({ mittelA, geist, andersherum, schaetzung }: { mittelA?: boolean; geist?: string; andersherum?: boolean; schaetzung?: boolean }) {
  return <Legende eintraege={[
    [<><line x1={1} x2={21} y1={8} y2={8} className="k8-linie a" /><circle cx={11} cy={8} r={5} className="af-punkt a" /></>, 'Person A'],
    !!andersherum && [<rect x={1} y={2} width={20} height={12} className="k8-andersherum" />, 'andersherum gefragt'],
    !!mittelA && [<line x1={11} x2={11} y1={1} y2={15} className="af-mittel" />, 'Indexwert: Mittelwert der Antworten'],
    !!geist && [<circle cx={11} cy={8} r={5} className="k8-geist" />, geist],
    !!schaetzung && [<polygon points="11,1 3,15 19,15" className="af-du" />, 'deine Marke'],
  ]} />;
}

/* ---------- Klassische Darstellung: Messmodell ---------- */

/** Spitze eines Pfeils von (x1, y1) nach (x2, y2), Spitze bei (x2, y2). */
function spitzeZu(x1: number, y1: number, x2: number, y2: number): string {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
  return `${x2},${y2} ${x2 - 8 * ux + 4.5 * uy},${y2 - 8 * uy - 4.5 * ux} ${x2 - 8 * ux - 4.5 * uy},${y2 - 8 * uy + 4.5 * ux}`;
}

/**
 * Lehrbuch-Bild einer Messung mit mehreren Items: oben das Konstrukt (Oval, nicht beobachtbar), Pfeile zu den sieben Aussagen
 * (Kästen, beobachtete Antworten), in jede Aussage ein Messfehler e; unten der Index, aus den Aussagen gerechnet.
 * `minus`: diese Aussage ist andersherum gefragt (Pfeil gestrichelt mit Minus, Kasten wie die Zeile im Profil).
 */
function MessModell({ W, minus }: { W: number; minus?: number }) {
  if (W < 160) return null;
  const n = 7, rand = 8, platz = (W - 2 * rand) / n, bw = Math.min(66, platz - 8), bh = 28;
  const mitte = W / 2, cx = (i: number) => rand + platz * (i + 0.5);
  const oy = 36, orx = Math.min(150, W / 2 - 30), ory = 26;
  const kTop = 112, kBot = kTop + bh, ey = kBot + 26, er = 8.5, iTop = ey + 42, iH = 32, H = iTop + iH + 4;
  const klein = bw < 50;
  const iw = Math.min(300, W - 40);
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    <ellipse cx={mitte} cy={oy} rx={orx} ry={ory} className="k8-konstrukt af-erscheint" />
    <text x={mitte} y={oy - 1} textAnchor="middle" className="af-text fett">Populismus</text>
    <text x={mitte} y={oy + 14} textAnchor="middle" className="af-text klein">Konstrukt, nicht beobachtbar</text>
    {PA_IDS.map((id, i) => {
      const dx = cx(i) - mitte, dy = kTop - oy, t = Math.atan2(dy * orx, dx * ory);
      const sx = mitte + orx * Math.cos(t), sy = oy + ory * Math.sin(t), ex = cx(i), eyK = kTop - 2;
      const ist = i === minus;
      const seite = i < 3 ? -1 : 1, fx = cx(i) + seite * bw * 0.34;
      const ix = mitte + (cx(i) - mitte) * Math.min(0.9, (iw / 2 - 18) / (W / 2 - rand - platz / 2));
      const mx = (sx + ex) / 2, my = (sy + eyK) / 2;
      return <g key={id} className="af-erscheint">
        <line x1={sx} y1={sy} x2={ex - (ex - sx) * 8 / Math.hypot(ex - sx, eyK - sy)} y2={eyK - (eyK - sy) * 8 / Math.hypot(ex - sx, eyK - sy)} className={`k8-modellpfeil${ist ? ' minus' : ''}`} />
        <polygon points={spitzeZu(sx, sy, ex, eyK)} className="k8-spitze" />
        {ist ? <g><circle cx={mx} cy={my} r={9} className="k8-minus" /><text x={mx} y={my + 4.5} textAnchor="middle" className="af-text fett k8-minus-text">−</text></g> : null}
        <rect x={cx(i) - bw / 2} y={kTop} width={bw} height={bh} rx={4} className={ist ? 'k8-andersherum' : 'k8-item'} />
        <text x={cx(i)} y={kTop + bh / 2 + 4.5} textAnchor="middle" className={`af-text fett${klein ? ' klein' : ''}`}>{id}</text>
        <circle cx={fx} cy={ey} r={er} className="k8-fehler" />
        <text x={fx} y={ey + 4} textAnchor="middle" className="af-text klein">e</text>
        <line x1={fx} y1={ey - er} x2={fx} y2={kBot + 9} className="k8-modellpfeil duenn" />
        <polygon points={spitzeZu(fx, ey - er, fx, kBot + 1)} className="k8-spitze" />
        <line x1={cx(i)} y1={kBot} x2={ix} y2={iTop - 9} className="k8-modellpfeil duenn" />
        <polygon points={spitzeZu(cx(i), kBot, ix, iTop - 1)} className="k8-spitze" />
      </g>;
    })}
    <rect x={mitte - iw / 2} y={iTop} width={iw} height={iH} rx={8} className="k8-index af-erscheint" />
    <text x={mitte} y={iTop + iH / 2 + 4.5} textAnchor="middle" className="af-text fett">{W < 420 ? 'Index: Mittelwert' : 'Index: Mittelwert der sieben Antworten'}</text>
  </svg>;
}

function ModellLegende({ minus }: { minus?: boolean }) {
  return <Legende eintraege={[
    [<ellipse cx={11} cy={8} rx={10} ry={6} className="k8-konstrukt" />, 'Konstrukt'],
    [<rect x={2} y={3} width={18} height={11} rx={2} className="k8-item" />, 'Aussage (Item): beobachtete Antwort'],
    [<circle cx={11} cy={8} r={6} className="k8-fehler" />, 'e: Messfehler'],
    [<rect x={1} y={3} width={20} height={11} rx={3} className="k8-index" />, 'Index: aus den Antworten gerechnet'],
    !!minus && [<><line x1={1} x2={21} y1={8} y2={8} className="k8-modellpfeil minus" /><circle cx={11} cy={8} r={6} className="k8-minus" /></>, 'Minus: andersherum gefragt'],
  ]} />;
}

const LEHRBUCH_BILD = 'Oben ein Oval „Populismus“, das Konstrukt. Von ihm führen Pfeile zu sieben Kästen pa29 bis pa35, den Aussagen. In jeden Kasten führt dazu ein Pfeil von einem kleinen Kreis e, dem Messfehler. Von den Kästen führen Pfeile zu einem Kasten unten: der Index, der Mittelwert der sieben Antworten.';

const ACHSE = `Antworten: 1 ${SKALA[0]}, 2 ${SKALA[1]}, 3 ${SKALA[2]}, 4 ${SKALA[3]}, 5 ${SKALA[4]}.`;
const BEDIENUNG = <span className="af-hilfe"> Ziehen mit Maus oder Finger. Mit der Tastatur: Tab zur Marke, dann Pfeiltasten.</span>;

/* =============================================================================================
   Kern, Aufgabe 1: sieben Antworten, ein Indexwert
   ============================================================================================= */

const AUSRUTSCHER: [string, string][] = [['eins', 'um einen ganzen Punkt, so viel wie bei pa31'], ['siebtel', 'um ein Siebtel Punkt'], ['null', 'gar nicht']];
const ZEILEN = FIVE_ROWS.map(r => [...r]);
const MIT_WERT: readonly number[] = ANFASSEN_MIN_VALID.mitWert;
const gueltig = (r: (number | null)[]) => r.filter((v): v is number => v !== null);

/** Tabelle der fünf Zeilen (Person × Aussage) mit Kästchen zum Ankreuzen und, nach dem Prüfen, der Spalte Indexwert. */
function ZeilenTabelle({ kreuze, setze, fertig, zeigeIndex, gezeigt }: { kreuze: boolean[]; setze: (i: number) => void; fertig: boolean; zeigeIndex: boolean; gezeigt: boolean }) {
  const id = useId();
  // Die Überschrift steht vor dem Rahmen, damit sie bei 390 px umbricht statt mit der Tabelle zu scrollen.
  return <>
    <p className="k8-tabellen-titel" id={`${id}-titel`}>Fünf Befragte und ihre Antworten auf pa29 bis pa35; eine leere Zelle ist eine fehlende Antwort</p>
    <div className="k8-tabelle-rahmen" tabIndex={0} role="region" aria-label="Tabelle der fünf Zeilen, waagerecht verschiebbar">
    <table className="daten k8-zeilen" aria-labelledby={`${id}-titel`}>
      <thead><tr><th scope="col">Zeile</th><th scope="col">bekommt einen Wert</th>{zeigeIndex ? <th scope="col">Indexwert</th> : null}{PA_IDS.map(p => <th key={p} scope="col"><span className="k8-pa">pa</span>{p.slice(2)}</th>)}</tr></thead>
      <tbody>{ZEILEN.map((r, i) => {
        const g = gueltig(r);
        return <tr key={i} className={kreuze[i] ? 'k8-an' : undefined}>
          <th scope="row">{i + 1}</th>
          <td><label className="k8-kreuz"><input type="checkbox" id={`${id}-${i}`} checked={kreuze[i]} disabled={fertig} onChange={() => setze(i)} /><span className="sr-only">{`Zeile ${i + 1} bekommt einen Wert`}</span></label>{gezeigt && MIT_WERT.includes(i) ? <Richtig /> : null}</td>
          {zeigeIndex ? <td>{g.length >= ANFASSEN_MIN_VALID.regel ? d2(mittel(g)) : '–'}</td> : null}
          {r.map((v, k) => <td key={k} className={v === null ? 'k8-leer' : undefined}>{v ?? <span className="sr-only">fehlt</span>}</td>)}
        </tr>;
      })}</tbody>
    </table>
    </div>
  </>;
}

function IndexAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [schaetzung, setSchaetzung] = useState(4);
  const [ausrutscher, setAusrutscher] = useState<string | null>(null);
  const [kreuze, setKreuze] = useState<boolean[]>(ZEILEN.map(() => false));
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const kreuzeSoll = ZEILEN.map((_, i) => MIT_WERT.includes(i));

  const stufen: Stufe[] = [
    { titel: 'Der Indexwert',
      aufgabe: {
        auftrag: <>Jeder Punkt ist die Antwort von Person A auf ein <Begriff id="item">Item</Begriff>, eine der sieben Aussagen. Zieh die Marke auf ihren Wert: die Stelle, an der ihre sieben Antworten im Gleichgewicht wären, wie der Schwerpunkt der Wippe aus Sitzung 3.{BEDIENUNG}</>,
        pruefen: () => {
          if (Math.abs(schaetzung - M_A) <= ANFASSEN_INDEX_TOLERANZ + 1e-9) return { ok: true };
          return { ok: false, hinweis: `Deine Marke steht bei ${de(schaetzung, 2)}, das ist zu ${schaetzung > M_A ? 'hoch' : 'niedrig'}.` };
        },
        hilfe: 'Zähl die sieben Antworten zusammen und teil die Summe durch 7.',
      },
      satz: <>Ihr Wert ist der Mittelwert ihrer sieben Antworten, ihr <Begriff id="mittelwertindex">Mittelwertindex</Begriff>. Er bleibt auf der Antwortskala von 1 bis 5.</>,
      zahlen: `${rechnung(A)}. Deine Marke lag ${daneben(schaetzung, M_A)}. Keine einzelne Antwort zeigt das so: Ihre 4 allein läge weit daneben, ihre 1 auch.`,
      bild: `Sieben Zeilen, eine je Aussage, pa29 bis pa35. Person A als Kreise bei ${A.join(', ')}, verbunden zu einer Linie. Darunter eine Marke für ihren Wert; nach dem Prüfen ein Strich bei ihrem Indexwert.` },
    { titel: 'Ein Ausrutscher',
      aufgabe: {
        auftrag: <>Jede Antwort enthält auch etwas Zufall. Angenommen, Person A rutscht bei pa31 eine 4 statt ihrer 3 heraus. Wie stark ändert das ihren Indexwert? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!ausrutscher) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter dem Bild.' };
          if (ausrutscher === 'siebtel') return { ok: true };
          return { ok: false, hinweis: ausrutscher === 'eins' ? 'Ihre Antwort bei pa31 steigt um einen Punkt. Bestimmt sie den Indexwert allein?' : 'Die Summe ihrer Antworten ändert sich doch. Was macht das mit dem Mittelwert?' };
        },
        hilfe: 'Eine Antwort ist eine von sieben, die zusammen den Wert bilden.',
        gezeigt: 'Richtig ist: um ein Siebtel Punkt. Deine Wahl bleibt markiert.',
      },
      satz: <>Diese zufällige Abweichung heißt <Begriff id="messfehler">Messfehler</Begriff>. Kurz gesagt: der Zufall in einer einzelnen Antwort. Im Mittelwert aus sieben Items zählt er nur ein Siebtel: {summe(A_AUS)} ÷ 7 = {d2(M_AUS)} statt {d2(M_A)}.</>,
      zahlen: <>Hätte man nur pa31 gefragt, wäre ihr Wert um einen ganzen Punkt verrutscht. Haben mehrere Antworten einen Ausrutscher, gehen sie mal nach oben, mal nach unten und heben sich im Mittelwert teilweise auf. Unten siehst du, wie Lehrbücher eine solche Messung zeichnen: Ein <Begriff id="konstrukt">Konstrukt</Begriff> prägt alle sieben Antworten, jede hat ihren eigenen Messfehler e, und der Index fasst sie zusammen. Das Bild ist ein Modell: Es nimmt an, dass alle sieben dasselbe messen. Ob sie zuverlässig zusammen messen, prüfst du in Aufgabe 2.</>,
      bild: `Das Profil von Person A wie in Teil 1; bei pa31 ein leerer Kreis bei 4 neben ihrer 3. Unter dem Bild drei Antworten zur Wahl. Nach dem Prüfen ein gestrichelter Strich für den neuen Indexwert und darunter das Lehrbuch-Bild: ${LEHRBUCH_BILD}` },
    { titel: 'Wer bekommt einen Wert?',
      aufgabe: {
        auftrag: <>Nicht alle beantworten alle sieben Aussagen. In der Tabelle steht je Zeile eine Person; eine leere Zelle ist eine fehlende Antwort. Die Regel heißt: mindestens fünf gültige Antworten, in R <code>min_valid = 5</code>. Kreuz die Zeilen an, die einen Indexwert bekommen.</>,
        pruefen: () => {
          if (!kreuze.some(Boolean)) return { ok: false, unvollstaendig: true, hinweis: 'Kreuz zuerst mindestens eine Zeile an.' };
          const falsch = kreuze.filter((k, i) => k && !kreuzeSoll[i]).length, fehlt = kreuzeSoll.filter((k, i) => k && !kreuze[i]).length;
          if (!falsch && !fehlt) return { ok: true };
          return { ok: false, hinweis: [falsch ? `${falsch} angekreuzte ${falsch === 1 ? 'Zeile hat' : 'Zeilen haben'} weniger als fünf Antworten.` : '', fehlt ? `${fehlt} ${fehlt === 1 ? 'Zeile fehlt' : 'Zeilen fehlen'} noch.` : ''].filter(Boolean).join(' ') };
        },
        hilfe: 'Zähl je Zeile die Zellen mit einer Zahl. Zeile 2 zum Beispiel hat sechs Zahlen und eine leere Zelle, also sechs gültige Antworten.',
        gezeigt: 'Richtig sind die Zeilen 1 bis 3: Sie haben mindestens fünf gültige Antworten, die Spalte Indexwert zeigt es. Deine Kreuze bleiben stehen.',
      },
      satz: <><code>min_valid</code> legt fest, wie viele gültige Antworten jemand mindestens braucht. Eine fehlende Antwort zählt nicht als 0, sie fällt weg: Zeile 2 teilt durch 6.</>,
      zahlen: <>Zeile 4 hat nur zwei Antworten, Zeile 5 hat die Fragen gar nicht bekommen: Sie war in einem anderen Teil der Fragebögen. Die neue Spalte ist eine neue <Begriff id="variable">Variable</Begriff> mit einem Wert je Person. So rechnet R in Schritt 2 für alle Befragten.</>,
      bild: 'eine Tabelle mit fünf Zeilen: vorn je ein Kästchen zum Ankreuzen, dann die Spalten pa29 bis pa35, leere Zellen für fehlende Antworten. Nach dem Prüfen kommt die Spalte Indexwert dazu.' },
  ];

  const striche: Strich[] = [];
  if (stufe <= 1 && fertig(0)) striche.push({ wert: M_A, text: `A: ${d2(M_A)}`, art: 'a' });
  if (stufe === 1 && fertig(1)) striche.push({ wert: M_AUS, text: `mit Ausrutscher: ${d2(M_AUS)}`, art: 'geist' });
  const vonVorn = () => { setSchaetzung(4); setAusrutscher(null); setKreuze(ZEILEN.map(() => false)); };
  const BW = Math.min(W, 680);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn}
    stand={JSON.stringify([stufe, schaetzung, ausrutscher, kreuze])}>
    {/* Ein einziges Bild-Element über alle Teile: useBreite misst dieses Element (ein neues würde nicht mehr gemessen). */}
    <div className="af-bild" ref={ref}>
      {stufe <= 1
        ? <ProfilBild W={BW} a={A} striche={striche} plaetze={2}
          geist={stufe === 1 ? { zeile: AUS.stelle, wert: AUS.wert, von: A[AUS.stelle] } : undefined}
          schaetzung={stufe === 0 ? { wert: schaetzung, bearbeitbar: !fertig(0), setze: setSchaetzung } : undefined} />
        : <ZeilenTabelle kreuze={kreuze} gezeigt={status[2] === 'gezeigt'} fertig={fertig(2)} zeigeIndex={fertig(2)} setze={i => setKreuze(k => k.map((v, j) => (j === i ? !v : v)))} />}
    </div>
    {stufe <= 1 ? <>
      <p className="af-achse">{ACHSE} Person A ist die Person aus dem Text des Schritts.</p>
      <ProfilLegende mittelA={fertig(0)} geist={stufe === 1 ? 'Ausrutscher: 4 statt 3' : undefined} schaetzung={stufe === 0} />
      {stufe === 0 ? <p className="af-hilfe-zeile k8-live">{`Deine Marke: ${de(schaetzung, 2)}`}</p> : null}
      {stufe === 1 ? <Wahl name="k8-ausrutscher" frage="Wie stark ändert der Ausrutscher ihren Indexwert?" optionen={AUSRUTSCHER}
        wahl={ausrutscher} setWahl={setAusrutscher} fertig={fertig(1)} richtig={status[1] === 'gezeigt' ? 'siebtel' : null} /> : null}
      {stufe === 1 && fertig(1) ? <>
        <p className="af-unterbild">So zeichnen Lehrbücher eine Messung mit mehreren Items</p>
        <div className="af-bild"><MessModell W={BW} /></div>
        <ModellLegende />
      </> : null}
      <details className="af-werte">
        <summary>Werte als Tabelle</summary>
        <table className="daten">
          <caption>Person A: Antworten und Indexwert</caption>
          <thead><tr><th scope="col">Person</th>{PA_IDS.map(p => <th key={p} scope="col">{p}</th>)}<th scope="col">Indexwert</th></tr></thead>
          <tbody>
            <tr><th scope="row">Person A</th>{A.map((v, i) => <td key={i}>{v}</td>)}<td>{fertig(0) ? d2(M_A) : '–'}</td></tr>
            {stufe === 1 ? <tr><th scope="row">mit Ausrutscher</th>{A_AUS.map((v, i) => <td key={i}>{v}</td>)}<td>{fertig(1) ? d2(M_AUS) : '–'}</td></tr> : null}
          </tbody>
        </table>
      </details>
    </> : null}
  </Stufen>;
}

/* =============================================================================================
   Kern, Aufgabe 2: Wer tanzt aus der Reihe? (Trennschärfe, Umpolen, Korrelationsmatrix, Cronbachs α)
   ============================================================================================= */

const RH = ANFASSEN_REIHE;
const AUSS = RH.aussagen;
const PERS = RH.personen;
const ANDERS = RH.andersherum, SCHWACH = RH.schwaechste;
/** Antworten nach dem Umpolen der markierten Aussagen (6 − alter Wert). */
const gepolt = (um: readonly boolean[]) => PERS.map(p => p.werte.map((v, j) => (um[j] ? 6 - v : v)));
const ROH = gepolt([false, false, false, false]);
const RICHTIG_UM = AUSS.map((_, j) => j === ANDERS);
const UMG = gepolt(RICHTIG_UM);
/** Mittelwert der übrigen drei Aussagen je Person (wie gefragt), Bezug für die Trennschärfe der andersherum gefragten. */
const UEBRIGE = ROH.map(w => mittel(w.filter((_, j) => j !== ANDERS)));
const pearson = (x: number[], y: number[]) => {
  const mx = mittel(x), my = mittel(y);
  const sxy = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0), sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0), syy = y.reduce((s, v) => s + (v - my) ** 2, 0);
  return sxy / Math.sqrt(sxx * syy);
};
const R_TRENN = pearson(UEBRIGE, ROH.map(w => w[ANDERS]));
/** Kreuz der Mittelwerte im Streudiagramm von Teil 2 (Mittelwert der übrigen drei, Antwort auf die andersherum gefragte Aussage). */
const MX_R = mittel(UEBRIGE), MY_R = mittel(ROH.map(w => w[ANDERS]));
const aussageName = (j: number, lang = true) => `Aussage ${j + 1}${lang ? `: ${AUSS[j].kurz}` : ''}`;
const WAHL_AUSSAGEN: [string, string][] = AUSS.map((_, j) => [String(j), aussageName(j)]);

/** Linien je Person über die vier Aussagen; oben 1 „stimme voll zu“. Eine Spalte lässt sich antippen (`waehle`). */
function LinienBild({ W, werte, markiert, waehle, umgepolt }: { W: number; werte: number[][]; markiert: number | null; waehle?: (j: number) => void; umgepolt: boolean[] }) {
  if (W < 160) return null;
  const breit = W >= 560;
  const pl = 72, pr = 40, top = breit ? 50 : 40, plotH = 200, H = top + plotH + 14;
  const sp = (j: number) => pl + (j + 0.5) * (W - pl - pr) / 4, spB = (W - pl - pr) / 4;
  const y = (v: number) => top + (v - 1) / 4 * plotH;
  const versatz = (i: number) => (i - (PERS.length - 1) / 2) * 3.2;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    {markiert !== null ? <rect x={sp(markiert) - spB / 2 + 4} y={top - 14} width={spB - 8} height={plotH + 28} rx={8} className="k8-spalte" /> : null}
    {[1, 2, 3, 4, 5].map(v => <g key={v}>
      <line x1={20} x2={W - pr + 6} y1={y(v)} y2={y(v)} className="af-gitter" />
      <text x={6} y={y(v) + 4.5} className="af-text">{String(v)}</text>
    </g>)}
    {AUSS.map((a, j) => <g key={a.id}>
      <text x={sp(j)} y={breit ? 16 : 14} textAnchor="middle" className="af-text fett">{spB >= 70 ? `Aussage ${j + 1}` : String(j + 1)}</text>
      {breit ? <text x={sp(j)} y={32} textAnchor="middle" className="af-text klein">{umgepolt[j] ? 'umgepolt' : a.kurz}</text>
        : umgepolt[j] ? <text x={sp(j)} y={29} textAnchor="middle" className="af-text klein">{spB >= 56 ? 'umgepolt' : 'umgep.'}</text> : null}
    </g>)}
    {werte.map((w, i) => <g key={PERS[i].name}>
      <path d={w.map((v, j) => `${j ? 'L' : 'M'}${sp(j).toFixed(1)},${(y(v) + versatz(i)).toFixed(1)}`).join(' ')} className={`k8-pfad p${i}`} />
      {w.map((v, j) => <circle key={j} cx={sp(j)} cy={y(v) + versatz(i)} r={3.6} className={`k8-pfadpunkt p${i}`} />)}
    </g>)}
    {/* Buchstaben am Rand: Personen mit derselben Antwort teilen sich eine Beschriftung („O, P“). */}
    {([[0, 'end', -14], [3, 'start', 12]] as const).map(([j, anker, dx]) => [1, 2, 3, 4, 5].map(v => {
      const namen = werte.map((w, i) => (w[j] === v ? PERS[i].name : '')).filter(Boolean);
      return namen.length ? <text key={`${j}-${v}`} x={sp(j) + dx} y={y(v) + 4} textAnchor={anker} className="af-text klein fett">{namen.join(', ')}</text> : null;
    }))}
    {waehle ? AUSS.map((a, j) => <rect key={a.id} x={sp(j) - spB / 2} y={0} width={spB} height={H} className="k8-tippflaeche" onClick={() => waehle(j)} />) : null}
  </svg>;
}

/** Streudiagramm: x Mittelwert der übrigen drei Aussagen, y Antwort auf die gewählte Aussage (je 1 bis 5, höher nach rechts und oben). */
function StreuBild({ W, j }: { W: number; j: number }) {
  if (W < 160) return null;
  const S = Math.min(W, 420), pl = 46, pr = 16, top = 36, plotH = Math.min(240, S * 0.62), H = top + plotH + 46;
  const x = (v: number) => pl + (v - 1) / 4 * (S - pl - pr), y = (v: number) => top + (5 - v) / 4 * plotH;
  return <svg width={S} height={H} viewBox={`0 0 ${S} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <text x={pl} y={13} className="af-text fett">{S >= 380 ? `Antwort auf Aussage ${j + 1} (5 = lehne ganz ab) ↑` : `Aussage ${j + 1} (5 = lehne ab) ↑`}</text>
    {[1, 2, 3, 4, 5].map(v => <g key={v}>
      <line x1={pl} x2={S - pr} y1={y(v)} y2={y(v)} className="af-gitter" />
      <text x={pl - 8} y={y(v) + 4} textAnchor="end" className="af-text">{String(v)}</text>
      <text x={x(v)} y={top + plotH + 17} textAnchor="middle" className="af-text">{String(v)}</text>
    </g>)}
    <line x1={pl} x2={S - pr} y1={top + plotH} y2={top + plotH} className="af-achsenlinie" />
    <line x1={pl} x2={pl} y1={top} y2={top + plotH} className="af-achsenlinie" />
    <text x={pl + (S - pl - pr) / 2} y={top + plotH + 38} textAnchor="middle" className="af-text fett">{S >= 380 ? 'Mittelwert der übrigen drei (5 = lehne ganz ab) →' : 'Mittel der übrigen (5 = lehne ab) →'}</text>
    {/* Kreuz der Mittelwerte wie in Sitzung 6: Plus-Felder rechts oben und links unten, Minus-Felder links oben und rechts unten. */}
    <line x1={x(MX_R)} x2={x(MX_R)} y1={top} y2={top + plotH} className="af-null" />
    <line x1={pl} x2={S - pr} y1={y(MY_R)} y2={y(MY_R)} className="af-null" />
    {([[(x(MX_R) + S - pr) / 2, top + 14, '+'], [(pl + x(MX_R)) / 2, top + plotH - 6, '+'], [(pl + x(MX_R)) / 2, top + 14, '−'], [(x(MX_R) + S - pr) / 2, top + plotH - 6, '−']] as const).map(([tx, ty, t], i) =>
      <text key={i} x={tx} y={ty} textAnchor="middle" className={`af-text fett k8-feldzeichen ${t === '+' ? 'plus' : 'minus'}`}>{t}</text>)}
    {PERS.map((p, i) => <g key={p.name}>
      <circle cx={x(UEBRIGE[i])} cy={y(ROH[i][j])} r={11} className="k8-streupunkt" />
      <text x={x(UEBRIGE[i])} y={y(ROH[i][j]) + 4.5} textAnchor="middle" className="af-text klein fett">{p.name}</text>
    </g>)}
  </svg>;
}

/** Zahlenstrahl von −1 bis +1 mit der eigenen Schätzung (Marke) und, nach dem Prüfen, dem echten r. */
function Lineal({ W, schaetzung, r }: { W: number; r: number | null; schaetzung: { wert: number; bearbeitbar: boolean; setze?: (v: number) => void } }) {
  if (W < 120) return null;
  const pl = 22, pr = 22, inner = W - pl - pr, base = 44, H = base + 50;
  const x = (v: number) => pl + (v + 1) / 2 * inner, wertAusX = (px: number) => -1 + (px - pl) / inner * 2;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className={`af-svg${schaetzung.bearbeitbar ? ' zieht' : ''}`}
    {...(schaetzung.bearbeitbar ? { role: 'group', 'aria-label': 'Zahlenstrahl von −1 bis +1 mit deiner Schätzung' } : { 'aria-hidden': true, focusable: false })}>
    <line x1={x(-1)} x2={x(1)} y1={base} y2={base} className="af-achsenlinie" />
    {[-1, -0.5, 0, 0.5, 1].map(v => <g key={v}>
      <line x1={x(v)} x2={x(v)} y1={base - 5} y2={base + 5} className="af-achsenlinie" />
      <text x={x(v)} y={base + 44} textAnchor="middle" className="af-text">{v === 1 ? '+1' : v === 0 ? '0' : de(v, v % 1 ? 1 : 0)}</text>
    </g>)}
    {r !== null ? <g className="af-erscheint">
      <line x1={x(r)} x2={x(r)} y1={base - 16} y2={base} className="af-fuehrung" />
      <circle cx={x(r)} cy={base - 16} r={6.5} className="k8-rpunkt" />
      <text x={x(r)} y={base - 27} textAnchor={x(r) < pl + 40 ? 'start' : 'middle'} className="af-text fett">{`r ${d2(r)}`}</text>
    </g> : null}
    <Marke wert={schaetzung.wert} min={-1} max={1} schritt={0.05} grossSchritt={0.25} vSchritt={0.1} x={x} wertAusX={wertAusX} y={base + 2}
      ziel={{ x: pl - 12, y: base - 30, breite: inner + 24, hoehe: 58 }} bearbeitbar={schaetzung.bearbeitbar}
      label="Deine Schätzung für r" wertText={v => de(v, 2)} onWert={v => schaetzung.setze?.(v)} />
  </svg>;
}

/**
 * Korrelationsmatrix der vier Aussagen (nach dem Umpolen): links unten je Paar ein kleines Streudiagramm, rechts oben r,
 * auf der Diagonale die Aussage. `markiert` hebt Zeile und Spalte einer Aussage hervor.
 */
function MatrixBild({ W, markiert }: { W: number; markiert: number | null }) {
  if (W < 200) return null;
  const S = Math.min(W, 520), lab = 26, z = (S - lab - 4) / 4, H = lab + 4 * z + 4;
  const zx = (j: number) => lab + j * z, zy = (i: number) => lab + i * z;
  return <svg width={S} height={H} viewBox={`0 0 ${S} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    {AUSS.map((a, j) => <g key={a.id}>
      <text x={zx(j) + z / 2} y={17} textAnchor="middle" className="af-text fett">{String(j + 1)}</text>
      <text x={13} y={zy(j) + z / 2 + 5} textAnchor="middle" className="af-text fett">{String(j + 1)}</text>
    </g>)}
    {markiert !== null ? <>
      <rect x={lab} y={zy(markiert) + 1} width={4 * z} height={z - 2} rx={6} className="k8-matrix-mark" />
      <rect x={zx(markiert) + 1} y={lab} width={z - 2} height={4 * z} rx={6} className="k8-matrix-mark" />
    </> : null}
    {AUSS.map((_, i) => AUSS.map((__, j) => {
      const x0 = zx(j), y0 = zy(i);
      if (i === j) return <g key={`${i}-${j}`}><rect x={x0 + 3} y={y0 + 3} width={z - 6} height={z - 6} rx={6} className="k8-matrix-diag" />
        <text x={x0 + z / 2} y={y0 + z / 2 + 5} textAnchor="middle" className="af-text fett">{`Aussage ${i + 1}`.length * 7 < z - 8 ? `Aussage ${i + 1}` : String(i + 1)}</text></g>;
      if (i < j) {
        const r = RH.r[i][j];
        return <g key={`${i}-${j}`}><rect x={x0 + 3} y={y0 + 3} width={z - 6} height={z - 6} rx={6} className="k8-matrix-r" style={{ fillOpacity: 0.06 + 0.45 * r }} />
          <text x={x0 + z / 2} y={y0 + z / 2 + 5} textAnchor="middle" className="af-text fett">{d2(r)}</text></g>;
      }
      const m = 10, px = (v: number) => x0 + m + (v - 1) / 4 * (z - 2 * m), py = (v: number) => y0 + z - m - (v - 1) / 4 * (z - 2 * m);
      return <g key={`${i}-${j}`}><rect x={x0 + 3} y={y0 + 3} width={z - 6} height={z - 6} rx={6} className="k8-matrix-feld" />
        {UMG.map((w, k) => <circle key={k} cx={px(w[j]) + (k % 3 - 1) * 2} cy={py(w[i]) + (Math.floor(k / 3) - 0.5) * 2} r={3.2} className="k8-matrixpunkt" />)}</g>;
    }))}
  </svg>;
}

const GRUND: [string, string][] = [
  ['andersherum', 'Sie ist andersherum gefragt: Zustimmung heißt hier das Gegenteil.'],
  ['anderes', 'Sie misst etwas ganz anderes als die übrigen drei.'],
  ['vertan', 'Die Befragten haben sich bei ihr vertan.'],
];
const RICHTUNG: [string, string][] = [['steigt', 'α steigt ohne sie.'], ['faellt', 'α fällt ohne sie.']];

function Reihe({ schrittR }: { schrittR: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [spalte, setSpalte] = useState<number | null>(null);
  const [schaetzR, setSchaetzR] = useState(0);
  const [grund, setGrund] = useState<string | null>(null);
  const [um, setUm] = useState<boolean[]>(AUSS.map(() => false));
  const [schwach, setSchwach] = useState<string | null>(null);
  const [richtung, setRichtung] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  // Nach „Zeig es mir“ zeigt das Bild die Lösung (umgepolt, schwächste Aussage markiert); die eigene Wahl bleibt in den Feldern markiert.
  const umJetzt = status[2] === 'gezeigt' ? RICHTIG_UM : um;
  const spalteBild = status[0] === 'gezeigt' ? ANDERS : spalte;
  const schwachBild = status[3] === 'gezeigt' ? String(SCHWACH) : schwach;
  const toggle = (j: number) => setUm(u => u.map((v, k) => (k === j ? !v : v)));

  const stufen: Stufe[] = [
    { titel: 'Wer läuft gegen die anderen?',
      aufgabe: {
        auftrag: <>Sechs Personen, K bis P, haben vier Aussagen zur Politik beantwortet. Jede Person ist eine Linie über die vier Aussagen. Bei den meisten Aussagen liegen dieselben Personen eher oben oder eher unten. Tipp die Aussage an, bei der die Linien durcheinanderlaufen, weil sich das umkehrt: Wer sonst oben liegt, liegt hier unten.<span className="af-hilfe"> Antippen im Bild oder unter dem Bild wählen.</span></>,
        pruefen: () => {
          if (spalte === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Aussage.' };
          if (spalte === ANDERS) return { ok: true };
          return { ok: false, hinweis: `Bei ${aussageName(spalte, false)} laufen ${spalte === SCHWACH ? 'einzelne Linien quer, aber die meisten behalten ihre Reihenfolge' : 'die meisten Linien in ihrer Reihenfolge weiter'}. Verfolg K und O: Wo tauschen sie die Plätze?` };
        },
        hilfe: 'K liegt bei den ersten beiden Aussagen oben (stimmt zu), O unten (lehnt eher ab). Bei welcher Aussage ist es umgekehrt?',
        gezeigt: 'Richtig ist Aussage 3; das Bild hebt sie hervor. Deine Wahl bleibt markiert.',
      },
      satz: <>Bei Aussage 3 kehrt sich die Reihenfolge um: Wer sonst zustimmt, lehnt hier ab, und wer sonst ablehnt, stimmt zu. Wie stark, misst du im nächsten Teil.</>,
      bild: 'vier Spalten, Aussage 1 bis 4, darin sechs Linien, eine je Person K bis P; oben steht 1 „stimme voll zu“, unten 5 „lehne ganz ab“. Die Antworten jeder Person stehen unter „Werte als Tabelle“, eine Zeile je Person. Unter dem Bild die vier Aussagen zur Wahl.' },
    { titel: 'Wie gut passt sie zu den anderen?',
      aufgabe: {
        auftrag: <>Im <Begriff id="streudiagramm">Streudiagramm</Begriff> ist jede Person ein Punkt: nach rechts ihr Mittelwert der übrigen drei Aussagen, nach oben ihre Antwort auf Aussage 3. Schätz <Begriff id="pearson">Pearson-r</Begriff> für diese Wolke und zieh die Marke auf dem Zahlenstrahl dorthin.<span className="af-hilfe"> Ziehen mit Maus oder Finger; mit der Tastatur Tab zur Marke, dann Pfeiltasten.</span></>,
        pruefen: () => {
          if (Math.abs(schaetzR - R_TRENN) <= RH.toleranzR + 1e-9) return { ok: true };
          if (Math.sign(schaetzR) !== Math.sign(R_TRENN)) return { ok: false, hinweis: 'Schau noch einmal auf die Richtung: Steigt die Wolke von links nach rechts, oder fällt sie?' };
          return { ok: false, hinweis: `Die Richtung stimmt. Die Punkte liegen ${Math.abs(schaetzR) < Math.abs(R_TRENN) ? 'enger an einer Geraden, als deine Marke sagt' : 'weniger eng an einer Geraden, als deine Marke sagt'}.` };
        },
        hilfe: 'Wie in Sitzung 6: Liegen die meisten Personen in den Plus-Feldern oder in den Minus-Feldern des Kreuzes? Und wie eng an einer Geraden?',
      },
      satz: <>Die Korrelation einer Aussage mit dem Mittelwert der übrigen heißt <Begriff id="trennschaerfe">Trennschärfe</Begriff>. Kurz gesagt: wie gut die Aussage zu den anderen passt.</>,
      zahlen: `Hier ist r ${d2(R_TRENN)}: Aussage 3 läuft gegen die übrigen. Passt eine Aussage gut, ist ihre Trennschärfe deutlich positiv. R rechnet sie mit der Summe statt dem Mittelwert der übrigen; r bleibt dasselbe.`,
      bild: `ein Streudiagramm mit sechs Punkten K bis P: nach rechts der Mittelwert der übrigen drei Aussagen, nach oben die Antwort auf Aussage 3, beide von 1 bis 5, 5 heißt lehne ganz ab. Ein gestricheltes Kreuz geht durch beide Mittelwerte (nach rechts ${de(MX_R, 2)}, nach oben ${de(MY_R, 2)}); Plus-Felder rechts oben und links unten. Die Lage jedes Punkts steht unter „Werte als Tabelle“ (Spalten Aussage 3 und Mittelwert der übrigen drei). Darunter ein Zahlenstrahl von −1 bis +1 mit deiner Marke; nach dem Prüfen ein Punkt für r.` },
    { titel: 'Umpolen',
      aufgabe: {
        auftrag: <>Lies den Wortlaut der vier Aussagen unter dem Bild. Wähl, warum Aussage 3 gegen die anderen läuft, und pol die Aussage um, die es braucht: Kreuz bei ihr „umpolen“ an.</>,
        pruefen: () => {
          if (!grund) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst einen Grund.' };
          if (!um.some(Boolean)) return { ok: false, unvollstaendig: true, hinweis: 'Kreuz noch bei einer Aussage „umpolen“ an.' };
          const umOk = um.every((v, j) => v === RICHTIG_UM[j]);
          if (grund === 'andersherum' && umOk) return { ok: true };
          if (grund !== 'andersherum') return { ok: false, hinweis: grund === 'anderes' ? 'Misst eine Aussage etwas anderes, laufen ihre Linien eher ungeordnet, nicht genau umgekehrt. Lies den Wortlaut noch einmal.' : 'Fast alle kehren sich bei derselben Aussage um, genau gegenläufig. Ein Versehen träfe nur Einzelne. Lies den Wortlaut noch einmal.' };
          return { ok: false, hinweis: 'Den Grund hast du. Umgepolt wird nur die Aussage, die andersherum gefragt ist.' };
        },
        hilfe: 'Wofür spricht bei Aussage 3 „stimme voll zu“: für mehr oder für weniger Unmut über die Politik? Und bei den anderen drei?',
        gezeigt: 'Richtig ist: Aussage 3 ist andersherum gefragt und wird umgepolt; das Bild zeigt sie umgepolt. Deine Wahl bleibt markiert.',
      },
      satz: <><Begriff id="umpolen">Umpolen</Begriff> dreht die Skala einer Aussage: Aus 1 wird 5, aus 2 wird 4, die 3 bleibt. Jetzt zeigen alle vier in dieselbe Richtung. Aussage 3 passt mit einer Trennschärfe von +{de(RH.trenn[ANDERS], 2)} sogar am besten: Andersherum gefragt heißt nicht falsch gefragt.</>,
      zahlen: <>Stark negativ heißt fast immer: andersherum gefragt; misst eine Aussage etwas anderes, liegt ihre Trennschärfe eher nahe 0. Unten stehen jetzt alle Paare der vier Aussagen, links unten als kleines Streudiagramm, rechts oben ihr r: die <Begriff id="korrelationsmatrix">Korrelationsmatrix</Begriff>. So zeigen Lehrbücher und R, wie Items zusammenhängen.</>,
      bild: 'die sechs Linien über die vier Aussagen wie in Teil 1. Unter dem Bild der Wortlaut der vier Aussagen, je mit einem Kästchen „umpolen“, und drei Gründe zur Wahl. Nach dem Prüfen darunter die Korrelationsmatrix.' },
    { titel: 'Cronbachs α',
      aufgabe: {
        auftrag: <>In der Matrix siehst du, wie eng je zwei Aussagen zusammenhängen. <Begriff id="cronbachs-alpha">Cronbachs α</Begriff> fasst das in einer Zahl zusammen: Es steigt, je enger die Aussagen zusammenhängen und je mehr es sind. Die drei Zahlen einer Aussage stehen in ihrer Zeile und in ihrer Spalte. Wähl unter dem Bild die Aussage, die am schwächsten mit den anderen zusammenhängt, und leg fest: Steigt oder fällt α, wenn sie wegfällt?</>,
        pruefen: () => {
          if (schwach === null || !richtung) return { ok: false, unvollstaendig: true, hinweis: 'Wähl eine Aussage und leg fest, ob α steigt oder fällt.' };
          if (Number(schwach) !== SCHWACH) return { ok: false, hinweis: `${aussageName(Number(schwach), false)} hängt nicht am schwächsten zusammen. Vergleich die drei Zahlen dieser Aussage (Zeile und Spalte) mit denen der anderen.` };
          if (richtung !== 'steigt') return { ok: false, hinweis: 'Die schwächste Aussage hast du. Überleg noch einmal, was hier schwerer wiegt: eine Aussage weniger oder ihre kleinen Zahlen?' };
          return { ok: true };
        },
        hilfe: 'Überschlag je Aussage den Mittelwert ihrer drei Zahlen: Sie stehen in ihrer Zeile und in ihrer Spalte rechts oben. Vergleich die drei Zahlen der schwächsten mit den Zahlen der übrigen untereinander. Was wiegt schwerer: eine Aussage weniger oder diese kleinen Zahlen?',
        gezeigt: 'Richtig ist: Aussage 4 hängt am schwächsten zusammen, und α steigt ohne sie. Deine Wahl bleibt markiert.',
      },
      satz: <>α schätzt die <Begriff id="reliabilitaet">Reliabilität</Begriff>. Kurz gesagt: wie zuverlässig die Aussagen zusammen messen. Hier ist α {d3(RH.alpha)}; ohne Aussage 4 steigt es auf {d3(RH.alphaOhne)}. Ob die Aussagen wirklich das Gemeinte messen, sagt α nicht: Das ist die Frage der <Begriff id="validitaet">Validität</Begriff> aus Sitzung 1. Kurz gesagt: α prüft, ob die Aussagen zusammen messen, nicht, ob sie das Richtige messen.</>,
      zahlen: <>Aussage 4 hängt schwächer mit den übrigen zusammen als diese untereinander: Ihre Trennschärfe ist {d2(RH.trenn[SCHWACH])}, die der übrigen liegen zwischen {d2(Math.min(...RH.trenn.filter((_, j) => j !== SCHWACH)))} und {d2(Math.max(...RH.trenn.filter((_, j) => j !== SCHWACH)))}. Hängt die schwächste Aussage noch ordentlich mit den anderen zusammen, fällt α ohne sie dagegen, weil weniger Aussagen α senken. Faustregel bei wenigen Items: ab 0,7 annehmbar, ab 0,8 gut. In Schritt {schrittR} liest du α für die sieben Populismus-Aussagen.</>,
      bild: 'die Korrelationsmatrix der vier Aussagen nach dem Umpolen: links unten je Paar ein kleines Streudiagramm, rechts oben das r des Paars, auf der Diagonale die Aussage. Die Zahlen der Matrix stehen auch unter „Werte als Tabelle“. Unter dem Bild vier Aussagen und zwei Antworten zur Wahl.' },
  ];

  const vonVorn = () => { setSpalte(null); setSchaetzR(0); setGrund(null); setUm(AUSS.map(() => false)); setSchwach(null); setRichtung(null); };
  const BW = Math.min(W, 680);
  const linien = stufe === 0 ? ROH : gepolt(umJetzt);
  const markierteZeile = stufe === 3 && schwachBild !== null ? Number(schwachBild) : null;

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn}
    stand={JSON.stringify([stufe, spalte, schaetzR, grund, um, schwach, richtung])}>
    <div className="af-bild" ref={ref}>
      {stufe === 0 || stufe === 2 ? <LinienBild W={BW} werte={linien} markiert={stufe === 0 ? spalteBild : null} umgepolt={stufe === 2 ? umJetzt : [false, false, false, false]}
        waehle={stufe === 0 && !fertig(0) ? setSpalte : undefined} /> : null}
      {stufe === 1 ? <StreuBild W={BW} j={ANDERS} /> : null}
      {stufe === 3 ? <MatrixBild W={BW} markiert={markierteZeile} /> : null}
    </div>
    {stufe === 0 || stufe === 2 ? <p className="af-achse">Antworten: oben 1 stimme voll zu, unten 5 lehne ganz ab. Ein Beispiel mit sechs Personen, nicht aus dem ALLBUS.</p> : null}
    {stufe === 1 ? <p className="af-achse">Beide Achsen von 1 bis 5. Ein Beispiel mit sechs Personen, nicht aus dem ALLBUS.</p> : null}
    {stufe === 0 || stufe === 2 ? <Legende eintraege={[
      [<><line x1={1} x2={21} y1={8} y2={8} className="k8-pfad p0" /><circle cx={11} cy={8} r={3.6} className="k8-pfadpunkt p0" /></>, 'eine Person, am Rand mit ihrem Buchstaben'],
      stufe === 0 && spalteBild !== null && [<rect x={1} y={1} width={20} height={14} rx={3} className="k8-spalte" />, status[0] === 'gezeigt' ? 'die richtige Aussage' : 'deine Wahl'],
    ]} /> : null}
    {stufe === 0 ? <Wahl name="k8-spalte" frage="Bei welcher Aussage kehrt sich die Reihenfolge um?" optionen={WAHL_AUSSAGEN}
      wahl={spalte === null ? null : String(spalte)} setWahl={k => setSpalte(Number(k))} fertig={fertig(0)} richtig={status[0] === 'gezeigt' ? String(ANDERS) : null} /> : null}
    {stufe === 1 ? <>
      <p className="af-unterbild">Zahlenstrahl von −1 bis +1</p>
      <div className="af-bild"><Lineal W={BW} r={fertig(1) ? R_TRENN : null} schaetzung={{ wert: schaetzR, bearbeitbar: !fertig(1), setze: setSchaetzR }} /></div>
      <Legende eintraege={[
        [<polygon points="11,1 3,15 19,15" className="af-du" />, 'deine Schätzung'],
        fertig(1) && [<circle cx={11} cy={8} r={6} className="k8-rpunkt" />, 'r der sechs Personen'],
      ]} />
    </> : null}
    {stufe === 2 ? <>
      <fieldset className="af-wahl k8-umpol" disabled={fertig(2)}>
        <legend>Die vier Aussagen: Welche polst du um?</legend>
        {AUSS.map((a, j) => <label key={a.id}><input type="checkbox" checked={um[j]} onChange={() => toggle(j)} /><span><b>{`Aussage ${j + 1}:`}</b>{` „${a.text}“ `}<span className="k8-umpol-wort">umpolen</span>{status[2] === 'gezeigt' && RICHTIG_UM[j] ? <Richtig /> : null}</span></label>)}
      </fieldset>
      <Wahl name="k8-grund" frage="Warum läuft Aussage 3 gegen die anderen?" optionen={GRUND} wahl={grund} setWahl={setGrund} fertig={fertig(2)} klasse="k8-lang" richtig={status[2] === 'gezeigt' ? 'andersherum' : null} />
      {fertig(2) ? <>
        <p className="af-unterbild">So zeigen Lehrbücher die Items: die Korrelationsmatrix</p>
        <div className="af-bild"><MatrixBild W={BW} markiert={null} /></div>
      </> : null}
    </> : null}
    {stufe === 3 ? <>
      <Wahl name="k8-schwach" frage="Welche Aussage hängt am schwächsten mit den anderen zusammen?" optionen={WAHL_AUSSAGEN}
        wahl={schwach} setWahl={setSchwach} fertig={fertig(3)} richtig={status[3] === 'gezeigt' ? String(SCHWACH) : null} />
      <Wahl name="k8-richtung" frage="Was passiert mit α, wenn diese Aussage wegfällt?" optionen={RICHTUNG} wahl={richtung} setWahl={setRichtung} fertig={fertig(3)} richtig={status[3] === 'gezeigt' ? 'steigt' : null} />
      {fertig(3) ? <ul className="k8-alpha">
        <li>{`α mit allen vier Aussagen: ${d3(RH.alpha)}`}</li>
        <li>{`α ohne Aussage 4: ${d3(RH.alphaOhne)}`}</li>
      </ul> : null}
    </> : null}
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>{stufe === 0 || stufe === 1 ? 'Antworten der sechs Personen, wie gefragt' : 'Antworten der sechs Personen, so wie sie jetzt gepolt sind'}</caption>
        <thead><tr><th scope="col">Person</th>{AUSS.map((a, j) => <th key={a.id} scope="col">{`Aussage ${j + 1}`}</th>)}{stufe === 1 ? <th scope="col">Mittelwert der übrigen drei</th> : null}</tr></thead>
        <tbody>{PERS.map((p, i) => <tr key={p.name}><th scope="row">{p.name}</th>{(stufe <= 1 ? ROH[i] : gepolt(stufe === 2 ? umJetzt : RICHTIG_UM)[i]).map((v, j) => <td key={j}>{v}</td>)}{stufe === 1 ? <td>{d2(UEBRIGE[i])}</td> : null}</tr>)}</tbody>
      </table>
      {stufe === 3 ? <table className="daten">
        <caption>Korrelationsmatrix der vier Aussagen nach dem Umpolen</caption>
        <thead><tr><th scope="col">Aussage</th>{AUSS.map((a, j) => <th key={a.id} scope="col">{String(j + 1)}</th>)}</tr></thead>
        <tbody>{RH.r.map((row, i) => <tr key={i}><th scope="row">{String(i + 1)}</th>{row.map((r, j) => <td key={j}>{i === j ? '1' : d2(r)}</td>)}</tr>)}</tbody>
      </table> : null}
    </details>
  </Stufen>;
}

/* =============================================================================================
   Übung 1: eine Aussage umpolen
   ============================================================================================= */

const ZAHLEN5: [string, string][] = [1, 2, 3, 4, 5].map(v => [String(v), String(v)]);
const ZAHLEN7: [string, string][] = [1, 2, 3, 4, 5, 6, 7].map(v => [String(v), String(v)]);

/** Skala 1 bis 7 mit der Stelle 2; nach dem Prüfen Linien, die zeigen, wohin jede Zahl beim Umpolen wandert. */
function Skala7({ W, zeigen }: { W: number; zeigen: boolean }) {
  if (W < 160) return null;
  const S = Math.min(W, 520), pl = 24, pr = 24, base = 96, H = base + 34;
  const x = (v: number) => pl + (v - 1) / 6 * (S - pl - pr);
  return <svg width={S} height={H} viewBox={`0 0 ${S} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <line x1={x(1)} x2={x(7)} y1={base} y2={base} className="af-achsenlinie" />
    {[1, 2, 3, 4, 5, 6, 7].map(v => <g key={v}>
      <circle cx={x(v)} cy={base} r={v === 2 ? 9 : 5} className={v === 2 ? 'k8-skala-start' : 'k8-skala-punkt'} />
      <text x={x(v)} y={base + 26} textAnchor="middle" className="af-text fett">{String(v)}</text>
    </g>)}
    {zeigen ? [1, 2, 3].map(v => {
      const a = x(v), b = x(8 - v), h = 18 + (4 - v) * 18;
      return <path key={v} d={`M${a},${base - 9} Q${(a + b) / 2},${base - 9 - 2 * h} ${b},${base - 9}`} className={`k8-bogen-um${v === 2 ? ' haupt' : ''} af-erscheint`} />;
    }) : null}
  </svg>;
}

function Umpolen() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [neu, setNeu] = useState<string | null>(null);
  const [sieben, setSieben] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const zitat = `„${ANFASSEN.andersherum.text}“`;
  const stufen: Stufe[] = [
    { titel: 'Umpolen an Person A',
      aufgabe: {
        auftrag: <>Stell dir vor, pa33 wäre andersherum gefragt: {zitat} Person A antwortet darauf 4, sie lehnt eher ab. Welche Zahl steht nach dem <Begriff id="umpolen">Umpolen</Begriff> für ihre Antwort? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!neu) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Zahl.' };
          if (neu === '2') return { ok: true };
          return { ok: false, hinweis: neu === '4' ? 'So bliebe ihre Antwort, wie sie ist. Umpolen dreht die Skala.' : 'Beim Umpolen tauschen die Enden der Skala ihre Plätze: Aus 1 wird 5. Was wird dann aus 4?' };
        },
        hilfe: 'Neuer Wert = (kleinster + größter Code) − alter Wert.',
        gezeigt: 'Richtig ist: Aus ihrer 4 wird eine 2. Deine Wahl bleibt markiert.',
      },
      satz: <>Aus ihrer 4 wird eine 2. Einfach gemittelt läge sie bei {d2(M_ROH)}, näher an teils/teils; richtig gepolt ist es wieder ihr Wert aus Aufgabe 1, {d2(M_A)}.</>,
      zahlen: 'Im Lehrbuch trägt eine andersherum gestellte Aussage ein Minus am Pfeil: Zustimmung spricht bei ihr gegen das Konstrukt. Welche Aussage ein Minus trägt, liest du am Wortlaut, nicht an den Zahlen.',
      bild: `Sieben Zeilen wie in Aufgabe 1; die Zeile pa33 ist gestrichelt umrandet: andersherum gefragt. Person A als Kreise bei ${A_ROH.join(', ')}. Unter dem Bild die Zahlen 1 bis 5 zur Wahl. Nach dem Prüfen ein Pfeil von der 4 zur 2, zwei Striche für ihren Wert und darunter das Lehrbuch-Bild mit einem Minus am Pfeil zu pa33.` },
    { titel: 'Auf der Skala 1 bis 7',
      aufgabe: {
        auftrag: <>Die sechs Aussagen dieser Übung haben Antworten von 1 „stimme gar nicht zu“ bis 7 „stimme voll und ganz zu“. Welche Zahl wird beim Umpolen aus einer 2? Wähl unter dem Bild.</>,
        pruefen: () => {
          if (!sieben) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Zahl.' };
          if (sieben === '6') return { ok: true };
          return { ok: false, hinweis: sieben === '5' ? 'Das wäre 7 − 2. Auf dieser Skala ist der kleinste Code 1 und der größte 7.' : sieben === '4' ? 'Die 4 ist die Mitte; sie bleibt beim Umpolen, wo sie ist. Aus 2 wird etwas anderes.' : 'Beim Umpolen tauschen die Enden ihre Plätze: Aus 1 wird 7. Was wird dann aus 2?' };
        },
        hilfe: 'Kleinster plus größter Code, minus alter Wert.',
        gezeigt: 'Richtig ist: Aus 2 wird 6. Deine Wahl bleibt markiert.',
      },
      satz: <>(1 + 7) − 2 = 6. Die Mitte 4 bleibt, aus 1 wird 7. In Schritt 4 macht R das für dich, mit <code>rec(…, rules = "rev")</code>.</>,
      bild: 'eine Skala von 1 bis 7, die 2 ist hervorgehoben. Nach dem Prüfen verbinden geschwungene Linien 1 und 7, 2 und 6, 3 und 5.' },
  ];
  const BW = Math.min(W, 680);
  const umgepolt = stufe === 0 && fertig(0);
  const striche: Strich[] = umgepolt ? [{ wert: M_ROH, text: `einfach gemittelt: ${d2(M_ROH)}`, art: 'geist' }, { wert: M_A, text: `richtig gepolt: ${d2(M_A)}`, art: 'a' }] : [];
  const vonVorn = () => { setNeu(null); setSieben(null); };
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={JSON.stringify([stufe, neu, sieben])}>
    <div className="af-bild" ref={ref}>
      {stufe === 0
        ? <ProfilBild W={BW} a={umgepolt ? A : A_ROH} striche={striche} plaetze={2} andersherum={UM}
          geist={umgepolt ? { zeile: UM, wert: A_ROH[UM], von: A_ROH[UM], nach: A[UM] } : undefined} />
        : <Skala7 W={BW} zeigen={fertig(1)} />}
    </div>
    {stufe === 0 ? <>
      <p className="af-achse">{ACHSE} pa33 andersherum gefragt ist ein Beispiel; im ALLBUS ist pa33 so gefragt wie in Aufgabe 1.</p>
      <ProfilLegende andersherum mittelA={umgepolt} geist={umgepolt ? 'alte Antwort vor dem Umpolen' : undefined} />
      <Wahl name="k8-neu" frage="Welche Zahl steht nach dem Umpolen für ihre 4?" optionen={ZAHLEN5} wahl={neu} setWahl={setNeu} fertig={fertig(0)} klasse="k8-zahlen" richtig={status[0] === 'gezeigt' ? '2' : null} />
      {umgepolt ? <>
        <p className="af-unterbild">Im Lehrbuch: ein Minus am Pfeil</p>
        <div className="af-bild"><MessModell W={BW} minus={UM} /></div>
        <ModellLegende minus />
      </> : null}
    </> : <Wahl name="k8-sieben" frage="Welche Zahl wird beim Umpolen aus einer 2?" optionen={ZAHLEN7} wahl={sieben} setWahl={setSieben} fertig={fertig(1)} klasse="k8-zahlen" richtig={status[1] === 'gezeigt' ? '6' : null} />}
  </Stufen>;
}

/** Die Baustein-Wurzel ist ein .chapter-Raster mit Seitenspalte; volle Breite über beide Spalten. */
const Voll = ({ children }: { children: ReactNode }) => <div style={{ gridColumn: '1 / -1' }}>{children}</div>;

export const AnfassenIndex = () => <Voll><IndexAufbau /></Voll>;
/** `schrittR`: Nummer des Code-Schritts mit reliability() in Aufgabe 2 (für den Verweis im letzten Teil). */
export const AnfassenReihe = () => <Voll><Reihe schrittR={2} /></Voll>;
export const AnfassenUmpolen = () => <Voll><Umpolen /></Voll>;
