K(9, 'Abkürzungen und Tricks', 'Kürzer schreiben, schneller prüfen', [
L('t-code', 'Kürzer und schneller schreiben', 'Ergänzung, nicht auf den Folien', String.raw`
### Schleifen ersetzen
| Statt Schleife | Kurz |
|---|---|
| Summe von $x_i^2$ | ‹sum(x.^2)› oder ‹x'*x› |
| größtes Element mit Position | ‹[m,i] = max(x)› |
| alle Differenzen $x_{i+1}-x_i$ | ‹diff(x)› |
| Produkt ohne Element ‹k› | ‹prod(x([1:k-1, k+1:end]))› |
| Werte über 3 zählen | ‹sum(x>3)› |
| negative Werte auf 0 setzen | ‹x(x<0) = 0› |
| laufende Summe | ‹cumsum(x)› |
### Implizite Erweiterung
Zeile und Spalte dürfen gemischt werden. MATLAB bildet dann automatisch alle Kombinationen. Damit wird die Vandermonde-Matrix ein Einzeiler, ebenso alle paarweisen Abstände.
::: code
t = [1; 2; 3];
V = t.^(0:3)               % Vandermonde-Matrix
D = abs(t - t')            % alle Abstände |t_i - t_j|
:::
### Funktionen auf jedes Element anwenden
Ist eine Funktion nicht elementweise geschrieben, hilft ‹arrayfun›. Mehrere Verfahren sammelst du in einem *Cell-Array* ‹{…}›. Anders als eine Matrix darf es beliebige Dinge enthalten, auch Funktionen. Auf den Inhalt greifst du mit geschweiften Klammern zu: ‹verf{k}›.
::: code
f = @(x) x^2 + 1;                       % ohne Punkt!
arrayfun(f,1:4)
verf = {@(f,a,b) (b-a)*(f(a)+f(b))/2, @(f,a,b) (b-a)/6*(f(a)+4*f((a+b)/2)+f(b))};
for k = 1:2
    fprintf('Verfahren %d: %.6f\n', k, verf{k}(@exp,0,1));
end
:::
### Kurzform für Namen und Werte
MATLAB-Versionen heißen nach Jahr und Halbjahr, a oder b. Seit R2021a geht ‹plot(x,y,LineWidth=2)› statt ‹plot(x,y,'LineWidth',2)›. Funktionen dürfen seit R2024a an jeder Stelle eines Skripts stehen, vorher nur am Ende.
### Tasten in der MATLAB-Oberfläche
| Taste | Wirkung |
|---|---|
| Pfeil nach oben | letzten Befehl zurückholen (Anfang tippen filtert) |
| Tab | Namen vervollständigen |
| F5 | Skript ausführen |
| Strg+Enter (Mac: Cmd+Enter) | aktuellen Abschnitt ausführen |
| F9 (Mac: Shift+F7) | markierten Code ausführen |
| Strg+R / Strg+T (Mac: Cmd+/) | Zeilen aus- und einkommentieren |
| Strg+C | laufende Berechnung abbrechen |
| ‹%%› am Zeilenanfang | neuer Abschnitt, einzeln ausführbar |
::: info Tastenkürzel hängen von der Version ab
Belegung nachsehen und ändern: Einstellungen → Keyboard → Shortcuts.
:::
::: aufgabe kurz1|Ohne Schleife
Berechne für die Knoten ‹x› das Produkt $w_k=\prod_{i\ne k}(x_k-x_i)$ für alle $k$ in einem Vektor ‹w›, ohne ‹for›. (Diese Produkte stehen im Nenner der Lagrange-Polynome.)
--- start
x = [0 1 3 4];
w =
--- loesung
x = [0 1 3 4];
w = prod(x' - x + eye(4), 2)
--- test
norm(w(:)-[-12;6;-6;12])<1e-10 ## alle vier Produkte stimmen
--- verboten
for
while
--- tipp
‹x' - x› enthält alle Differenzen. Auf der Diagonale stehen Nullen, die das Produkt zerstören.
‹eye(4)› dazu addieren macht aus den Nullen Einsen. Danach ‹prod(…,2)› über die Zeilen.
:::
`),
L('t-pruefen', 'Handrechnungen prüfen, Fertiges nutzen', 'Ergänzung, nicht auf den Folien', String.raw`
### Erst von Hand, dann eine Zeile zur Kontrolle
| Thema | Kontrolle |
|---|---|
| Interpolationspolynom | ‹polyfit(x,y,numel(x)-1)› |
| Spline (not-a-knot) | ‹pp = spline(x,y); pp.coefs› |
| Ableitung | ‹(f(x+1e-5)-f(x-1e-5))/2e-5› |
| Integral | ‹integral(f,a,b)› |
| LU mit Pivotsuche | ‹[L,U,P] = lu(A)› |
| Gauß bis zur Lösung | ‹rref([A b])› |
| QR, Cholesky | ‹[Q,R] = qr(A)›, ‹chol(A,'lower')› |
| Kondition | ‹cond(A,1)›, ‹cond(A,inf)› |
| Ausgleichsproblem | ‹A\b›, ‹norm(b-A*alpha)› |
| Nullstelle | ‹fzero(f,x0)›, ‹roots(p)› |
| Bruchdarstellung | ‹format rat› |
::: code
format rat
A = [2 1 1; 4 3 3; 8 7 9]; b = [4; 10; 24];
rref([A b])                 % letzte Spalte = Lösung
polyfit([0 1 3],[1 3 13],2) % höchste Potenz zuerst
:::
::: achtung Vorzeichen bei QR
$Q$ und $R$ sind nur bis auf Vorzeichen eindeutig. Unterscheidet sich deine Handrechnung zeilenweise um $-1$ in $R$ und spaltenweise in $Q$, ist sie trotzdem richtig. Prüfe ‹norm(Q*R-A)›.
:::
### Nice to have: fertige Werkzeuge
::: code
f = @(x) (x-2).^2 + sin(5*x);
[xm,fm] = fminbnd(f,0,4)                % Minimum in einem Intervall
g = @(x) 100*(x(2)-x(1)^2)^2 + (1-x(1))^2;
xm = fminsearch(g,[-1 2])               % Rosenbrock: Minimum ohne Ableitung
:::
| Aufgabe | Werkzeug | Zusatzpaket nötig? |
|---|---|---|
| Nullstelle, 1D | ‹fzero› | nein |
| Minimum, 1D / mehrdimensional | ‹fminbnd› / ‹fminsearch› | nein |
| Ausgleich mit Vorzeichenbedingung $\alpha\ge0$ | ‹lsqnonneg› | nein |
| LGS mit gleicher Matrix oft lösen | ‹dA = decomposition(A); x = dA\b› | nein |
| Fast singuläres LGS | ‹lsqminnorm(A,b)›, ‹pinv(A)*b› | nein |
| Differentialgleichung | ‹ode45› | nein |
| Nichtlineares System | ‹fsolve› | Optimization Toolbox |
| Exakt rechnen, ableiten, integrieren | ‹syms›, ‹diff›, ‹int› | Symbolic Math Toolbox |
::: info Toolboxen sind Zusatzpakete
‹fsolve›, ‹syms› und ‹csape› funktionieren nur, wenn das passende Paket installiert ist. In diesem Tutorial fehlen sie. In deinem eigenen MATLAB zeigt ‹ver›, was installiert ist. Über „Add-Ons“ siehst du, ob deine Hochschullizenz mehr enthält.
:::
### Ergebnis plausibel? Vier schnelle Tests
1. **Einsetzen:** ‹norm(A*x-b)›, ‹f(x)›, Stützstellen nachrechnen.
2. **Verfeinern:** mit halbem $h$ noch einmal rechnen. Stimmt die Ordnung?
3. **Stören:** Eingabe um $10^{-8}$ ändern. Springt das Ergebnis, ist das Problem schlecht konditioniert.
4. **Einfacher Fall:** Trapez muss Geraden exakt integrieren, Simpson $x^3$, Splines Geraden exakt treffen.
::: aufgabe pruef|Alles in einem
Kontrolliere eine Handrechnung: Das LGS $\begin{pmatrix}3&1\\1&2\end{pmatrix}x=\begin{pmatrix}9\\8\end{pmatrix}$ soll die Lösung $(2,3)^T$ haben. Berechne ‹r› (Norm des Residuums), ‹k› (Kondition in der 1-Norm) und ‹pd› (‹true›, falls positiv definit). ‹all(v>0)› ist ‹true›, wenn alle Elemente von ‹v› positiv sind.
--- start
A = [3 1; 1 2]; b = [9; 8]; x = [2; 3];
r =
k =
pd =
--- loesung
A = [3 1; 1 2]; b = [9; 8]; x = [2; 3];
r = norm(b - A*x)
k = cond(A,1)
pd = issymmetric(A) && all(eig(A)>0)
--- test
r==0 ## Residuum ist null, die Handrechnung stimmt
abs(k-3.2)<1e-12 ## Kondition ist 3.2
isequal(logical(pd),true) ## A ist positiv definit
--- tipp
Positiv definit: symmetrisch und alle Eigenwerte positiv, also ‹all(eig(A)>0)›.
:::
`)]);
