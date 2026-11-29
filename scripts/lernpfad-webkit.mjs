// Safari/iPad-Durchgang des Lernpfads mit Playwright-WebKit (Stufe 3 Barrierefreiheit, 28.11.2026).
// WebKit unter macOS ist nicht iOS-Safari: Speichergrenzen, Bildschirmtastatur, VoiceOver-Gesten und echtes Scrollen per Finger
// lassen sich hier nicht nachstellen. Geprüft wird, was die Engine WebKit-spezifisch anders machen könnte (CSS, Events, inert,
// foreignObject, details, Fokus, Touch-Tippen), mit iPad-Profilen (Safari-User-Agent, Touch, isMobile):
//   hoch   iPad Pro 11 hochkant (834 × 1194)    quer   iPad Pro 11 quer (1194 × 834)    820    iPad Air hochkant (820 × 1180)
// Schnell (ohne --r), je Kapitel und Profil:
//   Seite lädt ohne Seiten- und Konsolenfehler; scrollWidth = Breite (Start, jeder Reiter, Journal offen)
//   Reiter per Fingertipp und per Pfeiltasten; „?“-Fenster per Tipp (✕) und per Tastatur (Enter, Escape) mit Fokus zurück
//   Lernjournal als Dialog (unter 1280 px): per Tipp und per Tastatur öffnen/schließen, Fokus hinein und zurück, Seite inert,
//     Tab landet nie in der verdeckten Seite
//   Code-Editor (nur Profil quer): 16 px in Feld, Hervorhebung und Zeilennummern, deckungsgleich (Screenshot), Tippen, Escape→Tab
//   „→ Journal“ per Tipp und wieder zu: Fokus zurück auf den Knopf (Safari fokussiert Knöpfe beim Tippen nicht von selbst)
//   Tippziele: was 44 px Mindesthöhe verlangt, ist auf Touch so hoch (WebKit übergeht min-height bei select)
//   native Schieber im SVG (foreignObject): Lage des Felds = Lage des Griffs, Pfeiltaste und stepUp (VoiceOver) ändern aria-valuetext
//   Ziehen per Finger (erzeugte Zeigerereignisse vom Typ touch): Wert ändert sich, touch-action pan-y am SVG bzw. none am Griff
//   Tastatur: Safari erreicht mit Tab nur Formularfelder; das Skript nimmt Option+Tab wie „Tab hebt alle Objekte hervor“
//   erstes „Prüfen“ per Tipp gibt eine Meldung; axe-core (WCAG 2.0/2.1 A/AA, 2.2 AA) in den drei Zuständen aus lernpfad-barrierefrei.mjs
// Mit --r (dauert Minuten je Kapitel, nur Profil quer): ALLBUS laden (ALLBUS_SAV oder Pfad aus regeln.md), Zeit bis „R bereit“;
//   je Kapitel die erste Vorlage mit frequency(), mit codebook() und mit Grafik ins Journal holen und zweimal ausführen;
//   Ansage „Ausgabe fertig …“, Alt+Umschalt+O zur Ausgabe, „Grafik als Tabelle“; ein Fehlerfall (unbekannte Variable).
//   Ohne Angabe von Kapiteln: K02 (codebook), K04 (frequency, Histogramm), K09 (Boxplot).
// Voraussetzung: dist/ wird ausgeliefert (cd dist && python3 -m http.server 8781 --bind 127.0.0.1; andere Adresse über LERNPFAD_URL),
//   vorher node scripts/build-lernpfad.mjs;
//   Playwright-WebKit einmal holen: npx --yes playwright-core install webkit
// Aufruf: node scripts/lernpfad-webkit.mjs [k01 … k11] [--r] [--profil=quer] [--ohne-axe] [--bilder=/private/tmp/claude-501]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function npxModule(name) {
  const kandidaten = [path.join(root, 'node_modules') + '/'];
  try {
    kandidaten.push(...execSync(`ls -d ~/.npm/_npx/*/node_modules/${name} 2>/dev/null`, { encoding: 'utf8', shell: '/bin/zsh' }).trim().split('\n').filter(Boolean).map(p => p.slice(0, -name.length)));
  } catch { /* weiter */ }
  return kandidaten.filter(k => fs.existsSync(k + name));
}
function playwright() {
  for (const k of npxModule('playwright-core')) { try { const pw = createRequire(k)('playwright-core'); if (pw.webkit && pw.devices) return pw; } catch { /* weiter */ } }
  console.error('playwright-core nicht gefunden. Einmal holen: npx --yes playwright-core install webkit');
  process.exit(2);
}
function axeQuelle() {
  for (const k of npxModule('axe-core')) { const f = k + 'axe-core/axe.min.js'; if (fs.existsSync(f)) return { code: fs.readFileSync(f, 'utf8'), wo: f }; }
  console.error('axe-core nicht gefunden. Einmal holen: npx --yes -p axe-core@4 node -e ""');
  process.exit(2);
}

const argv = process.argv.slice(2);
const opt = n => argv.find(a => a.startsWith(`--${n}=`))?.split('=')[1];
const mitR = argv.includes('--r');
const ohneAxe = argv.includes('--ohne-axe');
const BILDER = opt('bilder') || '/private/tmp/claude-501';
fs.mkdirSync(BILDER, { recursive: true });
const alleKapitel = fs.readdirSync(path.join(root, 'lernpfad', 'kapitel')).filter(d => /^k\d\d$/.test(d)).sort();
const kapitel = argv.filter(a => /^k\d\d$/.test(a)); if (!kapitel.length) kapitel.push(...(mitR ? ['k02', 'k04', 'k09'] : alleKapitel));
const basis = process.env.LERNPFAD_URL || 'http://127.0.0.1:8781/lernpfad/';
const SAV = process.env.ALLBUS_SAV || '/Users/yannickdiehl/Documents/Universität Marburg/Lehre/Methoden Ib B.A./Methoden1bSeminarMontag/ZA8831_v1-3-0.sav';

const { webkit, devices } = playwright();
const ipad = devices['iPad Pro 11'];
const PROFILE = {
  hoch: { ...ipad, deviceScaleFactor: 1 },
  quer: { ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 },
  820: { ...ipad, viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1 },
};
const profile = (opt('profil') ? opt('profil').split(',') : mitR ? ['quer'] : Object.keys(PROFILE)).filter(p => PROFILE[p]);
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const AXE = ohneAxe ? null : axeQuelle();

const browser = await webkit.launch({ headless: true });
console.log(`WebKit ${browser.version()}${AXE ? `, axe-core: ${AXE.wo}` : ''}; Profile: ${profile.join(', ')}${mitR ? '; mit R' : ''}`);
let fehlerGesamt = 0;
let pruefungen = 0;
const ok = (b, t) => { pruefungen++; if (!b) { fehlerGesamt++; console.log(`  FEHLER ${t}`); } else if (argv.includes('--ausführlich') || argv.includes('--ausfuehrlich')) console.log(`  ok ${t}`); return b; };

/** Eine Seite im Profil; Fehler (Seite und Konsole) werden gesammelt. Ohne R werden webR und die Paketquellen gar nicht geladen. */
async function seite(k, prof, { r = false } = {}) {
  const ctx = await browser.newContext({ ...PROFILE[prof] });
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', e => fehler.push('Seite: ' + e.message.slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error' && !/webr|r-universe|r-wasm|Failed to load resource/i.test(m.text())) fehler.push('Konsole: ' + m.text().slice(0, 200)); });
  if (!r) await page.route(/webr\.r-wasm|r-universe|repo\.r-wasm/, x => x.abort());
  await page.goto(`${basis}${k}/?t=${Date.now()}`);
  await page.waitForSelector('section.aufgabe', { timeout: 30000 });
  await page.waitForTimeout(1200);
  return { ctx, page, fehler };
}
const breite = page => page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bw: document.body.scrollWidth }));
async function ohneUeberbreite(page, wo) {
  const b = await breite(page);
  ok(b.sw <= b.cw && b.bw <= b.cw, `${wo}: scrollWidth ${b.sw}/${b.bw} > ${b.cw}`);
}
// Safari springt mit Tab nur zwischen Formularfeldern (Voreinstellung); Option+Tab erreicht wie „Tab hebt alle Objekte hervor“ auch Knöpfe und Links.
const TAB = 'Alt+Tab';
/** Schließt das Journal per Fingertipp über den sichtbaren Knopf (unter 1280 px „← Zur Aufgabe“, sonst ✕). */
async function journalZuTipp(page) {
  const z = page.locator('#ap-zurueck:visible, #ap-zu:visible').first();
  await z.tap();
}
const aktiv = page => page.evaluate(() => {
  const e = document.activeElement;
  return { id: e?.id || '', tag: e?.tagName || '', cls: String(e?.className?.baseVal ?? e?.className ?? ''), text: (e?.getAttribute?.('aria-label') || e?.textContent || '').trim().slice(0, 50),
    imAp: !!e?.closest?.('#arbeitsplatz'), imMehr: !!e?.closest?.('#mehr'), inert: !!e?.closest?.('[inert]') };
});

/* ---------------- Reiter ---------------- */
async function reiter(page, k, prof) {
  const ids = await page.$$eval('.reiter [role=tab]:not([hidden])', t => t.map(x => x.id));
  for (const id of ids) {
    await page.locator('#' + id).tap();
    await page.waitForTimeout(250);
    const z = await page.evaluate(id => { const t = document.getElementById(id); const p = document.getElementById(t.getAttribute('aria-controls')); return { sel: t.getAttribute('aria-selected'), sicht: !!p && !p.hidden && p.getClientRects().length > 0 }; }, id);
    ok(z.sel === 'true' && z.sicht, `${k} ${prof}: Reiter ${id} per Tipp (aria-selected ${z.sel}, Tafel sichtbar ${z.sicht})`);
    await ohneUeberbreite(page, `${k} ${prof} Reiter ${id}`);
  }
  // Tastatur: auf dem ersten Reiter, Pfeil rechts wählt den nächsten, Ende den letzten, Pos1 wieder den ersten.
  await page.locator('#' + ids[0]).tap();
  await page.locator('#' + ids[0]).focus();
  await page.keyboard.press('ArrowRight');
  let a = await aktiv(page);
  ok(a.id === ids[1] && await page.getAttribute('#' + ids[1], 'aria-selected') === 'true', `${k} ${prof}: Pfeil rechts → ${ids[1]} (Fokus ${a.id})`);
  await page.keyboard.press('End'); a = await aktiv(page);
  ok(a.id === ids.at(-1), `${k} ${prof}: Ende → ${ids.at(-1)} (Fokus ${a.id})`);
  await page.keyboard.press('Home'); a = await aktiv(page);
  ok(a.id === ids[0] && await page.getAttribute('#' + ids[0], 'aria-selected') === 'true', `${k} ${prof}: Pos1 → ${ids[0]} (Fokus ${a.id})`);
  // Tab führt aus der Reiterleiste in die Tafel (roving tabindex: nur ein Reiter in der Tab-Folge).
  await page.keyboard.press('Tab'); a = await aktiv(page);
  ok(!/^tab-/.test(a.id), `${k} ${prof}: Tab verlässt die Reiterleiste (Fokus ${a.tag}#${a.id})`);
}

/* ---------------- „?“-Fenster ---------------- */
async function fragezeichen(page, k, prof) {
  await page.click('#tab-aufgaben');
  const knopf = page.locator('#p-aufgaben .mehr-knopf[data-art=warum]').first();
  if (!(await knopf.count())) { console.log(`  ${k} ${prof}: kein „?“-Knopf`); return; }
  await knopf.scrollIntoViewIfNeeded();
  await knopf.tap(); await page.waitForTimeout(300);
  let z = await page.evaluate(() => ({ offen: !document.getElementById('mehr').hidden, exp: document.querySelector('.mehr-knopf[aria-expanded=true]') !== null }));
  let a = await aktiv(page);
  ok(z.offen && z.exp && a.imMehr, `${k} ${prof}: „?“ per Tipp offen, Fokus im Fenster (${JSON.stringify(z)}, ${a.tag}#${a.id})`);
  await ohneUeberbreite(page, `${k} ${prof} „?“ offen`);
  await page.locator('#mehr .zu').tap(); await page.waitForTimeout(250);
  z = await page.evaluate(() => ({ zu: document.getElementById('mehr').hidden }));
  a = await aktiv(page);
  ok(z.zu && a.cls.includes('mehr-knopf'), `${k} ${prof}: „?“ per Tipp auf ✕ zu, Fokus zurück (${a.cls}: ${a.text})`);
  // Tastatur
  await knopf.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  a = await aktiv(page);
  ok(await page.evaluate(() => !document.getElementById('mehr').hidden) && a.imMehr, `${k} ${prof}: „?“ per Enter offen, Fokus im Fenster`);
  // In „?“-Fenstern mit Stufen: details/summary per Tastatur auf- und zuklappen.
  const sum = page.locator('#mehr details summary').first();
  if (await sum.count()) {
    await sum.focus(); const vor = await sum.evaluate(s => s.parentElement.open);
    await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    ok(await sum.evaluate(s => s.parentElement.open) !== vor, `${k} ${prof}: details im „?“-Fenster per Enter umgeschaltet`);
  }
  await page.keyboard.press('Escape'); await page.waitForTimeout(250);
  a = await aktiv(page);
  ok(await page.evaluate(() => document.getElementById('mehr').hidden) && a.cls.includes('mehr-knopf'), `${k} ${prof}: „?“ per Escape zu, Fokus zurück (${a.tag} ${a.cls})`);
}

/* ---------------- Lernjournal als Dialog ---------------- */
async function journal(page, k, prof) {
  const zustand = () => page.evaluate(() => {
    const ap = document.getElementById('arbeitsplatz');
    return { offen: !ap.hidden && ap.getClientRects().length > 0, rolle: ap.getAttribute('role'), inert: document.getElementById('inhalt').inert, inertGeht: 'inert' in HTMLElement.prototype,
      exp: document.getElementById('ap-auf').getAttribute('aria-expanded') };
  });
  await page.click('#tab-aufgaben');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('#ap-auf').tap(); await page.waitForTimeout(400);
  let z = await zustand(), a = await aktiv(page);
  ok(z.offen && z.rolle === 'dialog' && z.inert && z.inertGeht && z.exp === 'true' && a.imAp, `${k} ${prof}: Journal per Tipp als Dialog offen, Seite inert, Fokus im Journal (${JSON.stringify(z)}, Fokus ${a.tag}#${a.id})`);
  await ohneUeberbreite(page, `${k} ${prof} Journal offen`);
  // Tab-Runde: der Fokus darf nie in der verdeckten (inerten) Seite landen.
  const besucht = new Set(); let inInert = 0;
  for (let i = 0; i < 45; i++) { await page.keyboard.press(TAB); const b = await aktiv(page); if (b.inert) inInert++; besucht.add(b.imAp ? 'journal' : b.id || b.tag); }
  ok(inInert === 0, `${k} ${prof}: Tab landet nie in der inerten Seite (${inInert}×; besucht ${[...besucht].slice(0, 8).join(', ')})`);
  // „← Zur Aufgabe“ (bzw. ✕) per Fingertipp schließt.
  await journalZuTipp(page); await page.waitForTimeout(300);
  z = await zustand(); a = await aktiv(page);
  ok(!z.offen && !z.inert && a.id === 'ap-auf', `${k} ${prof}: Journal per Tipp zu, Seite wieder frei, Fokus auf #ap-auf (${a.tag}#${a.id})`);
  // Tastatur: Enter öffnet, Escape schließt, Fokus zurück
  await page.locator('#ap-auf').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  z = await zustand(); a = await aktiv(page);
  ok(z.offen && a.imAp, `${k} ${prof}: Journal per Enter offen, Fokus im Journal (${a.tag}#${a.id})`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  z = await zustand(); a = await aktiv(page);
  ok(!z.offen && a.id === 'ap-auf', `${k} ${prof}: Journal per Escape zu, Fokus auf #ap-auf (${a.tag}#${a.id})`);
  // „→ Journal“ einer Vorlage per Tastatur: Fokus kehrt zum Knopf zurück
  const ins = page.locator('#p-aufgaben .ins-journal').first();
  if (await ins.count()) {
    await ins.scrollIntoViewIfNeeded(); await ins.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
    z = await zustand();
    ok(z.offen, `${k} ${prof}: „→ Journal“ per Enter öffnet das Journal`);
    // Escape im Editor schließt das Journal nicht (erst raus aus dem Feld)
    await page.evaluate(() => document.querySelector('#arbeitsplatz .jc textarea')?.focus());
    await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    z = await zustand();
    ok(z.offen, `${k} ${prof}: Escape im Editor lässt das Journal offen`);
    await page.keyboard.press('Tab'); a = await aktiv(page); // einfaches Tab wie in Safari ohne Zusatzeinstellung
    ok(a.tag !== 'TEXTAREA', `${k} ${prof}: Escape, dann Tab verlässt den Editor (Fokus ${a.tag} ${a.text})`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    z = await zustand(); a = await aktiv(page);
    ok(!z.offen && a.cls.includes('ins-journal'), `${k} ${prof}: Escape schließt, Fokus zurück auf „→ Journal“ (${a.tag} ${a.cls})`);
    // Dasselbe per Fingertipp: Safari fokussiert Knöpfe beim Tippen nicht von selbst (ohne Ausgleich in engine.js landete der Fokus auf <main>)
    await page.evaluate(() => document.getElementById('inhalt').focus());
    await ins.tap(); await page.waitForTimeout(400);
    await journalZuTipp(page); await page.waitForTimeout(300);
    a = await aktiv(page);
    ok(a.cls.includes('ins-journal'), `${k} ${prof}: „→ Journal“ und „← Zur Aufgabe“ per Tipp: Fokus zurück auf „→ Journal“ (${a.tag}#${a.id} ${a.cls})`);
  }
}

/* ---------------- Code-Editor (16 px, deckungsgleich, Tippen) ---------------- */
async function editorPruefen(page, k, prof) {
  await page.locator('#ap-auf').tap(); await page.waitForTimeout(300);
  if (!(await page.locator('#arbeitsplatz .jc textarea').count())) {
    const ins = page.locator('#p-aufgaben .ins-journal').first();
    if (!(await ins.count())) { console.log(`  ${k} ${prof}: kein Code-Block für den Editor-Test`); return; }
    await journalZuTipp(page); await ins.scrollIntoViewIfNeeded(); await ins.tap(); await page.waitForTimeout(500);
  }
  const ta = page.locator('#arbeitsplatz .jc textarea').first();
  await ta.scrollIntoViewIfNeeded();
  const m = await ta.evaluate(t => {
    const back = t.parentElement.querySelector('.wk-back'), nr = t.closest('.wk-editor').querySelector('.wk-nr');
    const s = getComputedStyle(t), b = getComputedStyle(back), n = getComputedStyle(nr);
    const r1 = t.getBoundingClientRect(), r2 = back.getBoundingClientRect();
    const eig = ['fontSize', 'fontFamily', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'whiteSpace', 'tabSize', 'fontVariantLigatures', 'wordSpacing'];
    return { ta: s.fontSize, back: b.fontSize, nr: n.fontSize, unterschiede: eig.filter(e => s[e] !== b[e]).map(e => `${e}: ${s[e]} / ${b[e]}`),
      lage: [Math.round(r1.left - r2.left), Math.round(r1.top - r2.top), Math.round(r1.width - r2.width)], zeilenTa: t.scrollHeight, zeilenBack: back.scrollHeight };
  });
  ok(m.ta === '16px' && m.back === '16px' && m.nr === '16px', `${k} ${prof}: Editor 16 px auf Touch (Feld ${m.ta}, Hervorhebung ${m.back}, Nummern ${m.nr})`);
  ok(!m.unterschiede.length && m.lage.every(v => Math.abs(v) <= 1), `${k} ${prof}: Feld und Hervorhebung deckungsgleich (${m.unterschiede.join('; ') || 'Schrift gleich'}; Versatz ${m.lage})`);
  // Tippen per Tastatur ans Ende; Hervorhebung zieht mit
  await ta.focus(); await page.keyboard.press('End');
  await ta.evaluate(t => { t.selectionStart = t.selectionEnd = t.value.length; });
  await page.keyboard.type('\n# Test WebKit');
  const t2 = await ta.evaluate(t => ({ v: t.value.endsWith('# Test WebKit'), b: t.parentElement.querySelector('.wk-back').textContent.includes('# Test WebKit'), h: [t.scrollHeight, t.parentElement.querySelector('.wk-back').scrollHeight] }));
  ok(t2.v && t2.b && Math.abs(t2.h[0] - t2.h[1]) <= 2, `${k} ${prof}: Tippen kommt an, Hervorhebung zieht mit (Höhe Feld/Hervorhebung ${t2.h})`);
  await page.locator('#arbeitsplatz .jc .wk-editor').first().screenshot({ path: `${BILDER}/${k}-webkit-editor-${prof}.png` });
  // Alt+Umschalt+O ohne Ausgabe: Ansage „Noch keine Ausgabe“
  await page.keyboard.press('Alt+Shift+KeyO'); await page.waitForTimeout(300);
  ok(/Noch keine Ausgabe/.test(await page.textContent('#ansage')), `${k} ${prof}: Alt+Umschalt+O ohne Ausgabe wird angesagt`);
  await page.keyboard.press('Escape'); await page.keyboard.press('Tab');
  ok((await aktiv(page)).tag !== 'TEXTAREA', `${k} ${prof}: Escape→Tab verlässt das Feld`);
  // aufräumen: Block wieder entfernen, Journal zu
  await page.evaluate(() => { localStorage.clear(); });
  await journalZuTipp(page).catch(() => {});
}

/* ---------------- Teile zum Anfassen: native Schieber und erstes „Prüfen“ ---------------- */
async function anfassen(page, k, prof) {
  await page.click('#tab-aufgaben');
  // Alle Tafeln zeigen, damit auch Übungen mit nativen Schiebern geprüft werden
  await page.evaluate(() => document.querySelectorAll('[id^="p-"][role=tabpanel][hidden]').forEach(e => { e.hidden = false; }));
  await page.waitForTimeout(400);
  // Tippziele: WebKit übergeht min-height bei nativen Auswahllisten (select). Gemeldet wird jedes Element, dessen CSS 44 px
  // Mindesthöhe verlangt, das aber niedriger gezeichnet wird, und jede sichtbare Auswahlliste unter 44 px.
  const klein = await page.evaluate(() => [...document.querySelectorAll('button, select, summary, a, input, label, [role=tab]')]
    .filter(e => e.getClientRects().length && !e.closest('foreignObject, [hidden], .sr-only'))
    .map(e => ({ e, h: e.getBoundingClientRect().height, mh: parseFloat(getComputedStyle(e).minHeight) || 0 }))
    .filter(x => x.h > 0 && x.h < 43.5 && (x.mh >= 44 || x.e.tagName === 'SELECT'))
    .map(x => `${x.e.tagName.toLowerCase()}.${String(x.e.className).split(' ')[0]} „${(x.e.getAttribute('aria-label') || x.e.textContent || '').trim().slice(0, 25)}“ ${Math.round(x.h)} px`));
  ok(!klein.length, `${k} ${prof}: Tippziele mit 44 px Soll niedriger gezeichnet: ${[...new Set(klein)].slice(0, 5).join('; ')}`);
  const felder = page.locator('.af-nativ input');
  const n = await felder.count();
  let geprueft = 0;
  for (let i = 0; i < n; i++) {
    const f = felder.nth(i);
    const lage = await f.evaluate(inp => {
      const fo = inp.closest('foreignObject'); const svg = fo.ownerSVGElement;
      const ri = inp.getBoundingClientRect();
      // Soll: Mitte des foreignObject in Bildschirmkoordinaten (über die Matrix des SVG, unabhängig davon, wie WebKit das HTML darin legt)
      const m = fo.getScreenCTM(); const x = fo.x.baseVal.value + fo.width.baseVal.value / 2, y = fo.y.baseVal.value + fo.height.baseVal.value / 2;
      const p = new DOMPoint(x, y).matrixTransform(m);
      return { dx: Math.round(ri.left + ri.width / 2 - (p.x - scrollX * 0)), dy: Math.round(ri.top + ri.height / 2 - p.y), w: Math.round(ri.width), h: Math.round(ri.height), sichtbar: svg.getClientRects().length > 0, tab: inp.tabIndex, label: inp.getAttribute('aria-label') };
    });
    if (!lage.sichtbar) continue;
    ok(Math.abs(lage.dx) <= 3 && Math.abs(lage.dy) <= 3 && lage.w > 0, `${k} ${prof}: natives Feld „${lage.label}“ liegt auf dem Griff (Versatz ${lage.dx}/${lage.dy}, ${lage.w}×${lage.h})`);
    if (geprueft >= 2 || await f.isDisabled()) continue;
    // Tastatur: Fokus (wie Tab), Pfeil hoch → Wert und aria-valuetext ändern sich
    await f.focus();
    const vor = await f.evaluate(inp => [inp.value, inp.getAttribute('aria-valuetext')]);
    await page.keyboard.press('ArrowUp'); await page.waitForTimeout(120);
    let nach = await f.evaluate(inp => [inp.value, inp.getAttribute('aria-valuetext'), document.activeElement === inp]);
    if (nach[1] === vor[1]) { await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(120); nach = await f.evaluate(inp => [inp.value, inp.getAttribute('aria-valuetext'), document.activeElement === inp]); }
    // Der native Wert rastet auf das VoiceOver-Raster (step) ein und kann darum gleich bleiben; maßgeblich ist die Ansage.
    ok(nach[1] !== vor[1] && nach[2], `${k} ${prof}: „${lage.label}“ per Pfeiltaste ${vor[0]} → ${nach[0]}; Ansage „${(nach[1] || '').slice(0, 70)}“; Fokus bleibt ${nach[2]}`);
    // VoiceOver verstellt das native Feld über seinen Wert (increment): input-Ereignis wie bei Wischen hoch
    const vo = await f.evaluate(inp => { const v0 = inp.getAttribute('aria-valuetext'); inp.stepUp(); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); return v0; });
    await page.waitForTimeout(150);
    const vo2 = await f.getAttribute('aria-valuetext');
    ok(vo2 !== vo, `${k} ${prof}: „${lage.label}“ per stepUp (wie VoiceOver-Wischen) → „${(vo2 || '').slice(0, 60)}“`);
    geprueft++;
  }
  if (n) console.log(`  ${k} ${prof}: ${n} native Schieber im SVG, ${geprueft} per Tastatur verstellt`);
  // Ziehen mit dem Finger: Zeigerereignisse vom Typ „touch“ (WebKit kann über Playwright nur tippen, nicht wischen; die Ereignisse
  // werden darum im Browser erzeugt). Geprüft: Wert ändert sich, touch-action verhindert das Mitscrollen (am SVG oder am Ziel).
  const ziele = await page.evaluate(() => [...document.querySelectorAll('.af-ziel, .af-zeichenflaeche, .k6-treffer:not(.k6-tipp *), .k9-griff-ziel')]
    .filter(e => e.getClientRects().length && e.ownerSVGElement?.getClientRects().length).map((e, i) => { e.dataset.wkZiel = i; return { i, klasse: e.getAttribute('class') }; }));
  const gezogen = new Set();
  for (const z of ziele) {
    if (gezogen.has(z.klasse)) continue; gezogen.add(z.klasse);
    const sel = `[data-wk-ziel="${z.i}"]`;
    await page.locator(sel).scrollIntoViewIfNeeded();
    const r = await page.evaluate(sel => {
      const el = document.querySelector(sel), svg = el.ownerSVGElement;
      const ta = [getComputedStyle(el).touchAction, getComputedStyle(svg).touchAction];
      const wert = () => [...svg.querySelectorAll('.af-nativ input')].map(i => i.value).join(',') + '|' + svg.querySelectorAll('.af-skizze').length;
      const vor = wert(), y0 = scrollY;
      const b = el.getBoundingClientRect();
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const opt = (x, y, art) => ({ pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, buttons: art === 'pointerup' ? 0 : 1, pressure: art === 'pointerup' ? 0 : 0.5 });
      const waag = el.classList.contains('af-ziel') || el.classList.contains('af-zeichenflaeche');
      const punkte = [[cx, cy], ...[1, 2, 3, 4, 5].map(s => waag ? [cx - b.width * 0.08 * s, cy - (el.classList.contains('af-zeichenflaeche') ? b.height * 0.06 * s : 0)] : [cx + 6 * s, cy - 9 * s])];
      // Erzeugte Zeiger sind für den Browser nicht „aktiv“: setPointerCapture würfe NotFoundError. Für den Test darum abfangen
      // (echte Finger haben aktive Zeiger); die Bewegungen gehen ohnehin an das Ziel.
      const orig = Element.prototype.setPointerCapture;
      Element.prototype.setPointerCapture = function (id) { try { orig.call(this, id); } catch { /* erzeugter Zeiger */ } };
      try {
        el.dispatchEvent(new PointerEvent('pointerdown', opt(...punkte[0], 'pointerdown')));
        for (const [x, y] of punkte.slice(1)) el.dispatchEvent(new PointerEvent('pointermove', opt(x, y, 'pointermove')));
        el.dispatchEvent(new PointerEvent('pointerup', opt(...punkte.at(-1), 'pointerup')));
      } catch (e) { return { fehler: e.message }; } finally { Element.prototype.setPointerCapture = orig; }
      return { ta, vor, y0, el: el.getAttribute('class') };
    }, sel);
    await page.waitForTimeout(250);
    const nach = await page.evaluate(sel => { const svg = document.querySelector(sel).ownerSVGElement; return { w: [...svg.querySelectorAll('.af-nativ input')].map(i => i.value).join(',') + '|' + svg.querySelectorAll('.af-skizze').length, y: scrollY }; }, sel);
    // touch-action: Marken und Skizze lassen senkrechtes Scrollen zu (pan-y, waagerecht wird gezogen), Punkte und Griffe sperren es (none)
    const taOk = r.ta && (/af-ziel|af-zeichenflaeche/.test(r.el) ? r.ta.includes('pan-y') : r.ta.includes('none'));
    ok(!r.fehler && nach.w !== r.vor && taOk && nach.y === r.y0, `${k} ${prof}: Ziehen per Finger an ${r.el}: ${r.vor} → ${nach.w}; touch-action Ziel/SVG ${r.ta}${r.fehler ? '; ' + r.fehler : ''}`);
  }
  // Erstes „Prüfen“ per Fingertipp gibt eine Meldung (Status-Region)
  await page.evaluate(() => document.querySelectorAll('#p-uebungen, #p-verstehen, #p-mitnehmen').forEach(e => { e.hidden = true; }));
  const pr = page.locator('#p-aufgaben .af .af-pruefen .knopf', { hasText: /^Prüfen$/ }).first();
  if (await pr.count() && await pr.isEnabled()) {
    await pr.scrollIntoViewIfNeeded(); await pr.tap(); await page.waitForTimeout(400);
    const meld = await pr.evaluate(b => b.closest('.af').querySelector('[role=status]')?.textContent?.trim() || '');
    ok(meld.length > 0, `${k} ${prof}: erstes „Prüfen“ per Tipp gibt eine Meldung: „${meld.slice(0, 60)}“`);
  }
  await page.screenshot({ path: `${BILDER}/${k}-webkit-${prof}.png` });
}

/* ---------------- axe-core in WebKit (Zustände wie lernpfad-barrierefrei.mjs) ---------------- */
const ZUSTAND = {
  async reiter(page) { await page.evaluate(() => document.querySelectorAll('[id^="p-"][role=tabpanel][hidden]').forEach(e => { e.hidden = false; })); await page.waitForTimeout(800); },
  async journal(page) {
    await page.click('#tab-aufgaben');
    const knopf = page.locator('#aufgaben .ins-journal').first();
    if (await knopf.count()) await knopf.evaluate(b => b.click()); else await page.evaluate(() => document.getElementById('ap-auf').click());
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const b = Journal.bloecke.find(x => x.typ === 'code');
      if (b) {
        const tab = `<div class="mariposa-codebook"><table><thead><tr>${Array.from({ length: 12 }, (_, i) => `<th>Spalte ${i + 1}</th>`).join('')}</tr></thead><tbody><tr>${Array.from({ length: 12 }, () => '<td>sehr_langer_wert_ohne_umbruch</td>').join('')}</tr></tbody></table></div>`;
        const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
        const gtab = `<div class="lp-grafik"><table class="lp-g-tab"><caption>Ebene 1, Säulen: Anzahl je Klasse</caption><thead><tr><th scope="col">Klasse</th>${Array.from({ length: 14 }, (_, i) => `<th scope="col">Feld ${i + 1}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">0 bis 5</th>${Array.from({ length: 14 }, (_, i) => `<td>${i}</td>`).join('')}</tr></tbody></table></div>`;
        Journal.aus.set(b.id, { text: 'sex  ' + 'Spalte '.repeat(30) + '\n\u0001lp-html:1\u0001\n[1] 42', messages: [{ kind: 'warning', text: 'Nur ein Test.' }], bilder: [png], html: [tab],
          grafik: { art: 'Histogramm', html: gtab }, bildtext: { text: 'Test: was wo steht.', geaendert: true } });
      }
      Journal.einfuegen(Journal.bloecke.length, Journal.bloecke.at(-1)?.aufgabe ?? null, 'notiz');
      Journal.zeichnen();
      document.querySelectorAll('#arbeitsplatz .grafik-tabelle').forEach(d => { d.open = true; });
    });
    await page.waitForTimeout(600);
  },
  async anfassen(page) {
    await page.click('#tab-aufgaben');
    const knopf = page.locator('#aufgaben .mehr-knopf[data-art=warum]');
    const n = await knopf.count(); let gewaehlt = -1;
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
async function axePruefen(k, prof) {
  for (const z of Object.keys(ZUSTAND)) {
    const { ctx, page, fehler } = await seite(k, prof);
    await ZUSTAND[z](page);
    await page.addScriptTag({ content: AXE.code });
    const r = await page.evaluate(async tags => {
      const x = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
      return x.violations.map(v => `${v.id}(${v.impact},${v.nodes.length}): ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' | ')}`);
    }, TAGS);
    ok(!r.length, `${k} ${prof} axe ${z}: ${r.join('; ')}`);
    ok(!fehler.length, `${k} ${prof} axe ${z}: Fehler ${fehler.join(' | ')}`);
    await ctx.close();
  }
}

/* ---------------- R in WebKit ---------------- */
async function rPruefen(k, prof) {
  const { ctx, page, fehler } = await seite(k, prof, { r: true });
  await page.evaluate(() => localStorage.clear());
  const t0 = Date.now();
  await page.setInputFiles('#datei', SAV);
  const stati = [];
  const bereit = await page.waitForFunction(() => R.bereit, null, { timeout: 600000, polling: 500 }).then(() => true).catch(() => false);
  const sek = Math.round((Date.now() - t0) / 1000);
  stati.push(await page.textContent('#r-status'));
  ok(bereit, `${k} ${prof}: R bereit nach ${sek} s (${stati.join(' / ')})`);
  console.log(`  ${k} ${prof}: „R bereit“ nach ${sek} s; Status „${stati.at(-1)}“; Rolle der Statuszeile: ${await page.getAttribute('#r-status', 'role')}`);
  if (!bereit) { console.log('   Fehler:', fehler); await ctx.close(); return; }
  // Vorlagen wählen: erste mit frequency(), mit codebook(), mit Grafik
  const keys = await page.evaluate(() => {
    document.querySelectorAll('[id^="p-"][role=tabpanel][hidden]').forEach(e => { e.hidden = false; }); // auch Übungen
    const ks = [...document.querySelectorAll('.ins-journal[data-key]')].map(b => b.dataset.key);
    const c = kk => String(T[kk]?.code || '');
    const finde = re => ks.find(kk => re.test(c(kk)));
    return { text: finde(/frequency\(/), codebook: finde(/codebook\(/), grafik: finde(/geom_histogram/) || finde(/geom_boxplot/) || finde(/geom_point/) || finde(/geom_|ggplot\(/) };
  });
  console.log(`  ${k}: Vorlagen ${JSON.stringify(keys)}`);
  const laufen = async (key, wie) => {
    const id = await page.evaluate(kk => Journal.bloecke.find(b => b.key === kk)?.id, key);
    const bl = page.locator('#' + id);
    await page.evaluate(() => { document.getElementById('ansage').textContent = ''; });
    await bl.evaluate(el => { const a = el.querySelector('.wk-aus'); if (a) a.hidden = true; });
    const s0 = Date.now();
    if (wie === 'taste') { await bl.locator('textarea').focus(); await page.keyboard.press('Meta+Enter'); } else await bl.locator('.run').tap();
    await bl.evaluate(el => new Promise((fertig, nein) => { const t = Date.now(); const f = () => { const a = el.querySelector('.wk-aus'); const st = el.querySelector('.wk-status');
      const laeuft = st && !st.hidden && /rechnet|startet|liest/i.test(st.textContent);
      if (a && !a.hidden && !laeuft && (el.querySelector('.r-grafik, .ausgabe-html, .meldungen li') || !el.querySelector('.ausgabe-text')?.hidden)) fertig(); else if (Date.now() - t > 300000) nein(new Error('Zeit')); else setTimeout(f, 300); }; f(); }));
    await page.waitForTimeout(700);
    return { bl, s: ((Date.now() - s0) / 1000).toFixed(1) };
  };
  for (const [art, key] of Object.entries(keys)) {
    if (!key) continue;
    // Das offene Journal macht die Seite inert (Dialog unter 1280 px): erst „← Zur Aufgabe“
    if (await page.evaluate(() => !document.getElementById('arbeitsplatz').hidden)) { await journalZuTipp(page); await page.waitForTimeout(300); }
    const btn = page.locator(`.ins-journal[data-key="${key}"]`).first();
    await btn.scrollIntoViewIfNeeded(); await btn.tap(); await page.waitForTimeout(600);
    for (const [lauf, wie] of [[1, 'tipp'], [2, 'taste']]) {
      const { bl, s } = await laufen(key, wie);
      const info = await bl.evaluate(el => ({ text: (el.querySelector('.ausgabe-text')?.textContent || '').split('\n').length, html: el.querySelectorAll('.ausgabe-html table').length,
        bilder: [...el.querySelectorAll('.r-grafik img')].map(i => i.complete && i.naturalWidth > 0), alt: el.querySelector('.r-grafik img')?.alt || '',
        tabelle: el.querySelectorAll('.grafik-tabelle .lp-g-rollen table').length, fehler: [...el.querySelectorAll('.meldungen li.error')].map(x => x.textContent.slice(0, 80)) }));
      const ansage = await page.textContent('#ansage');
      ok(/^Ausgabe fertig/.test(ansage) && !info.fehler.length, `${k} ${art} ${key} Lauf ${lauf} (${wie}, ${s} s): Ansage „${ansage}“ ${JSON.stringify(info)}`);
      console.log(`  ${k} ${art} ${key} Lauf ${lauf} (${wie === 'taste' ? 'Cmd+Enter' : 'Tipp'}): ${s} s; „${ansage}“`);
      if (art === 'codebook') ok(info.html > 0, `${k} codebook als HTML-Tabelle (${info.html})`);
      if (art === 'grafik') {
        ok(info.bilder.length > 0 && info.bilder.every(Boolean) && /Grafik als Tabelle/.test(info.alt), `${k} Grafik geladen, alt „${info.alt.slice(0, 80)}“`);
        // „Grafik als Tabelle“ per Tipp und per Tastatur auf- und zuklappen
        const sum = bl.locator('.grafik-tabelle summary').last();
        await sum.tap(); await page.waitForTimeout(150);
        const auf = await sum.evaluate(s => s.parentElement.open);
        await sum.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
        const zu = await sum.evaluate(s => s.parentElement.open);
        await page.keyboard.press('Space'); await page.waitForTimeout(150);
        const wieder = await sum.evaluate(s => s.parentElement.open);
        ok(auf && !zu && wieder && info.tabelle > 0, `${k} „Grafik als Tabelle“: Tipp auf ${auf}, Enter zu ${!zu}, Leertaste auf ${wieder}; ${info.tabelle} Tabelle(n)`);
      }
      // Alt+Umschalt+O im Editor springt zur Ausgabe
      await bl.locator('textarea').focus(); await page.keyboard.press('Alt+Shift+KeyO'); await page.waitForTimeout(200);
      const a = await page.evaluate(() => document.activeElement.className);
      ok(/wk-aus-titel/.test(a), `${k} ${art}: Alt+Umschalt+O springt zur Ausgabe (Fokus ${a})`);
      await bl.screenshot({ path: `${BILDER}/${k}-webkit-r-${art}.png` });
    }
  }
  // Fehlerfall: Code eines Blocks auf eine unbekannte Variable ändern
  const fkey = keys.text || keys.codebook || keys.grafik;
  if (fkey) {
    const id = await page.evaluate(kk => Journal.bloecke.find(b => b.key === kk)?.id, fkey);
    const ta = page.locator(`#${id} textarea`);
    await ta.focus(); await ta.evaluate(t => { t.selectionStart = t.selectionEnd = t.value.length; });
    await page.keyboard.type('\nfrequency(allbus, gibts_nicht_xy)');
    const { s } = await laufen(fkey, 'taste');
    const ansage = await page.textContent('#ansage');
    const meld = await page.locator(`#${id} .meldungen li.error`).allTextContents();
    ok(/^Fehler/.test(ansage) && meld.length, `${k} Fehlerfall (${s} s): Ansage „${ansage.slice(0, 100)}“; Meldung „${(meld[0] || '').slice(0, 80)}“`);
    console.log(`  ${k} Fehlerfall: „${ansage.slice(0, 120)}“`);
  }
  const speicher = await page.evaluate(() => ({ memory: !!performance.memory, sab: typeof SharedArrayBuffer !== 'undefined' && self.crossOriginIsolated, kanal: R.w?.config?.channelType ?? R.w?.channelType ?? '?' }));
  console.log(`  ${k}: performance.memory ${speicher.memory ? 'vorhanden' : 'fehlt (WebKit)'}; crossOriginIsolated ${speicher.sab}; Kanal ${speicher.kanal}`);
  ok(!fehler.length, `${k} R: Seiten-/Konsolenfehler ${fehler.join(' | ')}`);
  await ctx.close();
}

/* ---------------- Ablauf ---------------- */
for (const k of kapitel) {
  console.log(`\n== ${k}`);
  if (mitR) { await rPruefen(k, profile[0]); continue; }
  for (const prof of profile) {
    const vor = fehlerGesamt;
    const { ctx, page, fehler } = await seite(k, prof);
    await ohneUeberbreite(page, `${k} ${prof} Start`);
    for (const [name, f] of [['reiter', reiter], ['fragezeichen', fragezeichen], ['journal', journal], ['anfassen', anfassen]]) {
      try { await f(page, k, prof); } catch (e) { ok(false, `${k} ${prof} ${name}: Abbruch ${e.message.split('\n')[0]}`); }
    }
    if (prof === 'quer') { try { await editorPruefen(page, k, prof); } catch (e) { ok(false, `${k} ${prof} editor: Abbruch ${e.message.split('\n')[0]}`); } }
    ok(!fehler.length, `${k} ${prof}: Seiten-/Konsolenfehler ${fehler.join(' | ')}`);
    await ctx.close();
    if (AXE) await axePruefen(k, prof);
    console.log(`  ${k} ${prof}: ${fehlerGesamt === vor ? 'ok' : `${fehlerGesamt - vor} Fehler`}`);
  }
}
await browser.close();
console.log(`\n${fehlerGesamt ? `${fehlerGesamt} von ${pruefungen} Prüfungen fehlgeschlagen` : `Alle ${pruefungen} Prüfungen bestanden`} (WebKit, ${kapitel.length} Kapitel, Profile ${profile.join('/')}${mitR ? ', mit R' : ''}).`);
process.exit(fehlerGesamt ? 1 : 0);
