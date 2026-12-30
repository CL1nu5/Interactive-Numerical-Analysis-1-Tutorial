K(7, 'Lineare Ausgleichsrechnung', 'Normalengleichung, QR, Regression', [
L('a-normal', 'Problem aufstellen, Normalengleichung', 'Teil 7, Folien 3–16', String.raw`
Du hast $m$ Messpunkte $(t_k,b_k)$, aber nur $n<m$ Parameter. Das System $A\alpha=b$ ist überbestimmt (mehr Gleichungen als Unbekannte) und meist unlösbar. Gesucht ist die beste Näherung im Sinn der kleinsten Quadrate:
$$\min_\alpha\|b-A\alpha\|_2$$
Übrig bleibt ein Rest $b-A\alpha$, das Residuum ([[l-kondition]]). Seine Länge soll so klein wie möglich werden.

Bei der **Interpolation** ([[i-polynom]]) geht die Kurve durch alle Punkte. Beim **Ausgleich** geht sie möglichst nah daran vorbei. Das ist richtig, wenn die Daten Messfehler enthalten.
::: widget ausgleich
:::
### Schritt 1: die Matrix $A$
Der Ansatz $f(t)=\alpha_1f_1(t)+\dots+\alpha_nf_n(t)$ ist linear in den **Parametern**. Die Funktionen $f_j$ dürfen beliebig sein. Jede Spalte von $A$ gehört zu einer Ansatzfunktion, jede Zeile zu einem Messpunkt.
| Ansatz | Spalten von $A$ |
|---|---|
| $\alpha_1+\alpha_2t$ | ‹[ones(m,1) t]› |
| $\alpha_1+\alpha_2t+\alpha_3t^2$ | ‹[ones(m,1) t t.^2]› |
| $\alpha_1\sin t+\alpha_2\cos t$ | ‹[sin(t) cos(t)]› |
### Schritt 2: Normalengleichung
$$A^TA\,\alpha=A^Tb$$
Geometrisch: Der Rest $b-A\alpha$ steht senkrecht auf allen Spalten von $A$. Eindeutig lösbar, wenn die Spalten linear unabhängig sind ($\operatorname{rang}A=n$).
::: code
t = [-2 -1 0 1 2]'; b = [1 2 2 3 3]';   % Beispiel Folie 15
A = [ones(5,1) t];
AtA = A'*A
Atb = A'*b
alpha = AtA\Atb                         % 11/5 und 1/2
residuum = norm(b - A*alpha)            % sqrt(3/10)
plot(t,b,'o',t,A*alpha,'-'); grid on; legend('Daten','Gerade','Location','northwest')
:::
### Effizient mit Cholesky
$A^TA$ ist symmetrisch positiv definit, wenn die Spalten von $A$ linear unabhängig sind. Dann funktioniert die Cholesky-Zerlegung aus [[l-chol]]. Also: $C=A^TA$, $d=A^Tb$, $C=GG^T$, dann $Gy=d$ und $G^T\alpha=y$. Aufwand $mn^2+\frac13n^3$.
::: code
t = [-2 -1 0 1 2]'; b = [1 2 2 3 3]'; A = [ones(5,1) t];
G = chol(A'*A,'lower');
y = G\(A'*b);
alpha = G'\y
:::
::: trick Drei Einzeiler
‹alpha = A\b› löst das Ausgleichsproblem direkt (intern mit QR). Für Polynome genügt ‹p = polyfit(t,b,1)›, die höchste Potenz steht vorn. ‹[p,S] = polyfit(…)› liefert in ‹S.normr› gleich die Norm des Residuums. (‹S› ist eine Struktur mit benannten Fächern, siehe [[i-routinen]].)
:::
::: folie Tippfehler auf Folie 13
Dort steht $b\in\mathbb R^n$. Richtig ist $b\in\mathbb R^m$: Es gibt so viele Werte wie Messpunkte.
:::
::: aufgabe normal1|Ausgleichsparabel
Lege eine Parabel $f(t)=\alpha_1+\alpha_2t+\alpha_3t^2$ durch die Daten. Stelle ‹A› auf und löse die **Normalengleichung**. ‹r› ist die Norm des Residuums.
--- start
t = [0 1 2 3 4]'; b = [1.1 1.9 5.2 9.8 17.1]';
A =
alpha =
r =
--- loesung
t = [0 1 2 3 4]'; b = [1.1 1.9 5.2 9.8 17.1]';
A = [ones(5,1) t t.^2];
alpha = (A'*A)\(A'*b)
r = norm(b - A*alpha)
--- test
isequal(size(A),[5 3]) ## A hat 5 Zeilen und 3 Spalten
norm(alpha-flip(polyfit((0:4)',[1.1 1.9 5.2 9.8 17.1]',2))')<1e-8 ## Koeffizienten stimmen
abs(r-norm([1.1 1.9 5.2 9.8 17.1]'-[ones(5,1) (0:4)' (0:4)'.^2]*alpha))<1e-9 ## Residuum stimmt
--- tipp
Drei Spalten: Einsen, ‹t›, ‹t.^2›.
Klammern setzen: ‹(A'*A)\(A'*b)›.
:::
::: quiz
Welcher Ansatz ist **kein** lineares Ausgleichsproblem?
- $\alpha_1+\alpha_2\sin(3t)$
- $\alpha_1t^2+\alpha_2e^{t}$
+ $\alpha_1e^{\alpha_2t}$
= Linear müssen die Parameter vorkommen, nicht $t$. Bei $\alpha_1e^{\alpha_2t}$ steht $\alpha_2$ im Exponenten. Logarithmieren hilft, siehe übernächste Lektion.
:::
`),
L('a-qr', 'Lösung mit QR', 'Teil 7, Folien 17–26', String.raw`
Die Normalengleichung hat einen Haken: $\kappa_2(A^TA)=\kappa_2(A)^2$. Aus $10^{9}$ wird $10^{18}$, dann ist keine Stelle mehr richtig (Faustregel zum Stellenverlust: [[l-kondition]]).
### Das Beispiel von Sauer (Folie 18)
Die Daten stammen exakt aus $1+t+\dots+t^7$. Alle acht Koeffizienten müssten 1 sein. ‹t.^(0:7)› verbindet eine Spalte mit einer Zeile, MATLAB bildet dann automatisch alle Kombinationen (mehr in [[t-code]]). ‹warning off› schaltet kurz die Warnung vor der schlechten Kondition stumm.
::: code
t = 2 + 0.2*(0:9)';
A = t.^(0:7);                           % Vandermonde-Matrix in einer Zeile
y = sum(A,2);
warning off
normal = (A'*A)\(A'*y);
warning on
mitQR = A\y;
fprintf('%14s %14s\n','Normalengl.','QR')
fprintf('%14.6f %14.6f\n',[normal mitQR]')
fprintf('cond(A) = %.1e, cond(A''*A) = %.1e\n', cond(A), cond(A'*A))
:::
Welche falschen Zahlen die Normalengleichung genau liefert, hängt vom Rechner ab. Auf der Folie stehen andere als hier. Das ist typisch: Übrig sind nur Rundungsfehler.
### Lösung über orthogonale Transformation
Orthogonale Matrizen ändern die 2-Norm (die Länge) nicht, siehe [[l-qr]]. Transformiere $A$ auf Dreiecksform:
$$Q^TA=\begin{pmatrix}R\\0\end{pmatrix},\quad Q^Tb=\begin{pmatrix}b_1\\b_2\end{pmatrix}\;\Rightarrow\;R\,\alpha=b_1,\quad\text{Fehler}=\|b_2\|_2$$
::: code
t = [-2 -1 0 1 2]'; b = [1 2 2 3 3]'; A = [ones(5,1) t];
[Q,R] = qr(A);
c = Q'*b;
n = 2;
alpha = R(1:n,1:n)\c(1:n)               % 11/5 und 1/2
residuum = norm(c(n+1:end))             % sqrt(3/10) = 0.5477
:::
Das Residuum bekommst du geschenkt: Es steckt in den unteren Zeilen von $Q^Tb$.
::: trick Sparsame QR-Zerlegung
Bei vielen Messpunkten wäre $Q$ riesig ($m\times m$). ‹[Q,R] = qr(A,0)› berechnet nur die ersten $n$ Spalten: ‹alpha = R\(Q'*b)›.
:::
| | Normalengleichung | QR |
|---|---|---|
| Aufwand für $m\gg n$ | $mn^2$ | $2mn^2$ |
| Kondition | wird quadriert | bleibt erhalten |
| Nimm es bei | guter Kondition, sehr vielen Daten | schlechter Kondition, im Zweifel immer |
::: aufgabe qr1|Ausgleich mit QR
Passe $f(t)=\alpha_1+\alpha_2\sin t$ an die Daten an. Verwende ‹qr› und lies das Residuum ‹r› aus $Q^Tb$ ab.
--- start
t = (0:5)'; b = [2.1 4.4 4.7 2.2 -0.1 -0.8]';
A =
[Q,R] = qr(A);
c = Q'*b;
alpha =
r =
--- loesung
t = (0:5)'; b = [2.1 4.4 4.7 2.2 -0.1 -0.8]';
A = [ones(6,1) sin(t)];
[Q,R] = qr(A);
c = Q'*b;
alpha = R(1:2,1:2)\c(1:2)
r = norm(c(3:end))
--- test
norm(alpha-[ones(6,1) sin((0:5)')]\[2.1 4.4 4.7 2.2 -0.1 -0.8]')<1e-10 ## Parameter stimmen
abs(r-norm(b-A*alpha))<1e-10 ## Residuum stimmt
--- tipp
Zwei Ansatzfunktionen, also zwei Spalten: Einsen und ‹sin(t)›.
Die ersten zwei Einträge von ‹c› bestimmen $\alpha$, die restlichen vier das Residuum.
:::
::: quiz
$\kappa_2(A)=10^6$. Wie viele Stellen kannst du ungefähr erwarten (bei 16 Stellen Rechengenauigkeit)?
- Normalengleichung 10, QR 10
+ Normalengleichung 4, QR 10
- Normalengleichung 10, QR 4
= Die Normalengleichung arbeitet mit $\kappa^2=10^{12}$, also $16-12=4$ Stellen.
:::
`),
L('a-praxis', 'Modelle, Skalierung, Regularisierung', 'Teil 7, Folien 5–11 und 27–29', String.raw`
### Nichtlineares Modell, lineares Problem
Exponentielles Wachstum $f(t)=c\,e^{\lambda t}$ ist nichtlinear in $\lambda$. Logarithmieren macht daraus eine Gerade: $\ln f=\ln c+\lambda t$.
::: code
t = (0:5)'; b = [2.0 2.9 4.5 6.6 10.1 14.8]';
p = polyfit(t,log(b),1);
lambda = p(1)
c = exp(p(2))
tt = linspace(0,5,100);
plot(t,b,'o',tt,c*exp(lambda*tt)); grid on
legend('Daten','c e^{\lambda t}','Location','northwest')
:::
| Modell | Umformung | Gerade in |
|---|---|---|
| $c\,e^{\lambda t}$ | $\ln y=\ln c+\lambda t$ | $t$, $\ln y$ |
| $c\,t^{p}$ | $\ln y=\ln c+p\ln t$ | $\ln t$, $\ln y$ |
| $\frac{1}{a+bt}$ | $\frac1y=a+bt$ | $t$, $\frac1y$ |
Damit wird der Fehler im **Logarithmus** minimiert, nicht der ursprüngliche. Das Ergebnis weicht leicht vom echten nichtlinearen Ausgleich ab.
::: trick Fehlerordnung automatisch bestimmen
$e=C\,h^p$ ist das zweite Modell. ‹p = polyfit(log(h),log(e),1)› liefert in ‹p(1)› die Ordnung aus allen Messwerten auf einmal.
:::
### Große Zahlen vorher skalieren
Jahreszahlen wie 1950 in der dritten Potenz zerstören die Kondition. Zentriere vorher: Mittelwert abziehen und durch die Breite teilen, damit alle Werte nahe 0 liegen.

‹polyfit› macht das selbst, wenn du drei Ausgaben verlangst: In ‹mu› stehen Mittelwert und Standardabweichung. ‹polyval› braucht dieses ‹mu› dann als viertes Argument. Das leere ‹[]› davor überspringt das dritte.
::: code
jahr = (1950:10:2020)'; pop = [2.5 3.0 3.7 4.4 5.3 6.1 7.0 7.8]';   % Milliarden, gerundet
A = [ones(8,1) jahr jahr.^2 jahr.^3];
s = (jahr-1985)/35;
As = [ones(8,1) s s.^2 s.^3];
fprintf('cond ohne Skalierung %.1e, mit %.1f\n', cond(A), cond(As))
[p,S,mu] = polyfit(jahr,pop,3);         % polyfit skaliert selbst: (t-mu(1))/mu(2)
prognose = polyval(p,2030,[],mu)
:::
### Überanpassung
Mehr Parameter machen das Residuum immer kleiner, die Vorhersage aber irgendwann schlechter. Im Grenzfall $n=m$ landest du wieder bei der Interpolation.
### Tikhonov-Regularisierung
Bei schlecht gestellten Problemen (Gegenteil von gut gestellt, [[f-kondition]]) bestimmen Messfehler die Lösung. Bestrafe deshalb große Parameter:
$$\min_\alpha\|A\alpha-b\|_2^2+\gamma^2\|\alpha\|_2^2$$
$\gamma$ legt fest, wie stark die Strafe ist. Das ist wieder ein normales Ausgleichsproblem mit angehängten Zeilen (‹rng(1)› macht die Zufallszahlen wiederholbar):
::: code
t = linspace(0,1,12)'; A = t.^(0:9);
rng(1); b = sin(2*pi*t) + 0.05*(2*rand(12,1)-1);     % gestörte Daten
n = 10; tt = linspace(0,1,200)'; g = 1e-3;
a0 = A\b;
aR = [A; g*eye(n)]\[b; zeros(n,1)];     % Tikhonov
fprintf('Norm der Parameter: ohne %.0f, mit %.1f\n', norm(a0), norm(aR))
plot(t,b,'ko',tt,(tt.^(0:9))*a0,'--',tt,(tt.^(0:9))*aR,'-')
legend('Daten','ohne','mit Regularisierung'); grid on; ylim([-1.5 1.5])
:::
::: aufgabe potenz|Potenzgesetz anpassen
Zwischen Umlaufzeit $T$ und Bahnradius $a$ der Planeten gilt $T=c\,a^p$. Bestimme ‹p› und ‹c› durch Logarithmieren (Daten in Jahren und astronomischen Einheiten).
--- start
a = [0.387 0.723 1 1.524 5.203 9.537]';
T = [0.241 0.615 1 1.881 11.86 29.45]';

p =
c =
--- loesung
a = [0.387 0.723 1 1.524 5.203 9.537]';
T = [0.241 0.615 1 1.881 11.86 29.45]';
q = polyfit(log(a),log(T),1);
p = q(1)
c = exp(q(2))
--- test
abs(p-1.5)<0.01 ## p ist etwa 3/2 (drittes Keplersches Gesetz)
abs(c-1)<0.01 ## c ist etwa 1
--- tipp
$\ln T=\ln c+p\ln a$ ist eine Gerade in $\ln a$.
Achsenabschnitt ist $\ln c$, also am Ende ‹exp› anwenden.
:::
`)]);
