// Baukasten „Zum Anfassen“ für alle Kapitel. Anleitung: README.md in diesem Ordner.
export { Stufen, Legende, Zeichen, useStatus, TeileFertigAnbieter, type Stufe, type Aufgabe, type Pruefung, type Status } from './Stufen';
export { Marke, type MarkeProps } from './Marke';
export { NativSchieber } from './Nativ';
export { Regler } from './Regler';
export { useAufdecken, useAntworten, antworten, speicherSchluessel } from './useAufdecken';
export { useBreite } from './useBreite';
export { normalDichte, klemmen, deZahl, stapeln } from './mathe';
// Wiederkehrende Bilder (Plan 2026-11-26, §3.1 Nr. 4): das Band und die Punkte-Achse mit dem Stichprobenziehen.
export { Band, BandMarke } from './Band';
export {
  PunkteAchse, PunkteAchseBild, PunkteLegende, ZiehKnoepfe, ZugTabelle, useZiehen,
  type AchsenBand, type AchsenGrenzen, type PunkteAchseBildProps, type PunkteTexte, type Ziehen,
} from './PunkteAchse';
export { pruefAnteilDrin, pruefBaender, pruefFastAlle, pruefZweiVonDrei, type AnteilPruefung } from './pruefen';
export {
  anteilImBand, gepoolt, kennwertAus, kumuliert, mitteDer, zaehleImBand, zaehleZwischen, ziehen, ziehenEineGruppe, ziehenZweiGruppen,
  type Kennwert, type Zug,
} from '@atlas/tasks/kit/stichproben';
// Formel zum Einsetzen (29.11.2026, zuerst K06 Aufgabe 2): Formel mit farbigen Plätzen, Quellen als Knöpfe, Rechenweg.
export { FormelEinsetzen, FormelQuelle, FormelQuellen, FormelRechenweg, useFormel, type FormelZustand } from './FormelEinsetzen';
export {
  anzahlIn, falschePlaetze, fehlendePlaetze, naechsterFreier, plaetzeIn,
  type FormelFarbe, type FormelPlatz, type FormelTeil, type FormelWert, type FormelWerte,
} from './formel';
