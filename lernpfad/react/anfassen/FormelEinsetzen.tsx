// Formel zum Einsetzen (29.11.2026, zuerst in Kapitel 6, Aufgabe 2, Teil 6 und 7): Die Formel steht groß da, jeder Platz hat seine
// Farbe und seinen Namen, und die Studierenden füllen sie selbst aus einer Tabelle oder aus Zahlen darunter. Prüfen, Tipp und
// „Zeig es mir“ kommen aus dem Gerüst `Stufen`: `formel.pruefen()` ist die `pruefen`-Funktion der Aufgabe.
// Bedienung: Platz antippen, dann Zahl; ohne gewählten Platz kommt die Zahl in den nächsten freien. Plätze und Quellen sind native
// Knöpfe mit sprechendem Namen („Platz Chi-Quadrat: leer“, „West, alle: 80“); was eingesetzt wurde, sagt eine Live-Region an.
import { useState, type ReactNode } from 'react';
import type { Pruefung } from './Stufen';
import {
  anzahlIn, aufzaehlen, falschePlaetze, fehlendePlaetze, naechsterFreier, plaetzeIn,
  type FormelFarbe, type FormelPlatz, type FormelTeil, type FormelWerte,
} from './formel';

export type FormelZustand = {
  plaetze: Record<string, FormelPlatz>;
  teile: FormelTeil[];
  reihenfolge: string[];
  werte: FormelWerte;
  aktiv: string | null;
  /** Nach dem letzten Prüfen falsche Plätze (rot markiert, bis sich etwas ändert). */
  falsch: string[];
  /** Falsche Plätze beim letzten Prüfen (bleiben für den Tipp stehen, auch wenn schon geändert wurde). */
  zuletztFalsch: string[];
  ansage: { text: string; nr: number };
  waehle: (platz: string) => void;
  setze: (wert: number, text: string) => void;
  leeren: () => void;
  /** „Von vorn“: alles leer, keine Ansage. */
  zuruecksetzen: () => void;
  /** Für `aufgabe.pruefen` im Gerüst: fehlende Plätze sind „unvollständig“, falsche werden markiert. */
  pruefen: () => Pruefung;
  /** Kurzfassung der Eingaben für `stand` an `Stufen` (ohne die Markierung, sonst verschwände die Rückmeldung sofort). */
  stand: string;
};

/**
 * Zustand einer Formel: eingesetzte Werte, gewählter Platz, Markierung und Ansage. Das Kapitel hält ihn (wie `useStatus`),
 * zeichnet `FormelEinsetzen` und die Quellen (`FormelQuelle`, `FormelQuellen`) und gibt `pruefen` und `stand` an `Stufen`.
 */
export function useFormel(plaetze: Record<string, FormelPlatz>, teile: FormelTeil[]): FormelZustand {
  const reihenfolge = plaetzeIn(teile);
  const [werte, setWerte] = useState<FormelWerte>({});
  const [aktiv, setAktiv] = useState<string | null>(null);
  const [falsch, setFalsch] = useState<string[]>([]);
  const [zuletztFalsch, setZuletztFalsch] = useState<string[]>([]);
  const [ansage, setAnsage] = useState({ text: '', nr: 0 });
  const sag = (text: string) => setAnsage(a => ({ text, nr: a.nr + 1 }));
  return {
    plaetze, teile, reihenfolge, werte, aktiv, falsch, zuletztFalsch, ansage,
    waehle: p => { setAktiv(p); setFalsch([]); sag(`Wähl jetzt die Zahl für ${plaetze[p].name}.`); },
    setze: (wert, text) => {
      const ziel = aktiv ?? naechsterFreier(reihenfolge, werte);
      if (!ziel) { sag('Alle Plätze sind voll. Tipp einen Platz an, um ihn zu ändern, oder prüf.'); return; }
      const neu = { ...werte, [ziel]: { wert, text } };
      const weiter = naechsterFreier(reihenfolge, neu, ziel);
      setWerte(neu); setAktiv(weiter); setFalsch([]);
      sag(`${plaetze[ziel].name}: ${text} eingesetzt.${weiter ? ` Weiter mit ${plaetze[weiter].name}.` : ' Alle Plätze voll: Prüf deine Formel.'}`);
    },
    leeren: () => { setWerte({}); setAktiv(null); setFalsch([]); sag('Die Formel ist leer.'); },
    zuruecksetzen: () => { setWerte({}); setAktiv(null); setFalsch([]); setZuletztFalsch([]); setAnsage(a => ({ text: '', nr: a.nr + 1 })); },
    pruefen: () => {
      const leer = fehlendePlaetze(reihenfolge, werte);
      if (leer.length) return { ok: false, unvollstaendig: true, hinweis: `Füll zuerst alle Plätze. Es fehlt noch: ${aufzaehlen(leer.map(n => plaetze[n].name))}.` };
      const f = falschePlaetze(reihenfolge, plaetze, werte);
      setFalsch(f); setZuletztFalsch(f); setAktiv(null);
      if (!f.length) return { ok: true };
      const namen = aufzaehlen(f.map(n => plaetze[n].name));
      return { ok: false, hinweis: f.length === 1 ? `Der Platz ${namen} stimmt noch nicht; er ist markiert.` : `Die Plätze ${namen} stimmen noch nicht; sie sind markiert.` };
    },
    stand: JSON.stringify(werte),
  };
}

const FARBE: Record<FormelFarbe, string> = { lila: 'af-f-lila', blau: 'af-f-blau', gelb: 'af-f-gelb', gruen: 'af-f-gruen' };
const RECHENZEICHEN = new Set(['×', '−', '+', '÷', '·', '=']);

/**
 * Die Formel auf einer Karte: links der Name des Ergebnisses (`links`, etwa „V“), dann die Teile mit den Plätzen als Knöpfe,
 * darunter die Textfassung („In Worten: …“), die Bedeutung jedes Platzes, die Ansage und „Formel leeren“.
 * @param fertig   gelöst oder gezeigt: Plätze bleiben lesbar, lassen sich aber nicht mehr ändern; „Formel leeren“ verschwindet
 * @param gezeigt  nach „Zeig es mir“: Die Plätze zeigen die richtigen Werte, darunter steht der eigene Versuch
 * @param worte    Textfassung der Formel ohne „In Worten:“ (wird ergänzt)
 */
export function FormelEinsetzen({ formel, links, worte, fertig = false, gezeigt = false, bedeutungen = true }: {
  formel: FormelZustand; links: string; worte: string; fertig?: boolean; gezeigt?: boolean; bedeutungen?: boolean;
}) {
  const { plaetze, teile, werte, aktiv, falsch, reihenfolge } = formel;
  const zeigeWert = (n: string) => (gezeigt ? plaetze[n].text : werte[n]?.text);
  const platz = (n: string, k: number) => {
    const p = plaetze[n], w = zeigeWert(n), an = n === aktiv && !fertig, rot = falsch.includes(n) && !fertig;
    const zeichen = p.zeichen ?? p.name, doppelt = anzahlIn(teile, n) > 1;
    return <button key={k} type="button" className={`af-f-platz ${FARBE[p.farbe]}${w ? ' voll' : ''}${an ? ' aktiv' : ''}${rot ? ' falsch' : ''}`}
      aria-disabled={fertig ? true : undefined} onClick={() => { if (!fertig) formel.waehle(n); }}>
      <span className="sr-only">{`Platz ${p.name}: `}</span>
      <span className="af-f-wert" aria-hidden="true">{w ?? '?'}</span>
      <span className="sr-only">{`${w ?? 'leer'}${rot ? ', stimmt noch nicht' : ''}${an ? ', ausgewählt: wähl jetzt eine Zahl' : ''}${doppelt ? `, steht ${anzahlIn(teile, n)}-mal in der Formel` : ''}`}</span>
      <span className="af-f-zeichen" aria-hidden="true">{zeichen}</span>
      {rot ? <span className="af-f-x" aria-hidden="true">✗</span> : null}
    </button>;
  };
  let k = 0;
  const zeichne = (ts: FormelTeil[]): ReactNode[] => ts.map(t => {
    const key = k++;
    if (typeof t === 'string') return <span key={key} className={RECHENZEICHEN.has(t) ? 'af-f-op' : 'af-f-text'} aria-hidden="true">{t}</span>;
    if ('platz' in t) return platz(t.platz, key);
    if ('bruch' in t) return <span key={key} className="af-f-bruch"><span className="af-f-z">{zeichne(t.bruch[0])}</span><span className="af-f-n">{zeichne(t.bruch[1])}</span></span>;
    if ('wurzel' in t) return <span key={key} className="af-f-wurzel"><svg className="af-f-radix" viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M1,64 L7,57 L13,98 L23.5,1" /></svg><span className="af-f-radikand">{zeichne(t.wurzel)}</span></span>;
    if ('klammer' in t) return <span key={key} className="af-f-gruppe"><span className="af-f-klammer" aria-hidden="true">(</span>{zeichne(t.klammer)}<span className="af-f-klammer" aria-hidden="true">)</span></span>;
    return <span key={key} className="af-f-gruppe">{zeichne(t.hoch)}<span className="af-f-hoch" aria-hidden="true">{t.exponent}</span></span>;
  });
  const mitBedeutung = bedeutungen ? reihenfolge.filter(n => plaetze[n].bedeutung) : [];
  return <div className="af-formel-karte">
    <div className="af-formel" role="group" aria-label={`Formel zum Einsetzen für ${links}`}>
      <span className="af-f-links" aria-hidden="true">{`${links} =`}</span>
      {zeichne(teile)}
    </div>
    <p className="af-formel-worte">{`In Worten: ${worte}`}</p>
    {mitBedeutung.length ? <ul className="af-formel-bedeutung">
      {mitBedeutung.map(n => <li key={n}><span className={`af-f-punkt ${FARBE[plaetze[n].farbe]}`} aria-hidden="true" /><span><b>{plaetze[n].zeichen ?? plaetze[n].name}</b>{': '}{plaetze[n].bedeutung}</span></li>)}
    </ul> : null}
    {gezeigt ? <p className="af-formel-versuch">{`Dein Versuch: ${reihenfolge.map(n => `${plaetze[n].zeichen ?? plaetze[n].name} = ${werte[n]?.text ?? 'leer'}`).join(', ')}.`}</p> : null}
    {!fertig ? <div className="af-formel-fuss">
      <button type="button" className="knopf hell" onClick={formel.leeren}>Formel leeren</button>
      <p className="af-formel-ansage" aria-live="polite"><span key={formel.ansage.nr}>{formel.ansage.text}</span></p>
    </div> : null}
  </div>;
}

/**
 * Eine Zahl, die man in die Formel setzen kann (etwa eine Zelle der Tabelle). `label` nennt, wo sie steht, und muss den sichtbaren
 * Text enthalten („West, alle: 80“). Ist die Formel fertig, steht nur noch der Text da.
 */
export function FormelQuelle({ formel, wert, text, label, fertig = false, klasse = '' }: {
  formel: FormelZustand; wert: number; text: string; label?: string; fertig?: boolean; klasse?: string;
}) {
  if (fertig) return <span className={`af-quelle-fest ${klasse}`}>{text}</span>;
  return <button type="button" className={`af-quelle ${klasse}`} aria-label={label} onClick={() => formel.setze(wert, text)}>{text}</button>;
}

/** Weitere Zahlen als Knöpfe unter einer Überschrift, etwa „Chi-Quadrat aus Teil 2: 18,95“ oder „Zeilen: 2“. */
export function FormelQuellen({ formel, titel = 'Weitere Zahlen', quellen, fertig = false }: {
  formel: FormelZustand; titel?: string; quellen: { wert: number; text: string; beschriftung: string }[]; fertig?: boolean;
}) {
  return <div className="af-quellen">
    <p className="af-quellen-titel">{titel}</p>
    <ul className="af-quellen-liste">
      {quellen.map(q => <li key={q.beschriftung}>{fertig
        ? <span className="af-quelle-fest">{q.beschriftung}</span>
        : <button type="button" className="af-quelle chip" onClick={() => formel.setze(q.wert, q.text)}>{q.beschriftung}</button>}</li>)}
    </ul>
  </div>;
}

/** Der Rechenweg nach dem Lösen: je Zeile eine Rechnung und warum, mit der Farbe des Platzes, um den es geht. */
export function FormelRechenweg({ zeilen }: { zeilen: { farbe: FormelFarbe; rechnung: string; warum: ReactNode }[] }) {
  return <ol className="af-rechenweg">
    {zeilen.map((z, i) => <li key={i} className={FARBE[z.farbe]}><span className="af-rw-rechnung">{z.rechnung}</span><span className="af-rw-warum">{z.warum}</span></li>)}
  </ol>;
}
