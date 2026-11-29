// Reine Hilfsfunktionen für scripts/codebeispiele-pruefen.mjs: Code aus Texten, Daten und JSX herauslösen,
// „vollständiges Beispiel“ von „Bruchstück“ unterscheiden und R-Fehler einordnen. Ohne Dateizugriff, darum testbar.

/** HTML-Entitäten, wie sie in kapitel.js, content.ts und JSX für Code vorkommen. */
export function entitaetenAufloesen(s) {
  return String(s)
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&');
}

/** HTML-Tags in einem Code-Ausschnitt entfernen (<mark>, <b>, <span> …), R-Pfeile `<-` bleiben. */
export function tagsEntfernen(s) {
  return String(s).replace(/<\/?[A-Za-z][^<>]*>/g, '');
}

/** Werkstatt-Lücken ⟦…⟧: Inhalte merken und durch ihren Beispielwert ersetzen (⟦x⟧ → x). */
export function platzhalterAufloesen(code) {
  const luecken = [];
  const aus = String(code).replace(/⟦([^⟧]*)⟧/g, (_, x) => { luecken.push(x); return x; });
  return { code: aus, luecken };
}

/** Begriffs-Marken ⟪Anzeige|id⟫ → Anzeige (kommen in Code nicht vor sollen, schaden aber nicht). */
export const markenWeg = s => String(s).replace(/⟪([^|⟫]*)(\|[^⟫]*)?⟫/g, '$1');

/** Kommentare und Zeichenketten ausblenden (für Heuristiken über die Code-Struktur). */
export function ohneStringsUndKommentare(code) {
  let aus = '', i = 0;
  while (i < code.length) {
    const c = code[i];
    if (c === '"' || c === "'" || c === '`') {
      const q = c; i++;
      while (i < code.length && code[i] !== q) { if (code[i] === '\\') i++; i++; }
      i++; aus += q + q; continue;
    }
    if (c === '#') { while (i < code.length && code[i] !== '\n') i++; continue; }
    aus += c; i++;
  }
  return aus;
}

const PIPE_START = /^[ \t]*[A-Za-z.][\w.]*[ \t]*(%>%|\|>)/m;
const ALLBUS_DATEN = [
  /\ballbus\s*(%>%|\|>)/,          // allbus %>% …
  /<-\s*allbus\b/,                 // x <- allbus …
  /\b[\w.]+\(\s*allbus\b/,         // frequency(allbus, …), ggplot(allbus, …)
  /\bread_spss\(\s*[^)\s]/,         // Startblock (mit Dateiangabe)
];

/**
 * Ist ein Code-Ausschnitt ein vollständiges Beispiel, das man so ausführen kann?
 * Vollständig: nutzt allbus als Datenstart (Pipe, Zuweisung, erstes Argument, read_spss) oder eine Zeile beginnt
 * mit `name %>%` (ein Datensatz, der dann im Beispiel selbst entstehen muss).
 * Bruchstück: Auslassung „…“, endet offen (Pipe, +, Komma, Klammer), unausgeglichene Klammern, kein Datensatz.
 * Gibt { vollstaendig, grund } zurück.
 */
export function vollstaendigkeit(code) {
  const roh = String(code).trim();
  if (!roh) return { vollstaendig: false, grund: 'leer' };
  if (roh.includes('…')) return { vollstaendig: false, grund: 'Auslassung …' };
  const s = ohneStringsUndKommentare(roh).trim();
  if (!s) return { vollstaendig: false, grund: 'nur Kommentar' };
  if (/(%>%|\|>|\+|,|\(|<-|=|~|-|\*|\/)$/.test(s)) return { vollstaendig: false, grund: 'endet offen' };
  if (/^(%>%|\|>|\+|,|\)|=)/.test(s)) return { vollstaendig: false, grund: 'beginnt mitten in einer Kette' };
  let tiefe = 0;
  for (const c of s) { if (c === '(' || c === '[' || c === '{') tiefe++; else if (c === ')' || c === ']' || c === '}') tiefe--; if (tiefe < 0) break; }
  if (tiefe !== 0) return { vollstaendig: false, grund: 'Klammern offen' };
  const ohneKomm = roh.replace(/#[^\n]*/g, '');
  if (ALLBUS_DATEN.some(r => r.test(ohneKomm)) || PIPE_START.test(ohneKomm)) return { vollstaendig: true, grund: '' };
  return { vollstaendig: false, grund: 'ohne Datensatz' };
}

/** Deutsch-Prosa außerhalb von Zeichenketten und Kommentaren? Dann ist ein ganzer String kein Code. */
export function istProsa(s) {
  const t = ohneStringsUndKommentare(String(s));
  return /[A-Za-zÄÖÜäöüß]{2,} [a-zäöüß]{2,} [a-zäöüß]{2,}/.test(t) || /[a-zäöüß][.:!?] [A-ZÄÖÜ]/.test(t);
}

/**
 * Code-Ausschnitte in einem Text (HTML aus kapitel.js/content.ts): <pre>…</pre>, <code>…</code>, `…`.
 * Gibt [{ code, art: 'pre'|'code'|'backtick', mehrzeilig }] zurück (entitätenfrei, ohne Tags).
 */
export function ausschnitteAusText(text) {
  const s = String(text), aus = [];
  const nimm = (roh, art) => {
    const code = entitaetenAufloesen(tagsEntfernen(roh)).replace(/^\n+|\s+$/g, '');
    if (code.trim()) aus.push({ code, art, mehrzeilig: code.includes('\n') });
  };
  let rest = s;
  rest = rest.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/g, (_, x) => { nimm(x, 'pre'); return ' '; });
  rest = rest.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/g, (_, x) => { nimm(x, 'code'); return ' '; });
  rest.replace(/`([^`\n]+(?:\n[^`]+)*)`/g, (_, x) => { nimm(x, 'backtick'); return ' '; });
  return aus;
}

/** Ist ein ganzer String (ohne HTML) selbst ein Stück R-Code? */
export function stringIstCode(s) {
  const t = String(s);
  if (/<\/?[A-Za-z][^<>]*>/.test(t.replace(/<-/g, ''))) return false;
  if (istProsa(t)) return false;
  return vollstaendigkeit(t).vollstaendig;
}

/** Steht der Ausschnitt in einem Zusammenhang, der einen Fehler absichtlich zeigt? (Pfad- oder Textsignal) */
export const ABSICHT_PFAD = /BROKEN|ERROR|FEHLER|WRONG|FALSCH|MIXUP|KAPUTT|verwechslung|(^|\.)says(\.|$)|(^|\.)why(\.|$)|fehler/i;
export const ABSICHT_TEXT = /repar|kaputt|absichtlich (falsch|kaputt|ein(en)? Fehler)|steckt (genau )?ein Fehler|Fehler eingebaut|einen Fehler ein|fehlerhaft|Tippfehler|<Mixup|Verwechslung|falsch geschrieben/i;

/** Schema-Code: zeigt nur die Form, mit Platzhalter-Namen wie x, y, alt, neu oder maß(). */
export function istSchema(code) {
  const s = ohneStringsUndKommentare(String(code));
  return /\(\s*(x|y|z|av|uv|alt|neu|var|variable|daten)\s*[,)~]/.test(s) || /(^|[\s(])daten\s*(%>%|\|>)/m.test(s) || /\by\s*~\s*x\b/.test(s) || /\b(maß|massnahme|funktion)\(/.test(s);
}

/** Fehlermeldung einordnen: Lücke (Name aus ⟦…⟧ fehlt), erwartet (absichtlich), Schema (x/y als Platzhalter) oder echt. */
export function fehlerEinordnen(meldung, { luecken = [], absicht = false, code = '' } = {}) {
  const m = String(meldung);
  const namen = [...m.matchAll(/(?:object|Objekt) '([^']+)' (?:not found|nicht gefunden)|Column `([^`]+)` doesn't exist|`([^`]+)` not found|Can't find column `([^`]+)`/g)]
    .map(x => x[1] || x[2] || x[3] || x[4]);
  const lueckenWoerter = new Set(luecken.flatMap(l => l.split(/[^\wÄÖÜäöüß.]+/)).filter(Boolean));
  if (namen.some(n => lueckenWoerter.has(n))) return 'Lücke';
  if (luecken.some(l => l.trim() === '') && /unexpected|unerwartet/.test(m)) return 'Lücke';
  if (absicht) return 'erwartet';
  if (code && istSchema(code)) return 'Schema';
  if (namen.length && namen.every(n => /^(x|y|z|x1|x2|var|variable|alt|neu|gruppe|av|uv)$/.test(n))) return 'Schema';
  return 'Fehler';
}

/** Häufige Fehlerursache aus einer R-Meldung (für die Top-10-Liste). */
export function ursache(meldung) {
  const m = String(meldung).replace(/\s+/g, ' ');
  let x;
  if ((x = m.match(/(?:object|Objekt) '([^']+)' (?:not found|nicht gefunden)/))) return `Objekt '${x[1]}' fehlt (nicht im Beispiel erzeugt)`;
  if ((x = m.match(/Column `([^`]+)` doesn't exist/))) return `Spalte '${x[1]}' fehlt (nicht im Beispiel erzeugt)`;
  if ((x = m.match(/could not find function "([^"]+)"|konnte Funktion "([^"]+)" nicht finden/))) return `Funktion '${x[1] || x[2]}' unbekannt`;
  if ((x = m.match(/Unknown argument `([^`]+)` of `([^`]+)`/))) return `Argument '${x[1]}' unbekannt in ${x[2]}`;
  if ((x = m.match(/unused argument \(([^=)]+)/))) return `unbenutztes Argument '${x[1].trim()}'`;
  if (/unexpected|unerwartet/.test(m)) return 'Syntaxfehler (parse)';
  if (/Zeitlimit|time limit|elapsed time/i.test(m)) return 'Zeitlimit überschritten';
  return m.slice(0, 90);
}

/**
 * Code-Stellen in einer TSX-Datei. Erkennt <pre>…</pre>, <code>…</code> (JSX-Text, {'…'}, {`…`}, {NAME})
 * und Template-Literale, die wie R-Code aussehen. Gibt [{ code, zeile, art, kontext, dynamisch }] zurück.
 * `konstante(name)` liefert den Text einer Konstante (aus den Kapiteldaten oder der Datei) oder undefined.
 */
export function ausschnitteAusTsx(roh, konstante = () => undefined) {
  // Kommentare (/* … */, {/* … */}, // am Zeilenanfang) sind nicht sichtbar: ausblenden, Zeilenumbrüche behalten.
  const quelle = String(roh)
    .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
    .replace(/^([ \t]*)\/\/[^\n]*/gm, (m, ws) => ws + ' '.repeat(m.length - ws.length));
  const aus = [], belegt = [];
  const zeileVon = i => quelle.slice(0, i).split('\n').length;
  const kontextVon = i => quelle.slice(Math.max(0, i - 400), i);
  const jsxText = roh => {
    let dyn = false;
    let t = roh
      .replace(/\{\s*'((?:[^'\\]|\\.)*)'\s*\}/g, (_, x) => x.replace(/\\n/g, '\n').replace(/\\'/g, "'"))
      .replace(/\{\s*"((?:[^"\\]|\\.)*)"\s*\}/g, (_, x) => x.replace(/\\n/g, '\n').replace(/\\"/g, '"'))
      .replace(/\{\s*`([^`]*)`\s*\}/g, (_, x) => { if (x.includes('${')) dyn = true; return x.replace(/\$\{[^}]*\}/g, '1'); })
      .replace(/\{\s*([A-Z][A-Z0-9_]*)\s*\}/g, (m, name) => { const k = konstante(name); if (typeof k === 'string') return k; dyn = true; return ''; })
      .replace(/\{[^{}]*\}/g, () => { dyn = true; return ''; });
    t = entitaetenAufloesen(tagsEntfernen(t));
    return { t, dyn };
  };
  for (const [re, art] of [[/<pre\b[^>]*>([\s\S]*?)<\/pre>/g, 'pre'], [/<code\b[^>]*>([\s\S]*?)<\/code>/g, 'code']]) {
    for (const m of quelle.matchAll(re)) {
      if (/\{[^}]*\.map\(/.test(m[1])) continue; // Ausgaben, die aus Zeilen gebaut werden
      const { t, dyn } = jsxText(m[1]);
      const code = t.replace(/^\n+|\s+$/g, '');
      if (!code.trim()) continue;
      belegt.push([m.index, m.index + m[0].length]);
      aus.push({ code, zeile: zeileVon(m.index), art, kontext: kontextVon(m.index), dynamisch: dyn });
    }
  }
  // Template-Literale außerhalb von <pre>/<code>, die wie R aussehen (z. B. Konstanten, code-Props)
  for (const m of quelle.matchAll(/`((?:[^`\\]|\\.)*)`/g)) {
    if (belegt.some(([a, b]) => m.index >= a && m.index < b)) continue;
    const roh = m[1];
    if (!/allbus|%>%|\|>/.test(roh)) continue;
    const dyn = roh.includes('${');
    const code = roh.replace(/\$\{[^}]*\}/g, '1').replace(/\\`/g, '`').replace(/\\\\/g, '\\');
    if (istProsa(code) && !code.includes('\n')) continue;
    aus.push({ code, zeile: zeileVon(m.index), art: 'literal', kontext: kontextVon(m.index), dynamisch: dyn });
  }
  return aus;
}

/** Sagt der Text nahe am Fragment, wie man die Variable bildet (Vorlage, Schritt, Aufgabe, „bilde …“)? */
export const HINWEIS_BILDEN = /wie in der Vorlage|\bbilde|aus Schritt|\bAufgabe/i;
export function hinweisImText(text) {
  return HINWEIS_BILDEN.test(markenWeg(tagsEntfernen(String(text || ''))));
}

/** Fragment einordnen: 'ok' (alle Namen im ALLBUS oder im Fragment erzeugt), 'mit Hinweis' oder 'unklar'. */
export function fragmentKlasse(unbekannt, umfelder = []) {
  if (!unbekannt || !unbekannt.length) return 'ok';
  return umfelder.some(hinweisImText) ? 'mit Hinweis' : 'unklar';
}
