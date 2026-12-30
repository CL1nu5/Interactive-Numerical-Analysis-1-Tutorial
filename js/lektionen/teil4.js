K(4, 'Numerisches Differenzieren', 'Differenzenquotienten und die beste Schrittweite', [
L('d-h', 'Differenzenquotient und optimales h', 'Teil 4, Folien 3–16', String.raw`
Manchmal lässt sich $f'$ nicht ausrechnen: Die Funktion ist eine Black Box, die Ableitung zu aufwendig, oder du brauchst nur einzelne Werte. Dann hilft der Differenzenquotient:
$$f'(x_0)\approx\frac{f(x_0+h)-f(x_0)}{h}$$
Theoretisch wird er für $h\to0$ immer besser. In der Praxis nicht:
::: code
f = @sin; x0 = 1; exakt = cos(1);
fprintf('%8s %12s %14s\n','h','f''(1)','Fehler')
for k = 2:2:16
    h = 10^-k;
    d = (f(x0+h)-f(x0))/h;
    fprintf('%8.0e %12.5f %14.4e\n', h, d, abs(d-exakt));
end
:::
### Zwei Fehler, die gegeneinander arbeiten
$$|e(h)|\le\underbrace{\frac h2\,M}_{\text{Verfahrensfehler}}+\underbrace{\frac{2\varepsilon_f}{h}}_{\text{Rundungsfehler}},\qquad M=\max|f''|$$
Hier ist $\varepsilon_f$ der absolute Fehler, mit dem die Funktionswerte selbst behaftet sind. Rechnet der Computer $f$ so genau wie möglich, ist $\varepsilon_f\approx|f(x_0)|\cdot\varepsilon_{\text{mach}}$. Dabei ist $\varepsilon_{\text{mach}}\approx1.1\cdot10^{-16}$ die Maschinengenauigkeit, in MATLAB ‹eps/2› ([[f-gleitpunkt]]).

- Der **Verfahrensfehler** kommt vom Abbruch der Taylorreihe $f(x_0+h)=f(x_0)+hf'(x_0)+\frac{h^2}2f''(x_0)+\dots$ nach dem zweiten Summanden und fällt mit $h$.
- Der **Rundungsfehler** wächst mit $1/h$: Im Zähler stehen zwei fast gleiche Zahlen (Auslöschung, [[f-ausloeschung]]), geteilt wird durch etwas Winziges.
::: widget diff
:::
### Die beste Schrittweite
Ableiten der Schranke nach $h$ und null setzen: $\frac M2-\frac{2\varepsilon_f}{h^2}=0$, also
$$h_{\text{opt}}=2\sqrt{\frac{\varepsilon_f}{M}}\approx2\sqrt{\frac{|f(x_0)|\,\varepsilon_{\text{mach}}}{M}}$$
Für $\sin$ bei $x_0=1$ ergibt das etwa $2.1\cdot10^{-8}$. Mehr als rund 8 richtige Stellen gibt der einfache Differenzenquotient nicht her.
::: merke Faustregel
Vorwärtsdifferenz: $h\approx10^{-8}$, also etwa $\sqrt{\varepsilon}$. Zentrale Differenz: $h\approx10^{-5}$, also etwa $\sqrt[3]{\varepsilon}$. Sind die Funktionswerte ungenauer als $10^{-16}$ (Messdaten!), muss $h$ deutlich größer sein.
:::
::: aufgabe hopt|Optimales h bestimmen
Für $f(x)=e^{x}$ bei $x_0=1$ mit Vorwärtsdifferenz: Berechne die theoretische optimale Schrittweite ‹ht› (mit $\varepsilon_{\text{mach}}$ = ‹eps/2› und $M=|f''(x_0)|$). Finde dann aus ‹h = 10.^(-1:-1:-15)› das ‹hbest› mit dem kleinsten tatsächlichen Fehler. ‹[m,i] = min(v)› liefert das kleinste Element ‹m› und seine Position ‹i›.
--- start
f = @exp; x0 = 1; exakt = exp(1);
ht =
h = 10.^(-1:-1:-15);
fehler =
hbest =
--- loesung
f = @exp; x0 = 1; exakt = exp(1);
ht = 2*sqrt(f(x0)*(eps/2)/exp(x0))
h = 10.^(-1:-1:-15);
fehler = abs((f(x0+h)-f(x0))./h - exakt);
[~,i] = min(fehler);
hbest = h(i)
loglog(h,fehler,'o-'); grid on; xlabel('h'); ylabel('Fehler')
--- test
abs(ht/2.1073e-8-1)<1e-3 ## theoretisches h stimmt
numel(fehler)==15 ## 15 Fehler berechnet
hbest>=0.99e-9 && hbest<=1.01e-7 ## bestes h in der Nähe von ht
--- tipp
Bei $e^x$ sind $f$ und $f''$ gleich, sie kürzen sich weg.
Alle Fehler auf einmal: ‹abs((f(x0+h)-f(x0))./h - exakt)›. Die Position des Minimums liefert ‹[~,i] = min(fehler)›.
:::
::: quiz
Der Fehler steigt, wenn du $h$ von $10^{-10}$ auf $10^{-12}$ verkleinerst. Warum?
- Der Verfahrensfehler wächst.
+ Der Rundungsfehler wächst wie $1/h$.
- Die Funktion ist nicht differenzierbar.
= Links vom Optimum dominiert die Auslöschung im Zähler. Der Verfahrensfehler ist dort längst winzig.
:::
`),
L('d-ordnung', 'Höhere Ordnung und Extrapolation', 'Teil 4, Folien 17–20', String.raw`
Ein Verfahren hat die **Ordnung** $p$, wenn für den Verfahrensfehler $e_V$ gilt: $|e_V(h)|\le K\,h^p+O(h^{p+1})$. $K$ ist eine feste Zahl, und $O(h^{p+1})$ steht für Reste, die für kleine $h$ noch schneller verschwinden. Bei Ordnung $p$ teilt eine halbe Schrittweite den Fehler durch $2^p$. In der Tabelle ist $z$ eine unbekannte Stelle in der Nähe von $x_0$ und $\varepsilon_f$ der Fehler der Funktionswerte aus [[d-h]].
| Formel für $f'(x_0)$ | Verfahrensfehler | Rundungsfehler |
|---|---|---|
| $\dfrac{f(x_0+h)-f(x_0)}{h}$ | $h\,\dfrac{f''(z)}{2}$ | $\dfrac{2\varepsilon_f}{h}$ |
| $\dfrac{f(x_0+h)-f(x_0-h)}{2h}$ | $h^2\,\dfrac{f'''(z)}{6}$ | $\dfrac{\varepsilon_f}{h}$ |
| $\dfrac{-3f(x_0)+4f(x_0+h)-f(x_0+2h)}{2h}$ | $h^2\,\dfrac{f'''(z)}{3}$ | $\dfrac{4\varepsilon_f}{h}$ |
| $\dfrac{-f(x_0+2h)+8f(x_0+h)-8f(x_0-h)+f(x_0-2h)}{12h}$ | $h^4\,\dfrac{f^{(5)}(z)}{30}$ | $\dfrac{3\varepsilon_f}{2h}$ |
Die zweite Formel heißt **zentraler Differenzenquotient**. Sie kostet genauso viele Auswertungen wie die erste, ist aber eine Ordnung besser. Die dritte (einseitig) brauchst du am Rand eines Intervalls.
### Herleitung der zentralen Formel
$$f(x_0\pm h)=f(x_0)\pm hf'(x_0)+\tfrac{h^2}{2}f''(x_0)\pm\tfrac{h^3}{6}f'''(z_\pm)$$
Beim Subtrahieren fallen $f(x_0)$ und der $h^2$-Term weg. Teilen durch $2h$ ergibt $f'(x_0)+\frac{h^2}{6}f'''(z)$.
### Ordnung messen
::: code
f = @sin; x0 = 1; exakt = cos(1);
h = 0.1./2.^(0:4);
e1 = abs((f(x0+h)-f(x0))./h - exakt);
e2 = abs((f(x0+h)-f(x0-h))./(2*h) - exakt);
e4 = abs((-f(x0+2*h)+8*f(x0+h)-8*f(x0-h)+f(x0-2*h))./(12*h) - exakt);
p1 = log2(e1(1:end-1)./e1(2:end))
p2 = log2(e2(1:end-1)./e2(2:end))
p4 = log2(e4(1:end-1)./e4(2:end))
loglog(h,e1,'o-',h,e2,'s-',h,e4,'d-'); grid on
legend('Ordnung 1','Ordnung 2','Ordnung 4','Location','southeast'); xlabel('h'); ylabel('Fehler')
:::
::: merke Ordnung aus zwei Fehlern
$$p\approx\frac{\ln(e_1/e_2)}{\ln(h_1/h_2)}$$
Bei halbierter Schrittweite wird daraus $\log_2(e_1/e_2)$. Diese Formel funktioniert für **jedes** Verfahren mit einer Schrittweite, auch für Trapez und Simpson.
:::
### Extrapolation: höhere Ordnung geschenkt
Der zentrale Quotient hat die Entwicklung $D(h)=f'+c_2h^2+c_4h^4+\dots$. Aus $D(h)$ und $D(h/2)$ lässt sich der $h^2$-Term entfernen:
$$\frac{4D(h/2)-D(h)}{3}=f'+O(h^4)$$
Das heißt **Extrapolation**: aus zwei groben Ergebnissen auf $h\to0$ schließen. Genau dieselbe Idee steckt hinter dem Romberg-Verfahren ([[q-romberg]]).
::: trick Ableitung von Datenpunkten
Hast du nur Messwerte, liefert ‹gradient(y,h)› zentrale Differenzen (am Rand einseitig) in gleicher Länge wie ‹y›. ‹diff(y)./diff(x)› gibt die Steigungen **zwischen** den Punkten, ein Wert weniger.
:::
::: aufgabe extra|Extrapolation programmieren
Schreibe ‹ableitung(f,x,h)›, das aus zwei zentralen Differenzen mit $h$ und $h/2$ durch Extrapolation eine Näherung vierter Ordnung berechnet.
--- start
fehler = abs(ableitung(@exp,0,0.1) - 1)

function d = ableitung(f,x,h)
    D = @(h) (f(x+h) - f(x-h))/(2*h);

end
--- loesung
fehler = abs(ableitung(@exp,0,0.1) - 1)

function d = ableitung(f,x,h)
    D = @(h) (f(x+h) - f(x-h))/(2*h);
    d = (4*D(h/2) - D(h))/3;
end
--- test
abs(ableitung(@exp,0,0.1)-1)<1e-6 ## Fehler bei h = 0.1 kleiner als 1e-6
abs(ableitung(@(x) x^4,1,0.5)-4)<1e-12 ## x^4 wird exakt abgeleitet
abs(log2(abs(ableitung(@sin,1,0.2)-cos(1))/abs(ableitung(@sin,1,0.1)-cos(1)))-4)<0.1 ## Ordnung 4
--- tipp
Die Kombination steht direkt über der Aufgabe: $\frac{4D(h/2)-D(h)}{3}$.
:::
::: aufgabe ord2|Ordnung aus Messwerten
Ein unbekanntes Verfahren liefert bei $h=0.1$ den Fehler $3.2\cdot10^{-4}$ und bei $h=0.02$ den Fehler $2.56\cdot10^{-6}$. Bestimme die Ordnung ‹p›.
--- start
p =
--- loesung
p = log(3.2e-4/2.56e-6)/log(0.1/0.02)
--- test
abs(p-3)<1e-9 ## Ordnung 3
--- tipp
Hier wurde nicht halbiert, also die allgemeine Formel mit $\ln(h_1/h_2)$ im Nenner.
:::
`)]);
