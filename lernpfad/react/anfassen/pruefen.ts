// Prüfungen, die mehrere Kapitel brauchen: Band auf eine Sollbreite ziehen, Anteil der Punkte im Band oder zwischen Grenzen.
// Die Hinweise nennen die Richtung (zu schmal, zu breit), nie die Lösung.
import type { Pruefung } from './Stufen';

/**
 * Bänder auf eine Sollbreite: je Band ist `halb` höchstens `tol` neben `soll` (etwa der Standardabweichung).
 * Keine Punktzahl im Hinweis: Auf wenigen Stufen springt sie und läge oft schon bei falscher Breite richtig.
 * @example pruefBaender(gruppen.map((g, i) => ({ name: g.name, halb: breiten[i], soll: g.sd })), 0.3)
 */
export function pruefBaender(baender: { name?: string; halb: number; soll: number }[], tol: number): Pruefung {
  const daneben = baender.map(b => ({ ...b, d: b.halb - b.soll })).filter(b => Math.abs(b.d) > tol);
  if (!daneben.length) return { ok: true };
  return { ok: false, hinweis: daneben.map(b => `${b.name ? `${b.name}: dein` : 'Dein'} Band ist zu ${b.d > 0 ? 'breit' : 'schmal'}.`).join(' ') };
}

export type AnteilPruefung = {
  /** Punkte (oder Befragte in Prozent) im Band bzw. zwischen den Grenzen. */
  drin: number;
  /** Alle gezogenen Punkte (oder 100). */
  gesamt: number;
  /** Was gezählt wird, im Dativ Plural: „Unterschieden“, „Anteilen“, „Befragten“. */
  was: string;
  /** Erst so viele Punkte ziehen; vorher zählt Prüfen nicht als Versuch. */
  noetig?: number;
  /** Erlaubter Anteil, z. B. 0,55 bis 0,8 für „zwei von drei“. */
  min: number;
  max: number;
  /** Satzanfang und die zwei Richtungen; Standard: Band. */
  wo?: string;
  zuEng?: string;
  zuWeit?: string;
};

/** Anteil im Band oder zwischen Grenzen prüfen; der Hinweis zählt mit („In deinem Band liegen 20 von 50 Unterschieden …“). */
export function pruefAnteilDrin({ drin, gesamt, was, noetig, min, max, wo = 'In deinem Band', zuEng = 'Dein Band ist zu schmal', zuWeit = 'Dein Band ist zu breit' }: AnteilPruefung): Pruefung {
  if (noetig !== undefined && gesamt < noetig) {
    return { ok: false, unvollstaendig: true, hinweis: `Zieh zuerst alle ${noetig} Stichproben, damit genug Punkte zum Abzählen da sind. Bisher sind es ${gesamt}.` };
  }
  const anteil = gesamt ? drin / gesamt : 0;
  if (anteil >= min && anteil <= max) return { ok: true };
  return { ok: false, hinweis: `${wo} liegen ${drin} von ${gesamt} ${was}. Das sind zu ${anteil < min ? `wenige: ${zuEng}` : `viele: ${zuWeit}`}.` };
}

/** „Etwa zwei von drei“ im Band (55 bis 80 %): das Band von einer Standardabweichung (K04) oder einem Standardfehler (K07). */
export const pruefZweiVonDrei = (o: Omit<AnteilPruefung, 'min' | 'max'>) => pruefAnteilDrin({ min: 0.55, max: 0.8, ...o });

/** „Etwa 95 von 100“ zwischen zwei Grenzen (90 bis 98 %): die Grenzen der Zufallswelt (K05), das Konfidenzintervall (K07). */
export const pruefFastAlle = (o: Omit<AnteilPruefung, 'min' | 'max'>) => pruefAnteilDrin({
  min: 0.9, max: 0.98, wo: 'Zwischen deinen Grenzen', zuEng: 'Deine Grenzen liegen zu eng', zuWeit: 'Deine Grenzen liegen zu weit auseinander', ...o,
});
