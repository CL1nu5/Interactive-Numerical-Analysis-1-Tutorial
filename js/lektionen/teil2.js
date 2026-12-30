K(2, 'Fehleranalyse und Stabilität', 'Gleitpunktzahlen, Auslöschung, Kondition', [
L('f-gleitpunkt', 'Fehlerarten und Gleitpunktzahlen', 'Teil 2, Folien 8–19', String.raw`
Jedes numerische Ergebnis ist fehlerhaft. Entscheidend ist, woher der Fehler kommt, denn davon hängt ab, was du tun kannst.
| Fehlerart | Ursache | Beispiel | Was tun? |
|---|---|---|---|
| Modellfehler | Vereinfachung der Wirklichkeit | Luftwiderstand weggelassen | besseres Modell (nicht Thema der Numerik) |
| Eingabefehler | ungenaue Daten, Messung | $g \approx 9.81$ | Einfluss über die Kondition abschätzen ([[f-kondition]]) |
| Verfahrensfehler | unendlich → endlich, kontinuierlich → diskret, nichtlinear → linear | Taylorreihe nach endlich vielen Summanden abgebrochen, Trapezregel ([[q-trapez]]) | feiner rechnen, höhere Ordnung ([[d-ordnung]]) |
| Rundungsfehler | endlich viele Stellen | $0.1+0.2\neq 0.3$ | Rechenweg umformen |
### So speichert der Rechner Zahlen
Eine Gleitpunktzahl hat die Form $M=\pm\, m\cdot b^{E}$ mit Mantisse $m$, Basis $b=2$ und Exponent $E$. Beim Datentyp ‹double› (64 Bit) gibt es 1 Bit fürs Vorzeichen, 11 für den Exponenten und 52 für die Mantisse. Bei ‹single› (32 Bit) sind es 1, 8 und 23. Die Mantisse enthält die Ziffern und bestimmt damit die Genauigkeit, der Exponent verschiebt das Komma und bestimmt die Größe. 52 Bit reichen für rund 16 Dezimalstellen, 23 Bit für rund 7.
::: widget gleitpunkt
:::
::: code
0.1 + 0.2 == 0.3
fprintf('%.20f\n', 0.1+0.2, 0.3)
abs((0.1+0.2) - 0.3) < 1e-12     % so vergleicht man Kommazahlen
:::
::: achtung Nie ‹==› bei Kommazahlen
Vergleiche immer mit einer Toleranz: ‹abs(a-b) < tol›. Ein ‹while x ~= 1› mit Schrittweite 0.1 läuft womöglich nie aus.
:::
### Absoluter und relativer Fehler
$x$ ist der exakte Wert, $\tilde x$ die Näherung.
$$\text{absolut: } |x-\tilde x| \qquad \text{relativ: } \frac{|x-\tilde x|}{|x|}\quad (x\neq 0)$$
Der relative Fehler setzt die Abweichung ins Verhältnis: 1 cm daneben ist bei einem Tisch viel, bei einer Autobahn nichts.
### Maschinengenauigkeit und ‹eps›
Mit endlich vielen Stellen kann der Rechner nicht jede Zahl speichern. Zwischen zwei benachbarten Gleitpunktzahlen klafft eine Lücke, und alles dazwischen wird auf einen der beiden Nachbarn gerundet. Die Lücke direkt hinter der 1 ist $2^{-52}\approx2.2\cdot10^{-16}$ breit. Genau diesen Wert liefert die eingebaute Konstante ‹eps› (von *epsilon*).

Die **Maschinengenauigkeit** $\varepsilon$ ist die obere Schranke für den relativen Fehler, der beim Runden einer Zahl entsteht. Laut Folie 19 gilt $\varepsilon=b^{-n}$ mit der Mantissenlänge $n$. Praktisch heißt das: Ein relativer Fehler um $10^{-16}$ ist das Beste, was du mit ‹double› erwarten kannst. ‹eps› ist deshalb der Maßstab, ob ein Fehler „nur Rundung“ ist.
::: code
eps                   % Abstand von 1 zur nächsten double-Zahl: 2^-52
eps == 2^-52
1 + eps/2 == 1        % 1 = wahr: eps/2 geht beim Runden verloren
eps(1e10)             % der Abstand wächst mit der Größe der Zahl
eps('single')         % viel größer, denn single hat weniger Stellen
realmax, realmin      % größte und kleinste normale double-Zahl
:::
::: folie $2^{-52}$ oder $2^{-53}$?
Gespeichert werden 52 Bit, die führende 1 kommt gratis dazu. Je nach Zählweise ist $n=52$ oder $n=53$. MATLABs ‹eps› ist $2^{-52}\approx 2.2\cdot10^{-16}$, der größte relative Rundungsfehler ist die Hälfte davon, $2^{-53}\approx 1.1\cdot10^{-16}$. In Teil 4 (Folie 15, hier [[d-h]]) wird mit $1.1\cdot10^{-16}$ gerechnet. Die Größenordnung $10^{-16}$ genügt fast immer.
:::
### Gültige Stellen ablesen
Der relative Fehler verrät die gültigen Stellen: $10^{-k}$ bedeutet etwa $k$ richtige Ziffern.
::: aufgabe relfehler|Zwei Näherungen vergleichen
Für $\pi$ gibt es die Näherungen $\frac{22}{7}$ und $\frac{355}{113}$. Berechne die relativen Fehler ‹r1› und ‹r2› sowie in ‹faktor›, um wie viel genauer die zweite ist.
--- start
r1 =
r2 =
faktor =
--- loesung
r1 = abs(pi - 22/7)/pi
r2 = abs(pi - 355/113)/pi
faktor = r1/r2
--- test
abs(r1-abs(pi-22/7)/pi)<1e-12 ## r1 stimmt
abs(r2-abs(pi-355/113)/pi)<1e-14 ## r2 stimmt
abs(faktor/4739.9-1)<1e-3 ## faktor stimmt
--- tipp
Relativer Fehler: Abweichung geteilt durch den exakten Wert, alles im Betrag.
:::
::: quiz
Du ersetzt ein Integral durch die Trapezsumme. Welcher Fehler entsteht dabei?
- Rundungsfehler
- Modellfehler
+ Verfahrensfehler
- Eingabefehler
= Kontinuierlich wird durch diskret ersetzt. Dieser Fehler wäre auch bei exakter Rechnung da und heißt auch Diskretisierungsfehler.
:::
`),
L('f-ausloeschung', 'Auslöschung', 'Teil 2, Folien 17–18 und 24', String.raw`
Subtrahierst du zwei fast gleiche Zahlen, heben sich die führenden, *richtigen* Ziffern weg. Übrig bleiben die hinteren, gerundeten Stellen.
$$2.315432\cdot10^3-2.315408\cdot10^3 = 0.000024\cdot10^3=2.400000\cdot10^{-2}$$
Von sieben Stellen tragen nur noch zwei Information. Die aufgefüllten Nullen sehen genau aus, sind es aber nicht.
### Das Folienbeispiel
Für $f(x)=x\left(\sqrt{x+1}-\sqrt{x}\right)$ und großes $x$ stehen in der Klammer zwei fast gleiche Zahlen. Erweitern mit der Summe beseitigt die Differenz:
$$x\left(\sqrt{x+1}-\sqrt{x}\right)=\frac{x}{\sqrt{x+1}+\sqrt{x}}$$
::: widget ausloeschung
:::
::: code
f = @(x) x.*(sqrt(x+1) - sqrt(x));
g = @(x) x./(sqrt(x+1) + sqrt(x));
fprintf('%8s %22s %22s\n','x','direkt','umgeformt')
for x = 10.^(0:3:15)
    fprintf('%8.0e %22.10f %22.10f\n', x, f(x), g(x));
end
:::
### Rezepte gegen Auslöschung
| Ausdruck | Besser |
|---|---|
| $\sqrt{x+1}-\sqrt{x}$, $x$ groß | $\dfrac{1}{\sqrt{x+1}+\sqrt{x}}$ |
| $1-\cos x$, $x$ klein | $2\sin^2\frac{x}{2}$ |
| $e^x-1$, $x$ klein | ‹expm1(x)› |
| $\ln(1+x)$, $x$ klein | ‹log1p(x)› |
| $\frac{1}{x}-\frac{1}{x+1}$ | $\dfrac{1}{x(x+1)}$ |
| $a^2-b^2$, $a\approx b$ | $(a-b)(a+b)$ |
| $x-\sin x$, $x$ klein | Taylor: $\frac{x^3}{6}-\frac{x^5}{120}+\dots$ |
::: trick ‹expm1› und ‹log1p›
Diese beiden Funktionen gibt es nur wegen der Auslöschung. ‹expm1(1e-15)› liefert alle Stellen richtig, ‹exp(1e-15)-1› weicht um 11 % ab.
:::
### Kleine Summanden zuerst
Beim Addieren einer großen und einer kleinen Zahl verschwinden die hinteren Stellen der kleinen. Summiere deshalb von klein nach groß. Das Beispiel rechnet mit ‹single› (rund 7 Stellen, siehe [[f-gleitpunkt]]), damit der Effekt schnell sichtbar wird.
::: code
k = single(1:1e5);
s1 = single(0); for i = 1:1e5,    s1 = s1 + 1/k(i)^2; end    % groß zuerst
s2 = single(0); for i = 1e5:-1:1, s2 = s2 + 1/k(i)^2; end    % klein zuerst
exakt = sum(1./(1:1e5).^2);
fprintf('groß zuerst:  Fehler %.1e\nklein zuerst: Fehler %.1e\n', abs(s1-exakt), abs(s2-exakt))
:::
::: aufgabe pq|Quadratische Gleichung retten
$x^2-10^8x+1=0$ hat eine sehr kleine Lösung. Die Mitternachtsformel liefert sie wegen Auslöschung falsch. Berechne die große Lösung ‹x1› normal und die kleine ‹x2› über den Satz von Vieta: $x_1\cdot x_2=c$.
--- start
p = -1e8; c = 1;
x1 = (-p + sqrt(p^2 - 4*c))/2;
x2 = (-p - sqrt(p^2 - 4*c))/2     % Auslöschung!
--- loesung
p = -1e8; c = 1;
x1 = (-p + sqrt(p^2 - 4*c))/2;
x2 = c/x1
--- test
abs(x1/1e8-1)<1e-12 ## x1 stimmt
abs(x2*1e8-1)<1e-12 ## x2 hat alle Stellen
--- tipp
Aus $x_1 x_2=c$ folgt $x_2=c/x_1$. Eine Division löscht nichts aus.
:::
::: aufgabe cosm|Auslöschung bei kleinem x
Für $x=10^{-8}$ ist $h(x)=\frac{1-\cos x}{x^2}\approx\frac12$. Direkt gerechnet kommt 0 heraus. Forme um und speichere den richtigen Wert in ‹h›.
--- start
x = 1e-8;
h = (1 - cos(x))/x^2
--- loesung
x = 1e-8;
h = 2*sin(x/2)^2/x^2
--- test
abs(h-0.5)<1e-10 ## h ist 0.5
--- verboten
cos
--- tipp
Es gilt $1-\cos x=2\sin^2\frac{x}{2}$.
:::
`),
L('f-kondition', 'Kondition und Stabilität', 'Teil 2, Folien 20–25', String.raw`
Diese beiden Begriffe werden gern verwechselt und gern geprüft. Vorher kommt eine Grundfrage: Ist das Problem überhaupt **gut gestellt**? Das heißt, es gibt genau eine Lösung und sie hängt stetig von den Eingabedaten ab (kleine Änderung, kleine Wirkung ohne Sprung). Erst dann lohnt sich die Frage nach der Kondition.
| | Kondition | Stabilität |
|---|---|---|
| Eigenschaft von | dem **Problem** | dem **Verfahren** (Algorithmus) |
| Frage | Wie stark ändern Eingabefehler das exakte Ergebnis? | Verstärkt der Rechenweg die Fehler zusätzlich? |
| Rundungsfehler | werden nicht betrachtet | sind der Kern |
| Verbessern durch | Problem umformulieren (Modell) | anderen Algorithmus wählen |
### Konditionszahl einer Funktion
$$\kappa=\left|\frac{f'(x)}{f(x)}\cdot x\right|$$
$\kappa$ ist der Verstärkungsfaktor: relativer Fehler im Ergebnis ≈ $\kappa\,\cdot$ relativer Fehler der Eingabe. Unter 10 gilt ein Problem als gut konditioniert, bei $\kappa\gg1$ (viel größer als 1) als schlecht. Für Gleichungssysteme gibt es eine eigene Konditionszahl, siehe [[l-kondition]].
::: widget kondition
:::
::: code
% f(x) = tan(x) in der Nähe von pi/2, fs ist die Ableitung f'
f = @tan; fs = @(x) 1 + tan(x)^2;
kappa = @(x) abs(fs(x)/f(x)*x);
for x = [1 1.5 1.57]
    rel = abs(f(x*(1+1e-6)) - f(x))/abs(f(x));    % Eingabe um 1e-6 stören
    fprintf('x = %.2f: kappa = %8.1f, gemessen %8.1f\n', x, kappa(x), rel/1e-6);
end
:::
::: merke Faustregel
Jede Zehnerpotenz in $\kappa$ kostet eine gültige Stelle. Bei $\kappa=10^6$ bleiben von 16 Stellen etwa 10.
:::
### Stabilität an einem Beispiel
Das Problem „$f(x)=x(\sqrt{x+1}-\sqrt{x})$ für großes $x$“ ist gut konditioniert ($\kappa\approx\frac12$). Trotzdem liefert die direkte Rechnung falsche Stellen. Also ist nicht das Problem schuld, sondern der Algorithmus: Er ist **instabil**. Die umgeformte Variante ist **stabil**. Zum Vergleich steht im Beispiel ‹eps›, die Größe eines einzelnen Rundungsfehlers ([[f-gleitpunkt]]).
::: code
x = 1e12;
direkt = x*(sqrt(x+1)-sqrt(x));
stabil = x/(sqrt(x+1)+sqrt(x));
rel = abs(direkt-stabil)/stabil;
fprintf('relativer Fehler %.1e, eps ist %.1e: Verstärkung etwa %.0e\n', rel, eps, rel/eps)
:::
::: info Vorgehen in der Klausur
1. $\kappa$ berechnen.
2. Ist $\kappa$ klein, aber das Ergebnis schlecht? Dann ist das Verfahren instabil: Auslöschung suchen und umformen.
3. Ist $\kappa$ groß? Dann hilft kein anderer Algorithmus, nur Schadensbegrenzung: genauere Daten, höhere Rechengenauigkeit oder ein umformuliertes Problem.
:::
::: aufgabe kappa|Konditionszahl berechnen
Berechne die Kondition von $f(x)=\ln x$ an der Stelle $x=1.01$ als Zahl ‹k›. Wie viele gültige Stellen gehen etwa verloren? Speichere die ganze Zahl in ‹stellen› (zur nächsten ganzen Zehnerpotenz gerundet). Achtung: ‹log› ist in MATLAB der natürliche Logarithmus $\ln$, der Zehnerlogarithmus heißt ‹log10›.
--- start
x = 1.01;
k =
stellen =
--- loesung
x = 1.01;
k = abs((1/x)/log(x)*x)
stellen = round(log10(k))
--- test
abs(k-1/log(1.01))<1e-9 ## k stimmt
stellen==2 ## etwa zwei Stellen
--- tipp
$f'(x)=\frac1x$, also $\kappa=\left|\frac{1}{\ln x}\right|$.
Der Logarithmus zur Basis $e$ heißt in MATLAB ‹log›, zur Basis 10 ‹log10›.
:::
::: quiz
Ein Problem hat $\kappa=2$, dein Programm liefert aber nur 3 richtige Stellen. Was ist los?
- Das Problem ist schlecht konditioniert.
+ Der Algorithmus ist instabil.
- Die Eingabedaten waren zu ungenau, sonst nichts.
= Bei $\kappa=2$ dürften kaum Stellen verloren gehen. Der Verlust entsteht im Rechenweg.
:::
::: quiz
Was bedeutet „gut gestellt“?
- Die Konditionszahl ist kleiner als 10.
+ Es gibt genau eine Lösung und sie hängt stetig von den Eingabedaten ab.
- Das Verfahren konvergiert für jeden Startwert.
= Die Kondition untersucht man erst danach, bei gut gestellten Problemen.
:::
`)]);
