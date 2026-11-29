// Lernpfad, alle Kapitel (Kursplan 26.11.2026, Gegenlesung K02, Befund 1): Die Engine setzt `plenum` mit esc() ein
// (lernpfad/engine/engine.js, Kasten „Fürs Plenum“ / „Für die nächste Sitzung“). HTML-Tags oder Entities darin erscheinen darum
// wörtlich im Browser („&lt;code&gt;pa01&lt;/code&gt;“). Plenum-Texte sind reiner Text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

const KAPITEL = new URL('../../lernpfad/kapitel/', import.meta.url);

test('Lernpfad: kein plenum-Text in einem kapitel.js enthält HTML-Tags oder Entities (die Engine escapt ihn)', () => {
  const funde: string[] = [];
  let gezaehlt = 0;
  for (const k of readdirSync(KAPITEL).filter(d => /^k\d\d$/.test(d)).sort()) {
    const datei = new URL(`${k}/kapitel.js`, KAPITEL);
    if (!existsSync(datei)) continue;
    const quelle = readFileSync(datei, 'utf8');
    // Jedes plenum ist ein String-Literal; ein plenum ohne Literal würde der Test nicht sehen, darum zählen wir beide.
    const alle = [...quelle.matchAll(/\bplenum\s*:/g)].length;
    const literale = [...quelle.matchAll(/\bplenum\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/g)];
    assert.equal(literale.length, alle, `${k}: jedes plenum ist ein einzelnes String-Literal`);
    for (const m of literale) {
      gezaehlt++;
      if (/<\/?[a-z][^>]*>|&[a-z]+;|&#\d+;/i.test(m[2])) funde.push(`${k}: ${m[2].slice(0, 80)}`);
    }
  }
  assert.ok(gezaehlt >= 20, `plenum-Texte gefunden: ${gezaehlt}`);
  assert.deepEqual(funde, []);
});
