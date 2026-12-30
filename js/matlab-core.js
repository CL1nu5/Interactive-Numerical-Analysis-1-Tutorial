/* Mini-MATLAB, Teil 1: Datentypen, Parser, Auswertung, Anzeige.
   Läuft im Browser und in Node (für den Abgleich mit echtem MATLAB). */
(function (root) {
'use strict';

/* ---------- Werte ----------
   number  = reeller double-Skalar, boolean = logischer Skalar,
   Mat     = alles andere Rechteckige (spaltenweise gespeichert wie in MATLAB) */
class Mat {
  constructor(r, c, re, cls = 'double', im = null) {
    this.r = r; this.c = c; this.re = re || new Array(r * c).fill(0); this.cls = cls; this.im = im; this.dq = false;
  }
  get n() { return this.r * this.c; }
}
class Struct { constructor(r, c, keys, els) { this.r = r; this.c = c; this.keys = keys; this.els = els; } get n() { return this.r * this.c; } get cls() { return 'struct'; } }
class Fn { constructor(o) { Object.assign(this, o); this.r = 1; this.c = 1; this.cls = 'function_handle'; } get n() { return 1; } }
class MErr extends Error { constructor(msg, id = '') { super(msg); this.id = id; } }
const err = (m, id) => { throw new MErr(m, id); };

const isNumCls = c => c !== 'cell' && c !== 'string' && c !== 'struct' && c !== 'function_handle';
const M = v => typeof v === 'number' ? new Mat(1, 1, [v]) : typeof v === 'boolean' ? new Mat(1, 1, [v ? 1 : 0], 'logical') : v;
const simp = m => {
  if (m instanceof Mat) {
    if (m.im) { let z = true; for (const x of m.im) if (x !== 0) { z = false; break; } if (z) m = new Mat(m.r, m.c, m.re, m.cls); }
    if (m.r === 1 && m.c === 1 && !m.im) { if (m.cls === 'double') return m.re[0]; if (m.cls === 'logical') return !!m.re[0]; }
  }
  return m;
};
const str = s => new Mat(s.length ? 1 : 0, s.length, Array.from(s, ch => ch.charCodeAt(0)), 'char');
const dstr = s => new Mat(1, 1, [s], 'string');
const row = a => new Mat(1, a.length, a), col = a => new Mat(a.length, 1, a);
const cell = (r, c, els) => new Mat(r, c, els, 'cell');
const cls = v => typeof v === 'number' ? 'double' : typeof v === 'boolean' ? 'logical' : v.cls;
const size = v => typeof v === 'number' || typeof v === 'boolean' ? [1, 1] : [v.r, v.c];
const isText = v => v instanceof Mat && (v.cls === 'char' || (v.cls === 'string' && v.n === 1));
const text = v => {
  if (v instanceof Mat) {
    if (v.cls === 'string') return String(v.re[0]);
    if (v.cls === 'char') { if (v.r <= 1) return String.fromCharCode(...v.re); let s = ''; for (let j = 0; j < v.c; j++) s += String.fromCharCode(v.re[j * v.r]); return s; }
  }
  err('Text (string oder char) erwartet.');
};
const num = v => { if (typeof v === 'number') return v; if (typeof v === 'boolean') return +v; if (v instanceof Mat && isNumCls(v.cls) && v.n >= 1) return v.re[0]; err('Invalid data type. Argument must be numeric.'); };
const arr = v => typeof v === 'number' ? [v] : typeof v === 'boolean' ? [+v] : v instanceof Mat && isNumCls(v.cls) ? v.re : err('Invalid data type. Argument must be numeric.');
const LIM = { int8: [-128, 127], uint8: [0, 255], int16: [-32768, 32767], uint16: [0, 65535], int32: [-2147483648, 2147483647], uint32: [0, 4294967295], int64: [-9223372036854775808, 9223372036854775807], uint64: [0, 18446744073709551615] };
const roundM = x => x < 0 ? -Math.round(-x) : Math.round(x);
const conv = (x, c) => { if (c === 'single') return Math.fround(x); if (LIM[c]) { if (x !== x) return 0; x = roundM(x); return x < LIM[c][0] ? LIM[c][0] : x > LIM[c][1] ? LIM[c][1] : x; } if (c === 'logical') return x ? 1 : 0; return x; };
const cast = (v, c) => { v = M(v); if (!(v instanceof Mat) || !isNumCls(v.cls)) err(`Conversion to ${c} from ${cls(v)} is not possible.`); return simp(new Mat(v.r, v.c, v.re.map(x => conv(x, c)), c, v.im && (c === 'double' || c === 'single') ? v.im.slice() : null)); };
const truthy = v => {
  if (typeof v === 'boolean') return v; if (typeof v === 'number') { if (v !== v) err('NaN values cannot be converted to logicals.'); return v !== 0; }
  if (!(v instanceof Mat) || !isNumCls(v.cls)) { if (v instanceof Mat && v.cls === 'string') err('Conversion to logical from string is not possible.'); err(`Conversion to logical from ${cls(v)} is not possible.`); }
  if (v.n === 0) return false; for (let i = 0; i < v.n; i++) if (!v.re[i] && !(v.im && v.im[i])) return false; return true;
};

/* ---------- Lexer ---------- */
const KW = new Set(['if', 'elseif', 'else', 'end', 'for', 'while', 'break', 'continue', 'return', 'switch', 'case', 'otherwise', 'try', 'catch', 'function', 'global', 'persistent']);
const CMDS = new Set(['format', 'hold', 'clear', 'close', 'clc', 'clf', 'figure', 'grid', 'axis', 'help', 'doc', 'who', 'whos', 'exist', 'colormap', 'shading', 'warning', 'load', 'save', 'addpath', 'type', 'which', 'edit', 'more', 'box', 'colorbar', 'clearvars', 'legend', 'syms', 'rng', 'lookfor']);
const OPS = ['...', '.^\'', '.*', './', '.\\', '.^', '.\'', '==', '~=', '<=', '>=', '&&', '||', '+', '-', '*', '/', '\\', '^', '<', '>', '&', '|', '~', '=', '(', ')', '[', ']', '{', '}', ',', ';', ':', '@', '.', '\'', '!'];
function lex(src) {
  const T = []; let i = 0, line = 1; const st = []; const n = src.length;
  const push = (t, v, sp, x) => T.push(Object.assign({ t, v, line, sp }, x));
  const valEnd = () => { const p = T[T.length - 1]; return p && (p.t === 'num' || p.t === 'str' || p.t === 'id' || (p.t === 'kw' && p.v === 'end') || (p.t === 'op' && !p.anon && [')', ']', '}', '\'', '.\''].includes(p.v))); };
  while (i < n) {
    let sp = false;
    while (i < n && (src[i] === ' ' || src[i] === '\t' || src[i] === '\r')) { i++; sp = true; }
    if (i >= n) break;
    const ch = src[i], top = st[st.length - 1], inBr = top === '[' || top === '{';
    if (ch === '%' || (ch === '#' && false)) {
      if (src[i + 1] === '{' && /^[ \t]*%\{[ \t]*$/.test(src.slice(src.lastIndexOf('\n', i) + 1, (src.indexOf('\n', i) + n + 1) % (n + 1) || n))) {
        let d = 0; while (i < n) { let e = src.indexOf('\n', i); if (e < 0) e = n; const l = src.slice(i, e).trim(); if (l === '%{') d++; if (l === '%}') d--; i = e + 1; line++; if (!d) break; } i--; line--; continue;
      }
      while (i < n && src[i] !== '\n') i++; continue;
    }
    if (src.startsWith('...', i)) { while (i < n && src[i] !== '\n') i++; i++; line++; if (inBr) { /* Leerraum trennt weiter */ let k = i; while (src[k] === ' ' || src[k] === '\t') k++; i = k; if (valEnd() && /[\w'"(\[{@]/.test(src[i] || '')) push('op', ',', false); } continue; }
    if (ch === '\n') { if (inBr) { const p = T[T.length - 1]; if (!(p.t === 'op' && (p.v === ';' || p.v === '[' || p.v === '{' ))) { if (p.v === ',') T.pop(); push('op', ';', sp); } } else if (top !== '(' && top !== '@(') push('nl', '\n', sp); i++; line++; continue; }
    // Leerzeichen als Trenner in [ ] und { }
    if (inBr && sp && valEnd()) {
      const nx = src[i + 1] || '';
      if (/[\w"'(\[{@]/.test(ch) || (ch === '.' && /\d/.test(nx)) || (ch === '~' && nx !== '=') || ((ch === '+' || ch === '-') && !/[\s=]/.test(nx))) push('op', ',', false);
    }
    let m;
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(src[i + 1] || ''))) {
      m = /^(0[xX][0-9a-fA-F]+|(\d+(\.(?![*\/\\^'])\d*)?|\.\d+)([eEdD][+-]?\d+)?)/.exec(src.slice(i, i + 60)); i += m[0].length; let im = false;
      if (/[ij]/.test(src[i] || '') && !/\w/.test(src[i + 1] || '')) { im = true; i++; }
      push('num', Number(m[0].replace(/[dD]/, m[0].startsWith('0x') ? 'd' : 'e')), sp, { im }); continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      m = /^\w+/.exec(src.slice(i, i + 80)); const w = m[0]; const p = T[T.length - 1]; const start = !p || p.t === 'nl' || (p.t === 'op' && (p.v === ';' || p.v === ',') && !st.length);
      if (start && CMDS.has(w) && !st.length) {
        const rest = /^\w+[ \t]+([^\n;%,]*)/.exec(src.slice(i, i + 300));
        if (rest && /^[A-Za-z\-]/.test(rest[1]) && !/^[A-Za-z]\w*\s*=[^=]/.test(rest[1]) && !/^-\s/.test(rest[1])) { push('cmd', w, sp, { args: rest[1].trim().split(/\s+/).map(s => s.replace(/^'(.*)'$/, '$1')) }); i += rest[0].length; continue; }
      }
      i += w.length;
      if (KW.has(w) && !(p && p.t === 'op' && p.v === '.') ) { if (w === 'end' && st.length) push('kw', 'end', sp, { idx: true }); else push('kw', w, sp); } else push('id', w, sp);
      continue;
    }
    if (ch === '"' || (ch === '\'' && !(valEnd() && (!sp || !inBr)))) {
      let j = i + 1, s = ''; for (;;) { if (j >= n || src[j] === '\n') throw Object.assign(new MErr(ch === '"' ? 'String is not terminated properly.' : 'Character vector is not terminated properly.'), { line }); if (src[j] === ch) { if (src[j + 1] === ch) { s += ch; j += 2; continue; } break; } s += src[j++]; }
      i = j + 1; push('str', s, sp, { dq: ch === '"' }); continue;
    }
    const op = OPS.find(o => src.startsWith(o, i)); if (!op) throw Object.assign(new MErr(`Invalid text character "${ch}". Check for unsupported symbol, invisible character, or pasting of non-ASCII characters.`), { line });
    i += op.length;
    let anonEnd = false; if (op === '(' || op === '[' || op === '{') { const p = T[T.length - 1]; st.push(op === '(' && p && p.t === 'op' && p.v === '@' ? '@(' : op); } else if (op === ')' || op === ']' || op === '}') { anonEnd = st.pop() === '@('; if (op !== ')') { const p = T[T.length - 1]; if (p && p.t === 'op' && (p.v === ',' || p.v === ';')) T.pop(); } }
    push('op', op, sp, anonEnd ? { anon: true } : undefined);
  }
  if (st.length) throw Object.assign(new MErr("Invalid expression. When calling a function or indexing a variable, use parentheses. Otherwise, check for mismatched delimiters."), { line });
  push('nl', '\n'); push('eof', '');
  return T;
}

/* ---------- Parser ---------- */
function parse(src) {
  const T = lex(src); let k = 0; const fns = {};
  const pk = () => T[k], nx = () => T[k++];
  const is = (t, v) => T[k].t === t && (v === undefined || T[k].v === v), op = v => is('op', v);
  const fail = m => { throw Object.assign(new MErr(m || 'Invalid expression. Check for missing multiplication operator, missing or unbalanced delimiters, or other syntax error.'), { line: T[k].line }); };
  const need = v => op(v) ? nx() : fail(v === ')' ? 'Invalid expression. When calling a function or indexing a variable, use parentheses. Otherwise, check for mismatched delimiters.' : undefined);
  const skipNl = () => { while (is('nl') || op(';') || op(',')) k++; };
  const endStmt = () => { let show = true; if (op(';')) { show = false; k++; while (is('nl') && T[k].line === T[k - 1].line) k++; } else if (op(',')) k++; else if (is('nl')) k++; else if (!is('eof') && !is('kw')) fail(); return show; };
  function block(ends) { const b = []; for (;;) { skipNl(); if (is('eof')) { if (ends.includes('eof')) return b; fail('At least one END is missing. The statement beginning here does not have a matching end.'); } if (is('kw') && ends.includes(pk().v)) return b; b.push(stmt()); } }
  function funcDef() {
    nx(); let outs = [], name;
    if (op('[')) { nx(); while (!op(']')) { if (op(',')) { nx(); continue; } outs.push(nx().v); } nx(); need('='); name = nx().v; }
    else { name = nx().v; if (op('=')) { nx(); outs = [name]; name = nx().v; } }
    const params = []; const defs = {};
    if (op('(')) { nx(); while (!op(')')) { if (op(',')) { nx(); continue; } if (op('~')) { nx(); params.push('~'); } else if (is('id')) params.push(nx().v); else fail(); } nx(); }
    const line = pk().line; const b = [];
    for (;;) { skipNl(); if (is('eof')) break; if (is('kw', 'function')) break; if (is('kw', 'end')) { nx(); break; } b.push(stmt()); }
    fns[name] = { name, params, outs, body: b, defs, line };
  }
  function stmt() {
    const line = pk().line, t = pk(); const S = o => Object.assign(o, { line });
    if (t.t === 'cmd') { nx(); const show = endStmt(); return S({ k: 'cmd', name: t.v, args: t.args, show }); }
    if (t.t === 'kw') switch (t.v) {
      case 'function': funcDef(); return S({ k: 'nop' });
      case 'if': { nx(); const cl = []; let els = null; let c = expr(); cl.push([c, block(['elseif', 'else', 'end'])]); while (is('kw', 'elseif')) { nx(); c = expr(); cl.push([c, block(['elseif', 'else', 'end'])]); } if (is('kw', 'else')) { nx(); els = block(['end']); } nx(); endOpt(); return S({ k: 'if', cl, els }); }
      case 'while': { nx(); const c = expr(); const b = block(['end']); nx(); endOpt(); return S({ k: 'while', c, b }); }
      case 'for': { nx(); const par = op('(') && forParen(); if (par) nx(); const v = nx(); if (v.t !== 'id') fail(); need('='); const e = expr(); if (par) need(')'); const b = block(['end']); nx(); endOpt(); return S({ k: 'for', v: v.v, e, b }); }
      case 'switch': { nx(); const e = expr(); skipNl(); const cs = []; let ot = null; while (is('kw', 'case')) { nx(); const c = expr(); cs.push([c, block(['case', 'otherwise', 'end'])]); } if (is('kw', 'otherwise')) { nx(); ot = block(['end']); } if (!is('kw', 'end')) fail(); nx(); endOpt(); return S({ k: 'switch', e, cs, ot }); }
      case 'try': { nx(); const b = block(['catch', 'end']); let v = null, h = []; if (is('kw', 'catch')) { const cl = nx().line; if (is('id') && pk().line === cl) v = nx().v; h = block(['end']); } nx(); endOpt(); return S({ k: 'try', b, v, h }); }
      case 'break': case 'continue': case 'return': nx(); endStmt(); return S({ k: t.v });
      case 'global': case 'persistent': { nx(); const names = []; while (is('id')) names.push(nx().v); endStmt(); return S({ k: t.v, names }); }
      default: fail(t.v === 'end' ? 'Illegal use of reserved keyword "end".' : `Illegal use of reserved keyword "${t.v}".`);
    }
    // Mehrfachzuweisung [a,b] = ...
    if (op('[')) { const save = k; let d = 0, j = k; for (; j < T.length; j++) { if (T[j].t === 'op') { if (T[j].v === '[') d++; if (T[j].v === ']' && --d === 0) break; } if (T[j].t === 'eof') break; }
      if (T[j + 1] && T[j + 1].t === 'op' && T[j + 1].v === '=') { nx(); const L = []; while (!op(']')) { if (op(',')) { nx(); continue; } if (op('~') || op('!')) { nx(); L.push(null); } else L.push(lval(postfix())); } nx(); nx(); const e = expr(); const show = endStmt(); return S({ k: 'multi', L, e, show }); } k = save; }
    const e = expr();
    if (op('=')) { nx(); const L = lval(e); let r; if (op('[') && T[k + 1].t === 'op' && T[k + 1].v === ']' && L.ac.length && L.ac[L.ac.length - 1].k === '(') { nx(); nx(); r = { k: 'del' }; } else r = expr(); const show = endStmt(); return S({ k: 'asg', L, e: r, show }); }
    const show = endStmt(); return S({ k: 'expr', e, show });
  }
  const forParen = () => { let d = 0; for (let j = k; j < T.length && T[j].t !== 'nl'; j++) { if (T[j].t === 'op') { if (T[j].v === '(') d++; if (T[j].v === ')' && --d === 0) return T[j + 1].t === 'nl' || T[j + 1].v === ',' || T[j + 1].v === ';'; } } return false; };
  const endOpt = () => { if (op(';') || op(',') || is('nl')) k++; };
  function lval(e) { const ac = []; while (e.k === 'idx' || e.k === 'cidx' || e.k === 'fld') { ac.unshift(e.k === 'idx' ? { k: '(', a: e.a } : e.k === 'cidx' ? { k: '{', a: e.a } : { k: '.', f: e.f, dyn: e.dyn }); e = e.o; } if (e.k !== 'id') fail("Incorrect use of '=' operator. Assign a value to a variable using '=' and compare values for equality using '=='."); return { name: e.v, ac }; }
  const bin = (sub, ops) => () => { let a = sub(); while (T[k].t === 'op' && ops.includes(T[k].v)) { const o = nx(); a = { k: 'bin', o: o.v, a, b: sub(), line: o.line }; } return a; };
  const mul = bin(() => unary(), ['*', '/', '\\', '.*', './', '.\\']);
  const add = bin(mul, ['+', '-']);
  function range() { let a = add(); if (op(':') && !rangeStop()) { nx(); const b = add(); if (op(':') && !rangeStop()) { nx(); return { k: 'rng', a, s: b, b: add() }; } return { k: 'rng', a, b }; } return a; }
  const rangeStop = () => { const t = T[k + 1]; return t.t === 'op' && (t.v === ')' || t.v === ','); };
  const cmp = bin(range, ['==', '~=', '<', '>', '<=', '>=']);
  const and1 = bin(cmp, ['&']), or1 = bin(and1, ['|']);
  const and2 = () => { let a = or1(); while (op('&&')) { nx(); a = { k: 'and', a, b: or1() }; } return a; };
  const expr = () => { let a = and2(); while (op('||')) { nx(); a = { k: 'or', a, b: and2() }; } return a; };
  function unary() { if (op('-') || op('+') || op('~') || op('!')) { const o = nx().v; return { k: 'un', o: o === '!' ? '~' : o, a: unary() }; } return power(); }
  function power() { let a = postfix(); while (op('^') || op('.^')) { const o = nx(); let b; if (op('-') || op('+') || op('~')) { const u = nx().v; let q = () => (op('-') || op('+')) ? { k: 'un', o: nx().v, a: q() } : postfix(); b = { k: 'un', o: u, a: q() }; } else b = postfix(); a = { k: 'bin', o: o.v, a, b, line: o.line }; while (op('\'') || op('.\'')) { a = { k: 'tr', a, o: nx().v }; } } return a; }
  function args(close) { const a = []; while (!op(close)) { if (op(',')) { nx(); continue; } if (op(':') && T[k + 1].t === 'op' && (T[k + 1].v === ',' || T[k + 1].v === close)) { nx(); a.push({ k: 'all' }); continue; } if (is('id') && T[k + 1].t === 'op' && T[k + 1].v === '=' && close === ')') { a.push({ k: 'str', v: nx().v, dq: true }); nx(); a.push(expr()); continue; } a.push(expr()); if (!op(',') && !op(close)) fail(); } nx(); return a; }
  function postfix() {
    let e = prim();
    for (;;) {
      const t = T[k];
      if (t.t !== 'op') return e;
      if (t.v === '(') { if (e.k === 'num') fail(); nx(); e = { k: 'idx', o: e, a: args(')'), line: t.line }; }
      else if (t.v === '{') { nx(); e = { k: 'cidx', o: e, a: args('}'), line: t.line }; }
      else if (t.v === '.' ) { nx(); if (op('(')) { nx(); const d = expr(); need(')'); e = { k: 'fld', o: e, dyn: d, line: t.line }; } else { const f = nx(); if (f.t !== 'id') fail(); e = { k: 'fld', o: e, f: f.v, line: t.line }; } }
      else if (t.v === '\'' || t.v === '.\'') { nx(); e = { k: 'tr', a: e, o: t.v }; }
      else return e;
    }
  }
  function prim() {
    const t = nx();
    if (t.t === 'num') return { k: 'num', v: t.v, im: t.im };
    if (t.t === 'str') return { k: 'str', v: t.v, dq: t.dq };
    if (t.t === 'id') return { k: 'id', v: t.v, line: t.line };
    if (t.t === 'cmd') { k--; fail(); }
    if (t.t === 'kw' && t.v === 'end' && t.idx) return { k: 'end' };
    if (t.t === 'op') {
      if (t.v === '(') { const e = expr(); need(')'); return { k: 'par', a: e }; }
      if (t.v === '[' || t.v === '{') { const close = t.v === '[' ? ']' : '}'; const rows = [[]]; while (!op(close)) { if (op(';')) { nx(); rows.push([]); continue; } if (op(',')) { nx(); continue; } if (is('eof')) fail(); rows[rows.length - 1].push(expr()); if (!op(',') && !op(';') && !op(close)) fail(); } nx(); return { k: t.v === '[' ? 'mat' : 'cell', rows: rows.filter(r => r.length) }; }
      if (t.v === '@') { if (op('(')) { nx(); const ps = []; while (!op(')')) { if (op(',')) { nx(); continue; } if (op('~')) { nx(); ps.push('~'); } else ps.push(nx().v); } nx(); return { k: 'anon', ps, b: expr() }; } const id = nx(); if (id.t !== 'id') fail(); return { k: 'fh', v: id.v }; }
    }
    k--; if (t.t === 'kw') fail(`Illegal use of reserved keyword "${t.v}".`); fail();
  }
  const body = block(['eof']);
  return { body, fns };
}

/* AST zurück in Text (für die Anzeige von Function Handles) */
const numTxt = v => Number.isFinite(v) ? (Number.isInteger(v) && Math.abs(v) < 1e15 ? String(v) : fmtG(v, 5)) : String(v);
function unparse(e) {
  const a = l => l.map(unparse).join(',');
  switch (e.k) {
    case 'num': return numLit(e.v) + (e.im ? 'i' : ''); case 'str': return e.dq ? `"${e.v}"` : `'${e.v.replace(/'/g, "''")}'`; case 'id': return e.v; case 'end': return 'end'; case 'all': return ':';
    case 'par': return `(${unparse(e.a)})`; case 'un': return e.o + unparse(e.a); case 'bin': return unparse(e.a) + e.o + unparse(e.b); case 'and': return unparse(e.a) + '&&' + unparse(e.b); case 'or': return unparse(e.a) + '||' + unparse(e.b);
    case 'tr': return unparse(e.a) + e.o; case 'rng': return unparse(e.a) + ':' + (e.s ? unparse(e.s) + ':' : '') + unparse(e.b); case 'idx': return unparse(e.o) + `(${a(e.a)})`; case 'cidx': return unparse(e.o) + `{${a(e.a)}}`; case 'fld': return unparse(e.o) + '.' + (e.f || `(${unparse(e.dyn)})`);
    case 'mat': return '[' + e.rows.map(a).join(';') + ']'; case 'cell': return '{' + e.rows.map(a).join(';') + '}'; case 'anon': return `@(${e.ps.join(',')})${unparse(e.b)}`; case 'fh': return '@' + e.v;
  } return '?';
}
const numLit = v => { let s = String(v); if (/e/.test(s)) s = s.replace(/e([+-])(\d)$/, 'e$10$2'); return s; };

/* ---------- Zahlen formatieren ---------- */
function expo(x, d) { let s = x.toExponential(d); return s.replace(/e([+-])(\d)$/, 'e$10$2'); }
function fmtG(x, p) { if (!Number.isFinite(x)) return x !== x ? 'NaN' : x > 0 ? 'Inf' : '-Inf'; if (x === 0) return '0'; if (p === 0) p = 1; const e = parseInt(x.toExponential(p - 1).split('e')[1]); if (e < -4 || e >= p) { let s = x.toExponential(p - 1); let [m, ex] = s.split('e'); if (m.includes('.')) m = m.replace(/\.?0+$/, ''); return m + 'e' + ex[0] + ex.slice(1).padStart(2, '0'); } let s = toFixed(x, Math.max(0, p - 1 - e)); if (s.includes('.')) s = s.replace(/\.?0+$/, ''); return s; }
/* exakt gerundetes toFixed auch jenseits von 1e21 */
function toFixed(x, d) { if (Math.abs(x) >= 1e21) { let s = BigInt(x).toString(); return d ? s + '.' + '0'.repeat(d) : s; } return x.toFixed(Math.min(d, 100)); }
const pad = (s, w) => s.length >= w ? s : ' '.repeat(w - s.length) + s;
const padR = (s, w) => s.length >= w ? s : s + ' '.repeat(w - s.length);
const special = x => x !== x ? 'NaN' : x > 0 ? 'Inf' : '-Inf';
const RW = 80;

function chunkCols(nc, w) { const per = Math.max(1, Math.floor((RW - 1) / w)); const out = []; for (let a = 0; a < nc; a += per) out.push([a, Math.min(nc, a + per)]); return out; }
function grid(m, w, f, head) {
  const ch = chunkCols(m.c, w), L = []; if (head) L.push(head);
  for (const [a, b] of ch) {
    if (ch.length > 1) L.push(b - a === 1 ? `  Column ${a + 1}` : b - a === 2 && false ? `  Columns ${a + 1} and ${b}` : `  Columns ${a + 1} through ${b}`);
    for (let i = 0; i < m.r; i++) { let s = ''; for (let j = a; j < b; j++) s += pad(f(i + j * m.r), w); L.push(s); }
  } return L;
}
function rat(x) { if (!Number.isFinite(x)) return x !== x ? 'NaN' : x > 0 ? '1/0' : '-1/0'; if (x === 0) return '0'; const tol = Math.abs(x) * 1e-10 || 1e-10; let a = Math.round(x), n0 = 1, d0 = 0, n1 = a, d1 = 1, f = x - a; const wid = () => (String(n1) + (d1 !== 1 ? '/' + Math.abs(d1) : '')).length; let good = [n1, d1]; while (Math.abs(x - n1 / d1) >= tol) { const g = 1 / f; a = Math.round(g); f = g - a; [n0, d0, n1, d1] = [n1, d1, n1 * a + n0, d1 * a + d0]; if (wid() > 12) break; good = [n1, d1]; } let [p, q] = good; if (q < 0) { p = -p; q = -q; } return q === 1 ? String(p) : p + '/' + q; }

function dispLines(v, F) {
  v = M(v);
  const lng = F === 'long';
  if (v instanceof Fn) return ['    ' + fnText(v)];
  if (v instanceof Struct) return structLines(v, F, 4);
  if (v.cls === 'char') { const L = []; for (let i = 0; i < v.r; i++) { let s = ''; for (let j = 0; j < v.c; j++) s += String.fromCharCode(v.re[i + j * v.r]); L.push(s); } return L; }
  if (v.cls === 'string') { if (v.n === 1) return [v.re[0]]; const w = Math.max(...v.re.map(s => s.length)) + 2; const L = []; for (let i = 0; i < v.r; i++) { let s = ''; for (let j = 0; j < v.c; j++) s += '    ' + padR('"' + v.re[i + j * v.r] + '"', w); L.push(s.trimEnd()); } return L; }
  if (v.cls === 'cell') return cellLines(v, F);
  if (!v.n) return [];
  if (v.cls === 'logical') return grid(v, 4, i => String(v.re[i]));
  if (LIM[v.cls]) { const w = Math.max(...v.re.map(x => String(x).length)) + 3; return grid(v, w, i => String(v.re[i])); }
  if (F === 'rat' && !v.im) { const s = v.re.map(rat); if (v.n === 1) return [pad(s[0], Math.max(8, s[0].length + 2)).replace(/^ {0,3}/, '    ').slice(0) + '']; const w = Math.max(14, Math.max(...s.map(x => x.length)) + 2); return grid(v, w, i => s[i]); }
  if (v.im) return cplxLines(v, F);
  const sgl = v.cls === 'single';
  const fin = v.re.filter(Number.isFinite), mx = fin.reduce((a, x) => Math.max(a, Math.abs(x)), 0), isInt = fin.every(Number.isInteger);
  if (F === 'shortE' || F === 'longE') { const d = lng || F === 'longE' ? (sgl ? 7 : 15) : 4; if (isInt && mx < 1e9) { } else return grid(v, d + 9, i => Number.isFinite(v.re[i]) ? (v.re[i] === 0 ? '0' : expo(v.re[i], d)) : special(v.re[i])); }
  if (F === 'shortG' || F === 'longG') { const d = F === 'longG' ? 15 : 5; return grid(v, F === 'longG' ? 26 : 13, i => fmtG(v.re[i], d)); }
  if (isInt && mx < 1e9) { const dg = Math.max(...fin.map(x => String(x).length), 1); const w = mx >= 1000 ? 12 : 6; return grid(v, Math.max(w, dg + 2), i => Number.isFinite(v.re[i]) ? String(v.re[i] === 0 ? 0 : v.re[i]) : special(v.re[i])); }
  const dec = lng ? (sgl ? 7 : 15) : 4;
  if (v.n === 1) {
    const x = v.re[0], a = Math.abs(x);
    if (!Number.isFinite(x)) return [pad(special(x), 6)];
    if (a >= 1000 || a < 0.001) return [(lng ? '     ' : '   ').slice(x < 0 ? 1 : 0) + expo(x, dec)];
    if (lng) { const d = Math.max(0, dec - Math.max(0, Math.floor(Math.log10(a)))); return ['   '.slice(x < 0 ? 1 : 0) + toFixed(x, d)]; }
    return [pad(toFixed(x, 4), 10)];
  }
  const w = dec + 6 - (lng ? 1 : 0), lim = lng ? 100 : 1000; let sc = 0;
  if (mx >= lim || (mx < 0.001 && mx > 0)) sc = mx >= lim ? Math.floor(Math.log10(mx) + 1e-14) : Math.floor(Math.log10(mx) + 1e-14) + 1;
  const f = Math.pow(10, sc);
  return grid(v, w, i => { const x = v.re[i]; return !Number.isFinite(x) ? special(x) : x === 0 ? '0' : toFixed(sc < 0 ? x * Math.pow(10, -sc) : x / f, dec); }, sc ? `   1.0e${sc < 0 ? '-' : '+'}${String(Math.abs(sc)).padStart(2, '0')} *` : null);
}
function cplxLines(v, F) {
  const lng = F === 'long', dec = lng ? 15 : 4; const all = v.re.concat(v.im).filter(Number.isFinite); const mx = Math.max(...all.map(Math.abs)); let sc = 0; const lim = v.n > 1 ? 100 : 1000;
  if (v.n === 1 ? false : mx >= lim || mx < 0.001) sc = mx >= lim ? Math.floor(Math.log10(mx)) : Math.floor(Math.log10(mx)) + 1;
  const f = Math.pow(10, sc); const one = x => !Number.isFinite(x) ? special(x) : v.n === 1 && (mx >= lim || mx < 0.001) ? expo(x, dec) : toFixed(x / f, dec);
  const s = v.re.map((x, i) => one(x) + (v.im[i] < 0 || Object.is(v.im[i], -0) ? ' - ' : ' + ') + one(Math.abs(v.im[i])) + 'i'); const w = Math.max(...s.map(x => x.replace(/^-/, '').length)) + 3;
  return grid(v, w, i => s[i], sc ? `   1.0e${sc < 0 ? '-' : '+'}${String(Math.abs(sc)).padStart(2, '0')} *` : null);
}
function fnText(f) { return f.name ? '@' + f.name : `@(${f.ps.join(',')})${unparse(f.b)}`; }
function brief(v, F) {
  v = M(v); if (v instanceof Fn) return fnText(v); if (v instanceof Struct) return `[${v.r}×${v.c} struct]`;
  if (v.cls === 'char') return v.r <= 1 ? `'${text(v)}'` : `[${v.r}×${v.c} char]`; if (v.cls === 'string' && v.n === 1) return `"${v.re[0]}"`;
  if (v.cls === 'cell') return `{${v.r}×${v.c} cell}`; if (!v.n) return v.r || v.c ? `[${v.r}×${v.c} ${v.cls}]` : '[]';
  if (v.n === 1) return dispLines(v, F)[0].trim(); if (v.r === 1 && v.c <= 10) { const L = dispLines(v, F); if (L.length === 1) return '[' + L[0].trim().replace(/\s+/g, ' ') + ']'; }
  return `[${v.r}×${v.c} ${v.cls}]`;
}
function cellLines(v, F) {
  const s = v.re.map(x => { const b = brief(x, F); const q = M(x); return /^['"\[{@]/.test(b) ? b : `[${b}]`; }); const L = []; const W = [];
  for (let j = 0; j < v.c; j++) { let w = 0; for (let i = 0; i < v.r; i++) w = Math.max(w, s[i + j * v.r].length); W.push(w); }
  for (let i = 0; i < v.r; i++) { let r = ''; for (let j = 0; j < v.c; j++) { let t = s[i + j * v.r]; const p = W[j] - t.length; if (p > 0) t = t[0] === '[' && !/×/.test(t) ? '[' + ' '.repeat(p) + t.slice(1) : t.slice(0, -1).length && /['"}]$/.test(t) ? t + ' '.repeat(p) : t + ' '.repeat(p); r += '    {' + t + '}'; } L.push(r); } return L;
}
function structLines(v, F, ind) { if (v.n !== 1) return [`  ${v.r}×${v.c} struct array with fields:`, ...v.keys.map(k => '    ' + k)]; const w = Math.max(0, ...v.keys.map(k => k.length)); return v.keys.map(k => ' '.repeat(ind) + pad(k, w) + ': ' + brief(v.els[0][k], F)); }
function display(name, v, F) {
  v = M(v); const h = `${name} =`;
  if (v instanceof Fn) return [h, '  function_handle with value:', '    ' + fnText(v)];
  if (v instanceof Struct) return v.n === 1 ? (v.keys.length ? [h, '  struct with fields:', ...structLines(v, F, 4)] : [h, '  struct with no fields.']) : [h, ...structLines(v, F, 4)];
  if (v.cls === 'char') return v.r === 1 || v.n === 0 ? [h, v.n ? `    '${text(v)}'` : v.r === 0 && v.c === 0 ? "    ''" : `  ${v.r}×${v.c} empty char array`] : [h, `  ${v.r}×${v.c} char array`, ...dispLines(v, F).map(s => `    '${s}'`)];
  if (v.cls === 'string') return v.n === 1 ? [h, `    "${v.re[0]}"`] : [h, `  ${v.r}×${v.c} string array`, ...dispLines(v, F)];
  if (v.cls === 'cell') return v.n ? [h, `  ${v.r}×${v.c} cell array`, ...cellLines(v, F)] : [h, `  ${v.r}×${v.c} empty cell array`];
  if (!v.n) return [h, v.r === 0 && v.c === 0 && v.cls === 'double' ? '     []' : `  ${v.r}×${v.c} empty ${v.cls === 'logical' ? 'logical array' : v.cls + ' ' + (v.r === 1 || v.c === 1 ? (v.r === 1 && v.c === 0 ? 'row vector' : v.c === 1 ? 'column vector' : 'matrix') : 'matrix')}`];
  const L = dispLines(v, F);
  if (v.cls === 'double') return [h, ...L];
  const kind = v.n === 1 ? v.cls : `${v.r}×${v.c} ${v.cls}${v.cls === 'logical' ? ' array' : v.r === 1 ? ' row vector' : v.c === 1 ? ' column vector' : ' matrix'}`;
  return [h, '  ' + kind, ...L];
}

/* ---------- printf ---------- */
function unesc(s) { return s.replace(/\\(n|t|\\|r|a|b|f|v|")|%%/g, (m, c) => m === '%%' ? '%%' : { n: '\n', t: '\t', '\\': '\\', r: '\r', '"': '"' }[c] || ''); }
function sprintf(fmt, args) {
  const flat = []; for (let a of args) { a = M(a); if (a instanceof Mat) { if (a.cls === 'char') flat.push({ s: a.r <= 1 ? text(a) : String.fromCharCode(...a.re) }); else if (a.cls === 'string') a.re.forEach(s => flat.push({ s })); else if (a.cls === 'cell') err('Function is not defined for \'cell\' inputs.'); else a.re.forEach(x => flat.push(x)); } else err(`Function is not defined for '${cls(a)}' inputs.`); }
  const parts = []; const re = /%([-+ 0#]*)(\*|\d+)?(?:\.(\*|\d+))?(l?[diuoxXfeEgGcs])|%%/g; let last = 0, m, nconv = 0;
  while ((m = re.exec(fmt))) { if (m.index > last) parts.push(fmt.slice(last, m.index)); if (m[0] === '%%') parts.push('%'); else { parts.push({ fl: m[1], w: m[2], p: m[3], c: m[4].replace('l', '') }); nconv++; } last = re.lastIndex; } if (last < fmt.length) parts.push(fmt.slice(last));
  let out = '', i = 0; const had = args.length > 0;
  for (;;) {
    for (const p of parts) {
      if (typeof p === 'string') { out += p; continue; }
      if (had && i >= flat.length) { if (i > 0 || flat.length === 0) { if (flat.length === 0 && i === 0) { continue; } return out; } }
      let w = p.w === '*' ? flat[i++] : p.w ? +p.w : 0, pr = p.p === '*' ? flat[i++] : p.p !== undefined ? +p.p : undefined, fl = p.fl; if (w < 0) { w = -w; fl += '-'; }
      if (!had) { continue; }
      let a = flat[i++], s, c = p.c;
      if (typeof a === 'object') { if (c === 's' || c === 'c') s = pr !== undefined ? a.s.slice(0, pr) : a.s; else { const cc = [...a.s].map(x => x.charCodeAt(0)); if (cc.length === 1) a = cc[0]; else s = a.s; } }
      if (s === undefined) {
        if (!Number.isFinite(a)) { s = special(a); fl = fl.replace('0', ''); }
        else if (c === 'c' && Number.isInteger(a) && a > 0) s = String.fromCharCode(a);
        else if (c === 's' || c === 'c') s = Number.isInteger(a) && c === 's' && false ? '' : (c === 's' ? sNum(a, pr) : expo(a, 6));
        else { if ('diuxXo'.includes(c) && !Number.isInteger(a)) { c = 'e'; }
          const ab = a;
          if ('diu'.includes(c)) s = Math.abs(ab) >= 1e21 ? BigInt(ab).toString() : String(ab === 0 ? 0 : ab); else if (c === 'x') s = ab.toString(16); else if (c === 'X') s = ab.toString(16).toUpperCase(); else if (c === 'o') s = ab.toString(8);
          else if (c === 'f') s = toFixed(ab, pr === undefined ? 6 : pr); else if (c === 'e' || c === 'E') { s = expo(ab, pr === undefined ? 6 : pr); if (c === 'E') s = s.toUpperCase(); } else { s = fmtG(ab, pr === undefined ? 6 : pr); if (c === 'G') s = s.toUpperCase(); }
          if (Object.is(a, -0) && 'feEgG'.includes(c) && s[0] !== '-') s = '-' + s;
          if (fl.includes('+') && s[0] !== '-') s = '+' + s; else if (fl.includes(' ') && s[0] !== '-') s = ' ' + s; }
      }
      if (s.length < w) { if (fl.includes('-')) s = padR(s, w); else if (fl.includes('0') && typeof a === 'number') { const sg = /^[+-]/.test(s) ? s[0] : ''; s = sg + '0'.repeat(w - s.length) + s.slice(sg.length); } else s = pad(s, w); }
      out += s;
    }
    if (!had || nconv === 0 || i >= flat.length) return out;
  }
}
function sNum(a, pr) { if (Number.isInteger(a) && a >= 32 && a < 0x110000) return String.fromCharCode(a); let s = pr !== undefined ? fmtG(a, pr) : fmtG(a, 5); if (pr === undefined && s.replace(/[-.]/g, '').length > 6 && /e/.test(s)) s = expo(a, 6).replace(/\.?0+e/, 'e'); return s; }

Object.assign(root, { MCore: { Mat, Struct, Fn, MErr, err, M, simp, str, dstr, row, col, cell, cls, size, isText, text, num, arr, LIM, conv, cast, truthy, roundM, isNumCls, lex, parse, unparse, fmtG, toFixed, expo, rat, dispLines, display, sprintf, unesc, fnText, pad, padR, numLit } });
if (typeof module !== 'undefined') module.exports = root.MCore;
})(typeof window !== 'undefined' ? window : globalThis);
