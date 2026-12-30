/* Sammelt alle Codebeispiele und Musterlösungen (mit angehängten Tests) aus den Lektionen. */
const path = require('path'), fs = require('fs'), J = path.join(__dirname, '..', 'js', 'lektionen');
/* Hier besteht das Ergebnis nur aus Rundungsfehlern: Zahlen dürfen abweichen, Fehlermeldungen nicht. */
const LOSE = new Set(['6.3 Code 2', '7.2 Code 1']);
module.exports = (nur) => {
  if (!globalThis.KAPITEL) { require(path.join(J, 'format.js')); for (const f of fs.readdirSync(J).filter(f => /^teil\d/.test(f)).sort()) require(path.join(J, f)); }
  const S = [];
  for (const k of globalThis.KAPITEL) for (const l of k.lek) { let c = 0; for (const b of l.b) { if (b.k === 'code') S.push({ id: `${l.nr} Code ${++c}`, code: b.s, lose: LOSE.has(`${l.nr} Code ${c}`) }); if (b.k === 'aufgabe') S.push({ id: `${l.nr} Aufgabe ${b.id}`, code: b.loesung + '\n' + b.test.map((t, i) => `fprintf('Test ${i + 1}: %d\\n', ${t.e});`).join('\n'), start: b.start, tests: b.test, aufgabe: true }); } }
  return S;
};
