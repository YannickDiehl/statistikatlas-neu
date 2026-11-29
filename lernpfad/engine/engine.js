/* Lernpfad-Engine: ein Kapitel mit Aufgaben, Verstehen, Mitnehmen, Lernjournal und Konsole (webR).
   Kapitelinhalte kommen aus daten.js (content.ts des Atlas), kapitel.js (Aufgaben) und dem React-Bündel (Verstehen, Mitnehmen). */
'use strict';
const D = window.KDATEN;
const T = D.TEMPLATES;
const $ = (s, el = document) => el.querySelector(s);
/* Marken ⟪…⟫ nie in Journal-Daten oder Export übernehmen (Texte aus Aufgaben, Schritten, Kapitel-Meta). */
const ohne = s => (window.Begriffe?.ohne ?? (x => x))(String(s ?? ''));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const codeHtml = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

/* ---------- Kapitel: Meta (aus der Seite), Daten (daten.js) und Aufgaben (kapitel.js) ---------- */
const META = window.KMETA;
const NR = META.nr, PFX = 'k' + String(NR).padStart(2, '0');
const bild = (key, label) => ({ art: 'bild', label, titel: label.replace(/^Bild: /, ''), key });
const warum = (label, html, grund) => ({ art: 'warum', label, titel: label, html, grund });
/** Ausgebautes „?“-Fenster: Kurz gesagt, Denkweg (Fragen ohne Antworten), Bild aus „Verstehen“, Verwechslung. */
const denk = (label, o) => ({ art: 'warum', label, titel: label, grund: o.grund, denk: o });
/** Ein Satz mit genau einem Schlusszeichen: hängt einen Punkt an, wenn keiner (oder ? !) dasteht. */
const satzEnde = t => (/[.?!…]$/.test(String(t).trim()) ? String(t).trim() : `${String(t).trim()}.`);
const probier = (label, html, code, aufgabe) => ({ art: 'code', label, titel: label, html, code, aufgabe, idee: label });
const KAP = window.KAPITEL({ D, T, esc, codeHtml, bild, warum, probier, denk });
const BILD = KAP.BILD || {};
const TASKS = KAP.TASKS;
const FREI = KAP.FREI || {};
const ALLE_SCHRITTE = TASKS.flatMap(t => t.schritte.map(s => ({ ...s, aufgabe: t })));
/* Aufgaben mit `uebung: true` stehen im Reiter „Übungsaufgaben“ (zum Üben daheim), die übrigen im Reiter „Aufgaben“ (Kern der Sitzung).
   Angezeigt wird je Reiter gezählt („Aufgabe 2“, „Übung 1“) oder `nr`; die Ids (a3, a4 …) bleiben, damit der Fortschritt erhalten bleibt. */
const KERN = TASKS.filter(t => !t.uebung), UEB = TASKS.filter(t => t.uebung);
const tNr = t => t.nr ?? ((t.uebung ? UEB : KERN).indexOf(t) + 1);
const tMarke = t => (t.uebung ? 'Ü' : 'A') + tNr(t);
const tName = t => `${t.uebung ? 'Übung' : 'Aufgabe'} ${tNr(t)}`;

try { localStorage.setItem('lernpfad-letzte', META.kapitel); } catch { /* egal */ }
/* ---------- Kapitel-Menü: wenn die linke Leiste fehlt (schmale Bildschirme, Journal offen), öffnet „☰ Kapitel“ sie als Schublade ---------- */
const KapMenue = {
  offen(an, fokus) {
    const nav = document.getElementById('sitzungen'), knopf = document.getElementById('kap-menue');
    an = an ?? !nav.classList.contains('schublade');
    nav.classList.toggle('schublade', an); document.getElementById('kap-schleier').hidden = !an; knopf.setAttribute('aria-expanded', an);
    // Fokus auf das aktuelle Kapitel (aria-current, kein Link) bzw. den ersten Link; zu: zurück auf „☰ Kapitel“.
    if (an) { const jetzt = nav.querySelector('li.jetzt'); (jetzt || nav).scrollIntoView({ block: 'center' }); if (jetzt) { jetzt.tabIndex = -1; jetzt.focus({ preventScroll: true }); } else nav.querySelector('a')?.focus({ preventScroll: true }); }
    else if (fokus !== false) knopf.focus({ preventScroll: true });
  },
};
document.getElementById('kap-menue').onclick = () => KapMenue.offen();
document.getElementById('kap-schleier').onclick = () => KapMenue.offen(false);
// Barrierefreiheit Stufe 4: Geht der Fokus per Tastatur aus der Schublade (Tab nach dem letzten Kapitel), schließt sie sich, ohne den
// Fokus zurückzuholen; sonst läge der Fokus unsichtbar hinter Schublade und Schleier. Antippen einer leeren Stelle (kein Ziel) zählt nicht.
document.getElementById('sitzungen').addEventListener('focusout', e => {
  const nav = e.currentTarget, z = e.relatedTarget;
  if (nav.classList.contains('schublade') && z && !nav.contains(z) && z.id !== 'kap-menue') KapMenue.offen(false, false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('sitzungen').classList.contains('schublade')) { e.stopImmediatePropagation(); KapMenue.offen(false); } }, true);


/* ---------- Gespeicherter Stand (nur Bequemlichkeit) ---------- */
const KEY = PFX + '-fokus-v1' + (META.speicher ? '-' + META.speicher : '');
let S = { fertig: {}, wahl: {}, antwort: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* ohne Speicher */ }
const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* egal */ } };

/* ---------- Werkstatt: Marken ---------- */
function marken(vorlage) {
  const ranges = []; let code = '', last = 0;
  for (const m of vorlage.matchAll(/⟦(.*?)⟧/g)) {
    code += vorlage.slice(last, m.index);
    ranges.push({ from: code.length, to: code.length + m[1].length, wort: m[1] });
    code += m[1]; last = m.index + m[0].length;
  }
  return { code: code + vorlage.slice(last), ranges };
}
function malen(code, ranges) {
  return RFarbe.html(code, ranges) + '\n';
}

/* ---------- Code-Block auf der Seite: dokumentiert, nicht editierbar ---------- */
const zielVon = code => (code.match(/^#\s*(.+)$/m) || [, ''])[1];
const brauchstVon = code => [...new Set([...code.matchAll(/([A-Za-z_][\w.]*)\(/g)].map(m => m[1] + '()'))];
let cbZahl = 0;
function codeBlock(key, schritt, aufgabe) {
  const v = T[key]; const p = marken(v.code);
  const el = document.createElement('div'); el.className = 'cb'; el.dataset.key = key;
  const tid = 'cbt-' + (++cbZahl); // Titel als Beschreibung der Knöpfe: viele Knöpfe heißen „→ Journal“ (Barrierefreiheit Stufe 4)
  if (S.vorlage === 'selbst') {
    el.classList.add('selbst');
    el.innerHTML = `<div class="cb-kopf"><span class="cb-titel" id="${tid}">${esc(v.title)}</span>
      <button type="button" class="ins-journal" data-key="${key}" aria-describedby="${tid}">→ Journal</button><button type="button" data-a="zeigen" aria-expanded="false" aria-describedby="${tid}">Vorlage zeigen</button></div>
      <p class="cb-ziel"><b>Ziel:</b> ${esc(zielVon(p.code))}.<span class="brauchst">Du brauchst: ${brauchstVon(p.code).map(f => `<code>${esc(f)}</code>`).join(' ')}</span></p>
      <pre hidden aria-label="${esc(v.title)}">${malen(p.code, p.ranges).replace(/\n$/, '')}</pre>`;
    $('.ins-journal', el).onclick = () => Journal.holen(key, schritt, aufgabe);
    $('[data-a=zeigen]', el).onclick = ev => { const pre = $('pre', el); pre.hidden = !pre.hidden; ev.target.textContent = pre.hidden ? 'Vorlage zeigen' : 'Vorlage verbergen'; ev.target.setAttribute('aria-expanded', !pre.hidden); };
    return el;
  }
  el.innerHTML = `<div class="cb-kopf"><span class="cb-titel" id="${tid}">${esc(v.title)}</span>
    <button type="button" class="ins-journal" data-key="${key}" aria-describedby="${tid}">→ Journal</button><button type="button" data-a="kopie" aria-describedby="${tid}">Kopieren</button></div>
    <pre aria-label="${esc(v.title)}">${malen(p.code, p.ranges).replace(/\n$/, '')}</pre>
    ${p.ranges.length ? `<p class="cb-stellen">Im Journal anpassen: ${p.ranges.map(r => `<mark>${esc(r.wort)}</mark>`).join(' ')}</p>` : ''}`;
  $('.ins-journal', el).onclick = () => Journal.holen(key, schritt, aufgabe);
  $('[data-a=kopie]', el).onclick = async ev => { try { await navigator.clipboard.writeText(p.code); ev.target.textContent = 'Kopiert ✓'; Ansage.sag('Code kopiert.'); setTimeout(() => ev.target.textContent = 'Kopieren', 1500); } catch { Ansage.sag('Kopieren ging nicht. Markiere den Code und kopiere ihn selbst.'); } };
  return el;
}

/* ---------- Editor im Journal (mit gelben Stellen) ---------- */
function editor(block, beiAenderung, beiLauf) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<div class="wk-editor"><div class="wk-nr" aria-hidden="true"></div><div class="wk-feld"><pre class="wk-back" aria-hidden="true"></pre>
    <textarea autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Code: ${esc(ohne(block.titel))}" aria-describedby="editor-hilfe" placeholder="${block.frei ? 'Dein Code, zum Beispiel allbus %>% …' : block.hinweis ? 'Schreib hier deinen Code. Die Vorlage siehst du links unter „Vorlage zeigen“.' : ''}"></textarea></div></div><p class="wk-stellen" ${block.ranges.length ? '' : 'hidden'}></p>`;
  const ta = $('textarea', wrap), back = $('.wk-back', wrap), nr = $('.wk-nr', wrap), st = $('.wk-stellen', wrap);
  let alt = block.code;
  const zeichnen = () => {
    back.innerHTML = malen(ta.value, block.ranges);
    const n = ta.value.split('\n').length;
    nr.innerHTML = Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join(''); ta.rows = n;
    if (!st.hidden) st.innerHTML = block.ranges.length ? 'Anpassen: ' + block.ranges.map(r => `<mark>${esc(r.wort)}</mark>`).join(' ') : '✓ Alle gelben Stellen angepasst.';
  };
  ta.value = block.code; zeichnen();
  // Rückgängig stellt auch die gelben Stellen wieder her.
  ta.verlaufExtra = { holen: () => block.ranges.map(r => ({ ...r })), setzen: v => { block.ranges = v; zeichnen(); beiAenderung(); } };
  ta.addEventListener('input', () => {
    const neu = ta.value; let a = 0;
    while (a < alt.length && a < neu.length && alt[a] === neu[a]) a++;
    let e1 = alt.length, e2 = neu.length;
    while (e1 > a && e2 > a && alt[e1 - 1] === neu[e2 - 1]) { e1--; e2--; }
    const d = e2 - e1;
    block.ranges = block.ranges.filter(r => !(a < r.to && e1 > r.from) && !(a === e1 && a > r.from && a < r.to)).map(r => r.from >= e1 ? { ...r, from: r.from + d, to: r.to + d } : r);
    alt = neu; block.code = neu; zeichnen(); beiAenderung();
  });
  ta.addEventListener('scroll', () => { back.scrollLeft = ta.scrollLeft; back.scrollTop = ta.scrollTop; });
  // Alt+Umschalt+O: zur Überschrift „Ausgabe“ dieses Blocks (der Fokus bleibt sonst im Editor).
  Tasten.an(ta, beiLauf, { ausgabe: () => {
    const aus = ta.closest('.jc')?.querySelector('.wk-aus');
    if (aus && !aus.hidden) $('.wk-aus-titel', aus)?.focus(); else Ansage.sag('Noch keine Ausgabe. Strg+Enter führt den Block aus.');
  } });
  return wrap;
}
/* ---------- Ansagen für Bildschirmleser: eine knappe Meldung statt jeder Ausgabezeile (#ansage, aria-live polite) ---------- */
const Ansage = {
  t: 0,
  sag(text) { const el = $('#ansage'); if (!el) return; clearTimeout(this.t); el.textContent = ''; this.t = setTimeout(() => { el.textContent = text; }, 90); },
};
/** Kurzfassung einer R-Ausgabe: „Ausgabe fertig: 3 Zeilen Text, 1 Tabelle, 1 Grafik.“ bzw. „Fehler: …“. */
function ausgabeKurz(o) {
  const n = (z, eins, mehr) => `${z} ${z === 1 ? eins : mehr}`;
  const fehler = (o.messages || []).filter(m => m.kind === 'error');
  if (fehler.length) { const t = fehler.map(m => m.text).join(' '); return `Fehler: ${t.length > 240 ? t.slice(0, 240) + ' …' : t}`; }
  const zeilen = String(o.text || '').replace(/\u0001lp-html:\d+\u0001/g, '').split('\n').filter(z => z.trim()).length;
  const anzahl = k => (o.messages || []).filter(m => m.kind === k).length;
  const teile = [
    zeilen && n(zeilen, 'Zeile Text', 'Zeilen Text'), o.html?.length && n(o.html.length, 'Tabelle', 'Tabellen'),
    (o.bilder || o.images || []).length && (n((o.bilder || o.images).length, 'Grafik', 'Grafiken') + (o.grafik?.html ? ' mit „Grafik als Tabelle“' : '')),
    anzahl('warning') && n(anzahl('warning'), 'Warnung', 'Warnungen'), anzahl('message') && n(anzahl('message'), 'Meldung', 'Meldungen'),
  ].filter(Boolean);
  return teile.length ? `Ausgabe fertig: ${teile.join(', ')}.` : 'Fertig, ohne Ausgabe.';
}
/* ---------- Grafik als Tabelle (Barrierefreiheit Stufe 2a): Wer die Grafik nicht sieht, liest dieselben Zahlen ----------
   R (grafik.R) beschreibt nach jedem Lauf mit Grafik die letzte ggplot-Grafik als HTML-Tabellen (o.grafik = { art, html }). Dazu kommt,
   wenn der Block aus einer Vorlage stammt, die neutrale Bildbeschreibung des Kapitels (BILDTEXTE in kapitel.js: was steht wo, ohne Befund).
   Unter der Grafik steht beides zugeklappt unter „Grafik als Tabelle“; der alt-Text nennt die Art der Grafik und verweist dorthin. */
const BILDTEXTE = KAP.BILDTEXTE || D.BILDTEXTE || {};
const PLOT_RE = /ggplot\(|geom_|stat_summary\(|\bplot\(|\bhist\(|\bbarplot\(/;
const codeNorm = c => String(c || '').replace(/\r/g, '').replace(/[ \t]+$/gm, '').trim();
/** Schlüssel der Vorlage, der ein Code genau entspricht (Konsole, Weiterdenken-Blöcke), sonst null. */
function vorlageZu(code) {
  const c = codeNorm(code); if (!c) return null;
  for (const [k, v] of Object.entries(T)) if (typeof v?.code === 'string' && codeNorm(marken(v.code).code) === c) return k;
  return null;
}
/** Gilt der Code noch als die Vorlage? Ja, wenn er sich höchstens an den gelben Stellen ⟦…⟧ unterscheidet. */
function wieVorlage(key, code) {
  const v = T[key]; if (typeof v?.code !== 'string') return false;
  const re = codeNorm(v.code).split(/⟦.*?⟧/).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]*?');
  return new RegExp('^' + re + '$').test(codeNorm(code));
}
/** Bildbeschreibung zu einem Lauf: { text, geaendert } oder null (keine Vorlage oder keine Beschreibung). */
function bildInfo(key, code) {
  const text = key && BILDTEXTE[key]; if (!text) return null;
  return { text: ohne(text), geaendert: !wieVorlage(key, code) };
}
/** Zugeklappter Bereich „Grafik als Tabelle“: Bildbeschreibung (falls da) und die Tabellen aus R, sonst ein ehrlicher Hinweis. */
function grafikTabelle(o) {
  const g = o.grafik || {}, bt = o.bildtext;
  let h = '';
  if (bt) h += `<p class="lp-g-bild"><b>Was steht wo:</b> ${codeHtml(bt.text)}</p>${bt.geaendert ? '<p class="lp-g-hinweis">Die Beschreibung gilt für die Vorlage, wie sie ist.</p>' : ''}`;
  if (g.html) h += `<div class="lp-g-rollen">${g.html}</div>`;
  else h += `<p class="lp-g-hinweis">${g.fehler ? 'Zu dieser Grafik ließ sich keine Tabelle bilden.'
    : 'Diese Grafik stammt nicht aus ggplot2 (etwa aus <code>plot()</code> oder <code>hist()</code>). Eine Tabelle gibt es nur für ggplot-Grafiken; die Zahlen dahinter zeigen zum Beispiel <code>frequency()</code> oder <code>describe()</code>.'}</p>`;
  return `<details class="grafik-tabelle"><summary>Grafik als Tabelle</summary>${h}</details>`;
}
/** alt-Text einer Grafik: Art und Verweis auf die Tabelle; bei mehreren Grafiken gehört die Tabelle zur letzten. */
function grafikAlt(o, i, n) {
  if (i < n - 1) return `Grafik aus R, ${i + 1} von ${n}. Die Tabelle unter „Grafik als Tabelle“ gehört zur letzten Grafik.`;
  const art = o.grafik?.art;
  return art ? `Grafik aus R: ${art}.${n > 1 ? ` Grafik ${n} von ${n}.` : ''} Beschreibung und Zahlen stehen darunter unter „Grafik als Tabelle“.`
    : 'Grafik aus R, nicht aus ggplot2. Mehr dazu darunter unter „Grafik als Tabelle“.';
}
/** Alle Grafiken eines Laufs (Journal, Vorschau, Export): Bild mit alt-Text, unter der letzten „Grafik als Tabelle“. */
function grafikenHtml(o) {
  const n = (o.bilder || []).length;
  return (o.bilder || []).map((u, i) => `<figure class="r-grafik"><img src="${u}" alt="${esc(grafikAlt(o, i, n))}">${i === n - 1 ? grafikTabelle(o) : ''}</figure>`).join('');
}
async function bildUrl(bmp) {
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; c.getContext('2d').drawImage(bmp, 0, 0);
  return c.toDataURL('image/png');
}

/* ---------- Lernjournal ---------- */
/** Zeilen, die nur in der Konsole Sinn ergeben (Hilfe, View), werden für das Rendern auskommentiert. */
const nurInteraktiv = code => code.split('\n').map(z => /^\s*(\?|View\(|help(\.search)?\(|vignette\(|browseVignettes\()/.test(z) ? `# ${z}  # nur in der Konsole sinnvoll` : z).join('\n');
/** iPad-Tastatur: typografische Anführungszeichen und Minus außerhalb von Zeichenketten in R-Zeichen umwandeln.
    Innerhalb von "…" bleibt alles, wie es ist (dort darf „so“ stehen). */
function geradeZeichen(code) {
  let aus = '', inStr = null, krumm = false;
  for (const ch of code) {
    if (inStr) {
      // Ein mit „“ geöffneter String endet auch an einem typografischen Zeichen; das wird dabei gerade.
      if (ch === inStr || (krumm && (inStr === '"' ? '“”' : '‘’').includes(ch))) { aus += inStr; inStr = null; continue; }
      aus += ch; continue;
    }
    if (ch === '"' || ch === "'") { inStr = ch; krumm = false; aus += ch; continue; }
    if ('“”„'.includes(ch)) { inStr = '"'; krumm = true; aus += '"'; continue; }
    if ('‘’‚'.includes(ch)) { inStr = "'"; krumm = true; aus += "'"; continue; }
    aus += ch === '−' ? '-' : ch;
  }
  return aus;
}
const kommentarKopf = b => (b.frei ? `# ${ohne(b.titel)}\n` : '') + (b.hinweis ? `# ${ohne(b.hinweis)}\n` : '');
const JKEY = PFX + '-journal-v1' + (META.speicher ? '-' + META.speicher : '');
const Journal = {
  bloecke: [], modus: 'bearbeiten', aus: new Map(), zahl: 0,
  laden() { try { const j = JSON.parse(localStorage.getItem(JKEY) || 'null'); if (j) { this.bloecke = (j.bloecke || []).map(b => { for (const f of ['text', 'titel', 'hinweis']) if (typeof b[f] === 'string') b[f] = ohne(b[f]); return b; }); this.zahl = j.zahl || 0; } } catch { /* leer */ } },
  sichern() {
    try { localStorage.setItem(JKEY, JSON.stringify({ bloecke: this.bloecke, zahl: this.zahl })); $('#j-status').textContent = 'Im Browser gespeichert, ' + new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr. Am Ende herunterladen.'; } catch { $('#j-status').textContent = 'Kann nicht im Browser speichern – bitte herunterladen.'; }
    const n = this.bloecke.filter(b => b.typ !== 'aufgabe').length;
    $('#ap-zahl').innerHTML = n ? `${n}<span class="sr-only"> ${n === 1 ? 'Block' : 'Blöcke'} im Journal</span>` : '';
    document.querySelectorAll('.ins-journal').forEach(b => { const drin = this.bloecke.some(x => x.key === b.dataset.key); b.classList.toggle('drin', drin); b.textContent = drin ? 'Im Journal ✓' : '→ Journal'; });
  },
  id() { return 'j' + (++this.zahl); },
  einordnen(aufgabe, neu) {
    // Reihenfolge wie in TASKS (Kern vor Übungen; die Ziffer der Id taugt nicht, „u1“ käme sonst vor „a2“).
    const B = this.bloecke, nr = a => { const i = TASKS.findIndex(t => t.id === a); return i < 0 ? TASKS.length : i; };
    if (!B.some(b => b.typ === 'aufgabe' && b.aufgabe === aufgabe)) {
      let pos = B.findIndex(b => b.typ === 'aufgabe' && nr(b.aufgabe) > nr(aufgabe)); if (pos < 0) pos = B.length;
      B.splice(pos, 0, { typ: 'aufgabe', id: this.id(), aufgabe });
    }
    let last = -1; B.forEach((b, i) => { if (b.aufgabe === aufgabe) last = i; });
    B.splice(last + 1, 0, ...neu.map(b => ({ ...b, id: this.id(), aufgabe })));
    this.sichern(); this.zeichnen();
    return B[last + 1].id;
  },
  holen(key, schritt, aufgabe) {
    Arbeitsplatz.offen(true);
    const da = this.bloecke.find(b => b.key === key);
    if (da) { this.zeigen(da.id); return; }
    let p = marken(T[key].code);
    let hinweis = null;
    if (S.vorlage === 'selbst') { hinweis = `Ziel: ${zielVon(p.code)}. Du brauchst: ${brauchstVon(p.code).join(', ')}`; p = { code: '', ranges: [] }; }
    const nr = aufgabe.schritte.indexOf(schritt) + 1;
    const id = this.einordnen(aufgabe.id, [{ typ: 'code', key, schritt: schritt.id, titel: ohne(`Schritt ${nr}: ${schritt.titel}`), hinweis: hinweis && ohne(hinweis), code: p.code, ranges: p.ranges }]);
    this.zeigen(id);
  },
  probierHolen(code, aufgabeId, titel) {
    Arbeitsplatz.offen(true);
    const id = this.einordnen(aufgabeId, [{ typ: 'code', key: null, vorlage: vorlageZu(code), schritt: null, frei: true, titel: ohne(titel), code: code.replace(/\n+$/, ''), ranges: [] }]);
    this.zeigen(id, true); fortschritt();
  },
  notiz(aufgabeId, text = '', art = 'notiz') {
    Arbeitsplatz.offen(true);
    const id = this.einordnen(aufgabeId, [{ typ: art, text }]);
    this.zeigen(id, true);
  },
  zeigen(id, fokus) {
    if (this.modus !== 'bearbeiten') this.umschalten('bearbeiten');
    const el = document.getElementById(id); if (!el) return;
    el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); el.classList.remove('blitz'); void el.offsetWidth; el.classList.add('blitz');
    const f = $(fokus ? 'textarea' : 'mark', el) ? $('textarea', el) : null; if (f) { f.focus({ preventScroll: true }); if (fokus) f.setSelectionRange(f.value.length, f.value.length); }
  },
  /** ✕ an einem Block: Hat er Inhalt, erst nachfragen (es gibt kein Rückgängig). Danach steht der Fokus auf dem nächsten Block
      (sonst dem vorigen bzw. der Überschrift des Journals), und die Entfernung wird angesagt (Barrierefreiheit Stufe 4). */
  weg(id) {
    const b = this.bloecke.find(x => x.id === id); if (!b) return;
    const inhalt = b.typ === 'code' ? (b.code || '').trim() : (b.text || '').trim();
    const name = b.typ === 'code' ? `den Block „${ohne(b.titel)}“` : b.typ === 'ergebnis' ? 'das Ergebnis' : 'die Notiz';
    if (inhalt && !confirm(`Willst du ${name} aus dem Journal entfernen?\n\nDas lässt sich nicht rückgängig machen.`)) return;
    const reihe = this.bloecke.filter(x => x.typ !== 'aufgabe'), i = reihe.indexOf(b), nach = reihe[i + 1] || reihe[i - 1];
    this._weg(id); fortschritt();
    const ziel = nach && document.getElementById(nach.id);
    (ziel?.querySelector('textarea') || $('#j-titel')).focus({ preventScroll: false });
    Ansage.sag(`${b.typ === 'code' ? 'Block' : b.typ === 'ergebnis' ? 'Ergebnis' : 'Notiz'} entfernt.`);
  },
  _weg(id) { this.bloecke = this.bloecke.filter(b => b.id !== id); this.bloecke = this.bloecke.filter(b => b.typ !== 'aufgabe' || this.bloecke.some(x => x.typ !== 'aufgabe' && x.aufgabe === b.aufgabe)); this.sichern(); this.zeichnen(); },
  async lauf(b, el) {
    const aus = $('.wk-aus', el); aus.hidden = false;
    const status = $('.wk-status', aus); status.hidden = false;
    $('.ausgabe-text', aus).hidden = true; $('.ausgabe-teile', aus)?.remove(); $('.meldungen', aus).innerHTML = ''; $('.bilder', aus).innerHTML = '';
    if (!R.datei) { status.innerHTML = 'Erst die ALLBUS-Datei wählen. <button type="button" class="klein-knopf" data-datei>Datei wählen</button>'; Ansage.sag('Erst die ALLBUS-Datei wählen. Der Knopf „Datei wählen“ steht unter dem Block.'); return; }
    status.textContent = R.bereit ? 'R rechnet …' : 'R startet (beim ersten Mal bis zu einer Minute) …';
    if (!R.bereit) Ansage.sag('R startet, beim ersten Mal bis zu einer Minute.');
    let code = b.code; Umgebung.merken(code); const hb = hilfeBefehl(code);
    if (hb) { hb.aktion(); if (!hb.rest) { status.textContent = `${hb.text} steht unten im Reiter Help.`; Ansage.sag(status.textContent); return; } code = hb.rest; }
    const o = await R.lauf(code, true);
    // Das Journal behält nur das PNG; das ImageBitmap gleich freigeben (Safari hält es sonst bis zur Speicherbereinigung im Grafikspeicher).
    const bilder = []; for (const bmp of o.images) { bilder.push(await bildUrl(bmp)); bmp.close?.(); }
    this.aus.set(b.id, { text: o.text, messages: o.messages, bilder, html: o.html || [], grafik: o.grafik, bildtext: bilder.length ? bildInfo(b.key || b.vorlage, b.code) : null });
    this.ausgabe(b, el);
    Ansage.sag(ausgabeKurz(this.aus.get(b.id)));
    if (b.schritt && !o.messages.some(m => m.kind === 'error')) fertig(b.schritt);
    Konsole.umgebung(true);
  },
  ausgabe(b, el) {
    const o = this.aus.get(b.id); const aus = $('.wk-aus', el); if (!o) return;
    aus.hidden = false; const status = $('.wk-status', aus); status.hidden = true;
    const txt = $('.ausgabe-text', aus); $('.ausgabe-teile', aus)?.remove();
    if (o.html?.length) { txt.hidden = true; txt.insertAdjacentHTML('afterend', `<div class="ausgabe-teile">${ausgabeHtml(o.text, o.html)}</div>`); }
    else { txt.hidden = !o.text; txt.textContent = o.text; }
    $('.meldungen', aus).innerHTML = o.messages.map(m => `<li class="${m.kind}">${m.kind === 'error' ? 'Fehler: ' : m.kind === 'warning' ? 'Warnung: ' : ''}${esc(m.text)}</li>`).join('');
    $('.bilder', aus).innerHTML = grafikenHtml(o);
    if (!o.text && !o.messages.length && !o.bilder.length) { status.hidden = false; status.textContent = 'Fertig, ohne Ausgabe.'; }
  },
  zeichnen() {
    const box = $('#j-inhalt');
    if (this.modus === 'vorschau') { box.innerHTML = `<div class="vorschau">${this.vorschauHtml()}</div>`; return; }
    box.innerHTML = '';
    const start = document.createElement('div'); start.className = 'jc start';
    start.innerHTML = `<div class="jc-kopf"><h4 class="lbl">Startblock</h4><span style="font-size:12.5px;color:var(--mute)">lädt die Pakete und liest den ALLBUS ein</span><button type="button" class="run" aria-label="Ausführen: Startblock"><span aria-hidden="true">▶</span> Ausführen</button></div><pre class="start-code" aria-label="Code des Startblocks">${esc(T.start.code)}</pre><div class="wk-aus" hidden><div class="wk-status"></div></div>`;
    $('.run', start).onclick = async () => {
      const aus = $('.wk-aus', start), st = $('.wk-status', start); aus.hidden = false;
      if (!R.datei) { st.innerHTML = 'Erst die ALLBUS-Datei wählen. <button type="button" class="klein-knopf" data-datei>Datei wählen</button>'; Ansage.sag('Erst die ALLBUS-Datei wählen. Der Knopf „Datei wählen“ steht unter dem Startblock.'); return; }
      st.textContent = 'Liest den ALLBUS ein …'; Umgebung.merken(T.start.code); Ansage.sag(R.bereit ? 'Liest den ALLBUS ein.' : 'R startet und liest den ALLBUS ein, beim ersten Mal bis zu einer Minute.');
      const o = await R.lauf(T.start.code, true);
      st.textContent = o.messages.some(m => m.kind === 'error') ? 'Fehler: ' + o.messages.map(m => m.text).join(' ') : 'Fertig: allbus steht im Environment.';
      Ansage.sag(st.textContent);
      Konsole.umgebung(true);
    };
    box.append(start);
    const B = this.bloecke;
    if (!B.length) {
      box.insertAdjacentHTML('beforeend', '<p class="j-leer">Noch leer. Hol dir Code aus den Aufgaben mit <b>→ Journal</b>, oder leg hier selbst einen Block an. Ergebnisse aus „Ergebnis festhalten“ landen auch hier.</p>');
      box.append(this.endKnoepfe(() => 0, null)); return;
    }
    // Blöcke ohne Aufgabe stehen oben, direkt unter dem Startblock.
    let ziel = document.createElement('div'); ziel.className = 'j-bloecke j-oben'; box.append(ziel);
    ziel.append(this.zwischen(0, null));
    B.forEach((b, i) => {
      if (b.typ === 'aufgabe') {
        const t = TASKS.find(x => x.id === b.aufgabe);
        const sek = document.createElement('section'); sek.className = 'j-abschnitt'; sek.id = b.id;
        sek.innerHTML = `<div class="j-h"><span class="st c7" aria-hidden="true">${tMarke(t)}</span><h3>${tName(t)}: ${esc(ohne(t.titel))}</h3></div><p class="j-frage">${esc(ohne(t.frage))}</p><div class="j-bloecke"></div>`;
        sek.append(this.endKnoepfe(() => this.bloecke.map(x => x.aufgabe).lastIndexOf(t.id) + 1, t.id));
        box.append(sek); ziel = $('.j-bloecke', sek);
        ziel.append(this.zwischen(i + 1, b.aufgabe));
        return;
      }
      if (b.typ === 'code') {
        const el = document.createElement('div'); el.className = 'jc' + (b.frei ? ' frei-block' : ''); el.id = b.id;
        // Barrierefreiheit Stufe 4: Der Titel ist eine Überschrift (Sprung von Block zu Block), Knöpfe nennen den Block.
        el.innerHTML = `<div class="jc-kopf"><h4 class="lbl" title="${esc(ohne(b.titel))}">${esc(ohne(b.titel))}</h4><button type="button" class="run" aria-label="Ausführen: ${esc(ohne(b.titel))}"><span aria-hidden="true">▶</span> Ausführen</button><button type="button" class="weg" aria-label="Block entfernen: ${esc(ohne(b.titel))}">✕</button></div>`;
        if (b.hinweis) el.insertAdjacentHTML('beforeend', `<p class="jc-hinweis">${esc(b.hinweis)}</p>`);
        el.append(editor(b, () => this.sichern(), () => this.lauf(b, el)));
        el.insertAdjacentHTML('beforeend', '<div class="wk-aus" hidden><h5 class="label wk-aus-titel" tabindex="-1">Ausgabe</h5><div class="wk-status"></div><pre class="ausgabe-text" hidden></pre><ul class="meldungen"></ul><div class="bilder"></div></div>');
        $('.run', el).onclick = () => this.lauf(b, el);
        $('.weg', el).onclick = () => this.weg(b.id);
        ziel.append(el); this.ausgabe(b, el);
      } else {
        const el = document.createElement('div'); el.className = 'jn' + (b.typ === 'ergebnis' ? ' ergebnis' : ''); el.id = b.id;
        el.innerHTML = `<textarea rows="2" aria-label="${b.typ === 'ergebnis' ? 'Ergebnis' : 'Deine Notiz'}" placeholder="Deine Notiz: Was fällt dir auf? Was bedeutet das Ergebnis?"></textarea><button type="button" class="weg" aria-label="${b.typ === 'ergebnis' ? 'Ergebnis' : 'Notiz'} entfernen">✕</button>`;
        const ta = $('textarea', el); ta.value = b.text;
        const hoch = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
        ta.oninput = () => { b.text = ta.value; hoch(); this.sichern(); };
        $('.weg', el).onclick = () => this.weg(b.id);
        ziel.append(el); requestAnimationFrame(hoch);
      }
      // Einfügestelle nach jedem Block; am Ende eines Abschnitts stehen stattdessen die sichtbaren Knöpfe.
      const n = B[i + 1];
      if (n && !(b.aufgabe && n.typ === 'aufgabe')) ziel.append(this.zwischen(i + 1, b.aufgabe));
    });
    if (!B.some(b => b.typ === 'aufgabe')) box.append(this.endKnoepfe(() => this.bloecke.length, null));
  },
  /** Neuer leerer Block an Stelle pos (Index in bloecke), zugehörig zu einer Aufgabe oder frei (null). */
  einfuegen(pos, aufgabe, typ) {
    Arbeitsplatz.offen(true);
    const b = typ === 'code' ? { typ: 'code', key: null, schritt: null, frei: true, titel: 'Eigener Code', code: '', ranges: [] } : { typ: 'notiz', text: '' };
    b.id = this.id(); b.aufgabe = aufgabe;
    this.bloecke.splice(Math.max(0, Math.min(pos, this.bloecke.length)), 0, b);
    this.sichern(); this.zeichnen(); this.zeigen(b.id, true); fortschritt();
  },
  /** Schmale Einfügestelle zwischen zwei Blöcken: „+“, bei Zeigen oder Tippen „+ Code“ und „+ Notiz“. */
  zwischen(pos, aufgabe) {
    const d = document.createElement('div'); d.className = 'j-zw';
    d.innerHTML = '<button type="button" class="j-zw-plus" aria-expanded="false" title="Hier einen Block einfügen"><span aria-hidden="true">+</span><span class="sr-only">Hier einen Block einfügen</span></button><span class="j-zw-wahl"><button type="button" data-t="code">+ Code</button><button type="button" data-t="notiz">+ Notiz</button></span>';
    const plus = $('.j-zw-plus', d);
    plus.onclick = () => { const auf = !d.classList.contains('offen'); d.classList.toggle('offen', auf); plus.setAttribute('aria-expanded', auf); if (auf) $('[data-t=code]', d).focus(); };
    d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget)) { d.classList.remove('offen'); plus.setAttribute('aria-expanded', 'false'); } });
    d.querySelectorAll('[data-t]').forEach(k => k.onclick = () => this.einfuegen(pos, aufgabe, k.dataset.t));
    return d;
  },
  /** Sichtbare Knöpfe am Ende eines Abschnitts (oder des leeren Journals). */
  endKnoepfe(pos, aufgabe) {
    const d = document.createElement('div'); d.className = 'j-ende';
    d.innerHTML = '<button type="button" class="j-plus" data-t="code">+ Code-Block</button><button type="button" class="j-plus" data-t="notiz">+ Notiz</button>';
    d.querySelectorAll('[data-t]').forEach(k => k.onclick = () => this.einfuegen(pos(), aufgabe, k.dataset.t));
    return d;
  },
  vorschauHtml() {
    let h = `<h1>Sitzung ${NR}: ${esc(ohne(META.titel))}</h1><p class="sub">Mein Lernjournal</p><pre>${esc(T.start.code)}</pre>`;
    for (const b of this.bloecke) {
      const t = TASKS.find(x => x.id === b.aufgabe);
      if (b.typ === 'aufgabe') h += `<h2>${tName(t)}: ${esc(ohne(t.titel))}</h2><p><em>${esc(ohne(t.frage))}</em></p>`;
      else if (b.typ === 'code') {
        h += `<pre>${esc(kommentarKopf(b) + b.code)}</pre>`;
        const o = this.aus.get(b.id);
        if (o) { if (o.html?.length) h += ausgabeHtml(o.text, o.html, 'out'); else if (o.text) h += `<pre class="out">${esc(o.text)}</pre>`; for (const m of o.messages) h += `<pre class="out">${esc((m.kind === 'warning' ? 'Warnung: ' : m.kind === 'error' ? 'Fehler: ' : '') + m.text)}</pre>`; h += grafikenHtml(o); }
      } else if (b.typ === 'ergebnis') { const [kopf, ...z] = b.text.trim().split('\n'); h += `<p><strong>${esc(kopf)}</strong></p><ul>${z.filter(x => x.trim()).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; }
      else if (b.text.trim()) h += b.text.trim().split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
    }
    return h;
  },
  qmd() {
    const lbl = new Set();
    let s = '---\ntitle: "Sitzung ' + NR + ': ' + ohne(META.titel).replace(/"/g, "'") + '"\nsubtitle: "Mein Lernjournal"\nauthor: "Dein Name"\ndate: today\nlang: de\nformat:\n  html:\n    toc: true\n    embed-resources: true\nexecute:\n  error: true\n---\n\n'
      + '<!-- So wird daraus ein Dokument: Leg diese Datei in denselben Ordner wie die ALLBUS-Datei (ZA8831_v1-3-0.sav),\n     öffne sie in RStudio und klick oben auf „Render“. Fehler im Code halten das Rendern nicht an,\n     sie stehen dann im Dokument unter dem jeweiligen Block. -->\n\n';
    s += '```{r}\n#| label: start\n#| message: false\n# Liegt die ALLBUS-Datei im selben Ordner wie dieses Dokument, findet R sie.\n' + T.start.code.replace(/^# .*\n/, '') + '\n```\n';
    for (const b of this.bloecke) {
      const t = TASKS.find(x => x.id === b.aufgabe);
      if (b.typ === 'aufgabe') s += `\n## ${tName(t)}: ${ohne(t.titel)}\n\n*${ohne(t.frage)}*\n`;
      else if (b.typ === 'code') {
        const l0 = b.schritt || (b.aufgabe || 'eigen') + '-probieren'; let l = l0, k = 2; while (lbl.has(l)) l = l0 + '-' + k++; lbl.add(l);
        s += '\n```{r}\n#| label: ' + l + '\n' + this.figAlt(b) + kommentarKopf(b) + nurInteraktiv(b.code.replace(/\n+$/, '')) + '\n```\n';
      } else if (b.typ === 'ergebnis') { const [kopf, ...z] = b.text.trim().split('\n'); s += `\n**${kopf}**\n\n` + z.filter(x => x.trim()).map(x => '- ' + x).join('\n') + '\n'; }
      else if (b.text.trim()) s += '\n' + b.text.trim() + '\n';
    }
    return s;
  },
  /** Alternativtext für das gerenderte Dokument (Quarto: #| fig-alt): Art der Grafik aus dem letzten Lauf und, wenn der Code
      noch die Vorlage ist, die Bildbeschreibung (was steht wo). Nur bei Blöcken, die eine Grafik zeichnen (Barrierefreiheit Stufe 4). */
  figAlt(b) {
    if (!PLOT_RE.test(b.code || '')) return '';
    const art = this.aus.get(b.id)?.grafik?.art, bt = bildInfo(b.key || b.vorlage, b.code);
    const t = [art ? `Grafik aus R: ${art}.` : 'Grafik aus R.', bt && !bt.geaendert ? `Was steht wo: ${bt.text}` : ''].filter(Boolean).join(' ')
      .replace(/<[^>]+>/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim().replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return `#| fig-alt: "${t}"\n`;
  },
  html() {
    return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Sitzung ${NR}: ${esc(ohne(META.titel))} – Mein Lernjournal</title><style>body{max-width:820px;margin:30px auto;padding:0 20px;font:16px/1.6 Georgia,serif;color:#222}h1,h2{font-family:system-ui,sans-serif}h2{border-bottom:1px solid #ddd;padding-bottom:3px;margin-top:28px}pre{background:#f6f6f6;border-radius:6px;padding:8px 12px;font:13px/1.5 Menlo,monospace;overflow-x:auto}pre.out{background:#fff;border:1px solid #eee}img{max-width:100%}.sub{color:#666;margin-top:0}figure{margin:8px 0}details{margin:4px 0 12px}summary{cursor:pointer;font-family:system-ui,sans-serif}table{border-collapse:collapse;font:14px system-ui,sans-serif;margin:6px 0}caption{text-align:left;font-weight:600;padding:4px 0}th,td{border:1px solid #ddd;padding:3px 8px;text-align:left}</style></head><body>${this.vorschauHtml()}</body></html>`;
  },
  laden_herunter(name, text, typ) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: typ })); a.download = name; document.body.append(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  },
  // Nur die Knöpfe Bearbeiten/Vorschau (vorher auch „Mit Vorlagen/Erst selbst versuchen“, die dann beide nicht gedrückt schienen).
  umschalten(m) { this.modus = m; document.querySelectorAll('.journal [data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === m)); this.zeichnen(); },
};

/* ---------- Arbeitsplatz rechts ---------- */
/* Unter 1280 px deckt das Journal die Seite ganz zu (Vollbild-Ebene, iPad): Dann ist es ein Dialog, die verdeckte Seite ist inert
   (für Tastatur und Bildschirmleser nicht erreichbar), der Fokus geht hinein und beim Schließen zurück zum auslösenden Knopf.
   Die Kopfzeile bleibt bedienbar (sie ist sichtbar); „?“-Fenster und Datenansicht liegen über dem Journal und bleiben erreichbar. */
const AP_DECKT = matchMedia('(max-width:1279px)');
const Arbeitsplatz = {
  ausloeser: null,
  offen(an) {
    const ap = $('#arbeitsplatz'); const auf = an ?? ap.hidden, war = !ap.hidden;
    if (auf && !war) { const a = document.activeElement; this.ausloeser = a && a !== document.body && !ap.contains(a) ? a : null; }
    ap.hidden = !auf; document.body.classList.toggle('ap-offen', auf); $('#ap-auf').setAttribute('aria-expanded', auf);
    $('#ap-schleier').hidden = !auf;
    this.ebene();
    if (auf && !war && AP_DECKT.matches && !ap.contains(document.activeElement)) $('#j-titel').focus({ preventScroll: true });
    if (!auf && war) {
      const z = this.ausloeser; this.ausloeser = null;
      (z && document.body.contains(z) && z.getClientRects().length && !z.closest('[inert],[hidden]') ? z : $('#ap-auf')).focus();
    }
  },
  deckt() { return !$('#arbeitsplatz').hidden && AP_DECKT.matches; },
  ebene() {
    const ap = $('#arbeitsplatz'), deckt = this.deckt();
    if (deckt) ap.setAttribute('role', 'dialog'); else ap.removeAttribute('role');
    // Die Kapitel-Schublade (nav#sitzungen in .rahmen) bleibt frei: „☰ Kapitel“ in der Kopfzeile öffnet sie auch über dem Journal.
    // Offene Datenansicht (Stufe 4): Sie deckt auch die Aufgabe ab 1280 px bzw. das Journal darunter.
    const viewer = !$('#viewer').hidden;
    for (const el of document.querySelectorAll('#inhalt, #fortschritt, #ap-auf, .sprunglinks')) el.inert = deckt || viewer;
    ap.inert = viewer && AP_DECKT.matches;
  },
};
AP_DECKT.addEventListener('change', () => Arbeitsplatz.ebene());
$('#ap-auf').onclick = () => { Arbeitsplatz.offen(true); $('#j-titel').focus({ preventScroll: true }); };
// Sprunglink „Zum Lernjournal“: öffnet es und setzt den Fokus auf seine Überschrift.
document.querySelector('[data-sprung=journal]')?.addEventListener('click', e => { e.preventDefault(); Arbeitsplatz.offen(true); $('#j-titel').focus({ preventScroll: true }); });
$('#ap-zu').onclick = () => Arbeitsplatz.offen(false);
document.querySelectorAll('.journal [data-modus]').forEach(b => b.onclick = () => { Journal.umschalten(b.dataset.modus); Ansage.sag(b.dataset.modus === 'vorschau' ? 'Vorschau: So sieht das Journal als Dokument aus.' : 'Bearbeiten.'); });
$('#j-qmd').onclick = () => { Journal.laden_herunter(`sitzung${NR}.qmd`, Journal.qmd(), 'text/markdown'); Ansage.sag(`Die Datei sitzung${NR}.qmd wird heruntergeladen.`); };
$('#j-html').onclick = () => { Journal.laden_herunter(`sitzung${NR}-lernjournal.html`, Journal.html(), 'text/html'); Ansage.sag(`Die Datei sitzung${NR}-lernjournal.html wird heruntergeladen.`); };
$('.ap-griff').addEventListener('pointerdown', e => {
  const g = e.currentTarget; g.setPointerCapture(e.pointerId);
  const zug = ev => document.documentElement.style.setProperty('--dock-w', Math.max(380, Math.min(innerWidth - 420, innerWidth - ev.clientX)) + 'px');
  const los = () => { g.removeEventListener('pointermove', zug); g.removeEventListener('pointerup', los); g.removeEventListener('pointercancel', los); };
  g.addEventListener('pointermove', zug); g.addEventListener('pointerup', los); g.addEventListener('pointercancel', los); e.preventDefault();
});

/* ---------- Bausteine einer Aufgabe ---------- */
function mehrKnoepfe(liste, wo) {
  if (!liste?.length) return '';
  const zeichen = { bild: '▦', warum: '?', code: '›_', grund: '↗' };
  return `<div class="mehr-reihe">${liste.map((m, i) => `<button type="button" class="mehr-knopf" data-art="${m.art}" data-mehr="${wo}:${i}" aria-expanded="false" aria-controls="mehr"><i aria-hidden="true">${zeichen[m.art]}</i>${esc(m.label)}</button>`).join('')}</div>`;
}
const MEHR = {};

/** Die Festlegung einer Aufgabe: Schritt „festlegen“ mit eigener Vorhersage oder einem Eintrag aus PREDICTIONS. */
function vorhersageVon(t) { const fs = t.schritte.find(x => x.art === 'festlegen'); return fs ? (fs.vorhersage || D.PREDICTIONS?.[fs.pred]) : null; }

function festlegen(s) {
  const p = s.vorhersage || D.PREDICTIONS[s.pred]; const div = document.createElement('div');
  const gewaehlt = S.wahl[p.id];
  if (p.options) {
    div.innerHTML = `<p class="s-text">${codeHtml(p.prompt)}</p><div class="wahl" role="group" aria-label="${esc(p.prompt)}">${p.options.map(o => `<button type="button" aria-pressed="${gewaehlt === o}">${esc(o)}</button>`).join('')}</div><p class="rueck" aria-live="polite"></p>`;
    div.querySelectorAll('.wahl button').forEach(b => b.onclick = () => {
      div.querySelectorAll('.wahl button').forEach(x => x.setAttribute('aria-pressed', x === b));
      S.wahl[p.id] = b.textContent; sichern(); fertig(s.id);
      $('.rueck', div).textContent = `Festgelegt: ${satzEnde(b.textContent)} Am Ende siehst du, ob es stimmt.`;
    });
  } else {
    div.innerHTML = `<p class="s-text"><label for="pr-${p.id}">${codeHtml(p.prompt)}</label></p><input id="pr-${p.id}" type="text" inputmode="decimal" value="${esc(gewaehlt || '')}" style="font:inherit;width:8em;border:1.5px solid #9a8f80;border-radius:8px;padding:2px 8px"> <button type="button" class="klein-knopf">Festlegen</button><p class="rueck" aria-live="polite"></p>`;
    $('button', div).onclick = () => { const v = $('input', div).value.trim(); if (!v) { $('.rueck', div).textContent = 'Trag zuerst deine Vermutung ein.'; $('input', div).focus(); return; } S.wahl[p.id] = v; sichern(); fertig(s.id); $('.rueck', div).textContent = `Festgelegt: ${v}${p.einheit ? ' ' + p.einheit : ''}.`; };
  }
  if (gewaehlt) $('.rueck', div).textContent = `Festgelegt: ${satzEnde(gewaehlt)}`;
  return div;
}

const zahl = v => { v = String(v).trim().replace(/\s/g, ''); if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); return Number(v.replace(',', '.')); };
/** Prüft eine Antwort wie der Atlas (judgeWithFeedback aus dem React-Bündel: Lesarten von Zahlen, eigene Rückmeldungen).
    Ohne Bündel: einfache Prüfung. Ergebnis: { r: 'ok' | 'no' | 'offen', text } */
function pruefe(q, v) {
  const J = window.LernpfadPruefen;
  if (J) { const j = J(q, v ?? ''); return { r: j.result === 'right' ? 'ok' : j.result === 'wrong' ? 'no' : 'offen', text: j.text }; }
  if (v == null || v === '') return { r: 'offen', text: '' };
  const ok = q.kind === 'number' ? Math.abs(zahl(v) - q.target) <= (q.tolerance || 0) : v === q.target;
  return { r: ok ? 'ok' : 'no', text: ok ? q.right : q.hint };
}
function fragenBlock(s) {
  const qs = Array.isArray(s.fragen) ? s.fragen : D.QUESTIONS[s.fragen]; const f = document.createElement('form'); f.noValidate = true; f.className = 'fragen';
  f.innerHTML = qs.map(q => {
    const a = S.antwort[q.id] ?? '';
    const lab = codeHtml(q.label);
    const feld = q.kind === 'choice'
      ? `<fieldset><legend>${lab}</legend><div class="radios">${q.options.map(o => `<label><input type="radio" name="${q.id}" value="${esc(o.value)}" ${a === o.value ? 'checked' : ''}> <span>${codeHtml(o.label)}</span></label>`).join('')}</div></fieldset>`
      : `<label class="f-label" for="f-${q.id}">${lab}</label><br><input type="text" id="f-${q.id}" name="${q.id}" inputmode="decimal" autocomplete="off" value="${esc(a)}"${q.help ? ` aria-describedby="h-${q.id}"` : ''}>`;
    return `<div class="frage" data-q="${q.id}">${feld}${q.help ? `<p class="f-hilfe" id="h-${q.id}">${codeHtml(q.help)}</p>` : ''}<p class="r" aria-live="polite"></p></div>`;
  }).join('') + '<div><button type="submit" class="knopf">Prüfen</button></div>';
  /* Barrierefreiheit Stufe 4: Nach „Prüfen“ wird jede Rückmeldung neu gesetzt (erst leer, dann der Text), damit der Bildschirmleser
     sie auch dann ansagt, wenn sie gleich lautet wie beim letzten Mal (etwa ein zweiter falscher Versuch mit demselben Tipp). */
  const zeigen = (neuAnsagen = false) => {
    let alle = true;
    for (const q of qs) {
      const box = f.querySelector(`[data-q="${q.id}"]`); const { r, text } = pruefe(q, S.antwort[q.id]);
      box.className = 'frage' + (r === 'offen' ? '' : ' ' + r);
      const ohne = t => String(t || '').replace(/^\s*(Richtig|Stimmt|Genau|Korrekt|Noch nicht|Nicht ganz|Leider nicht|Fast)\s*[.:!,]?\s*/i, '');
      const html = r === 'ok' ? 'Richtig: ' + codeHtml(ohne(text)) : r === 'no' ? 'Noch nicht. ' + codeHtml(ohne(text)) : '';
      const el = $('.r', box);
      if (neuAnsagen && html) { el.innerHTML = ''; setTimeout(() => { el.innerHTML = html; }, 80); } else el.innerHTML = html;
      if (r !== 'ok') alle = false;
    }
    if (alle) fertig(s.id);
    // Auflösung der Festlegung (falls das Kapitel eine hat): allgemein oder je gewählter Möglichkeit.
    const t0 = ALLE_SCHRITTE.find(x => x.id === s.id).aufgabe, p0 = vorhersageVon(t0);
    // Die Live-Region steht schon (leer) im Formular; eine erst jetzt eingefügte Region würde nicht angesagt.
    const atext = p0 && alle ? (p0.vergleich?.[S.wahl[p0.id]] || p0.aufloesung || p0.resolution || p0.resolve) : null;
    const live = $('.aufloesung-live', f);
    if (live) live.innerHTML = atext ? `<div class="aufloesung"><b>Deine Festlegung:</b> ${esc(S.wahl[p0.id] || '–')}. ${codeHtml(atext)}</div>` : '';
    const richtig = qs.filter(q => pruefe(q, S.antwort[q.id]).r === 'ok');
    let k = $('.ins-j', f);
    if (richtig.length && !k) { f.querySelector('button[type=submit]').insertAdjacentHTML('afterend', ' <button type="button" class="knopf hell ins-j">→ Ergebnisse ins Journal</button>'); k = $('.ins-j', f); }
    if (k) k.onclick = () => {
      const t = ALLE_SCHRITTE.find(x => x.id === s.id).aufgabe; const p = vorhersageVon(t);
      const zeilen = [];
      if (p && S.wahl[p.id]) zeilen.push(`Vermutet hatte ich: ${S.wahl[p.id]}.`);
      richtig.forEach(q => zeilen.push(`${(q.short || q.label).replace(/^./, c => c.toUpperCase())}: ${q.right}`));
      Journal.notiz(t.id, ohne('Ergebnis\n' + zeilen.join('\n')), 'ergebnis');
    };
  };
  f.onsubmit = ev => {
    ev.preventDefault();
    for (const q of qs) {
      const v = q.kind === 'choice' ? f.querySelector(`input[name="${q.id}"]:checked`)?.value : f.querySelector(`[name="${q.id}"]`).value.trim();
      if (v) S.antwort[q.id] = v; else delete S.antwort[q.id];
    }
    sichern(); zeigen(true);
    document.dispatchEvent(new CustomEvent('lernpfad:antworten', { detail: { schritt: s.id, antworten: { ...S.antwort } } }));
  };
  if (vorhersageVon(ALLE_SCHRITTE.find(x => x.id === s.id).aufgabe)) f.insertAdjacentHTML('beforeend', '<div class="aufloesung-live" aria-live="polite"></div>');
  if (qs.some(q => S.antwort[q.id])) { if (document.readyState === 'complete') setTimeout(() => zeigen()); else addEventListener('load', () => zeigen()); }
  return f;
}

/** Hat eine Aufgabe Vorlagen mit Grafik? Dann nennt „Ohne Grafik lösbar“ auch „Grafik als Tabelle“. */
const mitGrafik = t => t.schritte.some(s => (s.wk || []).some(k => PLOT_RE.test(T[k]?.code || '')));
const OHNE_BILD = 'Ohne Bild: Unter jeder Grafik aus R steht im Lernjournal „Grafik als Tabelle“ mit denselben Zahlen als Tabelle; bei den Vorlagen steht dazu, was wo im Bild steht.';
function aufgabeBauen(t) {
  const sec = document.createElement('section'); sec.className = 'aufgabe'; sec.id = t.id; sec.setAttribute('aria-labelledby', t.id + '-h');
  sec.innerHTML = `<div class="a-kopf"><span class="st m c7" aria-hidden="true">${tMarke(t)}</span><h2 id="${t.id}-h">${tName(t)}: ${esc(t.titel)}</h2><span class="art ${t.uebung ? 'uebung' : t.pflicht ? 'pflicht' : 'zusatz'}">${t.uebung ? 'Zum Üben' : t.pflicht ? 'Pflicht' : 'Zusatz'}</span></div>
    <p class="a-frage">${esc(t.frage)}</p><p class="a-ziel"><b>Am Ende:</b> ${t.ziel}</p>
    ${t.info ? `<div class="a-info">${t.info}${mehrKnoepfe(t.infoMehr, t.id + '-info')}</div>` : ''}
    <ol class="schritte"></ol>`;
  if (t.infoMehr) MEHR[t.id + '-info'] = t.infoMehr;
  const ol = $('.schritte', sec);
  t.schritte.forEach((s, i) => {
    const li = document.createElement('li'); li.className = 'schritt'; li.id = s.id; li.dataset.step = s.id;
    li.innerHTML = `<span class="s-nr" aria-hidden="true"><span>${i + 1}</span></span><div class="s-kopf"><h3>${esc(s.titel)} ${s.neu ? '<span class="bekannt" style="background:var(--k);color:var(--kd)">neu heute</span>' : ''}${s.bekannt ? `<span class="bekannt">${esc(s.bekannt)}</span>` : ''}<span class="sr-only s-status"></span></h3></div>`;
    if (s.art === 'festlegen') li.append(festlegen(s));
    else {
      if (s.text) li.insertAdjacentHTML('beforeend', `<p class="s-text">${s.text}</p>`);
      if (s.art === 'code') (s.wk || []).forEach(k => li.append(codeBlock(k, s, t)));
      if (s.html) li.insertAdjacentHTML('beforeend', s.html);
      if (s.baustein) li.insertAdjacentHTML('beforeend', `<div class="baustein" data-baustein="${esc(s.baustein)}" data-schritt="${s.id}"></div>`);
      if (s.haken && s.art !== 'journal' && s.art !== 'lesen' && !KAP.typen?.[s.art]) {
        const lab = document.createElement('label'); lab.className = 'erledigt';
        lab.innerHTML = `<input type="checkbox" ${S.fertig[s.id] ? 'checked' : ''}> ${esc(typeof s.haken === 'string' ? s.haken : 'Erledigt')}`;
        $('input', lab).onchange = e => fertig(s.id, e.target.checked); li.append(lab);
      }
      if (s.art === 'journal') {
        const lab = document.createElement('label'); lab.className = 'erledigt';
        lab.innerHTML = `<input type="checkbox" ${S.fertig[s.id] ? 'checked' : ''}> Im Journal erledigt`;
        $('input', lab).onchange = e => fertig(s.id, e.target.checked); li.append(lab);
      }
      if (s.art === 'lesen') {
        const lab = document.createElement('label'); lab.className = 'erledigt';
        lab.innerHTML = `<input type="checkbox" ${S.fertig[s.id] ? 'checked' : ''}> Gelesen und verstanden`;
        $('input', lab).onchange = e => fertig(s.id, e.target.checked); li.append(lab);
      }
      if (KAP.typen?.[s.art]) { const el = KAP.typen[s.art](s, { fertig, S, sichern, D, esc, $, codeHtml }); if (el instanceof Node) li.append(el); }
      if (s.art === 'fragen') li.append(fragenBlock(s));
    }
    if (s.mehr) { MEHR[s.id] = s.mehr; li.insertAdjacentHTML('beforeend', mehrKnoepfe(s.mehr, s.id)); }
    ol.append(li);
  });
  const fuss = [
    D.HINTS?.[t.id] && { art: 'warum', label: 'Hilfe in 3 Stufen', titel: `Hilfe zu ${tName(t)}`, hilfe: t.id },
    { art: 'warum', label: 'R meldet einen Fehler', titel: 'R meldet einen Fehler', fehler: true },
    (t.ohneGrafik || mitGrafik(t)) && { art: 'warum', label: 'Ohne Grafik lösbar', titel: 'Ohne Grafik lösbar', html: [t.ohneGrafik, mitGrafik(t) && OHNE_BILD].filter(Boolean).join(' ') },
    t.grund && { art: 'grund', label: `${tName(t)} verstehen`, titel: '', grundlage: t.grund },
  ].filter(Boolean);
  MEHR[t.id + '-fuss'] = fuss;
  if ((FREI[t.id] || []).length) sec.insertAdjacentHTML('beforeend', `<section class="weiter-magst" aria-labelledby="${t.id}-frei-h"><h3 id="${t.id}-frei-h">Weiter, wenn du magst</h3><p>Für die Aufgabe nicht nötig. Hier entscheidest du selbst, wie du weitermachst – ohne fertige Vorlage.</p>
    ${(FREI[t.id] || []).map((f, i) => `<div class="frei"><span class="stufe-chip" id="${t.id}-frei-s${i}">${f.stufe}</span><p id="${t.id}-frei-${i}">${f.text}</p><div class="frei-knoepfe"><button type="button" class="ins-frei" data-frei="${t.id}:${i}" aria-describedby="${t.id}-frei-s${i} ${t.id}-frei-${i}">→ Journal</button><details><summary aria-describedby="${t.id}-frei-s${i}">Tipp</summary>${f.tipp}</details></div></div>`).join('')}</section>`);
  const gruppe = t.uebung ? UEB : KERN, naechste = gruppe[gruppe.indexOf(t) + 1];
  sec.insertAdjacentHTML('beforeend', (t.plenum ? `<div class="box-gruen" style="margin-top:10px"><b>${t.uebung ? 'Für die nächste Sitzung' : 'Fürs Plenum'}:</b> ${esc(t.plenum)}</div>` : '') +
    `<div class="a-fuss"><span class="label">Bei Bedarf</span>${mehrKnoepfe(fuss, t.id + '-fuss').replace(/^<div class="mehr-reihe">|<\/div>$/g, '')}</div>` +
    (naechste ? `<div class="weiter"><a href="#${naechste.id}">Weiter zu ${tName(naechste)} →</a></div>`
      : !t.uebung && UEB.length ? `<div class="weiter"><a href="#p-uebungen" data-tab="uebungen">Weiter zu den Übungsaufgaben →</a></div>`
      : `<div class="weiter"><a href="#mitnehmen" data-tab="mitnehmen">Zum Mitnehmen →</a></div>`));
  return sec;
}

/* Barrierefreiheit Stufe 4: Rückmeldungen nach „Prüfen“ (auch in eigenen Schrittarten der Kapitel, etwa K04 „Begründung ansehen“) stehen
   in Live-Regionen. Lautet die neue Meldung gleich wie die alte (zweiter falscher Versuch), sagt der Bildschirmleser nichts. Darum:
   Nach dem Prüfen wird jede unveränderte, nicht leere Meldung kurz geleert und neu gesetzt. React-Teile regeln das selbst (Stufen). */
(() => {
  const PRUEF = /^\s*(Prüfen|Festlegen|Begründung ansehen|Nochmal prüfen)\b/;
  // Nie in React-Teilen (Bausteine, Verstehen, Mitnehmen): React verwaltet deren Knoten selbst, ein Neusetzen von außen bräche sie.
  const REACT = '.baustein-wurzel, .d-react, [data-baustein], #p-verstehen, #p-mitnehmen';
  const merken = (wo, ausloeser) => { if (!wo || ausloeser?.closest(REACT) || wo.closest(REACT)) return null; const l = [...wo.querySelectorAll('[aria-live]')].filter(x => !x.closest(REACT)); return { l, vorher: l.map(x => x.innerHTML) }; };
  const neu = m => setTimeout(() => m?.l.forEach((x, i) => { if (x.isConnected && x.innerHTML.trim() && x.innerHTML === m.vorher[i]) { const h = x.innerHTML; x.innerHTML = ''; setTimeout(() => { x.innerHTML = h; }, 80); } }), 0);
  document.addEventListener('submit', e => { if (e.target.closest?.('#inhalt')) neu(merken(e.target, e.target)); }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest?.('#inhalt li.schritt button'); if (!b || b.type === 'submit' || !PRUEF.test(b.textContent)) return;
    neu(merken(b.closest('form') || b.closest('.frage') || b.closest('li.schritt'), b));
  }, true);
})();

/* ---------- Leiste „Mehr“ ---------- */
let mehrAuslöser = null, denkAus = [];
const denkAbbauen = () => { denkAus.forEach(f => { try { f(); } catch { /* egal */ } }); denkAus = []; };
/** Inhalt eines ausgebauten Fensters. `bild`: Schlüssel eines Aufgabenbilds (D.SVG) oder Name eines Bilds aus „Verstehen“ (BILDER in inhalt.tsx). */
function denkHtml(o) {
  let h = `<section class="d-teil d-kurz"><h3>Kurz gesagt</h3><p>${o.kurz}</p></section>`;
  if (o.denken?.length) h += `<section class="d-teil d-denken"><h3>Dein Denkweg</h3><ol>${o.denken.map(x => `<li>${x}</li>`).join('')}</ol></section>`;
  if (o.bild) {
    h += `<section class="d-teil d-bild"><h3>Im Bild</h3>`;
    h += D.SVG?.[o.bild] ? `<div role="img" aria-label="${esc(D.ALT?.[o.bild] || '')}">${D.SVG[o.bild]}</div><p class="bildtext">${o.bildtext ?? BILD[o.bild]}</p>`
      : `<div class="d-react" data-denkbild="${esc(o.bild)}"></div>${o.bildtext ? `<p class="bildtext">${o.bildtext}</p>` : ''}`;
    h += `</section>`;
  }
  if (o.verwechslung) h += `<p class="d-verw"><b>Häufige Verwechslung:</b> ${o.verwechslung}</p>`;
  if (o.zusatz) h += `<p class="d-zusatz">${o.zusatz}</p>`;
  return h;
}
function mehrOeffnen(btn) {
  const [wo, i] = btn.dataset.mehr.split(/:(?=\d+$)/); const m = MEHR[wo][+i];
  if (m.grundlage) { tabWechsel('verstehen', m.grundlage); return; }
  const panel = $('#mehr'), inh = $('.mehr-inhalt', panel);
  document.querySelectorAll('.mehr-knopf[aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  if (mehrAuslöser === btn && !panel.hidden) { mehrZu(); return; }
  denkAbbauen(); panel.classList.toggle('breit', !!m.denk?.bild);
  btn.setAttribute('aria-expanded', 'true'); mehrAuslöser = btn;
  $('#mehr-titel').textContent = m.titel;
  let html = '';
  if (m.art === 'bild') html = `<div role="img" aria-label="${esc(D.ALT[m.key])}">${D.SVG[m.key]}</div><p class="bildtext">${BILD[m.key]}</p>`;
  if (m.denk) html += denkHtml(m.denk);
  if (m.html) html += `<p>${m.html}</p>`;
  if (m.hilfe) html += D.HINTS[m.hilfe].map((h, k) => `<details class="stufe"${k === 0 ? ' open' : ''}><summary><b>${['Stufe 1: Denkanstoß', 'Stufe 2: Wo schaue ich?', 'Stufe 3: Lösung'][k]}</b></summary><p style="margin:6px 0 0">${codeHtml(h)}</p></details>`).join('');
  if (m.fehler) html += `<table><thead><tr><th>R meldet</th><th>Das hilft</th></tr></thead><tbody>${D.ERROR_HELP.map(r => `<tr><td>${rich(r.says)}</td><td>${rich(r.helps)}</td></tr>`).join('')}</tbody></table>`;
  if (m.code) html += `<pre>${esc(m.code)}</pre><button type="button" class="knopf" data-konsole>→ Konsole</button> ${m.aufgabe ? '<button type="button" class="knopf hell" data-journal>→ Journal</button>' : ''}`;
  if (m.grund) html += `<a href="#${m.grund}" class="zur-grundlage" data-grund="${m.grund}">${m.denk ? 'Die ganze Erklärung in „Verstehen“ →' : 'Ausführlich im Teil „Verstehen“ →'}</a>`;
  inh.innerHTML = html;
  if (m.code) $('[data-konsole]', inh).onclick = () => Konsole.einfuegen(m.code);
  if (m.aufgabe) $('[data-journal]', inh).onclick = () => { mehrZu(); Journal.probierHolen(m.code, m.aufgabe, 'Weiterdenken: ' + m.idee); };
  const g = $('[data-grund]', inh); if (g) g.onclick = e => { e.preventDefault(); mehrZu(); tabWechsel('verstehen', m.grund); };
  panel.hidden = false; panel.focus(); inh.scrollTop = 0;
  inh.querySelectorAll('[data-denkbild]').forEach(el => { const aus = window.LernpfadBild?.zeige(el, el.dataset.denkbild); if (aus) denkAus.push(aus); else el.closest('.d-bild')?.remove(); });
}
function rich(parts) { return parts.map(p => typeof p === 'string' ? esc(p) : p.code ? `<code>${esc(p.code)}</code>` : esc(p.text)).join(''); }
function mehrZu() { denkAbbauen(); $('#mehr').hidden = true; if (mehrAuslöser) { mehrAuslöser.setAttribute('aria-expanded', 'false'); mehrAuslöser.focus(); } mehrAuslöser = null; }
document.addEventListener('click', e => {
  const fr = e.target.closest('[data-frei]');
  if (fr) { const [a, i] = fr.dataset.frei.split(':'); const f = FREI[a][+i]; Journal.probierHolen('', a, `${f.stufe}: ${String(f.text).replace(/<[^>]+>/g, '')}`); }
});
document.addEventListener('click', e => { const b = e.target.closest('.mehr-knopf'); if (b) mehrOeffnen(b); if (e.target.closest('[data-datei]')) $('#datei').click(); });
$('#mehr .zu').onclick = mehrZu;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#mehr').hidden) { e.stopImmediatePropagation(); mehrZu(); } });

/* ---------- Fortschritt ---------- */
let jetzt = null;
function fertig(id, wert = true) {
  if (wert) S.fertig[id] = true; else delete S.fertig[id];
  sichern(); fortschritt();
}
function fortschritt() {
  // Barrierefreiheit Stufe 4: Die Leiste wird beim Scrollen neu gezeichnet. Stand der Fokus auf einem ihrer Links, kommt er danach
  // auf denselben Link zurück (sonst fiel er auf den Seitenanfang).
  const fa = document.activeElement, fHref = fa && $('#f-aufgaben')?.contains(fa) ? fa.getAttribute('href') : null;
  document.querySelectorAll('.schritt').forEach(li => {
    const f = !!S.fertig[li.id]; li.classList.toggle('fertig', f); li.classList.toggle('aktiv', li.id === jetzt);
    const st = $('.s-status', li); if (st) st.textContent = f ? ' (erledigt)' : '';
    const cb = li.querySelector(':scope > .erledigt input'); if (cb) cb.checked = f;
  });
  const gesamt = ALLE_SCHRITTE.length, fertigZahl = ALLE_SCHRITTE.filter(s => S.fertig[s.id]).length;
  const aktTask = (ALLE_SCHRITTE.find(s => s.id === jetzt) || ALLE_SCHRITTE[0]).aufgabe;
  $('#f-aufgaben').innerHTML = `<h2>Dein Fortschritt</h2>
    <div class="balken" role="progressbar" aria-label="Erledigte Schritte" aria-valuemin="0" aria-valuemax="${gesamt}" aria-valuenow="${fertigZahl}" aria-valuetext="${fertigZahl} von ${gesamt} Schritten"><div style="width:${fertigZahl / gesamt * 100}%"></div></div>
    <p class="f-zahl">${fertigZahl} von ${gesamt} Schritten · Pflicht: ${KERN.filter(t => t.pflicht && t.schritte.every(s => S.fertig[s.id])).length} von ${KERN.filter(t => t.pflicht).length} Aufgaben</p>
    ${(() => { const n = Journal.bloecke.filter(b => b.frei).length; return n ? `<p class="f-frei">+ ${n} ${n === 1 ? 'eigener Versuch' : 'eigene Versuche'} im Journal</p>` : ''; })()}
    ${[[KERN, ''], [UEB, 'Übungsaufgaben']].filter(([g]) => g.length).map(([g, kopf]) => `${kopf ? `<h3 class="r-gruppe">${kopf}</h3>` : ''}<ol class="r-liste">${g.map(t => {
      const f = t.schritte.filter(s => S.fertig[s.id]).length, alle = f === t.schritte.length, akt = t === aktTask;
      return `<li class="r-aufgabe${akt ? ' aktiv' : ''}${alle ? ' komplett' : ''}"><a href="#${t.id}"${akt ? ' aria-current="location"' : ''}><span class="st c7" aria-hidden="true">${tMarke(t)}</span><span><span class="sr-only">${tName(t)}: </span>${esc(t.titel)}</span><small aria-hidden="true">${alle ? '✓' : `${f}/${t.schritte.length}`}</small><span class="sr-only">, ${alle ? 'alle Schritte erledigt' : `${f} von ${t.schritte.length} Schritten erledigt`}</span>
        <span class="punkte" aria-hidden="true">${t.schritte.map(s => `<span class="${S.fertig[s.id] ? 'f' : ''}"></span>`).join('')}</span></a>
        ${akt ? `<ol class="r-schritte">${t.schritte.map(s => `<li class="${S.fertig[s.id] ? 'f' : ''}${s.id === jetzt ? ' jetzt' : ''}"><a href="#${s.id}"${s.id === jetzt ? ' aria-current="step"' : ''}>${esc(s.titel)}<span class="sr-only">${S.fertig[s.id] ? ', erledigt' : ''}</span></a></li>`).join('')}</ol>` : ''}</li>`;
    }).join('')}</ol>`).join('')}
    <div class="r-mehr" data-k="${kurzStand() ?? ''}"><a href="#p-verstehen" data-tab="verstehen">Verstehen: jede Aufgabe erklärt</a><a href="#p-mitnehmen" data-tab="mitnehmen">Mitnehmen: Wichtigstes, Selbsttest, Lernjournal, Skript</a></div>`;
  if (fHref && !$('#f-aufgaben').contains(document.activeElement)) [...document.querySelectorAll('#f-aufgaben a')].find(x => x.getAttribute('href') === fHref)?.focus({ preventScroll: true });
}
function kurzStand() {
  const s = ALLE_SCHRITTE.find(x => x.id === jetzt) || ALLE_SCHRITTE[0]; const t = s.aufgabe;
  const nr = t.schritte.findIndex(x => x.id === s.id) + 1, gesamt = ALLE_SCHRITTE.length, f = ALLE_SCHRITTE.filter(x => S.fertig[x.id]).length;
  $('#mini-fortschritt').innerHTML = `<span class="st c7" aria-hidden="true">${tMarke(t)}</span><span class="mf-text"><span class="sr-only">${tName(t)}, </span><b>Schritt ${nr} von ${t.schritte.length}:</b> ${esc(s.titel)}</span><span class="mf-balken" aria-hidden="true"><span style="width:${f / gesamt * 100}%"></span></span><span class="mf-zahl"><span aria-hidden="true">${f}/${gesamt}</span><span class="sr-only">. Erledigt: ${f} von ${gesamt} Schritten</span></span>`;
}
function beobachten() {
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting && e.target.id !== jetzt) { jetzt = e.target.id; fortschritt(); }
  }, { rootMargin: '-25% 0px -65% 0px' });
  document.querySelectorAll('.schritt').forEach(li => io.observe(li));
}

/* ---------- Reiter ---------- */
/* Barrierefreiheit Stufe 4: Wechselt ein Link oder Knopf außerhalb der Reiterleiste den Reiter („Weiter zu den Übungsaufgaben“,
   „Ausführlich im Teil Verstehen“, „Nachlesen“ in Mitnehmen), läge der Fokus danach in einem verborgenen Teil oder am Seitenanfang.
   Dann geht er auf das Ziel: die Überschrift einer Aufgabe oder eines Schritts, eine Karte in „Verstehen“ oder den Reiterinhalt. */
const fokusVerloren = () => { const a = document.activeElement; return !a || a === document.body || !a.isConnected || !a.getClientRects().length || !!a.closest('[hidden],[inert]'); };
function fokusZiel(el) {
  if (!el) return;
  const z = el.matches('section.aufgabe, li.schritt') ? (el.querySelector(':scope > .a-kopf h2, :scope > .s-kopf h3') || el) : el;
  if (!z.hasAttribute('tabindex')) z.tabIndex = -1;
  z.focus({ preventScroll: true });
}
function tabWechsel(name, ziel) {
  setTimeout(() => { if (fokusVerloren()) fokusZiel((ziel && document.getElementById(ziel)?.getClientRects().length && document.getElementById(ziel)) || $('#p-' + name)); }, 150);
  // Unter 1280 px deckt das Journal die Seite zu: Wer zu „Verstehen“ oder „Mitnehmen“ springt, soll das Ziel auch sehen.
  if (!['aufgaben', 'uebungen'].includes(name) && !$('#arbeitsplatz').hidden && matchMedia('(max-width:1279px)').matches) Arbeitsplatz.offen(false);
  ['aufgaben', 'uebungen', 'verstehen', 'mitnehmen'].forEach(n => {
    const an = n === name; const t = $('#tab-' + n); if (!t) return;
    t.setAttribute('aria-selected', an); t.tabIndex = an ? 0 : -1; $('#p-' + n).hidden = !an;
  });
  const v = name === 'verstehen'; $('#f-aufgaben').hidden = v; $('#f-verstehen').hidden = !v; document.body.classList.toggle('reiter-verstehen', v);
  if (v && window.Verstehen) { Verstehen.zeige(ziel); return; }
  if (ziel) { const el = document.getElementById(ziel); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.remove('blitz'); void el.offsetWidth; el.classList.add('blitz'); } }
  else window.scrollTo({ top: 0 });
}
// Ohne Übungen (und bei Kapitelseiten ohne den Reiter) verschwinden Knopf und Tafel ganz.
if (UEB.length && $('#tab-uebungen')) $('#tab-uebungen').hidden = false; else { $('#tab-uebungen')?.remove(); $('#p-uebungen')?.remove(); }
document.querySelectorAll('.reiter [role=tab]').forEach((t, i, alle) => {
  t.onclick = () => tabWechsel(t.id.slice(4));
  t.onkeydown = e => {
    const z = { ArrowRight: i + 1, ArrowLeft: i + alle.length - 1, Home: 0, End: alle.length - 1 }[e.key]; if (z === undefined) return;
    e.preventDefault(); const n = alle[z % alle.length]; n.focus(); n.click();
  };
});
document.addEventListener('click', e => {
  const a = e.target.closest('[data-tab]'); if (a) { e.preventDefault(); tabWechsel(a.dataset.tab); return; }
  // Sprung zu einer Aufgabe oder einem Schritt in einem anderen Reiter (etwa #a4 im Reiter „Übungsaufgaben“): erst den Reiter öffnen.
  const l = e.target.closest('a[href^="#a"], a[href^="#u"]'); const ziel = l && document.getElementById(l.getAttribute('href').slice(1));
  const tafel = ziel?.closest('[role=tabpanel]'); if (tafel?.hidden) { tabWechsel(tafel.id.slice(2)); setTimeout(() => ziel.scrollIntoView()); }
  // Sprung zu einer Aufgabe oder einem Schritt (Fortschrittsleiste, „Weiter zu Aufgabe 2 →“): Fokus auf deren Überschrift.
  if (ziel?.matches('section.aufgabe, li.schritt')) setTimeout(() => fokusZiel(ziel), 20);
});

/* ---------- R im Browser ---------- */
const R = {
  w: null, bereit: false, datei: null, start: null, grafik: false,
  // Die Statuszeile (role=status) liegt im Arbeitsplatz. Ist der zu, sagt #ansage die Endstände (bereit, Fehler) an (Stufe 4).
  status(t, ok) { const s = $('#r-status'); s.textContent = t; s.classList.toggle('bereit', !!ok); if ($('#arbeitsplatz').hidden && (ok || /^Fehler|keine \.sav|nicht wie/.test(t))) Ansage.sag(t); },
  async hoch() {
    if (this.start) return this.start;
    this.start = (async () => {
      this.status('R startet …');
      const { WebR } = await import('https://webr.r-wasm.org/v0.6.1/webr.mjs');
      const w = new WebR(); await w.init();
      this.status('Pakete werden geladen …');
      const repos = ['https://yannickdiehl.r-universe.dev', 'https://repo.r-wasm.org'];
      await w.evalRVoid(`options(repos = c(${repos.map(r => `"${r}"`).join(', ')}))`);
      await w.installPackages(['mariposa', 'haven', 'ggplot2', 'dplyr', 'tidyr'], { quiet: true, repos });
      await w.evalRVoid('suppressMessages({library(dplyr); library(tidyr); library(ggplot2); library(haven); library(mariposa)}); options(width = 80)');
      // codebook() wie im Viewer von RStudio bzw. wie in einem gerenderten Quarto-Dokument: die Tabelle aus x$html mit mariposas
      // eigenem, auf .mariposa-codebook begrenztem CSS (Nachbau von mariposa:::knit_print.codebook, ohne knitr). R legt das HTML in
      // .lp_html ab und druckt an seiner Stelle eine Marke; R.lauf holt es, ausgabeHtml() setzt es an diese Stelle. Geht das nicht,
      // druckt R die Zusammenfassung als Text. Registriert statt global angelegt: Das Journal wertet mit withAutoprint aus, dort
      // gewinnt sonst mariposas registrierte Methode.
      await w.evalRVoid(`if (!is.null(getS3method("summary", "codebook", optional = TRUE))) local({
        cb_html <- function(x) {
          page <- x$html
          if (is.null(page) || !requireNamespace("htmltools", quietly = TRUE)) return(NULL)
          is_tag <- function(el, name) inherits(el, "shiny.tag") && identical(el$name, name)
          kopf <- Find(function(el) is_tag(el, "head"), page$children)
          koerper <- Find(function(el) is_tag(el, "body"), page$children)
          if (is.null(koerper)) return(NULL)
          css <- ""
          if (!is.null(kopf)) { st <- Find(function(el) is_tag(el, "style"), kopf$children); if (!is.null(st)) css <- paste(unlist(st$children), collapse = "\\n") }
          css <- tryCatch(mariposa:::.codebook_scoped_css(css, ".mariposa-codebook"), error = function(e) "")
          teile <- lapply(koerper$children, function(el) { if (is_tag(el, "h2")) { el$name <- "div"; el$attribs$class <- "cb-title" }; el })
          htmltools::renderTags(htmltools::tags$div(class = "mariposa-codebook", htmltools::tags$style(htmltools::HTML(css)), teile))$html
        }
        registerS3method("print", "codebook", function(x, ...) {
          h <- tryCatch(cb_html(x), error = function(e) NULL)
          if (is.null(h)) { print(summary(x)); return(invisible(x)) }
          alt <- get0(".lp_html", envir = globalenv(), ifnotfound = character())
          assign(".lp_html", c(alt, h), envir = globalenv())
          cat("\\001lp-html:", length(alt) + 1, "\\001\\n", sep = "")
          invisible(x)
        })
      })`);
      await w.evalRVoid(`.umgebung <- function() {
        nm <- ls(globalenv()); if (!length(nm)) return(character(0))
        vapply(nm, function(n) { x <- get(n, envir = globalenv())
          art <- if (inherits(x, "ggplot")) "Grafik" else if (is.data.frame(x)) "Daten" else if (is.function(x)) "Funktion" else if (is.factor(x)) "Faktor" else if (is.numeric(x)) "Zahlen" else if (is.character(x)) "Text" else if (is.logical(x)) "Wahr/Falsch" else class(x)[1]
          wert <- if (inherits(x, "ggplot")) "Grafik: mit print() oder Namen zeigen" else if (is.data.frame(x)) paste0(format(nrow(x), big.mark = "."), " Zeilen, ", ncol(x), " Variablen") else if (is.function(x)) "function(...)" else if (is.atomic(x)) paste0("[", length(x), "] ", paste(utils::head(format(x), 5), collapse = " "), if (length(x) > 5) " ..." else "") else paste(class(x), collapse = ", ")
          paste(n, art, wert, sep = "\\t") }, "", USE.NAMES = FALSE) }`);
      // Grafik als Tabelle (grafik.R, eingebettet als window.GRAFIK_R): beschreibt nach einem Lauf mit Grafik die letzte ggplot-Grafik.
      if (window.GRAFIK_R) { try { await w.evalRVoid(window.GRAFIK_R); this.grafik = true; } catch { this.grafik = false; } }
      this.w = w; setTimeout(() => { AC.laden(); Hilfe.laden(); }); return w;
    })();
    return this.start;
  },
  async dateiLaden(bytes) {
    this.datei = bytes; $('#datei-hinweis').hidden = true;
    const w = await this.hoch();
    this.status('ALLBUS wird eingelesen …');
    // Safari/WebKit (Stufe 3, 28.11.2026): webR legt bei FS.writeFile jedes Byte einzeln in ein JS-Array (Object.values).
    // Für die 4,6 MB des ALLBUS kostete das in WebKit rund 730 MB Arbeitsspeicher (Chrome: 70 MB), auf dem iPad zu viel.
    // Darum die Datei als Blob einhängen (WORKERFS, liest im Worker ohne Umweg) und in R kopieren; geht das nicht, wie bisher.
    try {
      try { await w.FS.mkdir('/lp-datei'); } catch { /* gibt es schon (zweite Datei) */ }
      await w.FS.mount('WORKERFS', { packages: [{ blob: new Blob([bytes]), metadata: { files: [{ filename: '/ZA8831_v1-3-0.sav', start: 0, end: bytes.byteLength }] } }] }, '/lp-datei');
      try { await w.evalRVoid('if (!file.copy("/lp-datei/ZA8831_v1-3-0.sav", "/home/web_user/ZA8831_v1-3-0.sav", overwrite = TRUE)) stop("Kopie")'); }
      finally { await w.FS.unmount('/lp-datei'); }
    } catch {
      await w.FS.writeFile('/home/web_user/ZA8831_v1-3-0.sav', new Uint8Array(bytes.slice(0)));
    }
    await w.evalRVoid('.za8831 <- read_spss("ZA8831_v1-3-0.sav"); if (!exists("allbus", envir = globalenv(), inherits = FALSE)) allbus <- .za8831');
    // Falsche Datei (Stufe 4): Eine .sav ohne die Variablen des ALLBUS lässt sich lesen, aber keine Vorlage liefe. Dann ehrlich sagen.
    let allbusDa = true; try { allbusDa = String(await (await w.evalR('all(c("sex", "age", "eastwest") %in% names(.za8831))')).toJs().then(x => x.values[0])) === 'true'; } catch { /* lieber nichts sagen */ }
    this.bereit = true;
    if (allbusDa) this.status('R bereit, ALLBUS geladen', true);
    else { this.status('Diese Datei sieht nicht wie der ALLBUS 2023 aus (ZA8831_v1-3-0.sav). Die Vorlagen laufen damit nicht.'); Datei.fehler('Diese Datei sieht nicht wie der ALLBUS 2023 aus. Bitte wähl die Datei ZA8831_v1-3-0.sav.'); }
    AC.variablenLaden();
    Konsole.umgebung();
  },
  async lauf(code, konsole) {
    const w = await this.hoch();
    if (!this.bereit && this.datei) await this.laden;
    code = geradeZeichen(code);
    code = code.replace(/^[ \t]*library\((tidyverse|mariposa)\)[ \t]*(\r?\n|$)/gm, '');
    if (!konsole) code = code.replace(/^[ \t]*allbus <- read_spss\(.*\)[ \t]*(\r?\n|$)/m, '');
    const sh = await new w.Shelter();
    try {
      // last_plot auf NULL: Nach dem Lauf beschreibt .lp_grafik() nur eine Grafik, die dieser Lauf gezeichnet hat.
      await w.evalRVoid('.lp_html <- character(); if (exists("set_last_plot", envir = asNamespace("ggplot2"))) ggplot2::set_last_plot(NULL)');
      const opt = { withAutoprint: true, captureStreams: true, captureConditions: true, throwJsException: false, captureGraphics: { width: 700, height: 420 } };
      const r = await sh.captureR(code, opt);
      // HTML-Ausgaben (codebook) stehen in .lp_html; im Text markiert \u0001lp-html:n\u0001 ihre Stelle.
      let html = [];
      if (r.output.some(x => x.type === 'stdout' && String(x.data).includes('\u0001lp-html:'))) {
        try { html = ((await (await sh.evalR('.lp_html')).toJs()).values || []).map(h => String(h).replace(/<script[\s\S]*?<\/script>/gi, '')); } catch { html = []; }
      }
      let text = ''; const messages = [];
      for (const x of r.output) {
        if (x.type === 'stdout' || x.type === 'stderr') text += x.data + '\n';
        else {
          let m = '';
          try { m = String(await (await sh.evalR('paste(conditionMessage(cond), collapse = "\\n")', { env: { cond: x.data } })).toString()); } catch { m = '(Meldung)'; }
          messages.push({ kind: x.type === 'error' ? 'error' : x.type === 'warning' ? 'warning' : 'message', text: m.replace(/\u001b\[[0-9;?]*[A-Za-z]/g, '').trim() });
        }
      }
      // Grafik als Tabelle: c(art, html) zur zuletzt gezeichneten ggplot-Grafik; art leer = keine ggplot-Grafik (etwa plot(), hist()).
      let grafik = null;
      if ((r.images || []).length) {
        grafik = { art: '', html: '' };
        if (this.grafik) { try { const g = (await (await sh.evalR('.lp_grafik()')).toJs()).values || []; grafik = { art: String(g[0] || ''), html: String(g[1] || '').replace(/<script[\s\S]*?<\/script>/gi, '') }; } catch { grafik = { art: '', html: '', fehler: true }; } }
        else grafik.fehler = true;
      }
      return { text: text.replace(/\u001b\[[0-9;?]*[A-Za-z]/g, '').replace(/\n$/, ''), messages, images: r.images || [], html, grafik };
    } catch (e) {
      return { text: '', messages: [{ kind: 'error', text: String(e.message || e) }], images: [], html: [], grafik: null };
    } finally { sh.purge(); }
  },
};

/** Text mit HTML-Ausgaben (codebook) zusammensetzen: Die Marke \u0001lp-html:n\u0001 steht für das n-te HTML-Stück. */
function ausgabeHtml(text, html, preKlasse = 'ausgabe-text') {
  return String(text || '').split(/\u0001lp-html:(\d+)\u0001\n?/).map((t, i) => (i % 2
    ? `<div class="ausgabe-html">${html[Number(t) - 1] || ''}</div>`
    : (t.replace(/^\n+|\n+$/g, '') ? `<pre class="${preKlasse}">${esc(t.replace(/^\n+|\n+$/g, ''))}</pre>` : ''))).join('');
}

/* Datei: wählen oder aus dem Browser-Speicher holen (nur für den Prototyp) */
const IDB = {
  db() { return new Promise((ok, no) => { const r = indexedDB.open('statistikatlas-allbus', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); },
  async get() { try { const db = await this.db(); return await new Promise(ok => { const q = db.transaction('d').objectStore('d').get('sav'); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch { return null; } },
  async put(b) { try { const db = await this.db(); db.transaction('d', 'readwrite').objectStore('d').put(b, 'sav'); } catch { /* egal */ } },
  async weg() { try { const db = await this.db(); db.transaction('d', 'readwrite').objectStore('d').delete('sav'); } catch { /* egal */ } },
};
/* Barrierefreiheit Stufe 4: Meldungen zur Datei stehen sichtbar beim Knopf (#datei-hinweis) und werden angesagt; der Fokus bleibt
   auf dem Knopf. Ließ sich die Datei nicht lesen, wird sie nicht im Browser behalten, und der Knopf „ALLBUS-Datei wählen“ kommt zurück. */
const Datei = {
  text: null,
  fehler(t) {
    const h = $('#datei-hinweis'), sp = $('#datei-text'); this.text ??= sp.textContent;
    sp.textContent = t; h.classList.add('fehler'); h.hidden = false; Ansage.sag(t);
  },
  gut() { const h = $('#datei-hinweis'); h.classList.remove('fehler'); if (this.text) $('#datei-text').textContent = this.text; },
};
$('#datei').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  if (!/\.sav$/i.test(f.name)) { const t = `„${f.name}“ ist keine .sav-Datei. Bitte wähl die ALLBUS-Datei ZA8831_v1-3-0.sav.`; R.status(t); Datei.fehler(t); e.target.value = ''; return; }
  const b = await f.arrayBuffer(); IDB.put(b); Datei.gut();
  // Der Knopf, der die Auswahl geöffnet hat, verschwindet gleich: Fokus dann auf das nächste Bedienelement (Umschalter der Code-Blöcke).
  const k = document.activeElement; const imHinweis = k?.closest?.('#datei-hinweis');
  Ansage.sag('Datei gewählt. R startet und liest den ALLBUS ein, beim ersten Mal bis zu einer Minute.');
  R.laden = R.dateiLaden(b).catch(err => { const t = 'Fehler beim Einlesen: ' + err.message; R.status(t); IDB.weg(); R.datei = null; Datei.fehler(t + ' Bitte wähl die Datei ZA8831_v1-3-0.sav noch einmal.'); });
  if (imHinweis) setTimeout(() => { if (fokusVerloren()) $('.modus-reihe button')?.focus(); }, 50);
  e.target.value = '';
};

/* ---------- Konsole ---------- */
const Konsole = {
  verlauf: [], pos: 0, plots: [], plotInfo: [], plotNr: 0,
  offen() { Arbeitsplatz.offen(true); $('#arbeitsplatz').classList.remove('unten-zu'); $('#unten-klapp').textContent = '▾'; $('#unten-klapp').setAttribute('aria-expanded', 'true'); kTab('konsole'); $('#k-text').focus(); },
  einfuegen(code) {
    this.offen(true); const ta = $('#k-text'); ta.value = code.replace(/\n+$/, ''); this.groesse(); ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
    this.info('Code übernommen. Mit Enter ausführen, vorher gern anpassen.');
  },
  groesse() { const ta = $('#k-text'); ta.rows = Math.min(6, ta.value.split('\n').length); },
  info(t, sagen = true) { const p = document.createElement('p'); p.className = 'info'; p.innerHTML = t; $('#k-log').append(p); this.unten(); if (sagen) Ansage.sag(p.textContent.replace('→', 'im')); },
  /** Alt+Umschalt+O: zum letzten Befehl im Protokoll; von dort liest der Bildschirmleser die Ausgabe weiter. */
  zurAusgabe() { const e = [...document.querySelectorAll('#k-log .ein')].pop(); if (e) e.focus(); else Ansage.sag('Noch keine Ausgabe in der Konsole.'); },
  unten() { const l = $('#k-log'); l.scrollTop = l.scrollHeight; },
  async ausfuehren() {
    const ta = $('#k-text'); let code = ta.value; if (!code.trim()) return;
    this.verlauf.push(code); this.pos = this.verlauf.length; ta.value = ''; this.groesse();
    const log = $('#k-log');
    const ein = document.createElement('div'); ein.className = 'ein'; ein.tabIndex = -1; ein.textContent = code.split('\n').map((z, i) => (i ? '+ ' : '> ') + z).join('\n'); log.append(ein);
    Umgebung.merken(code);
    const hb = hilfeBefehl(code);
    if (hb) { this.info(hb.text.startsWith('Datenansicht') ? `${esc(hb.text)} geöffnet.` : `${esc(hb.text)} → Reiter <b>Help</b>.`); hb.aktion(); if (!hb.rest) return; code = hb.rest; }
    if (!R.datei) { this.info('Erst die ALLBUS-Datei wählen. <button type="button" class="klein-knopf" data-datei>Datei wählen</button>'); return; }
    if (!R.bereit) this.info('R startet …');
    const o = await R.lauf(code, true);
    if (o.html?.length) log.insertAdjacentHTML('beforeend', ausgabeHtml(o.text, o.html, 'aus'));
    else if (o.text) { const p = document.createElement('pre'); p.className = 'aus'; p.textContent = o.text; log.append(p); }
    for (const m of o.messages) { const p = document.createElement('div'); p.className = m.kind; p.textContent = (m.kind === 'error' ? 'Fehler: ' : m.kind === 'warning' ? 'Warnung: ' : '') + m.text; log.append(p); }
    if (o.images.length) {
      const info = { grafik: o.grafik, bildtext: bildInfo(vorlageZu(code), code) };
      o.images.forEach((_, i) => this.plotInfo.push({ ...info, i, n: o.images.length }));
      this.plots.push(...o.images); this.plotNr = this.plots.length - 1; this.plotZeigen();
      this.info('Grafik → Reiter <b>Plots</b>. „Grafik als Tabelle“ steht dort unter dem Bild und hier:', false); kTab('plots');
      log.insertAdjacentHTML('beforeend', grafikTabelle(info));
    }
    this.unten(); this.umgebung(true);
    Ansage.sag('Konsole: ' + ausgabeKurz(o) + (o.images.length ? ' Die Grafik steht im Reiter Plots.' : ''));
  },
  plotZeigen() {
    const c = $('#plot-bild'), b = this.plots[this.plotNr]; if (!b) return;
    c.hidden = false; $('#plot-leer').hidden = true; c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0);
    const info = this.plotInfo[this.plotNr] || {};
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Grafik ${this.plotNr + 1} aus der Konsole. ${grafikAlt(info, info.i ?? 0, info.n ?? 1)}`);
    const tab = $('#plot-tabelle');
    if (tab) tab.innerHTML = (info.i ?? 0) === (info.n ?? 1) - 1 ? grafikTabelle(info) : '<p class="lp-g-hinweis">Die Tabelle steht bei der letzten Grafik desselben Befehls.</p>';
    $('#plot-nav').hidden = this.plots.length < 2; $('#plot-nr').textContent = `${this.plotNr + 1} von ${this.plots.length}`;
    $('#plot-zahl').textContent = `(${this.plots.length})`;
  },
  umgebung(markieren) { return Umgebung.laden(markieren); },

};
/** Unterer Bereich: Konsole | Environment | History | Plots | Help (wie die Fenster in RStudio, in einer Leiste). */
const K_REITER = ['konsole', 'env', 'hist', 'plots', 'hilfe'];
function kTab(n) {
  $('#arbeitsplatz').classList.remove('unten-zu'); $('#unten-klapp').textContent = '▾'; $('#unten-klapp').setAttribute('aria-expanded', 'true');
  K_REITER.forEach(x => { const an = x === n; $('#kt-' + x).setAttribute('aria-selected', an); $('#kt-' + x).tabIndex = an ? 0 : -1; $('#kp-' + x).hidden = !an; });
  if (n === 'env') $('#kt-env').classList.remove('k-neu');
  if (n === 'hist') Umgebung.history();
  // Schmale Leiste: gewählten Reiter ins Bild wischen (ohne die Seite zu verschieben)
  const r = $('.k-reiter'), a = $('#kt-' + n).getBoundingClientRect(), b = r.getBoundingClientRect();
  if (a.left < b.left) r.scrollLeft -= b.left - a.left + 8; else if (a.right > b.right) r.scrollLeft += a.right - b.right + 8;
}
document.querySelectorAll('.k-reiter [role=tab]').forEach((t, i, alle) => {
  t.onclick = () => kTab(t.id.slice(3));
  t.onkeydown = e => {
    const z = { ArrowRight: i + 1, ArrowLeft: i + alle.length - 1, Home: 0, End: alle.length - 1 }[e.key]; if (z === undefined) return;
    e.preventDefault(); const n = alle[z % alle.length]; n.focus(); n.click();
  };
});
$('#h-zurueck').onclick = () => Hilfe.zurueck();
$('#h-home').onclick = () => Hilfe.home();
$('#h-such').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const t = Hilfe.suche(e.target.value); if (t && e.target.value.trim()) Hilfe.thema(t.alias, t.pkg); } });
$('#h-such').addEventListener('input', e => { if (Hilfe.bereit) Hilfe.suche(e.target.value); });
$('#h-gross').onclick = e => { const g = $('#arbeitsplatz').classList.toggle('unten-gross'); e.currentTarget.textContent = g ? '⤡ kleiner' : '⤢ größer'; Ansage.sag(g ? 'Help größer.' : 'Help kleiner.'); };
$('#k-los').onclick = () => Konsole.ausfuehren();
$('#k-text').addEventListener('input', () => Konsole.groesse());
Tasten.an($('#k-text'), () => Konsole.ausfuehren(), { konsole: true, ausgabe: () => Konsole.zurAusgabe() });
$('#k-text').addEventListener('keydown', e => {
  const ta = e.target;
  // Verlauf mit Pfeiltasten; der geholte Befehl wird angesagt (Bildschirmleser lesen einen per Skript gesetzten Wert nicht sicher vor).
  const sag = () => Ansage.sag(ta.value ? `Befehl ${Konsole.pos + 1} von ${Konsole.verlauf.length}: ${ta.value.length > 160 ? ta.value.slice(0, 160) + ' …' : ta.value}` : 'Leere Eingabe.');
  if (e.key === 'ArrowUp' && !ta.value.slice(0, ta.selectionStart).includes('\n') && Konsole.verlauf.length) { e.preventDefault(); Konsole.pos = Math.max(0, Konsole.pos - 1); ta.value = Konsole.verlauf[Konsole.pos]; Konsole.groesse(); sag(); }
  if (e.key === 'ArrowDown' && !ta.value.slice(ta.selectionEnd).includes('\n') && Konsole.verlauf.length) { e.preventDefault(); Konsole.pos = Math.min(Konsole.verlauf.length, Konsole.pos + 1); ta.value = Konsole.verlauf[Konsole.pos] || ''; Konsole.groesse(); sag(); }
});
const plotSag = () => Ansage.sag(`Grafik ${Konsole.plotNr + 1} von ${Konsole.plots.length}.${Konsole.plotInfo[Konsole.plotNr]?.grafik?.art ? ' ' + Konsole.plotInfo[Konsole.plotNr].grafik.art + '.' : ''}`);
$('#plot-zurueck').onclick = () => { Konsole.plotNr = Math.max(0, Konsole.plotNr - 1); Konsole.plotZeigen(); plotSag(); };
$('#plot-vor').onclick = () => { Konsole.plotNr = Math.min(Konsole.plots.length - 1, Konsole.plotNr + 1); Konsole.plotZeigen(); plotSag(); };
$('#env-besen').innerHTML = ICON.besen; $('#env-neu').innerHTML = ICON.neu;
$('#env-besen').onclick = () => Umgebung.leeren();
$('#env-neu').onclick = () => Umgebung.laden();
$('#env-such').addEventListener('input', e => { Umgebung.suche = e.target.value; Umgebung.malen(); });
document.querySelectorAll('[data-env-ansicht]').forEach(b => b.onclick = () => { Umgebung.ansicht = b.dataset.envAnsicht; document.querySelectorAll('[data-env-ansicht]').forEach(x => x.setAttribute('aria-pressed', x === b)); Umgebung.malen(); });
/* Datenansicht (Barrierefreiheit Stufe 4): Sie deckt die Aufgabe (ab 1280 px) bzw. alles unter der Kopfzeile ab. Solange sie offen
   ist, ist das Verdeckte inert (Arbeitsplatz.ebene); sie ist ein Dialog mit Namen „Datenansicht: allbus“; Blättern wird angesagt. */
const viewerZu = () => { $('#viewer').hidden = true; Arbeitsplatz.ebene(); const z = Umgebung.vonFokus; Umgebung.vonFokus = null; if (z && document.body.contains(z) && z.getClientRects().length && !z.closest('[inert]')) z.focus(); };
$('#viewer .zu').onclick = viewerZu;
const viewerSag = async () => { await Umgebung.viewLaden(); const v = Umgebung.v; Ansage.sag(`Zeilen ${v.r1} bis ${Math.min(v.r1 + v.schritt - 1, v.nr)} von ${v.nr.toLocaleString('de-DE')}, Spalten ${v.c1} bis ${Math.min(v.c1 + v.breite - 1, v.nc)} von ${v.nc}.`); };
$('#viewer-rvor').onclick = () => { Umgebung.v.r1 += Umgebung.v.schritt; viewerSag(); };
$('#viewer-rzurueck').onclick = () => { Umgebung.v.r1 = Math.max(1, Umgebung.v.r1 - Umgebung.v.schritt); viewerSag(); };
$('#viewer-cvor').onclick = () => { Umgebung.v.c1 += Umgebung.v.breite; viewerSag(); };
$('#viewer-czurueck').onclick = () => { Umgebung.v.c1 = Math.max(1, Umgebung.v.c1 - Umgebung.v.breite); viewerSag(); };
// Escape schließt nur die oberste Ebene (Datenansicht bzw. „?“-Fenster), nicht zugleich das Journal darunter.
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#viewer').hidden) { e.stopImmediatePropagation(); viewerZu(); } });
$('#j-einfuegen').outerHTML = Tasten.leiste('Einfügen ins Journal');
$('#k-einfuegen').outerHTML = Tasten.leiste('Einfügen in die Konsole');
$('#unten-klapp').onclick = e => { const zu = $('#arbeitsplatz').classList.toggle('unten-zu'); e.currentTarget.setAttribute('aria-expanded', !zu); e.currentTarget.textContent = zu ? '▴' : '▾'; };
// Breite von Journal und Konsole (ab 1280 px): auch mit Pfeiltasten (Barrierefreiheit Stufe 4; vorher nur Ziehen mit der Maus).
(() => {
  const g = $('#ap-griff'), breite = () => $('#arbeitsplatz').getBoundingClientRect().width;
  const setzen = px => { px = Math.round(Math.max(380, Math.min(innerWidth - 420, px))); document.documentElement.style.setProperty('--dock-w', px + 'px'); g.setAttribute('aria-valuenow', px); g.setAttribute('aria-valuetext', `${px} Pixel breit, ${Math.round(px / innerWidth * 100)} Prozent des Fensters`); };
  g.addEventListener('keydown', e => {
    const d = { ArrowLeft: 40, ArrowRight: -40, ArrowUp: 40, ArrowDown: -40 }[e.key];
    if (d === undefined && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault(); setzen(e.key === 'Home' ? 0 : e.key === 'End' ? 1e5 : breite() + d);
  });
  g.addEventListener('focus', () => { const px = Math.round(breite()); g.setAttribute('aria-valuemax', Math.max(380, innerWidth - 420)); g.setAttribute('aria-valuenow', px); g.setAttribute('aria-valuetext', `${px} Pixel breit, ${Math.round(px / innerWidth * 100)} Prozent des Fensters`); });
})();
$('#ap-zurueck').onclick = () => Arbeitsplatz.offen(false);
if (innerHeight < 900 || matchMedia('(pointer:coarse)').matches) { $('#arbeitsplatz').classList.add('unten-zu'); $('#unten-klapp').setAttribute('aria-expanded', 'false'); $('#unten-klapp').textContent = '▴'; }

/* ---------- Umschalter Vorlagen ---------- */
function vorlagenModus(m) {
  S.vorlage = m; sichern();
  document.querySelectorAll('[data-vorlage]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vorlage === m));
  const y = scrollY; aufgabenBauen();
  beobachten(); fortschritt(); Journal.sichern(); scrollTo(0, y);
}
document.querySelectorAll('[data-vorlage]').forEach(b => b.onclick = () => vorlagenModus(b.dataset.vorlage));

/* ---------- Start ---------- */
function aufgabenBauen() {
  const ueb = $('#uebungen'); $('#aufgaben').innerHTML = ''; if (ueb) ueb.innerHTML = '';
  TASKS.forEach(t => (t.uebung && ueb ? ueb : $('#aufgaben')).append(aufgabeBauen(t)));
}
aufgabenBauen();
document.querySelectorAll('[data-vorlage]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vorlage === (S.vorlage || 'mit')));

jetzt = ALLE_SCHRITTE[0].id; fortschritt(); beobachten();
Konsole.info('Zum schnellen Ausprobieren. Was hier läuft, kommt nicht ins Journal. Was du mit <code>&lt;-</code> speicherst, steht im Reiter <b>Environment</b>.', false);
Journal.laden(); Journal.zeichnen(); Journal.sichern();
(async () => {
  const b = await IDB.get();
  if (b) { R.laden = R.dateiLaden(b).catch(err => { const t = 'Fehler beim Einlesen: ' + err.message; R.status(t); IDB.weg(); R.datei = null; Datei.fehler(t + ' Bitte wähl die Datei ZA8831_v1-3-0.sav noch einmal.'); }); }
  else $('#datei-hinweis').hidden = false;
})();

/* ---------- Schnittstelle für den Reiter „Verstehen“ (verstehen.js) ---------- */
window.K4Vorlage = {
  /** Ein React-Baustein in einer Aufgabe meldet einen Schritt als erledigt. */
  fertig(id) { fertig(id); },
  /** Für „Mitnehmen“: was im Lernjournal steht, je Aufgabe. */
  journalStand() {
    const B = Journal.bloecke;
    return {
      aufgaben: TASKS.map(t => ({ n: t.n, marke: tMarke(t), titel: ohne(t.titel), code: B.filter(b => b.aufgabe === t.id && b.typ === 'code').length, notizen: B.filter(b => b.aufgabe === t.id && (b.typ === 'notiz' || b.typ === 'ergebnis') && (b.text || '').trim()).length })),
      frei: B.filter(b => b.frei).length, leer: !B.some(b => b.typ !== 'aufgabe'),
    };
  },
  download(art) { $(art === 'qmd' ? '#j-qmd' : '#j-html').click(); },
  /** Bild aus den Aufgaben, mit Bildunterschrift. */
  bild(el, key) { if (!el || !D.SVG[key]) return; el.innerHTML = `<div class="grafik" role="img" aria-label="${esc(D.ALT[key])}">${D.SVG[key]}</div><p class="bildtext">${BILD[key] || ''}</p>`; },
  /** Code-Block statt Werkstatt: ansehen, kopieren, in die Konsole holen. */
  vorlage(el, key) {
    const v = T[key]; if (!v || !el) return; const p = marken(v.code);
    const start = key === 'start';
    el.innerHTML = `<div class="cb"><div class="cb-kopf"><span class="cb-titel">${esc(v.title)}</span>
      ${start ? '<span class="cb-notiz">steht schon oben im Journal</span>' : '<span class="cb-notiz">zum Lesen</span>'}<button type="button" data-a="kopie">Kopieren</button></div>
      <pre aria-label="${esc(v.title)}">${malen(p.code, p.ranges).replace(/\n$/, '')}</pre></div>`;
    el.querySelector('[data-a=kopie]').onclick = async ev => { try { await navigator.clipboard.writeText(p.code); ev.target.textContent = 'Kopiert ✓'; setTimeout(() => ev.target.textContent = 'Kopieren', 1500); } catch { /* egal */ } };
  },
};

/* ---------- Ziehgriff: unteren Bereich (Konsole, Environment, History, Plots, Help) in der Höhe verstellen ---------- */
(() => {
  const ap = $('#arbeitsplatz'), ZKEY = PFX + '-hoehen-v1';
  let h = {}; try { h = JSON.parse(localStorage.getItem(ZKEY) || '{}'); } catch { /* leer */ }
  const merken = () => { try { localStorage.setItem(ZKEY, JSON.stringify(h)); } catch { /* egal */ } };
  delete h.env; // früher: eigener Griff fürs Environment über dem Journal
  // Feste Teile des Journals (Kopf, Leisten) ohne Blöcke; vom Journal bleiben immer mind. 90 px Blöcke sichtbar.
  const fest = () => [...$('.journal').children].filter(c => !c.matches('#j-inhalt')).reduce((n, c) => n + c.getBoundingClientRect().height, 0);
  const setzen = {
    unten(px, oeffnen = true) {
      const max = ap.clientHeight - fest() - 90; px = Math.round(Math.max(90, Math.min(max, px)));
      ap.style.setProperty('--unten-h', px + 'px'); h.unten = px;
      if (oeffnen && ap.classList.contains('unten-zu')) { ap.classList.remove('unten-zu'); $('#unten-klapp').textContent = '▾'; $('#unten-klapp').setAttribute('aria-expanded', 'true'); }
      $('#zieh-unten').setAttribute('aria-valuenow', px); $('#zieh-unten').setAttribute('aria-valuetext', `${px} Pixel hoch`);
    },
  };
  const hoehe = { unten: () => $('.unten').getBoundingClientRect().height };
  function griff(el, art, richtung) {
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      const y0 = e.clientY, h0 = hoehe[art](); el.classList.add('zieht'); document.body.classList.add('zieht-gerade');
      const zug = ev => setzen[art](h0 + richtung * (ev.clientY - y0));
      const los = () => { el.classList.remove('zieht'); document.body.classList.remove('zieht-gerade'); el.removeEventListener('pointermove', zug); merken(); };
      el.addEventListener('pointermove', zug); el.addEventListener('pointerup', los, { once: true }); el.addEventListener('pointercancel', los, { once: true });
    });
    el.addEventListener('keydown', e => {
      const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      if (e.key === 'Home') setzen[art](richtung > 0 ? 0 : 1e5); else if (e.key === 'End') setzen[art](richtung > 0 ? 1e5 : 0);
      else setzen[art](hoehe[art]() + richtung * d * 30);
      merken();
    });
    el.addEventListener('dblclick', () => { delete h[art]; merken(); ap.style.removeProperty('--' + art + '-h'); });
  }
  griff($('#zieh-unten'), 'unten', -1);   // nach oben ziehen = unterer Bereich größer
  new ResizeObserver(() => { if (ap.hidden) return; if (h.unten) setzen.unten(h.unten, false); const px = Math.round(hoehe.unten()); $('#zieh-unten').setAttribute('aria-valuenow', px); $('#zieh-unten').setAttribute('aria-valuetext', `${px} Pixel hoch`); }).observe(ap);
})();


/* ---------- Platz sparen: Bildschirmtastatur, Speichern-Menü ---------- */
(() => {
  try { localStorage.removeItem('lernpfad-envzu-v1'); } catch { /* egal */ } // früher: Environment über dem Journal eingeklappt
  // iPad: Geht die Bildschirmtastatur auf, tritt der untere Bereich zurück.
  const vv = window.visualViewport;
  if (vv) {
    const pruefen = () => {
      const tippt = matchMedia('(pointer:coarse)').matches && vv.height < document.documentElement.clientHeight * 0.8 && /^(TEXTAREA|INPUT)$/.test(document.activeElement?.tagName || '');
      document.body.classList.toggle('tastatur', tippt);
      if (tippt) document.activeElement.scrollIntoView({ block: 'nearest' });
    };
    vv.addEventListener('resize', pruefen); document.addEventListener('focusin', () => setTimeout(pruefen, 300)); document.addEventListener('focusout', () => setTimeout(pruefen, 300));
  }
  // Speichern-Menü schließt bei Klick daneben.
  document.addEventListener('click', e => { const d = $('.j-speichern'); if (d?.open && !e.target.closest('.j-speichern')) d.open = false; });
  // Barrierefreiheit Stufe 4: Speichern-Menü und Tastenkürzel-Übersicht liegen als Klapp-Fenster über dem Journal.
  // Escape schließt das offene Fenster (nicht das ganze Journal) und setzt den Fokus auf seinen Knopf; verlässt der Fokus es per
  // Tastatur, geht es zu, damit nichts Verdecktes den Fokus hat.
  const klapp = () => [...document.querySelectorAll('.j-speichern[open], .kuerzel[open]')];
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const d = klapp().find(x => x.contains(document.activeElement)); if (!d) return;
    e.stopImmediatePropagation(); e.preventDefault(); d.open = false; $('summary', d).focus();
  }, true);
  document.querySelectorAll('.j-speichern, .kuerzel').forEach(d => d.addEventListener('focusout', e => { if (d.open && e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false; }));
})();

// Einfüge-Leisten: Hinweis am Rand, wenn sie seitlich weitergehen
(() => { const ro = new ResizeObserver(es => es.forEach(e => { const el = e.target; el.classList.toggle('weiter', el.scrollWidth > el.clientWidth + 4 && el.scrollLeft + el.clientWidth < el.scrollWidth - 4); }));
  document.querySelectorAll('.einfuegen, .k-reiter').forEach(el => { ro.observe(el); el.addEventListener('scroll', () => el.classList.toggle('weiter', el.scrollLeft + el.clientWidth < el.scrollWidth - 4), { passive: true }); }); })();

/* ---------- Plattform-Feinschliff (aus der Prüfung für iPadOS, Windows, Firefox) ---------- */
(() => {
  // Safari löscht Speicher nach 7 Tagen ohne Besuch: um dauerhaften Speicher bitten.
  try { navigator.storage?.persist?.(); } catch { /* egal */ }
  // Safari/WebKit (Stufe 3, 28.11.2026): Klick und Fingertipp fokussieren dort keine Knöpfe; der Fokus fällt auf <main tabindex=-1>.
  // Was sich den Auslöser merkt (Journal: Fokus zurück beim Schließen) oder danach mit der Tastatur weitergeht, landete dann am
  // Anfang des Inhalts. Darum wie in Chrome und Firefox: Knopf und summary bekommen beim Klick den Fokus, außer pointerdown oder
  // mousedown wollte das ausdrücklich nicht (Einfüge-Leiste: der Fokus bleibt im Editor). In Chrome ändert sich dadurch nichts.
  let gedrueckt = null;
  const merken = e => {
    const z = e.target.closest?.('button, summary'); if (!z) { gedrueckt = null; return; }
    if (gedrueckt?.el !== z) gedrueckt = { el: z, nein: false };
    if (e.defaultPrevented) gedrueckt.nein = true;
  };
  document.addEventListener('pointerdown', merken); document.addEventListener('mousedown', merken);
  document.addEventListener('click', e => {
    const z = e.target.closest?.('button, summary');
    if (z && gedrueckt?.el === z && !gedrueckt.nein && !z.disabled && document.activeElement !== z) z.focus({ preventScroll: true });
    gedrueckt = null;
  }, true);
  // iPadOS kennt keinen Dateityp .sav und graut die Datei sonst aus: auf Touch-Geräten ohne Filter, Endung prüfen wir selbst.
  if (matchMedia('(pointer:coarse)').matches) $('#datei').removeAttribute('accept');
  // Bildschirmtastatur: Arbeitsplatz auf den sichtbaren Bereich zuschneiden, damit Eingabe und Konsole nicht dahinter liegen.
  const vv = window.visualViewport, ap = $('#arbeitsplatz'); if (!vv) return;
  const fit = () => {
    const t = document.body.classList.contains('tastatur');
    ap.style.top = t ? vv.offsetTop + 'px' : '';   // bei offener Tastatur zählt jeder Punkt (quer bleiben gut 260 px)
    ap.style.bottom = t ? Math.max(0, document.documentElement.clientHeight - vv.offsetTop - vv.height) + 'px' : '';
  };
  vv.addEventListener('resize', () => setTimeout(fit, 50)); vv.addEventListener('scroll', fit);
  document.addEventListener('focusout', () => setTimeout(fit, 350));
})();

/* ---------- Unter 1280 px: Journal als Überlagerung, mit Lasche zur Seite schieben oder ziehen ---------- */
(() => {
  const ap = $('#arbeitsplatz'), lasche = $('#ap-lasche');
  $('#ap-schleier').onclick = () => Arbeitsplatz.offen(false);
  let x0 = null, bewegt = false;
  lasche.addEventListener('pointerdown', e => { x0 = e.clientX; bewegt = false; lasche.setPointerCapture(e.pointerId); ap.style.transition = 'none'; });
  lasche.addEventListener('pointermove', e => { if (x0 === null) return; const d = Math.max(0, e.clientX - x0); if (d > 6) bewegt = true; ap.style.transform = `translateX(${d}px)`; });
  const los = e => {
    if (x0 === null) return; const d = e.clientX - x0; x0 = null; ap.style.transition = ''; ap.style.transform = '';
    if (!bewegt || d > 80) Arbeitsplatz.offen(false);
  };
  lasche.addEventListener('pointerup', los); lasche.addEventListener('pointercancel', () => { x0 = null; ap.style.transition = ''; ap.style.transform = ''; });
  lasche.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); Arbeitsplatz.offen(false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ap.hidden && matchMedia('(max-width:1279px)').matches && !e.target.closest('textarea, input') && $('#mehr').hidden) Arbeitsplatz.offen(false); });
})();


/* Sprung per #verstehen=<id> (etwa aus dem Fachbegriff-Fenster eines anderen Kapitels): Reiter „Verstehen“ öffnen und die Karte zeigen.
   verstehen.js (React-Bündel) lädt nach engine.js; deshalb erst nach „load“ und, falls nötig, kurz warten. */
(() => {
  const m = /^#verstehen=([A-Za-z0-9_-]+)$/.exec(location.hash);
  if (!m) return;
  const id = m[1];
  const los = () => {
    let n = 0;
    const versuch = () => {
      if (!window.Verstehen && n++ < 50) { setTimeout(versuch, 100); return; }
      tabWechsel('verstehen', id);
      history.replaceState(null, '', location.pathname + location.search);
    };
    versuch();
  };
  if (document.readyState === 'complete') los(); else addEventListener('load', los);
})();

/* ---------- Scrollbare Bereiche per Tastatur erreichbar (WCAG 2.1.1); dazu Überschriften-Ebenen ----------
   Code-Blöcke, R-Ausgaben, codebook-Tabellen und Bilder aus React laufen waagrecht über und scrollen in sich. Ohne Fokus kämen
   Tastatur und Bildschirmleser nicht an den verdeckten Teil. Darum: Ein Bereich, der wirklich überläuft und selbst nichts
   Fokussierbares enthält, bekommt tabindex="0" und, wenn er keinen Namen hat, role="region" mit aria-label. Läuft er nicht (mehr)
   über, wird das wieder entfernt (keine leeren Tabstopps). Neu geprüft wird nach jeder Änderung im Dokument (auch React) und bei
   jeder Größenänderung, gebündelt. Markiert mit data-scroll-fokus, damit nur selbst gesetzte Attribute zurückgenommen werden. */
(() => {
  const WURZELN = '#inhalt, #mehr, #arbeitsplatz, #viewer';
  const FOKUSSIERBAR = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable=""], [contenteditable=true]';
  const name = el => el.matches('.ausgabe-html') ? 'Tabelle aus R, waagrecht scrollbar'
    : el.matches('.lp-g-rollen') ? 'Grafik als Tabelle, waagrecht scrollbar'
    : el.matches('.ausgabe-text, .k-log pre') ? 'Ausgabe von R, waagrecht scrollbar'
    : el.closest('.cb')?.querySelector('.cb-titel')?.textContent.trim() ? `Code: ${el.closest('.cb').querySelector('.cb-titel').textContent.trim()}`
    : 'Scrollbarer Bereich';
  const laeuftUeber = (el, cs) => (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) || (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1);
  function pruefen() {
    for (const w of document.querySelectorAll(WURZELN)) {
      if (w.hidden) continue;
      for (const el of w.querySelectorAll('*')) {
        if (el.matches('textarea, input, select, svg *, .wk-back')) continue;
        const selbst = el.dataset.scrollFokus === '1';
        if (!selbst && el.hasAttribute('tabindex')) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none') continue;
        const braucht = el.clientWidth > 0 && laeuftUeber(el, cs) && !el.querySelector(FOKUSSIERBAR);
        if (braucht && !selbst) {
          el.dataset.scrollFokus = '1'; el.tabIndex = 0;
          if (!el.hasAttribute('role')) { el.setAttribute('role', 'region'); el.dataset.scrollRolle = '1'; }
          if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) { el.setAttribute('aria-label', name(el)); el.dataset.scrollName = '1'; }
        } else if (!braucht && selbst) {
          el.removeAttribute('tabindex'); delete el.dataset.scrollFokus;
          if (el.dataset.scrollRolle) { el.removeAttribute('role'); delete el.dataset.scrollRolle; }
          if (el.dataset.scrollName) { el.removeAttribute('aria-label'); delete el.dataset.scrollName; }
        }
      }
    }
  }
  /* Überschriften-Ebenen für Bildschirmleser: Die Bausteine aus dem Atlas bringen ihre eigenen Stufen mit (Abschnitt in „Verstehen“
     als h4, Karten als h5, „Mitnehmen“ als h3), die unter dem h1 des Kapitels Lücken lassen. Ohne das Aussehen zu ändern, bekommt
     jede Überschrift ein aria-level nach ihrer Lage: eine Stufe unter der nächsthöheren davor (Stapel je Bereich). */
  function ebenen() {
    for (const [wurzel, basis] of [['#p-aufgaben', 1], ['#p-uebungen', 1], ['#p-verstehen', 1], ['#p-mitnehmen', 1], ['#mehr', 1], ['#arbeitsplatz', 1]]) {
      const w = document.querySelector(wurzel); if (!w) continue;
      const stapel = [];
      for (const h of w.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
        const n = +h.tagName[1];
        while (stapel.length && stapel.at(-1).n >= n) stapel.pop();
        const soll = Math.min(6, (stapel.at(-1)?.ebene ?? basis) + 1);
        stapel.push({ n, ebene: soll });
        if (soll !== n) h.setAttribute('aria-level', soll); else h.removeAttribute('aria-level');
      }
    }
  }
  /* Verweise in die freie Karte (Barrierefreiheit Stufe 4): Die Karte ist für Bildschirmleser noch nicht angepasst. Jeder Link dorthin
     sagt das an, ohne sein Aussehen zu ändern: in Engine-Texten ein sr-only-Zusatz im Namen, in React-Inhalten (die React selbst
     verwaltet) eine Beschreibung über aria-describedby. Den Kopf-Link „Freie Karte“ hat index.html schon. */
  const KARTE_HINWEIS = ' (für Screenreader noch nicht angepasst)';
  function karte() {
    for (const a of document.querySelectorAll('a[href*="ansicht=karte"]')) {
      if (a.textContent.includes(KARTE_HINWEIS.trim().slice(1, -1)) || a.hasAttribute('aria-describedby')) continue;
      if (a.closest('#p-verstehen, #p-mitnehmen, .baustein-wurzel, .d-react')) {
        if (!$('#karte-hinweis')) document.body.insertAdjacentHTML('beforeend', `<span id="karte-hinweis" hidden>Die freie Karte ist${KARTE_HINWEIS.replace(/[()]/g, '')}.</span>`);
        a.setAttribute('aria-describedby', 'karte-hinweis');
      } else a.insertAdjacentHTML('beforeend', `<span class="sr-only">${KARTE_HINWEIS}</span>`);
    }
  }
  let geplant = 0;
  const bald = () => { clearTimeout(geplant); geplant = setTimeout(() => requestAnimationFrame(() => { pruefen(); ebenen(); karte(); }), 150); };
  new MutationObserver(bald).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
  addEventListener('resize', bald);
  new ResizeObserver(bald).observe(document.documentElement);
  window.ScrollFokus = { pruefen, ebenen };
  bald();
})();

