/* Format: siehe README.md. ‹x› = Code im Text, $x$ = Formel, ::: art … ::: = Baustein */
K(1, 'MATLAB-Grundlagen', 'Rechnen, Matrizen, Schleifen, Funktionen, Plots', [
L('m-start', 'Rechnen und Variablen', 'Teil 1, Folien 9–14', String.raw`
MATLAB steht für *Matrix Laboratory*. Du tippst einen Befehl, MATLAB rechnet ihn numerisch aus. Alle grauen Felder auf dieser Seite sind echte Editoren: Code ändern, ausführen, Ergebnis ansehen.
::: code
3 + 4*2          % ohne Zuweisung landet das Ergebnis in ans
x = 5;           % Semikolon: Ausgabe unterdrücken
y = x^2 - 1      % ohne Semikolon: Ergebnis wird angezeigt
z = sqrt(y) + sin(pi/2)
:::
Diese Regeln decken das meiste ab:
- ‹%› beginnt einen Kommentar, ‹...› am Zeilenende setzt den Befehl in der nächsten Zeile fort.
- Namen beginnen mit einem Buchstaben. Groß- und Kleinschreibung zählt: ‹Fehler› und ‹fehler› sind zwei Variablen.
- Dezimalzahlen brauchen einen Punkt. ‹1,5› sind zwei Befehle: ‹1› und ‹5›.
- Zehnerpotenzen schreibst du mit ‹e›: ‹1e-12› ist $10^{-12}$, ‹2.5e3› ist 2500. Mit der Eulerschen Zahl hat das nichts zu tun, die bekommst du mit ‹exp(1)›.
- ‹sqrt› ist die Wurzel, ‹sin› der Sinus im Bogenmaß, ‹pi› die Kreiszahl.
- Oben in jeder Lektion klappst du unter „Befehle in dieser Lektion“ alle Befehle mit Erklärung auf.
### Anzeige ist nicht Genauigkeit
MATLAB rechnet immer mit rund 16 gültigen Stellen, zeigt aber nur 5 davon. ‹format› ändert ausschließlich die Anzeige.
::: code
x = 2/3
format long
x
format short e
x
format rat       % als Bruch: praktisch beim Kontrollieren von Handrechnungen
x
:::
::: trick Bruchanzeige für Handrechnungen
Klausuraufgaben gehen oft mit Brüchen auf. Stell zum Kontrollieren ‹format rat› ein, dann steht ‹2/3› statt ‹0.6667› da. Zurück geht es mit ‹format short›.
:::
### Eingebaute Namen nicht überschreiben
Die Zuweisung ‹sin = 1› ist erlaubt und macht die Sinusfunktion unbrauchbar, bis du die Variable löschst.
::: code
sin = 1;
exist('sin')     % 1 = es gibt eine Variable mit diesem Namen
clear sin
exist('sin')     % 5 = eingebaute Funktion
sin(pi/6)
:::
| Befehl | Wirkung |
|---|---|
| ‹clc› | Command Window leeren (das Fenster, in dem du Befehle eintippst) |
| ‹clear› / ‹clear x› | alle Variablen / nur x löschen |
| ‹close all› | alle Grafikfenster schließen |
| ‹whos› | Variablen mit Größe und Typ auflisten |
| ‹help norm› | Kurzhilfe im Command Window, ‹doc norm› öffnet die ganze Seite |
| ‹exist name› | prüfen, ob ein Name schon vergeben ist |
::: aufgabe kreis|Kegelvolumen
Ein Kegel hat den Radius $r=3$ und die Höhe $h=7$. Berechne sein Volumen $V=\frac{1}{3}\pi r^2 h$ in der Variablen ‹V› und runde es in ‹Vr› auf zwei Nachkommastellen.

**Runden:** ‹round(x)› rundet auf eine ganze Zahl, ‹round(x,2)› auf zwei Nachkommastellen. ‹round(3.14159,2)› ergibt zum Beispiel 3.14. Anders als ‹format› ändert das den Wert selbst.
--- start
r = 3;
h = 7;
V =
--- loesung
r = 3;
h = 7;
V = 1/3*pi*r^2*h
Vr = round(V,2)
--- test
abs(V-21*pi)<1e-9 ## V hat den richtigen Wert
abs(Vr-65.97)<1e-9 ## Vr ist auf zwei Stellen gerundet
--- tipp
Potenzen schreibst du mit ‹^›, das Malzeichen ‹*› darf nie fehlen.
Runden auf zwei Stellen: ‹round(V,2)›.
:::
::: quiz
Was macht ‹format long›?
- MATLAB rechnet ab jetzt mit mehr Stellen.
+ MATLAB zeigt mehr Stellen an, rechnet aber wie vorher.
- MATLAB speichert Variablen als ‹single›.
= ‹format› betrifft nur die Ausgabe. Gerechnet wird immer in ‹double› (rund 16 Stellen), solange du keinen anderen Typ wie ‹single› (rund 7 Stellen) wählst. Mehr dazu in [[f-gleitpunkt]].
:::
`),
L('m-matrix', 'Vektoren und Matrizen', 'Teil 1, Folie 11 (Vektoren_Matrizen.m)', String.raw`
In MATLAB ist alles eine Matrix, auch eine einzelne Zahl. Wer Matrizen flüssig erzeugt und indiziert, schreibt die meisten Numerik-Verfahren in wenigen Zeilen.
::: code
a = [1 2 3]          % Zeilenvektor: Leerzeichen oder Komma
b = [4; 5; 6]        % Spaltenvektor: Semikolon beginnt eine neue Zeile
A = [1 2; 3 4]
b'                   % Apostroph transponiert
:::
### Vektoren erzeugen, ohne sie abzutippen
::: code
x = 0:0.25:1         % Start:Schrittweite:Ende
t = linspace(0,1,5)  % 5 Punkte, Ende garantiert dabei
E = eye(2)           % Einheitsmatrix
N = zeros(2,3)       % 2x3-Matrix aus Nullen, ones(2,3) nimmt Einsen
D = diag([1 2 3])    % Diagonalmatrix
:::
::: merke ‹a:h:b› oder ‹linspace›?
Kennst du die Schrittweite $h$, nimm ‹a:h:b›. Kennst du die Anzahl der Punkte, nimm ‹linspace(a,b,n)›. Für $n$ Teilintervalle brauchst du $n+1$ Punkte, also ‹linspace(a,b,n+1)›.
:::
### Zugriff auf Elemente
Der erste Index ist 1, nicht 0. In den Formeln der Vorlesung beginnt die Zählung bei $x_0$: Beim Programmieren wird daraus ‹x(1)›. Diese Verschiebung ist die häufigste Fehlerquelle.

Wie groß etwas ist, sagen dir ‹numel(x)› (Anzahl der Elemente) und ‹size(A)› (Zeilen und Spalten). ‹ones(m,n)› liefert eine Matrix aus Einsen.
::: code
A = magic(4)         % magisches Quadrat, hier nur als Beispielmatrix
A(2,3)               % Zeile 2, Spalte 3
A(2,:)               % ganze Zeile 2
A(:,end)             % letzte Spalte
A(1:2,[1 4])         % Zeilen 1-2, Spalten 1 und 4
A(A>12)'             % alle Elemente größer als 12
:::
::: code
x = [5 6 7];
x(end+1) = 8         % anhängen
x(2) = []            % Element löschen
x([1 end]) = x([end 1])   % zwei Elemente tauschen, ohne Hilfsvariable
:::
### Mit Punkt oder ohne?
‹*›, ‹/› und ‹^› sind Matrixoperationen. Mit Punkt davor (‹.*›, ‹./›, ‹.^›) rechnet MATLAB Element für Element. Bei ‹+› und ‹-› gibt es keinen Unterschied.
::: code
A = [1 2; 3 4];
A*A                  % Matrixprodukt
A.*A                 % jedes Element quadriert
u = [1 2 3]; v = [4 5 6];
u*v'                 % Skalarprodukt (Zahl)
u'*v                 % dyadisches Produkt (3x3-Matrix)
:::
::: achtung Typische Fehlermeldung
‹u*v› mit zwei Zeilenvektoren liefert „Incorrect dimensions for matrix multiplication“. Frag dich dann: Wollte ich elementweise rechnen (Punkt fehlt) oder ein Skalarprodukt (‹'› fehlt)?
:::
::: aufgabe vektor|Funktionswerte ohne Schleife
Erzeuge einen Vektor ‹x› mit 11 gleichmäßig verteilten Punkten in $[0,2]$ und berechne dazu ‹y› mit $y=x^2\,e^{-x}$. Speichere in ‹s› die Summe aller $y$-Werte, die größer als 0.3 sind. $e^x$ heißt in MATLAB ‹exp(x)›, aufsummiert wird mit ‹sum›.
--- start
x =
y =
s =
--- loesung
x = linspace(0,2,11);
y = x.^2.*exp(-x);
s = sum(y(y>0.3))
--- test
numel(x)==11 && abs(x(end)-2)<1e-12 ## x hat 11 Punkte von 0 bis 2
norm(y(:)-x(:).^2.*exp(-x(:)))<1e-10 ## y ist elementweise richtig berechnet
abs(s-sum(y(y>0.3)))<1e-10 ## s summiert nur Werte über 0.3
--- tipp
Zwischen ‹x.^2› und ‹exp(-x)› stehen zwei Vektoren, also ‹.*›.
‹y>0.3› liefert einen logischen Vektor. Damit kannst du ‹y› direkt indizieren: ‹y(y>0.3)›.
:::
::: aufgabe tridiag|Tridiagonalmatrix
Bei Splines ([[i-spline]]) taucht immer wieder eine Tridiagonalmatrix auf: Nur die Hauptdiagonale und die beiden Diagonalen direkt daneben sind besetzt. Erzeuge für ‹n = 5› die Matrix ‹A› mit 4 auf der Hauptdiagonale und 1 auf beiden Nebendiagonalen, ohne Schleife.
--- start
n = 5;
A =
--- loesung
n = 5;
A = 4*eye(n) + diag(ones(n-1,1),1) + diag(ones(n-1,1),-1)
--- test
isequal(size(A),[5 5]) ## A ist 5x5
isequal(diag(A),4*ones(5,1)) ## Hauptdiagonale stimmt
isequal(A,toeplitz([4 1 0 0 0])) ## Nebendiagonalen stimmen
--- tipp
‹diag(v,1)› legt ‹v› auf die erste obere Nebendiagonale, ‹diag(v,-1)› auf die untere.
Die Nebendiagonale ist um ein Element kürzer: ‹ones(n-1,1)›.
:::
`),
L('m-steuerung', 'Verzweigungen und Schleifen', 'Teil 1, Folie 11 (Kontrollstrukturen.m)', String.raw`
‹if›, ‹for› und ‹while› enden immer mit ‹end›. Klammern um die Bedingung sind nicht nötig. ‹disp› gibt einen Text oder Wert aus.
::: code
x = -3;
if x > 0
    disp('positiv')
elseif x == 0
    disp('null')
else
    disp('negativ')
end
:::
Vergleiche: ‹==›, ‹~=› (ungleich), ‹<›, ‹<=›. Logik: ‹&&› (und), ‹||› (oder), ‹~› (nicht). Ein einzelnes ‹=› ist eine Zuweisung. Das Ergebnis eines Vergleichs ist ein logischer Wert: ‹true› (angezeigt als 1) oder ‹false› (angezeigt als 0).
### for: Anzahl der Durchläufe steht fest
‹fprintf› gibt Text mit eingesetzten Zahlen aus: ‹%d› ist der Platz für eine ganze Zahl, ‹%.6f› für eine Kommazahl mit 6 Nachkommastellen, ‹\n› beginnt eine neue Zeile. Ausführlich in [[m-ausgabe]].
::: code
s = 0;
for k = 1:5
    s = s + 1/k^2;
    fprintf('k = %d   Summe = %.6f\n', k, s);
end
:::
### while: Anzahl hängt vom Ergebnis ab
Iterative Verfahren laufen, bis die Genauigkeit reicht. Bau immer eine Obergrenze ein, sonst läuft eine divergente Iteration (eine, die sich keinem Wert nähert) endlos. ‹abs› ist der Betrag. Mit ‹break› verlässt du eine Schleife sofort, auch mitten im Durchlauf.
::: code
% Wurzel aus 2 mit dem Heron-Verfahren
x = 1; k = 0; kmax = 50;
while abs(x^2 - 2) > 1e-12 && k < kmax
    x = (x + 2/x)/2;
    k = k + 1;
end
fprintf('%.15f nach %d Schritten\n', x, k)
:::
::: merke Grundgerüst jeder Iteration
Startwert, Abbruchbedingung **und** Maximalzahl. Dieses Gerüst brauchst du in [[n-fix|Kapitel 8]] für Fixpunkt-, Newton- und Sekantenverfahren unverändert.
:::
### Oft geht es ohne Schleife
MATLAB ist für Matrizen gebaut. Rechnungen mit ganzen Vektoren sind kürzer und bei großen Daten auch schneller.
::: code
k = 1:5;
sum(1./k.^2)         % ersetzt die for-Schleife von oben
cumsum(1./k.^2)      % alle Zwischensummen
:::
::: aufgabe eps|Maschinengenauigkeit selbst bestimmen
Der Rechner speichert nur rund 16 Stellen. Addierst du etwas sehr Kleines zu 1, kommt deshalb wieder genau 1 heraus. Der Abstand von 1 zur nächstgrößeren Zahl, die er speichern kann, heißt in MATLAB ‹eps› (von *epsilon*) und ist etwa $2.2\cdot10^{-16}$. Warum das so ist, steht in [[f-gleitpunkt]]. Hier findest du ‹eps› selbst.

Halbiere ‹e› so lange, wie $1+\frac{e}{2}$ im Rechner noch größer als 1 ist. Starte mit ‹e = 1›. Das Ergebnis muss mit der eingebauten Konstante ‹eps› übereinstimmen.
--- start
e = 1;
while

end
e
--- loesung
e = 1;
while 1 + e/2 > 1
    e = e/2;
end
e
--- test
e==eps ## e stimmt mit eps überein
--- tipp
Die Bedingung steht fast wörtlich im Aufgabentext: ‹1 + e/2 > 1›.
In der Schleife passiert nur eins: ‹e = e/2;›
:::
::: quiz
Wie oft läuft ‹for k = 5:1›?
- Fünfmal, rückwärts
+ Gar nicht
- Endlos
= ‹5:1› ist ein leerer Vektor, weil die Schrittweite 1 ist. Rückwärts zählst du mit ‹5:-1:1›. Das brauchst du für die Rückwärtssubstitution in [[l-lu]].
:::
`),
L('m-funktionen', 'Funktionen schreiben', 'Teil 1, Folien 12–14', String.raw`
Jedes Verfahren der Vorlesung wird am Ende eine Funktion. Es gibt zwei Arten.
### Anonyme Funktionen: für Formeln
::: code
f = @(x) x.^2.*exp(-x);      % Punkte setzen, dann klappt auch ein Vektor
f(1)
f([0 1 2])
a = 3;
g = @(x) a*x;                % a wird jetzt eingefroren
a = 100;
g(2)
:::
Das ‹f› ist ein *Function Handle*. Du kannst es wie eine Zahl an andere Funktionen übergeben, zum Beispiel ‹integral(f,0,1)› für $\int_0^1f(x)\,dx$ (mehr in [[q-adaptiv]]). Vorhandene Funktionen übergibst du mit ‹@›: ‹integral(@sin,0,pi)›.
### Funktionen mit mehreren Zeilen
Das Beispiel berechnet zwei Fehlermaße: Der absolute Fehler ist die Abweichung selbst, der relative teilt sie durch den exakten Wert ([[f-gleitpunkt]]). ‹%.3e› zeigt eine Zahl als Zehnerpotenz.
::: code
[ea, er] = fehler(pi, 3.14);
fprintf('absolut %.3e, relativ %.3e\n', ea, er)

function [absF, relF] = fehler(exakt, naeherung)
    absF = abs(exakt - naeherung);
    relF = absF/abs(exakt);
end
:::
- Links vom ‹=› stehen die Rückgabewerte, bei mehreren in eckigen Klammern.
- Den zweiten Rückgabewert bekommst du nur mit ‹[ea, er] = …›. ‹[~, er] = …› überspringt den ersten.
- Eine eigene Funktionsdatei muss heißen wie die Funktion: ‹fehler.m›.
- Weitere Funktionen in derselben Datei sind *lokal* und nur dort aufrufbar.
- Parameter werden als Wert übergeben. Änderungen in der Funktion wirken nicht nach außen.
::: folie ‹inline› ist veraltet
Folie 13 nennt ‹inline› für Funktionen ohne eigene Datei. MATLAB rät davon ab. Nimm anonyme Funktionen: ‹f = @(x) x.^2› statt ‹f = inline('x.^2')›.
:::
### Optionale Eingaben
::: code
summe(1,2)
summe(1,2,10)

function s = summe(a,b,c)
    if nargin < 3        % nargin: Anzahl der übergebenen Werte
        c = 0;
    end
    s = a + b + c;
end
:::
::: aufgabe horner|Horner-Schema
Schreibe eine Funktion ‹horner(p,x)›, die das Polynom mit den Koeffizienten ‹p› auswertet. Die höchste Potenz steht zuerst: ‹[1 2 3]› bedeutet $x^2+2x+3$. (Die fertige MATLAB-Funktion dafür heißt ‹polyval›.) Das Horner-Schema klammert geschickt aus, $x^2+2x+3=(1\cdot x+2)\cdot x+3$, und braucht so keine Potenzen. Verwende die Rekursion $s \leftarrow s\cdot x + p_i$. Sie soll auch für einen Vektor ‹x› funktionieren.
--- start
horner([1 2 3], 2)      % erwartet: 11

function s = horner(p,x)

end
--- loesung
horner([1 2 3], 2)      % erwartet: 11

function s = horner(p,x)
    s = zeros(size(x));
    for i = 1:numel(p)
        s = s.*x + p(i);
    end
end
--- test
horner([1 2 3],2)==11 ## horner([1 2 3],2) ergibt 11
isequal(horner([2 0 -1],[0 1 3]),[-1 1 17]) ## Vektoren funktionieren
abs(horner([1 -6 11 -6],2.5)-polyval([1 -6 11 -6],2.5))<1e-12 ## stimmt mit polyval überein
--- verboten
polyval
--- tipp
Starte mit ‹s = 0› (oder ‹zeros(size(x))›) und laufe über alle Koeffizienten.
Damit Vektoren klappen: ‹s = s.*x + p(i);›
:::
`),
L('m-plot', 'Plotten', 'Teil 1, Folien 15–17', String.raw`
MATLAB zeichnet Datenpunkte und verbindet sie. Du lieferst zwei gleich lange Vektoren. Je mehr Punkte, desto glatter die Kurve. Zusatzwünsche gibst du als Paar aus Name und Wert an, zum Beispiel ‹'LineWidth',2› für die Strichstärke oder bei ‹legend› ‹'Location','southeast'› für den Platz unten rechts.
::: code
x = linspace(0,2*pi,200);
plot(x, sin(x), 'b-', x, cos(x), 'r--', 'LineWidth', 2)
grid on
xlabel('x'); ylabel('y')
title('Sinus und Cosinus')
legend('sin(x)','cos(x)')
:::
::: tabelle Kürzel für Farbe, Linie, Marker
| Farbe | Linie | Marker |
|---|---|---|
| ‹b› blau, ‹r› rot | ‹-› durchgezogen | ‹o› Kreis, ‹x› Kreuz |
| ‹g› grün, ‹k› schwarz | ‹--› gestrichelt | ‹*› Stern, ‹.› Punkt |
| ‹m› magenta, ‹c› cyan | ‹:› gepunktet, ‹-.› Strichpunkt | ‹s› Quadrat, ‹d› Raute |
:::
Die Kürzel lassen sich mischen: ‹'ro--'› heißt rot, Kreise, gestrichelt. Mit nur einem Marker (‹'ro'›) entfällt die Linie. So zeichnest du Messpunkte.
### Mehrere Kurven und mehrere Achsen
‹subplot(m,n,k)› teilt das Fenster in $m$ Zeilen und $n$ Spalten und zeichnet ins $k$-te Feld.
::: code
x = linspace(0,3,100);
subplot(1,2,1)
plot(x, exp(-x)); hold on       % hold on: nächste Kurve kommt dazu
plot(x, exp(-x.^2), '--'); hold off
title('hold on'); legend('e^{-x}','e^{-x^2}')
subplot(1,2,2)
bar([1 3 2 5]); title('bar')
:::
### Logarithmische Achsen: das Werkzeug für Fehlerplots
‹loglog› zeichnet beide Achsen logarithmisch, ‹semilogy› nur die $y$-Achse. Trägst du den Fehler über der Schrittweite $h$ mit ‹loglog› auf, wird aus $\text{Fehler}\approx C\,h^p$ eine Gerade mit Steigung $p$. Dieses $p$ heißt **Ordnung** des Verfahrens und sagt, wie schnell der Fehler mit $h$ schrumpft ([[d-ordnung]]). Du kannst es dann ablesen.
::: code
h = 10.^(-1:-0.5:-4);
loglog(h, h, 'o-', h, h.^2, 's-', h, h.^4, 'd-')
grid on; xlabel('h'); ylabel('Fehler')
legend('Ordnung 1','Ordnung 2','Ordnung 4','Location','southeast')
:::
### 3D
‹meshgrid› macht aus zwei Vektoren ein Gitter, ‹surf› zeichnet darüber eine Fläche, ‹contour› ihre Höhenlinien. Das Beispiel ist die Rosenbrock-Funktion, eine beliebte Testfunktion mit einem schmalen, gebogenen Tal. ‹log10› staucht die großen Werte, damit man es sieht. Ziehe die Grafik mit der Maus, um sie zu drehen.
::: code
[X,Y] = meshgrid(linspace(-2,2,31), linspace(-1,3,31));
Z = 100*(Y - X.^2).^2 + (1-X).^2;    % Rosenbrock-Funktion
surf(X,Y,log10(Z+1))
xlabel('x_1'); ylabel('x_2'); title('log_{10}(Rosenbrock + 1)')
colorbar
:::
::: code
[X,Y] = meshgrid(linspace(-2,2,81), linspace(-1,3,81));
Z = 100*(Y - X.^2).^2 + (1-X).^2;
contour(X,Y,log10(Z+1),12)           % Höhenlinien, 12 Stück
hold on; plot(1,1,'r*','MarkerSize',12); hold off
title('Höhenlinien mit Minimum (1,1)')
:::
::: trick Funktionen direkt plotten
Folie 15 sagt „nur Datenplots“. Inzwischen gibt es ‹fplot(@(x) sin(x),[0 2*pi])› und ‹fsurf›. Sie wählen die Punkte selbst. Für einen schnellen Blick auf eine Funktion ist das der kürzeste Weg.
:::
::: aufgabe plot1|Fehlerplot der Exponentialreihe
Berechne für ‹n = 1:15› den Fehler $\left|e-\sum_{k=0}^{n}\frac{1}{k!}\right|$ im Vektor ‹fehler› und trage ihn mit ‹semilogy› über ‹n› auf. Beschrifte beide Achsen. Die Fakultät $k!$ heißt ‹factorial(k)›, $e$ ist ‹exp(1)›.
--- start
n = 1:15;
fehler =

--- loesung
n = 1:15;
s = 1 + cumsum(1./factorial(n));   % die 1 ist der Term k=0
fehler = abs(exp(1) - s);
semilogy(n, fehler, 'o-')
xlabel('n'); ylabel('Fehler')
grid on
--- test
numel(fehler)==15 ## 15 Fehlerwerte vorhanden
abs(fehler(1)-(exp(1)-2))<1e-12 ## erster Fehler stimmt
abs(fehler(10)-abs(exp(1)-sum(1./factorial(0:10))))<1e-15 ## zehnter Fehler stimmt
--- plot
semilogy ## logarithmische y-Achse
beschriftung ## Achsen sind beschriftet
--- tipp
‹cumsum(1./factorial(n))› liefert alle Teilsummen auf einmal. Der Term für $k=0$ ist 1.
Zeichnen: ‹semilogy(n,fehler,'o-')›, dann ‹xlabel›, ‹ylabel›.
:::
`),
L('m-ausgabe', 'Ausgabe, Zeitmessung, Fehlersuche', 'Teil 1, Folie 9', String.raw`
### Tabellen mit ‹fprintf›
Iterationsprotokolle sehen mit ‹fprintf› ordentlich aus. ‹%d› steht für ganze Zahlen, ‹%f› für Kommazahlen, ‹%e› für Zehnerpotenzen, ‹%g› für die kürzere der beiden Formen, ‹%s› für Text, ‹\n› für den Zeilenumbruch. Brauchst du im Text selbst ein Hochkomma, schreib es doppelt: ‹'f''(x)'›.

Das Beispiel protokolliert ein Newton-Verfahren ([[n-newton]]). Hier geht es nur um die Ausgabe.
::: code
x = 1;
fprintf('%3s %18s %12s\n', 'k', 'x_k', 'Fehler');
for k = 1:5
    x = x - (x - exp(-x) - 1)/(1 + exp(-x));
    fprintf('%3d %18.15f %12.3e\n', k, x, abs(x - 1.278464542761074));
end
:::
‹%12.3e› bedeutet: 12 Zeichen breit, 3 Nachkommastellen, wissenschaftliche Schreibweise. Ein Minus wie in ‹%-9s› schreibt linksbündig. Reichen die Platzhalter nicht für alle Werte, beginnt ‹fprintf› wieder von vorn. Eine Matrix wird dabei **spaltenweise** abgearbeitet.
::: code
x = 1:3;
fprintf('x = %d, x^2 = %d\n', [x; x.^2])
:::
### Zeit messen
‹tic› startet die Stoppuhr, ‹toc› liest sie ab. ‹rand(n)› erzeugt eine $n\times n$-Matrix aus Zufallszahlen zwischen 0 und 1. ‹norm(v)› ist die Länge eines Vektors. ‹norm(y1-y2)› nahe 0 heißt also: Beide Ergebnisse sind gleich.
::: code
n = 300; A = rand(n); x = rand(n,1);
tic
y1 = zeros(n,1);
for i = 1:n
    for j = 1:n
        y1(i) = y1(i) + A(i,j)*x(j);
    end
end
t1 = toc;
tic; y2 = A*x; t2 = toc;
fprintf('Schleifen: Zeit %.4f s, A*x: Zeit %.6f s\n', t1, t2)
norm(y1-y2) < 1e-10
:::
Beide Varianten brauchen $O(n^2)$ Operationen. Diese Schreibweise nennt nur das Wachstum: Der Aufwand steigt wie $n^2$, doppeltes $n$ kostet also etwa das Vierfache. ($O(n)$: das Doppelte, $O(n^3)$: das Achtfache.) ‹A*x› ist trotzdem viel schneller, weil es die Speicherstruktur ausnutzt ([[l-lu]]). Für belastbare Messungen nimm ‹timeit(@() A*x)›.
### Fehler finden
::: tabelle Die häufigsten Meldungen
| Meldung (gekürzt) | Ursache |
|---|---|
| Unrecognized function or variable 'x' | Tippfehler, falsche Großschreibung oder Datei nicht im Pfad (in den Ordnern, die MATLAB durchsucht) |
| Incorrect dimensions for matrix multiplication | Punkt vergessen (‹.*›) oder transponieren |
| Arrays have incompatible sizes | Vektoren verschieden lang |
| Index exceeds the number of array elements | Schleife läuft ein Element zu weit |
| Array indices must be positive integers | Index 0 oder Kommazahl, oft durch $x_0$ aus der Formel |
:::
In der MATLAB-Oberfläche: Klick links neben eine Zeilennummer setzt einen **Haltepunkt**. Beim Ausführen stoppt MATLAB dort, du siehst alle Variablen und gehst mit F10 Zeile für Zeile weiter.
::: aufgabe debug|Finde drei Fehler
Der Code soll $\sum_{i=0}^{n} \frac{x^i}{i!}$ mit den Koeffizienten ‹c(1), c(2), …› für $i=0,1,\dots$ berechnen. Er enthält drei Fehler. Das Ergebnis muss ‹exp(0.5)› auf 6 Stellen treffen.
--- start
x = 0.5; n = 8;
c = 1/factorial(0:n);
s = 0;
for i = 0:n
    s = s + c(i)*x^i
end
fehler = abs(s - exp(0,5));
--- loesung
x = 0.5; n = 8;
c = 1./factorial(0:n);
s = 0;
for i = 0:n
    s = s + c(i+1)*x^i;
end
fehler = abs(s - exp(0.5));
--- test
abs(s-exp(0.5))<1e-6 ## die Summe stimmt
fehler<1e-6 ## fehler ist richtig berechnet
--- tipp
Zahl geteilt durch Vektor: Was fehlt vor dem ‹/›?
Die Schleife beginnt bei 0. Gibt es ‹c(0)›?
‹exp(0,5)› sind zwei Argumente.
:::
`)]);
