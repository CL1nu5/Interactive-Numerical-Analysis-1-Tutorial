K(6, 'Lineare Gleichungssysteme', 'LU, Pivotsuche, Kondition, QR, Cholesky', [
L('l-lu', 'Gauß-Algorithmus und LU-Zerlegung', 'Teil 6, Folien 3–5', String.raw`
Ein lineares Gleichungssystem, kurz **LGS**, schreibt man als $Ax=b$: Matrix $A$ und rechte Seite $b$ sind gegeben, $x$ ist gesucht. Der Gauß-Algorithmus formt es auf Dreiecksform um. Merkst du dir die Faktoren $l_{ij}=\frac{a_{ij}}{a_{jj}}$, hast du nebenbei die Zerlegung $A=L\cdot U$: $L$ mit Einsen auf der Diagonale und den Faktoren darunter, $U$ als obere Dreiecksmatrix.
::: info Quelle
Die Folien verweisen hier auf den JiTT-Lesetext, der für dieses Tutorial nicht vorlag. Der Ablauf unten ist die Standardform.
:::
::: widget lu
:::
### Lösen in zwei Schritten
Aus $LUx=b$ wird: erst $Ly=b$ von oben nach unten (Vorwärtssubstitution), dann $Ux=y$ von unten nach oben (Rückwärtssubstitution). Zur Probe berechnet der Code ‹norm(A*x-b)›, die Länge der Abweichung. Sie muss nahe 0 sein.
::: code
A = [2 1 1; 4 3 3; 8 7 9]; b = [4; 10; 24];
n = 3; U = A; L = eye(n);
for j = 1:n-1
    for i = j+1:n
        L(i,j) = U(i,j)/U(j,j);
        U(i,:) = U(i,:) - L(i,j)*U(j,:);
    end
end
L, U
y = L\b;  x = U\y
norm(A*x-b)
:::
::: merke Aufwand
Zerlegen kostet $\frac13n^3$ Multiplikationen (und ebenso viele Additionen), jede Substitution nur $\frac12n^2$. Darum lohnt sich LU bei **mehreren rechten Seiten**: einmal zerlegen, oft einsetzen.
:::
### Der Backslash
::: code
A = [2 1 1; 4 3 3; 8 7 9]; b = [4; 10; 24];
x = A\b                     % so löst man in MATLAB ein LGS
B = [4 1; 10 0; 24 0];
X = A\B                     % mehrere rechte Seiten auf einmal
:::
::: trick Was ‹A\b› intern tut
MATLAB schaut sich $A$ an. Dreiecksmatrix: nur einsetzen. Symmetrisch mit positiver Diagonale: Cholesky probieren ([[l-chol]]). Sonst quadratisch: LU mit Pivotsuche ([[l-pivot]]). Nicht quadratisch: QR ([[l-qr]]), das liefert die beste Näherung im Sinn der kleinsten Quadrate ([[a-normal]]). **Nimm nie ‹inv(A)*b›** (‹inv› ist die Inverse), das ist langsamer und ungenauer.
:::
### Speicherstruktur nutzen
Für $y=Ax$ sind drei Varianten möglich: zwei ‹for›-Schleifen (am langsamsten), zeilenweise ‹y(i) = A(i,:)*x› oder ‹A*x› (am schnellsten). Der Rechenaufwand ist theoretisch gleich, entscheidend ist der Speicherzugriff.
::: aufgabe rueck|Rückwärtssubstitution
Schreibe ‹rueck(U,y)›, das $Ux=y$ für eine obere Dreiecksmatrix löst:
$$x_i=\frac{1}{u_{ii}}\Big(y_i-\sum_{j=i+1}^{n}u_{ij}x_j\Big),\quad i=n,\dots,1$$
--- start
rueck([2 1 1;0 1 1;0 0 2],[4;2;4])     % erwartet: [1;0;2]

function x = rueck(U,y)
    n = numel(y);
    x = zeros(n,1);

end
--- loesung
rueck([2 1 1;0 1 1;0 0 2],[4;2;4])     % erwartet: [1;0;2]

function x = rueck(U,y)
    n = numel(y);
    x = zeros(n,1);
    for i = n:-1:1
        x(i) = (y(i) - U(i,i+1:n)*x(i+1:n))/U(i,i);
    end
end
--- test
norm(rueck([2 1 1;0 1 1;0 0 2],[4;2;4])-[1;0;2])<1e-12 ## Beispiel stimmt
norm(rueck([3 -1;0 4],[5;8])-[7/3;2])<1e-12 ## 2x2-Fall stimmt
norm(rueck(triu(magic(4)),(1:4)')-triu(magic(4))\(1:4)')<1e-10 ## 4x4-Fall stimmt
--- tipp
Rückwärts zählen: ‹for i = n:-1:1›.
Die Summe ist ein Skalarprodukt: ‹U(i,i+1:n)*x(i+1:n)›. Für ‹i = n› ist es leer und ergibt 0.
:::
`),
L('l-pivot', 'Pivotsuche', 'Teil 6, Folien 6–10', String.raw`
Ohne Zeilentausch scheitert Gauß in zwei Fällen:
- Eine **Null** steht auf der Diagonale, obwohl die Matrix regulär ist (das LGS also genau eine Lösung hat).
- Eine **sehr kleine Zahl** steht auf der Diagonale. Die Faktoren werden riesig, und beim Runden gehen die kleineren Zahlen verloren ([[f-ausloeschung]]).
::: code
A = [1e-20 1; 1 2]; b = [1; 3];        % exakte Lösung: fast genau [1; 1]
l = A(2,1)/A(1,1);                     % 1e20
u22 = A(2,2) - l*A(1,2)                % 2 - 1e20: die 2 geht verloren
x2 = (b(2)-l*b(1))/u22;
x1 = (b(1)-A(1,2)*x2)/A(1,1);
ohne_pivot = [x1; x2]
mit_pivot = A\b
:::
**Spaltenpivotsuche:** Vor jedem Schritt die Zeile mit dem betragsgrößten Element der Spalte (ab der Diagonale) nach oben tauschen. Dann gilt $|l_{ij}|\le1$.
### Die Zerlegung $P\cdot A=L\cdot U$
Eine Permutationsmatrix $P$ entsteht aus der Einheitsmatrix durch Zeilentausch. Links multipliziert vertauscht sie die Zeilen von $A$.
::: code
A = [1 2 3; 2 4 8; -1 2 -2];           % Folie 7: ohne Tausch entsteht eine 0
[L,U,P] = lu(A)
norm(P*A - L*U)
b = [6; 14; -1];
x = U\(L\(P*b))                        % b mittauschen!
:::
::: achtung ‹[L,U] = lu(A)› mit nur zwei Ausgaben
Dann steckt die Vertauschung in ‹L›, das deshalb keine echte Dreiecksmatrix mehr ist. Für Handrechnungen immer drei Ausgaben verwenden.
:::
### Der Algorithmus von Folie 10
Statt $P$ zu speichern, merkt man sich nur den Vektor ‹p›. $L$ und $U$ liegen zusammen in $A$. ‹[~,pos] = max(…)› liefert nur die Position des Maximums. ‹tril› und ‹triu› schneiden am Ende das untere und das obere Dreieck heraus.
::: code
A = [1 2 3; 2 4 8; -1 2 -2]; n = 3;
p = 1:n;
for i = 1:n-1
    [~,pos] = max(abs(A(i:n,i)));      % Position relativ zu Zeile i
    s = pos+i-1;
    p([i s]) = p([s i]);
    A([i s],:) = A([s i],:);
    if A(i,i) ~= 0
        A(i+1:n,i) = A(i+1:n,i)/A(i,i);
        A(i+1:n,i+1:n) = A(i+1:n,i+1:n) - A(i+1:n,i)*A(i,i+1:n);
    end
end
p
L = tril(A,-1) + eye(n)
U = triu(A)
:::
::: folie Reihenfolge auf Folie 10
Dort wird zuerst durch ‹A(i,i)› geteilt und erst danach auf null geprüft. Ist die ganze Spalte null, entsteht dabei ‹NaN› („Not a Number“, das Ergebnis von 0/0). Oben steht die Abfrage deshalb vor der Division.
:::
::: aufgabe pivot|Lösen mit fertigem p
Gegeben sind ‹L›, ‹U› und ‹p› zu einer Matrix $A$ mit ‹A(p,:) = L*U›. Löse $Ax=b$, ohne $A$ zu berechnen.
--- start
L = [1 0 0; 0.5 1 0; 0.25 0.5 1];
U = [4 2 8; 0 3 1; 0 0 2];
p = [3 1 2];
b = [9; 11.5; 14];
x =
--- loesung
L = [1 0 0; 0.5 1 0; 0.25 0.5 1];
U = [4 2 8; 0 3 1; 0 0 2];
p = [3 1 2];
b = [9; 11.5; 14];
y = L\b(p);
x = U\y
--- test
norm(L*U*x-b(p))<1e-10 ## x löst das Gleichungssystem
isequal(size(x),[3 1]) ## x ist ein Spaltenvektor
--- verboten
inv
--- tipp
‹b(p)› sortiert die rechte Seite passend um. Danach vorwärts mit ‹L›, rückwärts mit ‹U›.
:::
::: quiz
Was garantiert die Spaltenpivotsuche?
- $\kappa(L)\cdot\kappa(U)=\kappa(A)$
+ Alle Einträge von $L$ haben höchstens Betrag 1
- Die Matrix wird symmetrisch
= Durch das größte Element wird geteilt, also bleiben die Faktoren klein. Die Kondition ($\kappa$, nächste Lektion) kann sich trotzdem verschlechtern, dafür gibt es QR ([[l-qr]]).
:::
`),
L('l-kondition', 'Normen, Kondition, Residuum', 'Teil 6, Folien 11–20', String.raw`
Eine **Norm** misst die Größe eines Vektors oder einer Matrix mit einer einzigen Zahl. Es gibt mehrere:
| Norm | Vektor | Matrix | MATLAB |
|---|---|---|---|
| 1 | Summe der Beträge | größte **Spalten**summe | ‹norm(A,1)› |
| 2 | euklidische Länge | $\sqrt{\lambda_{\max}(A^TA)}$ | ‹norm(A)› oder ‹norm(A,2)› |
| $\infty$ | größter Betrag | größte **Zeilen**summe | ‹norm(A,inf)› |
Eselsbrücke: Die 1 steht senkrecht (Spalten), das $\infty$ liegt waagerecht (Zeilen). Eine Matrixnorm misst, wie stark die Matrix einen Vektor höchstens **streckt**.

$\lambda_{\max}$ ist der größte Eigenwert. Zur Erinnerung: $\lambda$ ist ein **Eigenwert** von $A$, wenn es einen Vektor $v\neq0$ mit $Av=\lambda v$ gibt. Die Matrix streckt $v$ dann nur um den Faktor $\lambda$. MATLAB berechnet alle Eigenwerte mit ‹eig(A)›.
### Kondition einer Matrix
Wie bei Funktionen ([[f-kondition]]) sagt die Kondition, wie stark sich Fehler der Eingabe verstärken. Hier ist die Eingabe die rechte Seite $b$ mit dem Fehler $\Delta b$, das Ergebnis die Lösung $x$ mit dem Fehler $\Delta x$. MATLAB berechnet sie mit ‹cond(A)›.
$$\kappa(A)=\|A\|\cdot\|A^{-1}\|,\qquad\frac{\|\Delta x\|}{\|x\|}\le\kappa(A)\,\frac{\|\Delta b\|}{\|b\|}$$
Geometrisch: stärkste Streckung geteilt durch schwächste. Im Bild wird aus dem Einheitskreis eine Ellipse. Je flacher sie ist, desto schlechter die Kondition.
::: widget ellipse
:::
- $\kappa(A)\ge1$, $\kappa(I)=1$, $\kappa(\lambda A)=\kappa(A)$
- $A$ singulär (nicht invertierbar): $\kappa=\infty$
- Für orthogonale Matrizen ($Q^TQ=I$, siehe [[l-qr]]) ist $\kappa_2=1$. Der Index 2 heißt: mit der 2-Norm berechnet.
### Kleines Residuum heißt nicht kleiner Fehler
Setzt du eine Näherung $\tilde x$ ein, bleibt das **Residuum** $r=b-A\tilde x$ übrig. Das kannst du immer ausrechnen. Den Fehler $e=x-\tilde x$ kennst du nicht, denn dazu bräuchtest du die exakte Lösung. Beide hängen über $r=A\,e$ zusammen. Das Folienbeispiel:
::: code
A = [1 1; 1.00001 1]; b = [2; 2.00001];
x = [1; 1];                             % exakte Lösung
bs = b + [-0.01; 0.01];                 % rechte Seite leicht gestört
xs = A\bs
residuum = norm(b - A*xs)
fehler = norm(x - xs)
kappa = cond(A)
:::
Das Residuum ist winzig, die Lösung völlig falsch.
::: merke Stellenverlust
Rechnest du mit 16 Stellen und ist $\kappa(A)=10^k$, sind etwa $16-k$ Stellen der Lösung verlässlich. MATLAB warnt mit „Matrix is close to singular“, sobald nichts mehr übrig ist.
:::
::: code
fprintf('%3s %10s %12s\n','n','cond','Fehler')
for n = [4 8 12]
    H = hilb(n); x = ones(n,1);         % Hilbert-Matrix: bekannt für extrem schlechte Kondition
    xs = H\(H*x);
    fprintf('%3d %10.1e %12.1e\n', n, cond(H), norm(xs-x)/norm(x));
end
:::
### Skalierung
Eine hohe Kondition kommt manchmal nur von unpassenden Einheiten. Multipliziere die Gleichungen so, dass alle Einträge ähnlich groß sind.
::: code
A = [1e6 0; 0 1e-6];
cond(A)
S = diag([1e-6 1e6]);                   % Zeilen skalieren
cond(S*A)
:::
### LU kann die Kondition verschlechtern
Für $A=\begin{pmatrix}1&10^5\\10^5&1\end{pmatrix}$ ist $\kappa(A)\approx1$. Ohne Pivotsuche ist aber $\kappa(L)\kappa(U)\approx10^{20}$, mit Pivotsuche etwa 1.
::: trick ‹condest› bei großen Matrizen
Die Kondition exakt zu berechnen ist so teuer wie das Lösen selbst. ‹condest(A)› schätzt sie in der 1-Norm. ‹rcond(A)› liefert ungefähr $1/\kappa_1$, Werte nahe ‹eps› sind ein Alarmzeichen.
:::
::: aufgabe kondhand|Kondition von Hand
Berechne für $A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$ die Zeilensummennorm ‹nA›, die Zeilensummennorm der Inversen ‹nInv› und die Kondition ‹k›. Benutze ‹cond› nur zur Kontrolle. ‹sum(A)› summiert jede Spalte, ‹sum(A,2)› jede Zeile.
--- start
A = [1 2; 3 4];
Ainv = [-2 1; 1.5 -0.5];     % 1/det * [d -b; -c a]
nA =
nInv =
k =
--- loesung
A = [1 2; 3 4];
Ainv = [-2 1; 1.5 -0.5];     % 1/det * [d -b; -c a]
nA = max(sum(abs(A),2))
nInv = max(sum(abs(Ainv),2))
k = nA*nInv
--- test
nA==7 ## Norm von A ist 7
nInv==3 ## Norm der Inversen ist 3
abs(k-21)<1e-9 ## Kondition ist 21
--- tipp
Zeilensummen der Beträge: ‹sum(abs(A),2)›. Davon das Maximum.
:::
::: quiz
$A$ hat $\kappa(A)=10^{10}$. Welche Zahl hat $\kappa(1000\cdot A)$?
- $10^{13}$
+ $10^{10}$
- $10^{7}$
= $\|\lambda A\|=|\lambda|\|A\|$ und $\|(\lambda A)^{-1}\|=\frac1{|\lambda|}\|A^{-1}\|$. Der Faktor kürzt sich. Zeilen **einzeln** zu skalieren ändert die Kondition dagegen schon.
:::
`),
L('l-qr', 'QR-Zerlegung mit Householder', 'Teil 6, Folien 21–34', String.raw`
Ziel: $A=Q\cdot R$ mit orthogonalem $Q$ und oberer Dreiecksmatrix $R$. Orthogonal heißt $Q^TQ=I$. Solche Matrizen drehen oder spiegeln nur, Längen bleiben gleich. Darum gilt $\kappa_2(A)=\kappa_2(R)$: Die Kondition wird nicht schlechter.
Lösen von $Ax=b$: $y=Q^Tb$ berechnen, dann $Rx=y$ rückwärts einsetzen.
### Householder: Spalte für Spalte spiegeln
Spiegle die erste Spalte $a$ so, dass sie auf die erste Achse fällt. Unterhalb der Diagonale stehen dann Nullen. In der Formel ist $\operatorname{sgn}$ das Vorzeichen (in MATLAB ‹sign›) und $e_1=(1,0,\dots,0)^T$ der erste Einheitsvektor.
$$v=a+\operatorname{sgn}(a_1)\|a\|_2\,e_1,\qquad Q_1x=x-\frac{2}{v^Tv}\,v\,(v^Tx)$$
::: widget householder
:::
::: merke Warum das Pluszeichen?
Das Vorzeichen von $a_1$ wird übernommen, damit beim Addieren keine Auslöschung entsteht. Der gespiegelte Vektor landet dadurch bei $-\operatorname{sgn}(a_1)\|a\|e_1$, also mit umgekehrtem Vorzeichen.
:::
### Das Beispiel der Folien
::: code
A = [20 18 44; 0 40 45; -15 24 -108];
a = A(:,1);
v1 = a + sign(a(1))*norm(a)*[1;0;0]
A2 = A - 2/(v1'*v1)*v1*(v1'*A)          % ohne Q1 aufzustellen
a = A2(2:3,2);
v2 = a + sign(a(1))*norm(a)*[1;0]
A3 = A2;
A3(2:3,2:3) = A2(2:3,2:3) - 2/(v2'*v2)*v2*(v2'*A2(2:3,2:3))
[Q,R] = qr(A);                          % MATLAB verwendet dasselbe Verfahren
R
:::
$v^Tx$ ist nur eine Zahl. Klammere deshalb immer ‹v*(v'*A)› und bilde nie die Matrix ‹v*v'›, das wäre viel teurer.

Die Tabelle vergleicht drei Wege zu $Q$ und $R$. Gram-Schmidt macht die Spalten nacheinander senkrecht zueinander, Householder spiegelt, Givens dreht jeweils zwei Zeilen. *Dünn besetzt* heißt eine Matrix, deren Einträge fast alle null sind.
| Verfahren | Stabil? | Anmerkung |
|---|---|---|
| Gram-Schmidt | nein | anschaulich, numerisch instabil |
| Householder | ja | Standard, $\frac23n^3$ Add. + Mult. |
| Givens-Rotationen | ja | doppelt so teuer wie Householder, gut bei dünn besetzten Matrizen |
QR kostet etwa das Doppelte von LU. Dafür ist es stabil und löst auch Ausgleichsprobleme ([[a-qr]]).
::: trick Einzelne Rotation
‹[G,y] = planerot([a;b])› liefert die Givens-Rotation, die ‹b› zu null macht.
:::
::: aufgabe hh|Householder-Schritt
Gegeben ist $a=(3,0,4)^T$. Berechne den Householder-Vektor ‹v› nach der Konvention der Vorlesung und den gespiegelten Vektor ‹as›.
--- start
a = [3; 0; 4];
v =
as =
--- loesung
a = [3; 0; 4];
v = a + sign(a(1))*norm(a)*[1;0;0]
as = a - 2/(v'*v)*v*(v'*a)
--- test
isequal(v,[8;0;4]) ## v = (8,0,4)
norm(as-[-5;0;0])<1e-12 ## Spiegelbild ist (-5,0,0)
--- tipp
$\|a\|_2=5$ und $a_1>0$, also kommt 5 auf die erste Komponente dazu.
:::
::: aufgabe qrsolve|LGS mit QR lösen
Löse $Ax=b$ mit der QR-Zerlegung in den drei Schritten der Vorlesung. ‹y› ist der Zwischenschritt.
--- start
A = [4 -2 1; 3 6 -4; 2 1 8]; b = [12; -25; 32];
[Q,R] = qr(A);
y =
x =
--- loesung
A = [4 -2 1; 3 6 -4; 2 1 8]; b = [12; -25; 32];
[Q,R] = qr(A);
y = Q'*b
x = R\y
--- test
norm(R*x-y)<1e-10 ## R*x = y
norm([4 -2 1; 3 6 -4; 2 1 8]*x-[12;-25;32])<1e-10 ## x löst das LGS
--- tipp
$Q^{-1}=Q^T$, also ‹Q'*b›.
:::
`),
L('l-chol', 'Cholesky und die richtige Methode', 'Teil 6, Folien 35–40', String.raw`
Eine symmetrische Matrix ($A=A^T$) heißt **positiv definit**, wenn $x^TAx>0$ für alle $x\ne0$. Gleichwertig dazu sind:
- Alle Eigenwerte sind positiv (Eigenwerte: siehe [[l-kondition]]).
- Alle Hauptminoren sind positiv (führende Unterdeterminanten).
- LU ohne Zeilentausch liefert nur positive Diagonalelemente in $U$.
- Es gibt eine Zerlegung $A=L\cdot L^T$ mit unterer Dreiecksmatrix $L$.
### Cholesky-Zerlegung
$$l_{jj}=\sqrt{a_{jj}-\sum_{k<j}l_{jk}^2},\qquad l_{ij}=\frac1{l_{jj}}\Big(a_{ij}-\sum_{k<j}l_{ik}l_{jk}\Big)\quad(i>j)$$
Für $2\times2$ zum Merken: $\;l_{11}=\sqrt{a_{11}},\quad l_{21}=\frac{a_{21}}{l_{11}},\quad l_{22}=\sqrt{a_{22}-l_{21}^2}$.
::: code
A = [4 2 -2; 2 10 5; -2 5 9];
L = chol(A,'lower')                     % ohne 'lower' kommt R = L'
norm(L*L' - A)
b = [4; 17; 12];
x = L'\(L\b)
eig(A)'                                 % alle positiv
:::
::: trick Der schnellste Test auf positiv definit
‹[~,p] = chol(A)› ergibt ‹p = 0›, wenn $A$ positiv definit ist. Das ist billiger als alle Eigenwerte. Achtung: ‹chol› schaut nur auf das obere Dreieck, die Symmetrie prüfst du mit ‹issymmetric(A)›.
:::
::: code
[~,p] = chol([1 2; 2 1])                % nicht positiv definit: p > 0
eig([1 2; 2 1])'
:::
**Vorteile:** halber Aufwand und Speicher gegenüber LU, keine Pivotsuche nötig, und $\kappa_2(A)=\kappa_2(L)\cdot\kappa_2(L^T)$: Die Kondition verschlechtert sich nicht.
::: folie Aufwandszahlen vergleichen
Folie 34 zählt „Add. + Mult.“ als ein Paar (QR: $\frac23n^3$ Paare), Folie 38 nennt für Cholesky $\frac13n^3$ Operationen, also einzeln gezählt. In derselben Zählung (einzelne Operationen) gilt: Cholesky $\frac13n^3$, LU $\frac23n^3$, QR $\frac43n^3$. Verhältnis **1 : 2 : 4**.
:::
### Welche Methode nehme ich?
| Matrix | Methode | MATLAB |
|---|---|---|
| Dreiecksmatrix | nur einsetzen | ‹A\b› |
| symmetrisch positiv definit | Cholesky | ‹chol›, ‹A\b› |
| quadratisch, gut konditioniert | LU mit Pivotsuche | ‹lu›, ‹A\b› |
| quadratisch, schlecht konditioniert | QR | ‹qr› |
| mehr Gleichungen als Unbekannte | QR ([[a-qr]]) | ‹A\b› |
| sehr groß, dünn besetzt (fast nur Nullen) | iterativ, also schrittweise angenähert (Numerik 2) | ‹sparse›, ‹pcg› |
::: aufgabe chol1|Cholesky programmieren
Schreibe ‹cholesky(A)›, das die untere Dreiecksmatrix $L$ mit $A=LL^T$ zurückgibt.
--- start
cholesky([4 2; 2 10])      % erwartet: [2 0; 1 3]

function L = cholesky(A)
    n = size(A,1);
    L = zeros(n);
    for j = 1:n

    end
end
--- loesung
cholesky([4 2; 2 10])      % erwartet: [2 0; 1 3]

function L = cholesky(A)
    n = size(A,1);
    L = zeros(n);
    for j = 1:n
        L(j,j) = sqrt(A(j,j) - sum(L(j,1:j-1).^2));
        for i = j+1:n
            L(i,j) = (A(i,j) - sum(L(i,1:j-1).*L(j,1:j-1)))/L(j,j);
        end
    end
end
--- test
isequal(cholesky([4 2; 2 10]),[2 0; 1 3]) ## 2x2-Beispiel stimmt
norm(cholesky([4 2 -2; 2 10 5; -2 5 9])-chol([4 2 -2; 2 10 5; -2 5 9],'lower'))<1e-12 ## 3x3 stimmt mit chol überein
--- verboten
chol
--- tipp
Spalte für Spalte: erst das Diagonalelement, dann alles darunter.
Die Summe über $k<j$ ist ‹sum(L(j,1:j-1).^2)›.
:::
::: quiz
$A$ ist symmetrisch, aber ‹chol(A)› bricht ab. Was folgt?
- $A$ ist singulär.
+ $A$ ist nicht positiv definit.
- $A$ hat keine LU-Zerlegung.
= $A$ hat mindestens einen Eigenwert $\le0$. Regulär kann sie trotzdem sein, zum Beispiel $\begin{pmatrix}1&2\\2&1\end{pmatrix}$ mit den Eigenwerten $3$ und $-1$.
:::
`)]);
