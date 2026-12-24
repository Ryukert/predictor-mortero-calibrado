/* Predictor de mortero calibrado (NTC-DECM). Código fuente: herramientas/construir.mjs lo compila a assets/app.js.
   Antes iba dentro de index.html y lo compilaba Babel en el navegador en cada visita. */
import React, { useState, useMemo, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea, ReferenceDot, Legend } from 'recharts';
import {
    volumenes, resistencia28, vaciosArena, aguaLlenaVacios, aguaParaResistencia, resistenciaDiseno, mediaRequerida,
    tipoMortero, estadisticos, leerEnsayes, intervalos, FJ_TIPO_I, FJ_TIPO_II, PROBETAS_NTC
} from './calculos.mjs';


// --- Iconos SVG puros (Emulando lucide-react para evitar problemas de CDN) ---
const CalculatorIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16.01" y1="10" y2="10"/><line x1="12" x2="12.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="14" y2="14"/><line x1="12" x2="12.01" y1="14" y2="14"/><line x1="16" x2="16.01" y1="14" y2="14"/><line x1="8" x2="8.01" y1="18" y2="18"/><line x1="12" x2="16" y1="18" y2="18"/></svg>;
const PrinterIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>;
const DownloadIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>;
const ScaleIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>;
const DropletsIcon = ({ className }) => <svg className={className} aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7 2.9 7 2.9s-2.29 6.16-2.29 6.16C3.57 10 3 11.09 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/></svg>;
const HardHatIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z"/><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M4 15v-3a6 6 0 0 1 6-6h0"/><path d="M14 6h0a6 6 0 0 1 6 6v3"/></svg>;
const CalcSmallIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16.01" y1="10" y2="10"/><line x1="12" x2="12.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="14" y2="14"/><line x1="12" x2="12.01" y1="14" y2="14"/><line x1="16" x2="16.01" y1="14" y2="14"/><line x1="8" x2="8.01" y1="18" y2="18"/><line x1="12" x2="16" y1="18" y2="18"/></svg>;
const AlertIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>;
const TrendingUpIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>;
const BeakerIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 3h15"/><path d="M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3"/><path d="M6 14h12"/></svg>;

// --- Campo numérico ---
// Antes cada campo hacía Number(e.target.value): al borrarlo para escribir otro número valía 0 y la resistencia caía a 0
// mientras se escribía; también aceptaba negativos. Aquí el texto es del campo y el cálculo solo cambia con un número
// válido dentro del rango; si el campo queda vacío o fuera de rango, el cálculo sigue con el último valor válido y el
// campo se marca (aria-invalid y un aviso) hasta que se corrija. No se rellena solo al salir: el aviso desaparecía en ese
// momento, lo de abajo subía y el clic que sacaba del campo caía en otro lugar. La etiqueta queda ligada (htmlFor).
const CampoNumero = ({ id, etiqueta, valor, alCambiar, min = 0, max, paso, entero = false, claseEtiqueta, claseCampo }) => {
    const [texto, setTexto] = useState(String(valor));
    // Si el valor cambia desde fuera (un preset, cambiar de Laboratorio a Obra), el campo lo muestra.
    useEffect(() => { if (Number(texto) !== valor) setTexto(String(valor)); }, [valor]); // eslint-disable-line react-hooks/exhaustive-deps
    const valido = (t) => {
        if (String(t).trim() === '') return false;
        const n = Number(t);
        return Number.isFinite(n) && n >= min && (max == null || n <= max) && (!entero || Number.isInteger(n));
    };
    const esValido = valido(texto);
    const rango = max != null ? `entre ${min} y ${max}` : `de ${min} o más`;
    return (
        <div>
            <label htmlFor={id} className={claseEtiqueta}>{etiqueta}</label>
            <input
                id={id} type="number" inputMode="decimal" min={min} max={max} step={paso}
                value={texto}
                aria-invalid={!esValido}
                aria-describedby={esValido ? undefined : id + '-aviso'}
                onChange={e => { setTexto(e.target.value); if (valido(e.target.value)) alCambiar(Number(e.target.value)); }}
                className={claseCampo + (esValido ? '' : ' border-red-400 ring-1 ring-red-300')}
            />
            {!esValido && (
                <p id={id + '-aviso'} className="text-xs text-red-600 mt-1">
                    Escribe un número {entero ? 'entero ' : ''}{rango}. Mientras, se calcula con {valor}.
                </p>
            )}
        </div>
    );
};

const ETIQUETA = "block text-sm font-semibold text-slate-600 mb-1.5";
const CAMPO = "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium";
const CAMPO_LOTE = "w-full px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-indigo-700";

const App = () => {
    const [mode, setMode] = useState('lab'); // 'lab' o 'obra'
    const [selectedDay, setSelectedDay] = useState(28);
    const [chartView, setChartView] = useState('evolution'); // 'evolution', 'acCurve' o 'agua'
    
    // Entradas de Laboratorio (kg / Litros)
    const [cementKg, setCementKg] = useState(50);
    const [waterL, setWaterL] = useState(38);
    const [sandKg, setSandKg] = useState(114);

    // Entradas de Obra (Bultos / Botes)
    const [cementBultos, setCementBultos] = useState(1);
    const [waterBotes, setWaterBotes] = useState(2.0);
    const [sandBotes, setSandBotes] = useState(4.0);

    // Propiedades de la arena (sustituyen al módulo de finura): densidad relativa y peso volumétrico seco compactado.
    // Con Gs = 2.65 el cálculo da lo mismo que la página original.
    const [gsArena, setGsArena] = useState(2.65);
    const [pvscArena, setPvscArena] = useState(1600);

    // Estadística (NTC-Mampostería §2.5.1): coeficiente de variación según cómo se elabora el mortero y,
    // si los hay, resultados de ensaye a 28 días para calcular la desviación estándar real.
    const [elaboracion, setElaboracion] = useState('obra'); // 'obra' (c = 0.20) o 'industrial' (c = 0.10)
    const [ensayesTexto, setEnsayesTexto] = useState('');

    // Volumen deseado para lote de prueba de laboratorio
    const [targetVolumeM3, setTargetVolumeM3] = useState(0.01);
    // Tipo de lote: una sola opción a la vez (antes eran dos casillas que se apagaban entre sí).
    const [lote, setLote] = useState('volumen'); // 'volumen', 'cubos' (ASTM C109) o 'cilindros' (50x100 mm)
    const useAstmC109 = lote === 'cubos';
    const useCylinder50x100 = lote === 'cilindros';
    const [numSpecimens, setNumSpecimens] = useState(6);

    const KG_PER_BULTO = 50;
    const L_PER_BOTE_AGUA = 19;
    const KG_PER_BOTE_ARENA = 28.5;

    const actualCement = mode === 'lab' ? cementKg : cementBultos * KG_PER_BULTO;
    const actualWater = mode === 'lab' ? waterL : waterBotes * L_PER_BOTE_AGUA;
    const actualSand = mode === 'lab' ? sandKg : sandBotes * KG_PER_BOTE_ARENA;

    const presets = [
        { label: '1:2', bultos: 1, arena: 2.5, agua: 1.5 },
        { label: '1:3', bultos: 1, arena: 4.0, agua: 2.0 },
        { label: '1:4', bultos: 1, arena: 5.5, agua: 2.5 },
        { label: '1:5', bultos: 1, arena: 7.0, agua: 3.0 },
        { label: '1:6', bultos: 1, arena: 8.5, agua: 3.5 }
    ];

    const applyPreset = (preset) => {
        setMode('obra');
        setCementBultos(preset.bultos);
        setSandBotes(preset.arena);
        setWaterBotes(preset.agua);
    };

    const coefVariacion = elaboracion === 'industrial' ? 0.10 : 0.20;
    const ensayes = useMemo(() => leerEnsayes(ensayesTexto), [ensayesTexto]);

    const { kpis, chartData, acCurveData, aguaChartData, agua, vacios, estadistica, feedback, usageRecommendation } = useMemo(() => {
        const mezcla = { cemento: actualCement, agua: actualWater, arena: actualSand, gs: gsArena };
        const { rendimiento: yieldVol, pasta: pasteVol } = volumenes(mezcla);
        const wcRatio = actualCement > 0 ? actualWater / actualCement : 0;
        const fc28 = resistencia28(mezcla);

        const fc7 = fc28 * 0.778;
        const fc14 = fc28 * 0.898;

        const data = [
            { day: 0, strength: 0 },
            { day: 7, strength: parseFloat(fc7.toFixed(1)) },
            { day: 14, strength: parseFloat(fc14.toFixed(1)) },
            { day: 28, strength: parseFloat(fc28.toFixed(1)) }
        ];

        const currentStrength = selectedDay === 7 ? fc7 : (selectedDay === 14 ? fc14 : fc28);

        let msg = { type: 'green', text: 'Resistencia óptima - Cumple NTC-DECM (Mortero Tipo II)' };
        if (fc28 < 75) {
            msg = { type: 'red', text: 'Baja resistencia para norma. Aumenta cemento o reduce agua.' };
        } else if (fc28 > 125) {
            msg = { type: 'yellow', text: 'Resistencia excesiva (Mortero Tipo I). Aumenta arena o reduce cemento.' };
        }

        // Recomendación de uso en campo
        let usageRecommendation = "";
        if (fc28 < 35) {
            usageRecommendation = "Uso recomendado: Aplanados ligeros, repellos y mampostería no estructural.";
        } else if (fc28 >= 35 && fc28 < 75) {
            usageRecommendation = "Uso recomendado: Pegado de tabique de barro, aplanados interiores y mampostería de poca altura.";
        } else if (fc28 >= 75 && fc28 <= 125) {
            usageRecommendation = "Uso recomendado: Mampostería estructural confinada, muros de carga (Mortero Tipo II NTC-DECM).";
        } else {
            usageRecommendation = "Uso recomendado: Elementos estructurales de alta exigencia, firmes o plantillas (Mortero Tipo I NTC-DECM).";
        }

        // Cálculo de cobertura (m2) según espesor. (Rendimiento en Litros / (espesor en mm))
        // 1000 Litros = 1 m3. Espesor 1 cm = 0.01 m. Area = Vol / Espesor
        const area10mm = yieldVol / 10; 
        const area15mm = yieldVol / 15;

        // --- Generación de Curva A/C (Basada en la gráfica de Abrams aportada) ---
        // Ecuación matemática extraída de la imagen: R = 60 / (A/C)^2
        const acCurveData = [];
        for (let ac = 0.4; ac <= 3.0; ac += 0.1) {
            acCurveData.push({
                ac: parseFloat(ac.toFixed(1)),
                teorica: Math.round(60 / Math.pow(ac, 2))
            });
        }

        // --- Vacíos de la arena (densidad relativa y peso volumétrico seco compactado) ---
        const v = vaciosArena({ gs: gsArena, pvsc: pvscArena });
        const llenado = aguaLlenaVacios({ cemento: actualCement, arena: actualSand, gs: gsArena, pvsc: pvscArena });
        const vacios = {
            valido: v.valido,
            contenido: v.contenido * 100,                       // %
            relacion: v.relacion,                               // e = Vv / Vs
            volumenVacios: llenado.volumenVacios,               // L en la revoltura
            pasta: pasteVol,                                    // L
            pastaEntreVacios: llenado.volumenVacios > 0 ? pasteVol / llenado.volumenVacios : 0
        };

        // --- Cruce por la cantidad de agua requerida ---
        // Mínimo: el agua con la que la pasta apenas llena los vacíos de la arena compactada.
        // Máximo: el agua con la que la resistencia de diseño fj* = f̄/(1 + 2.5c) todavía llega a 75 (Tipo II) o 125 (Tipo I).
        const aguaMin = llenado.valido ? llenado.agua : null;
        const aguaTipoII = aguaParaResistencia(mezcla, mediaRequerida(FJ_TIPO_II, coefVariacion));
        const aguaTipoI = aguaParaResistencia(mezcla, mediaRequerida(FJ_TIPO_I, coefVariacion));
        let estadoAgua;
        if (aguaTipoII == null) estadoAgua = { tipo: 'red', texto: 'Ni con muy poca agua se llega a Tipo II: aumenta el cemento o reduce la arena.' };
        else if (aguaMin != null && aguaMin > aguaTipoII) estadoAgua = { tipo: 'red', texto: 'El agua que llena los vacíos ya baja la resistencia de Tipo II: no hay ventana, aumenta el cemento.' };
        else if (actualWater > aguaTipoII) estadoAgua = { tipo: 'red', texto: `Exceso de agua: para Tipo II usa como máximo ${aguaTipoII.toFixed(1)} L.` };
        else if (aguaMin != null && actualWater < aguaMin) estadoAgua = { tipo: 'yellow', texto: `La pasta no llena los vacíos de la arena: hacen falta al menos ${aguaMin.toFixed(1)} L.` };
        else estadoAgua = { tipo: 'green', texto: 'El agua está dentro de la ventana: llena los vacíos y conserva la resistencia de diseño.' };

        const topeAgua = Math.max(10, Math.ceil(Math.max(actualWater, aguaTipoII || 0, aguaMin || 0) * 1.5 / 5) * 5);
        const aguaChartData = [];
        for (let i = 0; i <= 40; i++) {
            const w = topeAgua * i / 40;
            const media = resistencia28({ ...mezcla, agua: w });
            aguaChartData.push({ agua: parseFloat(w.toFixed(2)), media: parseFloat(media.toFixed(1)), diseno: parseFloat(resistenciaDiseno(media, coefVariacion).toFixed(1)) });
        }

        // --- Desviación estándar e intervalos de confianza (hasta 95 %) ---
        // Con 3 o más resultados de ensaye se usan su media y su desviación estándar; si no, la predicción del modelo
        // con σ = c·f̄ y n = 9 probetas (el mínimo de la NTC).
        const conEnsayes = ensayes.valores.length >= 3;
        const est = conEnsayes ? estadisticos(ensayes.valores) : { n: PROBETAS_NTC, media: fc28, desviacion: coefVariacion * fc28, cv: coefVariacion };
        const fjDiseno = resistenciaDiseno(est.media, coefVariacion);
        const estadistica = {
            fuente: conEnsayes ? 'ensayes' : 'modelo',
            n: est.n, media: est.media, desviacion: est.desviacion, cv: est.cv,
            fjDiseno, tipo: tipoMortero(fjDiseno),
            niveles: intervalos(est)
        };

        return {
            kpis: {
                wcRatio: parseFloat(wcRatio.toFixed(2)),
                fc7: parseFloat(fc7.toFixed(1)),
                fc14: parseFloat(fc14.toFixed(1)),
                fc28: parseFloat(fc28.toFixed(1)),
                currentStrength: parseFloat(currentStrength.toFixed(1)),
                yieldVol: parseFloat(yieldVol.toFixed(1)),
                area10mm: parseFloat(area10mm.toFixed(1)),
                area15mm: parseFloat(area15mm.toFixed(1))
            },
            chartData: data,
            acCurveData: acCurveData,
            aguaChartData,
            agua: { actual: actualWater, minimo: aguaMin, tipoII: aguaTipoII, tipoI: aguaTipoI, estado: estadoAgua },
            vacios,
            estadistica,
            feedback: msg,
            usageRecommendation
        };
    }, [actualCement, actualWater, actualSand, selectedDay, gsArena, pvscArena, coefVariacion, ensayes]);

    // Litros de agua expresados también en botes de 19 L cuando se trabaja en obra.
    const litros = (l) => l == null ? '—' : `${l.toFixed(1)} L` + (mode === 'obra' ? ` (${(l / L_PER_BOTE_AGUA).toFixed(2)} botes)` : '');
    const kgf = (x) => Number.isFinite(x) ? x.toFixed(1) : '—';

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-xl">
                    <p className="font-semibold text-slate-800 mb-1">Tiempo: {label} días</p>
                    <div className="flex items-center gap-2 text-blue-600 font-medium">
                        <TrendingUpIcon />
                        <span>{payload[0].value} kgf/cm²</span>
                    </div>
                </div>
            );
        }
        return null;
    };

    const alertColors = {
        green: 'bg-emerald-50 border-emerald-200 text-emerald-700',
        red: 'bg-red-50 border-red-200 text-red-700',
        yellow: 'bg-amber-50 border-amber-200 text-amber-700'
    };

    // Escalado de Materiales para el Lote de Prueba
    let testBatchVolumeL = 0;
    if (useAstmC109) {
        // Volumen de 1 cubo 50x50x50mm = 125 cm3 = 0.125 Litros. Se agrega 3% de desperdicio.
        testBatchVolumeL = (0.125 * numSpecimens) * 1.03;
    } else if (useCylinder50x100) {
        // Volumen cilindro d=50mm h=100mm: V = pi * r^2 * h = 196.35 cm3 = 0.19635 Litros.
        testBatchVolumeL = (0.19635 * numSpecimens) * 1.03;
    } else {
        // Conversión de m3 a Litros
        testBatchVolumeL = targetVolumeM3 * 1000;
    }
    const scaleFactor = kpis.yieldVol > 0 ? testBatchVolumeL / kpis.yieldVol : 0;
    
    const scaledCement = actualCement * scaleFactor;
    const scaledWater = actualWater * scaleFactor;
    const scaledSand = actualSand * scaleFactor;

    return (
        <div className="min-h-screen p-4 md:p-8 font-sans text-slate-800">
            
            {/* --- VISTA DE APLICACIÓN WEB (Oculta al imprimir) --- */}
            <div className="max-w-6xl mx-auto space-y-6 print:hidden">
                
                {/* Header Físico Premium */}
                {/* Logotipos a cada lado (assets/; originales en img/): UAGro a la izquierda, MIIDT a la derecha.
                    Ancho y alto fijos: la página no salta al cargarlos. En tarjeta blanca para que se lea sobre el fondo oscuro. */}
                <header className="grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-6 p-3 sm:p-6 bg-white rounded-2xl shadow-lg border-b-4 border-blue-600">
                    <img src="assets/uagro.png" alt="Universidad Autónoma de Guerrero" width="112" height="112" className="w-12 h-12 sm:w-28 sm:h-28" />
                    <div className="flex flex-col items-center text-center gap-2 min-w-0">
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:block p-3 bg-blue-600 rounded-xl text-white shadow-sm">
                                <CalculatorIcon />
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold text-blue-700 tracking-tight">Predictor de Resistencia de Morteros</h1>
                        </div>
                        {/* Acento en el rojo institucional (Fuerza, #BC2132) */}
                        <span className="block w-16 h-1 rounded-full bg-red-600" aria-hidden="true"></span>
                        <p className="text-xs sm:text-sm text-slate-500 font-medium">Análisis volumétrico y Calibración NTC-DECM (Suárez-Salazar / Plazola)</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            <button type="button"
                                onClick={() => window.print()}
                                className="flex items-center gap-2 px-4 py-2 whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-sm transition-all"
                            >
                                <PrinterIcon />
                                Imprimir Reporte
                            </button>
                            {/* El libro de Excel con toda la calculadora (excel/, generado por herramientas/excel/generar.py). */}
                            <a id="descargar-excel" href="excel/Predictor-mortero-calibrado.xlsx" download="Predictor-mortero-calibrado.xlsx"
                                className="flex items-center gap-2 px-4 py-2 whitespace-nowrap bg-white hover:bg-blue-50 border-2 border-blue-600 text-blue-700 text-sm font-bold rounded-xl shadow-sm transition-all"
                            >
                                <DownloadIcon />
                                Descargar Excel
                            </a>
                        </div>
                    </div>
                    <img src="assets/miidt.jpg" alt="Maestría en Ingeniería para la Innovación y Desarrollo Tecnológico (MIIDT)" width="112" height="112" className="w-12 h-12 sm:w-28 sm:h-28 rounded-full" />
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Panel Izquierdo: Inputs Premium */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                <div className="flex items-center gap-2">
                                    <ScaleIcon className="text-blue-500" />
                                    <h2 className="text-lg font-bold text-slate-800">Dosificación</h2>
                                </div>
                                <div className="flex bg-slate-100 rounded-lg p-1" role="group" aria-label="Tipo de dosificación">
                                    <button type="button" aria-pressed={mode === 'lab'} onClick={() => setMode('lab')} className={`px-3 py-1 rounded text-xs font-bold transition-all ${mode === 'lab' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Laboratorio</button>
                                    <button type="button" aria-pressed={mode === 'obra'} onClick={() => setMode('obra')} className={`px-3 py-1 rounded text-xs font-bold transition-all ${mode === 'obra' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Obra</button>
                                </div>
                            </div>
                            
                            {mode === 'obra' && (
                                <div className="mb-5 pb-4 border-b border-slate-100">
                                    <p id="presets-titulo" className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Presets de Obra</p>
                                    <div className="flex flex-wrap gap-2" role="group" aria-labelledby="presets-titulo">
                                        {presets.map(p => (
                                            <button type="button" key={p.label} onClick={() => applyPreset(p)}
                                                aria-label={`Preset ${p.label}: ${p.bultos} bulto de cemento, ${p.arena} botes de arena y ${p.agua} de agua`} className="px-3 py-1.5 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 text-sm font-bold rounded-lg border border-slate-200 transition-colors">
                                                {p.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="space-y-5">
                                {/* key={mode}: al cambiar de Laboratorio a Obra cada campo empieza de nuevo con su valor */}
                                <CampoNumero key={'c-' + mode} id={'cemento-' + mode} etiqueta={mode === 'lab' ? 'Cemento (kg)' : 'Cemento (Bultos 50kg)'}
                                    valor={mode === 'lab' ? cementKg : cementBultos} alCambiar={mode === 'lab' ? setCementKg : setCementBultos}
                                    paso={mode === 'lab' ? "1" : "0.5"} claseEtiqueta={ETIQUETA} claseCampo={CAMPO} />
                                <CampoNumero key={'a-' + mode} id={'agua-' + mode} etiqueta={mode === 'lab' ? 'Agua (Litros)' : 'Agua (Botes 19L)'}
                                    valor={mode === 'lab' ? waterL : waterBotes} alCambiar={mode === 'lab' ? setWaterL : setWaterBotes}
                                    paso={mode === 'lab' ? "1" : "0.5"} claseEtiqueta={ETIQUETA} claseCampo={CAMPO} />
                                <CampoNumero key={'ar-' + mode} id={'arena-' + mode} etiqueta={mode === 'lab' ? 'Arena (kg)' : 'Arena (Botes 19L)'}
                                    valor={mode === 'lab' ? sandKg : sandBotes} alCambiar={mode === 'lab' ? setSandKg : setSandBotes}
                                    paso={mode === 'lab' ? "1" : "0.5"} claseEtiqueta={ETIQUETA} claseCampo={CAMPO} />
                            </div>

                            {/* Propiedades de la arena: sirven para los vacíos y el agua requerida (sustituyen al módulo de finura) */}
                            <div className="mt-5 pt-4 border-t border-slate-100 space-y-5">
                                <p className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Propiedades de la arena</p>
                                <CampoNumero id="densidad-arena" etiqueta="Densidad relativa (Gs)" valor={gsArena} alCambiar={setGsArena}
                                    min={2} max={3.2} paso="0.01" claseEtiqueta={ETIQUETA} claseCampo={CAMPO} />
                                <CampoNumero id="pvsc-arena" etiqueta="Peso volumétrico seco compactado (kg/m³)" valor={pvscArena} alCambiar={setPvscArena}
                                    min={1000} max={2400} paso="10" claseEtiqueta={ETIQUETA} claseCampo={CAMPO} />
                                {!vacios.valido && (
                                    <p className="text-xs text-red-600">El peso volumétrico compactado debe ser menor que la densidad de los granos ({(gsArena * 1000).toFixed(0)} kg/m³).</p>
                                )}
                            </div>
                        </div>

                        {/* Nuevo Panel: Escalador de Lote de Prueba */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                            <div className="flex items-center gap-2 mb-4">
                                <BeakerIcon className="text-indigo-500" />
                                <h2 className="text-lg font-bold text-slate-800">Lote de Prueba (Lab)</h2>
                            </div>
                            <p className="text-xs text-slate-500 mb-4">Escala la dosificación para preparar muestras exactas según tu molde.</p>
                            
                            <fieldset className="mb-4 flex flex-col gap-2">
                                <legend className="sr-only">Tipo de lote de prueba</legend>
                                {[['volumen', 'Por volumen (m³)'], ['cubos', 'Norma ASTM C109 (Cubos 50x50 mm)'], ['cilindros', 'Cilindro de 50x100 mm']].map(([valor, texto]) => (
                                    <div key={valor} className="flex items-center gap-2">
                                        <input
                                            type="radio" name="tipo-lote" id={'lote-' + valor} value={valor}
                                            checked={lote === valor} onChange={() => setLote(valor)}
                                            className="w-4 h-4 accent-blue-600 border-gray-300 focus:ring-indigo-500 cursor-pointer"
                                        />
                                        <label htmlFor={'lote-' + valor} className="text-sm font-semibold text-slate-700 cursor-pointer">{texto}</label>
                                    </div>
                                ))}
                            </fieldset>

                            {(useAstmC109 || useCylinder50x100) ? (
                                <div className="mb-5">
                                    <CampoNumero key={'probetas-' + lote} id="num-probetas" etiqueta={`Número de Probetas (${useAstmC109 ? 'Cubos' : 'Cilindros'})`}
                                        valor={numSpecimens} alCambiar={setNumSpecimens} min={1} max={60} entero paso="1"
                                        claseEtiqueta={ETIQUETA} claseCampo={CAMPO_LOTE} />
                                    <p className="text-[10px] text-slate-400 mt-2 italic">* Se considera un 3% de desperdicio.</p>
                                </div>
                            ) : (
                                <div className="mb-5">
                                    <CampoNumero id="volumen-lote" etiqueta="Volumen Requerido (m³)" valor={targetVolumeM3} alCambiar={setTargetVolumeM3}
                                        min={0.001} paso="0.005" claseEtiqueta={ETIQUETA} claseCampo={CAMPO_LOTE} />
                                </div>
                            )}
                            
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Cantidades Exactas (kg / L)</h3>
                                <div className="space-y-2 text-sm font-medium">
                                    <div className="flex justify-between border-b border-slate-200 pb-1">
                                        <span className="text-slate-600">Cemento:</span>
                                        <span className="text-slate-900">{scaledCement.toFixed(2)} kg</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-200 pb-1">
                                        <span className="text-slate-600">Agua:</span>
                                        <span className="text-slate-900">{scaledWater.toFixed(2)} L</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Arena:</span>
                                        <span className="text-slate-900">{scaledSand.toFixed(2)} kg</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Panel Derecho: KPIs y Gráfica */}
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        
                        {/* Banner de Feedback */}
                        <div className={`px-5 py-3 rounded-xl border font-semibold flex items-center shadow-sm text-sm ${alertColors[feedback.type]}`}>
                            {feedback.text}
                        </div>

                        {/* KPI Cards Premium */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className={`p-5 rounded-2xl border flex flex-col justify-center transition-colors ${kpis.wcRatio > 0.80 ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200 shadow-sm'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <DropletsIcon className={kpis.wcRatio > 0.80 ? 'text-red-500' : 'text-slate-400'} />
                                    <span className="text-sm font-semibold text-slate-500">Relación a/c</span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className={`text-3xl font-bold ${kpis.wcRatio > 0.80 ? 'text-red-600' : 'text-slate-800'}`}>{kpis.wcRatio}</span>
                                </div>
                                {kpis.wcRatio > 0.80 && (
                                    <div className="flex items-center gap-1 mt-2 text-xs font-medium text-red-500">
                                        <AlertIcon /><span>Exceso de agua</span>
                                    </div>
                                )}
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center relative">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <HardHatIcon className="text-blue-500" />
                                        <span className="text-sm font-semibold text-slate-500">Resistencia</span>
                                    </div>
                                    <select aria-label="Edad de la resistencia" value={selectedDay} onChange={(e) => setSelectedDay(Number(e.target.value))} className="text-xs border-b border-slate-200 text-blue-600 font-bold bg-transparent outline-none cursor-pointer">
                                        <option value={7}>7 días</option>
                                        <option value={14}>14 días</option>
                                        <option value={28}>28 días</option>
                                    </select>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-bold text-slate-800">{kpis.currentStrength}</span>
                                    <span className="text-sm font-medium text-slate-400">kgf/cm²</span>
                                </div>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
                                <div className="flex items-center gap-2 mb-2">
                                    <CalcSmallIcon className="text-indigo-500" />
                                    <span className="text-sm font-semibold text-slate-500">Rendimiento (Vol.)</span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-bold text-slate-800">{kpis.yieldVol}</span>
                                    <span className="text-sm font-medium text-slate-400">Litros</span>
                                </div>
                            </div>
                        </div>

                        {/* Gráfica Recharts Premium */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex-1 min-h-[400px] flex flex-col">
                            <div className="mb-6 flex justify-between items-start">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800">
                                        {chartView === 'evolution' ? 'Evolución de la Resistencia' : (chartView === 'acCurve' ? 'Comparativa vs Curva Teórica A/C' : 'Cruce por la Cantidad de Agua')}
                                    </h3>
                                    <p className="text-sm text-slate-500">
                                        {chartView === 'evolution' ? 'Curva de hidratación con franja normativa (Tipo II)' : (chartView === 'acCurve' ? 'Basado en la Ley de Abrams de mezclas de concreto/mortero' : `Resistencia media y de diseño fj* = f̄/(1 + 2.5·${coefVariacion.toFixed(2)}) contra el agua, con el mismo cemento y arena`)}
                                    </p>
                                </div>
                                <div className="flex bg-slate-100 rounded-lg p-1" role="group" aria-label="Gráfica a mostrar">
                                    <button type="button" aria-pressed={chartView === 'evolution'} onClick={() => setChartView('evolution')} className={`px-3 py-1 rounded text-xs font-bold transition-all ${chartView === 'evolution' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Tiempo</button>
                                    <button type="button" aria-pressed={chartView === 'acCurve'} onClick={() => setChartView('acCurve')} className={`px-3 py-1 rounded text-xs font-bold transition-all ${chartView === 'acCurve' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Curva A/C</button>
                                    <button type="button" aria-pressed={chartView === 'agua'} onClick={() => setChartView('agua')} className={`px-3 py-1 rounded text-xs font-bold transition-all ${chartView === 'agua' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Agua</button>
                                </div>
                            </div>
                            
                            <div className="flex-1 w-full min-h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    {chartView === 'evolution' ? (
                                        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#d9dada" />
                                            
                                            <XAxis dataKey="day" tick={{ fill: '#5e5f61', fontSize: 13, fontWeight: 500 }} tickLine={false} axisLine={{ stroke: '#c0c1c2' }} label={{ value: 'Tiempo de Curado (Días)', position: 'insideBottom', offset: -10, fill: '#5e5f61', fontSize: 13 }} dy={10}/>
                                            <YAxis tick={{ fill: '#5e5f61', fontSize: 13, fontWeight: 500 }} tickLine={false} axisLine={{ stroke: '#c0c1c2' }} label={{ value: 'Resistencia (kgf/cm²)', angle: -90, position: 'insideLeft', fill: '#5e5f61', fontSize: 13, style: { textAnchor: 'middle' } }} dx={-10} domain={[0, dataMax => Math.ceil(Math.max(dataMax, 150) * 1.15)]}/>
                                            
                                            <Tooltip content={<CustomTooltip />} />
                                            
                                            {/* Área Verde NTC-DECM */}
                                            <ReferenceArea y1={75} y2={125} fill="#10b981" fillOpacity={0.08} />
                                            <ReferenceLine y={75} stroke="#10b981" strokeDasharray="5 5" strokeWidth={1.5} label={{ position: 'insideBottomRight', value: 'Min 75 (Norma)', fill: '#059669', fontSize: 12, fontWeight: 600 }} />
                                            <ReferenceLine y={125} stroke="#10b981" strokeDasharray="5 5" strokeWidth={1.5} label={{ position: 'insideTopRight', value: 'Max 125', fill: '#059669', fontSize: 12, fontWeight: 600 }} />
                                            
                                            <Line name="Desarrollo Previsto" type="monotone" dataKey="strength" stroke="#183262" strokeWidth={3} dot={{ r: 5, fill: '#183262', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 7, strokeWidth: 0 }} animationDuration={1000} />
                                        </LineChart>
                                    ) : chartView === 'acCurve' ? (
                                        <LineChart data={acCurveData} margin={{ top: 10, right: 30, left: 25, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#d9dada" />
                                            <XAxis dataKey="ac" type="number" domain={[0.4, 3.0]} tickCount={14} tick={{ fill: '#5e5f61', fontSize: 13, fontWeight: 500 }} tickLine={false} axisLine={{ stroke: '#c0c1c2' }} label={{ value: 'Relación Agua/Cemento (A/C)', position: 'insideBottom', offset: -15, fill: '#5e5f61', fontSize: 13 }} dy={10}/>
                                            <YAxis tick={{ fill: '#5e5f61', fontSize: 13, fontWeight: 500 }} tickLine={false} axisLine={{ stroke: '#c0c1c2' }} label={{ value: 'Resistencia Esperada (kgf/cm²)', angle: -90, position: 'insideLeft', fill: '#5e5f61', fontSize: 13, style: { textAnchor: 'middle' } }} dx={-10} domain={[0, 400]}/>
                                            
                                            <Tooltip cursor={{strokeDasharray: '3 3'}} content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    return (
                                                        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-xl">
                                                            <p className="font-semibold text-slate-800 mb-1">A/C: {payload[0].payload.ac}</p>
                                                            <p className="text-slate-500 text-sm">Resistencia Teórica:</p>
                                                            <p className="text-indigo-600 font-bold">{payload[0].value} kgf/cm²</p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }} />
                                            
                                            {/* Curva Teórica */}
                                            <Line type="monotone" dataKey="teorica" stroke="#999b9d" strokeWidth={2} dot={false} strokeDasharray="5 5" name="Curva Teórica (Abrams)" animationDuration={500}/>
                                            
                                            {/* Punto exacto de la mezcla del usuario */}
                                            <ReferenceDot 
                                                x={kpis.wcRatio} 
                                                y={kpis.fc28} 
                                                r={8} 
                                                fill="#183262" 
                                                stroke="#fff" 
                                                strokeWidth={3} 
                                                label={{ position: 'top', value: 'Tu Mezcla', fill: '#183262', fontWeight: 'bold', fontSize: 13 }} 
                                            />
                                        </LineChart>
                                    ) : (
                                        <LineChart data={aguaChartData} margin={{ top: 10, right: 30, left: 25, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#d9dada" />
                                            <XAxis dataKey="agua" type="number" domain={[0, 'dataMax']} tick={{ fill: '#5e5f61', fontSize: 13, fontWeight: 500 }} tickLine={false} axisLine={{ stroke: '#c0c1c2' }} label={{ value: 'Agua de la revoltura (L)', position: 'insideBottom', offset: -15, fill: '#5e5f61', fontSize: 13 }} dy={10}/>
                                            <YAxis tick={{ fill: '#5e5f61', fontSize: 13, fontWeight: 500 }} tickLine={false} axisLine={{ stroke: '#c0c1c2' }} label={{ value: 'Resistencia a 28 días (kgf/cm²)', angle: -90, position: 'insideLeft', fill: '#5e5f61', fontSize: 13, style: { textAnchor: 'middle' } }} dx={-10} domain={[0, 300]} allowDataOverflow/>

                                            <Tooltip cursor={{strokeDasharray: '3 3'}} content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const d = payload[0].payload;
                                                    return (
                                                        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-xl">
                                                            <p className="font-semibold text-slate-800 mb-1">Agua: {litros(d.agua)}</p>
                                                            <p className="text-slate-500 text-sm">Media f̄: <span className="font-bold text-blue-700">{d.media} kgf/cm²</span></p>
                                                            <p className="text-slate-500 text-sm">Diseño fj*: <span className="font-bold text-red-600">{d.diseno} kgf/cm²</span></p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }} />

                                            <Legend verticalAlign="top" height={36} iconType="plainline" wrapperStyle={{ fontSize: '12px', fontWeight: 600, color: '#434244' }}/>

                                            {/* Franja de la norma sobre la resistencia de diseño */}
                                            <ReferenceArea y1={FJ_TIPO_II} y2={FJ_TIPO_I} fill="#10b981" fillOpacity={0.08} />
                                            {/* Etiquetas hacia afuera de la franja (75 abajo, 125 arriba) para que no se encimen */}
                                            <ReferenceLine y={FJ_TIPO_II} stroke="#10b981" strokeDasharray="5 5" strokeWidth={1.5} label={{ position: 'insideTopRight', value: 'fj* 75 (Tipo II)', fill: '#059669', fontSize: 12, fontWeight: 600 }} />
                                            <ReferenceLine y={FJ_TIPO_I} stroke="#10b981" strokeDasharray="5 5" strokeWidth={1.5} label={{ position: 'insideBottomRight', value: 'fj* 125 (Tipo I)', fill: '#059669', fontSize: 12, fontWeight: 600 }} />

                                            {/* Cruces: agua mínima (llena vacíos), máxima para Tipo II y la de la mezcla */}
                                            {agua.minimo != null && <ReferenceLine x={parseFloat(agua.minimo.toFixed(2))} stroke="#808285" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Llena vacíos', fill: '#5e5f61', fontSize: 11, fontWeight: 600 }} />}
                                            {agua.tipoII != null && <ReferenceLine x={parseFloat(agua.tipoII.toFixed(2))} stroke="#CC2229" strokeDasharray="3 3" label={{ position: 'insideTopRight', value: 'Máx. Tipo II', fill: '#BC2132', fontSize: 11, fontWeight: 600 }} />}

                                            <Line type="monotone" dataKey="media" name="Media f̄ (modelo)" stroke="#999b9d" strokeWidth={2} dot={false} strokeDasharray="5 5" isAnimationActive={false} />
                                            <Line type="monotone" dataKey="diseno" name="Diseño fj* (NTC)" stroke="#183262" strokeWidth={2.5} dot={false} isAnimationActive={false} />

                                            <ReferenceDot
                                                x={parseFloat(actualWater.toFixed(2))}
                                                y={parseFloat(resistenciaDiseno(kpis.fc28, coefVariacion).toFixed(1))}
                                                r={8}
                                                fill="#183262"
                                                stroke="#fff"
                                                strokeWidth={3}
                                                label={{ position: 'top', value: 'Tu Mezcla', fill: '#183262', fontWeight: 'bold', fontSize: 13 }}
                                            />
                                        </LineChart>
                                    )}
                                </ResponsiveContainer>
                            </div>
                        </div>
                        
                        {/* Vacíos de la arena y cruce por la cantidad de agua requerida */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <section id="panel-vacios" aria-labelledby="titulo-vacios" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                <h3 id="titulo-vacios" className="text-lg font-bold text-slate-800 mb-1">Relación de vacíos</h3>
                                <p className="text-xs text-slate-500 mb-4">De la arena, con Gs = {gsArena} y P.V.S.C. = {pvscArena} kg/m³ (densidad de los granos {(gsArena * 1000).toFixed(0)} kg/m³).</p>
                                {vacios.valido ? (
                                    <dl className="space-y-2 text-sm">
                                        <div className="flex justify-between border-b border-slate-100 pb-1"><dt className="text-slate-600">Contenido de vacíos n</dt><dd id="vacios-contenido" className="font-bold text-slate-800">{vacios.contenido.toFixed(1)} %</dd></div>
                                        <div className="flex justify-between border-b border-slate-100 pb-1"><dt className="text-slate-600">Relación de vacíos e = Vv/Vs</dt><dd id="vacios-relacion" className="font-bold text-slate-800">{vacios.relacion.toFixed(3)}</dd></div>
                                        <div className="flex justify-between border-b border-slate-100 pb-1"><dt className="text-slate-600">Vacíos en la revoltura</dt><dd className="font-bold text-slate-800">{vacios.volumenVacios.toFixed(1)} L</dd></div>
                                        <div className="flex justify-between border-b border-slate-100 pb-1"><dt className="text-slate-600">Volumen de pasta</dt><dd className="font-bold text-slate-800">{vacios.pasta.toFixed(1)} L</dd></div>
                                        <div className="flex justify-between"><dt className="text-slate-600">Pasta / vacíos</dt><dd id="vacios-pasta" className={`font-bold ${vacios.pastaEntreVacios >= 1 ? 'text-emerald-700' : 'text-red-600'}`}>{vacios.pastaEntreVacios.toFixed(2)}</dd></div>
                                    </dl>
                                ) : (
                                    <p className="text-sm text-red-600">Revisa las propiedades de la arena: el peso volumétrico compactado debe ser menor que la densidad de los granos.</p>
                                )}
                                <p className="text-[10px] text-slate-400 mt-3 italic">n = 1 − P.V.S.C./(Gs·1000); e = n/(1 − n). La pasta debe ser mayor que los vacíos (pasta/vacíos ≥ 1).</p>
                            </section>

                            <section id="panel-agua" aria-labelledby="titulo-agua" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                <h3 id="titulo-agua" className="text-lg font-bold text-slate-800 mb-1">Agua requerida</h3>
                                <p className="text-xs text-slate-500 mb-4">Cruce con el mismo cemento y arena: mínimo para llenar los vacíos, máximo para la resistencia de diseño (c = {coefVariacion.toFixed(2)}).</p>
                                <dl className="space-y-2 text-sm">
                                    <div className="flex justify-between gap-2 border-b border-slate-100 pb-1"><dt className="text-slate-600">Mínima (llena vacíos)</dt><dd id="agua-minima" className="font-bold text-slate-800 text-right">{litros(agua.minimo)}</dd></div>
                                    <div className="flex justify-between gap-2 border-b border-slate-100 pb-1"><dt className="text-slate-600">Máxima Tipo II (fj* ≥ 75)</dt><dd id="agua-tipo2" className="font-bold text-slate-800 text-right">{litros(agua.tipoII)}</dd></div>
                                    <div className="flex justify-between gap-2 border-b border-slate-100 pb-1"><dt className="text-slate-600">Máxima Tipo I (fj* ≥ 125)</dt><dd id="agua-tipo1" className="font-bold text-slate-800 text-right">{litros(agua.tipoI)}</dd></div>
                                    <div className="flex justify-between gap-2"><dt className="text-slate-600">Agua de la mezcla</dt><dd id="agua-actual" className="font-bold text-blue-700 text-right">{litros(agua.actual)}</dd></div>
                                </dl>
                                <p id="agua-estado" className={`mt-3 px-3 py-2 rounded-lg border text-xs font-semibold ${alertColors[agua.estado.tipo]}`}>{agua.estado.texto}</p>
                            </section>
                        </div>

                        {/* Desviación estándar e intervalos de confianza */}
                        <section id="panel-estadistica" aria-labelledby="titulo-estadistica" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h3 id="titulo-estadistica" className="text-lg font-bold text-slate-800 mb-1">Desviación estándar e intervalos de confianza</h3>
                            <p className="text-xs text-slate-500 mb-4">
                                Resistencia a 28 días. NTC-Mampostería §2.5.1: fj* = f̄/(1 + 2.5c), con c = 0.20 en obra y 0.10 industrializado (≈ 98 % de las muestras), mínimo {PROBETAS_NTC} cubos.
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <fieldset className="flex flex-col gap-2">
                                    <legend className={ETIQUETA}>Elaboración del mortero</legend>
                                    {[['obra', 'Dosificado en obra (c = 0.20)'], ['industrial', 'Industrializado o premezclado (c = 0.10)']].map(([valor, texto]) => (
                                        <div key={valor} className="flex items-center gap-2">
                                            <input type="radio" name="elaboracion" id={'elaboracion-' + valor} value={valor} checked={elaboracion === valor} onChange={() => setElaboracion(valor)} className="w-4 h-4 accent-blue-600 cursor-pointer" />
                                            <label htmlFor={'elaboracion-' + valor} className="text-sm font-semibold text-slate-700 cursor-pointer">{texto}</label>
                                        </div>
                                    ))}
                                </fieldset>
                                <div>
                                    <label htmlFor="ensayes" className={ETIQUETA}>Resultados de ensaye a 28 días (kgf/cm², opcional)</label>
                                    <textarea id="ensayes" rows={2} value={ensayesTexto} onChange={e => setEnsayesTexto(e.target.value)} placeholder="Ej.: 112, 120, 105, 118, 124, 109, 115, 121, 110"
                                        aria-invalid={ensayes.invalido} aria-describedby="ensayes-ayuda"
                                        className={CAMPO + ' text-sm' + (ensayes.invalido ? ' border-red-400 ring-1 ring-red-300' : '')} />
                                    <p id="ensayes-ayuda" className={`text-xs mt-1 ${ensayes.invalido ? 'text-red-600' : 'text-slate-400'}`}>
                                        {ensayes.invalido ? 'Hay valores que no son números positivos: no se toman en cuenta. ' : ''}
                                        {estadistica.fuente === 'ensayes' ? `Se usan tus ${estadistica.n} resultados.` : 'Con 3 o más resultados se calcula la desviación real; si no, σ = c·f̄ del modelo con n = 9.'}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                                {[
                                    ['est-media', 'Media f̄', `${kgf(estadistica.media)}`, 'kgf/cm²'],
                                    ['est-desviacion', 'Desviación estándar σ', `${kgf(estadistica.desviacion)}`, 'kgf/cm²'],
                                    ['est-cv', 'Coef. de variación', `${(estadistica.cv * 100).toFixed(1)}`, '%'],
                                    ['est-fj', `fj* (${estadistica.tipo})`, `${kgf(estadistica.fjDiseno)}`, 'kgf/cm²'],
                                ].map(([id, titulo, valor, unidad]) => (
                                    <div key={id} className="p-3 rounded-xl border border-slate-200">
                                        <p className="text-xs font-semibold text-slate-500">{titulo}</p>
                                        <p className="text-xl font-bold text-slate-800"><span id={id}>{valor}</span> <span className="text-xs font-medium text-slate-400">{unidad}</span></p>
                                    </div>
                                ))}
                            </div>
                            {estadistica.fuente === 'ensayes' && estadistica.cv > coefVariacion && (
                                <p className="text-xs text-amber-700 mb-3">El coeficiente de variación de tus ensayes ({(estadistica.cv * 100).toFixed(1)} %) es mayor que el de la norma ({(coefVariacion * 100).toFixed(0)} %): revisa el control de la mezcla.</p>
                            )}

                            <div className="overflow-x-auto">
                                <table id="tabla-confianza" className="w-full text-sm">
                                    <caption className="sr-only">Valores característicos e intervalos de confianza de la media hasta el 95 %</caption>
                                    <thead>
                                        <tr className="text-xs text-slate-500 border-b border-slate-200">
                                            <th scope="col" className="text-left py-2 pr-2">Confianza</th>
                                            <th scope="col" className="text-right py-2 px-2">z</th>
                                            <th scope="col" className="text-right py-2 px-2">f̄ − z·σ</th>
                                            <th scope="col" className="text-right py-2 px-2">t (n−1 = {estadistica.n - 1})</th>
                                            <th scope="col" className="text-right py-2 pl-2">Intervalo de la media</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {estadistica.niveles.map(r => (
                                            <tr key={r.nivel} className={`border-b border-slate-100 ${r.nivel === 0.95 ? 'font-bold' : ''}`}>
                                                <th scope="row" className="text-left py-1.5 pr-2 text-slate-700">{Math.round(r.nivel * 100)} %</th>
                                                <td className="text-right py-1.5 px-2 text-slate-600">{r.z.toFixed(3)}</td>
                                                <td className={`text-right py-1.5 px-2 ${r.cumple ? 'text-emerald-700' : 'text-red-600'}`}>{kgf(r.caracteristico)}</td>
                                                <td className="text-right py-1.5 px-2 text-slate-600">{Number.isFinite(r.t) ? r.t.toFixed(3) : '—'}</td>
                                                <td className="text-right py-1.5 pl-2 text-slate-700 whitespace-nowrap">{kgf(r.inferior)} – {kgf(r.superior)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-3 italic">
                                f̄ − z·σ: resistencia que supera ese porcentaje de los cubos (una cola); en verde si es ≥ 75 kgf/cm² (Tipo II).
                                Intervalo de la media: f̄ ± t·σ/√n con t de Student de dos colas. El criterio de la NTC (2.5c) equivale a un nivel más exigente, cercano al 98 %.
                            </p>
                        </section>

                        {/* Recomendación de Obra */}
                        {mode === 'obra' && (
                            <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl shadow-sm flex gap-3 items-start">
                                <div className="mt-0.5 text-blue-600">
                                    <HardHatIcon />
                                </div>
                                <div>
                                    <h4 className="font-bold text-blue-900 text-sm mb-1">Recomendación Práctica de Obra</h4>
                                    <p className="text-blue-800 text-sm font-medium leading-relaxed">{usageRecommendation}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* --- VISTA DE IMPRESIÓN (Solo visible en Media Carta) --- */}
            <div className="hidden print:block w-[4.5in] mx-auto text-black">
                <div className="border-b-2 border-blue-600 pb-2 mb-4 grid grid-cols-[auto_1fr_auto] items-center gap-3">
                    <img src="assets/uagro.png" alt="Universidad Autónoma de Guerrero" width="48" height="48" className="w-12 h-12" />
                    <div className="text-center">
                        <h2 className="text-lg font-bold uppercase text-blue-700">Reporte de Dosificación</h2>
                        <span className="block w-12 h-0.5 mx-auto my-0.5 bg-red-600" aria-hidden="true"></span>
                        <p className="text-xs text-gray-600">Normativa NTC-DECM (Morteros)</p>
                        <p className="text-[10px] font-bold">Fecha: {new Date().toLocaleDateString()}</p>
                    </div>
                    <img src="assets/miidt.jpg" alt="MIIDT" width="48" height="48" className="w-12 h-12 rounded-full" />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                    <div className="border border-gray-300 p-2 rounded">
                        <h3 className="font-bold border-b border-gray-300 mb-1 pb-1">Mezcla (Cantidades)</h3>
                        <ul className="space-y-1">
                            <li><strong>Cemento:</strong> {actualCement.toFixed(1)} kg</li>
                            <li><strong>Agua:</strong> {actualWater.toFixed(1)} L</li>
                            <li><strong>Arena:</strong> {actualSand.toFixed(1)} kg</li>
                    </ul>
                    <h3 className="font-bold border-b border-gray-300 mb-1 pb-1 mt-2">
                        Lote Prueba {useAstmC109 ? `(${numSpecimens} Cubos ASTM)` : (useCylinder50x100 ? `(${numSpecimens} Cilindros 50x100)` : `(${targetVolumeM3} m³)`)}
                    </h3>
                    <ul className="space-y-1 text-[10px]">
                        <li><strong>C:</strong> {scaledCement.toFixed(2)} kg | <strong>A:</strong> {scaledWater.toFixed(2)} L | <strong>Ar:</strong> {scaledSand.toFixed(2)} kg</li>
                    </ul>
                </div>
                <div className="border border-gray-300 p-2 rounded">
                        <h3 className="font-bold border-b border-gray-300 mb-1 pb-1">Parámetros</h3>
                        <ul className="space-y-1">
                            <li><strong>Relación a/c:</strong> {kpis.wcRatio}</li>
                            <li><strong>Rendimiento:</strong> {kpis.yieldVol} Litros</li>
                            <li>
                                <strong>Cobertura:</strong><br/>
                                • {kpis.area10mm} m² (Espesor 1cm)<br/>
                                • {kpis.area15mm} m² (Espesor 1.5cm)
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                    <div className="border border-gray-300 p-2 rounded">
                        <h3 className="font-bold border-b border-gray-300 mb-1 pb-1">Arena y agua</h3>
                        <ul className="space-y-1 text-[10px]">
                            <li><strong>Gs:</strong> {gsArena} | <strong>P.V.S.C.:</strong> {pvscArena} kg/m³</li>
                            <li><strong>Vacíos:</strong> {vacios.valido ? `${vacios.contenido.toFixed(1)} % (e = ${vacios.relacion.toFixed(3)})` : '—'}</li>
                            <li><strong>Pasta/vacíos:</strong> {vacios.valido ? vacios.pastaEntreVacios.toFixed(2) : '—'}</li>
                            <li><strong>Agua mín.:</strong> {litros(agua.minimo)}</li>
                            <li><strong>Agua máx. Tipo II:</strong> {litros(agua.tipoII)}</li>
                            <li>{agua.estado.texto}</li>
                        </ul>
                    </div>
                    <div className="border border-gray-300 p-2 rounded">
                        <h3 className="font-bold border-b border-gray-300 mb-1 pb-1">Estadística (28 días)</h3>
                        <ul className="space-y-1 text-[10px]">
                            <li><strong>Fuente:</strong> {estadistica.fuente === 'ensayes' ? `${estadistica.n} ensayes` : `modelo, n = ${estadistica.n}`}</li>
                            <li><strong>f̄:</strong> {kgf(estadistica.media)} | <strong>σ:</strong> {kgf(estadistica.desviacion)} | <strong>CV:</strong> {(estadistica.cv * 100).toFixed(1)} %</li>
                            <li><strong>fj* (c = {coefVariacion.toFixed(2)}):</strong> {kgf(estadistica.fjDiseno)} kgf/cm² · {estadistica.tipo}</li>
                            {estadistica.niveles.map(r => (
                                <li key={r.nivel}><strong>{Math.round(r.nivel * 100)} %:</strong> f̄−zσ = {kgf(r.caracteristico)}; media {kgf(r.inferior)}–{kgf(r.superior)}</li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="border border-gray-300 p-2 rounded mb-4 text-xs">
                    <h3 className="font-bold border-b border-gray-300 mb-1 pb-1 text-center">Evolución de Resistencia</h3>
                    <div className="flex justify-around mb-2">
                        <div className="text-center"><p>7 Días</p><p className="font-bold">{kpis.fc7} kgf/cm²</p></div>
                        <div className="text-center"><p>14 Días</p><p className="font-bold">{kpis.fc14} kgf/cm²</p></div>
                        <div className="text-center text-blue-800"><p>28 Días</p><p className="font-bold">{kpis.fc28} kgf/cm²</p></div>
                    </div>
                    
                    {/* Gráfica Estática para Impresión */}
                    <div className="mt-2 flex justify-center">
                        <LineChart width={380} height={170} data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d9dada" />
                            <XAxis dataKey="day" tick={{ fontSize: 10 }} label={{ value: 'Días', position: 'insideBottom', offset: -5, fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} label={{ value: 'kgf/cm²', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                            <ReferenceArea y1={75} y2={125} fill="#10b981" fillOpacity={0.1} />
                            <Line type="monotone" dataKey="strength" stroke="#000" strokeWidth={2} dot={{ r: 3, fill: '#000' }} isAnimationActive={false} />
                        </LineChart>
                    </div>
                </div>

                {/* Nueva Gráfica de Curva A/C para Impresión */}
                <div className="border border-gray-300 p-2 rounded mb-4 text-xs">
                    <h3 className="font-bold border-b border-gray-300 mb-1 pb-1 text-center">Curva Relación A/C vs Resistencia</h3>
                    <div className="mt-2 flex justify-center">
                        <LineChart width={380} height={170} data={acCurveData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d9dada" />
                            <XAxis dataKey="ac" type="number" domain={[0.4, 3.0]} tickCount={10} tick={{ fontSize: 10 }} label={{ value: 'Relación A/C', position: 'insideBottom', offset: -5, fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} label={{ value: 'kgf/cm²', angle: -90, position: 'insideLeft', fontSize: 10 }} domain={[0, 400]} />
                            
                            {/* Curva punteada base */}
                            <Line type="monotone" dataKey="teorica" stroke="#5e5f61" strokeWidth={1.5} dot={false} strokeDasharray="4 4" isAnimationActive={false} />
                            
                            {/* Punto con la mezcla actual */}
                            <ReferenceDot x={kpis.wcRatio} y={kpis.fc28} r={5} fill="#000" stroke="#fff" strokeWidth={1.5} />
                        </LineChart>
                    </div>
                </div>

                <div className="text-[10px] text-justify border-t border-gray-300 pt-2">
                    <strong>Recomendación:</strong> {usageRecommendation}
                </div>

                {/* --- PÁGINA 2: ETIQUETAS DE IDENTIFICACIÓN --- */}
                {(useAstmC109 || useCylinder50x100) && (
                    <div style={{ pageBreakBefore: 'always' }} className="pt-4 mt-8">
                        <div className="border-b-2 border-black pb-2 mb-4">
                            <h2 className="text-lg font-bold uppercase text-center">Etiquetas de Identificación</h2>
                            <p className="text-[10px] text-center text-gray-600">Recortar (3.5 x 3.5 cm). Distribuidas para ensaye a 7, 14 y 28 días.</p>
                        </div>
                        
                        <div className="block">
                            {Array.from({ length: numSpecimens }).map((_, index) => {
                                // Dividir probetas en 3 grupos: 7, 14 y 28 días
                                const targetDaysList = [7, 14, 28];
                                const testAge = targetDaysList[Math.floor((index * 3) / numSpecimens)];
                                const expectedFc = testAge === 7 ? kpis.fc7 : (testAge === 14 ? kpis.fc14 : kpis.fc28);
                                
                                // Formateo de proporción según la pestaña activa
                                const propText = mode === 'lab' 
                                    ? `C:${cementKg}kg A:${waterL}L Ar:${sandKg}kg`
                                    : `C:${cementBultos}blt A:${waterBotes}bot Ar:${sandBotes}bot`;

                                return (
                                    <div 
                                        key={index} 
                                        className="inline-flex flex-col justify-between border-[1.5px] border-dashed border-gray-800 break-inside-avoid box-border relative bg-white align-top p-1 text-center" 
                                        style={{ width: '3.5cm', height: '3.5cm', margin: '0.25cm', pageBreakInside: 'avoid' }}
                                    >
                                        <div className="font-extrabold text-center border-b-2 border-gray-400 pb-[1px] text-[10px] uppercase tracking-tighter">
                                            Muestreo {index + 1}/{numSpecimens}
                                        </div>
                                        
                                        <div className="flex-1 flex flex-col justify-center items-center text-[7.5px] leading-snug w-full">
                                            <div><span className="font-bold">Tipo:</span> {useAstmC109 ? 'Cubo' : 'Cilindro'}</div>
                                            <div><span className="font-bold">Fecha:</span> {new Date().toLocaleDateString()}</div>
                                            <div className="text-blue-800"><span className="font-bold text-black">f'c {testAge}d esp:</span> {expectedFc} kg/cm²</div>
                                            <div className="w-full mt-[2px]">
                                                <div className="font-bold leading-none">Prop. {mode === 'lab' ? '(Lab)' : '(Campo)'}:</div>
                                                <div className="tracking-tighter leading-tight mt-[1px]">{propText}</div>
                                            </div>
                                        </div>
                                        
                                        <div className="mt-auto pt-[2px] border-t-2 border-gray-400 w-full flex flex-col items-center">
                                            <div className="text-[6px] font-bold text-gray-700 w-full text-left leading-none mb-[4px]">Ubicación:</div>
                                            <div className="border-b border-gray-500 w-[95%] h-[1px]"></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

createRoot(document.getElementById('root')).render(<App />);
