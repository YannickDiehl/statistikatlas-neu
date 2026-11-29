import test from 'node:test';
import assert from 'node:assert/strict';

// Hilfsfunktionen von scripts/codebeispiele-pruefen.mjs (.mjs ohne Typen: dynamisch laden).
const modulPfad = '../../scripts/codebeispiele-lib.mjs';
const L = (await import(modulPfad)) as {
  vollstaendigkeit: (c: string) => { vollstaendig: boolean; grund: string };
  platzhalterAufloesen: (c: string) => { code: string; luecken: string[] };
  ausschnitteAusText: (t: string) => { code: string; art: string; mehrzeilig: boolean }[];
  ausschnitteAusTsx: (q: string, k?: (n: string) => string | undefined) => { code: string; zeile: number; art: string; dynamisch: boolean }[];
  fehlerEinordnen: (m: string, o?: { luecken?: string[]; absicht?: boolean; code?: string }) => string;
  stringIstCode: (s: string) => boolean;
  ursache: (m: string) => string;
};

test('vollständig: allbus als Datenstart, eigener Datensatz per Pipe, Startblock', () => {
  for (const c of [
    'allbus %>% frequency(ps03)',
    'frequency(allbus, rh08b)',
    'allbus <- allbus %>%\n  mutate(x = rec(ps03, rules = "rev"))',
    'frauen %>% describe(age)',
    'allbus <- read_spss("ZA8831_v1-3-0.sav")',
  ]) assert.equal(L.vollstaendigkeit(c).vollstaendig, true, c);
});

test('Bruchstücke: offene Kette, Auslassung, Argument, Funktionsname, offene Klammer', () => {
  assert.equal(L.vollstaendigkeit('allbus %>%').grund, 'endet offen');
  assert.equal(L.vollstaendigkeit('allbus %>% frequency(…)').grund, 'Auslassung …');
  assert.equal(L.vollstaendigkeit('percentages = "row"').grund, 'ohne Datensatz');
  assert.equal(L.vollstaendigkeit('crosstab()').grund, 'ohne Datensatz');
  assert.equal(L.vollstaendigkeit('filter(eastwest == 1) %>%').grund, 'endet offen');
  assert.equal(L.vollstaendigkeit('read_spss()').grund, 'ohne Datensatz');
  assert.equal(L.vollstaendigkeit('%>% summary()').grund, 'beginnt mitten in einer Kette');
});

test('Platzhalter ⟦x⟧ laufen mit ihrem Beispielwert', () => {
  assert.deepEqual(L.platzhalterAufloesen('filter(eastwest == ⟦2⟧)'), { code: 'filter(eastwest == 2)', luecken: ['2'] });
});

test('Code aus HTML-Text: <pre>, <code>, Backticks, Entitäten', () => {
  const a = L.ausschnitteAusText('Wähl aus:<pre>frauen &lt;- allbus %&gt;%\n  filter(sex == 2)</pre> dann <code>allbus %&gt;% frequency(x)</code> und `dim(allbus)`.');
  assert.deepEqual(a.map(x => x.code), ['frauen <- allbus %>%\n  filter(sex == 2)', 'allbus %>% frequency(x)', 'dim(allbus)']);
  assert.equal(a[0].mehrzeilig, true);
});

test('Code aus TSX: <pre> mit Template-Literal, <code> mit Entitäten, Konstante, Kommentare unsichtbar', () => {
  const q = [
    '<p><code>allbus %&gt;% frequency(ls01)</code></p>',
    '/** Beispiel `smartphone %>% summary()` im Kommentar */',
    '<pre aria-label="x">{`allbus %>%',
    '  frequency(sex)`}</pre>',
    '<pre className="code">{SOLVED}</pre>',
  ].join('\n');
  const a = L.ausschnitteAusTsx(q, n => (n === 'SOLVED' ? 'auswahl <- allbus %>% filter(sex == 2)' : undefined));
  assert.deepEqual(a.map(x => [x.code, x.zeile]), [
    ['allbus %>%\n  frequency(sex)', 3],
    ['auswahl <- allbus %>% filter(sex == 2)', 5],
    ['allbus %>% frequency(ls01)', 1],
  ]);
});

test('ganze Strings: Code ja, Prosa nein', () => {
  assert.equal(L.stringIstCode('auswahl <- allbus %>%\n  filter(sex == 2)'), true);
  assert.equal(L.stringIstCode('Mit allbus %>% frequency(x) zählst du die Antworten aus.'), false);
});

test('Fehler einordnen: Lücke, absichtlich, Schema, echt', () => {
  assert.equal(L.fehlerEinordnen("object 'Befragte' not found", { luecken: ['Befragte'] }), 'Lücke');
  assert.equal(L.fehlerEinordnen('could not find function "frequenzy"', { absicht: true }), 'erwartet');
  assert.equal(L.fehlerEinordnen("Column `x` doesn't exist.", { code: 'allbus %>% describe(x)' }), 'Schema');
  assert.equal(L.fehlerEinordnen("Column `misstrauen` doesn't exist.", { code: 'allbus %>% frequency(misstrauen)' }), 'Fehler');
  assert.equal(L.ursache("Can't select columns that don't exist. ✖ Column `demo` doesn't exist."), "Spalte 'demo' fehlt (nicht im Beispiel erzeugt)");
});

// ---------- Fragmentprüfung: Variablennamen in Bruchstücken ----------
import { spawnSync } from 'node:child_process';
const LF = (await import(modulPfad)) as {
  hinweisImText: (t: string) => boolean;
  fragmentKlasse: (u: string[], umfelder?: string[]) => string;
};

test('Fragmentklasse: unbekannte Namen mit oder ohne Hinweis im Umfeld', () => {
  assert.equal(LF.fragmentKlasse([], ['egal']), 'ok');
  assert.equal(LF.fragmentKlasse(['misstrauen'], ['Zähle die Gruppen.']), 'unklar');
  assert.equal(LF.fragmentKlasse(['misstrauen'], ['x', 'Nimm misstrauen aus Schritt 2.']), 'mit Hinweis');
  assert.equal(LF.hinweisImText('<b>Bilde</b> den Index'), true);
  assert.equal(LF.hinweisImText('wie in der Vorlage'), true);
  assert.equal(LF.hinweisImText('Tabelle ansehen'), false);
});

const rscript = spawnSync('Rscript', ['--version'], { encoding: 'utf8' }).status === 0;
const symbole = (code: string) => {
  const r = spawnSync('Rscript', ['-e', `source("scripts/codebeispiele-symbole.R"); f <- fragment_symbole(${JSON.stringify(code)}); cat(f$ok, "|", paste(f$symbole, collapse=","), "|", paste(f$erzeugt, collapse=","), sep="")`], { encoding: 'utf8' });
  const [ok, sym, erz] = r.stdout.split('|');
  return { ok: ok === 'TRUE', symbole: sym ? sym.split(',') : [], erzeugt: erz ? erz.split(',') : [] };
};

test('Symbolextraktion (R): Variablen in crosstab, mutate, Zuweisung, Formel', { skip: !rscript }, () => {
  assert.deepEqual(symbole('crosstab(eastwest, misstrauen, percentages = "row")').symbole, ['eastwest', 'misstrauen']);
  const m = symbole('mutate(index = ps03 + ps04, grp = rec(age, rules = "lo:30=1"))');
  assert.deepEqual(m.symbole, ['ps03', 'ps04', 'age']);
  assert.deepEqual(m.erzeugt.sort(), ['grp', 'index']);
  assert.deepEqual(symbole('x <- mean(ps03); describe(x)').erzeugt, ['x']);
  assert.deepEqual(symbole('ggplot(aes(x = alter, y = .data$einkommen)) + geom_point()').symbole, ['alter']);
  assert.deepEqual(symbole('select(where(is.numeric), -age, starts_with("p"))').symbole, ['age']);
  assert.deepEqual(symbole('filter(!is.na(x) & mean > 1, TRUE)').symbole, ['x']);
});

test('Symbolextraktion (R): Platzhalter und Unparsbares werden übersprungen', { skip: !rscript }, () => {
  assert.equal(symbole('crosstab(x, …)').ok, false);
  assert.equal(symbole('frequency(...)').ok, false);
  assert.equal(symbole('crosstab(x, ').ok, false);
  assert.equal(symbole('misstrauen').ok, false);
});
