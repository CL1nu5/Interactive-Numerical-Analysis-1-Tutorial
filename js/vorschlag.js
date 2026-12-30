/* Tipphilfen für Codefelder und Befehlszeile: Autovervollständigung, Parameterhinweis, Klammerpaare */
(function (root) {
'use strict';
const KW = 'if elseif else end for while break continue function return switch case otherwise try catch global persistent'.split(' ');
/* Befehle mit Wort-Argument: „hold on“, „format long“ */
const ARG = { hold: 'on off', grid: 'on off minor', box: 'on off', axis: 'equal tight square on off', format: 'long short rat compact loose', close: 'all', warning: 'on off', shading: 'interp flat faceted' };
/* Ersetzt Strings und Kommentare durch Leerzeichen. offen: Text endet mitten in einem String (1) oder Kommentar (2). */
function maske(src) {
  let block = false, offen = 0;
  const code = src.split('\n').map(z => {
    offen = 0; if (/^\s*%\{\s*$/.test(z)) block = true; if (block) { offen = 2; if (/^\s*%\}\s*$/.test(z)) block = false; return ''; }
    let o = ''; for (let i = 0; i < z.length; i++) { const c = z[i];
      if (c === '%' || z.startsWith('...', i)) { offen = 2; break; }
      if (c === '"' || c === "'" && !(i && /[\w)\]}'.]/.test(z[i - 1]))) { let j = i + 1; while (j < z.length) { if (z[j] === c) { if (z[j + 1] !== c) break; j++; } j++; } if (j >= z.length) { offen = 1; break; } o += ' '.repeat(j - i + 1); i = j; continue; }
      o += c; }
    return o; }).join('\n');
  return { code, offen };
}
/* Namen aus dem Code: V (Variablen) und F (eigene Funktionen), jeweils Name → Parameterliste oder null */
function namen(src) {
  const c = maske(src).code, V = new Map(), F = new Map(), ids = s => (s || '').match(/[A-Za-z]\w*/g) || [], alle = (r, f) => { for (const m of c.matchAll(r)) f(m); }, v = x => V.has(x) || V.set(x, null);
  alle(/(?:^|[;,])[ \t]*([A-Za-z]\w*)[ \t]*(?:[({.][^=;\n]*[^=;\n~<>])?=(?!=)/gm, m => v(m[1]));
  alle(/\[([^\]=\n]*)\][ \t]*=(?!=)/g, m => ids(m[1]).forEach(v));
  alle(/\bfor[ \t]*\(?[ \t]*([A-Za-z]\w*)[ \t]*=/g, m => v(m[1]));
  alle(/@[ \t]*\(([^)\n]*)\)/g, m => ids(m[1]).forEach(v));
  alle(/([A-Za-z]\w*)[ \t]*=[ \t]*@[ \t]*\(([^)\n]*)\)/g, m => V.set(m[1], ids(m[2])));
  alle(/^[ \t]*(?:global|persistent)[ \t]+([^;\n]*)/gm, m => ids(m[1]).forEach(v));
  alle(/^[ \t]*function[ \t]+(?:(\[[^\]\n]*\]|[A-Za-z]\w*)[ \t]*=[ \t]*)?([A-Za-z]\w*)[ \t]*(?:\(([^)\n]*)\))?/gm, m => { ids(m[1]).concat(ids(m[3])).forEach(v); F.set(m[2], ids(m[3])); });
  KW.forEach(k => { V.delete(k); F.delete(k); }); return { V, F };
}
const mische = (src, extra) => { const n = namen(src), x = extra ? extra() : { V: [], F: [] }; return { V: new Map([...x.V, ...n.V]), F: new Map([...x.F, ...n.F]) }; };
let FN = null;
function funktionen() {
  if (FN) return FN; const M = new Map(); BEFEHLE.forEach(([, L]) => L.forEach(b => M.set(b[0], b[2])));
  const alle = Object.keys(new MRun.Interp({ out() { } }).B).filter(n => /^[A-Za-z]\w*$/.test(n)).sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1), g = n => M.has(n) ? 0 : SIGNATUREN[n] ? 1 : 2;
  return FN = [0, 1, 2].flatMap(k => alle.filter(n => g(n) === k)).map(n => { const s = SIGNATUREN[n]; return { n, p: s ? s.p : null, t: s && s.t || M.get(n) || 'Funktion' }; });
}
/* Werden meist ohne Klammern benutzt */
const NACKT = new Set('eps inf Inf nan NaN true false pause figure'.split(' '));
/* Liefert {wort, L: [{n: Name, p: Parameter, t: Erklärung}], kl: Klammern ergänzen?} für die Stelle pos im Text */
function finde(src, pos, extra, alles) {
  const leer = { wort: '', L: [] }, vor = src.slice(0, pos); if (/\w/.test(src[pos] || '') || maske(vor).offen) return leer;
  const zeile = vor.slice(vor.lastIndexOf('\n') + 1), m = /(^|[^\w.])([A-Za-z]\w*)?$/.exec(zeile); if (!m) return leer; const wort = m[2] || '';
  if (!wort && !alles) return leer;
  const N = mische(src, extra), V = [...N.V].map(([n, p]) => ({ n, p, t: p ? 'Function Handle' : 'Variable' })), F = [...N.F].map(([n, p]) => ({ n, p, t: 'eigene Funktion' }));
  const k = (/(?:^|[;,])\s*([a-z]+)\s+\w*$/.exec(zeile) || [])[1]; let L;
  if (ARG.hasOwnProperty(k)) L = ARG[k].split(' ').map(a => ({ n: a, t: k + ' ' + a })); else if (/^(clear|clearvars)$/.test(k)) L = V;
  else L = [...V, ...F, ...(wort.length > 1 ? [...KW.map(n => ({ n, t: 'Schlüsselwort' })), ...funktionen()] : [])];
  const da = new Set(), w = wort.toLowerCase(); L = L.filter(({ n }) => n.toLowerCase().startsWith(w) && !da.has(n) && da.add(n));
  L.sort((a, b) => (b.n === wort) - (a.n === wort)); if (L.length === 1 && L[0].n === wort) return leer;
  return { wort, L: L.slice(0, 40), kl: m[1] !== '@' && src[pos] !== '(' && !/^(help|doc|clear|clearvars|function)$/.test(k) && !/^\s*function\b/.test(zeile) };
}
/* In welchem Aufruf steht pos? → {name, p, t, i: Nummer des Parameters, ab: Textstelle des Namens} oder null */
function aufruf(src, pos, extra) {
  const vor = src.slice(0, pos), M = maske(vor); if (M.offen === 2) return null;
  const z = M.code.slice(M.code.lastIndexOf('\n') + 1), z0 = vor.lastIndexOf('\n') + 1, St = []; if (/^\s*function\b/.test(z)) return null;
  for (let i = 0; i < z.length; i++) { const c = z[i]; if ('([{'.includes(c)) St.push({ c, i, k: 0 }); else if (')]}'.includes(c)) St.pop(); else if (c === ',' && St.length) St[St.length - 1].k++; }
  let N = null; while (St.length) { const s = St.pop(), m = s.c === '(' && /(^|[^\w.@])([A-Za-z]\w*)[ \t]*$/.exec(z.slice(0, s.i)); if (!m) continue;
    N = N || mische(src, extra); const n = m[2], b = SIGNATUREN[n], e = N.V.has(n) ? { p: N.V.get(n), t: '' } : N.F.has(n) ? { p: N.F.get(n), t: '' } : b && { p: b.p, t: b.t || (funktionen().find(f => f.n === n) || {}).t || '' };
    if (e && e.p && e.p.length) return { name: n, p: e.p, t: e.t, i: e.p[e.p.length - 1] === '…' ? Math.min(s.k, e.p.length - 1) : s.k, ab: z0 + m.index + m[1].length }; }
  return null;
}
/* Ersetzt a bis b durch t, Rückgängig bleibt möglich. intern: das ausgelöste input-Ereignis ist keine Eingabe des Nutzers */
let intern = false;
function setze(el, t, a, b) {
  intern = true; try { el.setSelectionRange(a, b); let ok = false; try { ok = document.activeElement === el && document.execCommand(t ? 'insertText' : 'delete', false, t); } catch (e) { } if (!ok) { el.setRangeText(t, a, b, 'end'); el.dispatchEvent(new Event('input')); } } finally { intern = false; }
}
/* Eine Liste und ein Hinweis für alle Felder */
let box = null, akt = null, tip = null, ruf = null;
function zu() { if (!akt) return; akt.el.removeAttribute('aria-activedescendant'); akt = null; box.hidden = true; }
function weg() { if (ruf) { ruf = null; tip.hidden = true; } }
function alleszu() { zu(); weg(); }
function waehle(i) { akt.i = i; [...box.children].forEach((c, j) => { c.setAttribute('aria-selected', j === i); if (j === i) { c.scrollIntoView({ block: 'nearest' }); akt.el.setAttribute('aria-activedescendant', c.id); } }); }
function nimm(i) {
  const { el, o, wort, L, kl } = akt, p = el.selectionStart, { n, p: ps } = L[i], k = kl && ps && ps.length && !NACKT.has(n); zu();
  setze(el, n + (k ? '()' : ''), p - wort.length, p); if (k) el.setSelectionRange(el.selectionStart - 1, el.selectionStart - 1); hinweis(el, o);
}
const klemme = (b, x) => Math.max(8, Math.min(x, document.documentElement.clientWidth - b.width - 8)) + 'px';
function lege() {
  const H = window.visualViewport ? visualViewport.height + visualViewport.offsetTop : innerHeight; let oben = false;
  if (akt) { const r = akt.o.ort(akt.el.selectionStart - akt.wort.length); if (!r) zu(); else { const b = box.getBoundingClientRect(); oben = r.bottom + 4 + b.height > H && r.top - 4 - b.height > 0; box.style.left = klemme(b, r.left - 10); box.style.top = (oben ? r.top - 4 - b.height : r.bottom + 4) + 'px'; } }
  if (ruf) { const r = ruf.o.ort(ruf.ab); if (!r) { weg(); return; } const b = tip.getBoundingClientRect(), hoch = r.top - 4 - b.height > 0 && !oben; tip.style.left = klemme(b, r.left - 10); tip.style.top = (hoch ? r.top - 4 - b.height : r.bottom + 4) + 'px'; tip.hidden = !hoch && !!akt && !oben; }
}
const param = p => H_('i', p.endsWith('?') ? { class: 'opt' } : {}, p);
const liste = (P, j) => P.flatMap((p, i) => { const e = param(p); if (i === j) e.className += ' jetzt'; return i ? [', ', e] : [e]; });
function hinweis(el, o) {
  const a = el.selectionStart === el.selectionEnd ? aufruf(el.value, el.selectionStart, o.extra) : null; if (!a) { weg(); return; }
  if (!tip) { tip = H_('div', { class: 'vor parhin', role: 'status' }); document.body.append(tip); }
  const s = a.name + a.i + a.p; if (tip.dataset.s !== s) { tip.dataset.s = s; tip.textContent = ''; tip.append(H_('code', {}, a.name + '(', ...liste(a.p, a.i), ')')); if (a.t) tip.append(H_('span', {}, a.t)); }
  ruf = { el, o, ab: a.ab }; tip.hidden = false; lege();
}
function zeige(el, o, alles) {
  const { wort, L, kl } = el.selectionStart === el.selectionEnd ? finde(el.value, el.selectionStart, o.extra, alles) : { L: [] }; if (!L.length) { zu(); return; }
  if (!box) { box = H_('div', { class: 'vor', id: 'vorschlaege', role: 'listbox', 'aria-label': 'Vorschläge' }); box.onmousedown = e => e.preventDefault(); box.onclick = e => { const c = e.target.closest('[role=option]'); if (c && akt) nimm([...box.children].indexOf(c)); }; document.body.append(box); }
  akt = { el, o, wort, L, kl, i: 0, pfeil: false }; box.textContent = ''; box.append(...L.map(({ n, p, t }, i) => H_('div', { role: 'option', id: 'vor-' + i }, H_('code', {}, H_('b', {}, n), ...(p && p.length ? ['(', ...liste(p), ')'] : [])), H_('span', {}, t)))); box.hidden = false; box.scrollTop = 0; waehle(0); lege();
}
addEventListener('scroll', e => { if ((akt || ruf) && e.target !== box) lege(); }, true); addEventListener('resize', () => (akt || ruf) && lege()); addEventListener('hashchange', alleszu);
const PAAR = { '(': ')', '[': ']', '{': '}' };
/* Klammern: Paar erzeugen, Auswahl einklammern, vorhandene schließende überspringen, leeres Paar löschen. true = erledigt */
function klammer(el, typ, d) {
  const a = el.selectionStart, b = el.selectionEnd, v = el.value, nach = v[b] || ''; if (maske(v.slice(0, a)).offen) return false;
  if (typ === 'deleteContentBackward') { if (a !== b || !a || !nach || PAAR[v[a - 1]] !== nach) return false; setze(el, '', a - 1, a + 1); return true; }
  if (typ !== 'insertText' || !d) return false;
  if (PAAR[d]) { if (a === b && nach && !/[\s)\]},;]/.test(nach)) return false; const t = v.slice(a, b); setze(el, d + t + PAAR[d], a, b); el.setSelectionRange(a + 1, a + 1 + t.length); return true; }
  const auf = Object.keys(PAAR).find(k => PAAR[k] === d); if (!auf || a !== b || nach !== d) return false;
  /* Fehlt in der Zeile noch eine schließende Klammer, wird sie eingefügt statt übersprungen */
  const e = v.indexOf('\n', a), z = maske(v.slice(v.lastIndexOf('\n', a - 1) + 1, e < 0 ? v.length : e)).code; if (z.split(auf).length > z.split(d).length) return false;
  el.setSelectionRange(a + 1, a + 1); return true;
}
/* verbinde(feld, {ort(pos) → Rechteck der Textstelle, extra() → {V, F} mit Namen aus dem Workspace}) */
root.VORSCHLAG = { finde, aufruf, setze, verbinde(el, o) {
  el.setAttribute('aria-autocomplete', 'list'); el.setAttribute('aria-controls', 'vorschlaege');
  el.addEventListener('beforeinput', e => { if (!intern && !e.isComposing && klammer(el, e.inputType, e.data)) { e.preventDefault(); zu(); hinweis(el, o); } });
  el.addEventListener('input', e => { if (intern || !e.isTrusted || /^(delete|history)/.test(e.inputType || '') && !akt) zu(); else zeige(el, o); hinweis(el, o); });
  el.addEventListener('blur', alleszu); el.addEventListener('pointerdown', zu); el.addEventListener('click', () => hinweis(el, o));
  el.addEventListener('keyup', e => { if (/^(Arrow|Home|End|Page)/.test(e.key) && !akt) hinweis(el, o); });
  el.addEventListener('keydown', e => {
    if (e.isComposing) return; const halt = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.key === ' ' && e.ctrlKey) { halt(); zeige(el, o, true); hinweis(el, o); return; }
    if (!akt || akt.el !== el) { if (e.key === 'Escape' || e.key === 'Enter') weg(); return; } const n = akt.L.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { halt(); akt.pfeil = true; waehle((akt.i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n); }
    else if (e.key === 'Escape') { halt(); zu(); }
    else if (e.key === 'Tab' && !e.shiftKey || e.key === 'Enter' && akt.pfeil && !e.ctrlKey && !e.metaKey && !e.shiftKey) { halt(); nimm(akt.i); }
    else if (/^(Enter|Tab|ArrowLeft|ArrowRight|Home|End|PageUp|PageDown)$/.test(e.key)) { zu(); if (e.key === 'Enter') weg(); }
  }, true);
} };
})(window);
