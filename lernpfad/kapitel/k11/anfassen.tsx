// Kapitel 11: „Verfahren zum Anfassen“. Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.13;
// Regeln docs/entwicklung/arbeitsregeln/regeln.md). Jeder Teil ist eine echte Aufgabe (Baukasten `Aufgabe`): einstellen, zuordnen oder
// wählen, dann „Prüfen“, Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten Fehlversuch; erst danach Erklärung und Lehrbuch-Bild.
//  - AnfassenAnteile (Aufgabe 1, Schritt 1, Kern): Teil 1 eine Gerade durch drei Anteile bis Stufe 4 verlängern (danach
//    Wahrscheinlichkeit als Anteil auf lange Sicht, der echte Anteil, die S-Kurve), Teil 2 zwei Anteile als Wahrscheinlichkeit,
//    Chance und Logit (Karten zuordnen), Teil 3 gesperrt, bis die Fragen von Aufgabe 1 richtig sind (KERN_FRAGEN.a1): die echten
//    Anteile der Kreuztabelle in den drei Sprachen und auf einer S-Kurve.
//  - AnfassenSKurve (Aufgabe 2, Schritt 1, Kern): Teil 1 die S-Kurve an die Anteile anpassen (Faktor für die Chance je Stufe) und
//    wählen, was bei zwei Schritten gleich ist und was nicht (danach Exp(B), Richtung, Logit; Lehrbuch-Bild: steigende und fallende
//    S-Kurve), Teil 2 gesperrt, bis die Fragen von Aufgabe 2 richtig sind (KERN_FRAGEN.a2): dein Modell als S-Kurve.
// Zahlen: das konstruierte Beispiel (ANFASSEN_BEISPIEL, ANFASSEN_KURSPLAN, keine echten Befragten) und, nur in den gesperrten Teilen,
// CROSSTAB, ANFASSEN_KURVE und VOTE_MODEL. Alles aus src/chapter/s11/content.ts, geprüft in content.test.ts und sitzung11-zahlen.R.
// Zahlen, nach denen eine Frage fragt, stehen nicht als Ziffern in dieser Datei (der Lecktest in content.test.ts liest den Quelltext).
// Nichts wird gespeichert.
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, Regler, Stufen, useAufdecken, useBreite, useStatus, type Stufe } from '@lernpfad/anfassen';
import {
  ANFASSEN_BEISPIEL as B, ANFASSEN_KURSPLAN as K, ANFASSEN_KURVE, CROSSTAB, KERN_FRAGEN, QUESTIONS, VOTE_MODEL, kurveBeispiel, kurveModell,
} from '@atlas/chapter/s11/content';
import { de } from '@atlas/chapter/s11/ui';
import './anfassen.css';

/* =============================================================================================
   Gemeinsam
   ============================================================================================= */

const ALLE_FRAGEN = Object.values(QUESTIONS).flat();
const fragenVon = (ids: readonly string[]) => ids.map(id => ALLE_FRAGEN.find(q => q.id === id)!);
const ANTEIL = B.ja.map(j => 100 * j / B.n); // Anteil der Ja je Stufe in Prozent
const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const prozent = (p: number) => `${de(p, 0)} %`;
const liste = (xs: string[]) => `${xs.slice(0, -1).join(', ')} und ${xs[xs.length - 1]}`;
const faktorText = (f: number) => de(f, f % 1 ? 2 : 0);
const BEISPIEL = 'Ein Rechenbeispiel: vier Stufen mit je 100 Personen, keine echten Befragten.';

/** Die Baustein-Wurzel ist ein .chapter-Raster mit Seitenspalte; volle Breite über beide Spalten. */
const Voll = ({ children }: { children: ReactNode }) => <div style={{ gridColumn: '1 / -1' }}>{children}</div>;
/** Nach „Zeig es mir“: Zusatz an der richtigen Option; die eigene Wahl bleibt markiert. */
const Richtig = ({ text = 'richtig' }: { text?: string }) => <span className="k11-richtig"> <span aria-hidden="true">←</span>{` ${text}`}</span>;

/** Wahl unter einem Bild: native Radios, nach dem Lösen gesperrt; `richtig` markiert nach „Zeig es mir“ die Lösung. */
function Wahl({ name, frage, optionen, wahl, setWahl, fertig, richtig }: {
  name: string; frage: string; optionen: [string, string][]; wahl: string | null; setWahl: (k: string) => void; fertig: boolean; richtig?: string | null;
}) {
  return <fieldset className="af-wahl k11-wahl" disabled={fertig}>
    <legend>{frage}</legend>
    {optionen.map(([k, text]) => <label key={k}>
      <input type="radio" name={name} value={k} checked={wahl === k} onChange={() => setWahl(k)} />{text}{richtig === k ? <Richtig /> : null}
    </label>)}
  </fieldset>;
}

/* ---------- Das Bild: Anteile je Stufe, Gerade, S-Kurven, Pfeile ---------- */

type Kurve = { f: (x: number) => number; klasse: string; text?: string; textBei?: number; anker?: 'start' | 'middle' };
type Pfeil = { x: number; von: number; bis: number; text: string };
type Bild = {
  /** Bereich der Stufen-Achse und Obergrenze der Anteils-Achse (Prozent). */
  xVon: number; xBis: number; yBis: number;
  /** Punkte als [Stufe, Anteil in %]; `beschriften` schreibt den Anteil darüber. */
  punkte: [number, number][]; beschriften?: boolean; punktKlasse?: string;
  /** Gerade durch die ersten drei Punkte (bis Stufe 3) und die eigene Verlängerung bis Stufe 4 (gestrichelt, hohler Punkt). */
  gerade?: boolean; eigen?: number;
  kurven?: Kurve[]; pfeile?: Pfeil[];
  achse: string; achseKurz?: string;
};

function KurvenBild({ W, bild }: { W: number; bild: Bild }) {
  const clip = useId().replace(/:/g, '');
  if (W < 120) return null;
  const schmal = W < 440;
  const pl = 48, pr = 14, top = 18;
  const ph = klemmen(Math.round(W * 0.42), 190, 250);
  const { xVon, xBis, yBis } = bild;
  const x = (v: number) => pl + (v - xVon) / (xBis - xVon) * (W - pl - pr);
  const y = (p: number) => top + (yBis - p) / yBis * ph;
  const yAchse = top + ph, H = yAchse + 38;
  const ticks = Array.from({ length: Math.floor(yBis / 25) + 1 }, (_, i) => i * 25);
  const stufen = Array.from({ length: Math.floor(xBis) - Math.ceil(xVon) + 1 }, (_, i) => Math.ceil(xVon) + i);
  const pfad = (f: (v: number) => number) => Array.from({ length: 121 }, (_, i) => xVon + (xBis - xVon) * i / 120)
    .map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)},${y(100 * f(v)).toFixed(1)}`).join(' ');
  const r = schmal ? 5 : 6;
  const p = bild.punkte;
  const schritt = p.length >= 3 ? p[2][1] - p[1][1] : 0;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    <defs><clipPath id={clip}><rect x={pl} y={0} width={W - pl - pr} height={yAchse + 1} /></clipPath></defs>
    {ticks.map(t => <g key={t}>
      <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} className={t === 100 ? 'af11-grenze' : 'af-gitter'} />
      <text x={pl - 6} y={y(t) + 4} textAnchor="end" className="af-text">{`${t} %`}</text>
    </g>)}
    {yBis > 100 ? <text x={pl + 6} y={y(100) - 6} className="af-text fett">100 %: alle</text> : null}
    <line x1={pl} x2={W - pr} y1={yAchse} y2={yAchse} className="af-achsenlinie" />
    {stufen.map(s => <text key={s} x={x(s)} y={yAchse + 17} textAnchor="middle" className="af-text">{String(s)}</text>)}
    <text x={(pl + W - pr) / 2} y={yAchse + 33} textAnchor="middle" className="af-text">{schmal && bild.achseKurz ? bild.achseKurz : bild.achse}</text>

    <g clipPath={`url(#${clip})`}>
      {(bild.kurven ?? []).map((k, i) => <path key={i} d={pfad(k.f)} className={`${k.klasse} af-erscheint`} />)}
      {bild.gerade ? <line x1={x(p[0][0])} y1={y(p[0][1])} x2={x(3)} y2={y(p[0][1] + 2 * schritt)} className="af11-gerade" /> : null}
      {bild.eigen !== undefined ? <line x1={x(3)} y1={y(p[2][1])} x2={x(4)} y2={y(bild.eigen)} className="af11-du" /> : null}
    </g>
    {(bild.kurven ?? []).filter(k => k.text).map((k, i) => {
      const bei = k.textBei ?? xBis - 0.6, yy = y(100 * k.f(bei));
      return <text key={i} x={x(bei)} y={klemmen(yy + (k.f(bei) > 0.5 ? 18 : -9), top + 10, yAchse - 6)} textAnchor={k.anker ?? 'middle'} className="af-text fett">{k.text}</text>;
    })}
    {(bild.pfeile ?? []).map((a, i) => <g key={i} className="af-erscheint">
      <line x1={x(a.x)} x2={x(a.x)} y1={y(a.von)} y2={y(a.bis) + 7} className="af11-pfeil" />
      <polygon points={`${x(a.x)},${y(a.bis)} ${x(a.x) - 5},${y(a.bis) + 9} ${x(a.x) + 5},${y(a.bis) + 9}`} className="af11-spitze" />
      <text x={x(a.x) + 7} y={(y(a.von) + y(a.bis)) / 2 + 4} className="af-text fett">{a.text}</text>
    </g>)}
    {p.map(([s, v], i) => <g key={i}>
      <circle cx={x(s)} cy={y(v)} r={r} className={bild.punktKlasse ?? 'af11-punkt'} />
      {bild.beschriften ? <text x={x(s) + (i ? -9 : 9)} y={y(v) + (i ? -9 : 18)} textAnchor={i ? 'end' : 'start'} className="af-text">{prozent(v)}</text> : null}
    </g>)}
    {bild.eigen !== undefined ? <g>
      <circle cx={x(4)} cy={y(bild.eigen)} r={r + 1} className="af11-eigen" />
      <text x={x(4)} y={Math.max(y(bild.eigen) - 12, top)} textAnchor="middle" className="af-text fett">{prozent(bild.eigen)}</text>
    </g> : null}
  </svg>;
}

function KurvenLegende({ eintraege }: { eintraege: ('punkt' | 'gerade' | 'du' | 'kurve' | 'fallend' | 'grenze' | 'pfeil' | 'echt' | 'modell')[] }) {
  const da = new Set(eintraege);
  return <Legende eintraege={[
    da.has('punkt') && [<circle cx={11} cy={8} r={5} className="af11-punkt" />, 'Anteil der Ja je Stufe'],
    da.has('echt') && [<circle cx={11} cy={8} r={5} className="af11-punkt echt" />, 'Anteil je Stufe in deiner Kreuztabelle'],
    da.has('modell') && [<circle cx={11} cy={8} r={5} className="af11-punkt modell" />, 'Vorhersage deines Modells je Stufe'],
    da.has('gerade') && [<line x1={1} x2={21} y1={14} y2={2} className="af11-gerade" />, 'Gerade durch Stufe 1 bis 3'],
    da.has('du') && [<><line x1={1} x2={14} y1={14} y2={4} className="af11-du" /><circle cx={15} cy={4} r={3.5} className="af11-eigen" /></>, 'deine Verlängerung'],
    da.has('kurve') && [<path d="M1,14 C8,14 8,2 21,2" className="af11-kurve" />, 'S-Kurve'],
    da.has('fallend') && [<path d="M1,2 C8,2 8,14 21,14" className="af11-kurve blass" />, 'fallende S-Kurve (Faktor unter 1)'],
    da.has('pfeil') && [<line x1={11} x2={11} y1={15} y2={2} className="af11-pfeil" />, 'Schritt in Prozentpunkten'],
    da.has('grenze') && [<line x1={1} x2={21} y1={8} y2={8} className="af11-grenze" />, '100 %: alle'],
  ]} />;
}

/* =============================================================================================
   Aufgabe 1, Schritt 1: von Anteilen zu Chance und Logit
   ============================================================================================= */

const REGLER = Array.from({ length: K.reglerBis / K.reglerSchritt + 1 }, (_, i) => i * K.reglerSchritt);
const SPALTEN = ['Wahrscheinlichkeit', 'Chance', 'Logit'];
type Zeile = 's1' | 's3';
const ZEILEN: [Zeile, number][] = [['s1', 0], ['s3', 2]];
const leer = (): Record<Zeile, string[]> => ({ s1: ['', '', ''], s3: ['', '', K.loesung.s3[2]] });
/** Der Logit von Stufe 3 steht da (Gegenlesung K11, Befund 2): Gewählt wird nur der Logit von Stufe 1, als Aufgabe zum Kehrwert. */
const vorgegeben = (z: Zeile | 's2', j: number) => z === 's2' || (z === 's3' && j === 2);

/** Rückmeldung zu einer falschen Karte (welche Zelle, was daran nicht passt; nie die richtige Karte). */
function kartenHinweis(z: Zeile, spalte: number, karte: string): string {
  const wo = `Stufe ${z === 's1' ? 1 : 3}, ${SPALTEN[spalte]}:`;
  const L = K.loesung;
  if (spalte === 0) return `${wo} der Anteil der Ja als Dezimalzahl, nicht Ja durch Nein.`;
  if (spalte === 1) {
    if (karte === L[z][0]) return `${wo} Das ist die Wahrscheinlichkeit. Die Chance teilt Ja durch Nein.`;
    if (karte === L[z === 's1' ? 's3' : 's1'][1]) return `${wo} Ja durch Nein, nicht Nein durch Ja.`;
    return `${wo} Die Chance teilt Ja durch Nein derselben Stufe.`;
  }
  if (karte === L[z === 's1' ? 's3' : 's1'][2]) return `${wo} Prüf das Vorzeichen: Eine Chance ${z === 's1' ? 'unter' : 'über'} 1 gibt einen ${z === 's1' ? 'negativen' : 'positiven'} Logit.`;
  return `${wo} Der Logit ist der Logarithmus der Chance, keine Wahrscheinlichkeit und keine Chance.`;
}

const ECHT = CROSSTAB.map(r => r.rowYes);
const chance = (p: number) => p / (100 - p);
const chanceT = (c: number) => de(c, c >= 10 ? 0 : 1);
/** S-Kurve der gesperrten Stufe: predict() des Modells waehlen ~ pflicht (ANFASSEN_KURVE), dazwischen mit derselben Kurve. */
const KURVE_ECHT = (() => {
  const lo = Math.log(ANFASSEN_KURVE[0] / (1 - ANFASSEN_KURVE[0])), hi = Math.log(ANFASSEN_KURVE[3] / (1 - ANFASSEN_KURVE[3]));
  const b = (hi - lo) / 3, a = lo - b;
  return (x: number) => 1 / (1 + Math.exp(-(a + b * x)));
})();

function AnteileAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [ri, setRi] = useState(K.reglerStart / K.reglerSchritt);
  const [bewegt, setBewegt] = useState(false);
  const [eigenRi, setEigenRi] = useState<number | null>(null);
  const [karten, setKarten] = useState(leer);
  const [ref, W] = useBreite();
  const offen = useAufdecken(fragenVon(KERN_FRAGEN.a1));
  const fertig = (i: number) => !!status[i];
  const sollRi = K.geradeSoll / K.reglerSchritt;
  // „Zeig es mir“ in Teil 1: Der Regler springt auf die verlängerte Gerade; die eigene Einstellung steht im Text.
  useEffect(() => { if (status[0] === 'gezeigt' && eigenRi === null) { setEigenRi(ri); setRi(sollRi); } }, [status, eigenRi, ri, sollRi]);

  const v = REGLER[ri];
  const eigenT = prozent(REGLER[eigenRi ?? ri]);
  const schritt = ANTEIL[1] - ANTEIL[0];
  const kartenFalsch = ZEILEN.flatMap(([z]) => karten[z].map((k, s) => (!vorgegeben(z, s) && k !== K.loesung[z][s] ? [z, s, k] as [Zeile, number, string] : null)).filter(Boolean) as [Zeile, number, string][]);
  const setze = (z: Zeile, s: number, k: string) => setKarten(alt => ({ ...alt, [z]: alt[z].map((x, j) => (j === s ? k : x)) }));
  const echtC = ECHT.map(p => chanceT(chance(p)));
  const echtL = ECHT.map(p => de(Math.log(chance(p)), 2));

  const stufen: Stufe[] = [
    { titel: 'Die Gerade verlängern',
      aufgabe: {
        auftrag: <>Je Stufe sagen 100 Personen Ja oder Nein. Die Punkte zeigen den <Begriff id="relative-haeufigkeit">Anteil</Begriff> der Ja bei Stufe 1 bis 3; eine Gerade läuft genau durch sie. Wo käme die Gerade bei Stufe 4 an? Stell es am Regler ein.</>,
        pruefen: () => {
          if (!bewegt) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst den Regler ein.' };
          if (Math.abs(v - K.geradeSoll) <= K.geradeTol) return { ok: true };
          return { ok: false, hinweis: v < K.geradeSoll ? 'Deine Marke liegt unter der verlängerten Geraden: Eine Gerade wird nicht flacher.' : 'Deine Marke liegt über der verlängerten Geraden.' };
        },
        hilfe: 'Die Gerade macht je Stufe gleich große Schritte. Wie viele Prozentpunkte kommen von Stufe 1 zu 2 dazu, wie viele von 2 zu 3? Leg denselben Schritt an Stufe 3 an.',
        gezeigt: `So läuft die verlängerte Gerade: Der Regler steht jetzt auf ihr. Deine Einstellung war ${eigenT}.`,
      },
      satz: <>Die Gerade käme bei Stufe 4 auf {prozent(K.geradeSoll)}, mehr als alle. Ein Anteil, gelesen als <Begriff id="wahrscheinlichkeit">Wahrscheinlichkeit</Begriff>, bleibt zwischen 0 und 100 %.</>,
      zahlen: <>Kurz gesagt: Die Wahrscheinlichkeit ist der Anteil, mit dem etwas auf lange Sicht eintritt. Fragst du immer neue Menschen wie die auf Stufe 3, sagen auf lange Sicht etwa {de(ANTEIL[2], 0)} von 100 Ja. Im Beispiel sagen bei Stufe 4 aber nur {de(ANTEIL[3], 0)} von 100 Ja. Die Anteile biegen ab: Nah an den vier Punkten läuft eine S-Kurve, die sich 100 % nähert, ohne sie zu erreichen. Mit so einer Kurve rechnet die <Begriff id="logistische-regression">logistische Regression</Begriff>.</>,
      bild: `waagerecht die Stufen 1 bis 4, senkrecht der Anteil der Ja von 0 bis 125 %, eine gestrichelte Linie bei 100 %. Punkte bei Stufe 1 bis 3 mit ${liste(ANTEIL.slice(0, 3).map(prozent))}, je ${de(schritt, 0)} Prozentpunkte mehr; eine Gerade durch sie. Von Stufe 3 führt eine gestrichelte Linie zu deinem Punkt bei Stufe 4, den du mit dem Regler einstellst.${fertig(0) ? ` Nach dem Prüfen dazu der echte Punkt bei Stufe 4, ${prozent(ANTEIL[3])}, und eine S-Kurve durch alle vier Punkte, die oben unter 100 % bleibt.` : ''}` },
    { titel: 'Drei Sprachen',
      aufgabe: {
        auftrag: <>Jede Stufe lässt sich in drei Sprachen sagen. Die Wahrscheinlichkeit ist der Anteil als Dezimalzahl. Die <Begriff id="odds">Chance</Begriff> (Odds) teilt Ja durch Nein. Der <Begriff id="logit">Logit</Begriff> ist der Logarithmus der Chance, etwa ln(2) ≈ 0,69: Chance 1 gibt 0, eine Chance über 1 ein Plus, eine unter 1 ein Minus. Stufe 2 und der Logit von Stufe 3 stehen schon da. Wähl in den übrigen fünf Feldern eine Karte.</>,
        pruefen: () => {
          if (ZEILEN.some(([z]) => karten[z].some(k => !k))) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst in allen fünf Feldern eine Karte.' };
          if (!kartenFalsch.length) return { ok: true };
          return { ok: false, hinweis: `${kartenFalsch.length === 1 ? 'Eine Karte passt' : `${kartenFalsch.length} Karten passen`} noch nicht. ${kartenFalsch.slice(0, 2).map(([z, s, k]) => kartenHinweis(z, s, k)).join(' ')}` };
        },
        hilfe: 'Geh Zeile für Zeile vor: erst der Anteil als Dezimalzahl, dann Ja geteilt durch Nein, dann der Logit. Eine Chance über 1 gibt einen positiven Logit, eine unter 1 einen negativen.',
        gezeigt: 'So ist es richtig: Neben deinen falschen Karten steht die richtige. Deine Wahl bleibt in den Feldern.',
      },
      satz: <>Der Logit hat keine Grenzen: Er geht nach unten und oben beliebig weit. Darum rechnet die logistische Regression im Logit. Dort darf eine Gerade beliebig steigen; zurück in Prozent übersetzt bleibt sie trotzdem unter 100 %, anders als die Gerade aus Teil 1 mit ihren {prozent(K.geradeSoll)}.</>,
      zahlen: <>Wahrscheinlichkeit und Chance sind zwei Sprachen für denselben Anteil: Bei {prozent(ANTEIL[2])} ist die Chance {K.loesung.s3[1]}, „{K.loesung.s3[1]} zu 1“, nicht {K.loesung.s3[0]}. Stufe 1 und 3 sind Kehrwerte, „1 zu 4“ und „4 zu 1“, und im Logit gleich weit von 0 entfernt. Im Alltag heißt „Chance“ oft Wahrscheinlichkeit; hier meint sie immer die Odds.</>,
      bild: 'dasselbe Bild mit den vier Anteilen und der S-Kurve. Darunter eine Tabelle mit drei Zeilen (Stufe 1, 2, 3) und drei Spalten (Wahrscheinlichkeit, Chance, Logit); Stufe 2 und der Logit von Stufe 3 sind ausgefüllt, in den übrigen fünf Zellen je ein Auswahlfeld.' },
    { titel: 'Deine Kreuztabelle',
      satz: 'Das sind die echten Anteile aus deiner Kreuztabelle, mit einer S-Kurve, die R nur mit dem Pflichtgefühl schätzt.',
      zahlen: `Chance: ${liste(echtC)}; Logit: ${liste(echtL)}. Im Logit liegen die Stufen nicht gleich weit auseinander; darum trifft die Kurve die Punkte nur ungefähr. Wie man eine S-Kurve an Anteile anpasst, baust du in Aufgabe 2.`,
      bild: `waagerecht die vier Stufen des Pflichtgefühls, senkrecht wie viel Prozent wählen wollen. Punkte bei ${liste(ECHT.map(prozent))}, dazu eine S-Kurve, die bei Stufe 1 unter dem Punkt, bei Stufe 2 darüber und bei Stufe 3 und 4 fast genau auf ihm liegt.` },
  ];

  const gesperrt = stufe === 2 && !offen
    ? <p className="af-gesperrt">Dieser Teil legt die echten Anteile aus deiner Kreuztabelle in dieselben drei Sprachen. Er öffnet sich, sobald in <a href="#a1-5">Schritt 4</a> alle Fragen richtig sind.</p>
    : undefined;
  const beispiel: Bild = stufe === 0
    ? { xVon: 0.5, xBis: 4.5, yBis: 125, punkte: (fertig(0) ? ANTEIL : ANTEIL.slice(0, 3)).map((a, i) => [i + 1, a] as [number, number]), beschriften: true,
      gerade: true, eigen: v, kurven: fertig(0) ? [{ f: (x: number) => kurveBeispiel(x, K.faktorRichtig), klasse: 'af11-kurve' }] : [], achse: 'Stufe' }
    : { xVon: 0.5, xBis: 4.5, yBis: 100, punkte: ANTEIL.map((a, i) => [i + 1, a] as [number, number]), beschriften: true,
      kurven: [{ f: (x: number) => kurveBeispiel(x, K.faktorRichtig), klasse: 'af11-kurve' }], achse: 'Stufe' };
  const echt: Bild = { xVon: 0.5, xBis: 4.5, yBis: 100, punkte: ECHT.map((a, i) => [i + 1, a] as [number, number]), punktKlasse: 'af11-punkt echt',
    kurven: [{ f: KURVE_ECHT, klasse: 'af11-kurve' }], achse: 'Pflichtgefühl: 1 = stimme gar nicht zu … 4 = stimme voll zu', achseKurz: 'Pflichtgefühl (1 bis 4)' };
  const vonVorn = () => { setRi(K.reglerStart / K.reglerSchritt); setBewegt(false); setEigenRi(null); setKarten(leer()); };
  const Wb = Math.min(W, 640);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} gesperrt={gesperrt}
    stand={JSON.stringify([stufe, ri, karten])}>
    {stufe === 0 ? <Regler label="Wo käme die Gerade bei Stufe 4 an?" anzahl={REGLER.length} index={ri}
      setIndex={i => { if (!fertig(0)) { setRi(i); setBewegt(true); } }} anzeige={i => prozent(REGLER[i])} wertText={i => `Stufe 4: ${prozent(REGLER[i])}`} /> : null}
    <div className="af-bild" ref={ref} hidden={!!gesperrt}>{gesperrt ? null : <KurvenBild W={Wb} bild={stufe === 2 ? echt : beispiel} />}</div>
    {gesperrt ? null : <>
      <p className="af-achse">{stufe === 2 ? 'ALLBUS 2023, gewichtet: wie viel Prozent je Stufe Pflichtgefühl wählen wollen (Zeilenprozent).' : BEISPIEL}</p>
      <KurvenLegende eintraege={stufe === 0 ? ['punkt', 'gerade', 'du', 'grenze', ...(fertig(0) ? ['kurve' as const] : [])] : stufe === 1 ? ['punkt', 'kurve'] : ['echt', 'kurve']} />
    </>}
    {/* Nachprüfung K11: Bei 390 px scrollt die Tabelle in einem eigenen Rahmen; der Rahmen ist mit der Tastatur erreichbar, auch wenn die
        Auswahlfelder nach dem Prüfen gesperrt sind. Unter 440 px kurze Zeilenköpfe, damit möglichst viele Spalten passen. */}
    {stufe === 1 ? <div className="k11-karten-rahmen" role="region" tabIndex={0} aria-label="Tabelle der drei Sprachen, waagerecht verschiebbar">
    <table className="daten k11-karten">
      <caption>Drei Sprachen für denselben Anteil</caption>
      <thead><tr><th scope="col">Stufe</th>{SPALTEN.map(s => <th key={s} scope="col">{s}</th>)}</tr></thead>
      <tbody>
        {[...ZEILEN.slice(0, 1), ['s2', 1] as const, ...ZEILEN.slice(1)].map(([z, i]) => <tr key={z}>
          <th scope="row">{W < 440 ? `${i + 1} (${de(B.ja[i], 0)} Ja)` : `${i + 1}: ${de(B.ja[i], 0)} von ${de(B.n, 0)} Ja`}</th>
          {SPALTEN.map((s, j) => <td key={s}>{vorgegeben(z, j) ? (z === 's2' ? K.stufe2[j] : K.loesung.s3[j]) : <>
            <select aria-label={`Stufe ${i + 1}, ${s}`} value={karten[z as Zeile][j]} disabled={fertig(1)} onChange={e => setze(z as Zeile, j, e.target.value)}>
              <option value="">–</option>
              {K.karten.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            {status[1] === 'gezeigt' && karten[z as Zeile][j] !== K.loesung[z as Zeile][j] ? <Richtig text={`richtig: ${K.loesung[z as Zeile][j]}`} /> : null}
          </>}</td>)}
        </tr>)}
      </tbody>
    </table></div> : null}
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      {stufe === 2
        ? (offen ? <table className="daten">
          <caption>Wählen wollen je Stufe Pflichtgefühl (Zeilenprozent, gewichtet, gerundet) und die S-Kurve</caption>
          <thead><tr><th scope="col">Pflichtgefühl</th><th scope="col">Anteil</th><th scope="col">Chance</th><th scope="col">Logit</th><th scope="col">S-Kurve</th></tr></thead>
          <tbody>{CROSSTAB.map((r, i) => <tr key={r.pflicht}><th scope="row">{`${r.pflicht} ${r.answer}`}</th><td>{prozent(ECHT[i])}</td><td>{echtC[i]}</td><td>{echtL[i]}</td><td>{prozent(100 * ANFASSEN_KURVE[i])}</td></tr>)}</tbody>
        </table> : <p className="af-hilfe-zeile">Die Tabelle füllt sich, sobald der Teil offen ist.</p>)
        : <table className="daten">
          <caption>Das Rechenbeispiel: vier Stufen mit je 100 Personen</caption>
          <thead><tr><th scope="col">Stufe</th><th scope="col">Ja</th><th scope="col">Nein</th><th scope="col">Anteil</th></tr></thead>
          <tbody>{ANTEIL.map((a, i) => i === 3 && stufe === 0 && !fertig(0)
            ? <tr key={i}><th scope="row">4</th><td colSpan={3}>noch offen</td></tr>
            : <tr key={i}><th scope="row">{String(i + 1)}</th><td>{de(B.ja[i], 0)}</td><td>{de(B.n - B.ja[i], 0)}</td><td>{prozent(a)}</td></tr>)}</tbody>
        </table>}
    </details>
  </Stufen>;
}

/* =============================================================================================
   Aufgabe 2, Schritt 1: die S-Kurve anpassen, ein Faktor für die Chance
   ============================================================================================= */

const SCHRITTE: [string, string][] = [
  ['gleich', 'Beide Schritte bringen gleich viele Prozentpunkte, weil der Faktor gleich ist.'],
  ['weniger', 'Der zweite Schritt bringt weniger Prozentpunkte, obwohl die Chance mit demselben Faktor wächst.'],
  ['mehr', 'Der zweite Schritt bringt mehr Prozentpunkte, weil die Chance dort schon größer ist.'],
];
const pp = (a: number, b: number) => Math.round(100 * (b - a));
/** Textfassung der Kurve neben einem Punkt (statt ihrer Höhe, damit keine Zahl einer Frage im Bild steht). */
const abstand = (punkt: number, kurve: number) => {
  const d = kurve - punkt;
  return Math.abs(d) < 0.5 ? 'trifft den Punkt' : `${Math.abs(d) <= 2 ? 'knapp ' : ''}${d < 0 ? 'unter' : 'über'} dem Punkt`;
};

/** Ohne Sehen (Stufe 2b): wo die Kurve bei Stufe 1, 3 und 4 neben dem Punkt läuft (bei Stufe 2 liegt sie immer auf ihm), mit denselben
 *  Worten wie die Tabelle und ohne ihre Höhe (Lösungsschutz). Das sieht ein Sehender beim Verstellen. */
const kurveLage = (f: number) => `Kurve ${[0, 2, 3].map(i => { const t = abstand(ANTEIL[i], 100 * kurveBeispiel(i + 1, f)); return `bei Stufe ${i + 1} ${t === 'trifft den Punkt' ? 'auf dem Punkt' : t}`; }).join(', ')}`;

function SKurveAufbau() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [fi, setFi] = useState(K.faktorStart);
  const [bewegt, setBewegt] = useState(false);
  const [eigenFi, setEigenFi] = useState<number | null>(null);
  const [wahl, setWahl] = useState<string | null>(null);
  const [ref, W] = useBreite();
  const offen = useAufdecken(fragenVon(KERN_FRAGEN.a2));
  const fertig = (i: number) => !!status[i];
  const richtigFi = K.faktoren.indexOf(K.faktorRichtig);
  useEffect(() => { if (status[0] === 'gezeigt' && eigenFi === null) { setEigenFi(fi); setFi(richtigFi); } }, [status, eigenFi, fi, richtigFi]);

  const f = K.faktoren[fi], F = K.faktorRichtig;
  const kb = (x: number) => kurveBeispiel(x, F);
  const schritt23 = pp(kb(2), kb(3)), schritt34 = pp(kb(3), kb(4));
  const m = [1, 2, 3, 4].map(x => kurveModell(x));
  const mpp = [pp(m[0], m[1]), pp(m[1], m[2]), pp(m[2], m[3])];
  const expB = de(VOTE_MODEL.pflicht.expB, 2);

  const stufen: Stufe[] = [
    { titel: 'Die S-Kurve anpassen',
      aufgabe: {
        auftrag: <>Das Beispiel aus Aufgabe 1: Bei Stufe 2 ist die Chance 1 (50 zu 50). Eine S-Kurve entsteht so: Von Stufe zu Stufe wird die Chance mit demselben Faktor malgenommen. Stell den Faktor so ein, dass die Kurve möglichst nah an allen vier Punkten läuft. Vergleich dann die Schritte von Stufe 2 nach 3 und von 3 nach 4 und wähl unter dem Bild.</>,
        pruefen: () => {
          if (!bewegt) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst den Regler ein.' };
          if (!wahl) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort unter dem Bild.' };
          if (f === F && wahl === 'weniger') return { ok: true };
          return { ok: false, hinweis: [
            f < 1 ? 'Deine Kurve fällt, die Punkte steigen: Ein Faktor unter 1 macht die Chance kleiner.'
              : f < F ? 'Deine Kurve ist zu flach: Bei Stufe 3 läuft sie unter dem Punkt.'
                : f > F ? 'Deine Kurve ist zu steil: Bei Stufe 3 läuft sie über dem Punkt.' : '',
            wahl === 'gleich' ? 'Lies die Punkte ab: Wie viele Prozentpunkte sind es von Stufe 2 nach 3, wie viele von 3 nach 4?' : '',
            wahl === 'mehr' ? 'Lies die Punkte ab und schau, wie viel Platz bis 100 % bleibt.' : '',
          ].filter(Boolean).join(' ') };
        },
        hilfe: 'Aus Teil 2 von Aufgabe 1 kennst du die Chance bei Stufe 3. Mit welcher Zahl wird aus der Chance 1 bei Stufe 2 diese Chance?',
        gezeigt: `So ist es richtig: Der Regler steht jetzt auf dem passenden Faktor, „← richtig“ steht an der Antwort. Dein Regler stand auf „× ${faktorText(K.faktoren[eigenFi ?? fi])}“, deine Wahl bleibt markiert.`,
      },
      satz: <>Diesen Faktor zeigt R in der logistischen Regression als <Begriff id="odds-ratio">Exp(B)</Begriff>: Je Stufe wird die Chance damit malgenommen, hier mit {de(F, 0)}. Bei Stufe 4 liegt sie knapp unter dem Punkt: Echte Anteile liegen nie ganz genau auf einer Kurve.</>,
      zahlen: <>In Prozentpunkten bringt derselbe Faktor verschieden viel: auf der Kurve von Stufe 2 nach 3 sind es {schritt23} Prozentpunkte, von 3 nach 4 nur {schritt34}, denn nahe 100 % ist kaum noch Platz. Exp(B) über 1 heißt: Die Chance steigt. Unter 1 sinkt sie, und die Kurve fällt; genau 1 heißt: kein Zusammenhang. Im <Begriff id="logit">Logit</Begriff> wird aus jedem „mal {de(F, 0)}“ derselbe Schritt, plus {de(Math.log(F), 2)}: Dort ist die S-Kurve eine Gerade, und diesen Schritt zeigt R als B.</>,
      bild: `waagerecht die Stufen, senkrecht der Anteil der Ja von 0 bis 100 %. Die vier Punkte aus Aufgabe 1 bei ${liste(ANTEIL.map(prozent))}, dazu eine S-Kurve durch Stufe 2 bei 50 %, die mit dem Regler steiler, flacher oder fallend wird; der Regler sagt, ob sie bei Stufe 1, 3 und 4 über, unter oder auf dem Punkt läuft. Unter dem Bild drei Antworten zur Wahl.${fertig(0) ? ` Nach dem Prüfen das Bild aus dem Lehrbuch: die S-Kurve mit dem Faktor ${de(F, 0)} von Stufe 0 bis 5, die sich 0 und 100 % nähert, zwei Pfeile für die Schritte (plus ${schritt23} und plus ${schritt34} Prozentpunkte, beide Male Chance mal ${de(F, 0)}) und blass eine fallende S-Kurve für einen Faktor unter 1.` : ''}` },
    { titel: 'Dein Modell',
      satz: <>Das ist dein Modell als S-Kurve, bei mittlerem Interesse (3): Je Stufe Pflichtgefühl wird die Chance mit Exp(B) malgenommen, bei gleichem Interesse.</>,
      zahlen: `Exp(B) = ${expB}. Von Stufe 1 nach 2 bringt das ${mpp[0]} Prozentpunkte, der Schritt von 2 nach 3 nur noch ${mpp[1]} und der von 3 nach 4 nur ${mpp[2]}: Oben ist kaum noch Platz. Was eine Stufe für einzelne Personen bringt, rechnest du in Übung 1.`,
      bild: `waagerecht das Pflichtgefühl von 1 bis 4, senkrecht die vorhergesagte Wahrscheinlichkeit, wählen zu wollen. Eine S-Kurve, die schon bei Stufe 1 über der Mitte liegt und oben flach wird, mit einem Punkt je Stufe und drei Pfeilen: plus ${liste(mpp.map(String))} Prozentpunkte.` },
  ];

  const gesperrt = stufe === 1 && !offen
    ? <p className="af-gesperrt">Dieser Teil zeigt dein Modell aus Aufgabe 2 als S-Kurve. Er öffnet sich, sobald in <a href="#a2-5">Schritt 3</a> alle Fragen richtig sind.</p>
    : undefined;
  const punkte = ANTEIL.map((a, i) => [i + 1, a] as [number, number]);
  const bild: Bild = stufe === 1
    ? { xVon: 0.5, xBis: 4.5, yBis: 100, punkte: m.map((p, i) => [i + 1, 100 * p] as [number, number]), punktKlasse: 'af11-punkt modell',
      kurven: [{ f: (x: number) => kurveModell(x), klasse: 'af11-kurve' }],
      pfeile: [2, 3, 4].map((x, i) => ({ x, von: 100 * m[i], bis: 100 * m[i + 1], text: `+${mpp[i]}` })), achse: 'Pflichtgefühl, bei mittlerem Interesse' }
    : fertig(0)
      ? { xVon: -0.3, xBis: 5.3, yBis: 100, punkte, kurven: [
        { f: kb, klasse: 'af11-kurve', text: `Faktor ${de(F, 0)}: steigt`, textBei: -0.2, anker: 'start' },
        { f: (x: number) => kurveBeispiel(x, 1 / F), klasse: 'af11-kurve blass', text: `Faktor ${faktorText(1 / F)}: fällt`, textBei: 1.4 }],
        pfeile: [{ x: 3, von: 100 * kb(2), bis: 100 * kb(3), text: `+${schritt23}` }, { x: 4, von: 100 * kb(3), bis: 100 * kb(4), text: `+${schritt34}` }], achse: 'Stufe' }
      : { xVon: 0.5, xBis: 4.5, yBis: 100, punkte, beschriften: true, kurven: [{ f: (x: number) => kurveBeispiel(x, f), klasse: 'af11-kurve' }], achse: 'Stufe' };
  const vonVorn = () => { setFi(K.faktorStart); setBewegt(false); setEigenFi(null); setWahl(null); };
  const Wb = Math.min(W, 640);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} gesperrt={gesperrt}
    stand={JSON.stringify([stufe, fi, wahl])}>
    {stufe === 0 ? <Regler label="Faktor, mit dem die Chance je Stufe wächst" anzahl={K.faktoren.length} index={fi}
      setIndex={i => { if (!fertig(0)) { setFi(i); setBewegt(true); } }} anzeige={i => `× ${faktorText(K.faktoren[i])}`}
      wertText={i => `Die Chance wird je Stufe mit ${faktorText(K.faktoren[i])} malgenommen; ${kurveLage(K.faktoren[i])}`} /> : null}
    {stufe === 0 && fertig(0) ? <p className="af-unterbild">So zeigen Lehrbücher die logistische Regression: eine S-Kurve, die sich 0 und 100 % nähert</p> : null}
    <div className="af-bild" ref={ref} hidden={!!gesperrt}>{gesperrt ? null : <KurvenBild W={Wb} bild={bild} />}</div>
    {gesperrt ? null : <>
      <p className="af-achse">{stufe === 1 ? 'Dein Modell waehlen ~ pflicht + interesse, gewichtet, gerechnet mit den Zahlen der Ausgabe.' : BEISPIEL}</p>
      <KurvenLegende eintraege={stufe === 1 ? ['modell', 'kurve', 'pfeil'] : fertig(0) ? ['punkt', 'kurve', 'fallend', 'pfeil'] : ['punkt', 'kurve']} />
    </>}
    {stufe === 0 ? <Wahl name="k11-schritte" frage="Von Stufe 2 nach 3 und von 3 nach 4: Was stimmt?" optionen={SCHRITTE} wahl={wahl} setWahl={setWahl}
      fertig={fertig(0)} richtig={status[0] === 'gezeigt' ? 'weniger' : null} /> : null}
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      {stufe === 1
        ? (offen ? <table className="daten">
          <caption>Dein Modell bei mittlerem Interesse: Schritt je Stufe Pflichtgefühl</caption>
          <thead><tr><th scope="col">Schritt</th><th scope="col">Prozentpunkte</th><th scope="col">Chance</th></tr></thead>
          <tbody>{mpp.map((d, i) => <tr key={i}><th scope="row">{`Stufe ${i + 1} nach ${i + 2}`}</th><td>{`+${d}`}</td><td>{`× ${expB}`}</td></tr>)}</tbody>
        </table> : <p className="af-hilfe-zeile">Die Tabelle füllt sich, sobald der Teil offen ist.</p>)
        : <table className="daten">
          <caption>{`Das Rechenbeispiel und deine Kurve (Faktor ${faktorText(f)})`}</caption>
          <thead><tr><th scope="col">Stufe</th><th scope="col">Anteil der Ja</th><th scope="col">deine Kurve</th></tr></thead>
          <tbody>{ANTEIL.map((a, i) => <tr key={i}><th scope="row">{String(i + 1)}</th><td>{prozent(a)}</td><td>{abstand(a, 100 * kurveBeispiel(i + 1, f))}</td></tr>)}</tbody>
        </table>}
    </details>
  </Stufen>;
}

export const AnfassenAnteile = () => <Voll><AnteileAufbau /></Voll>;
export const AnfassenSKurve = () => <Voll><SKurveAufbau /></Voll>;
