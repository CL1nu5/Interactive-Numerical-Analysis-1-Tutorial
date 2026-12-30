/* Mini-MATLAB, Teil 2: Numerik (Zerlegungen, Interpolation, Quadratur, Nullstellen).
   Matrizen sind hier Arrays von Zeilen. */
(function (root) {
'use strict';
const C = root.MCore || require('./matlab-core.js');
const { Mat, err } = C;
const EPS = 2 ** -52;
const toR = m => { const o = []; for (let i = 0; i < m.r; i++) { const r = new Array(m.c); for (let j = 0; j < m.c; j++) r[j] = m.re[i + j * m.r]; o.push(r); } return o; };
const fromR = (A, r = A.length, c = r ? A[0].length : 0) => { const re = new Array(r * c); for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) re[i + j * r] = A[i][j]; return new Mat(r, c, re); };
const eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
const T = A => A.length ? A[0].map((_, j) => A.map(r => r[j])) : [];
const mul = (A, B) => A.map(r => B[0].map((_, j) => { let s = 0; for (let k = 0; k < r.length; k++) s += r[k] * B[k][j]; return s; }));
const copy = A => A.map(r => r.slice());

function lu(A) { // P*A = L*U, Spaltenpivotsuche
  A = copy(A); const m = A.length, n = m ? A[0].length : 0, p = A.map((_, i) => i); let sg = 1;
  for (let k = 0; k < Math.min(m, n); k++) {
    let s = k; for (let i = k + 1; i < m; i++) if (Math.abs(A[i][k]) > Math.abs(A[s][k])) s = i;
    if (s !== k) { [A[k], A[s]] = [A[s], A[k]]; [p[k], p[s]] = [p[s], p[k]]; sg = -sg; }
    if (A[k][k] !== 0) for (let i = k + 1; i < m; i++) { const l = A[i][k] /= A[k][k]; if (l) for (let j = k + 1; j < n; j++) A[i][j] -= l * A[k][j]; }
  }
  const q = Math.min(m, n);
  return { L: A.map((r, i) => Array.from({ length: q }, (_, j) => i === j ? 1 : i > j ? r[j] : 0)), U: Array.from({ length: q }, (_, i) => A[i].map((x, j) => j >= i ? x : 0)), p, sg, LU: A };
}
function fwd(L, B, unit) { const n = L.length, X = copy(B); for (let c = 0; c < X[0].length; c++) for (let i = 0; i < n; i++) { let s = X[i][c]; for (let j = 0; j < i; j++) s -= L[i][j] * X[j][c]; X[i][c] = unit ? s : s / L[i][i]; } return X; }
function bwd(U, B) { const n = U[0].length, X = copy(B).slice(0, n); for (let c = 0; c < X[0].length; c++) for (let i = n - 1; i >= 0; i--) { let s = X[i][c]; for (let j = i + 1; j < n; j++) s -= U[i][j] * X[j][c]; X[i][c] = s / U[i][i]; } return X; }
const solveLU = (F, B) => bwd(F.U, fwd(F.L, F.p.map(i => B[i].slice()), true));
const inv = A => solveLU(lu(A), eye(A.length));
const norm1 = A => { let m = 0; for (let j = 0; j < (A[0] || []).length; j++) { let s = 0; for (let i = 0; i < A.length; i++) s += Math.abs(A[i][j]); if (s > m || s !== s) m = s; } return m; };
function rcond(A) { const F = lu(A); for (let i = 0; i < A.length; i++) if (F.U[i][i] === 0) return 0; const r = 1 / (norm1(A) * norm1(solveLU(F, eye(A.length)))); return r === r ? r : 0; }
function qr(A, piv) { // Householder mit LAPACK-Vorzeichen
  const m = A.length, n = A[0].length, R = copy(A), Q = eye(m), p = Array.from({ length: n }, (_, j) => j);
  for (let k = 0; k < Math.min(m, n); k++) {
    if (piv) { let best = k, bv = -1; for (let j = k; j < n; j++) { let s = 0; for (let i = k; i < m; i++) s += R[i][j] ** 2; if (s > bv * (1 + 1e-14)) { bv = s; best = j; } } if (best !== k) { for (const r of R) [r[k], r[best]] = [r[best], r[k]]; [p[k], p[best]] = [p[best], p[k]]; } }
    let t = 0; for (let i = k + 1; i < m; i++) t = Math.hypot(t, R[i][k]); if (t === 0) continue;
    const a = R[k][k], b = -(a < 0 ? -1 : 1) * Math.hypot(a, t), v = new Array(m).fill(0); v[k] = 1; for (let i = k + 1; i < m; i++) v[i] = R[i][k] / (a - b); const tau = (b - a) / b;
    for (let j = k; j < n; j++) { let s = 0; for (let i = k; i < m; i++) s += v[i] * R[i][j]; s *= tau; for (let i = k; i < m; i++) R[i][j] -= s * v[i]; }
    for (let i = k + 1; i < m; i++) R[i][k] = 0; R[k][k] = b;
    for (let i = 0; i < m; i++) { let s = 0; for (let j = k; j < m; j++) s += Q[i][j] * v[j]; s *= tau; for (let j = k; j < m; j++) Q[i][j] -= s * v[j]; }
  }
  return { Q, R, p };
}
function chol(A) { // A = R'*R; p = 0 falls positiv definit
  const n = A.length, R = A.map(r => r.map(() => 0));
  for (let j = 0; j < n; j++) { for (let i = 0; i <= j; i++) { let s = A[i][j]; for (let k = 0; k < i; k++) s -= R[k][i] * R[k][j]; if (i === j) { if (!(s > 0)) return { R, p: j + 1 }; R[j][j] = Math.sqrt(s); } else R[i][j] = s / R[i][i]; } }
  return { R, p: 0 };
}
function eigSym(A) { // Jacobi-Rotationen
  A = copy(A); const n = A.length, V = eye(n);
  for (let sw = 0; sw < 60; sw++) { let off = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) off += A[i][j] ** 2; if (off < 1e-300) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (A[p][q] === 0) continue; const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = A[k][p], y = A[k][q]; A[k][p] = c * x - s * y; A[k][q] = s * x + c * y; } for (let k = 0; k < n; k++) { const x = A[p][k], y = A[q][k]; A[p][k] = c * x - s * y; A[q][k] = s * x + c * y; } for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; } } }
  const o = A.map((_, i) => i).sort((a, b) => A[a][a] - A[b][b]); return { d: o.map(i => A[i][i]), V: V.map(r => o.map(i => r[i])) };
}
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cs = (a, b) => [a[0] - b[0], a[1] - b[1]], ca = (a, b) => [a[0] + b[0], a[1] + b[1]], cab = a => Math.hypot(a[0], a[1]), cd = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, cj = a => [a[0], -a[1]];
const csq = a => { const r = cab(a); if (!r) return [0, 0]; let u = Math.sqrt((r + Math.abs(a[0])) / 2), v = Math.abs(a[1]) / (2 * u); if (a[0] < 0) [u, v] = [v, u]; return [u, a[1] < 0 ? -v : v]; };
function eigGen(A0) { // komplexes QR-Verfahren mit Wilkinson-Shift
  const n = A0.length, H = A0.map(r => r.map(x => [x, 0])), ev = []; let hi = n - 1, it = 0; const nrm = norm1(A0) || 1;
  while (hi >= 0) {
    let l = hi; while (l > 0) { let s = 0; for (let j = 0; j < l; j++) s += cab(H[l][j]); if (s < EPS * (cab(H[l][l]) + cab(H[l - 1][l - 1]) || nrm)) break; l--; }
    if (l === hi) { ev.unshift(H[hi][hi]); hi--; it = 0; continue; } if (++it > 500) break;
    const a = H[hi - 1][hi - 1], b = H[hi - 1][hi], c = H[hi][hi - 1], d = H[hi][hi], tr = ca(a, d), det = cs(cm(a, d), cm(b, c)), q = csq(cs(cm(tr, tr), [4 * det[0], 4 * det[1]])), e1 = ca(tr, q), e2 = cs(tr, q); let mu = cab(cs(e1, [2 * d[0], 2 * d[1]])) < cab(cs(e2, [2 * d[0], 2 * d[1]])) ? e1 : e2; mu = [mu[0] / 2, mu[1] / 2]; if (it % 11 === 10) mu = [cab(c), cab(b) * .3];
    const m = hi - l + 1, S = []; for (let i = 0; i < m; i++) { S.push([]); for (let j = 0; j < m; j++) S[i].push(i === j ? cs(H[l + i][l + j], mu) : H[l + i][l + j]); }
    const G = []; for (let k = 0; k < m - 1; k++) for (let i = m - 1; i > k; i--) { const x = S[k][k], y = S[i][k], r = Math.hypot(cab(x), cab(y)); if (cab(y) === 0 || !r) continue; const cc = [x[0] / r, x[1] / r], ss = [y[0] / r, y[1] / r]; for (let j = 0; j < m; j++) { const u = S[k][j], v = S[i][j]; S[k][j] = ca(cm(cj(cc), u), cm(cj(ss), v)); S[i][j] = cs(cm(cc, v), cm(ss, u)); } G.push([k, i, cc, ss]); }
    for (const [k, i, cc, ss] of G) for (let j = 0; j < m; j++) { const u = S[j][k], v = S[j][i]; S[j][k] = ca(cm(u, cc), cm(v, ss)); S[j][i] = cs(cm(v, cj(cc)), cm(u, cj(ss))); }
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) H[l + i][l + j] = i === j ? ca(S[i][j], mu) : S[i][j];
  }
  return ev.map(z => Math.abs(z[1]) < 1e-9 * (Math.abs(z[0]) + 1e-3 * nrm) ? [z[0], 0] : z);
}
function pairUp(ev) { const out = [], u = ev.slice(); while (u.length) { const z = u.shift(); if (z[1] === 0) { out.push(z); continue; } let b = 0, bd = Infinity; u.forEach((w, i) => { const d = Math.hypot(w[0] - z[0], w[1] + z[1]); if (d < bd) { bd = d; b = i; } }); if (u.length) { const w = u.splice(b, 1)[0], re = (w[0] + z[0]) / 2, im = Math.abs(z[1] - w[1]) / 2; out.push([re, im], [re, -im]); } else out.push(z); } return out; }
function svd(A) { // einseitiges Jacobi-Verfahren
  const m = A.length, n = A[0].length; if (m < n) { const s = svd(T(A)); return { U: s.V, s: s.s, V: s.U }; }
  const U = copy(A), V = eye(n);
  for (let sw = 0; sw < 60; sw++) { let rot = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { let a = 0, b = 0, g = 0; for (let i = 0; i < m; i++) { a += U[i][p] ** 2; b += U[i][q] ** 2; g += U[i][p] * U[i][q]; } if (g === 0 || Math.abs(g) <= 1e-16 * Math.sqrt(a * b)) continue; rot++; const z = (b - a) / (2 * g), t = (z < 0 ? -1 : 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t; for (const X of [U, V]) for (const r of X) { const x = r[p], y = r[q]; r[p] = c * x - s * y; r[q] = s * x + c * y; } } if (!rot) break; }
  let s = Array.from({ length: n }, (_, j) => Math.hypot(...U.map(r => r[j]))); const o = s.map((_, i) => i).sort((a, b) => s[b] - s[a]);
  return { U: U.map(r => o.map(j => s[j] ? r[j] / s[j] : 0)), s: o.map(j => s[j]), V: V.map(r => o.map(j => r[j])) };
}
/* A\b wie in MATLAB: Struktur erkennen, dann passendes Verfahren */
function solve(A, B, warn) {
  const m = A.length, n = A[0].length; if (B.length !== m) err('Matrix dimensions must agree.');
  if (m === n) {
    let up = true, lo = true, sym = true; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i > j && A[i][j]) up = false; if (i < j && A[i][j]) lo = false; if (A[i][j] !== A[j][i]) sym = false; }
    const W = rc => { if (rc === 0) warn('Matrix is singular to working precision.'); else if (rc < EPS) warn(`Matrix is close to singular or badly scaled. Results may be inaccurate. RCOND = ${C.pad(C.expo(rc, 6), 13)}.`); };
    if (up || lo) { W(A.some((r, i) => r[i] === 0) ? 0 : rcond(A)); return up ? bwd(A, B) : fwd(A, B); }
    if (sym && A.every((r, i) => r[i] > 0)) { const c = chol(A); if (!c.p) { W(rcond(A)); return bwd(c.R, fwd(T(c.R), B)); } }
    const F = lu(A), sing = F.U.some((r, i) => r[i] === 0); W(sing ? 0 : rcond(A)); return solveLU(F, B);
  }
  const F = qr(A, true), k = Math.min(m, n), tol = Math.max(m, n) * EPS * Math.abs(F.R[0][0]); let r = 0; while (r < k && Math.abs(F.R[r][r]) > tol) r++;
  if (r < k) warn(`Rank deficient, rank = ${r}, tol = ${C.pad(C.expo(tol, 6), 13)}.`);
  const Y = mul(T(F.Q), B), X = Array.from({ length: n }, () => new Array(B[0].length).fill(0)); if (r) { const Z = bwd(F.R.slice(0, r).map(q => q.slice(0, r)), Y.slice(0, r)); for (let i = 0; i < r; i++) X[F.p[i]] = Z[i]; } return X;
}

/* ---- Interpolation ---- */
function splineC(x, y, sl) { // Koeffizienten je Teilstück [d c b a]; Standard: not-a-knot
  const n = x.length - 1, h = [], dl = []; for (let i = 0; i < n; i++) { h.push(x[i + 1] - x[i]); dl.push((y[i + 1] - y[i]) / h[i]); }
  let s;
  if (!sl && n === 1) return [[0, 0, dl[0], y[0]]];
  if (!sl && n === 2) { const c = (dl[1] - dl[0]) / (x[2] - x[0]); const b = dl[0] - c * h[0]; return { par: [[c, b, y[0]]] }; }
  const N = n + 1, A = Array.from({ length: N }, () => [0, 0, 0]), r = new Array(N);
  for (let i = 1; i < n; i++) { A[i] = [h[i], 2 * (h[i - 1] + h[i]), h[i - 1]]; r[i] = 3 * (h[i] * dl[i - 1] + h[i - 1] * dl[i]); }
  if (sl) { A[0] = [0, 1, 0]; r[0] = sl[0]; A[n] = [0, 1, 0]; r[n] = sl[1]; }
  else { const a = x[2] - x[0], b = x[n] - x[n - 2]; A[0] = [0, h[1], a]; r[0] = ((h[0] + 2 * a) * h[1] * dl[0] + h[0] ** 2 * dl[1]) / a; A[n] = [b, h[n - 2], 0]; r[n] = (h[n - 1] ** 2 * dl[n - 2] + (2 * b + h[n - 1]) * h[n - 2] * dl[n - 1]) / b; }
  for (let i = 1; i < N; i++) { const w = A[i][0] / A[i - 1][1]; A[i][1] -= w * A[i - 1][2]; r[i] -= w * r[i - 1]; } s = new Array(N); s[n] = r[n] / A[n][1]; for (let i = n - 1; i >= 0; i--) s[i] = (r[i] - A[i][2] * s[i + 1]) / A[i][1];
  return hermC(h, dl, s, y);
}
const hermC = (h, dl, s, y) => h.map((hi, i) => [(s[i] - 2 * dl[i] + s[i + 1]) / hi ** 2, (3 * dl[i] - 2 * s[i] - s[i + 1]) / hi, s[i], y[i]]);
function pchipC(x, y) { const n = x.length - 1, h = [], dl = []; for (let i = 0; i < n; i++) { h.push(x[i + 1] - x[i]); dl.push((y[i + 1] - y[i]) / h[i]); } if (n === 1) return [[0, 0, dl[0], y[0]]]; const d = new Array(n + 1).fill(0);
  for (let i = 1; i < n; i++) if (dl[i - 1] * dl[i] > 0) { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; d[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i]); }
  const end = (h0, h1, a, b) => { let q = ((2 * h0 + h1) * a - h0 * b) / (h0 + h1); if (Math.sign(q) !== Math.sign(a)) q = 0; else if (Math.sign(a) !== Math.sign(b) && Math.abs(q) > 3 * Math.abs(a)) q = 3 * a; return q; }; d[0] = end(h[0], h[1], dl[0], dl[1]); d[n] = end(h[n - 1], h[n - 2], dl[n - 1], dl[n - 2]); return hermC(h, dl, d, y); }
function makimaC(x, y) { const n = x.length - 1, h = [], q = []; for (let i = 0; i < n; i++) { h.push(x[i + 1] - x[i]); q.push((y[i + 1] - y[i]) / h[i]); } if (n === 1) return [[0, 0, q[0], y[0]]]; const m1 = 2 * q[0] - q[1], m2 = 2 * m1 - q[0], e1 = 2 * q[n - 1] - q[n - 2], e2 = 2 * e1 - q[n - 1], D = [m2, m1, ...q, e1, e2], s = []; for (let i = 0; i <= n; i++) { const [a, b, c, d] = D.slice(i, i + 4), w1 = Math.abs(d - c) + Math.abs(d + c) / 2, w2 = Math.abs(b - a) + Math.abs(b + a) / 2; s.push(w1 + w2 === 0 ? 0 : (w1 * b + w2 * c) / (w1 + w2)); } return hermC(h, q, s, y); }
const seg = (br, x) => { let a = 0, b = br.length - 2; while (a < b) { const m = (a + b + 1) >> 1; if (x >= br[m]) a = m; else b = m - 1; } return a; };
const ppval = (pp, x) => { const i = seg(pp.breaks, x), d = x - pp.breaks[i]; let s = 0; for (const c of pp.coefs[i]) s = s * d + c; return s; };
function mkSpline(x, y, sl) { const c = splineC(x, y, sl); if (c.par) return { breaks: [x[0], x[2]], coefs: c.par }; return { breaks: x.slice(), coefs: c }; }

/* ---- Quadratur: Gauss-Kronrod (7,15), adaptiv ---- */
const GKx = [0.991455371120812639206854697526329, 0.949107912342758524526189684047851, 0.864864423359769072789712788640926, 0.741531185599394439863864773280788, 0.586087235467691130294144691258730, 0.405845151377397166906606412076961, 0.207784955007898467600689403773245, 0];
const GKw = [0.022935322010529224963732008058970, 0.063092092629978553290700663189204, 0.104790010322250183839876322541518, 0.140653259715525918745189590510238, 0.169004726639267902826583426598550, 0.190350578064785409913256402421014, 0.204432940075298892414161999234649, 0.209482141084727828012999174891714];
const Gw = [0.129484966168869693270611432679082, 0.279705391489276667901467771423780, 0.381830050505118944950369775488975, 0.417959183673469387755102040816327];
function quadgk(F, a, b, at, rt) {
  let g = F, A = a, B = b, sg = 1; if (a === b) return [0, 0]; if (a > b) { [A, B] = [B, A]; sg = -1; }
  const f0 = F; let lo = -1, hi = 1;
  if (Number.isFinite(A) && Number.isFinite(B)) { const p = (B - A) / 4, q = (B + A) / 2; g = t => { const x = t.map(s => p * s * (3 - s * s) + q); return f0(x).map((v, i) => v * 3 * p * (1 - t[i] * t[i])); }; }
  else if (Number.isFinite(A)) { lo = 0; g = t => f0(t.map(s => A + (s / (1 - s)) ** 2)).map((v, i) => v * 2 * t[i] / (1 - t[i]) ** 3); }
  else if (Number.isFinite(B)) { lo = -1; hi = 0; g = t => f0(t.map(s => B - (s / (1 + s)) ** 2)).map((v, i) => v * -2 * t[i] / (1 + t[i]) ** 3); }
  else g = t => f0(t.map(s => s / (1 - s * s))).map((v, i) => v * (1 + t[i] ** 2) / (1 - t[i] ** 2) ** 2);
  let S = []; for (let i = 0; i < 10; i++) S.push([lo + (hi - lo) * i / 10, lo + (hi - lo) * (i + 1) / 10]); let Q = 0, E = 0;
  for (let lev = 0; lev < 40 && S.length; lev++) {
    const t = [], X = []; for (const [u, v] of S) { const c = (u + v) / 2, h = (v - u) / 2; for (let k = 0; k < 15; k++) t.push(c + h * (k < 7 ? -GKx[k] : GKx[14 - k])); }
    const y = g(t); const R = S.map(([u, v], s) => { let K = 0, G = 0; for (let k = 0; k < 15; k++) { const j = k < 7 ? k : 14 - k, z = y[s * 15 + k]; K += GKw[j] * z; if (j % 2) G += Gw[(j - 1) / 2] * z; } const h = (v - u) / 2; return [K * h, Math.abs((K - G) * h), u, v]; });
    const tot = Q + R.reduce((q, r) => q + r[0], 0), tol = Math.max(at, rt * Math.abs(tot)), eSum = E + R.reduce((q, r) => q + r[1], 0); if (eSum <= tol) { return [sg * tot, eSum]; }
    S = []; for (const [k, e, u, v] of R) if (e <= tol * (v - u) / (hi - lo)) { Q += k; E += e; } else { if (R.length > 4000 || v - u < 1e-15) { Q += k; E += e; } else { const m = (u + v) / 2; S.push([u, m], [m, v]); } }
  }
  return [sg * Q, E];
}
function adSimpson(f, a, b, tol) { let n = 0; const F = x => (n++, f(x)); const rec = (a, fa, m, fm, b, fb, S, t, d) => { const l = (a + m) / 2, r = (m + b) / 2, fl = F(l), fr = F(r), h = (b - a) / 12, L = h * (fa + 4 * fl + fm), R = h * (fm + 4 * fr + fb); if (d > 45 || Math.abs(L + R - S) <= 15 * t) return L + R + (L + R - S) / 15; return rec(a, fa, l, fl, m, fm, L, t / 2, d + 1) + rec(m, fm, r, fr, b, fb, R, t / 2, d + 1); }; const m = (a + b) / 2, fa = F(a), fm = F(m), fb = F(b); return [rec(a, fa, m, fm, b, fb, (b - a) / 6 * (fa + 4 * fm + fb), tol, 0), n]; }

/* ---- fzero (Brent) und fminsearch (Nelder-Mead) wie in MATLAB ---- */
function fzero(f, x0, tol = EPS) {
  let a, b, fa, fb, n = 0, it = 0; const F = x => { n++; const y = f(x); if (y !== y || !Number.isFinite(y)) { if (n === 1 || x0.length === 2) err('Function value at starting guess must be finite and real.'); } return y; };
  if (x0.length === 2) { [a, b] = x0; fa = F(a); fb = F(b); if (fa === 0) return [a, fa, 1, 0, n]; if (fb === 0) return [b, fb, 1, 0, n]; if ((fa > 0) === (fb > 0)) err('Function values at the interval endpoints must differ in sign.'); }
  else { const x = x0[0]; fa = F(x); if (fa === 0) return [x, 0, 1, 0, n]; let dx = x !== 0 ? x / 50 : 1 / 50; a = b = x; fb = fa; while ((fa > 0) === (fb > 0)) { dx *= Math.SQRT2; a = x - dx; fa = F(a); if (!Number.isFinite(fa) || !Number.isFinite(a)) return [NaN, NaN, fa === fa ? -6 : -3, it, n, a]; if ((fa > 0) !== (fb > 0)) break; b = x + dx; fb = F(b); if (!Number.isFinite(fb) || !Number.isFinite(b)) return [NaN, NaN, -3, it, n, b]; } }
  let c = b, fc = fb, d = 0, e = 0;
  while (fb !== 0 && a !== b) { if ((fb > 0) === (fc > 0)) { c = a; fc = fa; d = b - a; e = d; } if (Math.abs(fc) < Math.abs(fb)) { a = b; b = c; c = a; fa = fb; fb = fc; fc = fa; }
    const m = 0.5 * (c - b), tl = 2 * tol * Math.max(Math.abs(b), 1); if (Math.abs(m) <= tl || fb === 0) break;
    if (Math.abs(e) < tl || Math.abs(fa) <= Math.abs(fb)) { d = m; e = m; } else { let s = fb / fa, p, q; if (a === c) { p = 2 * m * s; q = 1 - s; } else { const u = fa / fc, r = fb / fc; p = s * (2 * m * u * (u - r) - (b - a) * (r - 1)); q = (u - 1) * (r - 1) * (s - 1); } if (p > 0) q = -q; else p = -p; if (2 * p < 3 * m * q - Math.abs(tl * q) && p < Math.abs(0.5 * e * q)) { e = d; d = p / q; } else { d = m; e = m; } }
    a = b; fa = fb; b = Math.abs(d) > tl ? b + d : b > c ? b - tl : b + tl; fb = F(b); it++; if (it > 500) break; }
  return [b, fb, 1, it, n];
}
function fminsearch(f, x0, tx = 1e-4, tf = 1e-4, mx = 200 * x0.length) {
  const n = x0.length; let V = [[x0.slice(), f(x0)]], ev = 1, it = 0; for (let j = 0; j < n; j++) { const y = x0.slice(); y[j] = y[j] !== 0 ? 1.05 * y[j] : 0.00025; V.push([y, f(y)]); ev++; } const so = () => V.sort((a, b) => a[1] - b[1]); so();
  while (ev < mx && it < mx) { if (Math.max(...V.slice(1).map(v => Math.abs(V[0][1] - v[1]))) <= tf && Math.max(...V.slice(1).map(v => Math.max(...v[0].map((x, i) => Math.abs(x - V[0][0][i]))))) <= tx) break; it++;
    const xb = x0.map((_, i) => V.slice(0, n).reduce((s, v) => s + v[0][i], 0) / n), w = V[n], P = t => { const y = xb.map((b, i) => (1 + t) * b - t * w[0][i]); ev++; return [y, f(y)]; }; const r = P(1);
    if (r[1] < V[0][1]) { const e = P(2); V[n] = e[1] < r[1] ? e : r; } else if (r[1] < V[n - 1][1]) V[n] = r; else { const c = r[1] < w[1] ? P(.5) : P(-.5); if (r[1] < w[1] ? c[1] <= r[1] : c[1] < w[1]) V[n] = c; else for (let j = 1; j <= n; j++) { const y = V[j][0].map((x, i) => V[0][0][i] + .5 * (x - V[0][0][i])); V[j] = [y, f(y)]; ev++; } } so(); }
  return [V[0][0], V[0][1], ev < mx ? 1 : 0, it, ev];
}
function fminbnd(f, a, b, tol = 1e-4) { const c = .5 * (3 - Math.sqrt(5)); let v = a + c * (b - a), w = v, x = v, d = 0, e = 0, fx = f(x), fv = fx, fw = fx, it = 0, ev = 1, m = .5 * (a + b), t1 = Math.sqrt(EPS) * Math.abs(x) + tol / 3, t2 = 2 * t1;
  while (Math.abs(x - m) > t2 - .5 * (b - a) && it < 500) { let g = true; if (Math.abs(e) > t1) { g = false; let r = (x - w) * (fx - fv), q = (x - v) * (fx - fw), p = (x - v) * q - (x - w) * r; q = 2 * (q - r); if (q > 0) p = -p; q = Math.abs(q); r = e; e = d; if (Math.abs(p) < Math.abs(.5 * q * r) && p > q * (a - x) && p < q * (b - x)) { d = p / q; const u = x + d; if (u - a < t2 || b - u < t2) d = t1 * ((m - x >= 0) ? 1 : -1); } else g = true; } if (g) { e = x >= m ? a - x : b - x; d = c * e; } const u = x + (d >= 0 ? 1 : -1) * Math.max(Math.abs(d), t1), fu = f(u); ev++; it++; if (fu <= fx) { if (u >= x) a = x; else b = x; v = w; fv = fw; w = x; fw = fx; x = u; fx = fu; } else { if (u < x) a = u; else b = u; if (fu <= fw || w === x) { v = w; fv = fw; w = u; fw = fu; } else if (fu <= fv || v === x || v === w) { v = u; fv = fu; } } m = .5 * (a + b); t1 = Math.sqrt(EPS) * Math.abs(x) + tol / 3; t2 = 2 * t1; } return [x, fx, 1, it, ev]; }

/* Mersenne-Twister: rand liefert nach rng(seed) dieselben Zahlen wie MATLAB */
class MT { constructor(s) { this.seed(s); } seed(s) { if (s === 0) s = 5489; this.m = new Uint32Array(624); this.m[0] = s >>> 0; for (let i = 1; i < 624; i++) { const p = this.m[i - 1] ^ (this.m[i - 1] >>> 30); this.m[i] = (Math.imul(1812433253, p) + i) >>> 0; } this.i = 624; }
  u32() { const m = this.m; if (this.i >= 624) { for (let k = 0; k < 624; k++) { const y = (m[k] & 0x80000000) | (m[(k + 1) % 624] & 0x7fffffff); m[k] = m[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0); } this.i = 0; } let y = m[this.i++]; y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18; return y >>> 0; }
  next() { const a = this.u32() >>> 5, b = this.u32() >>> 6; return (a * 67108864 + b) / 9007199254740992; } }

root.MNum = { EPS, toR, fromR, eye, T, mul, lu, fwd, bwd, solveLU, inv, norm1, rcond, qr, chol, eigSym, eigGen, pairUp, svd, solve, splineC, pchipC, makimaC, ppval, mkSpline, seg, quadgk, adSimpson, fzero, fminsearch, fminbnd, MT, cm, cd, csq };
if (typeof module !== 'undefined') module.exports = root.MNum;
})(typeof window !== 'undefined' ? window : globalThis);
