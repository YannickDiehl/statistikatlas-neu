// Endprüfung des Kursplans (27.11.2026): ein Durchgang je Kapitel bei 390 px in einem unsichtbaren Chrome.
//  1. Rauchprobe: Seite lädt ohne Seitenfehler, keine waagerechte Überbreite (scrollWidth 390), die Reiter Aufgaben, Übungsaufgaben,
//     Verstehen und Mitnehmen öffnen sich, und jeder Baustein „Zum Anfassen“ ([data-baustein]) hat Inhalt.
//  2. Regel 15 (fallstricke.md): Verstehen und Mitnehmen nennen vor der ersten Antwort keine Antwort einer Frage. Geprüft wird der
//     gerenderte Text (textContent, also auch zugeklappte Teile) mit allen Themen von Verstehen, gegen die Schreibweisen der Zahlenantworten
//     (zahlTokens aus src/tasks/kit/antwortLecks.ts) aller Fragen des Kapitels im Wortlaut des Lernpfads (lernpfadSeite).
//     Auswahlantworten prüfen die Tests je Kapitel (Quelltext von inhalt.tsx und mitnehmen.tsx); im gerenderten Text wären sie zu unscharf.
// Voraussetzung: dist/ wird ausgeliefert (cd dist && python3 -m http.server 8781 --bind 127.0.0.1).
// Aufruf: LERNPFAD_URL=http://127.0.0.1:8781/lernpfad/ node --import tsx scripts/lernpfad-endpruefung.mjs k01 … k11
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { zahlTokens, nennt } from '../src/tasks/kit/antwortLecks.ts';
import { lernpfadSeite } from '../src/tasks/kit/lernpfadSeite.ts';

function playwright() {
  const kandidaten = [process.cwd() + '/node_modules/'];
  try {
    const npx = execSync('ls -d ~/.npm/_npx/*/node_modules/playwright-core 2>/dev/null', { encoding: 'utf8', shell: '/bin/zsh' }).trim().split('\n');
    kandidaten.push(...npx.map(p => p.replace(/playwright-core$/, '')));
  } catch { /* weiter */ }
  for (const k of kandidaten) { try { if (fs.existsSync(k + 'playwright-core')) return createRequire(k)('playwright-core'); } catch { /* weiter */ } }
  throw new Error('playwright-core nicht gefunden (npx playwright-core einmal ausführen).');
}

/* Zufällige Übereinstimmungen mit Grund: [Kapitel, Fragen-Id, Stück, Grund]. Jede Ausnahme wird einzeln gelesen, nicht pauschal erlaubt. */
const AUSNAHMEN = [
  ['k02', 'a2_reihen', '5246', 'Die Größe des ALLBUS kennen alle aus dem Kern von Sitzung 1 (dim(allbus)); so auch im Test von K02.'],
  ['k02', 'a2_reihen', '5.246', 'wie oben'],
  ['k02', 'a2_reihen', '5,246', 'wie oben (Schreibweise von R)'],
  ['k03', 'a5a', '38', 'Median der fünf erfundenen Personen der Wippe (Aufgabe 3, Teil zum Anfassen), nicht der Mittelwert von dw15 (37,9).'],
  ['k05', 'a4c', '3.2', 'Kein Text: textContent hängt „Übung 3.“ und die Kapitelnummer „2“ der nächsten Überschrift aneinander.'],
  ['k06', 'a3-tau', '0,39', 'Ein z-Produkt der acht erfundenen Personen (Aufgabe 3), nicht Tau-b (−0,387).'],
  ['k07', 'a1b', '0,66', 'Intervallgrenze einer der gezogenen Stichproben in der Tabelle der Stichprobenmaschine, nicht der Unterschied aus Aufgabe 1.'],
  ['k07', 'a5a', '0,79', 'Intervallgrenze einer gezogenen Stichprobe (Stichprobenmaschine), nicht die Antwort von a5a.'],
  ['k07', 'a2a', '0,05', 'Das Signifikanzniveau 0,05; der Standardfehler a2a ist 0,053 (so auch im Test von K07).'],
  ['k07', 'a2a', '5 %', 'Das Signifikanzniveau 5 %, nicht der Standardfehler 0,053.'],
  ['k10', 'a4a', '0,06', 'Abstand der Altersgruppe 60+ im Bild zur Interaktion (anderes Beispiel), nicht B von ost:abitur (0,060).'],
];

const { chromium } = playwright();
const basis = process.env.LERNPFAD_URL || 'http://127.0.0.1:8781/lernpfad/';
const kapitel = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let probleme = 0;
for (const k of kapitel) {
  const n = k.slice(1);
  const inhalt = await import(`../src/chapter/s${n}/content.ts`);
  const fragen = lernpfadSeite(k, inhalt).fragen.filter(q => q.kind === 'number' && typeof q.target === 'number');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', e => fehler.push('Seitenfehler: ' + e.message.slice(0, 200)));
  await page.route(/webr\.r-wasm|r-universe|repo\.r-wasm|fonts\.g/, r => r.abort());
  await page.goto(basis + k + '/');
  await page.waitForTimeout(1500);
  const breite = async wo => { const w = await page.evaluate(() => document.documentElement.scrollWidth); if (w !== 390) fehler.push(`${wo}: scrollWidth ${w}`); };
  const reiter = async id => {
    const da = await page.$(`#tab-${id}`);
    if (!da) return false;
    await page.click(`#tab-${id}`); await page.waitForTimeout(400);
    const offen = await page.evaluate(i => { const p = document.getElementById('p-' + i); return !!p && !p.hidden && p.getBoundingClientRect().height > 0; }, id);
    if (!offen) fehler.push(`Reiter ${id} öffnet nicht`);
    await breite(id);
    return true;
  };
  await reiter('aufgaben');
  const mitUebungen = await reiter('uebungen');
  if (!mitUebungen) fehler.push('kein Reiter Übungsaufgaben');
  const bausteine = await page.evaluate(() => [...document.querySelectorAll('[data-baustein]')].map(b => ({ id: b.dataset.baustein, voll: b.children.length > 0 })));
  for (const b of bausteine.filter(x => !x.voll)) fehler.push(`Baustein ohne Inhalt: ${b.id}`);
  await reiter('verstehen');
  const verstehen = await page.evaluate(async () => {
    const texte = new Set([document.getElementById('p-verstehen').textContent]);
    for (const b of document.querySelectorAll('.v-themen button')) { b.click(); await new Promise(r => setTimeout(r, 150)); texte.add(document.getElementById('p-verstehen').textContent); }
    return [...texte].join('\n');
  });
  await breite('verstehen (alle Themen)');
  await reiter('mitnehmen');
  const mitnehmen = await page.evaluate(() => document.getElementById('p-mitnehmen').textContent);
  const lecks = [];
  // Dazu die Schreibweise von R für Tausender (5,209), wie sie in Bildern von R-Ausgaben steht.
  const rTausend = x => (Number.isInteger(x) && Math.abs(x) >= 1000 ? [String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',')] : []);
  for (const q of fragen) for (const tok of [...zahlTokens(q.target, q.tolerance ?? 0), ...rTausend(q.target)]) for (const [wo, t] of [['Verstehen', verstehen], ['Mitnehmen', mitnehmen]]) {
    if (!nennt(t, tok)) continue;
    const ausnahme = AUSNAHMEN.find(([kk, id, s]) => kk === k && id === q.id && s === tok);
    const i = t.search(new RegExp(`(?<![\\p{L}\\d,.])${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d]|[,.]\\d)`, 'u'));
    const stelle = t.slice(Math.max(0, i - 70), i + tok.length + 40).replace(/\s+/g, ' ');
    if (!ausnahme) lecks.push(`${wo} nennt ${q.id} (${q.aufgabe}): „${tok}“ … ${stelle} …`);
  }
  await page.screenshot({ path: `/private/tmp/claude-501/${k}-endpruefung-390.png` });
  await ctx.close();
  const alle = [...fehler, ...lecks];
  probleme += alle.length;
  console.log(`${k}: ${fragen.length} Zahlenfragen, ${bausteine.length} Bausteine, Verstehen ${verstehen.length} Zeichen, Mitnehmen ${mitnehmen.length} Zeichen — ${alle.length ? alle.length + ' Befunde' : 'ok'}`);
  for (const p of alle) console.log('  ' + p);
}
await browser.close();
process.exit(probleme ? 1 : 0);
