// Kapitel 1, React-Bausteine in den Aufgaben (Kursplan 26.11.2026). Die Elemente „Zum Anfassen“ stehen in anfassen.tsx:
// AnfassenTabelle (Aufgabe 1, Schritt 2: eine Antwort finden, eine Spalte lesen), AnfassenStichprobe (Aufgabe 1, Schritt 6: Für wen
// stehen die Befragten?) und AnfassenFehlend (Aufgabe 3, Schritt 2: gültig, fehlend, nicht gefragt).
// „Umgebung“ zeigt in Übung 1, Schritt 2, das Environment von RStudio (Atlas-Bild mit Textfassung).
import type { Baustein } from '../../react/typen';
import { EnvironmentPicture } from '@atlas/chapter/s01/figures/Pictures';
import { AnfassenFehlend, AnfassenStichprobe, AnfassenTabelle } from './anfassen';
import '@atlas/chapter/s01/s01.css';

export const BAUSTEINE: Record<string, Baustein> = {
  Umgebung: () => <EnvironmentPicture caption={<>So taucht dein Objekt <code>allbus</code> in RStudio auf. Die Zahlen siehst du bei dir; sie sind dieselben wie im Environment unter deinem Lernjournal (Aufgabe 1, Schritt 4).</>} />,
  AnfassenTabelle,
  AnfassenStichprobe,
  AnfassenFehlend,
};
