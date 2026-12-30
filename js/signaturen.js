/* Parameter für die Autovervollständigung, eine Funktion je Zeile: name(parameter) Erklärung
   „?“ am Ende = optional, „…“ = beliebig viele weitere. Leere Klammern: Aufruf ohne Argumente.
   Fehlt die Erklärung, kommt sie aus BEFEHLE (referenz.js). Nur Parameter eintragen, die auch der Nachbau versteht. */
(function (root) {
const S = {}, L = String.raw`
abs(x)
acos(x) Arkuskosinus
acosh(x) Areakosinus hyperbolicus
all(x, dim?)
and(a, b) logisches Und, wie a & b
angle(z) Winkel einer komplexen Zahl
any(x, dim?)
arrayfun(f, x, …)
asin(x) Arkussinus
asinh(x) Areasinus hyperbolicus
atan(x) Arkustangens
atan2(y, x) Winkel des Punkts (x,y)
atanh(x) Areatangens hyperbolicus
bar(x?, y)
bin2dec(text) Binärtext in Zahl
blanks(n) n Leerzeichen
cbrt(x) dritte Wurzel
ceil(x)
cell(m, n?) leeres Cell-Array
cell2mat(c) Cell-Array in Matrix
cellfun(f, c, …)
char(x) in Text umwandeln
chol(A, form?)
clc() Command Window leeren
close() Grafikfenster schließen
circshift(x, k, dim?) Elemente im Kreis verschieben
class(x) Datentyp
colorbar() Farbskala anzeigen
complex(a, b) komplexe Zahl a + b*i
cond(A, p?)
condest(A)
conj(z) konjugiert komplexe Zahl
contains(text, teil) kommt der Teil im Text vor?
contour(X, Y, Z, n?)
contourf(X, Y, Z, n?) gefüllte Höhenlinien
conv(p, q)
cos(x) Kosinus, x im Bogenmaß
cosd(x) Kosinus, x in Grad
cosh(x) Kosinus hyperbolicus
cot(x) Kotangens
cross(a, b) Kreuzprodukt
cummax(x) laufendes Maximum
cummin(x) laufendes Minimum
cumprod(x, dim?)
cumsum(x, dim?)
cumtrapz(x?, y)
dec2bin(n, stellen?) Zahl in Binärtext
decomposition(A)
deconv(p, q) Polynomdivision
deg2rad(x) Grad in Bogenmaß
det(A)
diag(v, k?)
diff(x, n?)
disp(x)
doc() ausführliche Hilfeseite öffnen
dot(a, b) Skalarprodukt
double(x) Standard-Datentyp mit 64 Bit, rund 16 Stellen
eig(A)
endsWith(text, ende) endet der Text so?
eps(x?) Abstand von 1 (oder x) zur nächstgrößeren Zahl, etwa 2.2e-16
erf(x) Fehlerfunktion
error(text, werte?, …)
errorbar(x, y, fehler) Punkte mit Fehlerbalken
exist(name)
exp(x) Exponentialfunktion e^x
expm(A) Matrix-Exponentialfunktion
expm1(x)
exportgraphics(figur, datei)
eye(m, n?)
factorial(n)
false(m?, n?) logisch falsch
feval(f, x, …) Funktion f aufrufen
fieldnames(s) Feldnamen einer Struktur
figure(n?) neues Grafikfenster
find(x, n?)
fix(x) Richtung null runden
flip(x, dim?)
fliplr(A) links und rechts spiegeln
flipud(A) oben und unten spiegeln
floor(x)
fminbnd(f, a, b, optionen?)
fminsearch(f, x0, optionen?)
fplot(f, intervall?, stil?)
fprintf(format, werte?, …)
fsurf(f, intervall?) Fläche einer Funktion f(x,y)
full(A) dünnbesetzte in volle Matrix umwandeln
func2str(f) Function Handle in Text
fzero(f, x0, optionen?)
gamma(x) Gammafunktion
gcd(a, b) größter gemeinsamer Teiler
gradient(y, h?)
grid() Gitterlinien ein- oder ausschalten
hankel(c, r?) Hankel-Matrix
hilb(n)
histogram(x, n?) Histogramm
horzcat(A, B, …) nebeneinander, wie [A, B]
hypot(a, b) sqrt(a^2 + b^2) ohne Überlauf
imag(z) Imaginärteil
inf(m?, n?) unendlich
Inf(m?, n?) unendlich
inline() veraltet, nimm stattdessen @(x)
int2str(x) gerundete Zahl in Text
integral(f, a, b, name?, wert?) Integral von a bis b; f muss mit Vektoren umgehen
integral2(f, xa, xb, ya, yb)
interp1(x, y, xq, methode?)
intersect(a, b) gemeinsame Elemente
inv(A)
isempty(x) ist x leer?
isequal(a, b, …) sind alle gleich?
isfield(s, name) hat die Struktur dieses Feld?
isfinite(x) weder Inf noch NaN?
isinf(x) unendlich?
ismember(x, menge) kommt x in der Menge vor?
isnan(x) NaN?
isnumeric(x) Zahl oder Zahlenmatrix?
isprime(n) Primzahl?
isreal(x) reell?
isrow(x) Zeilenvektor?
iscolumn(x) Spaltenvektor?
isscalar(x) einzelne Zahl?
issquare(A) quadratisch?
issymmetric(A)
istril(A) untere Dreiecksmatrix?
istriu(A) obere Dreiecksmatrix?
isvector(x) Vektor?
kron(A, B) Kronecker-Produkt
lcm(a, b) kleinstes gemeinsames Vielfaches
legend(text1, text2?, …)
legendre(n, x) zugeordnete Legendre-Funktionen
length(x)
line(x, y) Linie in die Grafik zeichnen
linspace(a, b, n?)
linsolve(A, b) löst A*x = b
log(x)
log10(x) Logarithmus zur Basis 10
log1p(x)
log2(x) Logarithmus zur Basis 2
logical(x) in logische Werte umwandeln
loglog(x, y, stil?)
logspace(a, b, n?) n Punkte von 10^a bis 10^b, logarithmisch verteilt
lower(text) in Kleinbuchstaben
lsqminnorm(A, b) kleinste Quadrate mit kleinster Norm
lu(A)
magic(n)
makima(x, y, xq?)
mat2str(A, stellen?) Matrix als MATLAB-Text
max(x, y?, dim?)
mean(x, dim?) Mittelwert
median(x) Median
mesh(X, Y, Z) Gitterfläche
meshc(X, Y, Z) Gitterfläche mit Höhenlinien
meshgrid(x, y?)
min(x, y?, dim?)
mkpp(stellen, koeffizienten) stückweises Polynom bauen
mldivide(A, b)
mod(a, b)
mtimes(A, B) Matrixprodukt, wie A*B
nan(m?, n?) keine Zahl
NaN(m?, n?) keine Zahl
nchoosek(n, k) Binomialkoeffizient
ndgrid(x, y?) Gitter, Zeilen laufen über x
nnz(A) Anzahl der Einträge ungleich null
norm(A, p?)
not(a) logisches Nicht, wie ~a
nthroot(x, n) reelle n-te Wurzel
num2cell(A) Matrix in Cell-Array
num2hex(x)
num2str(x, format?)
numel(x)
ones(m, n?)
optimset(name, wert, …)
or(a, b) logisches Oder, wie a | b
patch(x, y, farbe) gefülltes Vieleck
pause(sekunden?) warten
pcg(A, b, tol?, maxit?)
pchip(x, y, xq?)
pi() Kreiszahl 3.14159…
pinv(A)
planerot(x)
plot(x, y, stil?, …)
plot3(x, y, z, stil?)
polarplot(winkel, radius) Plot in Polarkoordinaten
poly(nullstellen)
polyder(p)
polyfit(x, y, n) Polynom vom Grad n durch die Daten, höchste Potenz zuerst
polyint(p)
polyval(p, x)
power(a, b) elementweise Potenz, wie a.^b
ppval(pp, xq)
primes(n) alle Primzahlen bis n
prod(x, dim?)
qr(A, form?)
quad(f, a, b, tol?)
quadgk(f, a, b, name?, wert?)
quadl(f, a, b, tol?)
quiver(x, y, u, v) Vektorfeld mit Pfeilen
rad2deg(x) Bogenmaß in Grad
rand(m?, n?)
randi(max, m?, n?) ganze Zufallszahlen von 1 bis max
randn(m?, n?) normalverteilte Zufallszahlen
randperm(n) zufällige Reihenfolge von 1 bis n
rank(A)
rat(x) Bruchnäherung als Kettenbruch
rats(x) Bruchnäherung als Text
rcond(A)
real(z) Realteil
rem(a, b) Rest mit Vorzeichen von a
repmat(A, m, n?)
reshape(A, m, n)
rmfield(s, name) Feld aus Struktur entfernen
rng(startwert) Zufallszahlen wiederholbar machen
roots(p)
rot90(A, k?) um 90 Grad drehen
round(x, stellen?) runden, auf Wunsch auf so viele Nachkommastellen
rref(A)
scatter(x, y) Punktwolke
scatter3(x, y, z) Punktwolke in 3D
semilogx(x, y, stil?) x logarithmisch
semilogy(x, y, stil?) y logarithmisch
setdiff(a, b) Elemente von a, die nicht in b sind
sgtitle(text) Titel über allen Teilplots
sign(x) Vorzeichen: -1, 0 oder 1
sin(x) Sinus, x im Bogenmaß
sind(x) Sinus, x in Grad
single(x) Datentyp mit 32 Bit, rund 7 Stellen
sinh(x) Sinus hyperbolicus
size(A, dim?)
sort(x, richtung?) sortieren; 'descend' für absteigend
sparse(A)
speye(n) dünnbesetzte Einheitsmatrix
spline(x, y, xq?)
sprintf(format, werte?, …) formatierter Text
spy(A)
sqrt(x) Quadratwurzel
stairs(x, y) Treppenplot
startsWith(text, anfang) beginnt der Text so?
std(x) Standardabweichung
stem(x, y) Stängelplot
str2double(text) Text in Zahl
str2func(text) Text in Function Handle
str2num(text) Text in Zahl oder Matrix
strcat(a, b, …) Texte verbinden
strcmp(a, b) sind die Texte gleich?
strcmpi(a, b) gleich ohne Groß/klein?
strfind(text, muster) Positionen des Musters
strjoin(c, trenner?) Texte zusammenfügen
strrep(text, alt, neu) Text ersetzen
strsplit(text, trenner?) Text zerlegen
strtrim(text) Leerzeichen am Rand entfernen
struct(feld, wert, …) Struktur anlegen
subplot(m, n, k)
sum(x, dim?)
surf(X, Y, Z) Fläche in 3D
surfc(X, Y, Z) Fläche mit Höhenlinien
svd(A)
tan(x) Tangens
tanh(x) Tangens hyperbolicus
text(x, y, text) Text in die Grafik schreiben
tiledlayout(m, n) Raster für mehrere Plots
timeit(f) Laufzeit von f messen
title(text) Titel des Plots
toeplitz(c, r?)
trace(A) Spur
toc() Zeit seit tic in Sekunden
transpose(A) transponieren, wie A.'
trapz(x?, y)
tril(A, k?) unteres Dreieck; k = -1 lässt die Diagonale weg
triu(A, k?) oberes Dreieck; k = 1 lässt die Diagonale weg
true(m?, n?) logisch wahr
union(a, b) Vereinigungsmenge
unique(x) ohne Duplikate, sortiert
upper(text) in Großbuchstaben
vander(x)
var(x) Varianz
ver() installierte Version und Zusatzpakete anzeigen
vertcat(A, B, …) untereinander, wie [A; B]
view(winkel, höhe) Blickrichtung in 3D
warning(text, werte?, …) Warnung ausgeben
xlabel(text) Beschriftung der x-Achse
xlim(grenzen) Bereich der x-Achse
xline(x) senkrechte Linie
xor(a, b) entweder oder
xticks(stellen) Markierungen der x-Achse
ylabel(text) Beschriftung der y-Achse
ylim(grenzen) Bereich der y-Achse
yline(y) waagrechte Linie
yticks(stellen) Markierungen der y-Achse
zeros(m, n?)
zlabel(text) Beschriftung der z-Achse
zlim(grenzen) Bereich der z-Achse
`;
for (const z of L.trim().split('\n')) { const m = /^(\w+)\((.*?)\) ?(.*)$/.exec(z); S[m[1]] = { p: m[2] ? m[2].split(', ') : [], t: m[3] }; }
root.SIGNATUREN = S;
})(typeof window !== 'undefined' ? window : globalThis);
