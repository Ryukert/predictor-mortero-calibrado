# Evalúa todas las fórmulas del libro con el motor «formulas» (sin Excel) y compara con los valores que comprueban las
# pruebas de la app (herramientas/verificar.mjs). Uso:
#   python3 herramientas/excel/verificar.py [libro.xlsx] [ensaye1 ensaye2 …]
# Con ensayes (p. ej. 110 120 130) revisa la estadística con resultados reales. Sale con código 1 si algo falla.
import sys, re, os, tempfile, zipfile
import formulas
from openpyxl import load_workbook

# En Windows la consola usa cp1252 y no puede mostrar «·», «–» o «f̄»: se escribe siempre en UTF-8.
for flujo in (sys.stdout, sys.stderr):
    if hasattr(flujo, "reconfigure"): flujo.reconfigure(encoding="utf-8", errors="replace")

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
args = sys.argv[1:]
ruta = args.pop(0) if args and args[0].endswith(".xlsx") else os.path.join(RAIZ, "excel", "Predictor-mortero-calibrado.xlsx")
ensayes = args  # opcional: valores para Datos!H6…
if ensayes:
    wb = load_workbook(ruta)
    for i, v in enumerate(ensayes): wb["Datos"][f"H{6 + i}"] = float(v)
    ruta = os.path.join(tempfile.mkdtemp(), "con-ensayes.xlsx"); wb.save(ruta)

xl = formulas.ExcelModel().loads(ruta).finish()
sol = xl.calculate()
val = {}
errores = []
for k, v in sol.items():
    m = re.match(r"'\[(.+)\](.+)'!([A-Z]+\d+)$", k)
    if not m: continue
    x = v.value[0, 0] if hasattr(v, "value") else v
    val[(m.group(2), m.group(3))] = x
    if isinstance(x, formulas.tokens.operand.XlError) or (isinstance(x, str) and x.startswith("#")):
        errores.append((m.group(2), m.group(3), str(x)))

def g(h, c): return val.get((h.upper(), c))
total = fallas = 0
def ok(cond, txt):
    global total, fallas
    total += 1; fallas += (not cond)
    print(("  ok    " if cond else "  FALLA ") + txt)
def r(x, d): return round(float(x), d)

errs_reales = [e for e in errores if not e[2].startswith("#N/A")]
print(f"Celdas evaluadas: {len(val)} · errores (sin #N/A esperados): {len(errs_reales)}")
for e in errs_reales[:30]: print("   ", e)
na = [e for e in errores if e[2].startswith("#N/A")]
print(f"#N/A (esperados solo donde no hay dato): {len(na)}", na[:6])

if not ensayes:
    for h in ("Laboratorio", "Campo"):
        res = f"{r(g(h,'C24'),2)} | {r(g(h,'C28'),1)} | {r(g(h,'C20'),1)}"
        ok(res == "0.76 | 163.8 | 99.8", f"{h}: a/c, f28, rendimiento = {res}")
        ok(f"{r(g(h,'C29'),1)} {r(g(h,'C30'),1)}" == "127.4 147.1", f"{h}: f7, f14 = {r(g(h,'C29'),1)} {r(g(h,'C30'),1)}")
    lote = [r(g("Lote de prueba", f"{c}{f}"), 2) for c in "CD" for f in (14, 15, 16)]
    ok(lote == [5.01, 3.81, 11.42] * 2, f"lote 0.01 m³ (lab y campo) = {lote}")
    esperado = {"1:2": "0.57 | 305.4 | 73.4 || 6.81, 3.88, 9.71", "1:3": "0.76 | 163.8 | 99.8 || 5.01, 3.81, 11.42",
                "1:4": "0.95 | 87.9 | 126.2 || 3.96, 3.76, 12.42", "1:5": "1.14 | 43.9 | 152.6 || 3.28, 3.74, 13.07",
                "1:6": "1.33 | 27.6 | 179.0 || 2.79, 3.72, 13.53"}
    for i, (k, e) in enumerate(esperado.items()):
        f = 5 + i; P = "Presets de obra"
        res = f"{r(g(P,f'N{f}'),2)} | {r(g(P,f'R{f}'),1)} | {r(g(P,f'L{f}'),1)} || {r(g(P,f'T{f}'),2)}, {r(g(P,f'U{f}'),2)}, {r(g(P,f'V{f}'),2)}"
        ok(res == e, f"preset {k}: {res}")
    V = "Vacíos y agua"
    for c in "CD":
        vac = f"{r(g(V,c+'18')*100,1)} % | {r(g(V,c+'19'),3)} | {r(g(V,c+'22'),2)}"
        ok(vac == "39.6 % | 0.656 | 2.01", f"vacíos ({c}): {vac}")
        ag = f"{r(g(V,c+'29'),1)} | {r(g(V,c+'30'),1)} | {r(g(V,c+'31'),1)} | {r(g(V,c+'32'),1)}"
        ok(ag == "10.3 | 49.4 | 34.4 | 38.0" and "dentro de la ventana" in g(V, c + "37"), f"agua ({c}): {ag} · {g(V, c+'37')[:40]}")
    E = "Estadística"
    for c in "CD":
        est = f"{r(g(E,c+'15'),1)} | {r(g(E,c+'16'),1)} | {r(g(E,c+'17')*100,1)} | {r(g(E,c+'18'),1)} | {g(E,c+'19')}"
        ok(est == "163.8 | 32.8 | 20.0 | 109.2 | Tipo II", f"estadística modelo ({c}): {est}")
    r95 = 23 + 2 + 3
    fila = f"{r(g(E,f'C{r95}'),3)} {r(g(E,f'D{r95}'),1)} {r(g(E,f'F{r95}'),3)} {r(g(E,f'H{r95}'),1)} – {r(g(E,f'I{r95}'),1)}"
    ok(fila == "1.645 109.9 2.306 138.6 – 188.9", f"95 % lab: {fila}")
    zs = " ".join(f"{r(g(E,f'C{25+i}'),3):.3f}" for i in range(4))
    ok(zs == "0.842 1.036 1.282 1.645", f"z: {zs}")
    print("  dictamen:", g("Laboratorio", "C41"), "|", g("Campo", "C43"))
    print("  reporte campo:", g("Reporte Campo", "C9"), "|", g("Reporte Campo", "B22"), "|", g("Reporte Campo", "F20"), "|", g("Reporte Lab", "B11"))
else:
    E = "Estadística"
    est = f"{r(g(E,'C15'),1)} | {r(g(E,'C16'),1)} | {r(g(E,'C17')*100,1)} | {r(g(E,'C18'),1)}"
    ok(est == "120.0 | 10.0 | 8.3 | 80.0", f"con ensayes 110,120,130: {est}")
    r95 = 28
    fila = f"{r(g(E,f'C{r95}'),3)} {r(g(E,f'D{r95}'),1)} {r(g(E,f'F{r95}'),3)} {r(g(E,f'H{r95}'),1)} – {r(g(E,f'I{r95}'),1)}"
    ok(fila == "1.645 103.6 4.303 95.2 – 144.8", f"95 % con ensayes: {fila}")
ok(not errs_reales, f"ninguna fórmula da error ({len(errs_reales)} con error)")

# Gráficas que Excel rechaza: con una línea que lleva noFill y solidFill a la vez, Excel no abre el libro
# (el motor «formulas» y openpyxl sí lo leen, así que solo esta revisión lo detecta).
with zipfile.ZipFile(ruta) as z:
    dobles = [n for n in z.namelist() if n.startswith("xl/charts/")
              and any(b"<a:noFill" in ln and b"<a:solidFill" in ln for ln in re.findall(rb"<a:ln(?:\s[^>]*)?(?<!/)>.*?</a:ln>", z.read(n), re.S))]
    # Excel en Vista protegida no calcula: cada fórmula debe llevar su resultado guardado o el libro se imprime vacío.
    # Solo se acepta <v></v> cuando el resultado es texto vacío (t="str"), como las etiquetas sin probetas.
    sin_resultado = sum(len(re.findall(rb'<c r="[A-Z]+\d+"(?![^>]*t="str")[^>]*><f>[^<]*</f><v></v>', z.read(n)))
                        for n in z.namelist() if n.startswith("xl/worksheets/sheet"))
ok(not sin_resultado, f"fórmulas con su resultado guardado, para Vista protegida ({sin_resultado} sin resultado)")
ok(not dobles, "gráficas que Excel puede abrir (ninguna línea con noFill y solidFill a la vez)" + (f": {dobles}" if dobles else ""))
print(f"\nLibro de Excel: {total - fallas} de {total} pruebas bien" + (f" · {fallas} FALLAS" if fallas else ""))
sys.exit(1 if fallas else 0)
