/* Cálculos del predictor de mortero, sin React: los usa src/app.jsx y las pruebas los llaman directamente.
   Unidades: cemento y arena en kg, agua en L, volúmenes en L, resistencias en kgf/cm², pesos volumétricos en kg/m³.

   Referencias:
   - NTC-Mampostería (CDMX), §2.5.1, ec. 2.5.1: resistencia de diseño del mortero fj* = f̄j / (1 + 2.5 cj), con cj = 0.20
     si se dosifica y elabora en obra y 0.10 si es industrializado (seco o premezclado). Corresponde aproximadamente al
     valor que alcanza el 98 % de las muestras. Mínimo 3 muestras de 3 cubos (9 probetas, NMX-C-061-ONNCCE).
   - §2.5.2: Tipo I si fj* ≥ 125 kgf/cm², Tipo II si fj* ≥ 75 kgf/cm².
   - §2.5.3 d): se empleará la mínima cantidad de agua que dé un mortero fácilmente trabajable.
   - Contenido de vacíos del agregado (NMX-C-073-ONNCCE / ASTM C29): n = (Gs·ρw − PVSC) / (Gs·ρw). */

export const DENSIDAD_CEMENTO = 3.15;   // densidad relativa del cemento Portland
export const AIRE = 0.03;               // aire atrapado: 3 % del volumen de cemento, arena y agua
export const DENSIDAD_AGUA = 1000;      // kg/m³
export const FJ_TIPO_II = 75;           // NTC-Mampostería §2.5.2
export const FJ_TIPO_I = 125;
export const PROBETAS_NTC = 9;          // 3 muestras × 3 cubos (§2.5.1)

// Volúmenes absolutos de una revoltura (L). gs: densidad relativa de la arena.
export const volumenes = ({ cemento, agua, arena, gs = 2.65 }) => {
    const vCemento = cemento > 0 ? cemento / DENSIDAD_CEMENTO : 0;
    const vArena = arena > 0 ? arena / gs : 0;
    const vAgua = agua;
    const vAire = (vCemento + vArena + vAgua) * AIRE;
    return { vCemento, vArena, vAgua, vAire, rendimiento: vCemento + vArena + vAgua + vAire, pasta: vCemento + vAgua + vAire };
};

// Resistencia media a 28 días del modelo calibrado (Suárez-Salazar / Plazola). Con gs = 2.65 da lo mismo que la página original.
export const resistencia28 = (mezcla) => {
    const { vCemento, pasta } = volumenes(mezcla);
    const relArenaCemento = mezcla.cemento > 0 ? mezcla.arena / mezcla.cemento : 0;
    const alfa = Math.max(0.3, 1.25 - 0.22 * relArenaCemento);
    return pasta > 0 ? 2800 * Math.pow(vCemento / pasta, 2) * alfa : 0;
};

// Vacíos de la arena a partir de su densidad relativa (gs) y su peso volumétrico seco compactado (pvsc, kg/m³).
//   contenido de vacíos n = 1 − PVSC / (gs·ρw)      relación de vacíos e = Vv / Vs = n / (1 − n) = gs·ρw / PVSC − 1
export const vaciosArena = ({ gs, pvsc }) => {
    const solido = gs * DENSIDAD_AGUA;
    if (!(gs > 0) || !(pvsc > 0) || pvsc >= solido) return { valido: false, contenido: 0, relacion: 0 };
    return { valido: true, contenido: 1 - pvsc / solido, relacion: solido / pvsc - 1 };
};

// Agua mínima para que la pasta (cemento + agua + aire) llene los vacíos de la arena compactada.
// Volumen de vacíos de la revoltura: Vv = (arena / PVSC)·1000·n  (L). Se despeja W de  vC + W + 0.03(vC + vS + W) = Vv.
export const aguaLlenaVacios = ({ cemento, arena, gs, pvsc }) => {
    const v = vaciosArena({ gs, pvsc });
    if (!v.valido || !(arena > 0)) return { valido: false, agua: 0, volumenVacios: 0 };
    const volumenVacios = (arena / pvsc) * 1000 * v.contenido;
    const vC = cemento > 0 ? cemento / DENSIDAD_CEMENTO : 0, vS = arena / gs;
    const agua = Math.max(0, (volumenVacios - (1 + AIRE) * vC - AIRE * vS) / (1 + AIRE));
    return { valido: true, agua, volumenVacios };
};

// Agua máxima (L) con la que la resistencia media a 28 días todavía alcanza «objetivo». La resistencia baja al
// aumentar el agua, así que se busca por bisección. null: ni con muy poca agua se alcanza.
export const aguaParaResistencia = ({ cemento, arena, gs }, objetivo) => {
    const fc = (agua) => resistencia28({ cemento, agua, arena, gs });
    if (!(cemento > 0) || fc(1e-6) < objetivo) return null;
    let bajo = 0, alto = Math.max(1, cemento);
    while (fc(alto) >= objetivo && alto < 1e6) alto *= 2;
    for (let i = 0; i < 80; i++) { const medio = (bajo + alto) / 2; if (fc(medio) >= objetivo) bajo = medio; else alto = medio; }
    return bajo;
};

// ── Estadística ──
// Resistencia de diseño NTC: fj* = f̄ / (1 + 2.5 c)  y la media que hace falta para una fj* dada.
export const resistenciaDiseno = (media, c) => media / (1 + 2.5 * c);
export const mediaRequerida = (fjDiseno, c) => fjDiseno * (1 + 2.5 * c);
export const tipoMortero = (fj) => (fj >= FJ_TIPO_I ? 'Tipo I' : fj >= FJ_TIPO_II ? 'Tipo II' : 'No cumple');

// Media, desviación estándar muestral (n − 1) y coeficiente de variación de una lista de resultados.
export const estadisticos = (valores) => {
    const n = valores.length;
    if (n === 0) return { n: 0, media: 0, desviacion: 0, cv: 0 };
    const media = valores.reduce((a, b) => a + b, 0) / n;
    const desviacion = n > 1 ? Math.sqrt(valores.reduce((a, b) => a + (b - media) ** 2, 0) / (n - 1)) : 0;
    return { n, media, desviacion, cv: media > 0 ? desviacion / media : 0 };
};

// Lee «110, 125.5; 98 …». Devuelve los números y si algún pedazo no era un número positivo.
export const leerEnsayes = (texto) => {
    const piezas = String(texto).split(/[\s,;]+/).filter(Boolean);
    const valores = piezas.map(Number).filter((v) => Number.isFinite(v) && v > 0);
    return { valores, invalido: valores.length !== piezas.length };
};

// Normal estándar: cuantil (Acklam, error < 1.2e-9).
export const cuantilNormal = (p) => {
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) return -cuantilNormal(1 - p);
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
};

// t de Student: distribución por la beta incompleta regularizada y cuantil por bisección.
const lnGamma = (x) => {
    const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t);
    let s = 1.000000000190015; for (const gi of g) s += gi / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
};
const betaCF = (a, b, x) => {
    let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) {
        const m2 = 2 * m;
        let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
        d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
        aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
        d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d;
        const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break;
    }
    return h;
};
const betaInc = (a, b, x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betaCF(a, b, x) / a : 1 - bt * betaCF(b, a, 1 - x) / b;
};
const distribucionT = (t, gl) => { const p = 0.5 * betaInc(gl / 2, 0.5, gl / (gl + t * t)); return t >= 0 ? 1 - p : p; };
export const cuantilT = (p, gl) => {
    if (!(gl >= 1)) return NaN;
    if (gl > 1e4) return cuantilNormal(p);
    let bajo = 0, alto = 1000;
    for (let i = 0; i < 100; i++) { const m = (bajo + alto) / 2; if (distribucionT(m, gl) < p) bajo = m; else alto = m; }
    return (bajo + alto) / 2;
};

// Niveles de confianza que se revisan (hasta el 95 %).
export const NIVELES = [0.80, 0.85, 0.90, 0.95];

// Para cada nivel p:
//   - valor característico (una cola): f̄ − z(p)·σ, la resistencia que supera el p % de los cubos;
//   - intervalo de confianza de la media (dos colas, t de Student con n − 1 grados de libertad): f̄ ± t((1+p)/2)·σ/√n.
export const intervalos = ({ media, desviacion, n }, niveles = NIVELES) => niveles.map((p) => {
    const z = cuantilNormal(p);
    const t = n > 1 ? cuantilT((1 + p) / 2, n - 1) : NaN;
    const margen = n > 1 ? t * desviacion / Math.sqrt(n) : NaN;
    const caracteristico = media - z * desviacion;
    return { nivel: p, z, t, caracteristico, inferior: media - margen, superior: media + margen, cumple: caracteristico >= FJ_TIPO_II };
});
