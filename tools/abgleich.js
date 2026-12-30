/* Abgleich Browser-Interpreter <-> echtes MATLAB.
   node tools/abgleich.js            alle Codebeispiele und Lösungen der Lektionen
   node tools/abgleich.js datei.m    Schnipsel aus einer Datei, getrennt durch %%% */
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'), JS = f => path.join(ROOT, 'js', f);
for (const f of ['matlab-core', 'matlab-num', 'matlab-run', 'matlab-lib']) require(JS(f + '.js'));
const { Interp } = globalThis.MRun;
const ML = process.env.MATLAB || fs.readdirSync('/Applications').filter(d => /^MATLAB_/.test(d)).map(d => `/Applications/${d}/bin/matlab`).pop();
let S = [];
if (process.argv[2] && process.argv[2] !== '--neu') S = fs.readFileSync(process.argv[2], 'utf8').split(/^%%%.*\n/m).filter(s => s.trim()).map((c, i) => ({ id: 's' + (i + 1), code: c }));
else S = require('./sammeln.js')();
const runJS = code => { let o = ''; const I = new Interp({ out: (s, k) => { if (k !== 'clc') o += s; }, limit: 60000 }); const r = I.run(code); return o + (r.ok ? '' : '\nFEHLER: ' + r.message); };
const norm = s => s.replace(/\u001b\[[\d;?]*[a-zA-Z]/g, '').replace(/[\[\]]\u0008/g, '').replace(/<a href[^>]*>|<\/a>/g, '').replace(/(Warning: [^\n]*(?:\n(?!\s*\n|>)[^\n]*)*)/g, w => w.replace(/may be\ninaccurate/, 'may be inaccurate')).split('\n').map(l => l.trimEnd()).filter(l => l && !/^\s*>? ?In [\w/]+/.test(l) && !/Elapsed time|Zeit/.test(l));
const same = (a, b) => { if (a === b) return true; const re = /[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/gi, A = a.match(re) || [], B = b.match(re) || []; if (A.length !== B.length || a.replace(re, '#').replace(/\s+/g, ' ') !== b.replace(re, '#').replace(/\s+/g, ' ')) return false; return A.every((x, i) => { x = +x; const y = +B[i]; return x === y || Math.abs(x - y) <= 2e-4 * Math.max(Math.abs(x), Math.abs(y)) || (Math.abs(x) < 1e-12 && Math.abs(y) < 1e-12); }); };
/* MATLAB-Ausgaben werden je Codestück gemerkt (Schlüssel: Code + MATLAB-Version), nur Neues läuft durch MATLAB. --neu erzwingt alles. */
const crypto = require('crypto'), CF = path.join(__dirname, 'referenz.json'), REF = !process.argv.includes('--neu') && fs.existsSync(CF) ? JSON.parse(fs.readFileSync(CF, 'utf8')) : {}; const key = s => crypto.createHash('sha1').update(ML + s.code).digest('hex').slice(0, 16);
const ALLE = S; S = ALLE.filter(s => REF[key(s)] === undefined);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'abgl-')); S.forEach((s, i) => fs.writeFileSync(path.join(tmp, `snip_${i}.m`), s.code + '\n'));
fs.writeFileSync(path.join(tmp, 'laufe.m'), `function laufe(a,s,b)
set(0,'DefaultFigureVisible','off'); format compact
for k=a:s:b
  format short; format compact
  o=eins(k); f=fopen(sprintf('out_%d.txt',k),'w'); fwrite(f,unicode2native(o,'UTF-8')); fclose(f); close all
end
end
function o__=eins(k__)
  rng(0); clear global
  try, o__=evalc(sprintf('snip_%d',k__)); catch e__, o__=['FEHLER: ' e__.message]; end
end`);
const K = Math.min(4, S.length), t0 = Date.now();
Promise.all(Array.from({ length: K }, (_, q) => new Promise(ok => { const p = spawn(ML, ['-batch', `cd('${tmp}'); laufe(${q},${K},${S.length - 1})`]); let e = ''; p.stderr.on('data', d => e += d); p.stdout.on('data', d => e += d); p.on('close', () => { if (e.trim()) console.log(e.trim().slice(0, 1500)); ok(); }); }))).then(() => {
  let bad = 0; S.forEach((s, i) => { const f = path.join(tmp, `out_${i}.txt`); if (fs.existsSync(f)) REF[key(s)] = fs.readFileSync(f, 'utf8'); });
  if (!process.argv[2] || process.argv[2] === '--neu') { const nur = {}; ALLE.forEach(s => { if (REF[key(s)] !== undefined) nur[key(s)] = REF[key(s)]; }); fs.writeFileSync(CF, JSON.stringify(nur, null, 1)); }
  ALLE.forEach(s => { const m = norm(REF[key(s)] !== undefined ? REF[key(s)] : '(keine Ausgabe)'), j = norm(runJS(s.code)); let d = -1; for (let k = 0; k < Math.max(m.length, j.length); k++) if (m[k] === undefined || j[k] === undefined || !same(m[k], j[k])) { d = k; break; } if (s.lose && d >= 0 && !m.some(l => /^FEHLER/.test(l)) && !j.some(l => /^FEHLER/.test(l))) return; if (d >= 0) { bad++; console.log(`\n### ${s.id} Zeile ${d + 1}\n  MATLAB : ${(m.slice(d, d + 3)).join('\n           ')}\n  Browser: ${(j.slice(d, d + 3)).join('\n           ')}`); } });
  console.log(`\n${ALLE.length} Schnipsel (${S.length} neu in MATLAB gerechnet), ${bad} Abweichungen, ${((Date.now() - t0) / 1000).toFixed(0)} s`); fs.rmSync(tmp, { recursive: true });
});
