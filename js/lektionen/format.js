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
})(typeof window !== 'undefined' ? window : globalThis);
