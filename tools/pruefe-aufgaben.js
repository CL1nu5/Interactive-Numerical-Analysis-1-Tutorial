/* Prüft ohne MATLAB: Beispiele laufen, Lösungen bestehen alle Tests, Startcode besteht sie nicht. */
const path = require('path'); for (const f of ['matlab-core', 'matlab-num', 'matlab-run', 'matlab-lib']) require(path.join(__dirname, '..', 'js', f + '.js'));
const S = require('./sammeln.js')(), { Interp } = globalThis.MRun; let bad = 0;
for (const s of S) { let o = ''; const I = new Interp({ out: t => o += t, limit: 30000 }); const r = I.run(s.code); if (!r.ok) { bad++; console.log(s.id, 'FEHLER Zeile', r.line, r.message); continue; }
  if (s.aufgabe) { if (/Test \d+: 0/.test(o)) { bad++; console.log(s.id, 'Lösung besteht nicht:', o.match(/Test \d+: 0/g)); } const J = new Interp({ out() { }, limit: 3000 }); const q = J.run(s.start); let all = q.ok; if (q.ok) for (const t of s.tests) { try { if (!globalThis.MCore.truthy(J.evalStr(t.e))) all = false; } catch (e) { all = false; } } if (all) { bad++; console.log(s.id, 'Startcode besteht schon alle Tests'); } } }
console.log(`${S.length} Codestücke geprüft, ${bad} Probleme`);
