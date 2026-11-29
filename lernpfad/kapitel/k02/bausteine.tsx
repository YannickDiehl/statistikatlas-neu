// Kapitel 2, React-Bausteine in den Aufgaben (Kursplan 26.11.2026). Das Element „Zum Anfassen“ steht in anfassen.tsx
// (AnfassenZeile, Aufgabe 1, Schritt 1: Codes eintragen, Variablen sortieren, die Tafel der Skalenniveaus). Dazu zwei feste Bilder aus
// src/chapter/s02 mit Textfassung im Bild: der Fragebogen aus dem ALLBUS (Aufgabe 1, Schritt 2) und der Aufbau der Ausgabe (Übung 1).
// Die Antwortprüfung ist die des Atlas (judgeWithFeedback); den Wortlaut der Fragen setzt kapitel.js aus TEXT_LERNPFAD.
import type { Baustein } from '../../react/typen';
import { BogenA2, OutputRead } from '@atlas/chapter/s02/figures/Pictures';
import { AnfassenZeile } from './anfassen';

export const BAUSTEINE: Record<string, Baustein> = {
  /** Aufgabe 1, Schritt 1: zum Anfassen. */
  AnfassenZeile,
  /** Aufgabe 1, Schritt 2: der ausgedachte Fragebogen mit vier Fragen aus dem ALLBUS. */
  Fragebogen: () => <BogenA2 caption={<>Ein ausgedachter Fragebogen mit vier Fragen aus dem ALLBUS. <span>Darunter stehen die Namen der Variablen.</span></>} />,
  /** Übung 1, Schritt 2: Aufbau der Ausgabe von allbus. */
  Ausgabe: () => <OutputRead caption={<>So ist die Ausgabe aufgebaut. Die Werte der ersten Zeilen sind hier durch „…“ ersetzt. <span>Bei einem breiteren Fenster zeigt R mehr Variablen und weniger „more variables“.</span></>} />,
};
