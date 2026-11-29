// Prüft jedes vollständige Code-Beispiel des Lernpfads gegen den echten ALLBUS.
// Regel: Jedes vollständige Beispiel, das Studierende sehen, läuft so, wie es dasteht, mit nur diesem Kontext:
//   library(tidyverse); library(mariposa); allbus <- read_spss(<ALLBUS-Datei>)
// Abgeleitete Variablen (z. B. misstrauen) muss das Beispiel selbst erzeugen.
//
// Quellen je Kapitel (Inhaltsordner aus meta.json `content`):
//   - TEMPLATES (auch start, frei_*, tryOut) und SCRIPT aus den Kapiteldaten (wie build-lernpfad.mjs: scripts/lernpfad-daten.ts)
//   - übrige Kapiteldaten (HINTS, ERROR_HELP, …): <pre>, <code>, `…`, Felder `code`, Strings, die selbst R-Code sind
//   - kapitel.js (ausgewertet mit Attrappen): Aufgaben, „?“-Fenster, probier, FREI-Tipps
//   - meta.json (ziele, bekannt), lernpfad/kapitel/kNN/*.tsx und src/chapter/sNN/**/*.tsx (<pre>, <code>, R-artige Template-Literale)
// ⟦x⟧ läuft mit dem Beispielwert x. Bruchstücke (offene Ketten, „…“, ohne Datensatz) werden gezählt, nicht ausgeführt.
// Jedes Beispiel läuft in einer frischen R-Umgebung (ein Rscript-Prozess je Kapitel, siehe codebeispiele-pruefen.R).
//
// Aufruf:  node scripts/codebeispiele-pruefen.mjs [k01 k05 …]   (ohne Angabe: alle Kapitel)
//          ALLBUS_SAV=/pfad/ZA8831_v1-3-0.sav node scripts/codebeispiele-pruefen.mjs
//          --laut   zeigt den Fortschritt von R
//          --streng exit 1 auch bei Fragmenten mit Variablen, die es im ALLBUS nicht gibt und deren Umfeld nicht sagt, wie man sie bildet („unklar“)
// Bericht: .superpowers/sdd/codebeispiele/befund.md (git-ignoriert). Exit 1 bei einem unerwarteten Fehler (mit --streng auch bei „unklar“).
// Fragmentprüfung: Bruchstücke, die als R-Aufruf parsen (ohne … / ...), werden auf Variablennamen geprüft (codebeispiele-symbole.R):
// jeder bloße Name muss eine ALLBUS-Spalte, im Bruchstück selbst angelegt oder eine bekannte Funktion/Konstante sein.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  ABSICHT_PFAD, ABSICHT_TEXT, ausschnitteAusText, ausschnitteAusTsx, fehlerEinordnen, fragmentKlasse, markenWeg, tagsEntfernen,
  platzhalterAufloesen, stringIstCode, ursache, vollstaendigkeit,
} from './codebeispiele-lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lp = path.join(root, 'lernpfad');
const berichtDatei = path.join(root, '.superpowers', 'sdd', 'codebeispiele', 'befund.md');
const laut = process.argv.includes('--laut');
const streng = process.argv.includes('--streng');

const alle = fs.readdirSync(path.join(lp, 'kapitel')).filter(d => /^k\d\d$/.test(d) && fs.existsSync(path.join(lp, 'kapitel', d, 'meta.json'))).sort();
const gewuenscht = process.argv.slice(2).filter(a => /^k\d\d$/.test(a));
const kapitel = gewuenscht.length ? gewuenscht : alle;
const rel = p => path.relative(root, p);

/* ---------- kapitel.js mit Attrappen auswerten ---------- */
function kapitelAuswerten(datei, D) {
  const attrappe = () => new Proxy(function () {}, { get: (t, p) => (p === Symbol.toPrimitive ? () => '' : attrappe()), apply: () => attrappe(), construct: () => attrappe() });
  const ctx = { document: attrappe(), navigator: attrappe(), localStorage: attrappe(), addEventListener() {}, setTimeout() {}, console };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(datei, 'utf8'), ctx, { filename: datei });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return ctx.window.KAPITEL({
    D, T: D.TEMPLATES, esc, codeHtml: s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'),
    bild: (key, label) => ({ art: 'bild', label, key }),
    warum: (label, html, grund) => ({ art: 'warum', label, html, grund }),
    denk: (label, o) => ({ art: 'warum', label, grund: o.grund, denk: o }),
    probier: (label, html, code, aufgabe) => ({ art: 'code', label, html, code, aufgabe }),
  });
}

/* ---------- Werte rekursiv durchsuchen ---------- */
// nimm(text, pfad, umfeld): umfeld = alle Texte des umgebenden Objekts (z. B. `text` neben `tipp`), für Absichtssignale.
function durchsuchen(wert, pfad, nimm, umfeld = '') {
  if (typeof wert === 'string') { nimm(wert, pfad, umfeld); return; }
  if (!wert || typeof wert !== 'object') return;
  if (Array.isArray(wert)) { wert.forEach((v, i) => durchsuchen(v, `${pfad}[${v && typeof v === 'object' && v.id ? v.id : i}]`, nimm, umfeld)); return; }
  const hier = Object.entries(wert).filter(([k, v]) => typeof v === 'string' && /^(text|titel|label|stufe|kurz|info|frage)$/.test(k)).map(([, v]) => v).join(' ');
  for (const [k, v] of Object.entries(wert)) durchsuchen(v, pfad ? `${pfad}.${k}` : k, nimm, hier || umfeld);
}

/* ---------- Importe: welche src/chapter-Dateien erreicht das Lernpfad-Bündel? ---------- */
function erreichbar(start, chapterDir) {
  const gesehen = new Set(), offen = [...start];
  const aufloesen = (von, spec) => {
    let basis;
    if (spec.startsWith('@atlas/')) basis = path.join(root, 'src', spec.slice(7));
    else if (spec.startsWith('@content')) basis = path.join(chapterDir, 'content');
    else if (spec.startsWith('.')) basis = path.resolve(path.dirname(von), spec);
    else return null;
    for (const e of ['', '.tsx', '.ts', '/index.tsx', '/index.ts']) if (fs.existsSync(basis + e) && fs.statSync(basis + e).isFile()) return basis + e;
    return null;
  };
  while (offen.length) {
    const f = offen.pop(); if (gesehen.has(f)) continue; gesehen.add(f);
    if (!/\.(tsx?|mjs|js)$/.test(f)) continue;
    const q = fs.readFileSync(f, 'utf8');
    for (const m of q.matchAll(/(?:import|export)[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]/g)) {
      const z = aufloesen(f, m[1] || m[2]); if (z) offen.push(z);
    }
  }
  return gesehen;
}

const tsxDateien = ordner => !fs.existsSync(ordner) ? [] : fs.readdirSync(ordner, { recursive: true }).map(String)
  .filter(f => f.endsWith('.tsx') && !f.includes('.test.')).map(f => path.join(ordner, f)).sort();

function zeileImText(text, needle) {
  if (!needle) return undefined;
  const i = text.indexOf(needle); return i < 0 ? undefined : text.slice(0, i).split('\n').length;
}

/* ---------- Ein Kapitel: Beispiele sammeln ---------- */
function sammeln(k) {
  const ordner = path.join(lp, 'kapitel', k);
  const meta = JSON.parse(fs.readFileSync(path.join(ordner, 'meta.json'), 'utf8'));
  const chapterDir = path.join(root, 'src', 'chapter', meta.content);
  const contentTs = path.join(chapterDir, 'content.ts');
  const contentText = fs.readFileSync(contentTs, 'utf8');
  const D = JSON.parse(execFileSync(process.execPath, ['--import', 'tsx', path.join(root, 'scripts', 'lernpfad-daten.ts'), meta.content], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
  const kapitelJs = path.join(ordner, 'kapitel.js');
  const kapitelText = fs.readFileSync(kapitelJs, 'utf8');
  let K = {}, kapitelFehler = null;
  try { K = kapitelAuswerten(kapitelJs, D); } catch (e) { kapitelFehler = e.message; }
  const T = D.TEMPLATES || {}; // nach kapitel.js: so, wie die Engine sie zeigt

  const kandidaten = []; // { code, quelle, stelle, art, vorlage, modus, absicht, nurAtlas, dynamisch }
  const add = o => kandidaten.push({ vorlage: false, modus: 'einzeln', absicht: false, nurAtlas: false, dynamisch: false, ...o });

  // Wo erscheinen Vorlagen? (Aufgabenschritte, probier, Verstehen)
  const gezeigt = {}; const absichtVorlage = new Set();
  const zeig = (key, wo) => { (gezeigt[key] ||= new Set()).add(wo); };
  for (const t of K.TASKS || []) {
    for (const s of t.schritte || []) {
      for (const key of s.wk || []) {
        zeig(key, `Aufgabe ${t.n} ${s.id}`);
        if (ABSICHT_TEXT.test([t.titel, t.info, s.titel].join(' '))) absichtVorlage.add(key);
      }
    }
    if (t.probier?.code) for (const [key, v] of Object.entries(T)) if (v.code === t.probier.code) zeig(key, `Aufgabe ${t.n} probier`);
  }
  // Verweise auf Vorlagen, die es nicht gibt (wk, <Code k>, <Workshop k>), am Ende melden
  const fehlendeVorlagen = new Set();
  // Datenlisten wie BROKEN: ['a4_1', …] markieren absichtlich kaputte Vorlagen
  for (const [name, v] of Object.entries(D)) if (/BROKEN|KAPUTT|FEHLERHAFT/i.test(name) && Array.isArray(v)) v.forEach(x => typeof x === 'string' && T[x] && absichtVorlage.add(x));

  // 1. TEMPLATES und SCRIPT
  const tplStart = contentText.indexOf('TEMPLATES');
  for (const [key, v] of Object.entries(T)) {
    if (!v || typeof v.code !== 'string') continue;
    let zeile;
    const m = new RegExp(`^\\s*['"]?${key}['"]?\\s*:`, 'm').exec(contentText.slice(Math.max(0, tplStart)));
    if (m) zeile = contentText.slice(0, Math.max(0, tplStart) + m.index).split('\n').length;
    add({ code: v.code, quelle: rel(contentTs), stelle: `TEMPLATES.${key}`, zeile, art: 'vorlage', vorlage: true, absicht: absichtVorlage.has(key), schluessel: key, tryOut: !!v.tryOut });
  }
  if (typeof D.SCRIPT === 'string') add({ code: D.SCRIPT, quelle: rel(contentTs), stelle: `SCRIPT (${D.SCRIPT_FILE || 'Skript'}, als Ganzes)`, zeile: zeileImText(contentText, 'export const SCRIPT'), art: 'skript', vorlage: true, modus: 'skript' });

  // 2. übrige Kapiteldaten
  const ausWert = (quelle, text, zeileFuer) => (s, pfad, umfeld = '') => {
    const ctxt = tagsEntfernen(`${umfeld} ${s}`);
    if (pfad.startsWith('TEMPLATES') || /^(SCRIPT|SVG|ALT)\b/.test(pfad)) return;
    // Fehlertexte zeigen Fehler absichtlich; ihre Reparatur (helps, REPAIRED) muss laufen.
    const absicht = (ABSICHT_PFAD.test(pfad) && !/\.helps\b|REPAIRED|\.hilft|\.fix/i.test(pfad)) || ABSICHT_TEXT.test(umfeld);
    const letzter = pfad.split('.').pop();
    if (letzter === 'code' && !s.includes('<')) add({ code: s, quelle, stelle: pfad, zeile: zeileFuer(s), art: 'code-feld', absicht, umfeld: ctxt });
    else if (!/<(pre|code)\b/.test(s) && s.includes('\n') && stringIstCode(s)) add({ code: s, quelle, stelle: pfad, zeile: zeileFuer(s), art: 'string', absicht, umfeld: ctxt });
    for (const a of ausschnitteAusText(markenWeg(s))) add({ code: a.code, quelle, stelle: pfad, zeile: zeileFuer(a.code), art: a.art, umfeld: ctxt, absicht: absicht || ABSICHT_TEXT.test(s.slice(0, s.indexOf(a.code.split('\n')[0]) + 1)) });
  };
  const zeileIn = text => code => {
    const erste = code.split('\n').find(l => l.trim() && !l.trim().startsWith('#'))?.trim();
    if (!erste) return undefined;
    const varianten = [erste, erste.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), erste.replace(/"/g, '\\"'), JSON.stringify(erste).slice(1, -1)];
    for (const v of varianten) { const z = zeileImText(text, v); if (z) return z; }
    return undefined;
  };
  const datenOhneVorlagen = Object.fromEntries(Object.entries(D).filter(([n]) => !['TEMPLATES', 'SCRIPT', 'SVG', 'ALT'].includes(n)));
  durchsuchen(datenOhneVorlagen, '', ausWert(rel(contentTs), contentText, zeileIn(contentText)));

  // 3. kapitel.js (Aufgaben, „?“-Fenster, probier, FREI-Tipps); Vorlagen-Code (T.x.code) ist schon unter 1.
  const vorlagenCodes = new Set(Object.values(T).map(v => v.code));
  const kapitelSammeln = ausWert(rel(kapitelJs), kapitelText, zeileIn(kapitelText));
  durchsuchen({ TASKS: K.TASKS, FREI: K.FREI, BILD: K.BILD }, '', (s, pfad, umfeld) => { if (!vorlagenCodes.has(s)) kapitelSammeln(s, pfad, umfeld); });

  // 4. meta.json
  const metaText = fs.readFileSync(path.join(ordner, 'meta.json'), 'utf8');
  durchsuchen({ ziele: meta.ziele, bekannt: meta.bekannt, leitfrage: meta.leitfrage }, '', ausWert(rel(path.join(ordner, 'meta.json')), metaText, zeileIn(metaText)));

  // 5. TSX: Lernpfad-Kapitel und Atlas-Kapitel (mit den Ersetzungen aus meta.json, wie beim Bündeln)
  const lpTsx = tsxDateien(ordner);
  const imBuendel = erreichbar([...lpTsx, path.join(lp, 'react', 'entry.tsx')], chapterDir);
  const konstanteAus = quelle => name => {
    if (typeof D[name] === 'string') return D[name];
    const m = new RegExp(`const ${name}\\s*=\\s*(\`((?:[^\`\\\\]|\\\\.)*)\`|'((?:[^'\\\\]|\\\\.)*)'|"((?:[^"\\\\]|\\\\.)*)")`).exec(quelle);
    return m ? (m[2] ?? m[3] ?? m[4]).replace(/\\n/g, '\n') : undefined;
  };
  for (const f of [...lpTsx, ...tsxDateien(chapterDir)]) {
    let q = fs.readFileSync(f, 'utf8');
    const istAtlas = f.startsWith(chapterDir);
    if (istAtlas) for (const [a, b] of meta.ersetzungen || []) q = q.split(a).join(b);
    for (const vk of q.matchAll(/<(?:Code|Workshop)\s+k="([^"]+)"/g)) zeig(vk[1], istAtlas ? `${path.basename(f)}${imBuendel.has(f) ? '' : ' (nur Atlas)'}` : 'Verstehen');
    for (const a of ausschnitteAusTsx(q, konstanteAus(q))) {
      add({ code: a.code, quelle: rel(f), stelle: `Zeile ${a.zeile}`, zeile: a.zeile, art: `tsx-${a.art}`, umfeld: a.kontext, absicht: ABSICHT_TEXT.test(a.kontext.slice(-250)), nurAtlas: istAtlas && !imBuendel.has(f), dynamisch: a.dynamisch });
    }
  }

  // Einordnen: Platzhalter auflösen, Bruchstücke aussortieren, gleiche Beispiele zusammenlegen
  const beispiele = new Map(); const uebersprungen = new Map();
  for (const c of kandidaten) {
    const { code, luecken } = platzhalterAufloesen(c.code);
    const norm = code.replace(/[ \t]+$/gm, '').trim();
    if (!c.vorlage) {
      const v = vollstaendigkeit(code);
      const grund = !v.vollstaendig ? v.grund : c.dynamisch ? 'dynamisch (aus Daten zusammengesetzt)' : '';
      if (grund) {
        const u = uebersprungen.get(norm) || { code: norm, grund, orte: [] };
        u.orte.push(c); uebersprungen.set(norm, u); continue;
      }
    }
    if (!norm) continue;
    const schluessel = `${c.modus}\u0000${norm}`;
    const b = beispiele.get(schluessel) || { id: `${k}-${beispiele.size + 1}`, code: norm, modus: c.modus, luecken: [], orte: [], absicht: false, vorlage: false };
    b.orte.push(c); b.luecken.push(...luecken); b.absicht ||= c.absicht; b.vorlage ||= c.vorlage;
    beispiele.set(schluessel, b);
  }
  // Fragmente, die auch als vollständiges Beispiel laufen, nicht doppelt als übersprungen zählen
  for (const b of beispiele.values()) uebersprungen.delete(b.code);
  for (const key of Object.keys(gezeigt)) if (!T[key]) fehlendeVorlagen.add(`${key} (${[...gezeigt[key]].join(', ')})`);
  const fragmente = [...uebersprungen.values()].filter(u => !/^(dynamisch|Auslassung)/.test(u.grund)).map((u, i) => ({ id: `${k}-f${i + 1}`, code: u.code, modus: 'fragment', orte: u.orte }));
  return { k, meta, T, gezeigt, fragmente, fehlendeVorlagen: [...fehlendeVorlagen], beispiele: [...beispiele.values()], uebersprungen: [...uebersprungen.values()], kapitelFehler, absichtVorlage };
}

/* ---------- Ein Kapitel in R ausführen ---------- */
function ausfuehren(beispiele, fragmente = []) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'codebeispiele-'));
  const ein = path.join(tmp, 'ein.json'), aus = path.join(tmp, 'aus.json');
  fs.writeFileSync(ein, JSON.stringify([...beispiele, ...fragmente].map(b => ({ id: b.id, code: b.code, modus: b.modus }))));
  const r = spawnSync('Rscript', [path.join(root, 'scripts', 'codebeispiele-pruefen.R'), ein, aus], { cwd: tmp, env: { ...process.env, SYMBOLE_R: path.join(root, 'scripts', 'codebeispiele-symbole.R') }, encoding: 'utf8', stdio: ['ignore', 'pipe', laut ? 'inherit' : 'pipe'], maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0 || !fs.existsSync(aus)) throw new Error(`Rscript ist gescheitert (Status ${r.status}):\n${(r.stderr || '').split('\n').slice(-30).join('\n')}`);
  const erg = JSON.parse(fs.readFileSync(aus, 'utf8'));
  fs.rmSync(tmp, { recursive: true, force: true });
  return new Map(erg.map(e => [e.id, e]));
}

/* ---------- Bericht ---------- */
const ortText = o => `${o.quelle}${o.zeile ? `:${o.zeile}` : ''} ${o.stelle && !o.stelle.startsWith('Zeile') ? o.stelle : ''}${o.nurAtlas ? ' (nur Atlas)' : ''}`.trim();
const ersteZeile = code => (code.split('\n').find(l => l.trim() && !l.trim().startsWith('#')) || code.split('\n')[0]).trim();

const zeilen = [];
const zusammenfassung = [];
const alleUrsachen = new Map();
let unerwartet = 0;
const fragmentOrt = u => u.orte[0] ? ortText(u.orte[0]) : '';

function inBearbeitung(meta) {
  try {
    const s = execFileSync('git', ['status', '--porcelain', '--', `lernpfad/kapitel/k${String(meta.nr).padStart(2, '0')}`, `src/chapter/${meta.content}`], { cwd: root, encoding: 'utf8' });
    return s.trim().split('\n').filter(Boolean).length;
  } catch { return 0; }
}

for (const k of kapitel) {
  process.stdout.write(`${k}: sammeln … `);
  const S = sammeln(k);
  const offen = inBearbeitung(S.meta);
  process.stdout.write(`${S.beispiele.length} Beispiele, ${S.uebersprungen.length} Bruchstücke; R läuft …\n`);
  const R = ausfuehren(S.beispiele, S.fragmente);
  const frag = []; // Fragmente mit Namen, die es im ALLBUS nicht gibt
  const absichtlichFalsch = []; // absichtlich falsche Beinahe-Namen (nicht gewertet, aber im Bericht)
  let fragGeprueft = 0;
  for (const f of S.fragmente) {
    const e = R.get(f.id);
    if (!e || !e.fragment) continue;
    fragGeprueft++;
    if (!e.unbekannt.length) continue;
    // Absichtlich falsche Beispiele (Kursplan, Schritt 12, Gegenlesung Nr. 3): nur wenn jede Fundstelle als Absicht markiert ist
    // (ABSICHT_PFAD/ABSICHT_TEXT) und jeder unbekannte Name ein Beinahe-Treffer eines echten Namens ist (Groß-/Kleinschreibung oder
    // höchstens 2 Zeichen Abstand, berechnet in codebeispiele-pruefen.R), etwa `Allbus` statt `allbus`. Sie stehen sichtbar in befund.md.
    // Nur Fragmente, die sonst „unklar“ wären: Ein Umfeld mit Hinweis („mit Hinweis“) bleibt wie bisher sichtbar.
    const klasse = fragmentKlasse(e.unbekannt, f.orte.map(o => o.umfeld || ''));
    if (klasse === 'unklar' && f.orte.length && f.orte.every(o => o.absicht) && Array.isArray(e.beinahe) && e.beinahe.length === e.unbekannt.length && e.beinahe.every(Boolean)) {
      absichtlichFalsch.push({ f, unbekannt: e.unbekannt }); continue;
    }
    frag.push({ f, unbekannt: e.unbekannt, klasse });
  }
  const unklar = frag.filter(x => x.klasse === 'unklar'), mitHinweis = frag.filter(x => x.klasse === 'mit Hinweis');
  if (streng) unerwartet += unklar.length;
  const st = { k, fragGeprueft, unklar: unklar.length, mitHinweis: mitHinweis.length, frag, absichtlichFalsch, titel: S.meta.titel, lauf: S.beispiele.length, ok: 0, fehler: 0, erwartet: 0, uebersprungen: S.uebersprungen.length, offen, kapitelFehler: S.kapitelFehler, liste: [], erwartetListe: [], okAbsicht: [] };
  for (const b of S.beispiele) {
    const e = R.get(b.id);
    if (!e || e.status === 'ok') { st.ok++; if (b.orte.every(o => o.absicht)) st.okAbsicht.push(b); continue; }
    // Skript: jeden Fehler einzeln einordnen; absichtlich, wenn der Ausdruck in einer absichtlich kaputten Vorlage steht
    const absichtsCodes = S.beispiele.filter(x => x.absicht && x.modus === 'einzeln').map(x => x.code);
    const eingeordnet = e.fehler.map(f => {
      const absicht = b.modus === 'skript' ? absichtsCodes.some(c => f.ausdruck && c.includes(f.ausdruck.trim())) : b.absicht;
      return { ...f, art: fehlerEinordnen(f.meldung, { luecken: b.luecken, absicht, code: b.modus === 'skript' ? f.ausdruck : b.code }) };
    });
    const echt = eingeordnet.filter(f => f.art === 'Fehler');
    const eintrag = { b, fehler: eingeordnet, warnungen: e.warnungen };
    if (echt.length) {
      st.fehler++; unerwartet++; st.liste.push(eintrag);
      for (const f of echt) { const u = ursache(f.meldung); const x = alleUrsachen.get(u) || { n: 0, kapitel: new Set() }; x.n++; x.kapitel.add(k); alleUrsachen.set(u, x); }
    } else { st.erwartet++; st.erwartetListe.push(eintrag); }
  }
  zusammenfassung.push(st);
  console.log(`  ${k}: ${st.lauf} gelaufen, ${st.ok} ok, ${st.fehler} Fehler, ${st.erwartet} erwartete Fehler, ${st.uebersprungen} übersprungen; Fragmente: ${st.fragGeprueft} geprüft, ${st.unklar} unklar, ${st.mitHinweis} mit Hinweis, ${st.absichtlichFalsch.length} absichtlich falsch${offen ? `  (in Bearbeitung: ${offen} geänderte Dateien)` : ''}`);
  for (const { b, fehler } of st.liste) {
    for (const f of fehler.filter(x => x.art === 'Fehler')) {
      console.log(`    FEHLER ${ortText(b.orte[0])}${b.orte.length > 1 ? ` (+${b.orte.length - 1} weitere Stellen)` : ''}`);
      console.log(`      Code:  ${ersteZeile(b.code)}${b.modus === 'skript' && f.zeile ? `   [Skriptzeile ${f.zeile}: ${ersteZeile(f.ausdruck)}]` : ''}`);
      console.log(`      R:     ${f.meldung}`);
    }
  }

  // Markdown-Abschnitt
  zeilen.push(`## ${k} – ${S.meta.titel}`, '');
  if (offen) zeilen.push(`> Hinweis: Beim Lauf hatte das Kapitel ${offen} nicht committete Änderungen (wird gerade bearbeitet). Der Befund ist ein Zwischenstand.`, '');
  if (S.fehlendeVorlagen.length) {
    zeilen.push(`> Verweise auf Vorlagen, die es in TEMPLATES nicht gibt: ${S.fehlendeVorlagen.join('; ')}`, '');
    console.log(`    FEHLENDE VORLAGEN: ${S.fehlendeVorlagen.join('; ')}`); unerwartet++;
  }
  if (S.kapitelFehler) zeilen.push(`> kapitel.js ließ sich nicht auswerten: ${S.kapitelFehler}. Aufgabentexte fehlen in diesem Befund.`, '');
  zeilen.push(`${st.lauf} gelaufen · ${st.ok} ok · **${st.fehler} Fehler** · ${st.erwartet} erwartete Fehler · ${st.uebersprungen} Bruchstücke übersprungen`, '');
  if (st.liste.length) {
    zeilen.push('### Fehler', '');
    for (const { b, fehler, warnungen } of st.liste) {
      const vk = b.orte.find(o => o.schluessel)?.schluessel;
      const wo = vk && S.gezeigt[vk] ? ` – gezeigt in: ${[...S.gezeigt[vk]].join(', ')}` : '';
      zeilen.push(`- **${ortText(b.orte[0])}**${wo}`);
      for (const o of b.orte.slice(1)) zeilen.push(`  - auch: ${ortText(o)}`);
      for (const f of fehler.filter(x => x.art === 'Fehler')) {
        zeilen.push(`  - Code: \`${ersteZeile(b.code).replace(/`/g, "'")}\`${f.zeile && b.modus === 'skript' ? ` (Skriptzeile ${f.zeile}: \`${ersteZeile(f.ausdruck).replace(/`/g, "'")}\`)` : f.zeile && b.code.split('\n').length > 1 ? ` (Zeile ${f.zeile} des Beispiels)` : ''}`);
        zeilen.push(`  - R: ${f.meldung.replace(/`/g, "'")}`);
      }
      if (warnungen?.length) zeilen.push(`  - Warnungen: ${warnungen.slice(0, 2).join(' | ').replace(/`/g, "'")}`);
      zeilen.push('  <details><summary>Code</summary>', '', '  ```r', ...b.code.split('\n').map(l => '  ' + l), '  ```', '  </details>');
    }
    zeilen.push('');
  }
  if (st.erwartetListe.length) {
    zeilen.push('### Erwartete Fehler', '');
    for (const { b, fehler } of st.erwartetListe) zeilen.push(`- ${ortText(b.orte[0])} (${fehler.map(f => f.art).join(', ')}): \`${ersteZeile(b.code).replace(/`/g, "'")}\` → ${fehler[0].meldung.replace(/`/g, "'")}`);
    zeilen.push('');
  }
  if (st.okAbsicht.length) {
    zeilen.push('### Als Fehler gedacht, läuft aber', '');
    for (const b of st.okAbsicht) zeilen.push(`- ${ortText(b.orte[0])}: \`${ersteZeile(b.code).replace(/`/g, "'")}\``);
    zeilen.push('');
  }
  if (frag.length) {
    zeilen.push(`### Fragmente mit Variablen, die es im ALLBUS nicht gibt (${st.unklar} unklar, ${st.mitHinweis} mit Hinweis; ${st.fragGeprueft} Fragmente geprüft)`, '');
    for (const klasse of ['unklar', 'mit Hinweis']) {
      for (const x of frag.filter(y => y.klasse === klasse)) {
        zeilen.push(`- **${klasse}** ${fragmentOrt(x.f)}${x.f.orte.length > 1 ? ` (+${x.f.orte.length - 1})` : ''}: \`${ersteZeile(x.f.code).slice(0, 110).replace(/`/g, "'")}\` → unbekannt: ${x.unbekannt.map(n => `\`${n}\``).join(', ')}`);
      }
    }
    zeilen.push('');
  }
  if (absichtlichFalsch.length) {
    zeilen.push(`### Absichtlich falsch (nicht gewertet): Beinahe-Namen an Stellen, die einen Fehler zeigen (${absichtlichFalsch.length})`, '');
    for (const x of absichtlichFalsch) zeilen.push(`- ${fragmentOrt(x.f)}${x.f.orte.length > 1 ? ` (+${x.f.orte.length - 1})` : ''}: \`${ersteZeile(x.f.code).slice(0, 110).replace(/`/g, "'")}\` → ${x.unbekannt.map(n => `\`${n}\``).join(', ')}`);
    zeilen.push('');
  }
  zeilen.push(`<details><summary>Alle gelaufenen Beispiele (${S.beispiele.length})</summary>`, '');
  for (const b of S.beispiele) {
    const e = R.get(b.id);
    zeilen.push(`- ${e?.status === 'ok' ? 'ok' : 'FEHLER'} · ${b.orte[0].art} · ${ortText(b.orte[0])}${b.orte.length > 1 ? ` (+${b.orte.length - 1})` : ''}: \`${ersteZeile(b.code).slice(0, 90).replace(/`/g, "'")}\``);
  }
  zeilen.push('</details>', '');
  if (S.uebersprungen.length) {
    const nachGrund = {};
    for (const u of S.uebersprungen) (nachGrund[u.grund] ||= []).push(u);
    zeilen.push('<details><summary>Übersprungene Bruchstücke</summary>', '');
    for (const [g, us] of Object.entries(nachGrund)) {
      zeilen.push(`**${g}** (${us.length}): ` + us.slice(0, 40).map(u => `\`${ersteZeile(u.code).slice(0, 70).replace(/`/g, "'")}\``).join(', ') + (us.length > 40 ? ' …' : ''), '');
    }
    zeilen.push('</details>', '');
    const mehr = S.uebersprungen.filter(u => u.code.includes('\n'));
    if (mehr.length) {
      zeilen.push(`<details><summary>Mehrzeilige Bruchstücke (${mehr.length}) – prüfen, ob sie doch vollständige Beispiele sind</summary>`, '');
      for (const u of mehr) zeilen.push(`- ${ortText(u.orte[0])} (${u.grund})`, '', '  ```r', ...u.code.split('\n').map(l => '  ' + l), '  ```');
      zeilen.push('</details>', '');
    }
  }
}

/* ---------- Gesamtausgabe ---------- */
const top = [...alleUrsachen.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 10);
const tabelle = ['| Kapitel | gelaufen | ok | Fehler | erwartet | übersprungen | Fragmente geprüft | unklar | mit Hinweis | Hinweis |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|---|',
  ...zusammenfassung.map(s => `| ${s.k} ${s.titel} | ${s.lauf} | ${s.ok} | ${s.fehler} | ${s.erwartet} | ${s.uebersprungen} | ${s.fragGeprueft} | ${s.unklar} | ${s.mitHinweis} | ${s.offen ? 'in Bearbeitung' : ''}${s.kapitelFehler ? ' kapitel.js-Fehler' : ''} |`)];
const sum = f => zusammenfassung.reduce((a, s) => a + s[f], 0);
tabelle.push(`| **Summe** | ${sum('lauf')} | ${sum('ok')} | ${sum('fehler')} | ${sum('erwartet')} | ${sum('uebersprungen')} | ${sum('fragGeprueft')} | ${sum('unklar')} | ${sum('mitHinweis')} | |`);

const kopf = [
  '# Befund: Code-Beispiele des Lernpfads gegen den ALLBUS', '',
  `Stand: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · Kapitel: ${kapitel.join(', ')} · Erzeugt von \`node scripts/codebeispiele-pruefen.mjs\``, '',
  'Regel: Jedes vollständige Beispiel läuft so, wie es dasteht, mit nur `library(tidyverse); library(mariposa); allbus <- read_spss(<ALLBUS>)`.',
  'Jedes Beispiel lief in einer frischen R-Umgebung (nur `allbus`), `⟦x⟧` mit dem Beispielwert `x`. SCRIPT läuft als Ganzes (wie in RStudio, nach Fehlern weiter).',
  '„Erwartet“: absichtlich kaputte Vorlagen (Reparieren, BROKEN), Code in Fehler-/Verwechslungstexten, Lücken (Name aus ⟦…⟧ fehlt), Schema-Code mit x/y.', '',
  ...tabelle, '',
  '## Häufigste Fehlerursachen', '',
  ...(top.length ? top.map(([u, x], i) => `${i + 1}. ${u.replace(/`/g, "'")} — ${x.n}× (${[...x.kapitel].join(', ')})`) : ['keine']), '',
];
fs.mkdirSync(path.dirname(berichtDatei), { recursive: true });
fs.writeFileSync(berichtDatei, [...kopf, ...zeilen].join('\n') + '\n');

console.log('\n' + tabelle.join('\n'));
if (top.length) { console.log('\nHäufigste Fehlerursachen:'); top.forEach(([u, x], i) => console.log(`  ${i + 1}. ${u} — ${x.n}× (${[...x.kapitel].join(', ')})`)); }
console.log(`\nBericht: ${rel(berichtDatei)}`);
process.exit(unerwartet ? 1 : 0);
