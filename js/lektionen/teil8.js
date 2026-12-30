K(8, 'Nichtlineare Gleichungen', 'Fixpunkt, Bisektion, Newton, Systeme', [
L('n-fix', 'Fixpunktiteration', 'Teil 8, Folien 3–13', String.raw`
Viele Gleichungen wie $x-e^{-x}-1=0$ lassen sich nicht nach $x$ auflösen. Dann nähert man sich der Lösung schrittweise. Das heißt **Iteration**. Kommen die Werte der Lösung beliebig nahe, **konvergiert** sie, sonst **divergiert** sie.

Forme $f(x)=0$ in $x=g(x)$ um und iteriere $x_{i+1}=g(x_i)$. Bleibt die Folge stehen, ist $x^*=g(x^*)$ eine Nullstelle von $f$. So ein $x^*$ heißt **Fixpunkt**, der Stern markiert die exakte Lösung. Umformungen gibt es viele, zum Beispiel immer $g(x)=x+\alpha f(x)$ mit $\alpha\neq0$. **Ob** es konvergiert, hängt von $g$ ab.
::: widget cobweb
:::
::: code
% Folienbeispiel: x - exp(-x) - 1 = 0, exakt 1.278464542761074
g1 = @(x) exp(-x) + 1;
g3 = @(x) x + 0.5*(x - exp(-x) - 1);
g4 = @(x) x - 0.1*(x - exp(-x) - 1);
x = [1 1 1];
for i = 1:8
    x = [g1(x(1)) g3(x(2)) g4(x(3))];
    fprintf('%2d %10.4f %14.4g %10.4f\n', i, x);
end
:::
### Konvergenzkriterium
$$|g'(x)|<1\text{ in einer Umgebung von }x^*\;\Rightarrow\;\text{anziehend, lineare Konvergenz}$$
Der Fehler im Schritt $i$ ist $e_i=|x_i-x^*|$. Für große $i$ gilt $e_{i+1}\approx|g'(x^*)|\cdot e_i$. **Linear** heißt die Konvergenz, weil der Fehler in jedem Schritt mit etwa demselben Faktor schrumpft. Je kleiner $|g'(x^*)|$, desto schneller.
| $g(x)$ | $\lvert g'(x^*)\rvert$ | Ergebnis |
|---|---|---|
| $e^{-x}+1$ | 0.2785 | schnell |
| $-\ln(x-1)$ | 3.59 | divergiert |
| $x+0.5(x-e^{-x}-1)$ | 1.64 | divergiert |
| $x-0.1(x-e^{-x}-1)$ | 0.8722 | konvergiert langsam |
::: folie Ungenauer Wert auf Folie 13
Für $g_2(x)=-\ln(x-1)$ steht dort $|g_2'(x^*)|=3.7037$. Mit $x^*=1.27846$ ergibt $\frac1{x^*-1}$ den Wert 3.591. (3.7037 ist $\frac1{0.27}$.) An der Aussage ändert sich nichts: größer als 1, also abstoßend.
:::
::: merke Anziehend oder abstoßend?
$|g'(x^*)|<1$: anziehend. $|g'(x^*)|>1$: abstoßend, auch ein sehr guter Startwert hilft nicht. $g'(x^*)<0$: Die Folge springt um den Fixpunkt herum. $g'(x^*)>0$: Sie nähert sich von einer Seite.
:::
::: trick Den besten Faktor $\alpha$ wählen
Bei $g(x)=x+\alpha f(x)$ ist $g'=1+\alpha f'(x)$. Mit $\alpha=-\frac1{f'(x^*)}$ wird $g'=0$. Setzt du statt $x^*$ das aktuelle $x_i$ ein, hast du das Newton-Verfahren ([[n-newton]]).
:::
::: aufgabe fix1|Fixpunktiteration programmieren
Schreibe ‹fixpunkt(g,x0,tol,kmax)›. Sie iteriert, bis $|x_{i+1}-x_i|<$ ‹tol› ist, höchstens aber ‹kmax› Schritte. Rückgabe: letzter Wert ‹x› und Anzahl der Schritte ‹k›.
--- start
[x,k] = fixpunkt(@cos,1,1e-10,200)     % erwartet: x = 0.7391

function [x,k] = fixpunkt(g,x0,tol,kmax)

end
--- loesung
[x,k] = fixpunkt(@cos,1,1e-10,200)     % erwartet: x = 0.7391

function [x,k] = fixpunkt(g,x0,tol,kmax)
    x = x0;
    for k = 1:kmax
        xneu = g(x);
        d = abs(xneu - x);
        x = xneu;
        if d < tol, return, end
    end
end
--- test
abs(fixpunkt(@cos,1,1e-10,200)-0.739085133215161)<1e-9 ## cos(x) = x gelöst
abs(fixpunkt(@(x) exp(-x)+1,1,1e-12,100)-1.278464542761074)<1e-10 ## Folienbeispiel gelöst
k>20 && k<100 ## Schrittzahl plausibel
abs(fixpunkt(@(x) x+1,0,1e-3,5)-5)<1e-12 ## bricht nach kmax Schritten ab
--- tipp
Merke dir den alten Wert, bevor du ihn überschreibst.
‹return› verlässt die Funktion sofort. ‹break› geht genauso.
:::
`),
L('n-newton', 'Bisektion und Newton', 'Teil 8, Folien 14–20', String.raw`
### Bisektion: langsam, aber sicher
Voraussetzung: $f$ stetig und $f(a)\cdot f(b)<0$. Halbiere das Intervall und behalte die Hälfte mit dem Vorzeichenwechsel. Der Fehler halbiert sich in jedem Schritt: linear mit dem Faktor $S=\frac12$. $\varepsilon$ ist in der Formel die gewünschte Genauigkeit, nicht die Maschinengenauigkeit:
$$\text{Schritte für Genauigkeit }\varepsilon:\quad n\ge\log_2\frac{b-a}{\varepsilon}$$
Zehn Schritte bringen drei Dezimalstellen.
### Newton: der Tangente folgen
$$x_{i+1}=x_i-\frac{f(x_i)}{f'(x_i)}$$
::: widget newton
:::
::: code
f  = @(x) x - exp(-x) - 1;
fs = @(x) 1 + exp(-x);
x = 1; xe = 1.278464542761074;
for i = 1:5
    x = x - f(x)/fs(x);
    fprintf('%d  %.15f  Fehler %.1e\n', i, x, abs(x-xe));
end
:::
Die Zahl der richtigen Stellen **verdoppelt** sich etwa pro Schritt. Das ist quadratische Konvergenz: $|x^*-x_{i+1}|=C\,|x^*-x_i|^2$ mit $C=\left|\frac{f''}{2f'}\right|$.
Als Fixpunktiteration gesehen ist $g(x)=x-\frac{f(x)}{f'(x)}$ mit $g'(x)=\frac{f(x)f''(x)}{f'(x)^2}$. An der Nullstelle ist $g'(x^*)=0$, falls $f'(x^*)\ne0$. Schneller geht lineare Konvergenz nicht, sie wird quadratisch.
::: achtung Nur lokal
Newton konvergiert sicher nur nahe der Nullstelle. Ist $f'(x_i)$ fast null, schießt die Tangente weit weg. Probier im Bild oben $f(x)=\arctan x$ (in MATLAB ‹atan›) mit $x_0=1.5$.
:::
::: trick ‹fzero› statt selbst programmieren
‹fzero(f,x0)› sucht in der Nähe von ‹x0›. ‹fzero(f,[a b])› ist sicherer, braucht aber einen Vorzeichenwechsel. Intern kombiniert es Bisektion, Sekante ([[n-sekante]]) und Interpolation. Für Polynome liefert ‹roots(p)› **alle** Nullstellen, auch komplexe.
:::
::: code
f = @(x) x - exp(-x) - 1;
fzero(f,1)
fzero(f,[0 2])
roots([1 0 -2 -5])
:::
::: aufgabe newton1|Newton-Verfahren programmieren
Schreibe ‹newton(f,fs,x0,tol,kmax)›. Abbruch, wenn der Schritt $|x_{i+1}-x_i|<$ ‹tol› ist oder nach ‹kmax› Schritten.
--- start
[x,k] = newton(@(x) x^2-2, @(x) 2*x, 1, 1e-12, 50)

function [x,k] = newton(f,fs,x0,tol,kmax)

end
--- loesung
[x,k] = newton(@(x) x^2-2, @(x) 2*x, 1, 1e-12, 50)

function [x,k] = newton(f,fs,x0,tol,kmax)
    x = x0;
    for k = 1:kmax
        dx = -f(x)/fs(x);
        x = x + dx;
        if abs(dx) < tol, break, end
    end
end
--- test
abs(newton(@(x) x^2-2,@(x) 2*x,1,1e-12,50)-sqrt(2))<1e-12 ## Wurzel 2
abs(newton(@(x) x-exp(-x)-1,@(x) 1+exp(-x),1,1e-12,50)-1.278464542761074)<1e-12 ## Folienbeispiel
k<10 ## weniger als 10 Schritte
--- verboten
fzero
--- tipp
Schritt ausrechnen: ‹dx = -f(x)/fs(x);›, addieren, dann ‹abs(dx) < tol› prüfen.
:::
::: aufgabe bis1|Schritte der Bisektion
Wie viele Schritte ‹n› braucht die Bisektion auf $[1,2]$ mindestens, damit das Intervall kürzer als $10^{-6}$ ist?
--- start
n =
--- loesung
n = ceil(log2((2-1)/1e-6))
--- test
n==20 ## 20 Schritte
--- tipp
Nach $n$ Schritten ist das Intervall $\frac{b-a}{2^n}$ lang. Mit ‹log2› auflösen und aufrunden.
:::
`),
L('n-sekante', 'Sekante, mehrfache Nullstellen, Hybrid', 'Teil 8, Folien 21–27', String.raw`
Newton hat drei Schwachstellen, zu jeder gibt es eine Abhilfe.
### 1. Keine Ableitung: Sekantenverfahren
Ersetze $f'(x_i)$ durch die Steigung durch die letzten zwei Punkte:
$$x_{i+1}=x_i-\frac{x_i-x_{i-1}}{f(x_i)-f(x_{i-1})}\,f(x_i)$$
::: code
f = @(x) x - exp(-x) - 1;
x0 = 1; x1 = 2;
for i = 2:7
    x2 = x1 - (x1-x0)/(f(x1)-f(x0))*f(x1);
    fprintf('%d  %.15f\n', i, x2);
    if abs(x2-x1) < 1e-14, break, end
    x0 = x1; x1 = x2;
end
:::
Die **Konvergenzordnung** ist der Exponent $p$ in $e_{i+1}\approx C\,e_i^{\,p}$: 1 ist linear, 2 quadratisch. Hier ist sie etwa 1.62, also schneller als linear (*superlinear*), aber nicht quadratisch. Dafür kostet ein Schritt nur **eine** neue Funktionsauswertung, Newton braucht zwei ($f$ und $f'$).
### 2. Mehrfache Nullstelle: Newton wird langsam
Eine Nullstelle ist $m$-fach, wenn sich $f$ dort wie $(x-x^*)^m$ verhält. Bei $m\ge2$ berührt der Graph die Achse nur flach, auch $f'$ ist dort null. Für Newton als Fixpunktiteration ist dann $g'(x^*)=1-\frac1m$. Die Konvergenz ist nur noch linear. Mit bekanntem $m$ hilft
$$x_{i+1}=x_i-m\cdot\frac{f(x_i)}{f'(x_i)}$$
::: code
f = @(x) (x-1).^3; fs = @(x) 3*(x-1).^2;     % dreifache Nullstelle bei 1
x = 2; y = 2;
for i = 1:6
    x = x - f(x)/fs(x);
    if fs(y) ~= 0, y = y - 3*f(y)/fs(y); end
    fprintf('%d  Newton %.6f   mit m=3: %.6f\n', i, x, y);
end
:::
Ist $m$ unbekannt, wende Newton auf $\frac{f(x)}{f'(x)}$ an. Das hat dort eine einfache Nullstelle, braucht aber $f''$:
$$x_{i+1}=x_i-\frac{f(x_i)\,f'(x_i)}{f'(x_i)^2-f(x_i)f''(x_i)}$$
::: trick Vielfachheit aus der Iteration ablesen
Aus dem Quotienten aufeinanderfolgender Schritte $S\approx\frac{|x_{i+1}-x_i|}{|x_i-x_{i-1}|}$ folgt $m\approx\frac1{1-S}$. Bei $S\approx0.67$ ist $m=3$.
:::
### 3. Schlechter Startwert: absichern
- **Globales Newton-Verfahren** (Safeguarded Method): Halte ein Intervall $[a,b]$ mit Vorzeichenwechsel. Landet der Newton-Schritt außerhalb, mach stattdessen einen Bisektionsschritt.
- **Gedämpftes Newton-Verfahren**: nur einen Teil des Schritts gehen, $x_{i+1}=x_i+\lambda\Delta x$ mit $\lambda<1$.
::: code
f = @(x) atan(x); fs = @(x) 1/(1+x^2);
a = -1; b = 4; x = 3;                        % reines Newton divergiert hier
for i = 1:20
    xn = x - f(x)/fs(x); art = 'Newton';
    if xn < a || xn > b
        xn = (a+b)/2; art = 'Bisektion';
    end
    if f(a)*f(xn) < 0, b = xn; else, a = xn; end
    fprintf('%2d  %-9s %12.8f\n', i, art, xn);
    if abs(xn-x) < 1e-10, break, end
    x = xn;
end
:::
| Verfahren | Ordnung | Pro Schritt | Sicher? |
|---|---|---|---|
| Fixpunkt | 1 (Faktor $\lvert g'\rvert$) | 1× $g$ | nur bei $\lvert g'\rvert<1$ |
| Bisektion | 1 (Faktor ½) | 1× $f$ | ja, mit Vorzeichenwechsel |
| Sekante | ≈ 1.62 | 1× $f$ | lokal |
| Newton | 2 | $f$ und $f'$ | lokal |
| Newton, $m$-fache Nullstelle | 1 (Faktor $1-\frac1m$) | $f$ und $f'$ | lokal |
::: aufgabe sek1|Sekantenverfahren programmieren
Schreibe ‹sekante(f,x0,x1,tol,kmax)›.
--- start
x = sekante(@(x) x^3-x-2, 1, 2, 1e-12, 50)    % erwartet: 1.5214

function x1 = sekante(f,x0,x1,tol,kmax)

end
--- loesung
x = sekante(@(x) x^3-x-2, 1, 2, 1e-12, 50)    % erwartet: 1.5214

function x1 = sekante(f,x0,x1,tol,kmax)
    f0 = f(x0); f1 = f(x1);
    for k = 1:kmax
        x2 = x1 - (x1-x0)/(f1-f0)*f1;
        x0 = x1; f0 = f1;
        x1 = x2; f1 = f(x1);
        if abs(x1-x0) < tol || f1 == f0, break, end
    end
end
--- test
abs(sekante(@(x) x^3-x-2,1,2,1e-12,50)-1.521379706804568)<1e-10 ## x^3-x-2 gelöst
abs(sekante(@(x) x-exp(-x)-1,1,2,1e-12,50)-1.278464542761074)<1e-10 ## Folienbeispiel gelöst
--- verboten
fzero
--- tipp
Nach jedem Schritt aufrücken: ‹x0 = x1; x1 = x2;›
Ist ‹f1 == f0›, teilst du im nächsten Schritt durch 0. Brich vorher ab.
:::
`),
L('n-systeme', 'Nichtlineare Gleichungssysteme', 'Teil 8, Folien 28–39', String.raw`
Aus der Ableitung wird die **Jacobi-Matrix**, aus der Division ein lineares Gleichungssystem:
$$J(x^{(k)})\cdot\Delta x=-f(x^{(k)}),\qquad x^{(k+1)}=x^{(k)}+\Delta x$$
Das hochgestellte $(k)$ ist die Nummer des Schritts, keine Potenz, denn der Index unten wird für die Komponenten $x_1,x_2$ gebraucht. Zeile $i$ von $J$ enthält die Ableitungen von $f_i$, Spalte $j$ gehört zu $x_j$.
### Das Folienbeispiel
$$\begin{aligned}x_1+5x_2^2-x_2^3-2x_2&=13\\x_1+x_2^2+x_2^3-14x_2&=29\end{aligned}$$
In den eckigen Klammern beginnt ein Zeilenumbruch eine neue Matrixzeile, genau wie ein Semikolon.
::: code
F = @(x) [x(1)+5*x(2)^2-x(2)^3-2*x(2)-13
          x(1)+x(2)^2+x(2)^3-14*x(2)-29];
J = @(x) [1, 10*x(2)-3*x(2)^2-2
          1, 2*x(2)+3*x(2)^2-14];
x = [3;3];
for k = 1:7
    dx = -J(x)\F(x);                    % LGS lösen, nie inv(J)
    x = x + dx;
    fprintf('%d  %16.13f %16.13f\n', k, x);
end
:::
::: merke Aufwand
Pro Schritt $O(n^3)$ für das LGS und $O(n^2)$ Einträge für die Jacobi-Matrix. Bisektion gibt es im Mehrdimensionalen nicht, als Absicherung bleibt nur die Dämpfung ([[n-sekante]]).
:::
### Fixpunktiteration mit Systemen
$x^{(k+1)}=g(x^{(k)})$ konvergiert lokal, wenn der **Spektralradius** (größter Eigenwertbetrag) der Jacobi-Matrix von $g$ am Fixpunkt kleiner als 1 ist.
::: code
G1 = [0 -42; 0.5 -4];                   % Variante 1 im Fixpunkt (5,4)
G2 = [0 10; -0.01 0.58];                % Variante 2
eig(G1)
rho1 = max(abs(eig(G1)))                % > 1: abstoßend
rho2 = max(abs(eig(G2)))                % < 1: anziehend
:::
::: folie Tippfehler auf Folie 33
In der Zeile $k=9$ steht $x_2=3.9844$, das ist eine Kopie aus Zeile 6. Nachgerechnet ergibt sich dort 3.9997:
:::
::: code
g = @(x) [-5*x(2)^2+x(2)^3+2*x(2)+13; -(x(1)+x(2)^2+x(2)^3-114*x(2)-29)/100];
x = [3;3];
for k = 1:10
    x = g(x); fprintf('%2d %8.4f %8.4f\n', k, x);
end
:::
::: trick Jacobi-Matrix nicht von Hand ableiten
Spaltenweise mit Differenzenquotienten ([[d-h]]): Störe eine Variable nach der anderen. Für kleine Systeme ohne Optimization Toolbox geht auch ‹fminsearch(@(x) norm(F(x)),x0)›. ‹fminsearch› sucht ein Minimum, und die Länge von $F(x)$ ist genau an der Lösung minimal, nämlich 0. Das kommt ganz ohne Ableitung aus.
:::
::: code
F = @(x) [x(1)+5*x(2)^2-x(2)^3-2*x(2)-13; x(1)+x(2)^2+x(2)^3-14*x(2)-29];
x = fminsearch(@(x) norm(F(x)), [3 3])  % nur grob, dafür ohne Ableitung
:::
::: achtung ‹fsolve› braucht die Optimization Toolbox
Dieses Zusatzpaket gehört nicht zum Grundumfang. Ohne es meldet ‹fsolve› einen Fehler, auch hier im Tutorial. Newton selbst zu schreiben sind nur ein paar Zeilen, siehe Aufgabe.
:::
### Anwendung: Optimierung
Der Gradient $\nabla r$ ist der Vektor der partiellen Ableitungen. An einem Minimum von $r(x_1,x_2)$ ist er null. $\nabla r=0$ ist ein nichtlineares Gleichungssystem, seine Jacobi-Matrix ist die **Hesse-Matrix**, die Matrix aller zweiten Ableitungen von $r$.
::: aufgabe newtonsys|Newton für Systeme
Schreibe ‹newtonsys(F,x0,tol,kmax)›, das die Jacobi-Matrix **numerisch** mit Vorwärtsdifferenzen ($h=10^{-7}$) berechnet. Teste es am Schnitt des Kreises $x^2+y^2=4$ mit der Hyperbel $xy=1$.
--- start
F = @(x) [x(1)^2+x(2)^2-4; x(1)*x(2)-1];
x = newtonsys(F,[2;1],1e-10,50)

function x = newtonsys(F,x,tol,kmax)
    n = numel(x); h = 1e-7;
    for k = 1:kmax
        Fx = F(x);
        J = zeros(n);
        for j = 1:n

        end

    end
end
--- loesung
F = @(x) [x(1)^2+x(2)^2-4; x(1)*x(2)-1];
x = newtonsys(F,[2;1],1e-10,50)

function x = newtonsys(F,x,tol,kmax)
    n = numel(x); h = 1e-7;
    for k = 1:kmax
        Fx = F(x);
        J = zeros(n);
        for j = 1:n
            xh = x; xh(j) = xh(j) + h;
            J(:,j) = (F(xh) - Fx)/h;
        end
        dx = -J\Fx;
        x = x + dx;
        if norm(dx) < tol, break, end
    end
end
--- test
norm([x(1)^2+x(2)^2-4; x(1)*x(2)-1])<1e-8 ## x löst Kreis und Hyperbel
norm(newtonsys(@(x) [x(1)+5*x(2)^2-x(2)^3-2*x(2)-13; x(1)+x(2)^2+x(2)^3-14*x(2)-29],[3;3],1e-10,50)-[5;4])<1e-7 ## Folienbeispiel ergibt (5,4)
--- tipp
Spalte $j$: Kopie von ‹x› nehmen, Eintrag ‹j› um ‹h› erhöhen, ‹(F(xh)-Fx)/h› in ‹J(:,j)› schreiben.
Danach wie im Folienbeispiel: ‹dx = -J\Fx; x = x + dx;›
:::
`)]);
