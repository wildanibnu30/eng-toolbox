'use client';

import { useState, useMemo } from 'react';
import iso286Data from '@/data/iso286-tolerance.json';
import { formatForCAD, formatToleranceForCAD, copyToClipboard } from '@/utils/cadExport';

type HoleClass = 'H7' | 'H8' | 'H9';
type ShaftClass = 'g6' | 'f7' | 'd9' | 'h6';

export default function ToleranceVisualizer() {
    const [nominalSize, setNominalSize] = useState<string>('50');
    const [holeClass, setHoleClass] = useState<HoleClass>('H7');
    const [shaftClass, setShaftClass] = useState<ShaftClass>('g6');
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const fitData = useMemo(() => {
        const size = parseFloat(nominalSize);
        if (isNaN(size) || size <= 0 || size > 500) return null;

        const range = iso286Data.basicSizes.find(r => size >= r.min && size < r.max);
        if (!range) return null;

        const holeDev = iso286Data.holeBasis[holeClass][range.tolerance as keyof typeof iso286Data.holeBasis['H7']];
        const shaftDev = iso286Data.shaftBasis[shaftClass][range.tolerance as keyof typeof iso286Data.shaftBasis['g6']];

        if (!holeDev || !shaftDev) return null;

        const maxClearance = holeDev.upper - shaftDev.lower;
        const minClearance = holeDev.lower - shaftDev.upper;

        let fitType: 'Clearance' | 'Transition' | 'Interference' = 'Clearance';
        let color = '#10b981'; // Green

        if (minClearance < 0 && maxClearance > 0) {
            fitType = 'Transition';
            color = '#f59e0b'; // Yellow (Amber)
        } else if (maxClearance <= 0) {
            fitType = 'Interference';
            color = '#ef4444'; // Red
        }

        return {
            hole: holeDev,
            shaft: shaftDev,
            maxClearance,
            minClearance,
            fitType,
            color,
            nominal: size
        };
    }, [nominalSize, holeClass, shaftClass]);

    const handleCopy = async (nominal: number, dev: number, field: string) => {
        const text = formatToleranceForCAD(nominal, dev);
        const success = await copyToClipboard(text);
        if (success) {
            setCopiedField(field);
            setTimeout(() => setCopiedField(null), 2000);
        }
    };

    // SVG Scaling
    const scale = 2000; // 1 unit = 2000 pixels for detail
    const svgHeight = 240;
    const zeroLineY = svgHeight / 2;

    return (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 shadow-xl">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-blue-400 mb-2">
                    Tolerance Visualizer
                </h2>
                <p className="text-slate-400 text-sm">
                    Dynamic SVG rendering of Hole & Shaft Fits
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                        Nominal Size (mm)
                    </label>
                    <input
                        type="number"
                        value={nominalSize}
                        onChange={(e) => setNominalSize(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        placeholder="e.g., 50"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                        Hole Basis
                    </label>
                    <select
                        value={holeClass}
                        onChange={(e) => setHoleClass(e.target.value as HoleClass)}
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {Object.keys(iso286Data.holeBasis).map(k => (
                            <option key={k} value={k}>{k}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                        Shaft Basis
                    </label>
                    <select
                        value={shaftClass}
                        onChange={(e) => setShaftClass(e.target.value as ShaftClass)}
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {Object.keys(iso286Data.shaftBasis).map(k => (
                            <option key={k} value={k}>{k}</option>
                        ))}
                    </select>
                </div>
            </div>

            {fitData && (
                <div className="space-y-8">
                    {/* SVG Visualizer */}
                    <div className="bg-slate-900 rounded-xl p-8 border border-slate-700 overflow-hidden relative">
                        <div className="absolute top-4 right-4 px-3 py-1 bg-slate-800 border border-slate-700 rounded-full">
                            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 mr-2">Fit Type:</span>
                            <span className="text-sm font-bold" style={{ color: fitData.color }}>{fitData.fitType}</span>
                        </div>

                        <svg width="100%" height={svgHeight} viewBox={`0 0 600 ${svgHeight}`} className="w-full">
                            {/* Zero Line */}
                            <line x1="0" y1={zeroLineY} x2="600" y2={zeroLineY} stroke="#475569" strokeWidth="1" strokeDasharray="4 4" />
                            <text x="10" y={zeroLineY - 5} fill="#94a3b8" fontSize="12" className="font-mono">Zero Line (Nominal)</text>

                            {/* Hole Bar */}
                            <rect
                                x="150"
                                y={zeroLineY - (fitData.hole.upper * scale)}
                                width="120"
                                height={(fitData.hole.upper - fitData.hole.lower) * scale}
                                fill="#3b82f6"
                                fillOpacity="0.4"
                                stroke="#3b82f6"
                                strokeWidth="2"
                            />
                            <text x="210" y={zeroLineY + 20} textAnchor="middle" fill="#3b82f6" fontWeight="bold">HOLE ({holeClass})</text>
                            <text x="145" y={zeroLineY - (fitData.hole.upper * scale)} textAnchor="end" fill="#94a3b8" fontSize="10">+{fitData.hole.upper.toFixed(3)}</text>
                            <text x="145" y={zeroLineY - (fitData.hole.lower * scale)} textAnchor="end" fill="#94a3b8" fontSize="10">+{fitData.hole.lower.toFixed(3)}</text>

                            {/* Shaft Bar */}
                            <rect
                                x="330"
                                y={zeroLineY - (fitData.shaft.upper * scale)}
                                width="120"
                                height={(fitData.shaft.upper - fitData.shaft.lower) * scale}
                                fill="#f43f5e"
                                fillOpacity="0.4"
                                stroke="#f43f5e"
                                strokeWidth="2"
                            />
                            <text x="390" y={zeroLineY + 20} textAnchor="middle" fill="#f43f5e" fontWeight="bold">SHAFT ({shaftClass})</text>
                            <text x="455" y={zeroLineY - (fitData.shaft.upper * scale)} textAnchor="start" fill="#94a3b8" fontSize="10">{fitData.shaft.upper >= 0 ? '+' : ''}{fitData.shaft.upper.toFixed(3)}</text>
                            <text x="455" y={zeroLineY - (fitData.shaft.lower * scale)} textAnchor="start" fill="#94a3b8" fontSize="10">{fitData.shaft.lower >= 0 ? '+' : ''}{fitData.shaft.lower.toFixed(3)}</text>

                            {/* Fit Annotation */}
                            <path
                                d={`M 270 ${zeroLineY - (fitData.hole.lower * scale)} L 330 ${zeroLineY - (fitData.shaft.upper * scale)}`}
                                stroke={fitData.color}
                                strokeWidth="1"
                                strokeDasharray="2 2"
                            />
                        </svg>
                    </div>

                    {/* Detailed Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                            <h4 className="text-blue-400 font-bold mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                                Hole Limits
                            </h4>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400 text-sm">Upper:</span>
                                    <div className="flex gap-2 items-center">
                                        <span className="font-mono text-slate-100">{(fitData.nominal + fitData.hole.upper).toFixed(3)} mm</span>
                                        <button onClick={() => handleCopy(fitData.nominal, fitData.hole.upper, 'h-up')} className={`px-2 py-0.5 text-[10px] rounded ${copiedField === 'h-up' ? 'bg-emerald-600' : 'bg-slate-700'}`}>📐</button>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400 text-sm">Lower:</span>
                                    <div className="flex gap-2 items-center">
                                        <span className="font-mono text-slate-100">{(fitData.nominal + fitData.hole.lower).toFixed(3)} mm</span>
                                        <button onClick={() => handleCopy(fitData.nominal, fitData.hole.lower, 'h-low')} className={`px-2 py-0.5 text-[10px] rounded ${copiedField === 'h-low' ? 'bg-emerald-600' : 'bg-slate-700'}`}>📐</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                            <h4 className="text-rose-400 font-bold mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                                Shaft Limits
                            </h4>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400 text-sm">Upper:</span>
                                    <div className="flex gap-2 items-center">
                                        <span className="font-mono text-slate-100">{(fitData.nominal + fitData.shaft.upper).toFixed(3)} mm</span>
                                        <button onClick={() => handleCopy(fitData.nominal, fitData.shaft.upper, 's-up')} className={`px-2 py-0.5 text-[10px] rounded ${copiedField === 's-up' ? 'bg-emerald-600' : 'bg-slate-700'}`}>📐</button>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400 text-sm">Lower:</span>
                                    <div className="flex gap-2 items-center">
                                        <span className="font-mono text-slate-100">{(fitData.nominal + fitData.shaft.lower).toFixed(3)} mm</span>
                                        <button onClick={() => handleCopy(fitData.nominal, fitData.shaft.lower, 's-low')} className={`px-2 py-0.5 text-[10px] rounded ${copiedField === 's-low' ? 'bg-emerald-600' : 'bg-slate-700'}`}>📐</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
