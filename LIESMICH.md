# Numerik mit MATLAB

Interaktives Lernprogramm zur Vorlesung Numerik 1. Zum Starten `index.html` doppelklicken. Es braucht weder Internet noch Installation; MATLAB-Code läuft direkt im Browser. Der Lernstand liegt im lokalen Speicher des Browsers.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html`, `css/style.css` | Seite und Gestaltung |
| `js/app.js`, `js/editor.js` | Navigation, Lektionen, Übungen, Labor, Training, Codefeld |
| `js/lektionen/teil1.js` bis `teil9.js` | die Lektionstexte |
| `js/widgets.js` | interaktive Grafiken |
| `js/training.js` | Rechenaufgaben mit Zufallszahlen, Verständnisfragen |
| `js/referenz.js` | Befehle, Formeln, deutsche Erklärungen zu Fehlermeldungen |
| `js/matlab-*.js`, `js/plot.js` | MATLAB-Nachbau und Grafikausgabe |
| `vendor/` | KaTeX (Formeln) und die Schrift Spline Sans, jeweils mit Lizenz |
| `tools/` | Prüfwerkzeuge |

## Lektionen ändern

Texte stehen in `L('kennung', 'Titel', 'Quelle', String.raw`…`)`. Im Text gilt:

- `‹x.^2›` ist Code, `$x^2$` eine Formel, `$$…$$` eine abgesetzte Formel, `**fett**`, `*kursiv*`, `### Überschrift`, Listen mit `- ` oder `1. `, Tabellen mit `|`.
- Bausteine beginnen mit `::: art` und enden mit `:::` in einer eigenen Zeile:
  - `::: code`: ausführbares Codefeld
  - `::: widget name`: interaktive Grafik aus `widgets.js`
  - `::: merke Titel`, ebenso `achtung`, `trick`, `folie`, `info`, `tabelle`: Kasten. `trick` erscheint auch auf der Seite „Abkürzungen“, `folie` auf „Hinweise zu den Folien“.
  - `::: quiz`: Frage, dann `- falsch`, `+ richtig`, `= Erklärung`
  - `::: aufgabe id|Titel`: Text, danach Abschnitte `--- start`, `--- loesung`, `--- test` (Zeilen `Ausdruck ## Meldung`), `--- tipp`, `--- verboten`, `--- plot`

## Prüfen

```
node tools/pruefe-aufgaben.js   # ohne MATLAB: Beispiele laufen, Lösungen bestehen die Tests
node tools/abgleich.js          # vergleicht jede Ausgabe mit dem echten MATLAB
```

`abgleich.js` erwartet MATLAB unter `/Applications/MATLAB_R2026b.app` und merkt sich die Ausgaben in `tools/referenz.json`; nur geänderter Code läuft erneut durch MATLAB, `--neu` rechnet alles neu.
