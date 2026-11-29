// Barrierefreiheit des Lernpfads (28.11.2026): axe-core über jedes Kapitel, WCAG 2.0/2.1 A und AA sowie WCAG 2.2 AA.
// Je Kapitel zwei Ansichten: 1280 px (Schreibtisch) und 1024 px mit Touch (iPad quer). Je Ansicht zehn Zustände:
//   reiter       alle Reiter (Aufgaben, Übungsaufgaben, Verstehen, Mitnehmen) zugleich sichtbar
//   journal      Lernjournal offen, mit einem Code-Block aus der ersten Aufgabe, einer Notiz und einer nachgestellten R-Ausgabe
//                (Text, Meldungen, eine breite codebook-Tabelle in .ausgabe-html und zwei Grafiken mit aufgeklappter
//                „Grafik als Tabelle“; R selbst startet nicht)
//   anfassen     ein „?“-Fenster (am liebsten eines mit Bild aus „Verstehen“) offen und im ersten Element „Zum Anfassen“ einmal „Prüfen“
//   Stufe 4 (alle übrigen Funktionen):
//   menue        Kapitel-Menü („☰ Kapitel“) offen (bei 1280 px mit offenem Journal, sonst fehlt der Knopf)
//   speichern    Journal wie oben, Speichern-Menü offen
//   vorschau     Journal wie oben im Modus Vorschau, Tastenkürzel-Übersicht offen
//   help         Help mit einer Paketseite (Vignetten, Hilfeseiten)
//   daten        Datenansicht (View) offen
//   vorschlaege  Autovervollständigung offen (Liste mit Vorschlägen im Code-Editor)
//   unten        Konsole, Environment (Datensatz aufgeklappt), History, Plots (Grafik mit „Grafik als Tabelle“) und Help zugleich sichtbar
//   Ohne R werden Help, Datenansicht, Vorschläge und Environment mit nachgestellten Daten gefüllt (rText im Browser ersetzt).
//   Mit --r (dauert je Kapitel und Ansicht etwa eine Minute; ohne Kapitelangabe nur k04): ALLBUS laden (ALLBUS_SAV oder Pfad aus
//   regeln.md), dieselben vier Zustände aus echtem R, dazu eine echte Hilfeseite (frequency) als eigenes Dokument geprüft.
// Exit 1 bei Verstößen, die nicht in AUSNAHMEN (unten, mit Grund) stehen.
// Voraussetzung: dist/ wird ausgeliefert (cd dist && python3 -m http.server 8781 --bind 127.0.0.1), vorher node scripts/build-lernpfad.mjs.
// Aufruf: node scripts/lernpfad-barrierefrei.mjs [k01 … k11]   (ohne Angabe: alle Kapitel; LERNPFAD_URL setzt die Adresse)
//         Optionen: --breite=1280 (nur eine Ansicht), --zustand=journal,help (nur diese Zustände), --ausführlich (alle Knoten je Verstoß),
//                   --r (mit R, siehe oben)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Ausnahmen: [Regel-Id, Teil des Selektors oder HTML, Kapitel oder '*', Grund]. Jede wird einzeln begründet, nie pauschal. */
const AUSNAHMEN = [
];

function npxModule(name) {
  const kandidaten = [path.join(root, 'node_modules') + '/'];
  try {
    kandidaten.push(...execSync(`ls -d ~/.npm/_npx/*/node_modules/${name} 2>/dev/null`, { encoding: 'utf8', shell: '/bin/zsh' }).trim().split('\n').filter(Boolean).map(p => p.slice(0, -name.length)));
  } catch { /* weiter */ }
  return kandidaten.filter(k => fs.existsSync(k + name));
}
function playwright() {
  for (const k of npxModule('playwright-core')) { try { return createRequire(k)('playwright-core'); } catch { /* weiter */ } }
  console.error('playwright-core nicht gefunden. Einmal holen: npx --yes playwright-core --version');
  process.exit(2);
}
function axeQuelle() {
  for (const k of npxModule('axe-core')) { const f = k + 'axe-core/axe.min.js'; if (fs.existsSync(f)) return { code: fs.readFileSync(f, 'utf8'), wo: f }; }
  console.error('axe-core nicht gefunden (gesucht in node_modules und ~/.npm/_npx/*/node_modules).\nEinmal holen: npx --yes -p axe-core@4 node -e ""   (legt axe-core in den npx-Zwischenspeicher, das Repo bleibt unverändert)');
  process.exit(2);
}

const argv = process.argv.slice(2);
const opt = n => argv.find(a => a.startsWith(`--${n}=`))?.split('=')[1];
const ausfuehrlich = argv.includes('--ausführlich') || argv.includes('--ausfuehrlich');
const alleKapitel = fs.readdirSync(path.join(root, 'lernpfad', 'kapitel')).filter(d => /^k\d\d$/.test(d)).sort();
const kapitel = argv.filter(a => /^k\d\d$/.test(a)); if (!kapitel.length) kapitel.push(...(argv.includes('--r') ? ['k04'] : alleKapitel));
const ANSICHTEN = [
  { name: '1280', viewport: { width: 1280, height: 900 }, hasTouch: false },
  { name: '1024-touch', viewport: { width: 1024, height: 768 }, hasTouch: true },
].filter(a => !opt('breite') || a.name.startsWith(opt('breite')));
const MIT_R = argv.includes('--r');
const ZUSTAENDE = ['reiter', 'journal', 'anfassen', 'menue', 'speichern', 'vorschau', 'help', 'daten', 'vorschlaege', 'unten'].filter(z => !opt('zustand') || opt('zustand').split(',').includes(z));
const SAV = process.env.ALLBUS_SAV || '/Users/yannickdiehl/Documents/Universität Marburg/Lehre/Methoden Ib B.A./Methoden1bSeminarMontag/ZA8831_v1-3-0.sav';

/** Ohne R (im Browser): rText und R so ersetzen, dass Help, Datenansicht, Vorschläge und Environment nachgestellte Daten zeigen. */
function nachstellen() {
  if (window.__nachgestellt) return; window.__nachgestellt = true;
  R.bereit = true; R.datei = R.datei || new ArrayBuffer(1); Umgebung.rDa = true; R.start = R.start || Promise.resolve(null);
  Hilfe.pakete = [{ name: 'mariposa', version: '0.9', titel: 'Survey Statistics for Teaching', geladen: true }, { name: 'dplyr', version: '1.1.4', titel: 'A Grammar of Data Manipulation', geladen: true }, { name: 'tools', version: '4.6.0', titel: 'Tools for Package Development', geladen: false }];
  Hilfe.aliase = [{ pkg: 'mariposa', alias: 'frequency', datei: 'frequency' }, { pkg: 'mariposa', alias: 'describe', datei: 'describe' }, { pkg: 'dplyr', alias: 'filter', datei: 'filter' }];
  Hilfe.bereit = true; Hilfe.ladeP = Promise.resolve();
  AC.funktionen = [{ name: 'frequency', art: 'Funktion', info: 'mariposa', pkg: 'mariposa' }, { name: 'freq_test', art: 'Funktion', info: 'mariposa', pkg: 'mariposa' }];
  AC.variablen = [{ name: 'fr01', art: 'Variable', info: 'FRAGE 1' }];
  // eslint-disable-next-line no-global-assign
  rText = async code => {
    if (code.includes('vignette(package')) return ['intro\tIntroduction to mariposa'];
    if (code.includes('.env_view')) {
      const cols = Array.from({ length: 12 }, (_, j) => `v${j + 1}`);
      return ['5246\t650', cols.join('\t'), cols.map(c => 'LABEL VON ' + c.toUpperCase()).join('\t'), ...cols.map((_, j) => Array.from({ length: 100 }, (_, i) => j === 3 && i % 7 === 0 ? 'NA' : String((i * (j + 3)) % 9)).join('\x1f'))];
    }
    if (code.includes('deparse(args')) return ['frequency(data, ..., weights = NULL, show.na = TRUE)'];
    if (code.includes('formals')) return ['data', 'weights'];
    if (code.includes('.env_df')) return [' $ sex: dbl+lbl [1:5246] 1, 2, 2'];
    if (code.includes('.env_liste')) return ['allbus\tData\t5246 obs. of 650 variables\ttbl_df\t650\t24 MB'];
    return [];
  };
}
/** Mit --r: ALLBUS laden und warten, bis R bereit ist (dauert beim ersten Mal bis zu einer Minute). */
async function mitR(page) {
  await page.setInputFiles('#datei', SAV);
  await page.waitForFunction(() => R.bereit, null, { timeout: 240000, polling: 1000 });
  await page.waitForTimeout(1500);
}
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const basis = process.env.LERNPFAD_URL || 'http://127.0.0.1:8781/lernpfad/';

const { chromium } = playwright();
const AXE = axeQuelle();
console.log(`axe-core: ${AXE.wo}`);
const browser = await chromium.launch({ channel: 'chrome', headless: true });

/** Zustände herstellen (im Browser). */
const ZUSTAND = {
  async reiter(page) {
    await page.evaluate(() => document.querySelectorAll('[id^="p-"][role=tabpanel][hidden]').forEach(e => { e.hidden = false; }));
    await page.waitForTimeout(800);
  },
  async journal(page) {
    await page.click('#tab-aufgaben');
    const knopf = page.locator('#aufgaben .ins-journal').first();
    if (await knopf.count()) await knopf.evaluate(b => b.click()); else await page.evaluate(() => document.getElementById('ap-auf').click());
    await page.waitForTimeout(300);
    // Nachgestellte R-Ausgabe: langer Text, eine Warnung, eine breite Tabelle wie bei codebook() (R startet im Test nicht).
    await page.evaluate(() => {
      const b = Journal.bloecke.find(x => x.typ === 'code');
      if (b) {
        const zeile = 'sex  ' + Array.from({ length: 14 }, (_, i) => `Spalte_${i + 1}`).join('  ');
        const tab = `<div class="mariposa-codebook"><table><thead><tr>${Array.from({ length: 12 }, (_, i) => `<th>Spalte ${i + 1}</th>`).join('')}</tr></thead><tbody><tr>${Array.from({ length: 12 }, () => '<td>sehr_langer_wert_ohne_umbruch</td>').join('')}</tr></tbody></table></div>`;
        // Dazu eine Grafik mit „Grafik als Tabelle“ (Stufe 2a), aufgeklappt, mit breiter Tabelle wie aus grafik.R.
        const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
        const gtab = `<div class="lp-grafik"><ul><li>Waagrechte Achse: Test</li><li>3 Felder untereinander: A, B, C</li></ul><table class="lp-g-tab"><caption>Ebene 1, Säulen (geom_histogram): Anzahl je Klasse</caption><thead><tr><th scope="col">Klasse: Test</th>${Array.from({ length: 14 }, (_, i) => `<th scope="col">Feld mit langem Namen ${i + 1}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">0 bis 5</th>${Array.from({ length: 14 }, (_, i) => `<td>${i}</td>`).join('')}</tr></tbody></table><p>Ebene 2, senkrechte Linie (geom_vline): bei x = 60.</p></div>`;
        Journal.aus.set(b.id, { text: `${zeile}\n${zeile}\n\u0001lp-html:1\u0001\n[1] 42`, messages: [{ kind: 'warning', text: 'Nur ein Test.' }], bilder: [png, png], html: [tab],
          grafik: { art: 'Histogramm mit senkrechter Linie, in 3 Feldern', html: gtab }, bildtext: { text: 'Test: was wo steht.', geaendert: true } });
      }
      Journal.einfuegen(Journal.bloecke.length, Journal.bloecke.at(-1)?.aufgabe ?? null, 'notiz');
      Journal.zeichnen();
      document.querySelectorAll('#arbeitsplatz .grafik-tabelle').forEach(d => { d.open = true; });
    });
    await page.waitForTimeout(600);
  },
  /* Stufe 4 (28.11.2026): die übrigen Funktionen von Lernpfad und Lernjournal. Ohne R: Help, Datenansicht, Vorschläge und
     Environment bekommen nachgestellte Daten (rText und R werden im Browser ersetzt); mit --r kommen dieselben Zustände aus echtem R. */
  async menue(page) {
    // „☰ Kapitel“ gibt es, sobald die linke Leiste fehlt (unter 1181 px oder mit offenem Journal).
    if (!(await page.locator('#kap-menue').isVisible())) await page.evaluate(() => Arbeitsplatz.offen(true));
    await page.locator('#kap-menue').evaluate(b => b.click());
    await page.waitForTimeout(500);
  },
  async speichern(page) {
    await ZUSTAND.journal(page);
    await page.evaluate(() => { document.querySelector('.j-speichern').open = true; });
    await page.waitForTimeout(300);
  },
  async vorschau(page) {
    await ZUSTAND.journal(page);
    await page.evaluate(() => { document.querySelector('[data-modus=vorschau]').click(); document.querySelector('.kuerzel').open = true; });
    await page.waitForTimeout(400);
  },
  async help(page) {
    await page.evaluate(() => Arbeitsplatz.offen(true));
    if (!MIT_R) await page.evaluate(nachstellen);
    await page.evaluate(async mitR => { kTab('hilfe'); if (mitR) await Hilfe.bereitMachen(); await Hilfe.paket('mariposa'); }, MIT_R);
    await page.waitForTimeout(MIT_R ? 2500 : 500);
  },
  async daten(page) {
    await page.evaluate(() => Arbeitsplatz.offen(true));
    if (!MIT_R) await page.evaluate(nachstellen);
    await page.evaluate(() => Umgebung.view('allbus'));
    await page.waitForTimeout(MIT_R ? 3000 : 500);
  },
  async vorschlaege(page) {
    await ZUSTAND.journal(page);
    if (!MIT_R) await page.evaluate(nachstellen);
    await page.evaluate(async () => {
      const ta = document.querySelector('#j-inhalt .jc:not(.start) textarea') || document.getElementById('k-text');
      ta.focus(); ta.value += '\nfre'; ta.setSelectionRange(ta.value.length, ta.value.length); ta.dispatchEvent(new Event('input', { bubbles: true }));
      await AC.zeigen(ta, true);
    });
    await page.waitForTimeout(MIT_R ? 1500 : 500);
  },
  async unten(page) {
    // Konsole mit Protokoll, Environment (Liste mit aufgeklapptem Datensatz), History, Plots und Help zugleich sichtbar.
    await page.evaluate(() => Arbeitsplatz.offen(true));
    if (!MIT_R) await page.evaluate(nachstellen);
    await page.evaluate(async () => {
      Konsole.info('Test: <code>x &lt;- 1</code>', false);
      Umgebung.merken('allbus %>% frequency(sex)'); Umgebung.merken('x <- 1');
      if (!R.w) {
        Umgebung.objekte = [{ name: 'allbus', teil: 'Data', wert: '5246 obs. of 650 variables', klasse: 'tbl_df', laenge: '650', groesse: '24 MB' }, { name: 'x', teil: 'Values', wert: 'num 1', klasse: 'numeric', laenge: '1', groesse: '56 B' }];
        Umgebung.strCache = { allbus: '<div class="rs-spalte"><span class="rs-sp">$ sex</span><span class="rs-typ">: dbl+lbl [1:5246] 1, 2, 2</span></div><div class="rs-label">GESCHLECHT</div>' };
      }
      Umgebung.offen.add('allbus'); await Umgebung.malen(); Umgebung.history();
      const c = document.createElement('canvas'); c.width = 70; c.height = 42; c.getContext('2d').fillRect(5, 5, 30, 30);
      Konsole.plotInfo.push({ grafik: { art: 'Säulendiagramm', html: '<table class="lp-g-tab"><caption>Test</caption><thead><tr><th scope="col">Kategorie</th><th scope="col">Anzahl</th></tr></thead><tbody><tr><th scope="row">a</th><td>1</td></tr></tbody></table>' }, i: 0, n: 1 });
      Konsole.plots.push(await createImageBitmap(c)); Konsole.plotNr = 0; Konsole.plotZeigen();
      // Alle fünf Tafeln zugleich: Damit sie sich im fest hohen unteren Bereich nicht überlappen (sonst meldet axe verdeckte Ziele,
      // die es mit nur einer sichtbaren Tafel nicht gibt), stehen sie für die Prüfung untereinander in einem scrollbaren Bereich.
      document.head.insertAdjacentHTML('beforeend', '<style>.unten{overflow:auto!important}.unten>[role=tabpanel]{flex:none!important;height:auto!important;max-height:none!important}</style>');
      document.querySelectorAll('.unten [role=tabpanel][hidden]').forEach(p => { p.hidden = false; });
      document.getElementById('arbeitsplatz').classList.remove('unten-zu');
      document.querySelector('#plot-tabelle .grafik-tabelle')?.setAttribute('open', '');
    });
    await page.waitForTimeout(500);
  },
  async anfassen(page) {
    await page.click('#tab-aufgaben');
    const knopf = page.locator('#aufgaben .mehr-knopf[data-art=warum]');
    const n = await knopf.count();
    // Am liebsten ein ausgebautes Fenster mit Bild (breit), sonst das erste „?“.
    let gewaehlt = -1;
    for (let i = 0; i < n && gewaehlt < 0; i++) {
      await knopf.nth(i).evaluate(b => b.click()); await page.waitForTimeout(250);
      if (await page.evaluate(() => document.getElementById('mehr').classList.contains('breit'))) gewaehlt = i;
      else await page.evaluate(() => document.querySelector('#mehr .zu').click());
    }
    if (gewaehlt < 0 && n) await knopf.first().evaluate(b => b.click());
    await page.evaluate(() => { const p = [...document.querySelectorAll('#aufgaben .af .af-pruefen .knopf')].find(b => b.textContent === 'Prüfen'); p?.click(); });
    await page.waitForTimeout(700);
  },
};

let verstoesse = 0;
const gesamt = {};
/** axe auf der Seite (oder einem eigenen Dokument) laufen lassen und Verstöße außerhalb von AUSNAHMEN melden. */
async function pruefen(page, k, wo, fehler = []) {
  await page.addScriptTag({ content: AXE.code });
  const r = await page.evaluate(async tags => {
    const x = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
    return x.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ ziel: n.target.join(' '), html: n.html.slice(0, 200), warum: (n.failureSummary || '').replace(/\s+/g, ' ').slice(0, 220) })) }));
  }, TAGS);
  const offen = [];
  for (const v of r) {
    const rest = v.nodes.filter(n => !AUSNAHMEN.some(([id, teil, kk]) => id === v.id && (kk === '*' || kk === k) && (n.ziel.includes(teil) || n.html.includes(teil))));
    if (rest.length) offen.push({ ...v, nodes: rest });
  }
  const n = offen.reduce((s, v) => s + v.nodes.length, 0);
  verstoesse += n + fehler.length;
  console.log(`${wo}: ${n ? offen.map(v => `${v.id}(${v.impact},${v.nodes.length})`).join(' ') : 'ok'}${fehler.length ? ` — Seitenfehler: ${fehler.join(' | ')}` : ''}`);
  for (const v of offen) {
    gesamt[v.id] ??= { impact: v.impact, n: 0, wo: new Set(), bsp: v.nodes[0] };
    gesamt[v.id].n += v.nodes.length; gesamt[v.id].wo.add(wo);
    for (const nd of ausfuehrlich ? v.nodes : v.nodes.slice(0, 2)) console.log(`    ${v.id}: ${nd.ziel} :: ${nd.html.slice(0, 140)} :: ${nd.warum}`);
  }
  fehler.length = 0;
}
async function oeffnen(ctx, k) {
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', e => fehler.push(e.message.slice(0, 200)));
  if (!MIT_R) await page.route(/webr\.r-wasm|r-universe|repo\.r-wasm/, r => r.abort());
  await page.goto(`${basis}${k}/?t=${Date.now()}`);
  await page.waitForSelector('section.aufgabe');
  await page.waitForTimeout(1200);
  return { page, fehler };
}
const R_ZUSTAENDE = ['help', 'vorschlaege', 'unten', 'daten'];
let zahlZustaende = ZUSTAENDE.length;
for (const k of kapitel) {
  for (const a of ANSICHTEN) {
    if (MIT_R) {
      // Mit R: eine Seite je Kapitel und Ansicht, ALLBUS einmal laden, dann die Zustände, die R brauchen, nacheinander.
      const ctx = await browser.newContext({ viewport: a.viewport, hasTouch: a.hasTouch, deviceScaleFactor: 1 });
      const { page, fehler } = await oeffnen(ctx, k);
      await mitR(page);
      const zs = R_ZUSTAENDE.filter(z => ZUSTAENDE.includes(z)); zahlZustaende = zs.length + 1;
      for (const z of zs) {
        await ZUSTAND[z](page);
        await pruefen(page, k, `${k} ${a.name} ${z} (mit R)`, fehler);
        await page.keyboard.press('Escape').catch(() => {});
        await page.evaluate(() => { AC.zu(); if (!document.getElementById('viewer').hidden) document.querySelector('#viewer .zu').click(); });
      }
      // Eine echte Hilfeseite (Rd2HTML) als eigenes Dokument: Überschriften, Tabellen, Links, Sprache.
      const doc = await page.evaluate(async () => { await Hilfe.thema('frequency', 'mariposa'); await new Promise(r => setTimeout(r, 1500)); return document.querySelector('#h-inhalt iframe')?.srcdoc || ''; });
      const hp = await ctx.newPage(); await hp.setContent(doc || '<p>leer</p>');
      await pruefen(hp, k, `${k} ${a.name} Hilfeseite frequency (eigenes Dokument)`, doc ? [] : ['keine Hilfeseite']);
      await ctx.close();
      continue;
    }
    for (const z of ZUSTAENDE) {
      const ctx = await browser.newContext({ viewport: a.viewport, hasTouch: a.hasTouch, deviceScaleFactor: 1 });
      const { page, fehler } = await oeffnen(ctx, k);
      await ZUSTAND[z](page);
      await pruefen(page, k, `${k} ${a.name} ${z}`, fehler);
      await ctx.close();
    }
  }
}
await browser.close();
if (Object.keys(gesamt).length) {
  console.log('\nGESAMT');
  for (const [id, v] of Object.entries(gesamt)) console.log(`${id} [${v.impact}] ${v.n} Knoten an ${v.wo.size} Stellen — z. B. ${v.bsp.ziel} :: ${v.bsp.html.slice(0, 120)}`);
}
console.log(`\n${verstoesse ? `${verstoesse} Verstöße bzw. Seitenfehler` : 'Keine Verstöße'} (${kapitel.length} Kapitel × ${ANSICHTEN.length} Ansichten × ${zahlZustaende} Zustände${MIT_R ? ', mit R' : ''}).`);
process.exit(verstoesse ? 1 : 0);
