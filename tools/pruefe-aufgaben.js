/* Prüft ohne MATLAB: Beispiele laufen, Lösungen bestehen alle Tests, Startcode besteht sie nicht. */
const path = require('path'); for (const f of ['matlab-core', 'matlab-num', 'matlab-run', 'matlab-lib']) require(path.join(__dirname, '..', 'js', f + '.js'));
const S = require('./sammeln.js')(), { Interp } = globalThis.MRun; let bad = 0;
for (const s of S) { let o = ''; const I = new Interp({ out: t => o += t, limit: 30000 }); const r = I.run(s.code); if (!r.ok) { bad++; console.log(s.id, 'FEHLER Zeile', r.line, r.message); continue; }
  if (s.aufgabe) { if (/Test \d+: 0/.test(o)) { bad++; console.log(s.id, 'Lösung besteht nicht:', o.match(/Test \d+: 0/g)); } const J = new Interp({ out() { }, limit: 3000 }); const q = J.run(s.start); let all = q.ok; if (q.ok) for (const t of s.tests) { try { if (!globalThis.MCore.truthy(J.evalStr(t.e))) all = false; } catch (e) { all = false; } } if (all) { bad++; console.log(s.id, 'Startcode besteht schon alle Tests'); } } }
/* Jeder verwendete Befehl braucht eine Erklärung, jeder Verweis [[id]] ein Ziel */
for (const f of ['referenz', 'signaturen']) require(path.join(__dirname, '..', 'js', f + '.js'));
const LEK = globalThis.KAPITEL.flatMap(k => k.lek), IDS = new Set(LEK.map(l => l.id)), B = new Interp({ out() { } }).B, DA = new Set([...Object.keys(globalThis.SIGNATUREN), ...globalThis.BEFEHLE.flatMap(([, L]) => L.map(b => b[0]))]);
const alles = globalThis.SIGNATUREN; for (const n in B) if (!DA.has(n)) alles[n] = { p: [], t: '' };
const BEKANNT = new Set();
for (const l of LEK) { globalThis.befehleIn(l).forEach(n => BEKANNT.add(n));
  /* Was eine Lösung braucht, muss bis dahin vorgekommen sein (Tipps zählen nicht) */
  for (const b of l.b) if (b.k === 'aufgabe') for (const n of globalThis.befehleIn({ b: [{ k: 'code', s: b.loesung }] })) if (!BEKANNT.has(n) && !/^[ij]$/.test(n)) { bad++; console.log(l.nr, `Aufgabe ${b.id} braucht einen noch nicht erklärten Befehl:`, n); }
  for (const n of globalThis.befehleIn(l)) if (!DA.has(n) && !/^[ij]$/.test(n)) { bad++; console.log(l.nr, 'Befehl ohne Erklärung:', n); }
  for (const m of JSON.stringify(l.b).matchAll(/\[\[([a-z]+-[a-z]+)(?:\|[^\]]+)?\]\]/g)) if (!IDS.has(m[1])) { bad++; console.log(l.nr, 'Verweis ohne Ziel:', m[1]); } else if (m[1] === l.id) { bad++; console.log(l.nr, 'Verweis auf sich selbst'); } }
console.log(`${S.length} Codestücke geprüft, ${bad} Probleme`);
