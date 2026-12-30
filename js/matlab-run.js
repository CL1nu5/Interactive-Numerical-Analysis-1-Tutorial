/* Mini-MATLAB, Teil 3: Interpreter */
(function (root) {
'use strict';
const C = root.MCore || require('./matlab-core.js'), N = root.MNum || require('./matlab-num.js');
const { Mat, Struct, Fn, MErr, err, M, simp, str, dstr, row, cell, cls, size, isText, text, num, conv, truthy, LIM } = C;

/* ---------- Elementweise Verknüpfung mit impliziter Expansion ---------- */
const resCls = (a, b, op) => {
  if (LIM[a] || LIM[b]) { if (LIM[a] && LIM[b] && a !== b) err('Integers can only be combined with integers of the same class, or scalar doubles.'); return LIM[a] ? a : b; }
  return a === 'single' || b === 'single' ? 'single' : 'double';
};
const OPN = { '+': 'plus', '-': 'minus', '*': 'mtimes', '/': 'mrdivide', '\\': 'mldivide', '.*': 'times', './': 'rdivide', '.^': 'power', '^': 'mpower', '==': 'eq', '~=': 'ne', '<': 'lt', '>': 'gt', '<=': 'le', '>=': 'ge', '&': 'and', '|': 'or' };
function broad(a, b, f, c, op) {
  const ar = a.r, ac = a.c, br = b.r, bc = b.c;
  if ((ar !== br && ar !== 1 && br !== 1) || (ac !== bc && ac !== 1 && bc !== 1)) err('Arrays have incompatible sizes for this operation.', 'MATLAB:sizeDimensionsMustMatch');
  const r = ar === 1 ? br : ar, cc = ac === 1 ? bc : ac, out = new Array(r * cc);
  if (ar === br && ac === bc) for (let i = 0; i < out.length; i++) out[i] = f(i, i); else for (let j = 0, k = 0; j < cc; j++) for (let i = 0; i < r; i++, k++) out[k] = f((ar === 1 ? 0 : i) + (ac === 1 ? 0 : j) * ar, (br === 1 ? 0 : i) + (bc === 1 ? 0 : j) * br);
  return [r, cc, out];
}
const RF = { '+': (x, y) => x + y, '-': (x, y) => x - y, '.*': (x, y) => x * y, './': (x, y) => x / y, '.\\': (x, y) => y / x, '.^': pw, '==': (x, y) => x === y, '~=': (x, y) => x !== y, '<': (x, y) => x < y, '>': (x, y) => x > y, '<=': (x, y) => x <= y, '>=': (x, y) => x >= y, '&': (x, y) => !!(x && y), '|': (x, y) => !!(x || y) };
const LOGI = new Set(['==', '~=', '<', '>', '<=', '>=', '&', '|']);
function pw(x, y) { if (y === 2) return x * x; if (y === 0.5) return Math.sqrt(x); if (x === 1) return 1; if (Number.isInteger(y) && Math.abs(y) < 64 && y >= 0) { return Math.pow(x, y); } return Math.pow(x, y); }
const cpow = (a, b) => { if (a[0] === 0 && a[1] === 0) return b[0] === 0 ? [1, 0] : [0, 0]; if (b[1] === 0 && Number.isInteger(b[0]) && Math.abs(b[0]) < 1024) { let n = Math.abs(b[0]), r = [1, 0], q = a; while (n) { if (n & 1) r = N.cm(r, q); q = N.cm(q, q); n >>= 1; } return b[0] < 0 ? N.cd([1, 0], r) : r; } const l = Math.log(Math.hypot(a[0], a[1])), t = Math.atan2(a[1], a[0]), m = Math.exp(b[0] * l - b[1] * t), p = b[1] * l + b[0] * t; return [m * Math.cos(p), m * Math.sin(p)]; };
const CF = { '+': (a, b) => [a[0] + b[0], a[1] + b[1]], '-': (a, b) => [a[0] - b[0], a[1] - b[1]], '.*': N.cm, './': (a, b) => b[1] === 0 ? [a[0] / b[0], a[1] / b[0]] : N.cd(a, b), '.\\': (a, b) => N.cd(b, a), '.^': cpow };
function elem(op, a, b) {
  const ta = typeof a, tb = typeof b;
  if (ta === 'number' && tb === 'number' && !(op === '.^' && a < 0 && !Number.isInteger(b))) return RF[op](a, b);
  a = M(a); b = M(b);
  if (!(a instanceof Mat) || !(b instanceof Mat) || a.cls === 'cell' || b.cls === 'cell') err(`Operator '${op}' is not supported for operands of type '${cls(a)}'${cls(a) === cls(b) ? '' : ` and '${cls(b)}'`}.`, 'MATLAB:UndefinedFunction');
  if (a.cls === 'string' || b.cls === 'string') {
    const S = m => m.cls === 'string' ? m : m.cls === 'char' ? dstr(text(m)) : new Mat(m.r, m.c, m.re.map(x => C.fmtG(x, 5)), 'string'); const A = S(a), B = S(b);
    if (op === '+') { const [r, c, o] = broad(A, B, (i, j) => A.re[i] + B.re[j]); return new Mat(r, c, o, 'string'); }
    if (op === '==' || op === '~=') { const [r, c, o] = broad(A, B, (i, j) => +((A.re[i] === B.re[j]) === (op === '=='))); return simp(new Mat(r, c, o, 'logical')); }
    err(`Operator '${op}' is not supported for operands of type 'string'.`);
  }
  const lg = LOGI.has(op), k = lg ? 'logical' : resCls(a.cls, b.cls, op);
  let cx = a.im || b.im; if (!cx && op === '.^' && k !== 'logical') { cx = a.re.some(x => x < 0) && b.re.some(y => !Number.isInteger(y) && Number.isFinite(y)); }
  if (cx) {
    const g = (m, i) => [m.re[i], m.im ? m.im[i] : 0];
    if (lg) { const f = { '==': (x, y) => x[0] === y[0] && x[1] === y[1], '~=': (x, y) => x[0] !== y[0] || x[1] !== y[1] }[op] || ((x, y) => RF[op](x[0], y[0])); const [r, c, o] = broad(a, b, (i, j) => +f(g(a, i), g(b, j))); return simp(new Mat(r, c, o, 'logical')); }
    const [r, c, o] = broad(a, b, (i, j) => CF[op](g(a, i), g(b, j))); return simp(new Mat(r, c, o.map(z => z[0]), k, o.map(z => z[1])));
  }
  const f = RF[op], x = a.re, y = b.re;
  const [r, c, o] = broad(a, b, lg ? (i, j) => +f(x[i], y[j]) : k === 'double' ? (i, j) => f(x[i], y[j]) : (i, j) => conv(f(x[i], y[j]), k));
  return simp(new Mat(r, c, o, k));
}
const DIMERR = 'Incorrect dimensions for matrix multiplication. Check that the number of columns in the first matrix matches the number of rows in the second matrix. To operate on each element of the matrix individually, use TIMES (.*) for elementwise multiplication.';
function mtimes(a, b) {
  const x = M(a), y = M(b); if (x.n === 1 || y.n === 1) return elem('.*', a, b);
  if (!(x instanceof Mat) || !(y instanceof Mat) || !C.isNumCls(x.cls) || !C.isNumCls(y.cls)) return elem('.*', a, b);
  if (x.c !== y.r) err(DIMERR, 'MATLAB:innerdim');
  const r = x.r, c = y.c, K = x.c, o = new Array(r * c).fill(0), A = x.re, B = y.re;
  const add = (A, B, s) => { for (let j = 0; j < c; j++) for (let k = 0; k < K; k++) { const t = s * B[k + j * K]; if (t !== 0) for (let i = 0; i < r; i++) o[i + j * r] += A[i + k * r] * t; else for (let i = 0; i < r; i++) if (!Number.isFinite(A[i + k * r])) o[i + j * r] = NaN; } };
  if (x.im || y.im) { const Z = new Array(x.n).fill(0), Y = new Array(y.n).fill(0), xi = x.im || Z, yi = y.im || Y; add(A, B, 1); add(xi, yi, -1); const re = o.slice(); o.fill(0); add(A, yi, 1); add(xi, B, 1); return simp(new Mat(r, c, re, 'double', o.slice())); }
  add(A, B, 1); const k = resCls(x.cls, y.cls); return simp(new Mat(r, c, k === 'double' ? o : o.map(v => conv(v, k)), k));
}
const realR = m => { m = M(m); if (!(m instanceof Mat) || !C.isNumCls(m.cls)) err('Argument must be a numeric matrix.'); if (m.im) err('Komplexe Matrizen unterstützt dieser Browser-Interpreter hier nicht. Bitte in MATLAB rechnen.'); return N.toR(m); };
function mldivide(a, b, I) { const A = M(a), B = M(b); if (A.n === 1) return elem('.\\', a, b); if (A.r !== B.r) err('Matrix dimensions must agree.', 'MATLAB:dimagree'); if (!A.n) return new Mat(A.c, B.c); return simp(N.fromR(N.solve(realR(A), realR(B), m => I.warn(m)), A.c, B.c)); }
function transp(v, conj) { if (typeof v === 'number' || typeof v === 'boolean') return v; if (v instanceof Fn) err("Operator ''' is not supported for operands of type 'function_handle'."); if (v instanceof Struct) return new Struct(v.c, v.r, v.keys, v.els); const o = new Array(v.n), im = v.im && new Array(v.n); for (let i = 0; i < v.r; i++) for (let j = 0; j < v.c; j++) { o[j + i * v.c] = v.re[i + j * v.r]; if (im) im[j + i * v.c] = conj ? -v.im[i + j * v.r] : v.im[i + j * v.r]; } return new Mat(v.c, v.r, o, v.cls, im || null); }
function mpower(a, b, I) { const A = M(a), B = M(b); if (A.n === 1 && B.n === 1) return elem('.^', a, b); if (A.r !== A.c || B.n !== 1) err('Incorrect dimensions for raising a matrix to a power. Check that the matrix is square and the power is a scalar. To operate on each element of the matrix individually, use POWER (.^) for elementwise power.'); let p = num(b); if (!Number.isInteger(p)) err('Nicht-ganzzahlige Matrixpotenzen gibt es hier nicht. Bitte in MATLAB rechnen.'); let q = p < 0 ? simp(N.fromR(N.inv(realR(A)))) : a, r = simp(N.fromR(N.eye(A.r))); p = Math.abs(p); while (p) { if (p & 1) r = mtimes(r, q); q = mtimes(q, q); p >>= 1; } return r; }
function binop(op, a, b, I) {
  switch (op) {
    case '*': return typeof a === 'number' && typeof b === 'number' ? a * b : mtimes(a, b);
    case '/': { if (typeof a === 'number' && typeof b === 'number') return a / b; const B = M(b); if (B.n === 1) return elem('./', a, b); if (M(a).c !== B.c) err('Matrix dimensions must agree.', 'MATLAB:dimagree'); return transp(mldivide(transp(b), transp(a), I)); }
    case '\\': return mldivide(a, b, I);
    case '^': return mpower(a, b, I);
  } return elem(op, a, b);
}
function neg(v) { if (typeof v === 'number') return -v; v = M(v); if (!(v instanceof Mat) || !C.isNumCls(v.cls)) err(`Unary operator '-' is not supported for operand of type '${cls(v)}'.`); return simp(new Mat(v.r, v.c, v.re.map(x => -x), v.cls === 'logical' || v.cls === 'char' ? 'double' : v.cls, v.im && v.im.map(x => -x))); }
function not(v) { if (typeof v === 'boolean') return !v; if (typeof v === 'number') return v === 0; v = M(v); if (!(v instanceof Mat) || !C.isNumCls(v.cls)) err(`Unary operator '~' is not supported for operand of type '${cls(v)}'.`); return simp(new Mat(v.r, v.c, v.re.map(x => +!x), 'logical')); }

/* ---------- Verkettung ---------- */
function concat(list, vert) {
  let L = list.map(M).filter(m => !(m instanceof Mat && m.r === 0 && m.c === 0 && m.cls !== 'cell') || list.length === 1); if (!L.length) { const c = list.map(M).find(m => m.cls === 'char'); return c ? str('') : new Mat(0, 0); }
  if (L.some(m => m instanceof Struct)) { return new Struct(vert ? L.length : 1, vert ? 1 : L.reduce((s, m) => s + m.n, 0), L[0].keys, [].concat(...L.map(m => m.els))); }
  if (L.some(m => m instanceof Fn)) { if (L.length === 1) return L[0]; err('Nonscalar arrays of function handles are not allowed; use cell arrays instead.'); }
  const cs = L.map(m => m.cls); let k = cs.includes('cell') ? 'cell' : cs.includes('string') ? 'string' : cs.includes('char') ? 'char' : cs.find(c => LIM[c]) || (cs.includes('single') ? 'single' : cs.every(c => c === 'logical') ? 'logical' : 'double');
  if (k === 'cell') L = L.map(m => m.cls === 'cell' ? m : cell(1, 1, [simp(m)])).filter(m => m.n || L.length === 1); if (k === 'string') L = L.map(m => m.cls === 'string' ? m : m.cls === 'char' ? dstr(text(m)) : new Mat(m.r, m.c, m.re.map(x => C.fmtG(x, 5)), 'string'));
  if (!L.length) return cell(0, 0, []);
  const cx = L.some(m => m.im); let r, c, o, im;
  if (vert) { c = L[0].c; if (L.some(m => m.c !== c)) err(k === 'char' ? 'Dimensions of arrays being concatenated are not consistent.' : 'Dimensions of arrays being concatenated are not consistent.', 'MATLAB:catenate:dimensionMismatch'); r = L.reduce((s, m) => s + m.r, 0); o = new Array(r * c); im = cx && new Array(r * c).fill(0); let off = 0; for (const m of L) { for (let j = 0; j < c; j++) for (let i = 0; i < m.r; i++) { o[off + i + j * r] = m.re[i + j * m.r]; if (m.im) im[off + i + j * r] = m.im[i + j * m.r]; } off += m.r; } }
  else { r = L[0].r; if (L.some(m => m.r !== r)) err('Dimensions of arrays being concatenated are not consistent.', 'MATLAB:catenate:dimensionMismatch'); c = L.reduce((s, m) => s + m.c, 0); o = []; im = cx && []; for (const m of L) { for (const x of m.re) o.push(x); if (cx) for (let i = 0; i < m.n; i++) im.push(m.im ? m.im[i] : 0); } }
  if (LIM[k] || k === 'single') o = o.map(x => conv(x, k)); return new Mat(r, c, o, k, im || null);
}

/* ---------- Indizierung ---------- */
const ALL = { all: true };
const BADIDX = 'Array indices must be positive integers or logical values.';
function idx(v, n) { // -> {i: [0-basiert], r, c}
  if (v === ALL) { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = i; return { i: a, r: n, c: 1, all: true }; }
  if (typeof v === 'number') { if (v < 1 || v !== Math.floor(v)) err(v === 0 ? 'Index in position 1 is invalid. Array indices must be positive integers or logical values.'.replace('Index in position 1 is invalid. ', '') : BADIDX, 'MATLAB:badsubscript'); return { i: [v - 1], r: 1, c: 1 }; }
  v = M(v); if (!(v instanceof Mat) || !C.isNumCls(v.cls)) err(`Unable to use a value of type '${cls(v)}' as an index.`);
  if (v.cls === 'logical') { const a = []; for (let i = 0; i < v.n; i++) if (v.re[i]) { if (i >= n && n >= 0 && v.n > n) err(`The logical indices contain a true value outside of the array bounds.`); a.push(i); } return { i: a, r: v.r === 1 ? 1 : a.length, c: v.r === 1 ? a.length : 1, lg: v.r !== 1 && v.c !== 1 }; }
  const a = new Array(v.n); for (let i = 0; i < v.n; i++) { const x = v.re[i]; if (x < 1 || x !== Math.floor(x)) err(BADIDX, 'MATLAB:badsubscript'); a[i] = x - 1; } return { i: a, r: v.r, c: v.c };
}
const pick = (v, ii, r, c) => v instanceof Struct ? new Struct(r, c, v.keys, ii.map(i => v.els[i])) : new Mat(r, c, ii.map(i => v.re[i]), v.cls, v.im ? ii.map(i => v.im[i]) : null);
function index(v, ix) {
  if (!ix.length) return v;
  if (v instanceof Mat && ix.length === 2 && typeof ix[0] === 'number' && typeof ix[1] === 'number' && !v.im && v.cls === 'double') { const i = ix[0], j = ix[1]; if (i >= 1 && j >= 1 && i <= v.r && j <= v.c && i === (i | 0) && j === (j | 0)) return v.re[i - 1 + (j - 1) * v.r]; }
  v = M(v);
  if (ix.length === 1) {
    const q = idx(ix[0], v.n); for (const i of q.i) if (i >= v.n) err(`Index exceeds the number of array elements. Index must not exceed ${v.n}.`, 'MATLAB:badsubscript');
    let { r, c } = q; const m = q.i.length; if (!q.all) { const ixv = r === 1 || c === 1; if (ixv && v.r === 1 && v.c !== 1) { r = 1; c = m; } else if (ixv && v.c === 1 && v.r !== 1) { r = m; c = 1; } if (q.lg) { r = m; c = 1; } }
    return simp(pick(v, q.i, r, c));
  }
  if (ix.length > 2) { for (const x of ix.slice(2)) if (x !== ALL && num(x) !== 1) err(`Index in position ${3} exceeds array bounds. Index must not exceed 1.`); }
  const a = idx(ix[0], v.r), b = idx(ix[1], v.c);
  for (const i of a.i) if (i >= v.r) err(`Index in position 1 exceeds array bounds. Index must not exceed ${v.r}.`, 'MATLAB:badsubscript'); for (const j of b.i) if (j >= v.c) err(`Index in position 2 exceeds array bounds. Index must not exceed ${v.c}.`, 'MATLAB:badsubscript');
  const o = []; for (const j of b.i) for (const i of a.i) o.push(i + j * v.r); return simp(pick(v, o, a.i.length, b.i.length));
}
function assign(v, ix, rhs) {
  let A = v === undefined ? null : M(v), R = M(rhs);
  if (A instanceof Fn || (A === null && R instanceof Fn)) { if (A === null && ix.length === 1 && num(ix[0]) === 1) return R; err('Nonscalar arrays of function handles are not allowed; use cell arrays instead.'); }
  if (A instanceof Struct || R instanceof Struct) { const S = A instanceof Struct ? A : new Struct(0, 0, R.keys, []); const i = ix.length === 1 ? num(ix[0]) - 1 : (num(ix[0]) - 1) * 0 + num(ix[1]) - 1; const els = S.els.slice(), keys = [...new Set([...S.keys, ...R.keys])]; while (els.length <= i) els.push({}); els[i] = R.els[0]; for (const e of els) for (const q of keys) if (!(q in e)) e[q] = new Mat(0, 0); return new Struct(1, els.length, keys, els); }
  if (A === null) A = new Mat(0, 0, [], R.cls); let k = A.cls;
  if (k !== R.cls) { if (k === 'cell') { if (R.cls !== 'cell') R = cell(1, 1, [simp(R)]); } else if (R.cls === 'cell') { if (A.n) err('Conversion to double from cell is not possible.'); k = 'cell'; } else if (k === 'string' || R.cls === 'string') { if (A.n && k !== 'string') err(`Conversion to ${k} from string is not possible.`); k = 'string'; R = R.cls === 'string' ? R : dstr(isText(R) ? text(R) : C.fmtG(R.re[0], 5)); } else if (!A.n) k = R.cls; else if (LIM[k]) { } else if (LIM[R.cls]) k = R.cls; else if (k === 'logical' || k === 'char') k = R.cls === 'logical' ? k : R.cls; }
  let r = A.r, c = A.c, a, b, lin = ix.length === 1;
  const fill = k === 'cell' ? new Mat(0, 0) : k === 'string' ? '' : 0;
  if (lin) { a = idx(ix[0], A.n); let mx = -1; for (const i of a.i) if (i > mx) mx = i; if (a.all && !A.n && v === undefined) { a = idx(ALL, R.n); mx = R.n - 1; } if (mx >= A.n) { if (A.n === 0) { r = 1; c = mx + 1; if (A.c === 1 && A.r === 0) { r = mx + 1; c = 1; } } else if (A.r === 1) c = mx + 1; else if (A.c === 1) r = mx + 1; else err('Attempt to grow array along ambiguous dimension.'); } if (R.n !== 1 && R.n !== a.i.length) err(`Unable to perform assignment because the left and right sides have a different number of elements.`, 'MATLAB:matrix:singleSubscriptNumelMismatch'); }
  else { a = ix[0] === ALL && !A.n ? idx(ALL, A.r || R.r) : idx(ix[0], A.r); b = ix[1] === ALL && !A.n ? idx(ALL, A.c || R.c) : idx(ix[1], A.c); for (const i of a.i) if (i >= r) r = i + 1; for (const j of b.i) if (j >= c) c = j + 1; if (R.n !== 1 && !((R.r === a.i.length && R.c === b.i.length) || (R.n === a.i.length * b.i.length && (R.r === 1 || R.c === 1) && (a.i.length === 1 || b.i.length === 1)))) err(`Unable to perform assignment because the size of the left side is ${a.i.length}-by-${b.i.length} and the size of the right side is ${R.r}-by-${R.c}.`, 'MATLAB:subsassigndimmismatch'); }
  let re, im = null; const cx = A.im || R.im;
  if (r === A.r && c === A.c) { re = A.re.slice(); if (cx) im = A.im ? A.im.slice() : new Array(r * c).fill(0); } else { re = new Array(r * c).fill(fill); if (cx) im = new Array(r * c).fill(0); for (let j = 0; j < A.c; j++) for (let i = 0; i < A.r; i++) { re[i + j * r] = A.re[i + j * A.r]; if (A.im) im[i + j * r] = A.im[i + j * A.r]; } }
  const cv = LIM[k] || k === 'single' ? x => conv(x, k) : x => x; let q = 0; const s1 = R.n === 1; const put = p => { re[p] = cv(R.re[s1 ? 0 : q]); if (cx) im[p] = R.im ? R.im[s1 ? 0 : q] : 0; q++; };
  if (lin) for (const i of a.i) put(i); else for (const j of b.i) for (const i of a.i) put(i + j * r);
  return simp(new Mat(r, c, re, k, im));
}
function del(v, ix) { const A = M(v); if (ix.length === 1) { const s = new Set(idx(ix[0], A.n).i); for (const i of s) if (i >= A.n) err(`Out of bound; value ${i + 1} out of bound ${A.n}.`); const k = []; for (let i = 0; i < A.n; i++) if (!s.has(i)) k.push(i); return simp(pick(A, k, A.c === 1 && A.r !== 1 ? k.length : 1, A.c === 1 && A.r !== 1 ? 1 : k.length)); }
  const a = idx(ix[0], A.r), b = idx(ix[1], A.c); if (a.all || new Set(a.i).size === A.r) { const s = new Set(b.i), o = []; let c = 0; for (let j = 0; j < A.c; j++) if (!s.has(j)) { c++; for (let i = 0; i < A.r; i++) o.push(i + j * A.r); } return simp(pick(A, o, A.r, c)); } if (b.all || new Set(b.i).size === A.c) { const s = new Set(a.i), k = []; for (let i = 0; i < A.r; i++) if (!s.has(i)) k.push(i); const o = []; for (let j = 0; j < A.c; j++) for (const i of k) o.push(i + j * A.r); return simp(pick(A, o, k.length, A.c)); } err('A null assignment can have only one non-colon index.'); }

/* ---------- Interpreter ---------- */
const BRK = { b: 1 }, CNT = { c: 1 }, RET = { r: 1 };
class Interp {
  constructor(o = {}) { this.out = o.out || (() => { }); this.B = root.MBuiltins || require('./matlab-lib.js'); this.limit = o.limit || 8000; this.help = o.help; this.reset(); }
  reset() { this.vars = Object.create(null); this.fns = {}; this.figs = []; this.cur = null; this.fmt = 'short'; this.frames = []; this.glob = Object.create(null); this.pers = {}; this.rngS = new N.MT(0); this.depth = 0; this.steps = 0; this.ticT = null; this.lastWarn = ''; this.ends = []; }
  print(s) { this.out(s); }
  warn(m) { this.lastWarn = m; if (!this.warnOff) this.out('Warning: ' + m + '\n', 'warn'); }
  show(name, v) { this.print(C.display(name, v, this.fmt).join('\n') + '\n'); }
  tick() { if (++this.steps % 2048 === 0 && Date.now() > this.deadline) err('Abgebrochen: Das Programm läuft zu lange. Prüfe, ob deine Schleife jemals endet.', 'Tutorial:timeout'); }
  run(src) { // -> {ok, message, line}
    this.steps = 0; this.deadline = Date.now() + this.limit; this.line = 0; this.depth = 0; this.ends = [];
    try { const p = C.parse(src); this.fns = Object.assign({}, this.fns, p.fns); const top = { vars: this.vars, fn: null, globals: new Set() }; this.frames = [top]; this.f = top; this.block(p.body); return { ok: true }; }
    catch (e) { if (e instanceof RangeError) e = new MErr('Out of memory. The likely cause is an infinite recursion within the program.'); if (!(e instanceof MErr)) { if (typeof console !== 'undefined') console.error(e); e = new MErr('Das kann dieser Browser-Interpreter nicht. Probiere den Code in MATLAB. (' + e.message + ')'); } return { ok: false, message: e.message, id: e.id, line: e.line || this.line, fn: this.f && this.f.fn }; }
  }
  /* Ausdruck nach einem Lauf auswerten (für Aufgabenprüfung) */
  evalStr(src) { this.deadline = Date.now() + this.limit; const p = C.parse(src + ';'); this.f = { vars: this.vars, fn: null, globals: new Set() }; this.frames = [this.f]; return this.ev(p.body[0].e); }
  block(b) { for (let i = 0; i < b.length; i++) { const r = this.stmt(b[i]); if (r) return r; } }
  get(n) { const f = this.f; return f.globals.size && f.globals.has(n) ? this.glob[n] : f.vars[n]; }
  set(n, v) { const f = this.f; if (f.globals.size && f.globals.has(n)) this.glob[n] = v; else f.vars[n] = v; if (f.pers && f.pers.has(n)) this.pers[f.fn][n] = v; }
  stmt(s) {
    this.line = s.line; this.tick();
    switch (s.k) {
      case 'nop': return;
      case 'cmd': { const r = this.call(s.name, s.args.map(str), 0); if (r !== undefined && !Array.isArray(r) && s.show && s.name === 'exist') { this.set('ans', r); this.show('ans', r); } return; }
      case 'expr': {
        const e = s.e;
        if (e.k === 'id') { const v = this.get(e.v); if (v !== undefined) { if (s.show) this.show(e.v, v); return; } }
        const r = this.evM(e, 0); this.line = s.line; for (const v of r) if (v !== undefined) { this.set('ans', v); if (s.show) this.show('ans', v); } return;
      }
      case 'asg': {
        const L = s.L; let v;
        if (s.e.k === 'del') v = this.asgDel(L); else { const r = this.ev(s.e); if (r === undefined) err('Error using  \nToo many output arguments.'); v = L.ac.length ? this.asgAc(this.get(L.name), L.ac, 0, r) : r; }
        this.set(L.name, v); if (s.show) this.show(L.name, v); return;
      }
      case 'multi': { let r; if (s.e.k === 'cidx') r = this.evM(s.e, 1); else r = this.evM(s.e, s.L.length); if (r.length < s.L.length && s.L.slice(r.length).some(x => x)) err(r.length ? 'One or more output arguments not assigned during call.' : 'Too many output arguments.'); s.L.forEach((L, i) => { if (!L) return; if (r[i] === undefined) err('Output argument "' + L.name + '" (and possibly others) not assigned a value in the execution.'); const v = L.ac.length ? this.asgAc(this.get(L.name), L.ac, 0, r[i]) : r[i]; this.set(L.name, v); if (s.show) this.show(L.name, v); }); return; }
      case 'if': { for (const [c, b] of s.cl) if (this.cond(c)) return this.block(b); if (s.els) return this.block(s.els); return; }
      case 'while': { while (this.line = s.line, this.cond(s.c)) { this.tick(); const r = this.block(s.b); if (r === BRK) break; if (r === RET) return r; } return; }
      case 'for': { const e = s.e; if (e.k === 'rng') { const a = num(this.ev(e.a)), st = e.s ? num(this.ev(e.s)) : 1, b = num(this.ev(e.b)), n = rngN(a, st, b); for (let i = 0; i < n; i++) { this.set(s.v, a + i * st); this.tick(); const r = this.block(s.b); if (r === BRK) break; if (r === RET) return r; } if (!n) this.set(s.v, new Mat(1, 0)); return; }
        const v = M(this.ev(e)); const nc = v.r ? v.c : 0; for (let j = 0; j < nc; j++) { this.set(s.v, v instanceof Fn ? v : index(v, v.r === 1 ? [j + 1] : [ALL, j + 1])); this.tick(); const r = this.block(s.b); if (r === BRK) break; if (r === RET) return r; } return; }
      case 'switch': { const v = this.ev(s.e); const eq = c => { if (isText(v) || isText(c)) return isText(v) && isText(c) && text(v) === text(c); const m = M(c); return m.n > 0 && num(v) === num(c); }; for (const [c, b] of s.cs) { const w = this.ev(c); if (w instanceof Mat && w.cls === 'cell' ? w.re.some(eq) : eq(w)) return this.block(b); } if (s.ot) return this.block(s.ot); return; }
      case 'try': { const fr = this.f, d = this.depth, fl = this.frames.length; try { return this.block(s.b); } catch (e) { if (e.id === 'Tutorial:timeout') throw e; if (e instanceof RangeError) e = new MErr('Out of memory.'); if (!(e instanceof MErr)) throw e; this.f = fr; this.depth = d; this.frames.length = fl; this.ends = []; if (s.v) this.set(s.v, new Struct(1, 1, ['message', 'identifier', 'stack'], [{ message: str(e.message), identifier: str(e.id || ''), stack: new Mat(0, 0) }])); return this.block(s.h); } }
      case 'break': return BRK; case 'continue': return CNT_(); case 'return': return RET;
      case 'global': for (const n of s.names) { this.f.globals.add(n); if (!(n in this.glob)) this.glob[n] = new Mat(0, 0); } return;
      case 'persistent': { const f = this.f; f.pers = f.pers || new Set(); const P = this.pers[f.fn] = this.pers[f.fn] || {}; for (const n of s.names) { f.pers.add(n); if (!(n in P)) P[n] = new Mat(0, 0); f.vars[n] = P[n]; } return; }
    }
  }
  cond(c) { return truthy(this.ev(c)); }
  asgDel(L) { const ac = L.ac.slice(0, -1), last = L.ac[L.ac.length - 1]; let base = this.get(L.name); if (base === undefined) err(`Unrecognized function or variable '${L.name}'.`); const tgt = ac.length ? this.getAc(base, ac) : base; const r = del(tgt, this.ixArgs(last.a, tgt)); return ac.length ? this.asgAc(base, ac, 0, r) : r; }
  getAc(v, ac) { for (const a of ac) { if (v === undefined) return undefined; if (a.k === '(') v = index(v, this.ixArgs(a.a, v)); else if (a.k === '{') { const m = M(v), q = index(m, this.ixArgs(a.a, m)); v = q.re[0]; } else v = M(v).els[0][a.f || text(this.ev(a.dyn))]; } return v; }
  asgAc(base, ac, i, rhs) {
    const a = ac[i], last = i === ac.length - 1;
    if (a.k === '.') { const f = a.f || text(this.ev(a.dyn)); let S = base === undefined || (base instanceof Mat && !base.n) ? new Struct(1, 1, [], [{}]) : base; if (!(S instanceof Struct)) err('Unable to perform assignment because dot indexing is not supported for variables of this type.'); const e = Object.assign({}, S.els[0]); e[f] = last ? rhs : this.asgAc(e[f], ac, i + 1, rhs); return new Struct(1, 1, S.keys.includes(f) ? S.keys : [...S.keys, f], [e]); }
    const ix = this.ixArgs(a.a, base === undefined ? new Mat(0, 0) : base);
    if (a.k === '{') { let B = base === undefined ? cell(0, 0, []) : base; if (B instanceof Mat && B.cls !== 'cell' && !B.n) B = cell(0, 0, []); if (!(B instanceof Mat) || B.cls !== 'cell') err('Unable to perform assignment because brace indexing is not supported for variables of this type.'); let v = rhs; if (!last) { let old; try { old = index(B, ix).re[0]; } catch (e) { } v = this.asgAc(old, ac, i + 1, rhs); } return assign(B, ix, cell(1, 1, [v])); }
    if (last) return assign(base, ix, rhs);
    let old; const B = base === undefined ? undefined : M(base); try { if (B) old = index(B, ix); } catch (e) { } if (B instanceof Mat && B.cls === 'cell') err('Unable to perform assignment.'); const v = this.asgAc(old, ac, i + 1, rhs); return assign(base, ix, v);
  }
  ixArgs(a, v) { const o = []; for (let i = 0; i < a.length; i++) { const e = a[i]; if (e.k === 'all') { o.push(ALL); continue; } if (e.k === 'num') { o.push(e.v); continue; } this.ends.push([v, i, a.length]); if (e.k === 'cidx' || e.k === 'fld') o.push(...this.evM(e, 1)); else { const r = this.ev(e); o.push(isText(r) && text(r) === ':' ? ALL : r); } this.ends.pop(); } return o; }
  args(a) { const o = []; for (const e of a) { if (e.k === 'all') { o.push(str(':')); continue; } if (e.k === 'cidx' || e.k === 'fld') o.push(...this.evM(e, 1)); else { const v = this.ev(e); if (v === undefined) err('Too many output arguments.'); o.push(v); } } return o; }
  ev(e) {
    switch (e.k) {
      case 'num': return e.im ? new Mat(1, 1, [0], 'double', [e.v]) : e.v;
      case 'str': return e.dq ? dstr(e.v) : str(e.v);
      case 'par': return this.ev(e.a);
      case 'id': { const v = this.get(e.v); if (v !== undefined) return v; const r = this.call(e.v, [], 1); return Array.isArray(r) ? r[0] : r; }
      case 'bin': return binop(e.o, this.ev(e.a), this.ev(e.b), this);
      case 'un': { const v = this.ev(e.a); return e.o === '-' ? neg(v) : e.o === '~' ? not(v) : v; }
      case 'and': return this.sc(e.a, '&&') && this.sc(e.b, '&&'); case 'or': return this.sc(e.a, '||') || this.sc(e.b, '||');
      case 'tr': return transp(this.ev(e.a), e.o === '\'');
      case 'rng': { const a0 = this.ev(e.a), a = num(a0), s = e.s ? num(this.ev(e.s)) : 1, b = num(this.ev(e.b)), n = rngN(a, s, b), o = new Array(n); if (n > 5e6) err('Requested array exceeds the maximum possible array size.'); const last = a + (n - 1) * s, ex = Math.abs(last - b) < 1e-10 * Math.abs(s) ? b : last; for (let i = 0; i < n; i++) o[i] = i <= (n - 1) / 2 ? a + i * s : ex - (n - 1 - i) * s; return simp(new Mat(1, n, o, isText(a0) && !e.s ? 'char' : 'double')); }
      case 'mat': { if (!e.rows.length) return new Mat(0, 0); const R = e.rows.map(r => { const v = this.args(r); return v.length === 1 ? v[0] : concat(v, false); }); return simp(R.length === 1 ? M(R[0]) : concat(R, true)); }
      case 'cell': { if (!e.rows.length) return cell(0, 0, []); const R = e.rows.map(r => { const v = this.args(r).map(x => x instanceof Mat && x.cls === 'cell' ? cell(1, 1, [x]) : cell(1, 1, [x])); return concat(v, false); }); return R.length === 1 ? R[0] : concat(R, true); }
      case 'end': { const t = this.ends[this.ends.length - 1]; if (!t) err('The end operator must be used within an array index expression.'); const [r, c] = size(t[0]); return t[2] === 1 ? r * c : t[1] === 0 ? r : t[1] === 1 ? c : 1; }
      case 'anon': { const cap = Object.create(null), P = new Set(e.ps); const walk = x => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(walk); if (x.k === 'id' && !P.has(x.v)) { const v = this.get(x.v); if (v !== undefined) cap[x.v] = v; } for (const q in x) if (q !== 'k' && typeof x[q] === 'object') walk(x[q]); }; walk(e.b); return new Fn({ ps: e.ps, b: e.b, cap }); }
      case 'fh': if (!this.fns[e.v] && !this.B[e.v]) { /* MATLAB meldet erst beim Aufruf */ } return new Fn({ name: e.v });
      default: { const r = this.evM(e, 1); return r[0]; }
    }
  }
  sc(e, o) { const v = this.ev(e); if (typeof v === 'boolean') return v; const m = M(v); if (m.n !== 1) { if (m.n === 0) err(`Operands to the logical AND (&&) and OR (||) operators must be convertible to logical scalar values. Use the ANY or ALL functions to reduce operands to logical scalar values.`); err('Operands to the logical AND (&&) and OR (||) operators must be convertible to logical scalar values. Use the ANY or ALL functions to reduce operands to logical scalar values.'); } return truthy(v); }
  /* Auswertung mit mehreren Rückgabewerten */
  evM(e, nout) {
    if (e.k === 'id') { const v = this.get(e.v); if (v !== undefined) return [v]; return wrap(this.call(e.v, [], nout)); }
    if (e.k === 'idx') {
      const o = e.o;
      if (o.k === 'id') { const v = this.get(o.v); if (v === undefined) { const a = this.args(e.a); this.line = this.line || e.line; return wrap(this.call(o.v, a, nout)); } if (v instanceof Fn) return wrap(this.callF(v, this.args(e.a), nout)); return [this.idxNamed(v, e.a, o.v)]; }
      const b = this.evM(o, 1)[0]; if (b instanceof Fn) return wrap(this.callF(b, this.args(e.a), nout)); if (o.k === 'idx' && o.o.k === 'id' && this.get(o.o.v) !== undefined) err("Invalid array indexing. Array indices must be positive integers or logical values."); return [index(b, this.ixArgs(e.a, b))];
    }
    if (e.k === 'cidx') { const b = this.evM(e.o, 1)[0]; if (!(b instanceof Mat) || b.cls !== 'cell') err(`Brace indexing is not supported for variables of type ${cls(b)}.`); return index(b, this.ixArgs(e.a, b)).re; }
    if (e.k === 'fld') { const b = this.evM(e.o, 1)[0]; if (!(b instanceof Struct)) err(`Dot indexing is not supported for variables of type ${cls(b)}.`); const f = e.f || text(this.ev(e.dyn)); if (!b.keys.includes(f)) err(`Unrecognized field name "${f}".`, 'MATLAB:nonExistentField'); return b.els.map(x => x[f]); }
    return [this.ev(e)];
  }
  idxNamed(v, a, name) { try { return index(v, this.ixArgs(a, v)); } catch (e) { if (e instanceof MErr && /^Index (exceeds|in position)/.test(e.message)) { e.message = e.message; } throw e; } }
  call(name, a, nout) {
    const u = this.fns[name]; if (u) return this.callU(u, a, nout);
    const b = this.B[name]; if (typeof b === 'function' && Object.prototype.hasOwnProperty.call(this.B, name)) { const r = b(a, nout, this); return Array.isArray(r) && r.length > 1 && name !== 'deal' ? r.slice(0, Math.max(1, nout)) : r; }
    if (root.MMissing && root.MMissing[name]) err(root.MMissing[name], 'Tutorial:missing'); err(`Unrecognized function or variable '${name}'.`, 'MATLAB:UndefinedFunction');
  }
  callF(f, a, nout = 1) {
    if (f.name) return this.call(f.name, a, nout);
    if (a.length > f.ps.length && f.ps[f.ps.length - 1] !== 'varargin') err('Error using function handle\nToo many input arguments.'.split('\n')[1]);
    if (++this.depth > 400) err('Maximum recursion limit of 500 reached.'); this.tick();
    const vars = Object.create(null); for (const q in f.cap) vars[q] = f.cap[q]; f.ps.forEach((p, i) => { if (p === 'varargin') vars[p] = cell(1, a.length - i, a.slice(i)); else if (i < a.length) vars[p] = a[i]; }); const old = this.f, en = this.ends; this.ends = []; this.f = { vars, fn: old && old.fn, globals: new Set(), anon: true };
    try { return this.evM(f.b, nout); } finally { this.f = old; this.depth--; this.ends = en; }
  }
  callU(u, a, nout) {
    const va = u.params[u.params.length - 1] === 'varargin'; if (a.length > u.params.length && !va) err(`Error using ${u.name}\nToo many input arguments.`.split('\n')[1]); if (nout > u.outs.length && !u.outs.includes('varargout')) err('Too many output arguments.');
    if (++this.depth > 400) err('Maximum recursion limit of 500 reached.');
    const vars = Object.create(null); u.params.forEach((p, i) => { if (va && i === u.params.length - 1) vars.varargin = cell(1, Math.max(0, a.length - i), a.slice(i)); else if (i < a.length && p !== '~') vars[p] = a[i]; });
    const old = this.f, ln = this.line, en = this.ends; this.ends = []; this.f = { vars, fn: u.name, globals: new Set(), nargin: a.length, nargout: nout }; this.frames.push(this.f);
    this.block(u.body); const o = [];
    for (let i = 0; i < Math.max(1, nout) && i < u.outs.length; i++) { const v = this.get(u.outs[i]); if (u.outs[i] === 'varargout') { if (v) o.push(...v.re); break; } if (v === undefined) { if (i < nout || (nout === 1)) err(`Output argument "${u.outs[i]}" (and possibly others) not assigned a value in the execution with "${u.name}" function.`); break; } o.push(v); }
    this.f = old; this.frames.pop(); this.depth--; this.line = ln; this.ends = en; return o;
  }
  fn(f) { if (f instanceof Fn) return f; if (isText(f)) { const s = text(f); return /^\w+$/.test(s) ? new Fn({ name: s }) : this.evalStr('@(x)' + s); } err('Function Handle erwartet, z. B. @sin oder @(x) x.^2.'); }
  num1(f) { f = this.fn(f); return x => num(wrap(this.callF(f, [x], 1))[0]); }
}
const CNT_ = () => CNT;
/* continue muss in Schleifen wie „weiter“ wirken: block() liefert CNT, Schleifen ignorieren es */
const wrap = r => r === undefined ? [] : Array.isArray(r) ? r : [r];
const rngN = (a, s, b) => s === 0 || (s > 0 && a > b) || (s < 0 && a < b) || a !== a || b !== b ? 0 : Math.floor((b - a) / s * (1 + 2e-16) + 1e-10) + 1;

root.MRun = { Interp, elem, mtimes, mldivide, transp, concat, index, assign, idx, binop, neg, not, realR, ALL, wrap, rngN, broad, resCls };
if (typeof module !== 'undefined') module.exports = root.MRun;
})(typeof window !== 'undefined' ? window : globalThis);
