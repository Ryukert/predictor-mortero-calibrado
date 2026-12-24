# Genera excel/Predictor-mortero-calibrado.xlsx: la calculadora completa en Excel, con fórmulas vivas.
# Uso (desde la raíz del repositorio; ver README, sección «Libro de Excel»):
#   python3 herramientas/excel/generar.py [salida.xlsx]
# Debe dar lo mismo que src/calculos.mjs y src/app.jsx: si cambia un cálculo de la app, se cambia aquí y se corre
# herramientas/excel/verificar.py.
import sys, json, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.chart import ScatterChart, Reference, Series
from openpyxl.chart.layout import Layout, ManualLayout
from openpyxl.drawing.image import Image
from openpyxl.comments import Comment
from openpyxl.worksheet.page import PageMargins

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SALIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, "excel", "Predictor-mortero-calibrado.xlsx")
ASSETS = os.path.join(RAIZ, "assets") + os.sep
VERSION = json.load(open(os.path.join(RAIZ, "package.json"), encoding="utf-8"))["version"]

AZUL = "183262"; ROJO = "BC2132"; GRIS = "5E5F61"; CLARO = "EEF2F8"
F = "Arial"
f_norm = Font(name=F, size=10)
f_bold = Font(name=F, size=10, bold=True)
f_tit = Font(name=F, size=16, bold=True, color=AZUL)
f_sub = Font(name=F, size=10, italic=True, color=GRIS)
f_sec = Font(name=F, size=11, bold=True, color="FFFFFF")
f_head = Font(name=F, size=10, bold=True, color=AZUL)
f_input = Font(name=F, size=10, color="0000FF", bold=True)
f_link = Font(name=F, size=10, color="008000")
f_nota = Font(name=F, size=9, italic=True, color=GRIS)
fill_sec = PatternFill("solid", fgColor=AZUL)
fill_head = PatternFill("solid", fgColor=CLARO)
fill_input = PatternFill("solid", fgColor="FFF59D")
fill_res = PatternFill("solid", fgColor="E8F5E9")
fino = Side(style="thin", color="C0C1C2")
borde = Border(left=fino, right=fino, top=fino, bottom=fino)
izq = Alignment(horizontal="left", vertical="center", wrap_text=True)
centro = Alignment(horizontal="center", vertical="center", wrap_text=True)

wb = Workbook()
wb.calculation.fullCalcOnLoad = True


def celda(ws, ref, valor, font=f_norm, fmt=None, fill=None, align=None, b=True):
    c = ws[ref]
    c.value = valor
    c.font = font
    if fmt: c.number_format = fmt
    if fill: c.fill = fill
    c.alignment = align or (izq if isinstance(valor, str) and not str(valor).startswith("=") else Alignment(vertical="center"))
    if b: c.border = borde
    return c


def seccion(ws, fila, texto, c1="B", c2="F"):
    ws.merge_cells(f"{c1}{fila}:{c2}{fila}")
    c = ws[f"{c1}{fila}"]
    c.value = texto; c.font = f_sec; c.fill = fill_sec; c.alignment = izq
    ws.row_dimensions[fila].height = 18


def encabezados(ws, fila, textos, col0=2):
    for i, t in enumerate(textos):
        c = ws.cell(row=fila, column=col0 + i, value=t)
        c.font = f_head; c.fill = fill_head; c.alignment = centro; c.border = borde


def titulo(ws, texto, sub, ancho="F"):
    ws.merge_cells(f"B1:{ancho}1"); ws["B1"].value = texto; ws["B1"].font = f_tit
    ws.merge_cells(f"B2:{ancho}2"); ws["B2"].value = sub; ws["B2"].font = f_sub; ws["B2"].alignment = izq
    ws.row_dimensions[1].height = 24; ws.row_dimensions[2].height = 30
    ws.column_dimensions["A"].width = 2
    ws.sheet_view.showGridLines = False


def anchos(ws, d):
    for k, v in d.items(): ws.column_dimensions[k].width = v


def impresion(ws, area, horizontal=False, papel=None):
    ws.print_area = area
    ws.page_setup.orientation = "landscape" if horizontal else "portrait"
    ws.page_setup.paperSize = papel or ws.PAPERSIZE_LETTER
    ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_margins = PageMargins(left=0.4, right=0.4, top=0.5, bottom=0.5)


def nota(ws, fila, texto, c1="B", c2="F", alto=None):
    ws.merge_cells(f"{c1}{fila}:{c2}{fila}")
    c = ws[f"{c1}{fila}"]; c.value = texto; c.font = f_nota; c.alignment = izq
    if alto: ws.row_dimensions[fila].height = alto


# ═════════════════════════ Constantes ═════════════════════════
K = {}
wsK = wb.active; wsK.title = "Constantes"
titulo(wsK, "Constantes, factores y criterios de norma", "Valores fijos que usa la app (src/calculos.mjs y src/app.jsx, versión " + VERSION + "). Cambiarlos cambia todos los cálculos del libro.", "E")
encabezados(wsK, 4, ["Concepto", "Valor", "Unidad", "Fuente / uso"])
constantes = [
    ("dc", "Densidad relativa del cemento Portland", 3.15, "—", "calculos.mjs: volumen absoluto del cemento = kg / 3.15", "0.00"),
    ("aire", "Aire atrapado", 0.03, "fracción", "3 % del volumen de cemento + arena + agua", "0%"),
    ("rw", "Densidad del agua ρw", 1000, "kg/m³", "Vacíos del agregado (NMX-C-073-ONNCCE / ASTM C29)", "0"),
    ("t2", "fj* mínima Tipo II", 75, "kgf/cm²", "NTC-Mampostería §2.5.2", "0"),
    ("t1", "fj* mínima Tipo I", 125, "kgf/cm²", "NTC-Mampostería §2.5.2", "0"),
    ("nntc", "Probetas mínimas NTC", 9, "cubos", "§2.5.1: 3 muestras × 3 cubos (NMX-C-061-ONNCCE)", "0"),
    ("bulto", "Peso de un bulto de cemento", 50, "kg", "Conversión de obra", "0"),
    ("bagua", "Bote de agua", 19, "L", "Conversión de obra", "0"),
    ("barena", "Bote de arena", 28.5, "kg", "Conversión de obra (bote de 19 L)", "0.0"),
    ("f7", "Factor de resistencia a 7 días", 0.778, "× f28", "Curva de hidratación de la app", "0.000"),
    ("f14", "Factor de resistencia a 14 días", 0.898, "× f28", "Curva de hidratación de la app", "0.000"),
    ("k", "Coeficiente del modelo calibrado", 2800, "kgf/cm²", "f28 = 2800·(Vc/Vpasta)²·α (Suárez-Salazar / Plazola)", "0"),
    ("aa", "α: término independiente", 1.25, "—", "α = max(0.30, 1.25 − 0.22·arena/cemento)", "0.00"),
    ("ab", "α: pendiente", 0.22, "—", "α = max(0.30, 1.25 − 0.22·arena/cemento)", "0.00"),
    ("amin", "α: mínimo", 0.30, "—", "α = max(0.30, 1.25 − 0.22·arena/cemento)", "0.00"),
    ("vcubo", "Volumen de un cubo 50×50×50 mm", 0.125, "L", "ASTM C109", "0.000"),
    ("vcil", "Volumen de un cilindro 50×100 mm", 0.19635, "L", "π·(25 mm)²·100 mm", "0.00000"),
    ("desp", "Desperdicio en lote de probetas", 0.03, "fracción", "Lote de prueba por cubos o cilindros", "0%"),
    ("cobra", "c: dosificado en obra", 0.20, "—", "NTC-Mampostería §2.5.1", "0.00"),
    ("cind", "c: industrializado o premezclado", 0.10, "—", "NTC-Mampostería §2.5.1", "0.00"),
    ("abr", "Coeficiente de la curva teórica A/C", 60, "kgf/cm²", "Ley de Abrams de la app: R = 60/(A/C)²", "0"),
    ("acmax", "a/c con alerta de exceso de agua", 0.80, "—", "Tarjeta a/c de la app", "0.00"),
    ("u35", "Límite de uso: aplanados ligeros", 35, "kgf/cm²", "Recomendación práctica de obra", "0"),
    ("gsmin", "Gs mínima aceptada", 2.0, "—", "Rango del campo en la app", "0.00"),
    ("gsmax", "Gs máxima aceptada", 3.2, "—", "Rango del campo en la app", "0.00"),
    ("pvmin", "P.V.S.C. mínimo aceptado", 1000, "kg/m³", "Rango del campo en la app", "0"),
    ("pvmax", "P.V.S.C. máximo aceptado", 2400, "kg/m³", "Rango del campo en la app", "0"),
]
for i, (clave, conc, val, uni, fuente, fmt) in enumerate(constantes):
    r = 5 + i
    celda(wsK, f"B{r}", conc); celda(wsK, f"C{r}", val, f_input, fmt, fill_input)
    celda(wsK, f"D{r}", uni, align=centro); celda(wsK, f"E{r}", fuente)
    K[clave] = f"Constantes!$C${r}"
anchos(wsK, {"B": 38, "C": 11, "D": 11, "E": 60})
impresion(wsK, f"B1:E{5 + len(constantes)}")

# ═════════════════════════ Datos ═════════════════════════
wsD = wb.create_sheet("Datos", 0)
titulo(wsD, "Datos de entrada", "Captura aquí todo lo que se modifica en la app. Celdas amarillas con número azul = editables; las demás hojas se recalculan solas.", "I")
D = {}
def entrada(fila, clave, etiqueta, valor, unidad, fmt, nota_txt=None):
    celda(wsD, f"B{fila}", etiqueta); celda(wsD, f"C{fila}", valor, f_input, fmt, fill_input, centro)
    celda(wsD, f"D{fila}", unidad, align=centro)
    if nota_txt: celda(wsD, f"E{fila}", nota_txt, f_nota)
    D[clave] = f"Datos!$C${fila}"

seccion(wsD, 4, "1. Dosificación de laboratorio (kg / L)", "B", "E")
encabezados(wsD, 5, ["Material", "Cantidad", "Unidad", "Nota"])
entrada(6, "cl", "Cemento", 50, "kg", "0.0", "Valor inicial de la app")
entrada(7, "wl", "Agua", 38, "L", "0.0")
entrada(8, "sl", "Arena", 114, "kg", "0.0")
seccion(wsD, 10, "2. Dosificación de campo / obra (bultos y botes)", "B", "E")
encabezados(wsD, 11, ["Material", "Cantidad", "Unidad", "Nota"])
entrada(12, "cb", "Cemento", 1, "bultos de 50 kg", "0.0", "Paso de 0.5 en la app")
entrada(13, "wb", "Agua", 2, "botes de 19 L", "0.0")
entrada(14, "sb", "Arena", 4, "botes de 19 L", "0.0", "1 bote = 28.5 kg (hoja Constantes)")
seccion(wsD, 16, "3. Propiedades de la arena", "B", "E")
encabezados(wsD, 17, ["Propiedad", "Valor", "Unidad", "Nota"])
entrada(18, "gs", "Densidad relativa (Gs)", 2.65, "—", "0.00", "Entre 2.0 y 3.2. Con 2.65 da lo mismo que la app original")
entrada(19, "pv", "Peso volumétrico seco compactado (P.V.S.C.)", 1600, "kg/m³", "0", "Entre 1000 y 2400, y menor que Gs·1000")
seccion(wsD, 21, "4. Resistencia y estadística", "B", "E")
encabezados(wsD, 22, ["Parámetro", "Valor", "Unidad", "Nota"])
entrada(23, "elab", "Elaboración del mortero", "Dosificado en obra", "—", None, "Lista: Dosificado en obra (c = 0.20) / Industrializado o premezclado (c = 0.10)")
entrada(24, "edad", "Edad de la resistencia mostrada", 28, "días", "0", "Lista: 7, 14 o 28")
celda(wsD, "B25", "Coeficiente de variación c (calculado)")
celda(wsD, "C25", f'=IF(C23="Industrializado o premezclado",{K["cind"]},{K["cobra"]})', f_bold, "0.00", align=centro)
celda(wsD, "D25", "—", align=centro); celda(wsD, "E25", "Se calcula con la elaboración; no se edita", f_nota)
D["c"] = "Datos!$C$25"
seccion(wsD, 27, "5. Lote de prueba (laboratorio)", "B", "E")
encabezados(wsD, 28, ["Parámetro", "Valor", "Unidad", "Nota"])
entrada(29, "lote", "Tipo de lote", "Por volumen (m³)", "—", None, "Lista: Por volumen (m³) / Cubos ASTM C109 (50x50 mm) / Cilindros 50x100 mm")
entrada(30, "vol", "Volumen requerido", 0.01, "m³", "0.000", "Se usa con el lote por volumen")
entrada(31, "np", "Número de probetas", 6, "piezas", "0", "Entero de 1 a 60; se usa con cubos o cilindros")
wsD.row_dimensions[23].height = 30; wsD.row_dimensions[29].height = 30

# Ensayes
wsD.merge_cells("G4:I4"); wsD["G4"].value = "6. Resultados de ensaye a 28 días (opcional)"; wsD["G4"].font = f_sec; wsD["G4"].fill = fill_sec
encabezados(wsD, 5, ["No.", "Resultado", "Unidad"], 7)
for i in range(30):
    r = 6 + i
    celda(wsD, f"G{r}", i + 1, align=centro)
    celda(wsD, f"H{r}", None, f_input, "0.0", fill_input, centro)
    celda(wsD, f"I{r}", "kgf/cm²", f_nota, align=centro)
D["ens"] = "Datos!$H$6:$H$35"
nota(wsD, 36, "Con 3 o más resultados se usan su media y su desviación estándar real; con menos, la del modelo (σ = c·f̄, n = 9). Ej.: 112, 120, 105, 118, 124, 109, 115, 121, 110.", "G", "I", 54)

# Validaciones
def lista(ref, opciones):
    dv = DataValidation(type="list", formula1='"' + ",".join(opciones) + '"', allow_blank=False, showErrorMessage=True,
                        errorTitle="Valor no válido", error="Elige una opción de la lista.")
    wsD.add_data_validation(dv); dv.add(ref)
def numero(ref, minimo, maximo=None, entero=False, blanco=False):
    t = "whole" if entero else "decimal"
    if maximo is None:
        dv = DataValidation(type=t, operator="greaterThanOrEqual", formula1=str(minimo), allow_blank=blanco)
        msg = f"Escribe un número {'entero ' if entero else ''}de {minimo} o más."
    else:
        dv = DataValidation(type=t, operator="between", formula1=str(minimo), formula2=str(maximo), allow_blank=blanco)
        msg = f"Escribe un número {'entero ' if entero else ''}entre {minimo} y {maximo}."
    dv.showErrorMessage = True; dv.errorTitle = "Valor no válido"; dv.error = msg
    wsD.add_data_validation(dv); dv.add(ref)
for ref in ["C6", "C7", "C8", "C12", "C13", "C14"]: numero(ref, 0)
numero("C18", 2, 3.2); numero("C19", 1000, 2400)
numero("C30", 0.001); numero("C31", 1, 60, entero=True)
dvp = DataValidation(type="decimal", operator="greaterThan", formula1="0", allow_blank=True, showErrorMessage=True,
                     errorTitle="Valor no válido", error="Los resultados deben ser números positivos.")
wsD.add_data_validation(dvp); dvp.add("H6:H35")
lista("C23", ["Dosificado en obra", "Industrializado o premezclado"])
lista("C24", ["7", "14", "28"])
lista("C29", ["Por volumen (m³)", "Cubos ASTM C109 (50x50 mm)", "Cilindros 50x100 mm"])
wsD["C19"].comment = Comment("Debe ser menor que la densidad de los granos (Gs·1000 kg/m³); si no, los vacíos no son válidos.", "Predictor")
anchos(wsD, {"B": 40, "C": 22, "D": 16, "E": 44, "F": 2, "G": 6, "H": 12, "I": 10})
impresion(wsD, "B1:I36", horizontal=True)

CUBOS = '"Cubos ASTM C109 (50x50 mm)"'; CIL = '"Cilindros 50x100 mm"'

# ═════════════════════════ Hojas de cálculo: Laboratorio y Campo ═════════════════════════
def hoja_calculo(nombre, campo):
    ws = wb.create_sheet(nombre)
    sub = ("Cálculo completo con la dosificación de obra: bultos y botes convertidos a kg y L." if campo
           else "Cálculo completo con la dosificación de laboratorio en kg y L.")
    titulo(ws, f"Cálculos de {'campo (obra)' if campo else 'laboratorio'}", sub, "E")
    encabezados(ws, 3, ["Concepto", "Valor", "Unidad", "Fórmula / criterio"])
    def fila(r, etiqueta, formula, unidad, explic, fmt="0.0", font=f_norm, fill=None):
        celda(ws, f"B{r}", etiqueta); celda(ws, f"C{r}", formula, font, fmt, fill, centro)
        celda(ws, f"D{r}", unidad, align=centro); celda(ws, f"E{r}", explic, f_nota)
    seccion(ws, 4, "1. Dosificación capturada", "B", "E")
    if campo:
        fila(5, "Cemento", f"={D['cb']}", "bultos", "Hoja Datos", "0.0", f_link)
        fila(6, "Agua", f"={D['wb']}", "botes 19 L", "Hoja Datos", "0.0", f_link)
        fila(7, "Arena", f"={D['sb']}", "botes 19 L", "Hoja Datos", "0.0", f_link)
    else:
        fila(5, "Cemento", f"={D['cl']}", "kg", "Hoja Datos", "0.0", f_link)
        fila(6, "Agua", f"={D['wl']}", "L", "Hoja Datos", "0.0", f_link)
        fila(7, "Arena", f"={D['sl']}", "kg", "Hoja Datos", "0.0", f_link)
    seccion(ws, 9, "2. Cantidades de cálculo (kg / L)", "B", "E")
    if campo:
        fila(10, "Cemento C", f"=C5*{K['bulto']}", "kg", "bultos × 50 kg")
        fila(11, "Agua W", f"=C6*{K['bagua']}", "L", "botes × 19 L")
        fila(12, "Arena S", f"=C7*{K['barena']}", "kg", "botes × 28.5 kg")
    else:
        fila(10, "Cemento C", "=C5", "kg", "Igual a lo capturado")
        fila(11, "Agua W", "=C6", "L", "Igual a lo capturado")
        fila(12, "Arena S", "=C7", "kg", "Igual a lo capturado")
    fila(13, "Densidad relativa de la arena Gs", f"={D['gs']}", "—", "Hoja Datos", "0.00", f_link)
    seccion(ws, 15, "3. Volúmenes absolutos de la revoltura", "B", "E")
    fila(16, "Volumen de cemento Vc", f"=IF(C10>0,C10/{K['dc']},0)", "L", "C / 3.15", "0.00")
    fila(17, "Volumen de arena Vs", "=IF(C12>0,C12/C13,0)", "L", "S / Gs", "0.00")
    fila(18, "Volumen de agua Vw", "=C11", "L", "W", "0.00")
    fila(19, "Volumen de aire Va", f"=(C16+C17+C18)*{K['aire']}", "L", "3 % de (Vc + Vs + Vw)", "0.00")
    fila(20, "Rendimiento (volumen total)", "=C16+C17+C18+C19", "L", "Vc + Vs + Vw + Va", "0.0", f_bold, fill_res)
    fila(21, "Volumen de pasta", "=C16+C18+C19", "L", "Vc + Vw + Va", "0.00")
    seccion(ws, 23, "4. Resistencia a la compresión (modelo calibrado)", "B", "E")
    fila(24, "Relación agua/cemento a/c", "=IF(C10>0,C11/C10,0)", "—", "W / C", "0.00", f_bold, fill_res)
    fila(25, "Relación arena/cemento", "=IF(C10>0,C12/C10,0)", "—", "S / C", "0.00")
    fila(26, "Factor α", f"=MAX({K['amin']},{K['aa']}-{K['ab']}*C25)", "—", "max(0.30, 1.25 − 0.22·S/C)", "0.000")
    fila(27, "Vc / Vpasta", "=IF(C21>0,C16/C21,0)", "—", "Fracción de cemento en la pasta", "0.000")
    fila(28, "Resistencia a 28 días f28", f"=IF(C21>0,{K['k']}*C27^2*C26,0)", "kgf/cm²", "2800·(Vc/Vpasta)²·α", "0.0", f_bold, fill_res)
    fila(29, "Resistencia a 7 días f7", f"=C28*{K['f7']}", "kgf/cm²", "0.778 × f28", "0.0", f_bold, fill_res)
    fila(30, "Resistencia a 14 días f14", f"=C28*{K['f14']}", "kgf/cm²", "0.898 × f28", "0.0", f_bold, fill_res)
    fila(31, "Edad seleccionada", f"={D['edad']}*1", "días", "Hoja Datos", "0", f_link)
    fila(32, "Resistencia a la edad seleccionada", "=IF(C31=7,C29,IF(C31=14,C30,C28))", "kgf/cm²", "Tarjeta «Resistencia» de la app", "0.0", f_bold, fill_res)
    seccion(ws, 34, "5. Rendimiento y cobertura", "B", "E")
    fila(35, "Rendimiento", "=C20", "L", "Tarjeta «Rendimiento (Vol.)»", "0.0")
    fila(36, "Rendimiento", "=C20/1000", "m³", "L / 1000", "0.0000")
    fila(37, "Cobertura con espesor de 1 cm", "=C20/10", "m²", "Rendimiento (L) / 10 mm", "0.0")
    fila(38, "Cobertura con espesor de 1.5 cm", "=C20/15", "m²", "Rendimiento (L) / 15 mm", "0.0")
    seccion(ws, 40, "6. Dictamen y recomendaciones", "B", "E")
    fila(41, "Dictamen NTC-DECM", f'=IF(C28<{K["t2"]},"Baja resistencia para norma. Aumenta cemento o reduce agua.",IF(C28>{K["t1"]},"Resistencia excesiva (Mortero Tipo I). Aumenta arena o reduce cemento.","Resistencia óptima - Cumple NTC-DECM (Mortero Tipo II)"))', "—", "f28 < 75: baja; 75–125: Tipo II; > 125: excesiva", None, f_bold)
    fila(42, "Alerta de la relación a/c", f'=IF(C24>{K["acmax"]},"Exceso de agua (a/c > 0.80)","Sin alerta")', "—", "Se marca si a/c > 0.80", None)
    fila(43, "Recomendación práctica de uso", f'=IF(C28<{K["u35"]},"Uso recomendado: Aplanados ligeros, repellos y mampostería no estructural.",IF(C28<{K["t2"]},"Uso recomendado: Pegado de tabique de barro, aplanados interiores y mampostería de poca altura.",IF(C28<={K["t1"]},"Uso recomendado: Mampostería estructural confinada, muros de carga (Mortero Tipo II NTC-DECM).","Uso recomendado: Elementos estructurales de alta exigencia, firmes o plantillas (Mortero Tipo I NTC-DECM).")))', "—", "f28 < 35 / 35–75 / 75–125 / > 125", None)
    for r in (41, 42, 43): ws.row_dimensions[r].height = 42
    if campo:
        seccion(ws, 45, "7. Equivalencias de obra", "B", "E")
        fila(46, "Cemento en kg por bulto", f"={K['bulto']}", "kg", "Hoja Constantes", "0", f_link)
        fila(47, "Agua por bote", f"={K['bagua']}", "L", "Hoja Constantes", "0", f_link)
        fila(48, "Arena por bote", f"={K['barena']}", "kg", "Hoja Constantes", "0.0", f_link)
        fila(49, "Proporción cemento : arena en volumen de obra", '="1 : "&FIXED(C7/C5,1,TRUE)&" botes por bulto"', "—", "botes de arena / bultos", None)
    anchos(ws, {"B": 40, "C": 18, "D": 11, "E": 50})
    impresion(ws, f"B1:E{49 if campo else 43}")
    return ws

hoja_calculo("Laboratorio", False)
hoja_calculo("Campo", True)
L = lambda r: f"Laboratorio!$C${r}"
C = lambda r: f"Campo!$C${r}"
FUENTES = [("Laboratorio", L), ("Campo", C)]

# ═════════════════════════ Presets de obra ═════════════════════════
wsP = wb.create_sheet("Presets de obra")
titulo(wsP, "Presets de obra (1:2 a 1:6)", "Las cinco mezclas rápidas de la app, cada una calculada completa. Lote de prueba de 0.01 m³ como en la app.", "W")
cols = ["Preset", "Bultos", "Botes arena", "Botes agua", "Cemento (kg)", "Agua (L)", "Arena (kg)", "Vc (L)", "Vs (L)", "Va (L)",
        "Rendimiento (L)", "Pasta (L)", "a/c", "α", "f7 (kgf/cm²)", "f14 (kgf/cm²)", "f28 (kgf/cm²)", "Dictamen",
        "Lote 0.01 m³: cemento (kg)", "Lote: agua (L)", "Lote: arena (kg)", "Cobertura 1 cm (m²)"]
encabezados(wsP, 4, cols)
presets = [("1:2", 1, 2.5, 1.5), ("1:3", 1, 4.0, 2.0), ("1:4", 1, 5.5, 2.5), ("1:5", 1, 7.0, 3.0), ("1:6", 1, 8.5, 3.5)]
for i, (lab, b, a, w) in enumerate(presets):
    r = 5 + i
    celda(wsP, f"B{r}", lab, f_bold, align=centro)
    celda(wsP, f"C{r}", b, f_input, "0.0", fill_input, centro); celda(wsP, f"D{r}", a, f_input, "0.0", fill_input, centro); celda(wsP, f"E{r}", w, f_input, "0.0", fill_input, centro)
    fs = [(f"=C{r}*{K['bulto']}", "0.0"), (f"=E{r}*{K['bagua']}", "0.0"), (f"=D{r}*{K['barena']}", "0.0"),
          (f"=F{r}/{K['dc']}", "0.00"), (f"=H{r}/{D['gs']}", "0.00"), (f"=(I{r}+J{r}+G{r})*{K['aire']}", "0.00"),
          (f"=I{r}+J{r}+G{r}+K{r}", "0.0"), (f"=I{r}+G{r}+K{r}", "0.00"), (f"=G{r}/F{r}", "0.00"),
          (f"=MAX({K['amin']},{K['aa']}-{K['ab']}*H{r}/F{r})", "0.000"), (f"=R{r}*{K['f7']}", "0.0"), (f"=R{r}*{K['f14']}", "0.0"),
          (f"={K['k']}*(I{r}/M{r})^2*O{r}", "0.0"),
          (f'=IF(R{r}<{K["t2"]},"Baja (< 75)",IF(R{r}>{K["t1"]},"Excesiva (Tipo I)","Óptima (Tipo II)"))', None),
          (f"=F{r}*0.01*1000/ROUND(L{r},1)", "0.00"), (f"=G{r}*0.01*1000/ROUND(L{r},1)", "0.00"), (f"=H{r}*0.01*1000/ROUND(L{r},1)", "0.00"),
          (f"=L{r}/10", "0.0")]
    for j, (fo, fmt) in enumerate(fs):
        col = chr(ord("F") + j)
        celda(wsP, f"{col}{r}", fo, f_bold if col in "R" else f_norm, fmt, fill_res if col == "R" else None, centro)
nota(wsP, 11, "Los botes de cada preset (amarillo) se pueden editar. La arena usa la Gs de la hoja Datos. El lote de prueba divide entre el rendimiento redondeado a 0.1 L, igual que la app.", "B", "W", 30)
anchos(wsP, {"B": 8, **{chr(ord("C") + k): 11 for k in range(21)}, "S": 18})
wsP.row_dimensions[4].height = 42
impresion(wsP, "B1:W11", horizontal=True)

# ═════════════════════════ Vacíos y agua ═════════════════════════
wsV = wb.create_sheet("Vacíos y agua")
titulo(wsV, "Relación de vacíos de la arena y cruce por la cantidad de agua requerida",
       "Laboratorio y campo lado a lado. n = 1 − P.V.S.C./(Gs·1000); e = n/(1 − n); agua máxima: despeje exacto del modelo (la app usa bisección y da lo mismo).", "J")
encabezados(wsV, 4, ["Concepto", "Laboratorio", "Campo", "Unidad", "Fórmula / criterio"])
V = {}
def filaV(r, clave, etiqueta, fL, fC, unidad, explic, fmt="0.0", font=f_norm, fill=None):
    celda(wsV, f"B{r}", etiqueta)
    for col, fo in (("C", fL), ("D", fC)):
        celda(wsV, f"{col}{r}", fo, font, fmt, fill, centro)
    celda(wsV, f"E{r}", unidad, align=centro); celda(wsV, f"F{r}", explic, f_nota)
    V[clave] = r
def ambos(plantilla):
    return [plantilla(L), plantilla(C)]

seccion(wsV, 5, "1. Mezcla y propiedades de la arena", "B", "F")
filaV(6, "C", "Cemento C", *ambos(lambda X: f"={X(10)}"), "kg", "Hojas Laboratorio y Campo", "0.0", f_link)
filaV(7, "W", "Agua de la mezcla W", *ambos(lambda X: f"={X(11)}"), "L", "", "0.0", f_link)
filaV(8, "S", "Arena S", *ambos(lambda X: f"={X(12)}"), "kg", "", "0.0", f_link)
filaV(9, "Vc", "Volumen de cemento Vc", *ambos(lambda X: f"={X(16)}"), "L", "", "0.00", f_link)
filaV(10, "Vs", "Volumen de arena Vs", *ambos(lambda X: f"={X(17)}"), "L", "", "0.00", f_link)
filaV(11, "a", "Factor α", *ambos(lambda X: f"={X(26)}"), "—", "", "0.000", f_link)
filaV(12, "gs", "Densidad relativa Gs", f"={D['gs']}", f"={D['gs']}", "—", "Hoja Datos", "0.00", f_link)
filaV(13, "pv", "P.V.S.C.", f"={D['pv']}", f"={D['pv']}", "kg/m³", "Hoja Datos", "0", f_link)
filaV(14, "dg", "Densidad de los granos", "=C12*" + K["rw"], "=D12*" + K["rw"], "kg/m³", "Gs · ρw", "0")
seccion(wsV, 16, "2. Relación de vacíos", "B", "F")
filaV(17, "ok", "¿Datos de arena válidos?", '=IF(AND(C12>0,C13>0,C13<C14),"Sí","No: P.V.S.C. ≥ Gs·1000")', '=IF(AND(D12>0,D13>0,D13<D14),"Sí","No: P.V.S.C. ≥ Gs·1000")', "—", "P.V.S.C. debe ser menor que la densidad de los granos", None)
filaV(18, "n", "Contenido de vacíos n", '=IF(C17="Sí",1-C13/C14,0)', '=IF(D17="Sí",1-D13/D14,0)', "%", "1 − P.V.S.C./(Gs·1000)", "0.0%", f_bold, fill_res)
filaV(19, "e", "Relación de vacíos e = Vv/Vs", '=IF(C17="Sí",C14/C13-1,0)', '=IF(D17="Sí",D14/D13-1,0)', "—", "n/(1 − n) = Gs·1000/P.V.S.C. − 1", "0.000", f_bold, fill_res)
filaV(20, "vv", "Vacíos en la revoltura Vv", '=IF(AND(C17="Sí",C8>0),C8/C13*1000*C18,0)', '=IF(AND(D17="Sí",D8>0),D8/D13*1000*D18,0)', "L", "(S/P.V.S.C.)·1000·n", "0.0")
filaV(21, "pa", "Volumen de pasta", *ambos(lambda X: f"={X(21)}"), "L", "Vc + W + aire", "0.0", f_link)
filaV(22, "pe", "Pasta / vacíos", "=IF(C20>0,C21/C20,0)", "=IF(D20>0,D21/D20,0)", "—", "Debe ser ≥ 1", "0.00", f_bold, fill_res)
filaV(23, "ll", "¿La pasta llena los vacíos?", '=IF(C17<>"Sí","Revisa la arena",IF(C22>=1,"Sí","No"))', '=IF(D17<>"Sí","Revisa la arena",IF(D22>=1,"Sí","No"))', "—", "pasta/vacíos ≥ 1", None)
seccion(wsV, 25, "3. Cruce por la cantidad de agua requerida", "B", "F")
filaV(26, "c", "Coeficiente de variación c", f"={D['c']}", f"={D['c']}", "—", "Hoja Datos (elaboración)", "0.00", f_link)
filaV(27, "m2", "Media requerida para Tipo II", f"={K['t2']}*(1+2.5*C26)", f"={K['t2']}*(1+2.5*D26)", "kgf/cm²", "75·(1 + 2.5c)", "0.0")
filaV(28, "m1", "Media requerida para Tipo I", f"={K['t1']}*(1+2.5*C26)", f"={K['t1']}*(1+2.5*D26)", "kgf/cm²", "125·(1 + 2.5c)", "0.0")
def agua_min(X): return f'=IF(AND({X}17="Sí",{X}8>0),MAX(0,({X}20-(1+{K["aire"]})*{X}9-{K["aire"]}*{X}10)/(1+{K["aire"]})),"No aplica")'
filaV(29, "wmin", "Agua mínima (llena vacíos)", agua_min("C"), agua_min("D"), "L", "Despeje de Vc + W + 0.03(Vc + Vs + W) = Vv", "0.0", f_bold, fill_res)
def agua_max(X, m):
    w = f"({X}9*SQRT({K['k']}*{X}11/{X}{m})-(1+{K['aire']})*{X}9-{K['aire']}*{X}10)/(1+{K['aire']})"
    return f'=IF({X}6<=0,"No alcanza",IF({w}>0,{w},"No alcanza"))'
filaV(30, "w2", "Agua máxima Tipo II (fj* ≥ 75)", agua_max("C", 27), agua_max("D", 27), "L", "W con la que f28 = media requerida Tipo II", "0.0", f_bold, fill_res)
filaV(31, "w1", "Agua máxima Tipo I (fj* ≥ 125)", agua_max("C", 28), agua_max("D", 28), "L", "W con la que f28 = media requerida Tipo I", "0.0", f_bold, fill_res)
filaV(32, "wa", "Agua de la mezcla", "=C7", "=D7", "L", "", "0.0")
def botes(r): return f'=IF(ISNUMBER(D{r}),D{r}/{K["bagua"]},"—")'
filaV(33, "b0", "Agua mínima en botes de 19 L", '="—"', botes(29), "botes", "Solo en obra (como la app)", "0.00")
filaV(34, "b2", "Agua máxima Tipo II en botes", '="—"', botes(30), "botes", "", "0.00")
filaV(35, "b1", "Agua máxima Tipo I en botes", '="—"', botes(31), "botes", "", "0.00")
filaV(36, "ba", "Agua de la mezcla en botes", '="—"', botes(32), "botes", "", "0.00")
def estado(X):
    return (f'=IF(NOT(ISNUMBER({X}30)),"Ni con muy poca agua se llega a Tipo II: aumenta el cemento o reduce la arena.",'
            f'IF(AND(ISNUMBER({X}29),{X}29>{X}30),"El agua que llena los vacíos ya baja la resistencia de Tipo II: no hay ventana, aumenta el cemento.",'
            f'IF({X}32>{X}30,"Exceso de agua: para Tipo II usa como máximo "&FIXED({X}30,1,TRUE)&" L.",'
            f'IF(AND(ISNUMBER({X}29),{X}32<{X}29),"La pasta no llena los vacíos de la arena: hacen falta al menos "&FIXED({X}29,1,TRUE)&" L.",'
            f'"El agua está dentro de la ventana: llena los vacíos y conserva la resistencia de diseño."))))')
filaV(37, "est", "Estado del agua", estado("C"), estado("D"), "—", "Ventana: agua mínima ≤ W ≤ agua máxima Tipo II", None, f_bold)
wsV.row_dimensions[37].height = 112; wsV.row_dimensions[17].height = 28  # 112: cabe el mensaje más largo de estado()
filaV(38, "tope", "Tope del eje de agua en la gráfica", *[f"=MAX(10,CEILING(MAX({X}32,IF(ISNUMBER({X}30),{X}30,0),IF(ISNUMBER({X}29),{X}29,0))*1.5/5,1)*5)" for X in "CD"], "L", "Como la app: 1.5 × el mayor, al múltiplo de 5", "0")
filaV(39, "fjm", "fj* de la mezcla (punto «Tu mezcla»)", *[f"=ROUND({X(28)},1)/(1+2.5*{c}26)" for X, c in ((L, "C"), (C, "D"))], "kgf/cm²", "f28 / (1 + 2.5c)", "0.0")

# Tabla de la curva (41 puntos) para cada modo
seccion(wsV, 41, "4. Curva de resistencia contra el agua (41 puntos, como la gráfica «Agua»)", "B", "J")
encabezados(wsV, 42, ["Punto", "Agua lab (L)", "Media f̄ lab", "Diseño fj* lab", "", "Agua campo (L)", "Media f̄ campo", "Diseño fj* campo"])
wsV["F42"].fill = PatternFill(None); wsV["F42"].border = Border()
for i in range(41):
    r = 43 + i
    celda(wsV, f"B{r}", i, align=centro)
    for (cw, cm, cd, X) in (("C", "D", "E", "C"), ("G", "H", "I", "D")):
        celda(wsV, f"{cw}{r}", f"={X}$38*$B{r}/40", fmt="0.00", align=centro)
        celda(wsV, f"{cm}{r}", f"=IF((1+{K['aire']})*{X}$9+{K['aire']}*{X}$10+(1+{K['aire']})*{cw}{r}>0,{K['k']}*({X}$9/((1+{K['aire']})*{X}$9+{K['aire']}*{X}$10+(1+{K['aire']})*{cw}{r}))^2*{X}$11,0)", fmt="0.0", align=centro)
        celda(wsV, f"{cd}{r}", f"={cm}{r}/(1+2.5*{X}$26)", fmt="0.0", align=centro)
# Series auxiliares de la gráfica: líneas de norma, cruces y punto de la mezcla
encabezados(wsV, 86, ["Auxiliar", "x lab", "y lab", "", "", "x campo", "y campo"])
wsV["E86"].fill = PatternFill(None); wsV["E86"].border = Border(); wsV["F86"].fill = PatternFill(None); wsV["F86"].border = Border()
aux = [("Norma 75 (inicio)", "0", f"{K['t2']}"), ("Norma 75 (fin)", "{X}$38", f"{K['t2']}"),
       ("Norma 125 (inicio)", "0", f"{K['t1']}"), ("Norma 125 (fin)", "{X}$38", f"{K['t1']}"),
       ("Llena vacíos (abajo)", 'IF(ISNUMBER({X}$29),{X}$29,NA())', "0"), ("Llena vacíos (arriba)", 'IF(ISNUMBER({X}$29),{X}$29,NA())', "300"),
       ("Máx. Tipo II (abajo)", 'IF(ISNUMBER({X}$30),{X}$30,NA())', "0"), ("Máx. Tipo II (arriba)", 'IF(ISNUMBER({X}$30),{X}$30,NA())', "300"),
       ("Tu mezcla", "{X}$32", "{X}$39")]
for i, (et, fx, fy) in enumerate(aux):
    r = 87 + i
    celda(wsV, f"B{r}", et, f_nota)
    for cx, cy, X in (("C", "D", "C"), ("G", "H", "D")):
        celda(wsV, f"{cx}{r}", "=" + fx.format(X=X), fmt="0.00", align=centro)
        celda(wsV, f"{cy}{r}", "=" + fy.format(X=X), fmt="0.0", align=centro)

def grafica_agua(colx, coly_media, coly_dis, cx, cy, titulo_g):
    ch = ScatterChart(); ch.title = titulo_g; ch.style = 13; ch.height = 9; ch.width = 17
    ch.x_axis.title = "Agua de la revoltura (L)"; ch.y_axis.title = "Resistencia a 28 días (kgf/cm²)"
    ch.y_axis.scaling.min = 0; ch.y_axis.scaling.max = 300
    ch.x_axis.number_format = "0"; ch.y_axis.number_format = "0"  # ejes en enteros, no con los decimales de la tabla
    x = Reference(wsV, min_col=colx, min_row=43, max_row=83)
    def serie(xref, yref, nombre, color, ancho=2.0, guion=None, marcador=None):
        s = Series(yref, xref, title=nombre)
        s.graphicalProperties.line.solidFill = color; s.graphicalProperties.line.width = int(ancho * 12700)
        if guion: s.graphicalProperties.line.dashStyle = guion
        if marcador:
            s.marker.symbol = "circle"; s.marker.size = 9; s.marker.graphicalProperties.solidFill = color
            # Solo el punto, sin línea. La línea lleva noFill o solidFill, nunca los dos: con los dos Excel no abre el libro.
            s.graphicalProperties.line.solidFill = None; s.graphicalProperties.line.noFill = True
        else:
            s.marker.symbol = "none"
        s.smooth = False
        ch.series.append(s)
    serie(x, Reference(wsV, min_col=coly_media, min_row=43, max_row=83), "Media f̄ (modelo)", "999B9D", 2, "dash")
    serie(x, Reference(wsV, min_col=coly_dis, min_row=43, max_row=83), "Diseño fj* (NTC)", AZUL, 2.5)
    for (r0, nombre, color) in ((87, "fj* 75 (Tipo II)", "10B981"), (89, "fj* 125 (Tipo I)", "10B981"), (91, "Llena vacíos", "808285"), (93, "Máx. Tipo II", "CC2229")):
        serie(Reference(wsV, min_col=cx, min_row=r0, max_row=r0 + 1), Reference(wsV, min_col=cy, min_row=r0, max_row=r0 + 1), nombre, color, 1.5, "sysDash")
    serie(Reference(wsV, min_col=cx, min_row=95), Reference(wsV, min_col=cy, min_row=95), "Tu mezcla", AZUL, marcador=True)
    return ch

wsV.add_chart(grafica_agua(3, 4, 5, 3, 4, "Cruce por el agua — Laboratorio"), "H4")
wsV.add_chart(grafica_agua(7, 8, 9, 7, 8, "Cruce por el agua — Campo"), "H23")
for ch in wsV._charts:
    ch.roundedCorners = False; ch.legend.position = "b"; ch.legend.overlay = False
    ch.x_axis.delete = False; ch.y_axis.delete = False
anchos(wsV, {"B": 36, "C": 16, "D": 16, "E": 12, "F": 34, "G": 14, "H": 14, "I": 14, "J": 4})
impresion(wsV, "B1:Q95", horizontal=True)

# ═════════════════════════ Estadística ═════════════════════════
wsE = wb.create_sheet("Estadística")
titulo(wsE, "Desviación estándar e intervalos de confianza (28 días)",
       "NTC-Mampostería §2.5.1: fj* = f̄/(1 + 2.5c). Con 3 o más ensayes (hoja Datos) se usan sus estadísticos; si no, σ = c·f̄ del modelo y n = 9.", "I")
encabezados(wsE, 4, ["Concepto", "Laboratorio", "Campo", "Unidad", "Fórmula / criterio"])
def filaE(r, etiqueta, fL, fC, unidad, explic, fmt="0.0", font=f_norm, fill=None):
    celda(wsE, f"B{r}", etiqueta)
    celda(wsE, f"C{r}", fL, font, fmt, fill, centro); celda(wsE, f"D{r}", fC, font, fmt, fill, centro)
    celda(wsE, f"E{r}", unidad, align=centro); celda(wsE, f"F{r}", explic, f_nota)
E = D["ens"]
seccion(wsE, 5, "1. Ensayes capturados", "B", "F")
filaE(6, "Resultados válidos capturados", f"=COUNT({E})", f"=COUNT({E})", "cubos", "Hoja Datos, columna H", "0")
filaE(7, "Media de los ensayes", f'=IF(C6>0,AVERAGE({E}),"—")', f'=IF(D6>0,AVERAGE({E}),"—")', "kgf/cm²", "", "0.0")
filaE(8, "Mínimo / máximo", f'=IF(C6>0,FIXED(MIN({E}),1,TRUE)&" / "&FIXED(MAX({E}),1,TRUE),"—")', f'=IF(D6>0,FIXED(MIN({E}),1,TRUE)&" / "&FIXED(MAX({E}),1,TRUE),"—")', "kgf/cm²", "", None)
seccion(wsE, 10, "2. Estadísticos y resistencia de diseño", "B", "F")
filaE(11, "Fuente", '=IF(C6>=3,C6&" ensayes","modelo, n = "&' + K["nntc"] + ')', '=IF(D6>=3,D6&" ensayes","modelo, n = "&' + K["nntc"] + ')', "—", "≥ 3 ensayes: reales; si no: modelo", None, f_bold)
filaE(12, "f28 del modelo", f"={L(28)}", f"={C(28)}", "kgf/cm²", "Hojas Laboratorio y Campo", "0.0", f_link)
filaE(13, "Coeficiente de variación de norma c", f"={D['c']}", f"={D['c']}", "—", "0.20 en obra, 0.10 industrializado", "0.00", f_link)
filaE(14, "Número de resultados n", f"=IF(C6>=3,C6,{K['nntc']})", f"=IF(D6>=3,D6,{K['nntc']})", "—", "", "0")
filaE(15, "Media f̄", f"=IF(C6>=3,AVERAGE({E}),C12)", f"=IF(D6>=3,AVERAGE({E}),D12)", "kgf/cm²", "", "0.0", f_bold, fill_res)
filaE(16, "Desviación estándar σ", f"=IF(C6>=3,STDEV({E}),C13*C12)", f"=IF(D6>=3,STDEV({E}),D13*D12)", "kgf/cm²", "Muestral (n − 1) o c·f̄", "0.0", f_bold, fill_res)
filaE(17, "Coeficiente de variación CV", "=IF(C6>=3,IF(C15>0,C16/C15,0),C13)", "=IF(D6>=3,IF(D15>0,D16/D15,0),D13)", "%", "σ / f̄", "0.0%", f_bold, fill_res)
filaE(18, "Resistencia de diseño fj*", "=C15/(1+2.5*C13)", "=D15/(1+2.5*D13)", "kgf/cm²", "f̄ / (1 + 2.5c)", "0.0", f_bold, fill_res)
filaE(19, "Tipo de mortero", f'=IF(C18>={K["t1"]},"Tipo I",IF(C18>={K["t2"]},"Tipo II","No cumple"))', f'=IF(D18>={K["t1"]},"Tipo I",IF(D18>={K["t2"]},"Tipo II","No cumple"))', "—", "Tipo I ≥ 125; Tipo II ≥ 75", None, f_bold)
filaE(20, "Aviso de control", '=IF(AND(C6>=3,C17>C13),"El CV de tus ensayes ("&FIXED(C17*100,1,TRUE)&" %) es mayor que el de la norma ("&FIXED(C13*100,0,TRUE)&" %): revisa el control de la mezcla.","Sin aviso")',
      '=IF(AND(D6>=3,D17>D13),"El CV de tus ensayes ("&FIXED(D17*100,1,TRUE)&" %) es mayor que el de la norma ("&FIXED(D13*100,0,TRUE)&" %): revisa el control de la mezcla.","Sin aviso")', "—", "Solo con ensayes", None)
wsE.row_dimensions[20].height = 54
for bloque, (X, r0, nombre) in enumerate((("C", 23, "Laboratorio"), ("D", 31, "Campo"))):
    seccion(wsE, r0, f"3{'ab'[bloque]}. Valores característicos e intervalos de confianza — {nombre}", "B", "I")
    encabezados(wsE, r0 + 1, ["Confianza", "z (una cola)", "f̄ − z·σ", "¿≥ 75?", "t (n − 1)", "Margen t·σ/√n", "Media: límite inferior", "Media: límite superior"])
    for i, p in enumerate((0.80, 0.85, 0.90, 0.95)):
        r = r0 + 2 + i
        celda(wsE, f"B{r}", p, f_bold, "0%", align=centro)
        celda(wsE, f"C{r}", f"=NORMSINV(B{r})", fmt="0.000", align=centro)
        celda(wsE, f"D{r}", f"={X}$15-C{r}*{X}$16", f_bold, "0.0", fill_res, centro)
        celda(wsE, f"E{r}", f'=IF(D{r}>={K["t2"]},"Sí","No")', align=centro)
        celda(wsE, f"F{r}", f"=IF({X}$14>1,TINV(1-B{r},{X}$14-1),NA())", fmt="0.000", align=centro)
        celda(wsE, f"G{r}", f"=F{r}*{X}$16/SQRT({X}$14)", fmt="0.0", align=centro)
        celda(wsE, f"H{r}", f"={X}$15-G{r}", fmt="0.0", align=centro)
        celda(wsE, f"I{r}", f"={X}$15+G{r}", fmt="0.0", align=centro)
nota(wsE, 38, "f̄ − z·σ: resistencia que supera ese porcentaje de los cubos (una cola); «Sí» si es ≥ 75 kgf/cm² (Tipo II). Intervalo de la media: f̄ ± t·σ/√n con t de Student de dos colas y n − 1 grados de libertad. El criterio de la NTC (2.5c) equivale a un nivel más exigente, cercano al 98 %.", "B", "I", 44)
anchos(wsE, {"B": 34, "C": 16, "D": 16, "E": 10, "F": 30, "G": 15, "H": 15, "I": 15})
impresion(wsE, "B1:I38", horizontal=True)

# ═════════════════════════ Lote de prueba ═════════════════════════
wsL = wb.create_sheet("Lote de prueba")
titulo(wsL, "Lote de prueba (escalado de la dosificación)", "Escala la mezcla al volumen del molde: por volumen, cubos ASTM C109 de 50 mm o cilindros de 50×100 mm (+3 % de desperdicio).", "F")
encabezados(wsL, 4, ["Concepto", "Laboratorio", "Campo", "Unidad", "Fórmula / criterio"])
def filaL(r, etiqueta, fL, fC, unidad, explic, fmt="0.00", font=f_norm, fill=None):
    celda(wsL, f"B{r}", etiqueta); celda(wsL, f"C{r}", fL, font, fmt, fill, centro); celda(wsL, f"D{r}", fC, font, fmt, fill, centro)
    celda(wsL, f"E{r}", unidad, align=centro); celda(wsL, f"F{r}", explic, f_nota)
seccion(wsL, 5, "1. Tipo de lote", "B", "F")
filaL(6, "Tipo de lote", f"={D['lote']}", f"={D['lote']}", "—", "Hoja Datos", None, f_link)
filaL(7, "Volumen requerido", f"={D['vol']}", f"={D['vol']}", "m³", "Solo lote por volumen", "0.000", f_link)
filaL(8, "Número de probetas", f"={D['np']}", f"={D['np']}", "piezas", "Solo cubos o cilindros", "0", f_link)
filaL(9, "Volumen del lote", *[f"=IF({X}6={CUBOS},{K['vcubo']}*{X}8*(1+{K['desp']}),IF({X}6={CIL},{K['vcil']}*{X}8*(1+{K['desp']}),{X}7*1000))" for X in "CD"], "L", "Cubos: 0.125 L·n·1.03; cilindros: 0.19635 L·n·1.03; volumen: m³·1000", "0.000", f_bold)
seccion(wsL, 11, "2. Escalado", "B", "F")
filaL(12, "Rendimiento de la mezcla (redondeado)", f"=ROUND({L(20)},1)", f"=ROUND({C(20)},1)", "L", "La app divide entre el rendimiento a 0.1 L", "0.0", f_link)
filaL(13, "Factor de escala", "=IF(C12>0,C9/C12,0)", "=IF(D12>0,D9/D12,0)", "—", "Volumen del lote / rendimiento", "0.0000")
filaL(14, "Cemento", f"={L(10)}*C13", f"={C(10)}*D13", "kg", "C × factor", "0.00", f_bold, fill_res)
filaL(15, "Agua", f"={L(11)}*C13", f"={C(11)}*D13", "L", "W × factor", "0.00", f_bold, fill_res)
filaL(16, "Arena", f"={L(12)}*C13", f"={C(12)}*D13", "kg", "S × factor", "0.00", f_bold, fill_res)
seccion(wsL, 18, "3. Comparativo de los tres tipos de lote (mismas probetas y volumen)", "B", "F")
encabezados(wsL, 19, ["Lote", "Volumen (L)", "Cemento lab (kg)", "Agua lab (L)", "Arena lab (kg)"])
for i, (nom, fv) in enumerate((("Por volumen", f"={D['vol']}*1000"), ("Cubos ASTM C109", f"={K['vcubo']}*{D['np']}*(1+{K['desp']})"), ("Cilindros 50×100", f"={K['vcil']}*{D['np']}*(1+{K['desp']})"))):
    r = 20 + i
    celda(wsL, f"B{r}", nom); celda(wsL, f"C{r}", fv, fmt="0.000", align=centro)
    for col, fila_m in (("D", 10), ("E", 11), ("F", 12)):
        celda(wsL, f"{col}{r}", f"=IF($C$12>0,{L(fila_m)}*$C{r}/$C$12,0)", fmt="0.00", align=centro)
nota(wsL, 23, "El comparativo usa la mezcla de laboratorio; la sección 2 muestra la de campo con el tipo elegido en Datos.", "B", "F")
anchos(wsL, {"B": 36, "C": 18, "D": 18, "E": 14, "F": 52})
impresion(wsL, "B1:F23")

# ═════════════════════════ Gráficas ═════════════════════════
wsG = wb.create_sheet("Gráficas")
titulo(wsG, "Datos de las gráficas", "Evolución de la resistencia (franja normativa 75–125) y curva teórica A/C de Abrams con el punto de cada mezcla.", "H")
seccion(wsG, 4, "1. Evolución de la resistencia", "B", "H")
encabezados(wsG, 5, ["Días", "Laboratorio", "Campo", "Mín. 75", "Máx. 125"])
for i, (dia, fila_m) in enumerate(((0, None), (7, 29), (14, 30), (28, 28))):
    r = 6 + i
    celda(wsG, f"B{r}", dia, align=centro)
    celda(wsG, f"C{r}", f"=ROUND({L(fila_m)},1)" if fila_m else 0, fmt="0.0", align=centro)
    celda(wsG, f"D{r}", f"=ROUND({C(fila_m)},1)" if fila_m else 0, fmt="0.0", align=centro)
    celda(wsG, f"E{r}", f"={K['t2']}", fmt="0", align=centro); celda(wsG, f"F{r}", f"={K['t1']}", fmt="0", align=centro)
seccion(wsG, 11, "2. Curva teórica A/C (R = 60/(A/C)²) y puntos de las mezclas", "B", "H")
encabezados(wsG, 12, ["A/C", "Teórica (kgf/cm²)"])
for i in range(26):
    r = 13 + i
    celda(wsG, f"B{r}", round(0.4 + 0.1 * i, 1), fmt="0.0", align=centro)
    celda(wsG, f"C{r}", f"=ROUND({K['abr']}/B{r}^2,0)", fmt="0", align=centro)
encabezados(wsG, 12, ["Mezcla", "a/c", "f28"], 6)
for i, (nom, X) in enumerate((("Laboratorio", L), ("Campo", C))):
    r = 13 + i
    celda(wsG, f"F{r}", nom); celda(wsG, f"G{r}", f"=ROUND({X(24)},2)", fmt="0.00", align=centro); celda(wsG, f"H{r}", f"=ROUND({X(28)},1)", fmt="0.0", align=centro)
nota(wsG, 39, "La app dibuja la curva de A/C = 0.4 a 2.9 en pasos de 0.1. Los puntos de la evolución van redondeados a 0.1 kgf/cm², igual que en la app.", "B", "H", alto=28)

def g_evolucion(ws_dest, ancla, cols=((3, "Laboratorio", AZUL), (4, "Campo", ROJO)), ancho=16, alto=8, titulo_g="Evolución de la resistencia"):
    ch = ScatterChart(); ch.title = titulo_g; ch.style = 13; ch.width = ancho; ch.height = alto
    ch.x_axis.title = "Tiempo de curado (días)"; ch.y_axis.title = "Resistencia (kgf/cm²)"
    ch.x_axis.scaling.min = 0; ch.x_axis.scaling.max = 28; ch.y_axis.scaling.min = 0
    x = Reference(wsG, min_col=2, min_row=6, max_row=9)
    for col, nombre, color in cols:
        s = Series(Reference(wsG, min_col=col, min_row=6, max_row=9), x, title=nombre)
        s.graphicalProperties.line.solidFill = color; s.graphicalProperties.line.width = 38100
        s.marker.symbol = "circle"; s.marker.size = 7; s.marker.graphicalProperties.solidFill = color; s.smooth = True
        ch.series.append(s)
    for col, nombre in ((5, "Mín. 75 (Norma)"), (6, "Máx. 125")):
        s = Series(Reference(wsG, min_col=col, min_row=6, max_row=9), x, title=nombre)
        s.graphicalProperties.line.solidFill = "10B981"; s.graphicalProperties.line.dashStyle = "dash"; s.graphicalProperties.line.width = 19050
        s.marker.symbol = "none"; ch.series.append(s)
    ch.roundedCorners = False; ch.legend.position = "b"; ch.legend.overlay = False; ch.x_axis.delete = False; ch.y_axis.delete = False
    ws_dest.add_chart(ch, ancla)

def g_ac(ws_dest, ancla, puntos=((13, "Laboratorio", AZUL), (14, "Campo", ROJO)), ancho=16, alto=8):
    ch = ScatterChart(); ch.title = "Comparativa vs curva teórica A/C"; ch.style = 13; ch.width = ancho; ch.height = alto
    ch.x_axis.title = "Relación agua/cemento (A/C)"; ch.y_axis.title = "Resistencia esperada (kgf/cm²)"
    ch.x_axis.scaling.min = 0.4; ch.x_axis.scaling.max = 3.0; ch.y_axis.scaling.min = 0; ch.y_axis.scaling.max = 400
    s = Series(Reference(wsG, min_col=3, min_row=13, max_row=38), Reference(wsG, min_col=2, min_row=13, max_row=38), title="Curva teórica (Abrams)")
    s.graphicalProperties.line.solidFill = "999B9D"; s.graphicalProperties.line.dashStyle = "dash"; s.marker.symbol = "none"; s.smooth = True
    ch.series.append(s)
    for r, nombre, color in puntos:
        p = Series(Reference(wsG, min_col=8, min_row=r), Reference(wsG, min_col=7, min_row=r), title=f"Tu mezcla ({nombre})" if nombre else "Tu mezcla")
        p.marker.symbol = "circle"; p.marker.size = 10; p.marker.graphicalProperties.solidFill = color; p.graphicalProperties.line.noFill = True
        ch.series.append(p)
    ch.roundedCorners = False; ch.legend.position = "b"; ch.legend.overlay = False; ch.x_axis.delete = False; ch.y_axis.delete = False
    ws_dest.add_chart(ch, ancla)

g_evolucion(wsG, "J4"); g_ac(wsG, "J22")
anchos(wsG, {"B": 12, "C": 16, "D": 14, "E": 12, "F": 14, "G": 10, "H": 10})
impresion(wsG, "B1:T39", horizontal=True)

# ═════════════════════════ Reportes impresos ═════════════════════════
def reporte(nombre, campo):
    ws = wb.create_sheet(nombre)
    X = C if campo else L
    col_v = "D" if campo else "C"   # columna en Vacíos/Estadística/Lote
    ws.sheet_view.showGridLines = False
    anchos(ws, {"A": 2, "B": 24, "C": 16, "D": 16, "E": 16, "F": 16, "G": 12})
    for img_path, ancla in ((ASSETS + "uagro.png", "B1"), (ASSETS + "miidt.jpg", "G1")):
        im = Image(img_path); im.width = im.height = 64; ws.add_image(im, ancla)
    ws.merge_cells("C1:F1"); ws["C1"].value = "Reporte de Dosificación"; ws["C1"].font = Font(name=F, size=15, bold=True, color=AZUL); ws["C1"].alignment = centro
    ws.merge_cells("C2:F2"); ws["C2"].value = f"Normativa NTC-DECM (Morteros) · {'Campo (obra)' if campo else 'Laboratorio'}"; ws["C2"].font = f_sub; ws["C2"].alignment = centro
    ws.merge_cells("C3:F3"); ws["C3"].font = f_norm; ws["C3"].alignment = centro
    ws["C3"].value = "=TODAY()"; ws["C3"].number_format = '"Fecha: "dd/mm/yyyy'
    for r in (1, 2, 3): ws.row_dimensions[r].height = 18
    ws.row_dimensions[4].height = 8
    def par(r, et, fo, fmt=None, c1="B", c2="C", c3="D", font=f_norm):
        celda(ws, f"{c1}{r}", et, f_bold)
        ws.merge_cells(f"{c2}{r}:{c3}{r}") if c2 != c3 else None
        celda(ws, f"{c2}{r}", fo, font, fmt, align=izq)
    seccion(ws, 5, "Mezcla (cantidades)", "B", "D"); seccion(ws, 5, "Parámetros", "E", "G")
    par(6, "Cemento", f"={X(10)}", '0.0" kg"')
    par(7, "Agua", f"={X(11)}", '0.0" L"')
    par(8, "Arena", f"={X(12)}", '0.0" kg"')
    if campo:
        par(9, "En obra", f'={X(5)}&" bulto(s) · "&{X(6)}&" botes de agua · "&{X(7)}&" botes de arena"')
    par(6, "Relación a/c", f"=ROUND({X(24)},2)", "0.00", "E", "F", "G")
    par(7, "Rendimiento", f"=ROUND({X(20)},1)", '0.0" L"', "E", "F", "G")
    par(8, "Cobertura 1 cm", f"=ROUND({X(37)},1)", '0.0" m²"', "E", "F", "G")
    par(9, "Cobertura 1.5 cm", f"=ROUND({X(38)},1)", '0.0" m²"', "E", "F", "G")
    lt = (f'="Lote de prueba ("&IF({D["lote"]}={CUBOS},{D["np"]}&" cubos ASTM",IF({D["lote"]}={CIL},{D["np"]}&" cilindros 50x100",{D["vol"]}&" m³"))&")"')
    seccion(ws, 11, "Lote de prueba", "B", "D"); ws["B11"].value = lt
    seccion(ws, 11, "Evolución de la resistencia", "E", "G")
    par(12, "Cemento", f"='Lote de prueba'!{col_v}14", '0.00" kg"')
    par(13, "Agua", f"='Lote de prueba'!{col_v}15", '0.00" L"')
    par(14, "Arena", f"='Lote de prueba'!{col_v}16", '0.00" kg"')
    par(12, "7 días", f"=ROUND({X(29)},1)", '0.0" kgf/cm²"', "E", "F", "G")
    par(13, "14 días", f"=ROUND({X(30)},1)", '0.0" kgf/cm²"', "E", "F", "G")
    par(14, "28 días", f"=ROUND({X(28)},1)", '0.0" kgf/cm²"', "E", "F", "G", f_bold)
    seccion(ws, 16, "Arena y agua", "B", "D"); seccion(ws, 16, "Estadística (28 días)", "E", "G")
    v = lambda r: f"'Vacíos y agua'!{col_v}{r}"
    e = lambda r: f"Estadística!{col_v}{r}"
    par(17, "Gs | P.V.S.C.", f'=FIXED({D["gs"]},2,TRUE)&" | "&{D["pv"]}&" kg/m³"')
    par(18, "Vacíos", f'=IF({v(17)}="Sí",FIXED({v(18)}*100,1,TRUE)&" % (e = "&FIXED({v(19)},3,TRUE)&")","—")')
    par(19, "Pasta/vacíos", f'=IF({v(17)}="Sí",FIXED({v(22)},2,TRUE),"—")')
    def litros(r):
        base = f'FIXED({v(r)},1,TRUE)&" L"'
        if campo: base += f'&" ("&FIXED({v(r)}/{K["bagua"]},2,TRUE)&" botes)"'
        return f'=IF(ISNUMBER({v(r)}),{base},"—")'
    par(20, "Agua mín.", litros(29))
    par(21, "Agua máx. Tipo II", litros(30))
    ws.merge_cells("B22:D23"); celda(ws, "B22", f"={v(37)}", f_nota, align=izq)
    par(17, "Fuente", f"={e(11)}", None, "E", "F", "G")
    par(18, "f̄ | σ | CV", f'=FIXED({e(15)},1,TRUE)&" | "&FIXED({e(16)},1,TRUE)&" | "&FIXED({e(17)}*100,1,TRUE)&" %"', None, "E", "F", "G")
    par(19, "fj*", f'="(c = "&FIXED({e(13)},2,TRUE)&") "&FIXED({e(18)},1,TRUE)&" kgf/cm² · "&{e(19)}', None, "E", "F", "G")
    r0 = 23 if campo else 31
    for i, p in enumerate((80, 85, 90, 95)):
        r = 20 + i; rr = r0 + 2 + i
        par(r, f"{p} %", f'="f̄−zσ = "&FIXED(Estadística!D{rr},1,TRUE)&"; media "&FIXED(Estadística!H{rr},1,TRUE)&"–"&FIXED(Estadística!I{rr},1,TRUE)', None, "E", "F", "G")
    for r in (22, 23): ws.row_dimensions[r].height = 26
    seccion(ws, 25, "Gráficas", "B", "G")
    col_g = 4 if campo else 3
    g_evolucion(ws, "B26", cols=((col_g, "Desarrollo previsto", "000000"),), ancho=8.6, alto=6.2, titulo_g="Evolución de resistencia")
    g_ac(ws, "E26", puntos=(((14 if campo else 13), "", "000000"),), ancho=8.6, alto=6.2)
    seccion(ws, 39, "Recomendación", "B", "G")
    ws.merge_cells("B40:G41"); celda(ws, "B40", f"={X(43)}", f_norm, align=izq)
    # Página 2: etiquetas
    ws.row_breaks.append(__import__("openpyxl").worksheet.pagebreak.Break(id=42))
    ws.merge_cells("B43:G43"); ws["B43"].value = "Etiquetas de identificación"; ws["B43"].font = Font(name=F, size=13, bold=True, color=AZUL); ws["B43"].alignment = centro
    ws.merge_cells("B44:G44")
    ws["B44"].value = f'=IF(OR({D["lote"]}={CUBOS},{D["lote"]}={CIL}),"Recortar (3.5 x 3.5 cm). Distribuidas para ensaye a 7, 14 y 28 días.","Solo se generan con lote de cubos o cilindros (hoja Datos).")'
    ws["B44"].font = f_nota; ws["B44"].alignment = centro
    encabezados(ws, 45, ["Muestreo", "Tipo", "Fecha", "Edad de ensaye", "f'c esperada", "Ubicación"])
    prop = (f'"C:"&{D["cb"]}&"blt A:"&{D["wb"]}&"bot Ar:"&{D["sb"]}&"bot"' if campo
            else f'"C:"&{D["cl"]}&"kg A:"&{D["wl"]}&"L Ar:"&{D["sl"]}&"kg"')
    ws.merge_cells("B46:G46")
    ws["B46"].value = f'="Proporción {"(Campo)" if campo else "(Lab)"}: "&{prop}'; ws["B46"].font = f_bold; ws["B46"].alignment = centro
    on = f'AND(OR({D["lote"]}={CUBOS},{D["lote"]}={CIL}),{{i}}<={D["np"]})'
    for i in range(1, 61):
        r = 46 + i
        cond = on.format(i=i)
        edad = f"CHOOSE(INT(({i}-1)*3/{D['np']})+1,7,14,28)"
        celda(ws, f"B{r}", f'=IF({cond},"{i}/"&{D["np"]},"")', align=centro)
        celda(ws, f"C{r}", f'=IF({cond},IF({D["lote"]}={CUBOS},"Cubo","Cilindro"),"")', align=centro)
        celda(ws, f"D{r}", f'=IF({cond},TODAY(),"")', fmt="dd/mm/yyyy", align=centro)
        celda(ws, f"E{r}", f'=IF({cond},{edad},"")', fmt='0" días"', align=centro)
        celda(ws, f"F{r}", f'=IF({cond},IF({edad}=7,ROUND({X(29)},1),IF({edad}=14,ROUND({X(30)},1),ROUND({X(28)},1))),"")', fmt='0.0" kg/cm²"', align=centro)
        celda(ws, f"G{r}", None)
        ws.row_dimensions[r].height = 14  # las 60 etiquetas caben en la página 2
    impresion(ws, "B1:G106", papel=ws.PAPERSIZE_STATEMENT)
    ws.print_title_rows = None
    return ws

reporte("Reporte Lab", False)
reporte("Reporte Campo", True)

# ═════════════════════════ Portada ═════════════════════════
wsI = wb.create_sheet("Portada", 0)
wsI.sheet_view.showGridLines = False
anchos(wsI, {"A": 2, "B": 24, "C": 70})
for img_path, ancla in ((ASSETS + "uagro.png", "B1"), (ASSETS + "miidt.jpg", "D1")):
    im = Image(img_path); im.width = im.height = 80; wsI.add_image(im, ancla)
wsI.column_dimensions["D"].width = 14
wsI["C2"].value = "Predictor de Resistencia de Morteros"; wsI["C2"].font = Font(name=F, size=18, bold=True, color=AZUL); wsI["C2"].alignment = centro
wsI["C3"].value = "Análisis volumétrico y calibración NTC-DECM (Suárez-Salazar / Plazola)"; wsI["C3"].font = f_sub; wsI["C3"].alignment = centro
wsI["C4"].value = "Libro de cálculo equivalente a la app web, versión " + VERSION + " · predictor-mortero-calibrado.vercel.app"; wsI["C4"].font = f_nota; wsI["C4"].alignment = centro
for r in range(1, 6): wsI.row_dimensions[r].height = 20
seccion(wsI, 7, "Contenido del libro", "B", "C")
hojas = [("Datos", "Todas las entradas de la app: dosificación de laboratorio y de obra, arena, elaboración, edad, lote de prueba y ensayes."),
         ("Constantes", "Factores fijos y criterios de norma (densidades, aire, conversiones de obra, NTC-Mampostería)."),
         ("Laboratorio", "Cálculo completo con kg y L: volúmenes, a/c, resistencias a 7, 14 y 28 días, rendimiento, cobertura y dictamen."),
         ("Campo", "El mismo cálculo con bultos y botes convertidos a kg y L, más la recomendación práctica de obra."),
         ("Presets de obra", "Las mezclas 1:2 a 1:6 de la app, cada una calculada completa con su lote de 0.01 m³."),
         ("Vacíos y agua", "Relación de vacíos de la arena, pasta/vacíos y cruce por el agua requerida (mínima, máxima Tipo II y Tipo I), con su gráfica."),
         ("Estadística", "Media, desviación estándar, CV, fj* y tipo de mortero; valores característicos e intervalos de confianza al 80, 85, 90 y 95 %."),
         ("Lote de prueba", "Escalado de la mezcla por volumen, cubos ASTM C109 o cilindros 50×100 mm."),
         ("Gráficas", "Evolución de la resistencia y curva teórica A/C de Abrams con el punto de cada mezcla."),
         ("Reporte Lab", "Reporte impreso en media carta con la mezcla de laboratorio y la página de etiquetas."),
         ("Reporte Campo", "Reporte impreso en media carta con la mezcla de obra y la página de etiquetas.")]
for i, (h, desc) in enumerate(hojas):
    r = 8 + i
    c = celda(wsI, f"B{r}", h, Font(name=F, size=10, bold=True, color="0563C1", underline="single"))
    c.hyperlink = f"#'{h}'!A1"
    celda(wsI, f"C{r}", desc); wsI.row_dimensions[r].height = 30
r = 8 + len(hojas) + 1
seccion(wsI, r, "Cómo usarlo", "B", "C")
pasos = ["1. Captura o cambia los valores en las celdas amarillas de la hoja Datos (también los botes de Presets de obra y los factores de Constantes).",
         "2. Las listas desplegables y las validaciones rechazan valores fuera del rango que acepta la app.",
         "3. Todas las demás celdas son fórmulas: se recalculan solas. No escribas encima de ellas.",
         "4. Para imprimir, abre Reporte Lab o Reporte Campo: ya están en media carta y la segunda página son las etiquetas de las probetas."]
for j, t in enumerate(pasos):
    wsI.merge_cells(f"B{r + 1 + j}:C{r + 1 + j}"); celda(wsI, f"B{r + 1 + j}", t, b=False); wsI.row_dimensions[r + 1 + j].height = 28
r = r + 1 + len(pasos) + 1
seccion(wsI, r, "Leyenda de colores", "B", "C")
leyenda = [("12.0", f_input, fill_input, "Dato editable (número azul sobre amarillo)"),
           ("Datos → C6", f_link, None, "Valor que viene de otra hoja (verde)"),
           ("163.8", f_bold, fill_res, "Resultado principal (fondo verde claro)"),
           ("99.8", f_norm, None, "Cálculo intermedio (negro)")]
for j, (m, fo, fi, t) in enumerate(leyenda):
    celda(wsI, f"B{r + 1 + j}", m, fo, None, fi, centro); celda(wsI, f"C{r + 1 + j}", t)
r = r + 1 + len(leyenda) + 1
nota(wsI, r, "Con los valores iniciales el libro da lo mismo que la app: a/c 0.76, f28 163.8 kgf/cm², rendimiento 99.8 L, lote de 0.01 m³ = 5.01 kg de cemento, 3.81 L de agua y 11.42 kg de arena. Referencias: NTC-Mampostería CDMX §2.5.1–2.5.3, NMX-C-061-ONNCCE, NMX-C-073-ONNCCE / ASTM C29, ASTM C109.", "B", "C", 54)
impresion(wsI, f"B1:D{r}")

# Orden de las hojas
orden = ["Portada", "Datos", "Constantes", "Laboratorio", "Campo", "Presets de obra", "Vacíos y agua", "Estadística", "Lote de prueba", "Gráficas", "Reporte Lab", "Reporte Campo"]
wb._sheets = [wb[n] for n in orden]
wb.active = 0
for ws in wb.worksheets:
    ws.sheet_view.zoomScale = 100
wb["Datos"].sheet_properties.tabColor = "FFC107"
for n in ("Laboratorio", "Campo"): wb[n].sheet_properties.tabColor = AZUL
for n in ("Reporte Lab", "Reporte Campo"): wb[n].sheet_properties.tabColor = ROJO
# Sin <c:overlay val="0"/> Excel dibuja el título y los títulos de los ejes encima de la gráfica y de los números.
for ws in wb.worksheets:
    for ch in ws._charts:
        for t in (ch.title, ch.x_axis.title, ch.y_axis.title):
            if t is not None: t.overlay = False
wb.save(SALIDA)


def guardar_resultados(ruta):
    """openpyxl guarda las fórmulas sin su resultado. Excel en Vista protegida (todo archivo bajado de internet) no
    calcula, así que sin resultados guardados los reportes se ven e imprimen vacíos, igual que en las vistas previas
    del correo o del celular. Se calculan con «formulas» (el motor de verificar.py) y se escriben en cada celda."""
    import formulas, zipfile, re, shutil, tempfile, html
    from xml.sax.saxutils import escape
    sol = formulas.ExcelModel().loads(ruta).finish().calculate()
    val = {}
    for k, v in sol.items():
        m = re.match(r"'\[(.+)\](.+)'!([A-Z]+\d+)$", k)
        if m: val[(m.group(2).upper(), m.group(3))] = v.value[0, 0] if hasattr(v, "value") else v
    z = zipfile.ZipFile(ruta)
    rels = z.read("xl/_rels/workbook.xml.rels").decode("utf-8")
    archivo = {}
    for r in re.findall(r"<Relationship [^>]*>", rels):
        archivo[re.search(r'Id="([^"]+)"', r).group(1)] = re.search(r'Target="/?([^"]+)"', r).group(1)
    hoja_de = {}
    for s in re.findall(r"<sheet [^>]*>", z.read("xl/workbook.xml").decode("utf-8")):
        nombre = html.unescape(re.search(r'name="([^"]+)"', s).group(1))
        hoja_de[archivo[re.search(r'r:id="([^"]+)"', s).group(1)]] = nombre.upper()

    def resultado(x):  # (atributo t, contenido de <v>)
        if isinstance(x, formulas.tokens.operand.XlError): return ' t="e"', escape(str(x))
        if isinstance(x, (bool,)) or type(x).__name__ == "bool_": return ' t="b"', "1" if x else "0"
        if isinstance(x, str): return ' t="str"', escape(x)
        try: return "", repr(float(x))
        except (TypeError, ValueError): return ' t="str"', ""  # celda vacía referida

    faltan = []
    def poner(nombre_hoja, m):
        ref, attrs, f = m.group(1), re.sub(r'\s+t="[^"]*"', "", m.group(2)), m.group(3)
        if (nombre_hoja, ref) not in val:
            faltan.append((nombre_hoja, ref)); return m.group(0)
        t, v = resultado(val[(nombre_hoja, ref)])
        return f'<c r="{ref}"{attrs}{t}><f>{f}</f><v>{v}</v></c>'

    tmp = tempfile.NamedTemporaryFile(suffix=".xlsx", delete=False).name
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as s:
        for item in z.infolist():
            b = z.read(item.filename)
            if item.filename in hoja_de:
                h = hoja_de[item.filename]
                b = re.sub(r'<c r="([A-Z]+\d+)"([^>]*)><f>(.*?)</f><v></v></c>', lambda m: poner(h, m), b.decode("utf-8"), flags=re.S).encode("utf-8")
            s.writestr(item, b)
    z.close(); shutil.move(tmp, ruta)
    if faltan: print("aviso: celdas sin resultado calculado:", faltan[:10])


guardar_resultados(SALIDA)
print("ok", SALIDA)
