// Aufruf: node --import tsx --test src/tasks/kit/stichproben.test.ts (läuft auch in npm test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { random } from './stats';
import {
  anteilImBand, gepoolt, kennwertAus, kumuliert, mitteDer, zaehleImBand, zaehleZwischen, ziehen, ziehenEineGruppe, ziehenZweiGruppen,
} from './stichproben';

const PT03 = [[13.6, 13.0, 16.4, 23.4, 19.6, 9.9, 4.2], [4.7, 7.5, 13.8, 23.9, 27.4, 17.7, 5.0]] as [number[], number[]];

/** Das Verfahren aus K07 vor dem Umzug (stichprobenZiehen bis 26.11.2026), wörtlich: Bezug für die Gleichheit der Folgen. */
function altZiehen(stufen: number[][], anzahl: number, n: number, seed: number) {
  const zufall = random(seed);
  const kum = stufen.map(p => {
    const summe = p.reduce((s, v) => s + v, 0);
    let bis = 0;
    return p.map(v => (bis += v) / summe);
  });
  const mittel = (k: number[]) => {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const u = zufall(), stufe = k.findIndex(c => u < c);
      s += (stufe < 0 ? k.length - 1 : stufe) + 1;
    }
    return s / n;
  };
  return Array.from({ length: anzahl }, () => { const ohne = mittel(kum[0]), mit = mittel(kum[1]); return { ohne, mit, diff: mit - ohne }; });
}

test('ziehenZweiGruppen (Mittelwert) gibt genau die alte Folge aus K07 wieder', () => {
  for (const [seed, n, anzahl] of [[1864, 25, 50], [1, 10, 30], [2023, 100, 20], [77, 3, 200]]) {
    const neu = ziehenZweiGruppen({ anteile: PT03, n, anzahl, seed, kennwert: { art: 'mittelwert' } });
    assert.deepEqual(neu.map(z => ({ ohne: z.a, mit: z.b, diff: z.diff })), altZiehen(PT03, anzahl, n, seed), `seed ${seed}`);
  }
});

test('kumuliert, ziehen, kennwertAus', () => {
  assert.deepEqual(kumuliert([1, 1, 2]), [0.25, 0.5, 1]);
  // Zufall fest vorgegeben: 0,1 → Kategorie 0; 0,3 → 1; 0,99 → 2; 1 (nie, aber sicher) → letzte.
  const folge = [0.1, 0.3, 0.99, 1];
  let i = 0;
  const h = ziehen(() => folge[i++], kumuliert([1, 1, 2]), 4);
  assert.deepEqual(h, [1, 1, 2]);
  assert.equal(kennwertAus(h, { art: 'mittelwert' }), (1 + 2 + 3 + 3) / 4);
  assert.equal(kennwertAus(h, { art: 'mittelwert', werte: [0, 5, 10] }), (0 + 5 + 20) / 4);
  assert.equal(kennwertAus(h, { art: 'anteil', kategorien: [2] }), 50);
  assert.equal(kennwertAus(h, { art: 'anteil', kategorien: [0, 1] }), 50);
});

test('ziehenEineGruppe: Anteil je Stichprobe, fest und plausibel (K03)', () => {
  const anteile = [30, 50, 20];
  const a = ziehenEineGruppe({ anteile, n: 30, anzahl: 400, seed: 5, kennwert: { art: 'anteil', kategorien: [0] } });
  assert.deepEqual(ziehenEineGruppe({ anteile, n: 30, anzahl: 400, seed: 5, kennwert: { art: 'anteil', kategorien: [0] } }), a);
  assert.equal(a.length, 400);
  // Jeder Anteil ist ein Vielfaches von 1/30, in Prozent.
  for (const v of a) assert.ok(v >= 0 && v <= 100 && Math.abs(v * 30 / 100 - Math.round(v * 30 / 100)) < 1e-9, String(v));
  // Mitte bei 30 %, Streuung nahe √(0,3 · 0,7 / 30) = 8,4 Prozentpunkte.
  const m = mitteDer(a), sd = Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1));
  assert.ok(Math.abs(m - 30) < 1.5, `Mitte ${m}`);
  assert.ok(Math.abs(sd - 100 * Math.sqrt(0.21 / 30)) < 1, `Streuung ${sd}`);
  // Mit n = 1000 viel enger.
  const b = ziehenEineGruppe({ anteile, n: 1000, anzahl: 100, seed: 5, kennwert: { art: 'anteil', kategorien: [0] } });
  const mb = mitteDer(b), sdb = Math.sqrt(b.reduce((s, v) => s + (v - mb) ** 2, 0) / (b.length - 1));
  assert.ok(sdb < sd / 4, `${sdb} gegen ${sd}`);
});

test('ziehenZweiGruppen: Unterschied zweier Anteile in Prozentpunkten und Welt ohne Zusammenhang (K05)', () => {
  // Zwei Gruppen mit 127 von 1.956 und 19 von 829 Nichtwählenden (Kategorie 0 = nicht gewählt).
  const anteile: [number[], number[]] = [[127, 1956 - 127], [19, 829 - 19]];
  const echt = ziehenZweiGruppen({ anteile, n: 100, anzahl: 300, seed: 11, kennwert: { art: 'anteil', kategorien: [0] } });
  for (const z of echt) assert.ok(Math.abs(z.diff - (z.b - z.a)) < 1e-12);
  const d = echt.map(z => z.diff);
  assert.ok(Math.abs(mitteDer(d) - (19 / 829 - 127 / 1956) * 100) < 1, `Mitte ${mitteDer(d)}`);
  // Ohne Zusammenhang: beide aus der gepoolten Verteilung, Unterschiede um 0.
  const pool = gepoolt(anteile, [1956, 829]);
  assert.ok(Math.abs(pool[0] - 146 / 2785 * 100) < 1e-9, String(pool[0]));
  assert.ok(Math.abs(pool[0] + pool[1] - 100) < 1e-9);
  const null0 = ziehenZweiGruppen({ anteile, n: 100, anzahl: 300, seed: 11, kennwert: { art: 'anteil', kategorien: [0] }, ohneZusammenhang: [1956, 829] });
  assert.ok(Math.abs(mitteDer(null0.map(z => z.diff))) < 1, `Mitte ${mitteDer(null0.map(z => z.diff))}`);
  // Ungleiche Gruppengrößen: n_a und n_b; die Anteile sind Vielfache von 1/n.
  const ungleich = ziehenZweiGruppen({ anteile, n: [40, 20], anzahl: 50, seed: 3, kennwert: { art: 'anteil', kategorien: [0] } });
  for (const z of ungleich) {
    assert.ok(Math.abs(z.a * 40 / 100 - Math.round(z.a * 40 / 100)) < 1e-9);
    assert.ok(Math.abs(z.b * 20 / 100 - Math.round(z.b * 20 / 100)) < 1e-9);
  }
});

test('Abzählen: mitteDer, zaehleImBand, zaehleZwischen, anteilImBand', () => {
  const w = [1, 2, 2, 3, 6];
  assert.equal(mitteDer(w), 2.8);
  assert.equal(mitteDer(w, 2), 1.5);
  assert.equal(mitteDer(w, 0, 0.66), 0.66);
  assert.ok(Number.isNaN(mitteDer([])));
  assert.equal(zaehleImBand(w, 2, 1), 4); // Rand zählt mit
  assert.equal(zaehleImBand(w, 2, 0.99), 2);
  assert.equal(zaehleZwischen(w, 2, 3), 3);
  assert.equal(zaehleZwischen(w, 3, 2), 3);
  // Skala 1 bis 7: Stufen 3, 4, 5 liegen in 4 ± 1.
  assert.equal(anteilImBand([10, 10, 20, 20, 20, 10, 10], 4, 1), 60);
  // Skala 0 bis 10 mit eigenen Werten.
  assert.equal(anteilImBand([50, 50], 0, 0.5, [0, 10]), 50);
});
