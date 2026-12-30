K(5, 'Numerische Integration', 'Trapez, Simpson, Gauß, Romberg, adaptiv', [
L('q-trapez', 'Trapez- und Simpsonregel', 'Teil 5, Folien 3–6 und 11–13', String.raw`
Viele Integrale lassen sich nicht mit einer Stammfunktion ausrechnen. Numerische Integration, auch **Quadratur** genannt, nähert sie durch eine gewichtete Summe von Funktionswerten an.

Idee aller **Newton-Cotes-Formeln**: Ersetze $f$ durch ein Interpolationspolynom ([[i-polynom]]) an äquidistanten Stellen (gleicher Abstand) und integriere das Polynom exakt.
::: info Quelle
Die Folien verweisen für die Herleitung auf den JiTT-Lesetext, der für dieses Tutorial nicht vorlag. Hier steht die übliche Lehrbuchform.
:::
| Regel | Polynomgrad | Formel auf $[a,b]$ |
|---|---|---|
| Trapez | 1 | $\frac{b-a}{2}\left(f(a)+f(b)\right)$ |
| Simpson | 2 | $\frac{b-a}{6}\left(f(a)+4f(\tfrac{a+b}{2})+f(b)\right)$ |
### Zusammengesetzte Formeln
Zerlege $[a,b]$ in $N$ gleiche Teile der Breite $h=\frac{b-a}{N}$, wende die Regel auf jedem Teil an und summiere.
$$T_h=h\left(\tfrac12f(x_0)+f(x_1)+\dots+f(x_{N-1})+\tfrac12f(x_N)\right)$$
$$S_h=\frac h6\Big(f(x_0)+2\sum_{i=1}^{N-1}f(x_i)+4\sum_{i=0}^{N-1}f\big(x_i+\tfrac h2\big)+f(x_N)\Big)$$
::: widget quadratur
:::
::: achtung Zwei Bedeutungen von $h$ bei Simpson
In der Vorlesung ist $h$ die Breite **eines Simpson-Teilintervalls**, die Mitte kommt extra dazu. Daher steht in der Fehlerformel 2880. Viele Bücher nennen den halben Abstand $h$, dort steht $\frac h3(1,4,2,4,\dots,1)$ und im Fehler 180. Beides beschreibt dieselbe Regel.
:::
::: code
f = @(x) exp(x); a = 0; b = 1; exakt = exp(1)-1;
fprintf('%4s %12s %12s\n','N','Trapez','Simpson')
for N = [1 2 4 8 16]
    h = (b-a)/N; x = a + (0:N)*h; m = x(1:N) + h/2;
    T = h*(sum(f(x)) - (f(a)+f(b))/2);
    S = h/6*(f(a) + 2*sum(f(x(2:N))) + 4*sum(f(m)) + f(b));
    fprintf('%4d %12.3e %12.3e\n', N, abs(T-exakt), abs(S-exakt));
end
:::
Halbierst du $h$, sinkt der Trapezfehler auf ein Viertel, der Simpsonfehler auf ein Sechzehntel.
::: trick ‹trapz› für Messdaten
‹trapz(x,y)› ist die zusammengesetzte Trapezregel für gegebene Punkte, auch mit ungleichen Abständen. ‹cumtrapz(x,y)› liefert alle Zwischenwerte, also eine Stammfunktion.
:::
::: aufgabe trap|Zusammengesetzte Trapezregel
Schreibe ‹trapez(f,a,b,N)› mit $N$ Teilintervallen. ‹f› soll nur einmal mit einem Vektor aufgerufen werden.
--- start
trapez(@(x) x.^2, 0, 1, 4)      % erwartet: 0.3438

function T = trapez(f,a,b,N)

end
--- loesung
trapez(@(x) x.^2, 0, 1, 4)      % erwartet: 0.3438

function T = trapez(f,a,b,N)
    h = (b-a)/N;
    y = f(linspace(a,b,N+1));
    T = h*(sum(y) - (y(1)+y(end))/2);
end
--- test
abs(trapez(@(x) x.^2,0,1,4)-0.34375)<1e-12 ## Beispiel stimmt
abs(trapez(@(x) 3*x+1,-1,2,1)-7.5)<1e-12 ## Geraden werden exakt integriert
abs(trapez(@sin,0,pi,100)-2)<2e-4 ## Sinus mit N = 100
--- verboten
trapz
integral
--- tipp
Die Randwerte zählen nur halb: ‹sum(y)› nehmen und die Hälfte von ‹y(1)+y(end)› abziehen.
:::
::: aufgabe simp|Zusammengesetzte Simpsonregel
Schreibe ‹simpson(f,a,b,N)› in der Konvention der Vorlesung ($N$ Teilintervalle, dazu die Mitten).
--- start
simpson(@(x) x.^3, 0, 2, 1)     % erwartet: 4

function S = simpson(f,a,b,N)

end
--- loesung
simpson(@(x) x.^3, 0, 2, 1)     % erwartet: 4

function S = simpson(f,a,b,N)
    h = (b-a)/N;
    x = linspace(a,b,N+1);
    m = x(1:N) + h/2;
    S = h/6*(f(a) + 2*sum(f(x(2:N))) + 4*sum(f(m)) + f(b));
end
--- test
abs(simpson(@(x) x.^3,0,2,1)-4)<1e-12 ## x^3 wird exakt integriert
abs(simpson(@(x) x.^4,0,1,1)-5/24)<1e-12 ## x^4 mit N = 1 ergibt 5/24
abs(simpson(@exp,0,1,10)-(exp(1)-1))<1e-7 ## e^x mit N = 10
--- verboten
integral
quad
--- tipp
Innere Punkte zählen doppelt (Faktor 2), Mitten vierfach, Ränder einfach. Alles mal $\frac h6$.
Für $N=1$ ist ‹x(2:N)› leer, ‹sum› ergibt dann 0. Das passt.
:::
`),
L('q-fehler', 'Ordnung, Fehlerschranke, Stabilität', 'Teil 5, Folien 5–14', String.raw`
Eine Formel hat die **polynomiale Ordnung** $q$, wenn sie alle Polynome bis zum Grad $q-1$ exakt integriert. Trapez: $q=2$. Simpson: $q=4$, obwohl nur eine Parabel dahintersteckt. Aus Symmetrie wird auch $x^3$ exakt. Die Tabelle zeigt, wie groß der Fehler höchstens ist:
| | einfach | zusammengesetzt |
|---|---|---|
| Trapez | $\frac{(b-a)^3}{12}\max\lvert f''\rvert$ | $\frac{h^2}{12}(b-a)\max\lvert f''\rvert$ |
| Simpson | $\frac{(b-a)^5}{2880}\max\lvert f^{(4)}\rvert$ | $\frac{h^4}{2880}(b-a)\max\lvert f^{(4)}\rvert$ |
### Klausurklassiker: Wie viele Intervalle brauche ich?
Gesucht ist $N$, sodass der Trapezfehler für $\int_0^1e^{x}dx$ höchstens $10^{-4}$ beträgt. Diese erlaubte Abweichung heißt Toleranz, kurz TOL. $M_2$ ist das Maximum von $|f''|$, und $\lceil\;\rceil$ bedeutet aufrunden (in MATLAB ‹ceil›). Schranke nach $h$ auflösen:
$$\frac{h^2}{12}(b-a)M_2\le\text{TOL}\;\Rightarrow\;h\le\sqrt{\frac{12\,\text{TOL}}{(b-a)M_2}},\quad N=\left\lceil\frac{b-a}{h}\right\rceil$$
::: code
a = 0; b = 1; TOL = 1e-4; M2 = exp(1);
h = sqrt(12*TOL/((b-a)*M2));
N = ceil((b-a)/h)                       % immer aufrunden
x = linspace(a,b,N+1);
abs(trapz(x,exp(x)) - (exp(1)-1))       % tatsächlicher Fehler: unter TOL
:::
### Warum nicht einfach höherer Grad?
Schreibe $I(f)=(b-a)\sum\alpha_if(x_i)$. Die Vorfaktoren $\alpha_i$ heißen **Gewichte**. Fehler $\varepsilon$ in den Funktionswerten wirken höchstens mit dem Faktor $\sum|\alpha_i|$. Weil Konstanten exakt integriert werden, ist $\sum\alpha_i=1$. Sind alle Gewichte positiv, ist auch $\sum|\alpha_i|=1$: Die Formel ist stabil, sie verstärkt Fehler nicht ([[f-kondition]]). Mit negativen Gewichten wächst die Summe.

Der Code bestimmt die Gewichte aus der Forderung, dass $1,x,\dots,x^n$ exakt integriert werden. ‹vander› erzeugt dafür die Vandermonde-Matrix aus [[i-polynom]] (höchste Potenz links), ‹flipud› dreht die Reihenfolge der Zeilen um.
::: code
fprintf('%3s %12s %14s\n','n','min Gewicht','Summe |Gew.|')
for n = 1:12
    x = linspace(0,1,n+1);
    V = flipud(vander(x)');             % Zeile k: x.^(k-1)
    w = V\(1./(1:n+1))';                % exakt für 1, x, ..., x^n
    fprintf('%3d %12.4f %14.4f\n', n, min(w), sum(abs(w)));
end
:::
::: folie Grenze $n\ge7$
Folie 10 nennt Newton-Cotes-Formeln mit $n\ge7$ unbrauchbar. Negative Gewichte treten laut der Rechnung oben zuerst bei $n=8$ auf ($n=9$ ist noch einmal positiv). In der Klausur gilt die Aussage der Folie. Der Grund bleibt: negative Gewichte und oszillierende Polynome.
:::
::: aufgabe nsimp|Intervallzahl für Simpson
Wie viele Teilintervalle ‹N› braucht die zusammengesetzte Simpsonregel laut Fehlerschranke, damit $\int_0^{2}\sin(2x)\,dx$ auf $10^{-6}$ genau ist? Verwende $\max|f^{(4)}|=16$.
--- start
a = 0; b = 2; TOL = 1e-6; M4 = 16;
h =
N =
--- loesung
a = 0; b = 2; TOL = 1e-6; M4 = 16;
h = (2880*TOL/((b-a)*M4))^(1/4)
N = ceil((b-a)/h)
--- test
abs(h^4-2880e-6/32)<1e-12 ## h aus der Schranke stimmt
N==21 ## N ist aufgerundet richtig
--- tipp
$\frac{h^4}{2880}(b-a)M_4=\text{TOL}$ nach $h$ auflösen, vierte Wurzel ziehen.
:::
::: quiz
Eine Quadraturformel integriert $1, x, x^2, x^3$ exakt, $x^4$ nicht. Welche polynomiale Ordnung hat sie?
- 3
+ 4
- 5
= Ordnung $q$ heißt exakt bis Grad $q-1$. Hier ist $q-1=3$. Der Fehler der zusammengesetzten Formel geht dann mit $h^4$.
:::
`),
L('q-gauss', 'Gauß-Quadratur', 'Teil 5, Folien 16–20', String.raw`
Newton-Cotes gibt die Stützstellen vor und wählt nur die Gewichte. Gauß wählt **beides** optimal. Mit $n+1$ Stützstellen erreichst du damit die Ordnung $2n+2$, exakt sind also alle Polynome bis Grad $2n+1$ (Ordnung wie in [[q-fehler]]). Die Tilde in der Tabelle markiert Werte für das Standardintervall $[-1,1]$.
| $n$ | Stützstellen $\tilde x_k$ auf $[-1,1]$ | Gewichte $\tilde\alpha_k$ | Ordnung |
|---|---|---|---|
| 0 | $0$ | $2$ | 2 |
| 1 | $\pm\sqrt{1/3}$ | $1,\;1$ | 4 |
| 2 | $0,\;\pm\sqrt{3/5}$ | $\frac89,\;\frac59,\;\frac59$ | 6 |
### Auf das Intervall $[a,b]$ umrechnen
$$x_k=\frac{b-a}{2}\tilde x_k+\frac{b+a}{2},\qquad\alpha_k=\frac{b-a}{2}\tilde\alpha_k$$
::: code
f = @(x) exp(-x.^2); a = 0; b = 1;
xt = [-sqrt(3/5) 0 sqrt(3/5)];          % Tabelle, n = 2
wt = [5 8 5]/9;
x = (b-a)/2*xt + (b+a)/2;
w = (b-a)/2*wt;
G = sum(w.*f(x))                        % nur 3 Funktionsauswertungen
S = (b-a)/6*(f(a)+4*f((a+b)/2)+f(b));   % Simpson: auch 3
exakt = integral(f,a,b);
fprintf('Fehler Gauß %.1e, Simpson %.1e\n', abs(G-exakt), abs(S-exakt))
:::
### Woher kommen die Stützstellen?
Es sind die Nullstellen der Legendre-Polynome $P_1=x$, $P_2=\frac12(3x^2-1)$, $P_3=\frac12(5x^3-3x)$. ‹roots(p)› berechnet alle Nullstellen eines Polynoms aus seinen Koeffizienten (höchste Potenz zuerst), ‹sort› ordnet sie der Größe nach.
::: code
x = sort(roots([5/2 0 -3/2 0]))         % Nullstellen von P_3
V = [ones(1,3); x'; x'.^2];             % exakt für 1, x, x^2
w = V\[2; 0; 2/3]                       % Integrale von 1, x, x^2 über [-1,1]
:::
::: folie Index auf Folie 17
Dort steht „Nullstellen des $n$-ten Legendre-Polynoms“ für die $n+1$ Stellen $x_0,\dots,x_n$. $P_n$ hat aber nur $n$ Nullstellen. Zur Tabelle auf Folie 19 passt $P_{n+1}$: Für $n=1$ sind $\pm\sqrt{1/3}$ die Nullstellen von $P_2$. Frag im Zweifel nach, welche Zählung in der Klausur gilt.
:::
::: merke Vor- und Nachteile
**Plus:** höchste Ordnung bei gegebener Anzahl, alle Gewichte positiv, also stabil. **Minus:** Beim Halbieren von $h$ kann kein alter Funktionswert wiederverwendet werden, und Randpunkte fehlen. Zwei Varianten beheben das: **Gauß-Lobatto** nimmt die Ränder dazu, **Gauß-Kronrod** ergänzt neue Punkte so, dass die alten weiterverwendet werden. MATLABs ‹integral› arbeitet damit ([[q-adaptiv]]).
:::
::: aufgabe gauss2|Zwei-Punkt-Gauß programmieren
Schreibe ‹gauss2(f,a,b)› mit den zwei Gauß-Punkten ($n=1$). Teste, dass $\int_0^2x^3dx=4$ exakt herauskommt.
--- start
gauss2(@(x) x.^3, 0, 2)

function G = gauss2(f,a,b)

end
--- loesung
gauss2(@(x) x.^3, 0, 2)

function G = gauss2(f,a,b)
    xt = [-1 1]/sqrt(3);
    x = (b-a)/2*xt + (a+b)/2;
    G = (b-a)/2*sum(f(x));
end
--- test
abs(gauss2(@(x) x.^3,0,2)-4)<1e-12 ## x^3 exakt
abs(gauss2(@(x) x.^4,-1,1)-2/9)<1e-12 ## x^4 wird zu 2/9
abs(gauss2(@(x) 5+0*x,1,4)-15)<1e-12 ## Konstanten stimmen
--- verboten
integral
--- tipp
Beide Gewichte sind 1, nach dem Umrechnen $\frac{b-a}{2}$.
:::
`),
L('q-romberg', 'Romberg-Verfahren', 'Teil 5, Folien 21–28', String.raw`
Die Trapezsumme hat für glatte $f$ eine Entwicklung nur in **geraden** Potenzen:
$$T_h=I+c_2h^2+c_4h^4+c_6h^6+\dots$$
$I$ ist das exakte Integral, die $c_i$ sind feste, unbekannte Zahlen. Mit der Extrapolation aus [[d-ordnung]] wirst du die Fehlerterme nacheinander los. Aus $T_h$ und $T_{h/2}$ kannst du den $h^2$-Term wegkombinieren, danach den $h^4$-Term und so weiter. Das hochgestellte $(k)$ ist keine Potenz, sondern zählt die Extrapolationen:
$$T_h^{(k)}=\frac{2^{2k}\,T_{h/2}^{(k-1)}-T_h^{(k-1)}}{2^{2k}-1}$$
Die Ergebnisse stehen in einem Dreiecksschema, dem **Tableau**: jede Zeile halbiert $h$, jede Spalte extrapoliert einmal mehr. Das ergibt die Vorfaktoren $\frac{4\cdot\text{neu}-\text{alt}}{3}$, $\frac{16\cdot\text{neu}-\text{alt}}{15}$, $\frac{64\cdot\text{neu}-\text{alt}}{63}$. Spalte $k$ hat die Ordnung $2k+2$, Spalte 1 ist genau die Simpsonregel. Das Beispiel berechnet $\int_0^1\frac{1}{1+x}dx=\ln2$, in MATLAB ‹log(2)›.
::: code
f = @(x) 1./(1+x); a = 0; b = 1; m = 4;
R = zeros(m);
for i = 1:m                                  % erste Spalte: Trapezsummen
    x = linspace(a,b,2^(i-1)+1);
    R(i,1) = trapz(x,f(x));
end
for k = 2:m                                  % Extrapolation
    for i = k:m
        R(i,k) = (4^(k-1)*R(i,k-1) - R(i-1,k-1))/(4^(k-1)-1);
    end
end
format long
R
fprintf('Fehler: Trapez %.1e, Romberg %.1e\n', abs(R(m,1)-log(2)), abs(R(m,m)-log(2)))
:::
Mit nur 9 Funktionswerten liegt der Fehler bei $3\cdot10^{-7}$ statt $10^{-3}$.
### Funktionswerte wiederverwenden
Beim Halbieren sind alle alten Stützstellen wieder dabei. Neu sind nur die Mitten:
$$T_{h/2}=\tfrac12T_h+\tfrac h2\sum\text{(neue Mitten)}$$
### Abbruch
Fertig, sobald $\dfrac{|T^{(k)}-T^{(k-1)}|}{|T^{(k)}|}\le\text{TOL}$ in einer Zeile gilt.
### Wann es nicht funktioniert
$f$ muss oft genug stetig differenzierbar sein. Bei $\sqrt x$ auf $[0,1]$ ist die Ableitung in 0 unendlich:
::: code
f = @sqrt; m = 6; R = zeros(m);
for i = 1:m, x = linspace(0,1,2^(i-1)+1); R(i,1) = trapz(x,f(x)); end
for k = 2:m, for i = k:m, R(i,k) = (4^(k-1)*R(i,k-1)-R(i-1,k-1))/(4^(k-1)-1); end, end
semilogy(1:m,abs(R(:,1)-2/3),'o-',1:m,abs(diag(R)-2/3),'s-'); grid on
legend('Trapez','Romberg'); xlabel('Zeile'); title('sqrt(x): Extrapolation bringt kaum etwas')
:::
Auch Funktionen, die nur in einem kleinen Bereich stark schwingen, sind ein Problem: Das kleine $h$ gilt dann überall. Dafür gibt es adaptive Verfahren.
::: aufgabe romb|Romberg von Hand
Für ein Integral sind $T_h=1.5$, $T_{h/2}=1.375$ und $T_{h/4}=1.34375$ bekannt. Vervollständige das Tableau: ‹R11›, ‹R21› (Spalte 1) und ‹R22› (Spalte 2).
--- start
T1 = 1.5; T2 = 1.375; T3 = 1.34375;
R11 =
R21 =
R22 =
--- loesung
T1 = 1.5; T2 = 1.375; T3 = 1.34375;
R11 = (4*T2 - T1)/3
R21 = (4*T3 - T2)/3
R22 = (16*R21 - R11)/15
--- test
abs(R11-4/3)<1e-12 ## R11 = 4/3
abs(R21-4/3)<1e-12 ## R21 = 4/3
abs(R22-4/3)<1e-12 ## R22 = 4/3
--- tipp
Erste Extrapolation mit $\frac{4\cdot\text{neu}-\text{alt}}3$, zweite mit $\frac{16\cdot\text{neu}-\text{alt}}{15}$.
:::
::: quiz
Welche Ordnung hat die dritte Spalte $T^{(2)}$ im Romberg-Tableau?
- 4
+ 6
- 8
= Spalte $k$ hat die Ordnung $2k+2$. $T^{(0)}$ ist Trapez (2), $T^{(1)}$ Simpson (4), $T^{(2)}$ hat Ordnung 6.
:::
`),
L('q-adaptiv', 'Adaptive Verfahren und integral', 'Teil 5, Folien 29–34', String.raw`
Adaptive Verfahren machen das Intervall nur dort klein, wo es nötig ist. Dazu brauchen sie eine Fehlerschätzung **ohne** die exakte Lösung: Vergleiche eine grobe und eine feine Rechnung. $S_h$ ist dabei die Simpsonregel und $q$ ihre polynomiale Ordnung aus [[q-fehler]], also $q=4$.
$$I-S_h\approx\frac{2^q}{2^q-1}\left(S_{h/2}-S_h\right)$$
### Algorithmus mit Simpson ($q=4$)
1. Berechne $S^{(0)}$ auf $[a,b]$ und $S^{(1)}$ als Summe der beiden Hälften.
2. Ist $|S^{(0)}-S^{(1)}|\le(2^q-1)\,\text{TOL}=15\,\text{TOL}$, dann fertig.
3. Sonst: halbieren, TOL halbieren und beide Hälften genauso behandeln.
::: widget adaptiv
:::
::: code
f = @(x) 1./(1e-4 + x.^2);
[I,anz] = adaptiv(f,-1,1,1e-4);
exakt = 200*atan(100);
fprintf('adaptiv: %.8f, exakt %.8f, Fehler %.1e, %d Teilintervalle\n', I, exakt, abs(I-exakt), anz)

function [I,anz] = adaptiv(f,a,b,TOL)
    m = (a+b)/2;
    S = @(u,v) (v-u)/6*(f(u) + 4*f((u+v)/2) + f(v));
    S0 = S(a,b);
    S1 = S(a,m) + S(m,b);
    if abs(S0-S1) <= 15*TOL
        I = S1; anz = 1;
    else
        [I1,n1] = adaptiv(f,a,m,TOL/2);     % die Funktion ruft sich selbst auf
        [I2,n2] = adaptiv(f,m,b,TOL/2);
        I = I1 + I2; anz = n1 + n2;
    end
end
:::
Das Halbieren der Toleranz ist sehr vorsichtig, der echte Fehler liegt meist weit darunter. Viele Programme lassen es deshalb weg.
### Was du in der Praxis tippst
‹integral› rechnet, bis der geschätzte Fehler klein genug ist. Wie klein, legst du mit ‹'AbsTol'› (erlaubter absoluter Fehler) und ‹'RelTol'› (erlaubter relativer Fehler) fest, es genügt eine der beiden Bedingungen. ‹Inf› steht für unendlich.
::: code
f = @(x) exp(-x.^2);
integral(f,0,1)
integral(f,-Inf,Inf)                    % unendliche Grenzen gehen auch
integral(f,0,1,'RelTol',1e-12,'AbsTol',1e-14)
[Q,err] = quadgk(f,0,1);                % liefert zusätzlich eine Fehlerschranke
fprintf('quadgk: %.10f\n',Q)
:::
| Befehl | Verfahren | Hinweis |
|---|---|---|
| ‹integral› | adaptiv, Gauß-Kronrod ([[q-gauss]]) | Standard |
| ‹quadgk› | adaptiv, Gauß-Kronrod | gibt Fehlerschranke zurück |
| ‹quad› | adaptiv, Simpson | auf den Folien genannt, veraltet |
| ‹quadl› | adaptiv, Lobatto | auf den Folien genannt, veraltet |
| ‹trapz› | Trapez | für Messdaten |
| ‹integral2› | zweidimensional | $\iint f(x,y)\,dy\,dx$ |
::: achtung Punkte nicht vergessen
‹integral› übergibt einen ganzen Vektor. ‹integral(@(x) x^2,0,1)› bricht mit „Incorrect dimensions for raising a matrix to a power“ ab. Richtig: ‹x.^2›. Geht es nicht elementweise, hilft ‹'ArrayValued',true›: Dann ruft ‹integral› die Funktion für jeden Punkt einzeln auf.
:::
### Welches Verfahren wann?
- Sehr glatte Funktion: Newton-Cotes oder Gauß mit Romberg.
- Sonst: adaptiv.
- Nur Datenpunkte: ‹trapz›, oder Spline durchlegen und den integrieren.
::: aufgabe intgl|Bogenlänge
Die Länge des Graphen von $f$ über $[a,b]$ ist $\int_a^b\sqrt{1+f'(x)^2}\,dx$. Berechne die Bogenlänge ‹Lg› von $f(x)=\sin x$ auf $[0,2\pi]$ mit ‹integral›.
--- start
Lg =
--- loesung
Lg = integral(@(x) sqrt(1+cos(x).^2), 0, 2*pi)
--- test
abs(Lg-7.640395578)<1e-6 ## Bogenlänge stimmt
--- tipp
$f'(x)=\cos x$. Beim Quadrieren den Punkt setzen: ‹cos(x).^2›.
:::
::: aufgabe adfehler|Fehler schätzen
Eine Simpson-Rechnung liefert $S_h=0.7470$ und $S_{h/2}=0.7461$. Schätze den Fehler von $S_h$ mit der Formel der Vorlesung (‹E›) und entscheide, ob das Abbruchkriterium für ‹TOL = 1e-4› erfüllt ist (‹fertig› = ‹true› oder ‹false›).
--- start
S0 = 0.7470; S1 = 0.7461; TOL = 1e-4; q = 4;
E =
fertig =
--- loesung
S0 = 0.7470; S1 = 0.7461; TOL = 1e-4; q = 4;
E = 2^q/(2^q-1)*(S1-S0)
fertig = abs(S1-S0) <= (2^q-1)*TOL
--- test
abs(E+9.6e-4)<1e-9 ## Fehlerschätzung stimmt
isequal(logical(fertig),true) ## Kriterium: 9e-4 <= 15e-4
--- tipp
Kriterium: ‹abs(S1-S0) <= (2^q-1)*TOL›. Der Vergleich liefert direkt ‹true› oder ‹false›.
:::
`)]);
