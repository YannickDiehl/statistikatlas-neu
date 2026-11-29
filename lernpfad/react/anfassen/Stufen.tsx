// Gerüst eines Elements „Zum Anfassen“: Teile mit „Teil x von y“, Punkten, Textfassung (aria-live) und den Knöpfen Zurück/Weiter.
// Ein Teil kann eine Aufgabe tragen: Dann tun die Studierenden zuerst etwas (einzeichnen, zuordnen, einstellen), prüfen es,
// bekommen gestufte Hilfe und nach zwei falschen Versuchen „Zeig es mir“. Erst danach erscheinen Erklärung und Weiter.
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import './anfassen.css';

/**
 * Abhaken (27.11.2026): entry.tsx stellt je Baustein einen `TeileFertigAnbieter` bereit. Jedes `Stufen` darin meldet sich an und
 * meldet „erledigt“, sobald der letzte Teil erreicht und jeder Teil mit Aufgabe gelöst oder gezeigt ist. Haben alle angemeldeten
 * `Stufen` eines Bausteins gemeldet, ruft der Anbieter einmal `fertig()`, und die Engine hakt den Schritt ab.
 * Ohne Anbieter (z. B. in „Verstehen“) passiert nichts.
 */
type TeileMeldung = { anmelden(key: object): () => void; erledigt(key: object): void };
const TeileFertig = createContext<TeileMeldung | null>(null);

export function TeileFertigAnbieter({ fertig, children }: { fertig: () => void; children: ReactNode }) {
  const ref = useRef<TeileMeldung | null>(null);
  if (!ref.current) {
    const offen = new Set<object>(); let gemeldet = false;
    ref.current = {
      anmelden(key) { offen.add(key); return () => { offen.delete(key); }; },
      erledigt(key) { offen.delete(key); if (!offen.size && !gemeldet) { gemeldet = true; fertig(); } },
    };
  }
  return <TeileFertig.Provider value={ref.current}>{children}</TeileFertig.Provider>;
}

/** Rückmeldung einer Prüfung: `ok` oder ein Hinweis, was nicht passt (ohne die Lösung zu verraten). */
/** `unvollstaendig`: Es fehlt noch eine Eingabe (nichts angetippt, Regler nicht bewegt); zählt nicht als Fehlversuch. */
export type Pruefung = { ok: boolean; hinweis?: ReactNode; unvollstaendig?: boolean };

/** Eine Aufgabe in einem Teil. Das Kapitel hält den Zustand (Marken, Auswahl) und zeichnet ihn im Bild. */
export type Aufgabe = {
  /** Was zu tun ist, in du-Form; steht anstelle der Erklärung, bis die Aufgabe gelöst oder gezeigt ist. */
  auftrag: ReactNode;
  /** Prüft den aktuellen Stand. */
  pruefen: () => Pruefung;
  /** Hilfe nach dem ersten falschen Versuch (ein Weg, keine Lösung). */
  hilfe?: ReactNode;
  /** Satz nach „Zeig es mir“, wenn der Standard („Dein Versuch bleibt zum Vergleich im Bild“) nicht passt. */
  gezeigt?: ReactNode;
};

/** Ein Teil: was dazukommt, in einem Satz, und wie es im Bild aussieht (für Bildschirmleser). */
export type Stufe = {
  /** Kurzer Titel, erscheint im Kopf („Teil 3 von 7: …“) und auf dem Weiter-Knopf. */
  titel: string;
  /** Ein Satz in du-Form, höchstens 25 Wörter, höchstens ein neuer Fachbegriff als `<Begriff id>`. Mit Aufgabe: die Erklärung danach. */
  satz: ReactNode;
  /** Optional: Zahlen oder ein Hinweis unter dem Satz. */
  zahlen?: ReactNode;
  /** Textfassung des Bilds dieses Teils, ohne „Im Bild:“ (wird ergänzt). Leer, wenn es kein Bild gibt.
   *  Keine Werte, die sich beim Ziehen ändern: Sonst liest der Bildschirmleser bei jedem Tastendruck den ganzen Teil vor. */
  bild: string;
  /** Optional: eine Aufgabe, die vor der Erklärung gelöst oder gezeigt sein muss. */
  aufgabe?: Aufgabe;
};

/** Stand der Aufgaben je Teil: gelöst („richtig“) oder gezeigt. */
export type Status = Record<number, 'richtig' | 'gezeigt'>;
export const useStatus = () => useState<Status>({});

/**
 * Teil-Navigation. Das Kapitel hält `stufe` (`useState(0)`) und, wenn es Aufgaben gibt, `status` (`useStatus()`), und zeichnet
 * in `children` das Bild des Teils (mit dem Stand der Aufgabe: eigene Marken, danach die richtige Lösung daneben).
 * Kopf, Auftrag bzw. Satz, Zahlen und Textfassung stehen in einer `aria-live`-Region; der Weiter-Knopf ist immer dasselbe Element.
 * Mit Aufgabe: Knopf „Prüfen“, Rückmeldung (`role=status`), Hilfe nach dem ersten, „Zeig es mir“ nach dem zweiten falschen Versuch;
 * Weiter ist gesperrt, bis die Aufgabe gelöst oder gezeigt ist. Ein gezeigter Teil lässt den eigenen Versuch im Bild stehen.
 * @param gesperrt ersetzt Satz, Zahlen und Textfassung, solange ein Teil noch zu ist (siehe `useAufdecken`).
 * @param onVonVorn setzt beim Knopf „Von vorn“ den Zustand des Kapitels zurück (den Aufgaben-Status setzt `Stufen` selbst zurück).
 * @param stand Kurzfassung der Eingaben des Teils (z. B. `JSON.stringify(werte)`): Ändert sie sich, verschwindet die alte Rückmeldung.
 */
export function Stufen({ stufen, stufe, setStufe, children, gesperrt, status = {}, setStatus, onVonVorn, stand }: {
  stufen: Stufe[]; stufe: number; setStufe: (s: number) => void; children: ReactNode; gesperrt?: ReactNode;
  status?: Status; setStatus?: (s: Status) => void; onVonVorn?: () => void; stand?: string;
}) {
  const s = stufen[stufe], letzte = stufe === stufen.length - 1;
  const titelId = useId();
  const [versuche, setVersuche] = useState<Record<number, number>>({});
  const [meldung, setMeldung] = useState<ReactNode>(null);
  // Zähler für die Rückmeldung: Eine gleich lautende Meldung (etwa zweimal „Wähl zuerst …“) ist ein neuer Knoten und wird erneut angesagt.
  const [meldungNr, setMeldungNr] = useState(0);
  const melde = (m: ReactNode) => { setMeldung(m); setMeldungNr(n => n + 1); };
  const pruefKnopf = useRef<HTMLButtonElement>(null), weiterKnopf = useRef<HTMLButtonElement>(null);
  useEffect(() => { setMeldung(null); }, [stufe, stand]);
  // Nach dem Lösen oder Zeigen verschwindet der Prüfen-Knopf: Der Fokus geht auf Weiter, nicht verloren.
  const fokusWeiter = () => requestAnimationFrame(() => weiterKnopf.current?.focus());

  // Abhaken: siehe TeileFertigAnbieter oben.
  const teileMeldung = useContext(TeileFertig), schluessel = useRef({}).current;
  useEffect(() => teileMeldung?.anmelden(schluessel), [teileMeldung, schluessel]);
  const alleTeile = letzte && !gesperrt && stufen.every((t, i) => !t.aufgabe || !!status[i]);
  useEffect(() => { if (alleTeile) teileMeldung?.erledigt(schluessel); }, [alleTeile, teileMeldung, schluessel]);

  const aufgabe = gesperrt ? undefined : s.aufgabe;
  const erledigt = status[stufe];
  const offen = !!aufgabe && !erledigt;
  const fehl = versuche[stufe] ?? 0;

  const pruefen = () => {
    if (!aufgabe || !setStatus) return;
    const r = aufgabe.pruefen();
    if (r.ok) { setStatus({ ...status, [stufe]: 'richtig' }); setMeldung(null); fokusWeiter(); return; }
    const hinweis = r.hinweis ?? 'Das passt noch nicht. Schau noch einmal hin.';
    if (r.unvollstaendig) { melde(hinweis); return; }
    const n = fehl + 1;
    setVersuche({ ...versuche, [stufe]: n });
    // Jeder Versuch beginnt anders, damit Bildschirmleser auch einen gleichen Hinweis erneut ansagen.
    melde(<>{`${n}. Versuch: `}{hinweis}{n >= 2 ? ' Wenn du nicht weiterkommst: „Zeig es mir“.' : ''}</>);
  };
  const zeigen = () => { if (setStatus) { setStatus({ ...status, [stufe]: 'gezeigt' }); setMeldung(null); fokusWeiter(); } };
  const weiter = () => {
    if (offen) { melde('Prüf zuerst deine Lösung. Weiter geht es, wenn sie passt oder du sie dir zeigen lässt.'); pruefKnopf.current?.focus(); return; }
    if (letzte) { setStatus?.({}); setVersuche({}); onVonVorn?.(); setStufe(0); } else setStufe(stufe + 1);
  };

  return <section className="af" aria-labelledby={titelId}>
    <div className="af-kopf">
      <h4 className="af-stufe" id={titelId}>{`Teil ${stufe + 1} von ${stufen.length}: ${s.titel}`}</h4>
      <ol className="af-punkte" aria-hidden="true">{stufen.map((_, i) => <li key={i} className={i < stufe ? 'f' : i === stufe ? 'j' : ''} />)}</ol>
    </div>
    <div className="af-live" aria-live="polite" aria-atomic="true">
      <p className="sr-only">{`Teil ${stufe + 1} von ${stufen.length}: ${s.titel}${/[?!.]$/.test(s.titel) ? '' : '.'}`}</p>
      {gesperrt ?? (offen
        ? <>
          <p className="af-auftrag"><span className="af-auftrag-marke">Deine Aufgabe</span> {aufgabe.auftrag}</p>
          {s.bild ? <p className="sr-only">{`Im Bild: ${s.bild}`}</p> : null}
        </>
        : <>
          {erledigt ? <p className={`af-ergebnis ${erledigt}`}>{erledigt === 'richtig' ? '✓ Richtig.' : (s.aufgabe?.gezeigt ?? 'So sieht es richtig aus. Dein Versuch bleibt zum Vergleich im Bild.')}</p> : null}
          <p className="af-satz">{s.satz}</p>
          {s.zahlen ? <p className="af-zahlen">{s.zahlen}</p> : null}
          {s.bild ? <p className="sr-only">{`Im Bild: ${s.bild}`}</p> : null}
        </>)}
    </div>
    {children}
    {offen ? <div className="af-pruefen">
      <div className="af-knoepfe">
        <button type="button" ref={pruefKnopf} className="knopf" onClick={pruefen}>Prüfen</button>
        {fehl >= 2 ? <button type="button" className="knopf hell" onClick={zeigen}>Zeig es mir</button> : null}
      </div>
      <div role="status">
        <p className="af-meldung" key={meldungNr}>{meldung}</p>
        {fehl >= 1 && aufgabe.hilfe ? <p className="af-hilfe-zeile af-aufgabe-hilfe"><b>Tipp:</b> {aufgabe.hilfe}</p> : null}
      </div>
    </div> : null}
    <div className="af-knoepfe">
      <button type="button" className="knopf hell" aria-disabled={stufe === 0 ? true : undefined} onClick={() => { if (stufe > 0) setStufe(stufe - 1); }}>← Zurück</button>
      <button type="button" ref={weiterKnopf} className="knopf" aria-disabled={offen ? true : undefined} onClick={weiter}>{letzte ? 'Von vorn' : `Weiter: ${stufen[stufe + 1].titel} →`}</button>
    </div>
  </section>;
}

/** Kleines Zeichen (22 × 16) für eine Legende; die Kinder sind SVG-Formen mit den Klassen des Bilds. */
export const Zeichen = ({ children }: { children: ReactNode }) =>
  <svg width={22} height={16} viewBox="0 0 22 16" aria-hidden="true" focusable="false" className="af-svg">{children}</svg>;

/** Legende unter einem Bild: Einträge `[Zeichen, Text]`; leere Einträge (`null`) fallen weg. */
export function Legende({ eintraege }: { eintraege: ([ReactNode, ReactNode] | null | false)[] }) {
  const da = eintraege.filter((e): e is [ReactNode, ReactNode] => !!e);
  return da.length ? <ul className="af-legende">{da.map(([z, t], i) => <li key={i}><Zeichen>{z}</Zeichen>{t}</li>)}</ul> : null;
}
