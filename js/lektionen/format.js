/* Zerlegt die Lektionstexte in Bausteine. Wird vom Browser und von den Werkzeugen benutzt. */
(function (root) {
const KAP = []; root.KAPITEL = KAP;
root.K = (nr, titel, unter, lek) => { KAP.push({ nr, titel, unter, lek }); lek.forEach((l, i) => { l.nr = nr + '.' + (i + 1); l.kap = nr; }); };
root.L = (id, titel, quelle, text) => ({ id, titel, quelle, b: zerlege(text) });
function zerlege(t) {
  const Z = t.replace(/^\n/, '').split('\n'), B = []; let tx = [];
  const flush = () => { const s = tx.join('\n').trim(); if (s) B.push({ k: 'text', s }); tx = []; };
  for (let i = 0; i < Z.length; i++) {
    const m = /^::: (\w+) ?(.*)$/.exec(Z[i]); if (!m) { tx.push(Z[i]); continue; }
    flush(); const L = []; for (i++; i < Z.length && Z[i] !== ':::'; i++) L.push(Z[i]);
    const k = m[1], a = m[2]; const s = L.join('\n');
    if (k === 'code') B.push({ k, s });
    else if (k === 'widget') B.push({ k, n: a });
    else if (k === 'quiz') { const q = { k, q: [], a: [], r: -1, e: '' }; for (const z of L) { if (/^[-+] /.test(z)) { if (z[0] === '+') q.r = q.a.length; q.a.push(z.slice(2)); } else if (/^= /.test(z)) q.e = z.slice(2); else q.q.push(z); } q.q = q.q.join('\n'); B.push(q); }
    else if (k === 'aufgabe') { const [id, titel] = a.split('|'); const T = { k, id, titel, text: '', start: '', loesung: '', test: [], verboten: [], tipp: [], plot: [] }; let sec = 'text'; const S = { text: [] }; for (const z of L) { const h = /^--- (\w+)$/.exec(z); if (h) { sec = h[1]; S[sec] = []; } else S[sec].push(z); } T.text = S.text.join('\n'); T.start = (S.start || []).join('\n'); T.loesung = (S.loesung || []).join('\n'); T.test = (S.test || []).filter(Boolean).map(z => { const p = z.split(' ## '); return { e: p[0], m: p[1] }; }); T.plot = (S.plot || []).filter(Boolean).map(z => { const p = z.split(' ## '); return { e: p[0], m: p[1] }; }); T.verboten = (S.verboten || []).filter(Boolean); T.tipp = (S.tipp || []).filter(Boolean); B.push(T); }
    else B.push({ k: 'box', art: k, t: a, s });
  }
  flush(); return B;
}
root.zerlege = zerlege;
/* Namen der Befehle, die in einer Lektion vorkommen: Codefelder, Startcode und ‹Code› im Text, aber keine Lösungen und Tipps. Selbst belegte Namen zählen nicht. */
const ohne = c => c.replace(/"[^"\n]*"|(^|[^\w)\]}'.])'(?:[^'\n]|'')*'/gm, '$1 ').replace(/%.*$/gm, '').replace(/(^|[;,]\s*)(format|close|clear|hold|grid|warning|help|doc)[ \t]+\w[\w \t]*/gm, '$1$2 ');
root.befehleIn = l => {
  const N = new Set(), nimm = c => { c = ohne(c); const eigen = new Set([...c.matchAll(/(?:^|[;,(\[~ ])([A-Za-z]\w*)(?=[ \t]*(?:=(?!=)|,[^()\n]*\][ \t]*=(?!=)|\][ \t]*=(?!=)))/gm)].map(m => m[1])); for (const m of c.matchAll(/(^|[^\w.])([A-Za-z]\w*)/g)) if (!eigen.has(m[2]) && (SIGNATUREN[m[2]] || BEFEHLE.some(([, L]) => L.some(b => b[0] === m[2])))) N.add(m[2]); };
  const text = s => { for (const m of (s || '').matchAll(/‹([^›]*)›/g)) nimm(m[1]); };
  for (const b of l.b) { if (b.k === 'code') nimm(b.s); else if (b.k === 'aufgabe') { text(b.text); nimm(b.start); } else if (b.k === 'quiz') text(b.q); else text(b.s); }
  return [...N];
};
})(typeof window !== 'undefined' ? window : globalThis);
