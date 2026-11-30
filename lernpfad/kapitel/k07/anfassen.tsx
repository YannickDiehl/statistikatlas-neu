// Kapitel 7, drei weitere Aufgaben „Zum Anfassen“ (Schlüssigkeit Durchgang 2, 25.11.2026). Eingebunden über BAUSTEINE in bausteine.tsx.
// Wie dort ist jeder Teil eine Aufgabe: einstellen, prüfen, Tipp nach dem ersten, „Zeig es mir“ nach dem zweiten falschen Versuch.
//  - Übung 1 (Schritt a2-b, bis 26.11.2026 Aufgabe 2, Schritt 6) „Bericht“: Satzbaukasten mit fünf Lücken aus den echten Zahlen. Er enthält die Antworten von a2a bis a2d
//    und öffnet sich erst, wenn diese Fragen richtig sind (useAufdecken(QUESTIONS.a2)).
//  - Übung 2 (a3), Schritt 2 „Signifikant oder groß?“: konstruiertes Beispiel (SD 2 in beiden Gruppen) mit zwei Reglern, Effektstärke d und
//    Befragte je Gruppe. Oben die Befragten als breite Kurven mit dem Pfeil (Maßstab Standardabweichung, wie die Bänder in Aufgabe 1);
//    unten der Unterschied in Standardfehlern (lila Stücke, Maßstab Standardfehler, wie in Aufgabe 2; bis 30.11.2026 „Signal und Rauschen“)
//    mit der Grenze für p < 0,05. Keine Zahl von ls01.
//  - Übung 3 (a4), Schritt 2 „Zwischen gegen innerhalb“: das F-Labor aus Verstehen (drei konstruierte Gruppen zu je sechs) als Aufgabe.
//    F wird wie t als Verhältnis gezeichnet: Die Streuung innerhalb liegt so oft hintereinander, bis sie die Streuung zwischen erreicht.
//    Keine Zahl von pa01; η² erst, wenn die Frage a4c richtig ist (deren Antwort ist die Deutung „Anteil“).
// Zahlen: src/chapter/s07/content.ts (ANFASSEN_BERICHT, ANFASSEN_GROESSE, F_LAB), geprüft in content.test.ts und sitzung07-zahlen.R.
// Nichts wird gespeichert.
import { useState } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, Regler, Stufen, normalDichte, useAufdecken, useBreite, useStatus, type Pruefung, type Status, type Stufe } from '@lernpfad/anfassen';
import { A2_MODEL, ANFASSEN_BERICHT, ANFASSEN_GROESSE, F_LAB, F_LAB_DISTANCES, F_LAB_GRAND, F_LAB_OFFSETS, F_LAB_SPREADS, QUESTIONS } from '@atlas/chapter/s07/content';
import { de, pText, whole } from '@atlas/chapter/s07/format';
import './anfassen.css';

const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pZeile = (p: number) => (p === 0 ? 'p < 0,001' : `p = ${de(p, 3)}`);

/** Doppelpfeil zwischen zwei x-Werten (ohne Beschriftung). */
function Pfeil({ x1, x2, y, klasse = 'af-pfeil', spitze = 'af-pfeilspitze', beide = true }: { x1: number; x2: number; y: number; klasse?: string; spitze?: string; beide?: boolean }) {
  const l = Math.min(x1, x2), r = Math.max(x1, x2);
  if (r - l < 2) return null;
  const s = Math.min(7, (r - l) / 2);
  return <g className="af-erscheint">
    <line x1={beide ? l + 2 : x1} x2={beide ? r - 2 : x2 + (x2 > x1 ? -2 : 2)} y1={y} y2={y} className={klasse} />
    {beide || x2 < x1 ? <polygon points={`${l},${y} ${l + s},${y - 4.5} ${l + s},${y + 4.5}`} className={spitze} /> : null}
    {beide || x2 > x1 ? <polygon points={`${r},${y} ${r - s},${y - 4.5} ${r - s},${y + 4.5}`} className={spitze} /> : null}
  </g>;
}

/** Stapel wie die lila Stücke in Aufgabe 2: `stueck` so oft hintereinander, bis `ziel` erreicht ist (mindestens einmal), abgeschnitten bei `bis`.
 *  `klasse`: lila Standardfehler (Übung 2) oder grau die Streuung innerhalb (F-Labor in Übung 3). */
function Stapel({ x, ziel, stueck, bis, y, h, klasse = 'k7-se-stueck' }: { x: (v: number) => number; ziel: number; stueck: number; bis: number; y: number; h: number; klasse?: string }) {
  const anzahl = stueck > 0 ? Math.max(1, Math.ceil(ziel / stueck - 1e-9)) : 0;
  return <>{Array.from({ length: anzahl }, (_, k) => {
    const von = k * stueck; if (von >= bis) return null;
    return <rect key={k} x={x(von)} y={y} width={Math.max(0, x(Math.min((k + 1) * stueck, bis)) - x(von))} height={h} className={`${klasse}${k % 2 ? ' alt' : ''} af-erscheint`} />;
  })}</>;
}

/* =====================================================================================================================
   Übung 2 (a3), Schritt 2: Signifikant oder groß?
   ===================================================================================================================== */

const G = ANFASSEN_GROESSE;
/** Start: mittlere Effektstärke, 50 je Gruppe (signifikant und mittel; löst keinen Teil). */
const START_D = G.d.indexOf(0.5), START_N = G.n.indexOf(50);
const GR = { VERNACHL: 0, GROSS: 1, NUR_N: 2 };
/** „Zeig es mir“ stellt in Teil 1 und 2 eine passende Lage ein (Index d, Index n); die eigene Lage steht dann im Text. */
const LOESUNG_GR: Record<number, [number, number]> = { [GR.VERNACHL]: [G.d.indexOf(0.1), G.n.indexOf(1000)], [GR.GROSS]: [G.d.indexOf(0.8), G.n.indexOf(10)] };
/** Die Lage als Text (Index d, Index n). */
const lageText = (i: number, j: number) => {
  const d = G.d[i], n = G.n[j], diff = G.sd * d;
  return `Effektstärke d = ${de(d, 2)}, ${whole(n)} je Gruppe: Unterschied ${de(diff, 2)} Punkte, Standardfehler ${de(G.se[j], 3)}, t = ${de(diff / G.se[j], 2)}, ${pZeile(G.p[i][j])}.`;
};

/**
 * Oben: zwei Gruppen als Normalverteilungen mit Standardabweichung 2 (Gruppe A bei 0, Gruppe B um den Unterschied rechts davon), der Pfeil
 * dazwischen und eine Klammer „1 Standardabweichung“ (seit dem Kursplan ohne schmale Kurven für den Standardfehler des Mittelwerts:
 * wie im Kern zählt nur ein Standardfehler). Unten der Unterschied, die Standardfehler des Unterschieds als lila Stücke hintereinander und die
 * Grenze tKrit × Standardfehler: Reicht der Unterschied darüber, ist p < 0,05.
 */
function GroesseBild({ W, d, se, tk }: { W: number; d: number; se: number; tk: number }) {
  if (W < 120) return null;
  const pl = 16, pr = 16, inner = W - pl - pr, kurz = W < 440;
  const diff = G.sd * d;
  // Oberes Bild: Punkte von −6,5 bis 9 (Gruppe A bei 0)
  const von = -6.5, bis = 9;
  const x = (v: number) => pl + (v - von) / (bis - von) * inner;
  const yTop = 58, plotH = 120, basis = yTop + plotH;
  const spitze = normalDichte(0, 0, G.sd);
  const y = (dichte: number) => basis - dichte / spitze * (plotH - 8);
  const punkte = Array.from({ length: 161 }, (_, i) => von + (bis - von) * i / 160);
  const flaeche = (m: number) => `M${x(von).toFixed(1)},${basis} ` + punkte.map(v => `L${x(v).toFixed(1)},${y(normalDichte(v, m, G.sd)).toFixed(1)}`).join(' ') + ` L${x(bis).toFixed(1)},${basis} Z`;
  const yKlammer = basis + 12;
  // Unteres Bild: Unterschied und Standardfehler von 0 bis 3 Punkten
  const a = -0.1, b = 3;
  const x2 = (v: number) => pl + (v - a) / (b - a) * inner;
  const yTitel = yKlammer + 52, ySig = yTitel + 44, bh = 14, yRau = ySig + bh + 26, yAx = yRau + bh + 14, H = yAx + 24;
  const t = diff / se, grenze = tk * se;
  const pfeilText = d === 0 ? 'kein Unterschied' : kurz
    ? `${de(diff, 2)} Punkte, d = ${de(d, 2)}`
    : `Unterschied ${de(diff, 2)} Punkte = ${de(d, 2)} Standardabweichungen`;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <text x={pl} y={14} className="af-text fett">Befragte: Streuung und Effektstärke</text>
    <path d={flaeche(0)} className="af-glocke a" />
    <path d={flaeche(diff)} className="af-glocke b" />
    <line x1={x(0)} x2={x(0)} y1={basis} y2={yTop - 8} className="af-mittel" />
    <line x1={x(diff)} x2={x(diff)} y1={basis} y2={yTop - 8} className="af-mittel" />
    <Pfeil x1={x(0)} x2={x(diff)} y={yTop - 12} />
    <text x={klemmen(x(diff / 2), pl + 90, W - pr - 90)} y={34} textAnchor="middle" className="af-text fett">{pfeilText}</text>
    <line x1={pl} x2={W - pr} y1={basis} y2={basis} className="af-achsenlinie" />
    {/* Klammer: eine Standardabweichung (das halbe Band aus Aufgabe 1) */}
    <line x1={x(0)} x2={x(-G.sd)} y1={yKlammer} y2={yKlammer} className="af-fuehrung" />
    <line x1={x(0)} x2={x(0)} y1={yKlammer - 5} y2={yKlammer + 5} className="af-fuehrung" />
    <line x1={x(-G.sd)} x2={x(-G.sd)} y1={yKlammer - 5} y2={yKlammer + 5} className="af-fuehrung" />
    <text x={klemmen(x(-G.sd), pl, W - pr - 215)} y={yKlammer + 18} className="af-text">eine Standardabweichung: 2 Punkte</text>

    <text x={pl} y={yTitel} className="af-text fett">Mittelwerte: Unterschied in Standardfehlern</text>
    <line x1={x2(0)} x2={x2(0)} y1={ySig - 4} y2={yAx} className="af-null" />
    <line x1={x2(grenze)} x2={x2(grenze)} y1={ySig - 18} y2={yRau + bh + 4} className="k7-grenze" />
    {(() => {
      const label = kurz ? 'ab hier p < 0,05' : `ab hier p < 0,05 (${de(tk, 2)} Standardfehler)`, halb = label.length * 3.4;
      return <text x={klemmen(x2(grenze), pl + halb, W - pr - halb)} y={ySig - 24} textAnchor="middle" className="af-text">{label}</text>;
    })()}
    {diff > 0 ? <rect x={x2(0)} y={ySig} width={x2(diff) - x2(0)} height={bh} className="af-signal" /> : null}
    <text x={pl} y={ySig - 6} className="af-text">{d === 0 ? 'Unterschied: 0' : `Unterschied: ${de(diff, 2)} Punkte`}</text>
    <Stapel x={x2} ziel={diff} stueck={se} bis={b} y={yRau} h={bh} />
    <text x={pl} y={yRau - 6} className="af-text">{d === 0 || t < 1 ? 'ein Standardfehler' : `Standardfehler ${de(t, 1)}-mal${kurz ? '' : ' hintereinander'}`}</text>
    <line x1={pl} x2={W - pr} y1={yAx} y2={yAx} className="af-achsenlinie" />
    {[0, 0.5, 1, 1.5, 2, 2.5, 3].map(v => <text key={v} x={x2(v)} y={yAx + 17} textAnchor="middle" className="af-text">{v === 0 ? '0' : de(v, v % 1 ? 1 : 0)}</text>)}
  </svg>;
}

function GroesseLegende() {
  const glocke = 'M1,15 C7,15 7,2 11,2 C15,2 15,15 21,15';
  return <Legende eintraege={[
    [<path d={glocke} className="af-glocke a" />, 'Befragte, Gruppe A'],
    [<path d={glocke} className="af-glocke b" />, 'Befragte, Gruppe B (gestrichelt)'],
    [<rect x={1} y={3} width={20} height={10} className="af-signal" />, 'Unterschied der Mittelwerte, ab der 0'],
    [<rect x={1} y={3} width={20} height={10} className="k7-se-stueck" />, 'ein Standardfehler, das lila Stück'],
    [<line x1={11} x2={11} y1={1} y2={15} className="k7-grenze" />, 'ab hier p < 0,05'],
  ]} />;
}

function Groesse() {
  const [stufe, setStufeRoh] = useState(0);
  const [status, setStatus] = useStatus();
  const [di, setDiRoh] = useState(START_D);
  const [ni, setNiRoh] = useState(START_N);
  const [bewegt, setBewegt] = useState<number[]>([]);
  const [besucht, setBesucht] = useState<number[]>([]);
  const [wahl, setWahl] = useState<string | null>(null);
  const [versuch, setVersuch] = useState<Record<number, string>>({});
  const [geloest, setGeloest] = useState<Record<number, string>>({});
  const [ref, W] = useBreite();
  const d = G.d[di], n = G.n[ni], se = G.se[ni], tk = G.tKrit[ni], p = G.p[di][ni];
  const diff = G.sd * d, t = diff / se;
  const fertig = (i: number) => !!status[i];
  const merke = () => setBewegt(alt => (alt.includes(stufe) ? alt : [...alt, stufe]));
  // In Teil 3 zählt die aktuelle Stellung des Reglers schon als besucht (steht er schon ganz links, reicht ein Schieben nach rechts).
  const setDi = (i: number) => { setDiRoh(i); merke(); if (stufe === GR.NUR_N) setBesucht([ni]); };
  const setNi = (j: number) => { setNiRoh(j); merke(); if (stufe === GR.NUR_N) setBesucht(alt => (alt.includes(j) ? alt : [...alt, j])); };
  const setStufe = (s: number) => { if (s === GR.NUR_N && stufe !== GR.NUR_N) setBesucht([ni]); setStufeRoh(s); };
  const vonVorn = () => { setDiRoh(START_D); setNiRoh(START_N); setBewegt([]); setBesucht([]); setWahl(null); setVersuch({}); setGeloest({}); };
  // Beim Lösen oder Zeigen wird die Lage eingefroren: Die Erklärung (aria-live, atomar) ändert sich danach nicht mehr bei jedem Reglerschritt;
  // die laufende Rechenzeile unter den Reglern hat ihre eigene aria-live-Zeile.
  const setStatusZ = (neu: Status) => {
    const l = LOESUNG_GR[stufe];
    if (neu[stufe] && !status[stufe]) {
      const [li, lj] = neu[stufe] === 'gezeigt' && l ? l : [di, ni];
      setGeloest(g => ({ ...g, [stufe]: lageText(li, lj) }));
      if (neu[stufe] === 'gezeigt' && l) {
        setVersuch(v => ({ ...v, [stufe]: `d = ${de(d, 2)} bei ${whole(n)} je Gruppe, ${pZeile(p)}` }));
        setDiRoh(l[0]); setNiRoh(l[1]);
      }
    }
    setStatus(neu);
  };
  const gezeigtText = (i: number) => `So geht es zum Beispiel: d = ${de(G.d[LOESUNG_GR[i][0]], 2)} bei ${whole(G.n[LOESUNG_GR[i][1]])} je Gruppe. Deine Lage war: ${versuch[i] ?? ''}.`;
  const lage = lageText(di, ni);
  const signifikant = <Begriff id="signifikanzniveau">signifikant</Begriff>;
  const unbewegt: Pruefung = { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst mit den Reglern unter dem Bild eine Lage ein.' };

  const stufen: Stufe[] = [
    { titel: 'Signifikant, aber vernachlässigbar',
      aufgabe: {
        auftrag: <>Zwei Gruppen, deren Befragte gleich stark streuen: Standardabweichung 2 Punkte. Der obere Regler stellt die <Begriff id="effektgroesse">Effektstärke</Begriff> d ein, der untere die Befragten je Gruppe. Stell eine Lage ein, die {signifikant} ist (p unter 0,05), deren Effektstärke aber vernachlässigbar ist (über 0, aber unter 0,2).</>,
        pruefen: () => {
          if (!bewegt.includes(GR.VERNACHL)) return unbewegt;
          if (d === 0) return { ok: false, hinweis: 'Bei d = 0 gibt es keinen Unterschied. Gesucht ist ein kleiner Unterschied, der trotzdem signifikant ist.' };
          if (d >= 0.2) return { ok: false, hinweis: `d = ${de(d, 2)} ist nicht vernachlässigbar: Vernachlässigbar heißt unter 0,2.` };
          if (p >= 0.05) return { ok: false, hinweis: `Der Unterschied ist noch nicht signifikant: p = ${de(p, 3)} liegt über 0,05.` };
          return { ok: true };
        },
        gezeigt: gezeigtText(GR.VERNACHL),
        hilfe: 'Lass d klein und schieb den anderen Regler. Schau unten: Was passiert mit dem Standardfehler, dem lila Stück, und mit der Grenze, wenn mehr Befragte dabei sind?',
      },
      satz: <>Mit sehr vielen Befragten ist der <Begriff id="standardfehler">Standardfehler</Begriff>, das lila Stück, winzig. Dann reicht schon ein vernachlässigbarer Unterschied über die Grenze.</>,
      zahlen: `Gelöst mit: ${geloest[GR.VERNACHL] ?? lage}`,
      bild: 'oben zwei breite Glockenkurven für die Befragten beider Gruppen mit einem Pfeil für den Unterschied und einer Klammer von einer Standardabweichung; unten den Unterschied als orangen Balken, die Standardfehler als lila Stücke hintereinander gelegt und eine gestrichelte Grenze, ab der p unter 0,05 liegt. Die Zahlen stehen unter den Reglern.' },
    { titel: 'Groß, aber nicht signifikant',
      aufgabe: {
        auftrag: <>Stell jetzt das Gegenteil ein: eine große Effektstärke (d mindestens 0,8), die nicht {signifikant} ist (p mindestens 0,05).</>,
        pruefen: () => {
          if (!bewegt.includes(GR.GROSS)) return unbewegt;
          if (d < 0.8) return { ok: false, hinweis: `d = ${de(d, 2)} ist noch nicht groß: Groß heißt ab 0,8.` };
          if (p < 0.05) return { ok: false, hinweis: `Der Unterschied ist signifikant: ${pZeile(p)} liegt unter 0,05.` };
          return { ok: true };
        },
        gezeigt: gezeigtText(GR.GROSS),
        hilfe: 'Ein großer Pfeil reicht nur dann nicht über die Grenze, wenn der Standardfehler, das lila Stück, sehr breit ist. Wann ist er breit?',
      },
      satz: 'Mit wenigen Befragten ist der Standardfehler, das lila Stück, so breit, dass auch ein großer Unterschied nicht über die Grenze reicht.',
      zahlen: `Gelöst mit: ${geloest[GR.GROSS] ?? lage} Nicht signifikant heißt hier „nicht entschieden“, nicht „kein Unterschied“.`,
      bild: 'wie eben: oben die Befragten mit Pfeil, unten Unterschied, Standardfehler (lila Stücke) und die Grenze für p unter 0,05.' },
    { titel: 'Nur die Befragten',
      aufgabe: {
        auftrag: 'Lass die Effektstärke jetzt stehen (über 0) und schieb nur die Befragten einmal ganz nach links und ganz nach rechts. Was passiert oben mit d, was unten mit t? Wähl unter den Reglern.',
        pruefen: () => {
          if (d === 0) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst eine Effektstärke über 0 ein. Bei d = 0 gibt es keinen Unterschied.' };
          if (!besucht.includes(0) || !besucht.includes(G.n.length - 1)) return { ok: false, unvollstaendig: true, hinweis: `Schieb die Befragten einmal ganz nach links (${whole(G.n[0])} je Gruppe) und ganz nach rechts (${whole(G.n[G.n.length - 1])}), ohne d zu ändern.` };
          if (wahl === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl unter den Reglern eine Antwort.' };
          if (wahl === 'beide') return { ok: false, hinweis: 'Schau noch einmal auf die Zahl d unter dem oberen Regler, während du schiebst.' };
          if (wahl === 'd') return { ok: false, hinweis: 'Schau noch einmal auf den Standardfehler, das lila Stück, und auf t, während du schiebst.' };
          return { ok: true };
        },
        hilfe: 'Achte oben auf die breiten Kurven und den Pfeil, unten auf die Breite eines Standardfehlers.',
        gezeigt: 'Richtig ist: d bleibt gleich, und t wird größer. Deine Wahl bleibt unter den Reglern stehen.',
      },
      satz: <>Die Effektstärke misst den Unterschied an der Streuung der Personen, t am Standardfehler. Mehr Befragte machen nur den Standardfehler kleiner.</>,
      zahlen: <>Darum wird mit genug Befragten fast jeder Unterschied signifikant, aber nicht größer. In deiner Ausgabe misst <Begriff id="hedges-g">Hedges&apos; g</Begriff> wie d, mit einer kleinen Korrektur für kleine Gruppen. Beurteil in den nächsten Schritten p und g getrennt.</>,
      bild: 'wie eben; der Regler für die Effektstärke bleibt stehen, der für die Befragten wird ganz nach links und rechts geschoben.' },
  ];

  const stand = JSON.stringify([stufe, di, ni, bewegt, besucht, wahl]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatusZ} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      <GroesseBild W={Math.min(W, 680)} d={d} se={se} tk={tk} />
    </div>
    <GroesseLegende />
    <Regler label="Effektstärke d: Unterschied in Standardabweichungen" anzahl={G.d.length} index={di} setIndex={setDi}
      anzeige={i => de(G.d[i], 2)} wertText={i => `d ${de(G.d[i], 2)}, ${de(G.sd * G.d[i], 2)} Punkte`} />
    <Regler label="Befragte je Gruppe" anzahl={G.n.length} index={ni} setIndex={setNi}
      anzeige={j => whole(G.n[j])} wertText={j => `${whole(G.n[j])} Befragte je Gruppe`} />
    {stufe === GR.NUR_N ? <fieldset className="af-wahl" disabled={fertig(GR.NUR_N)}>
      <legend>Mit mehr Befragten …</legend>
      {[['beide', 'werden d und t größer'], ['t', 'bleibt d gleich, und t wird größer'], ['d', 'wird d größer, und t bleibt gleich']].map(([k, text]) =>
        <label key={k}><input type="radio" name="k7-groesse-wahl" value={k} checked={wahl === k} onChange={() => setWahl(k)} />{text}</label>)}
    </fieldset> : null}
    <p className="af-zahlen af-rechnung" aria-live="polite">{lage}</p>
    <p className="af-hilfe-zeile"><Begriff id="faustregel-cohen">Faustregel nach Cohen</Begriff> für d: unter 0,2 vernachlässigbar, ab 0,2 klein, ab 0,5 mittel, ab 0,8 groß. Ein Beispiel, keine echten Befragten.</p>
    <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>{`Effektstärke d = ${de(d, 2)} (Unterschied ${de(diff, 2)} Punkte, Standardabweichung 2): Standardfehler, t und p je Gruppengröße`}</caption>
        <thead><tr><th scope="col">Befragte je Gruppe</th><th scope="col">Standardfehler</th><th scope="col">t</th><th scope="col">p</th></tr></thead>
        <tbody>{G.n.map((nn, j) => <tr key={nn}><td>{whole(nn)}</td><td>{de(G.se[j], 3)}</td><td>{de(diff / G.se[j], 2)}</td><td>{pText(G.p[di][j])}</td></tr>)}</tbody>
      </table>
    </details>
  </Stufen>;
}

/* =====================================================================================================================
   Übung 3 (a4), Schritt 2: Zwischen gegen innerhalb
   ===================================================================================================================== */

const labRow = (s: number, a: number) => F_LAB.find(r => r.s === s && r.a === a)!;
const zahl = (v: number) => v.toLocaleString('de-DE', { maximumFractionDigits: 2 });
const SPREAD_TEXT = ['klein', 'mittel (doppelt so breit)', 'groß (viermal so breit)'];
const FT = { NICHT_SIG: 0, DOPPELT: 1, GROESSTES: 2 };
/** Lage zu Beginn von Teil 2: Streuung klein, Abstand 1 (F = 12). Gesucht: Streuung mittel, Abstand 2. */
const REF = { si: 0, ai: F_LAB_DISTANCES.indexOf(1) };
const REF_ROW = labRow(F_LAB_SPREADS[REF.si].s, F_LAB_DISTANCES[REF.ai]);
const GRUPPEN = ['a', 'b', 'c'];
/** „Zeig es mir“ stellt eine passende Lage ein (Index Streuung, Index Abstand); die eigene Lage steht dann im Text. */
const LOESUNG_F: Record<number, [number, number]> = { [FT.NICHT_SIG]: [1, F_LAB_DISTANCES.indexOf(1)], [FT.DOPPELT]: [1, F_LAB_DISTANCES.indexOf(2)], [FT.GROESSTES]: [0, F_LAB_DISTANCES.indexOf(2)] };

/**
 * Drei Gruppen mit je sechs Befragten (Punkte), Band = Mittelwert ± Standardabweichung in der Gruppe, roter Strich = Gruppenmittel,
 * gestrichelt das Gesamtmittel, Pfeile vom Gesamtmittel zu den Gruppenmitteln (zwischen). Darunter, wenn `verhaeltnis`:
 * die Streuung zwischen (je Freiheitsgrad) als Balken und die Streuung innerhalb (je Freiheitsgrad) so oft hintereinander, bis sie ihn erreicht: F.
 */
function FBild({ W, s, a, verhaeltnis }: { W: number; s: number; a: number; verhaeltnis: boolean }) {
  if (W < 120) return null;
  const kurz = W < 440, pl = kurz ? 30 : 76, pr = 16, inner = W - pl - pr;
  const x = (v: number) => pl + (v + 1) / 12 * inner;
  const rowH = 54, top = 8, r = klemmen(inner / 60, 4.5, 7);
  const mittel = [F_LAB_GRAND - a, F_LAB_GRAND, F_LAB_GRAND + a];
  const sdIn = s * Math.sqrt(2); // Standardabweichung in jeder Gruppe (n − 1): Abweichungen −2, −1, 0, 0, 1, 2 mal s
  const basis = top + 3 * rowH + 4;
  const row = labRow(s, a);
  const yV = basis + 42, bh = 14, yZw = yV + 28, yIn = yZw + bh + 24, yAx = yIn + bh + 12;
  const H = verhaeltnis ? yAx + 24 : basis + 24;
  const vb = 25, x2 = (v: number) => pl + v / vb * inner;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <line x1={x(F_LAB_GRAND)} x2={x(F_LAB_GRAND)} y1={top - 4} y2={basis} className="k7-gesamtmittel" />
    {mittel.map((m, g) => {
      const y0 = top + g * rowH, yc = y0 + rowH - 12, belegt: Record<string, number> = {};
      return <g key={g}>
        <text x={pl - 8} y={yc + 4} textAnchor="end" className="af-text fett">{kurz ? 'ABC'[g] : `Gruppe ${'ABC'[g]}`}</text>
        <rect x={x(m - sdIn)} width={x(m + sdIn) - x(m - sdIn)} y={y0 + 14} height={rowH - 16} className={`af-band ${GRUPPEN[g]} k7-band`} />
        {F_LAB_OFFSETS.map((o, i) => {
          const v = m + o * s, key = v.toFixed(3), lvl = belegt[key] ?? 0;
          belegt[key] = lvl + 1;
          return <circle key={i} cx={x(v)} cy={yc - lvl * (2 * r + 2)} r={r} className={`af-punkt ${GRUPPEN[g]} af-erscheint`} />;
        })}
        <line x1={x(m)} x2={x(m)} y1={y0 + 12} y2={yc + r + 4} className="af-mittel" />
        <Pfeil x1={x(F_LAB_GRAND)} x2={x(m)} y={y0 + 8} klasse="k7-zwischen" spitze="k7-zwischen-spitze" beide={false} />
      </g>;
    })}
    <line x1={pl} x2={W - pr} y1={basis} y2={basis} className="af-achsenlinie" />
    {Array.from({ length: 13 }, (_, i) => i - 1).filter(v => !kurz || v % 2 === 1).map(v => <text key={v} x={x(v)} y={basis + 16} textAnchor="middle" className="af-text">{de(v, 0)}</text>)}
    {verhaeltnis ? <g>
      <text x={pl} y={yV} className="af-text fett">{kurz ? 'F = zwischen ÷ innerhalb' : 'F: Streuung zwischen gegen Streuung innerhalb (je Freiheitsgrad)'}</text>
      {row.msBetween > 0 ? <rect x={x2(0)} y={yZw} width={x2(row.msBetween) - x2(0)} height={bh} className="af-signal af-erscheint" /> : null}
      <text x={pl} y={yZw - 6} className="af-text">{`zwischen den Gruppen: ${zahl(row.msBetween)}`}</text>
      <Stapel x={x2} ziel={row.msBetween} stueck={row.msWithin} bis={vb} y={yIn} h={bh} klasse="af-rauschen" />
      <text x={pl} y={yIn - 6} className="af-text">{row.F >= 1
        ? (kurz ? `innerhalb ${de(row.F, row.F % 1 ? 2 : 0)}-mal: F = ${de(row.F, 2)}` : `innerhalb (${zahl(row.msWithin)}) ${de(row.F, row.F % 1 ? 2 : 0)}-mal hintereinander: F = ${de(row.F, 2)}`)
        : (kurz ? `innerhalb ist größer: F = ${de(row.F, 2)}` : `innerhalb (${zahl(row.msWithin)}) ist größer als zwischen: F = ${de(row.F, 2)}`)}</text>
      <line x1={x2(0)} x2={x2(0)} y1={yZw - 4} y2={yAx} className="af-null" />
      <line x1={pl} x2={W - pr} y1={yAx} y2={yAx} className="af-achsenlinie" />
      {[0, 5, 10, 15, 20, 25].map(v => <text key={v} x={x2(v)} y={yAx + 17} textAnchor="middle" className="af-text">{String(v)}</text>)}
    </g> : null}
  </svg>;
}

function FLegende({ verhaeltnis }: { verhaeltnis: boolean }) {
  return <Legende eintraege={[
    [<><circle cx={6} cy={8} r={5} className="af-punkt a" /><circle cx={16} cy={8} r={5} className="af-punkt c" /></>, 'eine befragte Person'],
    [<line x1={11} x2={11} y1={1} y2={15} className="af-mittel" />, 'Mittelwert der Gruppe'],
    [<rect x={1} y={2} width={20} height={12} className="af-band a" />, 'Mittelwert ± eine Standardabweichung: Streuung innerhalb'],
    [<line x1={11} x2={11} y1={1} y2={15} className="k7-gesamtmittel" />, 'Mittelwert aller (5)'],
    [<><line x1={2} x2={16} y1={8} y2={8} className="k7-zwischen" /><polygon points="21,8 14,3.5 14,12.5" className="k7-zwischen-spitze" /></>, 'Abstand zum Mittelwert aller: Streuung zwischen'],
    verhaeltnis && [<rect x={1} y={3} width={20} height={10} className="af-signal" />, 'Streuung zwischen (je Freiheitsgrad)'],
    verhaeltnis && [<rect x={1} y={3} width={20} height={10} className="af-rauschen" />, 'Streuung innerhalb (je Freiheitsgrad)'],
  ]} />;
}

function Zwischen() {
  const [stufe, setStufeRoh] = useState(0);
  const [status, setStatus] = useStatus();
  const [si, setSiRoh] = useState(REF.si);
  const [ai, setAiRoh] = useState(REF.ai);
  const [bewegt, setBewegt] = useState<number[]>([]);
  const [wahl, setWahl] = useState<string | null>(null);
  const [versuch, setVersuch] = useState<Record<number, string>>({});
  const [ref, W] = useBreite();
  const etaFrei = useAufdecken(QUESTIONS.a4.filter(q => q.id === 'a4c'));
  const s = F_LAB_SPREADS[si].s, a = F_LAB_DISTANCES[ai], row = labRow(s, a);
  const fertig = (i: number) => !!status[i];
  const merke = () => setBewegt(alt => (alt.includes(stufe) ? alt : [...alt, stufe]));
  const setSi = (i: number) => { setSiRoh(i); merke(); };
  const setAi = (i: number) => { setAiRoh(i); merke(); };
  // Teil 2 beginnt mit einer festen Lage (Streuung klein, Abstand 1), solange er nicht gelöst ist.
  const setStufe = (n: number) => { if (n === FT.DOPPELT && stufe !== FT.DOPPELT && !status[FT.DOPPELT]) { setSiRoh(REF.si); setAiRoh(REF.ai); } setStufeRoh(n); };
  const vonVorn = () => { setSiRoh(REF.si); setAiRoh(REF.ai); setBewegt([]); setWahl(null); setVersuch({}); };
  const setStatusZ = (neu: Status) => {
    const l = LOESUNG_F[stufe];
    if (l && neu[stufe] === 'gezeigt' && status[stufe] !== 'gezeigt') {
      setVersuch(v => ({ ...v, [stufe]: `Abstand ${zahl(a)}, Streuung ${F_LAB_SPREADS[si].label}, F = ${de(row.F, 2)}` }));
      setSiRoh(l[0]); setAiRoh(l[1]);
    }
    setStatus(neu);
  };
  const gezeigtText = (i: number) => `So geht es zum Beispiel: Abstand ${zahl(F_LAB_DISTANCES[LOESUNG_F[i][1]])}, Streuung ${F_LAB_SPREADS[LOESUNG_F[i][0]].label}. Deine Lage war: ${versuch[i] ?? ''}.`;
  const verdeckt = stufe === FT.DOPPELT && !fertig(FT.DOPPELT);
  const eta = <Begriff id="eta-quadrat">η²</Begriff>;
  const zeileF = `Streuung zwischen (je Freiheitsgrad) ${zahl(row.msBetween)} ÷ Streuung innerhalb (je Freiheitsgrad) ${zahl(row.msWithin)} = F ${de(row.F, 2)}, ${pZeile(row.p)}${etaFrei ? `, η² ${de(row.eta2, 2)}` : ''}.`;
  const anova = <Begriff id="anova">ANOVA</Begriff>;

  const stufen: Stufe[] = [
    { titel: 'Verschieden, aber nicht signifikant',
      aufgabe: {
        auftrag: <>Drei Gruppen mit je sechs Befragten. Die {anova} fragt wie der t-Test, ob die Gruppen weiter auseinanderliegen, als der Zufall bei dieser <Begriff id="streuung">Streuung</Begriff> in den Gruppen erwarten lässt. Stell eine Lage ein, in der die Gruppen verschieden liegen, F aber nicht signifikant ist (p mindestens 0,05).</>,
        pruefen: () => {
          if (!bewegt.includes(FT.NICHT_SIG)) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst unter dem Bild Abstand und Streuung ein.' };
          if (a === 0) return { ok: false, hinweis: 'Bei Abstand 0 liegen alle Gruppen gleich. Gesucht sind Gruppen, die verschieden liegen.' };
          if (row.p < 0.05) return { ok: false, hinweis: `F ist noch signifikant: ${pZeile(row.p)} liegt unter 0,05.` };
          return { ok: true };
        },
        gezeigt: gezeigtText(FT.NICHT_SIG),
        hilfe: 'Wie t ist F ein Verhältnis: oben der Abstand zwischen den Gruppen, unten die Streuung in ihnen. Was muss oben oder unten passieren, damit F kleiner wird?',
      },
      satz: 'Die Gruppen liegen verschieden, doch die Streuung in ihnen überdeckt den Abstand. F ist klein, der Unterschied nicht signifikant.',
      zahlen: `Deine Lage: Abstand ${zahl(a)}, Streuung ${F_LAB_SPREADS[si].label}. ${zeileF} Nicht signifikant heißt auch hier „nicht entschieden“.`,
      bild: 'drei Reihen mit je sechs Punkten, je Gruppe ein Band von einer Standardabweichung und ein roter Strich beim Mittelwert, gestrichelt der Mittelwert aller, Pfeile vom Mittelwert aller zu den Gruppenmittelwerten. Darunter die Streuung zwischen als Balken und die Streuung innerhalb so oft hintereinander, bis sie ihn erreicht: F.' },
    { titel: 'Doppelte Streuung',
      aufgabe: {
        auftrag: `Neue Lage: Streuung klein, Abstand ${zahl(F_LAB_DISTANCES[REF.ai])}, F = ${de(REF_ROW.F, 0)}. Verdopple die Streuung auf mittel. Welcher Abstand ergibt dann wieder F = ${de(REF_ROW.F, 0)}? Stell ihn ein. F siehst du erst nach dem Prüfen.`,
        pruefen: () => {
          if (si !== REF.si + 1) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst die Streuung auf mittel, das Doppelte von klein.' };
          if (row.F === REF_ROW.F) return { ok: true };
          return { ok: false, hinweis: `Mit Abstand ${zahl(a)} wäre F ${row.F < REF_ROW.F ? 'kleiner' : 'größer'} als ${de(REF_ROW.F, 0)}.` };
        },
        gezeigt: gezeigtText(FT.DOPPELT),
        hilfe: 'F vergleicht den Abstand zwischen den Gruppen mit der Streuung in ihnen. Die Streuung ist jetzt doppelt so breit. Wie muss sich der Abstand ändern, damit das Verhältnis gleich bleibt?',
      },
      satz: 'Doppelter Abstand und doppelte Streuung ergeben dasselbe F. Es zählt das Verhältnis, nicht der Abstand allein.',
      zahlen: `Vorher: ${zahl(REF_ROW.msBetween)} ÷ ${zahl(REF_ROW.msWithin)} = ${de(REF_ROW.F, 0)}. Jetzt: ${zeileF}`,
      bild: 'drei Reihen mit je sechs Punkten wie eben. Das Verhältnis und F erscheinen erst nach dem Prüfen.' },
    { titel: 'Wann wird F groß?',
      aufgabe: {
        auftrag: 'Stell die Lage mit dem größten F ein. Wähl dann unter den Schaltern: F wird groß, wenn …',
        pruefen: () => {
          // Die Lage ist Vorbereitung für die Auswahl; die Rückmeldung nennt die Richtung und zählt nicht als Fehlversuch.
          if (a < 2) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst die Lage mit dem größten F ein: Der Abstand geht noch weiter.' };
          if (s > 0.5) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst die Lage mit dem größten F ein: Die Streuung geht noch kleiner.' };
          if (wahl === null) return { ok: false, unvollstaendig: true, hinweis: 'Die Lage stimmt. Wähl jetzt unter den Schaltern eine Antwort.' };
          if (wahl === 'abstand') return { ok: false, hinweis: 'Denk an Teil 2: Dort war der Abstand doppelt so groß, und F blieb gleich.' };
          if (wahl === 'streuung') return { ok: false, hinweis: 'Stell die Streuung größer und sieh, was mit F passiert.' };
          return { ok: true };
        },
        gezeigt: <>{gezeigtText(FT.GROESSTES)} F wird groß, wenn die Mittelwerte weit auseinanderliegen im Vergleich zur Streuung in den Gruppen (bei gleich vielen Befragten).</>,
        hilfe: 'Sieh dir F bei allen Abständen mit kleiner Streuung an, dann bei großer Streuung. Was haben die Lagen mit großem F gemeinsam?',
      },
      satz: <>F teilt die Streuung zwischen den Gruppen durch die Streuung innerhalb, ein Verhältnis wie t. Bei zwei Gruppen ist F genau das Quadrat von t aus der Zeile „Equal variances assumed“.</>,
      zahlen: <>{`Hier: ${zahl(row.msBetween)} ÷ ${zahl(row.msWithin)} = F ${de(row.F, 0)}, ${pZeile(row.p)}. Die Streuung zwischen wächst mit den Befragten je Gruppe (hier fest sechs). Darum wird F wie t mit mehr Befragten größer. `}{etaFrei
        ? <>{eta} misst dagegen die Größe als Anteil und wächst nicht mit den Befragten: Hier liegen {de(row.eta2 * 100, 0)} % der gesamten Streuung zwischen den Gruppen.</>
        : <>Was {eta} dazu sagt, zeigt dieses Bild, sobald in Schritt 5 die Frage nach η² richtig ist.</>}</>,
      bild: 'drei Reihen mit je sechs Punkten, darunter das Verhältnis aus Streuung zwischen und innerhalb; nach dem Prüfen mit der Lage, in der F am größten ist.' },
  ];

  const stand = JSON.stringify([stufe, si, ai, bewegt, wahl]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatusZ} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild" ref={ref}>
      <FBild W={Math.min(W, 680)} s={s} a={a} verhaeltnis={!verdeckt} />
    </div>
    <FLegende verhaeltnis={!verdeckt} />
    <div className="k7-schalter">
      <fieldset className="af-wahl" disabled={fertig(stufe)}>
        <legend>Abstand der Gruppen</legend>
        {F_LAB_DISTANCES.map((v, i) => <label key={v}><input type="radio" name="k7-f-abstand" checked={ai === i} onChange={() => setAi(i)} />{zahl(v)}</label>)}
      </fieldset>
      <fieldset className="af-wahl" disabled={fertig(stufe)}>
        <legend>Streuung in den Gruppen</legend>
        {F_LAB_SPREADS.map((v, i) => <label key={v.s}><input type="radio" name="k7-f-streuung" checked={si === i} onChange={() => setSi(i)} />{SPREAD_TEXT[i]}</label>)}
      </fieldset>
    </div>
    {stufe === FT.GROESSTES ? <fieldset className="af-wahl k7-lang" disabled={fertig(FT.GROESSTES)}>
      <legend>F wird groß, wenn …</legend>
      {[['streuung', 'die Befragten in den Gruppen stark streuen'], ['verhaeltnis', 'die Mittelwerte weit auseinanderliegen im Vergleich zur Streuung in den Gruppen (bei gleich vielen Befragten)'], ['abstand', 'die Mittelwerte weit auseinanderliegen, egal wie stark die Gruppen streuen']].map(([k, text]) =>
        <label key={k}><input type="radio" name="k7-f-wahl" value={k} checked={wahl === k} onChange={() => setWahl(k)} />{text}</label>)}
    </fieldset> : null}
    {verdeckt
      ? <p className="af-zahlen">{`Vorher: Streuung klein, Abstand ${zahl(F_LAB_DISTANCES[REF.ai])}, F = ${de(REF_ROW.F, 0)}. Jetzt: Streuung ${F_LAB_SPREADS[si].label}, Abstand ${zahl(a)}; F zeigt das Bild nach dem Prüfen.`}</p>
      : <p className="af-zahlen af-rechnung" aria-live="polite">{zeileF}</p>}
    <p className="af-hilfe-zeile">Ein Beispiel, keine echten Befragten. Die Punkte liegen in jeder Gruppe gleich verteilt; der Schalter „Streuung“ zieht sie auseinander.</p>
    {fertig(FT.DOPPELT) ? <details className="af-werte">
      <summary>Werte als Tabelle</summary>
      <table className="daten">
        <caption>Alle Lagen: F = Streuung zwischen ÷ Streuung innerhalb (je Freiheitsgrad; 2 und 15 Freiheitsgrade)</caption>
        <thead><tr><th scope="col">Streuung</th><th scope="col">Abstand</th><th scope="col">zwischen</th><th scope="col">innerhalb</th><th scope="col">F</th><th scope="col">p</th>{etaFrei ? <th scope="col">η²</th> : null}</tr></thead>
        <tbody>{F_LAB_SPREADS.flatMap(sp => F_LAB_DISTANCES.map(dd => labRow(sp.s, dd))).map(r => <tr key={`${r.s}|${r.a}`}>
          <td>{F_LAB_SPREADS.find(sp => sp.s === r.s)!.label}</td><td>{zahl(r.a)}</td><td>{zahl(r.msBetween)}</td><td>{zahl(r.msWithin)}</td><td>{de(r.F, 2)}</td><td>{pText(r.p)}</td>{etaFrei ? <td>{de(r.eta2, 2)}</td> : null}
        </tr>)}</tbody>
      </table>
    </details> : null}
  </Stufen>;
}

/* =====================================================================================================================
   Übung 1 (Schritt a2-b): Bericht bauen
   ===================================================================================================================== */

const B = ANFASSEN_BERICHT;
const TITEL = ['Der Unterschied', 'Der Test', 'Die Größe'];
const ERKLAERUNG = [
  'Der Unterschied steht in Punkten der Skala, dazu das Konfidenzintervall: wo er in der Grundgesamtheit plausibel liegt.',
  'Der Test sagt, ob der Unterschied über den Zufall hinausgeht. Warum es ihn gibt, sagt er nicht.',
  'Die Größe sagt Hedges\' g, nicht p. Signifikant und klein passt zusammen: Bei gut 3.500 Befragten ist der Standardfehler schmal.',
];
const textVon = (k: number, id: string | null) => B.luecken[k].optionen.find(o => o.id === id)?.text;
const richtigText = (k: number) => textVon(k, B.luecken[k].richtig)!;

function Bericht() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [wahl, setWahl] = useState<(string | null)[]>(B.luecken.map(() => null));
  const frei = useAufdecken(QUESTIONS.a2);
  const fertig = (i: number) => !!status[i];
  const setze = (k: number, id: string) => setWahl(alt => alt.map((w, i) => (i === k ? id : w)));
  const vonVorn = () => setWahl(B.luecken.map(() => null));

  const stufen: Stufe[] = B.luecken.map((l, k) => ({
    titel: TITEL[k],
    aufgabe: {
      auftrag: `Welcher Baustein passt in Lücke ${k + 1}, ${l.thema}? Wähl ihn unter dem Satz und prüf ihn.`,
      pruefen: (): Pruefung => {
        const w = wahl[k];
        if (w === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst einen Baustein.' };
        if (w === l.richtig) return { ok: true };
        return { ok: false, hinweis: l.optionen.find(o => o.id === w)?.warum };
      },
      hilfe: <>{l.tipp} Mehr in Verstehen: {l.karten.map(([id, t], i) => <span key={id}>{i ? ' und ' : ''}<a href={`#${id}`}>{t}</a></span>)}.</>,
    },
    satz: ERKLAERUNG[k],
    zahlen: k === B.luecken.length - 1 ? <>Zum Vergleich die Musterformulierung: {A2_MODEL}</> : undefined,
    bild: k === 0 ? 'Über den Bausteinen steht der Bericht-Satz mit drei Lücken; geprüfte Lücken sind gefüllt, die aktuelle ist markiert.' : '',
  }));

  const luecke = (k: number) => {
    const l = B.luecken[k];
    // Das Satzzeichen steht in der Lücke, damit das Polster der Lücke nicht wie ein Leerzeichen davor wirkt.
    const zeichen = B.satzzeichen[k];
    if (fertig(k)) return <span className="k7-luecke fertig">{richtigText(k)}{zeichen}</span>;
    if (k === stufe) return <span className="k7-luecke jetzt">{textVon(k, wahl[k]) ?? `Lücke ${k + 1}: ${l.thema}`}{zeichen}</span>;
    return <span className="k7-luecke leer">{`Lücke ${k + 1}: ${l.thema}`}{zeichen}</span>;
  };
  const gesperrt = frei ? undefined
    : <p className="af-gesperrt">Die Bausteine enthalten die Antworten auf die Fragen von Aufgabe 2. Der Baukasten öffnet sich, sobald dort in <a href="#a2-3">Schritt 4</a> alle Fragen richtig sind.</p>;
  const l = B.luecken[stufe];
  const stand = JSON.stringify([stufe, wahl]);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} gesperrt={gesperrt} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    {gesperrt ? null : <>
      <blockquote className="k7-bericht">
        {B.anfang.map((vor, k) => <span key={k}>{vor ? `${vor} ` : ''}{luecke(k)} </span>)}{B.ende}
      </blockquote>
      <fieldset className="af-wahl k7-lang" disabled={fertig(stufe)}>
        <legend>{`Bausteine für Lücke ${stufe + 1}`}</legend>
        {l.optionen.map(o => <label key={`${stufe}-${o.id}`} className={fertig(stufe) && o.id === l.richtig ? 'k7-passt' : undefined}>
          <input type="radio" name={`k7-bericht-${stufe}`} value={o.id} checked={wahl[stufe] === o.id} onChange={() => setze(stufe, o.id)} />
          {o.text}{fertig(stufe) && o.id === l.richtig ? ' ✓' : ''}
        </label>)}
      </fieldset>
    </>}
  </Stufen>;
}

export const BAUSTEINE_WEITER = {
  AnfassenBericht: () => <Bericht />,
  AnfassenGroesse: () => <Groesse />,
  AnfassenF: () => <Zwischen />,
};
