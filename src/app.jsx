/* Predictor de mortero calibrado (NTC-DECM). Código fuente: herramientas/construir.mjs lo compila a assets/app.js.
   Antes iba dentro de index.html y lo compilaba Babel en el navegador en cada visita. */
import React, { useState, useMemo, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea, ReferenceDot, Legend } from 'recharts';


// --- Iconos SVG puros (Emulando lucide-react para evitar problemas de CDN) ---
const CalculatorIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16.01" y1="10" y2="10"/><line x1="12" x2="12.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="14" y2="14"/><line x1="12" x2="12.01" y1="14" y2="14"/><line x1="16" x2="16.01" y1="14" y2="14"/><line x1="8" x2="8.01" y1="18" y2="18"/><line x1="12" x2="16" y1="18" y2="18"/></svg>;
const PrinterIcon = () => <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>;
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
    const [chartView, setChartView] = useState('evolution'); // 'evolution', 'acCurve' o 'mf'
    
    // Entradas de Laboratorio (kg / Litros)
    const [cementKg, setCementKg] = useState(50);
    const [waterL, setWaterL] = useState(38);
    const [sandKg, setSandKg] = useState(114);

    // Entradas de Obra (Bultos / Botes)
    const [cementBultos, setCementBultos] = useState(1);
    const [waterBotes, setWaterBotes] = useState(2.0);
    const [sandBotes, setSandBotes] = useState(4.0);

    // Módulo de Finura
    const [finenessModulus, setFinenessModulus] = useState(2.5);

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

    const { kpis, chartData, acCurveData, mfChartData, feedback, usageRecommendation } = useMemo(() => {
        const vCement = actualCement > 0 ? actualCement / 3.15 : 0;
        const vSand = actualSand > 0 ? actualSand / 2.65 : 0;
        const vWater = actualWater;
        const vAir = (vCement + vSand + vWater) * 0.03;
        
        const yieldVol = vCement + vSand + vWater + vAir;
        const wcRatio = actualCement > 0 ? actualWater / actualCement : 0;

        const ratioSandCement = actualCement > 0 ? actualSand / actualCement : 0;
        const alphaField = Math.max(0.3, 1.25 - (0.22 * ratioSandCement)); 

        const pasteVol = vCement + vWater + vAir;
        let fc28 = pasteVol > 0 ? 2800 * Math.pow(vCement / pasteVol, 2) * alphaField : 0;
        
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

        // --- Generación de Curvas Módulo de Finura ---
        const mfTable = [
            { mf: 2.0, pts: [ [100,5], [200,30], [300,90], [400,175], [500,280], [600,400], [700,530] ] },
            { mf: 2.5, pts: [ [100,2], [200,20], [300,70], [400,140], [500,240], [600,350], [700,470] ] },
            { mf: 3.0, pts: [ [100,0], [200,10], [300,50], [400,110], [500,200], [600,310], [700,430] ] },
            { mf: 3.5, pts: [ [100,0], [200,5],  [300,35], [400,80],  [500,150], [600,240], [700,350] ] }
        ];

        const getFcFromCurve = (c, curvePts) => {
            if (c <= curvePts[0][0]) return curvePts[0][1];
            if (c >= curvePts[curvePts.length-1][0]) return curvePts[curvePts.length-1][1];
            for (let i=0; i<curvePts.length-1; i++) {
                if (c >= curvePts[i][0] && c <= curvePts[i+1][0]) {
                    const t = (c - curvePts[i][0]) / (curvePts[i+1][0] - curvePts[i][0]);
                    return curvePts[i][1] + t * (curvePts[i+1][1] - curvePts[i][1]);
                }
            }
            return 0;
        };

        const getInterpolatedFc = (c, mfValue) => {
            let clampedMf = Math.max(2.0, Math.min(3.5, mfValue));
            let lower = mfTable[0], upper = mfTable[0];
            for (let i=0; i<mfTable.length-1; i++) {
                if (clampedMf >= mfTable[i].mf && clampedMf <= mfTable[i+1].mf) {
                    lower = mfTable[i];
                    upper = mfTable[i+1];
                    break;
                }
            }
            const fcLower = getFcFromCurve(c, lower.pts);
            const fcUpper = getFcFromCurve(c, upper.pts);
            if (lower.mf === upper.mf) return fcLower;
            const t = (clampedMf - lower.mf) / (upper.mf - lower.mf);
            return fcLower + t * (fcUpper - fcLower);
        };

        const mfChartData = [];
        for (let c = 100; c <= 700; c += 25) {
            mfChartData.push({
                cement: c,
                mf20: getInterpolatedFc(c, 2.0),
                mf25: getInterpolatedFc(c, 2.5),
                mf30: getInterpolatedFc(c, 3.0),
                mf35: getInterpolatedFc(c, 3.5),
                userMf: getInterpolatedFc(c, finenessModulus)
            });
        }
        
        const cementM3 = yieldVol > 0 ? actualCement * (1000 / yieldVol) : 0;

        return {
            kpis: {
                wcRatio: parseFloat(wcRatio.toFixed(2)),
                fc7: parseFloat(fc7.toFixed(1)),
                fc14: parseFloat(fc14.toFixed(1)),
                fc28: parseFloat(fc28.toFixed(1)),
                currentStrength: parseFloat(currentStrength.toFixed(1)),
                yieldVol: parseFloat(yieldVol.toFixed(1)),
                area10mm: parseFloat(area10mm.toFixed(1)),
                area15mm: parseFloat(area15mm.toFixed(1)),
                cementM3: parseFloat(cementM3.toFixed(1))
            },
            chartData: data,
            acCurveData: acCurveData,
            mfChartData: mfChartData,
            feedback: msg,
            usageRecommendation
        };
    }, [actualCement, actualWater, actualSand, selectedDay, finenessModulus]);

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
                        <button type="button"
                            onClick={() => window.print()}
                            className="flex items-center gap-2 px-4 py-2 whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-sm transition-all"
                        >
                            <PrinterIcon />
                            Imprimir Reporte
                        </button>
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
                                {mode === 'lab' && (
                                    <CampoNumero id="modulo-finura" etiqueta="Módulo de Finura (Arena)" valor={finenessModulus} alCambiar={setFinenessModulus}
                                        min={2} max={3.5} paso="0.1" claseEtiqueta={ETIQUETA} claseCampo={CAMPO} />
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
                                        {chartView === 'evolution' ? 'Evolución de la Resistencia' : (chartView === 'acCurve' ? 'Comparativa vs Curva Teórica A/C' : 'Contenido de Cemento vs MF')}
                                    </h3>
                                    <p className="text-sm text-slate-500">
                                        {chartView === 'evolution' ? 'Curva de hidratación con franja normativa (Tipo II)' : (chartView === 'acCurve' ? 'Basado en la Ley de Abrams de mezclas de concreto/mortero' : 'Basado en nomogramas del IMCYC (Flujo 102%-130%)')}
                                    </p>
                                </div>
                                <div className="flex bg-slate-100 rounded-lg p-1" role="group" aria-label="Gráfica a mostrar">
                                    <button type="button" aria-pressed={chartView === 'evolution'} onClick={() => setChartView('evolution')} className={`px-3 py-1 rounded text-xs font-bold transition-all ${chartView === 'evolution' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Tiempo</button>
                                    <button type="button" aria-pressed={chartView === 'acCurve'} onClick={() => setChartView('acCurve')} className={`px-3 py-1 rounded text-xs font-bold transition-all ${chartView === 'acCurve' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Curva A/C</button>
                                    <button type="button" aria-pressed={chartView === 'mf'} onClick={() => setChartView('mf')} className={`px-3 py-1 rounded text-xs font-bold transition-all ${chartView === 'mf' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>MF</button>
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
                                        <LineChart data={mfChartData} margin={{ top: 10, right: 30, left: 25, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#d9dada" />
                                            <XAxis dataKey="cement" type="number" domain={[100, 700]} tickCount={13} tick={{ fill: '#5e5f61', fontSize: 13, fontWeight: 500 }} tickLine={false} axisLine={{ stroke: '#c0c1c2' }} label={{ value: 'Contenido de Cemento (kg/m³)', position: 'insideBottom', offset: -15, fill: '#5e5f61', fontSize: 13 }} dy={10}/>
                                            <YAxis tick={{ fill: '#5e5f61', fontSize: 13, fontWeight: 500 }} tickLine={false} axisLine={{ stroke: '#c0c1c2' }} label={{ value: 'Resistencia a 28 días (kgf/cm²)', angle: -90, position: 'insideLeft', fill: '#5e5f61', fontSize: 13, style: { textAnchor: 'middle' } }} dx={-10} domain={[0, 400]}/>
                                            
                                            <Tooltip cursor={{strokeDasharray: '3 3'}} content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    return (
                                                        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-xl">
                                                            <p className="font-semibold text-slate-800 mb-1">Cemento: {payload[0].payload.cement} kg/m³</p>
                                                            <p className="text-slate-500 text-sm">MF {finenessModulus}: <span className="font-bold text-indigo-600">{Math.round(payload.find(p=>p.dataKey==='userMf')?.value || 0)} kgf/cm²</span></p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }} />
                                            
                                            <Legend verticalAlign="top" height={36} iconType="plainline" wrapperStyle={{ fontSize: '12px', fontWeight: 600, color: '#434244' }}/>

                                            {/* Curvas base de referencia en tonos de gris */}
                                            <Line type="monotone" dataKey="mf20" name="MF 2.0" stroke="#c0c1c2" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                                            <Line type="monotone" dataKey="mf25" name="MF 2.5" stroke="#999b9d" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                                            <Line type="monotone" dataKey="mf30" name="MF 3.0" stroke="#5e5f61" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                                            <Line type="monotone" dataKey="mf35" name="MF 3.5" stroke="#434244" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                                            
                                            {/* Curva interpolada según el MF ingresado por el usuario */}
                                            <Line 
                                                type="monotone" 
                                                dataKey="userMf" 
                                                name={`Tu Arena (MF ${finenessModulus})`} 
                                                stroke={[2.0, 2.5, 3.0, 3.5].includes(finenessModulus) ? "#183262" : "#CC2229"} 
                                                strokeWidth={2.5} 
                                                dot={false} 
                                                strokeDasharray={[2.0, 2.5, 3.0, 3.5].includes(finenessModulus) ? "" : "5 5"} 
                                                animationDuration={500}
                                            />
                                            
                                            {/* Punto exacto de la mezcla del usuario (Kg/m3 vs f'c) */}
                                            <ReferenceDot 
                                                x={kpis.cementM3} 
                                                y={kpis.fc28} 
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
