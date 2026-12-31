# Numerik mit MATLAB

Interaktives Lernprogramm zur Vorlesung Numerik 1. Läuft komplett im Browser, ohne Installation und ohne MATLAB.

**[Tutorial starten](https://cl1nu5.github.io/Interactive-Numerical-Analysis-1-Tutorial/)**

[![Das Labor: links MATLAB-Code zum Newton-Verfahren, rechts Ausgabe und Plot](docs/screenshot.png)](https://cl1nu5.github.io/Interactive-Numerical-Analysis-1-Tutorial/)

## Was drin ist

- **34 Lektionen** von MATLAB-Grundlagen über Interpolation und Integration bis zu nichtlinearen Gleichungen
- **Codefelder**, die du direkt ändern und ausführen kannst, mit Autovervollständigung und Parameterhinweisen
- **Übungen** mit automatischer Prüfung
- **Prüfungstraining** mit Zufallszahlen und Verständnisfragen
- **Labor** zum freien Ausprobieren, mit Plots und Workspace
- **Nachschlagen**: Befehle, Formelsammlung, Abkürzungen

## Gut zu wissen

- Der Code läuft in einem MATLAB-Nachbau mit rund 400 Funktionen. Für Toolboxen oder sehr große Matrizen brauchst du das echte MATLAB.
- Dein Lernstand bleibt im Browser auf deinem Gerät. Er wird nicht synchronisiert.
- Offline geht auch: Repo herunterladen und `index.html` doppelklicken.

## Entwicklung

### Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html`, `css/style.css` | Seite und Gestaltung |
| `js/app.js`, `js/editor.js` | Navigation, Lektionen, Übungen, Labor, Training, Codefeld |
| `js/lektionen/teil1.js` bis `teil9.js` | die Lektionstexte |
| `js/vorschlag.js`, `js/signaturen.js` | Autovervollständigung, Klammerpaare und Parameterhinweise; Parameter je Funktion |
| `js/widgets.js` | interaktive Grafiken |
| `js/training.js` | Rechenaufgaben mit Zufallszahlen, Verständnisfragen |
| `js/referenz.js` | Befehle, Formeln, deutsche Erklärungen zu Fehlermeldungen |
| `js/matlab-*.js`, `js/plot.js` | MATLAB-Nachbau und Grafikausgabe |
| `vendor/` | KaTeX (Formeln) und die Schrift Spline Sans, jeweils mit Lizenz |
| `tools/` | Prüfwerkzeuge |
| `docs/` | Screenshot für diese README |

### Lektionen ändern

Texte stehen in `L('kennung', 'Titel', 'Quelle', String.raw`…`)`. Im Text gilt:

- `‹x.^2›` ist Code, `$x^2$` eine Formel, `$$…$$` eine abgesetzte Formel, `**fett**`, `*kursiv*`, `### Überschrift`, Listen mit `- ` oder `1. `, Tabellen mit `|`.
- `[[l-lu]]` verweist auf eine Lektion (angezeigt als „Lektion 6.1“), `[[l-lu|eigener Text]]` mit eigenem Text.
- Die Liste „Befehle in dieser Lektion“ entsteht automatisch. Die Erklärungen kommen aus `js/signaturen.js` und `js/referenz.js`.
- Bausteine beginnen mit `::: art` und enden mit `:::` in einer eigenen Zeile:
  - `::: code`: ausführbares Codefeld
  - `::: widget name`: interaktive Grafik aus `widgets.js`
  - `::: merke Titel`, ebenso `achtung`, `trick`, `folie`, `info`, `tabelle`: Kasten. `trick` erscheint auch auf der Seite „Abkürzungen“, `folie` auf „Hinweise zu den Folien“.
  - `::: quiz`: Frage, dann `- falsch`, `+ richtig`, `= Erklärung`
  - `::: aufgabe id|Titel`: Text, danach Abschnitte `--- start`, `--- loesung`, `--- test` (Zeilen `Ausdruck ## Meldung`), `--- tipp`, `--- verboten`, `--- plot`

### Veröffentlichen

Vor jedem Commit `node tools/version.js` ausführen. Sonst zeigen Browser nach dem Update womöglich noch alte Dateien aus dem Cache.

### Prüfen

```
node tools/pruefe-aufgaben.js   # ohne MATLAB: Beispiele laufen, Lösungen bestehen die Tests, Befehle sind erklärt, Verweise stimmen
node tools/abgleich.js          # vergleicht jede Ausgabe mit dem echten MATLAB
```

`abgleich.js` erwartet MATLAB unter `/Applications/MATLAB_R2026b.app` und merkt sich die Ausgaben in `tools/referenz.json`; nur geänderter Code läuft erneut durch MATLAB, `--neu` rechnet alles neu.
