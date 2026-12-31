/* Hängt in index.html an jede CSS- und JS-Datei eine Kennung aus ihrem Inhalt (?v=…), damit Browser nach einem Update nicht die alte Datei aus dem Cache nehmen.
   node tools/version.js            aktualisieren
   node tools/version.js --pruefen  nur prüfen */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), ROOT = path.join(__dirname, '..'), F = path.join(ROOT, 'index.html');
const alt = fs.readFileSync(F, 'utf8'), neu = alt.replace(/(src|href)="((?:js|css|vendor)\/[^"?]+)(?:\?v=\w+)?"/g, (m, a, f) => `${a}="${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8)}"`);
if (alt === neu) console.log('Versionen aktuell'); else if (process.argv.includes('--pruefen')) { console.log('Versionen veraltet: node tools/version.js ausführen'); process.exitCode = 1; } else { fs.writeFileSync(F, neu); console.log('Versionen aktualisiert'); }
