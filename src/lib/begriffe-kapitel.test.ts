// Endprüfung Kursplan (27.11.2026): Das Feld „kapitel“ in lernpfad/begriffe.json nennt das Kapitel, dessen Kern einen Begriff baut
// (regeln.md, „Fachbegriffe-Verzeichnis“; Plan §3.2). Mechanisch prüfbar ist nur der Abgleich mit den Listen „begriffe“ der meta.json
// und mit der Karte; ob ein Kern einen Begriff wirklich baut oder nur nennt, bleibt Sache des Gegenlesens.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
type Eintrag = { name: string; kapitel: number; karte?: string };
const B = JSON.parse(fs.readFileSync(path.join(root, 'lernpfad/begriffe.json'), 'utf8')) as Record<string, Eintrag>;
const kz = (n: number) => 'k' + String(n).padStart(2, '0');
const META = Object.fromEntries(Array.from({ length: 11 }, (_, i) => i + 1).map(n => [n, JSON.parse(fs.readFileSync(path.join(root, 'lernpfad/kapitel', kz(n), 'meta.json'), 'utf8')) as { begriffe?: string[] }]));

test('jeder Begriff steht in der Liste „begriffe“ der meta.json seines Kapitels', () => {
  const fehlt = Object.entries(B).filter(([id, e]) => !(META[e.kapitel]?.begriffe ?? []).includes(id)).map(([id, e]) => `${id} (kapitel ${e.kapitel})`);
  assert.deepEqual(fehlt, []);
});

test('die Karte eines Begriffs liegt in seinem Kapitel, außer bei den begründeten Ausnahmen', () => {
  // Ausnahmen mit Grund: Der Kern des Kapitels baut den Begriff, die ausführlichste Karte mit Bild steht aber in einem späteren Kapitel.
  const AUSNAHMEN: Record<string, string> = {
    stichprobe: 'K01 führt das Wort mit einer Schätzfrage ein; K05 frischt es nur auf (Ruling Schritt 2), zeigt aber das Ziehen im Bild.',
    erhebungsweg: 'K01 nennt die drei Wege im Kern; das Bild der Wege steht in K02.',
    verteilung: 'K03 baut die Verteilung als Tabelle; das Bild der Formen steht in K04.',
    prozentpunkte: 'K03 nennt Prozentpunkte im Kern; das Bild zum Deuten eines Abstands steht in K05.',
  };
  const anders = Object.entries(B).flatMap(([id, e]) => {
    const m = /^(k\d\d):/.exec(e.karte ?? '');
    return m && m[1] !== kz(e.kapitel) && !AUSNAHMEN[id] ? [`${id}: kapitel ${e.kapitel}, karte ${e.karte}`] : [];
  });
  assert.deepEqual(anders, []);
  for (const id of Object.keys(AUSNAHMEN)) assert.ok(B[id] && /^k\d\d:/.test(B[id].karte ?? ''), `Ausnahme ${id} ist veraltet`);
});

test('Begriffe, die erst ein späterer Kern baut, hängen am Kapitel dieses Kerns (Endprüfung)', () => {
  // Vorher hingen sie an einer Übung: Umpolen (K05, Übung 4; der Kern von K06 polt in Aufgabe 3 um), fallweiser Ausschluss (K07, Übung 4;
  // der Kern von K10 erklärt ihn), Confounding (K06, Übung 2; der Kern von K10 baut die Drittvariable), Datentyp und Faktor (K02, Übung 3;
  // der Kern von K04 erklärt sie bei to_label()), korrigiertes R² (nur in einer Ausgabe von K09; erklärt erst in K10, Übung 1).
  const soll: Record<string, number> = { umpolen: 6, ausschluss: 10, confounding: 10, datentyp: 4, faktor: 4, 'korrigiertes-r2': 10 };
  assert.deepEqual(Object.fromEntries(Object.keys(soll).map(id => [id, B[id].kapitel])), soll);
});
