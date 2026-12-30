/* Codefeld mit MATLAB-Farben: durchsichtige <textarea> über eingefärbtem Text */
(function () {
'use strict';
const esc = MPlot.esc, KW = new Set('if elseif else end for while break continue function return switch case otherwise try catch global persistent'.split(' '));
const CMD = /^(\s*)(hold|format|clear|clc|close|axis|grid|clearvars|help|doc|warning|colormap|shading|box|figure|syms|who|whos|legend|exist)(\s+)([A-Za-z][^=(;,%]*)(?=$|[;,%])/;
function farbe(src) {
  let block = 0; return src.split('\n').map(z => {
    if (/^\s*%\{\s*$/.test(z)) block++; if (block) { if (/^\s*%\}\s*$/.test(z)) block--; return `<i class="k">${esc(z)}</i>`; }
    let o = '', i = 0;
    while (i < z.length) { const c = z[i], p = z[i - 1];
      if (/(^|[;,])\s*$/.test(z.slice(0, i))) { const m = CMD.exec(z.slice(i)); if (m) { o += esc(m[1] + m[2] + m[3]) + `<i class="s">${esc(m[4])}</i>`; i += m[0].length; continue; } }
      if (c === '%') { o += `<i class="k">${esc(z.slice(i))}</i>`; break; } if (z.startsWith('...', i)) { o += `<i class="k">${esc(z.slice(i))}</i>`; break; }
      if (c === "'" && !(p && /[\w)\]}'.]/.test(p)) || c === '"') { let j = i + 1; while (j < z.length) { if (z[j] === c) { if (z[j + 1] === c) { j += 2; continue; } break; } j++; } o += `<i class="s">${esc(z.slice(i, j + 1))}</i>`; i = j + 1; continue; }
      const w = /^[A-Za-z_]\w*/.exec(z.slice(i)); if (w) { const d = o && /[({][^(){}]*$/.test(z.slice(0, i)); o += KW.has(w[0]) && p !== '.' && !(w[0] === 'end' && d) ? `<i class="w">${w[0]}</i>` : w[0]; i += w[0].length; continue; }
      const n = /^\d[\w.]*?(?=[^\w.]|\.[*/^\\']|$)/.exec(z.slice(i)); if (n) { o += esc(n[0]); i += n[0].length; continue; } o += esc(c); i++; }
    return o; }).join('\n');
}
/* editor(code, {label, run, change, extra}) → {el, get, set, fehler(zeile)} */
function editor(code, o = {}) {
  const h = H_, nr = h('div', { class: 'ednr', 'aria-hidden': 'true' }), pre = h('pre', { 'aria-hidden': 'true' }), ta = h('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': (o.label || 'MATLAB-Code') + '. Strg+Enter führt aus. Bei Vorschlägen: Pfeiltasten wählen, Tab übernimmt. Escape und dann Tab verlässt das Feld.' });
  const el = h('div', { class: 'ed' }, nr, h('div', { class: 'edin' }, pre, ta)); let bad = 0, frei = false;
  const mal = () => { pre.innerHTML = farbe(ta.value) + (ta.value.endsWith('\n') || !ta.value ? ' ' : ''); const n = ta.value.split('\n').length; nr.innerHTML = Array.from({ length: n }, (_, i) => i + 1 === bad ? `<b>${i + 1}</b>` : `<span>${i + 1}</span>`).join(''); };
  const ein = (t, a, b) => VORSCHLAG.setze(ta, t, a, b);
  ta.value = code; ta.oninput = () => { bad = 0; mal(); o.change && o.change(ta.value); };
  ta.onkeydown = e => { const s = ta.selectionStart, t = ta.selectionEnd, v = ta.value;
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); o.run && o.run(); return; }
    if (e.key === 'Escape') { frei = true; return; }
    if (e.key === 'Tab' && !frei) { e.preventDefault(); const a = v.lastIndexOf('\n', s - 1) + 1; if (s !== t || e.shiftKey) { const alt = v.slice(a, t), neu = alt.split('\n').map(z => e.shiftKey ? z.replace(/^ {1,4}/, '') : '    ' + z).join('\n'); ta.setRangeText(neu, a, t, 'end'); if (s !== t) ta.setSelectionRange(a, a + neu.length); ta.dispatchEvent(new Event('input')); } else ein('    ', s, t); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const z = v.slice(v.lastIndexOf('\n', s - 1) + 1, s); let ind = /^\s*/.exec(z)[0]; const auf = /^\s*(if|for|while|function|switch|else|elseif|case|otherwise|try|catch)\b/;
      if (/^\s+(end|else|elseif|case|otherwise|catch)\b/.test(z)) { const a = v.lastIndexOf('\n', s - 1) + 1, vor = v.slice(0, a).split('\n').filter(q => q.trim()).pop() || ''; const soll = /^\s*/.exec(vor)[0].length + (auf.test(vor) && !/\bend\s*;?\s*(%.*)?$/.test(vor) ? 4 : 0); if (ind.length >= 4 && ind.length === soll) { ein(z.slice(4), a, s); ind = ind.slice(4); return e.shiftKey || ein('\n' + ind + (auf.test(z) ? '    ' : ''), ta.selectionStart, ta.selectionStart); } }
      if (/^\s*(if|for|while|function|switch|else|elseif|case|otherwise|try)\b/.test(z) && !/\bend\s*;?\s*(%.*)?$/.test(z)) ind += '    '; ein('\n' + ind, s, t); }
    if (e.key !== 'Shift') frei = false; };
  /* Rechteck der Textstelle p, gemessen am eingefärbten Text; null, wenn sie aus dem Feld gescrollt ist */
  const ort = p => { const w = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT); let k, n; while ((n = w.nextNode())) { k = n; if (p < n.length) break; p -= n.length; } if (!k) return null; const r = document.createRange(); r.setStart(k, n ? p : k.length - 1); r.setEnd(k, n ? p + 1 : k.length); const q = r.getBoundingClientRect(), b = { left: n ? q.left : q.right, top: q.top, bottom: q.bottom }, e = el.getBoundingClientRect(); return b.bottom < e.top || b.top > e.bottom ? null : b; };
  VORSCHLAG.verbinde(ta, { ort, extra: o.extra });
  mal(); return { el, ta, get: () => ta.value, set: v => { ta.value = v; bad = 0; mal(); o.change && o.change(v); }, fehler: z => { bad = z; mal(); } };
}
window.EDITOR = editor; window.FARBE = farbe;
})();
