K(3, 'Interpolation', 'Polynome, Runge-Effekt, kubische Splines', [
L('i-polynom', 'Drei Wege zum Interpolationspolynom', 'Teil 3, Folien 3–4', String.raw`
**Interpolation** heißt: Gegeben sind Punkte $(x_i,y_i)$, gesucht ist eine Funktion, die genau durch alle hindurchgeht. Damit bekommst du auch Werte zwischen den Punkten. Die $x_i$ heißen **Stützstellen**, die $y_i$ Stützwerte.

Durch $n+1$ Punkte mit verschiedenen $x_i$ geht **genau ein** Polynom vom Grad höchstens $n$. Es gibt drei Wege dorthin. Das Polynom ist immer dasselbe, nur der Rechenweg unterscheidet sich.
::: info Quelle
Die Folie verweist für die Details auf den JiTT-Lesetext, der für dieses Tutorial nicht vorlag. Die Beschreibung hier ist die übliche Lehrbuchform. Vergleiche die Schreibweise mit deinem Lesetext.
:::
### 1. Vandermonde: ein Gleichungssystem
Ansatz $p(x)=a_0+a_1x+\dots+a_nx^n$. Jeder Punkt liefert eine Gleichung, zusammen $V\cdot a=y$. In MATLAB löst der Backslash ‹V\y› so ein lineares Gleichungssystem. Wie er das macht, steht in [[l-lu]].
::: code
x = [0 1 3]'; y = [1 3 7]';
V = [ones(3,1) x x.^2]      % Vandermonde-Matrix
a = V\y                     % a0, a1, a2
:::
Aufwand $O(n^3)$ (doppeltes $n$, achtfache Arbeit, siehe [[m-ausgabe]]), und $V$ ist für größere $n$ sehr schlecht konditioniert: Kleine Fehler in $y$ werden stark vergrößert ([[l-kondition]]).
### 2. Lagrange: Bausteine, die 0 oder 1 sind
$$L_k(x)=\prod_{i\neq k}\frac{x-x_i}{x_k-x_i},\qquad p(x)=\sum_{k=0}^{n}y_k\,L_k(x)$$
$L_k$ ist 1 an der Stelle $x_k$ und 0 an allen anderen Stützstellen. Kein Gleichungssystem nötig.
::: code
xs = [0 1 3 4]; t = linspace(0,4,200);
for k = 1:4
    L = ones(size(t));
    for i = [1:k-1, k+1:4]
        L = L.*(t - xs(i))/(xs(k) - xs(i));
    end
    plot(t,L); hold on
end
plot(xs,ones(1,4),'k.',xs,zeros(1,4),'k.'); hold off
grid on; legend('L_0','L_1','L_2','L_3'); title('Lagrange-Polynome')
:::
### 3. Newton: dividierte Differenzen
$$p(x)=c_0+c_1(x-x_0)+c_2(x-x_0)(x-x_1)+\dots$$
Die $c_k$ stehen im Dreiecksschema in der obersten Schrägzeile:
$$f[x_i]=y_i,\qquad f[x_i,\dots,x_{i+k}]=\frac{f[x_{i+1},\dots,x_{i+k}]-f[x_i,\dots,x_{i+k-1}]}{x_{i+k}-x_i}$$
::: code
x = [0 1 3]; y = [1 3 13];
n = numel(x);
D = zeros(n); D(:,1) = y;            % Spalte k: Differenzen der Ordnung k-1
for k = 2:n
    for i = 1:n-k+1
        D(i,k) = (D(i+1,k-1) - D(i,k-1))/(x(i+k-1) - x(i));
    end
end
D
c = D(1,:)                           % Newton-Koeffizienten: erste Zeile
:::
Hier ist $p(x)=1+2x+1\cdot x(x-1)$. Vorteil: Kommt ein Punkt dazu, ergänzt du nur eine Schrägzeile. „Horner“ in der Tabelle ist das Schema aus [[m-funktionen]].
| Weg | Koeffizienten | Auswerten | Neuer Punkt |
|---|---|---|---|
| Vandermonde | $O(n^3)$ | $O(n)$ Horner | alles neu |
| Lagrange | keine | $O(n^2)$ | alles neu |
| Newton | $O(n^2)$ | $O(n)$ Horner | eine Schrägzeile |
::: trick Einzeiler zur Kontrolle
‹p = polyfit(x,y,numel(x)-1)› liefert das Interpolationspolynom direkt, mit der **höchsten Potenz zuerst**. Auswerten: ‹polyval(p,xq)›.
:::
::: aufgabe lagr|Lagrange-Interpolation programmieren
Schreibe ‹lagrange(x,y,t)›, das den Wert des Interpolationspolynoms an der **einzelnen** Stelle ‹t› berechnet.
--- start
lagrange([0 1 3],[1 3 13],2)     % erwartet: 7

function p = lagrange(x,y,t)
    n = numel(x);
    p = 0;

end
--- loesung
lagrange([0 1 3],[1 3 13],2)     % erwartet: 7

function p = lagrange(x,y,t)
    n = numel(x);
    p = 0;
    for k = 1:n
        L = 1;
        for i = [1:k-1, k+1:n]
            L = L*(t - x(i))/(x(k) - x(i));
        end
        p = p + y(k)*L;
    end
end
--- test
abs(lagrange([0 1 3],[1 3 13],2)-7)<1e-12 ## Beispielwert stimmt
abs(lagrange([0 1 2 4],[1 0 5 -3],1)-0)<1e-12 ## trifft die Stützstellen
abs(lagrange([-1 0 2 3],[2 1 5 10],1.5)-polyval(polyfit([-1 0 2 3],[2 1 5 10],3),1.5))<1e-10 ## stimmt mit polyfit überein
--- verboten
polyfit
--- tipp
Zwei Schleifen: außen über ‹k› (Summe), innen über alle ‹i ~= k› (Produkt).
Alle Indizes außer ‹k›: ‹[1:k-1, k+1:n]›
:::
::: aufgabe newt|Dividierte Differenzen
Bestimme für die Punkte $(1,2),(2,3),(4,11)$ die Newton-Koeffizienten im Zeilenvektor ‹c› und den Wert ‹p3› des Polynoms an der Stelle 3. Rechne zuerst von Hand, dann im Editor.
--- start
x = [1 2 4]; y = [2 3 11];
c =
p3 =
--- loesung
x = [1 2 4]; y = [2 3 11];
c1 = (y(2)-y(1))/(x(2)-x(1));
c2 = ((y(3)-y(2))/(x(3)-x(2)) - c1)/(x(3)-x(1));
c = [y(1) c1 c2]
t = 3;
p3 = c(1) + c(2)*(t-x(1)) + c(3)*(t-x(1))*(t-x(2))
--- test
norm(c(:)-[2;1;1])<1e-12 ## Koeffizienten sind 2, 1, 1
abs(p3-6)<1e-12 ## p(3)=6
--- tipp
Erste Differenzen: $\frac{3-2}{2-1}=1$ und $\frac{11-3}{4-2}=4$. Daraus die zweite: $\frac{4-1}{4-1}$.
:::
`),
L('i-runge', 'Fehler, Runge und Chebyshev', 'Teil 3, Folien 5–13', String.raw`
Zwischen den Stützstellen gilt für $x\in[x_0,x_n]$:
$$|f(x)-p(x)|\le\frac{\max|f^{(n+1)}|}{(n+1)!}\;|x-x_0||x-x_1|\cdots|x-x_n|$$
Dabei ist $f^{(n+1)}$ die $(n+1)$-te Ableitung und $\max$ ihr größter Wert auf dem Intervall. Drei Dinge bestimmen die Güte: der Grad $n$, das Maximum der $(n+1)$-ten Ableitung und die Lage der Stützstellen. Bei der Runge-Funktion $f(x)=\frac{1}{1+25x^2}$ wachsen die Ableitungen so schnell, dass ein höherer Grad **schlechter** wird. Das gilt für **äquidistante** Stützstellen, also solche mit gleichem Abstand.
::: widget runge
:::
::: code
f = @(x) 1./(1+25*x.^2);
t = linspace(-1,1,400);              % feines Gitter zum Zeichnen und Messen
for n = [4 8 12]
    x = linspace(-1,1,n+1);
    p = polyfit(x,f(x),n);
    plot(t,polyval(p,t)); hold on
    fprintf('n = %2d: größter Fehler %.3f\n', n, max(abs(polyval(p,t)-f(t))));   % max: größtes Element
end
plot(t,f(t),'k--','LineWidth',2); hold off
legend('n=4','n=8','n=12','f'); ylim([-1 2]); title('Runge-Effekt')
:::
### Chebyshev-Stützstellen: außen dichter
Den Ableitungsterm kannst du nicht ändern, das Produkt $|x-x_0|\cdots|x-x_n|$ schon. Im Intervall $[a,b]$:
$$x_j=\frac{a+b}{2}+\frac{b-a}{2}\cos\left(\frac{2j+1}{2n+2}\,\pi\right),\quad j=0,\dots,n$$
Dann gilt $|x-x_0|\cdots|x-x_n|\le2\left(\frac{b-a}{4}\right)^{n+1}$.
::: aufgabe cheb|Chebyshev gegen äquidistant
Interpoliere $f(x)=\frac{1}{1+25x^2}$ auf $[-1,1]$ mit Grad $n=10$. Berechne den maximalen Fehler auf dem Gitter ‹t›, einmal mit äquidistanten (‹eA›) und einmal mit Chebyshev-Stützstellen (‹eC›).
--- start
f = @(x) 1./(1+25*x.^2);
n = 10; t = linspace(-1,1,1001);
xA = linspace(-1,1,n+1);
eA = max(abs(polyval(polyfit(xA,f(xA),n),t) - f(t)))
xC =
eC =
--- loesung
f = @(x) 1./(1+25*x.^2);
n = 10; t = linspace(-1,1,1001);
xA = linspace(-1,1,n+1);
eA = max(abs(polyval(polyfit(xA,f(xA),n),t) - f(t)))
j = 0:n;
xC = cos((2*j+1)/(2*n+2)*pi);
eC = max(abs(polyval(polyfit(xC,f(xC),n),t) - f(t)))
--- test
numel(xC)==11 && abs(max(xC)-cos(pi/22))<1e-12 ## Chebyshev-Stützstellen stimmen
abs(eC-0.10915)<1e-3 ## Fehler mit Chebyshev stimmt
eA>10*eC ## Chebyshev ist deutlich besser
--- tipp
‹j = 0:n;› und dann die Cosinus-Formel direkt mit dem ganzen Vektor.
:::
### Kondition der Polynominterpolation
Wie wirkt ein kleiner Fehler $\delta y_k$ in einem Datenpunkt? Genau mit dem Faktor $L_k(x)$. Bei vielen äquidistanten Punkten werden diese Faktoren riesig. Für 41 Punkte $x_j=j$ ist am Rand (‹prod› multipliziert alle Elemente):
::: code
x = 0:40; k = 21; t = 0.5;            % k=21 gehört zu x_20 = 20
andere = x([1:k-1, k+1:end]);
L20 = prod((t - andere)./(x(k) - andere))
:::
Ein Messfehler von $10^{-6}$ bei $x=20$ verschiebt den Wert bei $x=0.5$ um mehr als 300 (die Folie schätzt $|L_{20}(0.5)|$ grob nach unten mit $4.5\cdot10^7$ ab). Deshalb das Fazit der Vorlesung: **Polynome hohen Grades sind für die Praxis ungeeignet.** Lösung: viele kurze Polynome niedrigen Grades, also Splines.
::: folie Tabelle auf Folie 8
Die Werte in der letzten Spalte (16.63, 250.52, 30919) sind die *Schranken* aus der Fehlerformel für $x=0.9$, nicht die tatsächlichen Fehler. $n$ ist dort der Polynomgrad, es gibt also $n+1$ Stützstellen.
:::
::: quiz
Du bekommst 500 Messpunkte. Welche Methode passt?
- Interpolationspolynom vom Grad 499
- Chebyshev-Interpolation
+ Kubische Splines (oder Ausgleichsrechnung bei Messfehlern)
= Bei Grad 499 ist die Kondition katastrophal. Chebyshev hilft nur, wenn du die Stützstellen selbst wählen darfst. Bei verrauschten Daten willst du oft gar nicht exakt durch die Punkte (Teil 7).
:::
`),
L('i-spline', 'Kubische Splines herleiten und rechnen', 'Teil 3, Folien 14–24', String.raw`
Ein kubischer Spline besteht aus $n$ Teilpolynomen dritten Grades, eins je Intervall $[x_i,x_{i+1}]$ mit $h_i=x_{i+1}-x_i$:
$$s_i(x)=a_i+b_i(x-x_i)+c_i(x-x_i)^2+d_i(x-x_i)^3$$
An den inneren Stützstellen stimmen Wert, erste und zweite Ableitung überein. Das sind $4n-2$ Gleichungen für $4n$ Unbekannte. **Zwei Bedingungen fehlen**, die liefert der Rand.
### Rezept (Folie 24)
1. $a_i=y_i$ ablesen.
2. Tridiagonales Gleichungssystem (nur die Hauptdiagonale und ihre beiden Nachbarn sind besetzt) für die $c_i$ aufstellen:
$$h_ic_i+2(h_i+h_{i+1})c_{i+1}+h_{i+1}c_{i+2}=3\,\frac{y_{i+2}-y_{i+1}}{h_{i+1}}-3\,\frac{y_{i+1}-y_i}{h_i}$$
3. Lösen. Beim **natürlichen Spline** ist $c_0=c_n=0$.
4. Rest einsetzen:
$$d_i=\frac{c_{i+1}-c_i}{3h_i},\qquad b_i=\frac{y_{i+1}-y_i}{h_i}-\frac{h_i}{3}(c_{i+1}+2c_i)$$
::: widget spline
:::
### Einmal komplett durchgerechnet
Punkte $(0,0),(1,1),(2,0),(3,1)$, also $h_i=1$. Gesucht sind $c_1,c_2$:
$$\begin{pmatrix}4&1\\1&4\end{pmatrix}\begin{pmatrix}c_1\\c_2\end{pmatrix}=\begin{pmatrix}3(-1)-3(1)\\3(1)-3(-1)\end{pmatrix}=\begin{pmatrix}-6\\6\end{pmatrix}\;\Rightarrow\;c_1=-2,\;c_2=2$$
Im Code liefert ‹diff(x)› die Differenzen benachbarter Elemente, hier also die $h_i$. ‹A\r› löst das Gleichungssystem.
::: code
x = [0 1 2 3]; y = [0 1 0 1];
n = numel(x)-1; h = diff(x); s = diff(y)./h;      % s: Steigungen
A = diag(2*(h(1:n-1)+h(2:n))) + diag(h(2:n-1),1) + diag(h(2:n-1),-1);
r = 3*diff(s)';
c = [0; A\r; 0]'                                  % natürlicher Spline
d = diff(c)./(3*h)
b = s - h/3.*(c(2:end) + 2*c(1:end-1))
a = y(1:n)
:::
::: merke Aufwand
Das System ist tridiagonal und diagonaldominant (in jeder Zeile ist das Diagonalelement betragsmäßig größer als alle anderen zusammen). Deshalb geht es ohne Zeilentausch, und Lösen kostet nur $O(n)$. Für ein beliebiges volles $3n\times3n$-System wären es $O(n^3)$. Eine Stelle auswerten kostet $O(\log n)$, weil zuerst das richtige Intervall gesucht werden muss.
:::
### Warum sind Splines so glatt?
Unter allen zweimal stetig differenzierbaren Funktionen, die durch die Punkte gehen, minimiert der natürliche Spline $\int (s'')^2dx$. Er hat die geringste Gesamtkrümmung, wie eine biegsame Holzleiste im Schiffbau.
::: aufgabe natspline|Koeffizienten des natürlichen Splines
Bestimme für $x=(0,1,3)$ und $y=(1,2,0)$ den natürlichen Spline. Es gibt nur eine Unbekannte $c_1$. Speichere die Zeilenvektoren ‹b›, ‹c› (drei Werte $c_0,c_1,c_2$) und ‹d›.
--- start
x = [0 1 3]; y = [1 2 0];
h = diff(x);
c1 =
c = [0 c1 0];
d =
b =
--- loesung
x = [0 1 3]; y = [1 2 0];
h = diff(x);
r = 3*(y(3)-y(2))/h(2) - 3*(y(2)-y(1))/h(1);
c1 = r/(2*(h(1)+h(2)));
c = [0 c1 0]
d = diff(c)./(3*h)
b = diff(y)./h - h/3.*(c(2:end) + 2*c(1:end-1))
--- test
abs(c1+1)<1e-12 ## c1 = -1
norm(d-[-1/3 1/6])<1e-12 ## d stimmt
norm(b-[4/3 1/3])<1e-12 ## b stimmt
--- tipp
$2(h_0+h_1)c_1=3\frac{y_2-y_1}{h_1}-3\frac{y_1-y_0}{h_0}$, denn $c_0=c_2=0$.
Probe von Hand: $s_0(1)=1+\frac43-0-\frac13=2$ ✓.
:::
::: quiz
Warum braucht ein kubischer Spline zwei zusätzliche Bedingungen?
- Weil das Gleichungssystem sonst schlecht konditioniert ist
+ Weil $4n$ Unbekannten nur $4n-2$ Gleichungen gegenüberstehen
- Weil die dritte Ableitung überall stetig sein muss
= $2n$ Interpolationsbedingungen und je $n-1$ für die erste und zweite Ableitung ergeben $4n-2$. Die dritte Ableitung darf springen.
:::
`),
L('i-routinen', 'Randbedingungen und MATLAB-Routinen', 'Teil 3, Folien 25–33', String.raw`
Die zwei fehlenden Gleichungen kannst du verschieden wählen. Eine *Toolbox* in der Tabelle ist ein Zusatzpaket, das nicht zum Grundumfang von MATLAB gehört.
| Typ | Bedingung | In MATLAB |
|---|---|---|
| natürlich | $s''(x_0)=s''(x_n)=0$, also $c_0=c_n=0$ | selbst programmieren (‹csape› braucht die Curve Fitting Toolbox) |
| not-a-knot | $s'''$ stetig in $x_1$ und $x_{n-1}$: $d_0=d_1$, $d_{n-2}=d_{n-1}$ | ‹spline(x,y,xq)› |
| Hermite (eingespannt) | $s'(x_0)=y_0'$, $s'(x_n)=y_n'$ | ‹spline(x,[dy0 y dyn],xq)› |
| periodisch | $s'$ und $s''$ an beiden Rändern gleich | selbst programmieren |
::: achtung ‹spline› ist nicht der natürliche Spline
MATLABs ‹spline› verwendet not-a-knot. Rechnest du von Hand mit natürlichen Randbedingungen, kommen andere Zahlen heraus. Das ist kein Rechenfehler.
:::
::: code
x = 0:4; y = [0 1 0 1 0];
xq = linspace(0,4,200);
plot(xq, spline(x,y,xq), xq, pchip(x,y,xq), '--', xq, interp1(x,y,xq), ':', x,y,'ko')
legend('spline','pchip','linear','Daten'); grid on
:::
| Funktion | Eigenschaft | Nimm es, wenn |
|---|---|---|
| ‹interp1(x,y,xq)› | stückweise linear, nicht glatt | schnell und robust |
| ‹spline› | zweimal stetig differenzierbar, kann überschwingen | glatte Daten |
| ‹pchip› | einmal stetig differenzierbar, schwingt nicht über | monotone Daten, Sprünge |
| ‹makima› | Kompromiss zwischen beiden | gemischte Daten |
::: trick Koeffizienten direkt ablesen
‹pp = spline(x,y)› ohne dritte Eingabe liefert die Teilpolynome. ‹pp› ist eine *Struktur*, eine Variable mit benannten Fächern, auf die du mit einem Punkt zugreifst. Im Fach ‹pp.coefs› steht pro Zeile ein Intervall, höchste Potenz zuerst: $[d_i\;c_i\;b_i\;a_i]$. Auswerten mit ‹ppval(pp,xq)›.
:::
::: code
pp = spline([0 1 2 3],[0 1 0 1]);
format rat
pp.coefs            % not-a-knot: erste und zweite Zeile haben dasselbe d
:::
### Eingespannter Spline
::: code
x = linspace(0,2*pi,5);
s = spline(x,[1 sin(x) 1]);        % Randsteigungen cos(0) = cos(2*pi) = 1
n = spline(x,sin(x));
t = linspace(0,2*pi,500);
fprintf('Fehler eingespannt: %.4f\nFehler not-a-knot: %.4f\n', ...
    max(abs(ppval(s,t)-sin(t))), max(abs(ppval(n,t)-sin(t))))
:::
### Fehler
Mit $H=\frac{h_{\max}}{h_{\min}}$ gilt $|f(x)-s(x)|\le2H\max|f^{(4)}|\,h_{\max}^4$. Halbe Schrittweite bedeutet also etwa $\frac1{16}$ des Fehlers. Den Exponenten 4 nennt man die **Ordnung** des Verfahrens ([[d-ordnung]]).
::: aufgabe ordspline|Ordnung nachmessen
Interpoliere $\sin x$ auf $[0,\pi]$ mit ‹spline› für ‹N = [10 20 40 80]› Teilintervalle. Speichere die maximalen Fehler auf dem Gitter ‹t› in ‹e› und in ‹p› die geschätzten Ordnungen $\log_2(e_k/e_{k+1})$. Bei doppelt so vielen Teilintervallen teilt sich der Fehler durch $2^p$, der Zweierlogarithmus (in MATLAB ‹log2›) holt das $p$ zurück.
--- start
N = [10 20 40 80];
t = linspace(0,pi,2000);
e = zeros(1,4);
for k = 1:4

end
p =
--- loesung
N = [10 20 40 80];
t = linspace(0,pi,2000);
e = zeros(1,4);
for k = 1:4
    x = linspace(0,pi,N(k)+1);
    e(k) = max(abs(spline(x,sin(x),t) - sin(t)));
end
p = log2(e(1:3)./e(2:4))
--- test
all(e>0) && e(4)<1e-6 ## Fehler werden klein
numel(p)==3 ## drei Ordnungen berechnet
abs(p(3)-4)<0.4 ## Ordnung etwa 4
--- tipp
$N$ Teilintervalle brauchen ‹N(k)+1› Stützstellen.
‹log2(e(1:3)./e(2:4))› teilt jeden Fehler durch den nächsten.
:::
::: info Weitere Ansätze (nur Überblick)
Hermite-Interpolation (Werte **und** Ableitungen vorgeben), Bézierkurven (Bernsteinpolynome, Computergrafik) und trigonometrische Interpolation mit der FFT (schnelle Fourier-Transformation). Laut Folie 33 folgt das in Numerik 2.
:::
`)]);
