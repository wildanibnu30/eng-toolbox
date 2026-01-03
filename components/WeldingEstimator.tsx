'use client';

import { useState, useMemo } from 'react';
import materialsData from '@/data/materials.json';
import { formatWeldWeightForCAD, copyToClipboard } from '@/utils/cadExport';

type WeldType = 'fillet' | 'butt';

export default function WeldingEstimator() {
    const [weldType, setWeldType] = useState<WeldType>('fillet');
    const [legSize, setLegSize] = useState<string>('5');
    const [plateThickness, setPlateThickness] = useState<string>('10');
    const [weldLength, setWeldLength] = useState<string>('1000');
    const [selectedMaterial, setSelectedMaterial] = useState<string>('Steel (Carbon)');
    const [copied, setCopied] = useState(false);

    const result = useMemo(() => {
        const lSize = parseFloat(legSize);
        const pThk = parseFloat(plateThickness);
        const length = parseFloat(weldLength);
        const material = materialsData.materials.find(m => m.name === selectedMaterial);

        if (isNaN(length) || length <= 0 || !material) return null;

        let areaSqMm = 0;
        if (weldType === 'fillet') {
            if (isNaN(lSize) || lSize <= 0) return null;
            // Area of triangle: 0.5 * base * height (leg * leg)
            areaSqMm = 0.5 * lSize * lSize;
        } else {
            if (isNaN(pThk) || pThk <= 0) return null;
            // Square butt weld simplified: Thickness * Thickness (assuming 45-deg or square prep)
            // Standard calculation for volume of V-butt is often simplified to T^2 for estimation
            // or T * T * tan(angle). Let's use a standard T^2 for square/V-butt estimation.
            areaSqMm = pThk * pThk;
        }

        const volumeCubicMm = areaSqMm * length;
        const volumeCubicM = volumeCubicMm / 1e9;
        const weightKg = volumeCubicM * material.density;

        return {
            weightKg,
            volumeCubicCm: volumeCubicMm / 1000,
            areaSqMm
        };
    }, [weldType, legSize, plateThickness, weldLength, selectedMaterial]);

    const handleCopy = async () => {
        if (!result) return;
        const success = await copyToClipboard(formatWeldWeightForCAD(result.weightKg));
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(null as any), 2000);
        }
    };

    return (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 shadow-xl">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-blue-400 mb-2">
                    Welding Estimator
                </h2>
                <p className="text-slate-400 text-sm">
                    Estimate weld metal weight for Fillet and Butt joints
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    {/* Weld Type */}
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            Joint Type
                        </label>
                        <div className="flex gap-2 p-1 bg-slate-900/50 rounded-lg">
                            <button
                                onClick={() => setWeldType('fillet')}
                                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${weldType === 'fillet'
                                    ? 'bg-blue-600 text-white shadow-lg'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                                    }`}
                            >
                                Fillet Weld
                            </button>
                            <button
                                onClick={() => setWeldType('butt')}
                                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${weldType === 'butt'
                                    ? 'bg-blue-600 text-white shadow-lg'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                                    }`}
                            >
                                Butt Weld
                            </button>
                        </div>
                    </div>

                    {/* Material */}
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            Material (Density)
                        </label>
                        <select
                            value={selectedMaterial}
                            onChange={(e) => setSelectedMaterial(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {materialsData.materials.map((m) => (
                                <option key={m.name} value={m.name}>
                                    {m.name} ({m.density} kg/m³)
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Dynamic Input */}
                    {weldType === 'fillet' ? (
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Leg Size (mm)
                            </label>
                            <input
                                type="number"
                                value={legSize}
                                onChange={(e) => setLegSize(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                                placeholder="Leg size (z)"
                            />
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Plate Thickness (mm)
                            </label>
                            <input
                                type="number"
                                value={plateThickness}
                                onChange={(e) => setPlateThickness(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                                placeholder="Thickness (t)"
                            />
                        </div>
                    )}

                    {/* Length */}
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            Total Weld Length (mm)
                        </label>
                        <input
                            type="number"
                            value={weldLength}
                            onChange={(e) => setWeldLength(e.target.value)}
                            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        />
                    </div>
                </div>

                {/* Visualization & Result */}
                <div className="flex flex-col justify-between">
                    <div className="bg-slate-900/50 rounded-lg border border-slate-600 p-4 mb-4 flex-1 flex flex-col items-center justify-center min-h-[200px]">
                        <svg width="160" height="120" viewBox="0 0 160 120" className="text-blue-500">
                            {weldType === 'fillet' ? (
                                <g>
                                    <path d="M 40 20 V 100 H 120" stroke="currentColor" strokeWidth="2" fill="none" />
                                    <path d="M 40 100 L 40 60 Q 40 60, 80 100 L 40 100" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1" />
                                    <text x="30" y="80" textAnchor="end" fontSize="10" fill="gray">z</text>
                                    <text x="80" y="115" textAnchor="middle" fontSize="10" fill="gray">z</text>
                                </g>
                            ) : (
                                <g>
                                    <rect x="20" y="40" width="50" height="40" stroke="currentColor" strokeWidth="1" fill="none" />
                                    <rect x="90" y="40" width="50" height="40" stroke="currentColor" strokeWidth="1" fill="none" />
                                    <path d="M 70 40 L 90 40 L 90 80 L 70 80 Z" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1" />
                                    <text x="10" y="65" textAnchor="middle" fontSize="10" fill="gray" transform="rotate(-90 10,65)">thickness</text>
                                </g>
                            )}
                        </svg>
                        <p className="text-xs text-slate-500 mt-4 text-center">
                            Joint Cross-Section Visualization
                        </p>
                    </div>

                    {result && (
                        <div className="bg-blue-600/20 border border-blue-500/50 rounded-lg p-6">
                            <span className="text-slate-400 text-sm block mb-1">Estimated Weld Weight</span>
                            <div className="flex items-end gap-2">
                                <span className="text-4xl font-bold text-blue-400 font-mono">
                                    {result.weightKg.toFixed(4)}
                                </span>
                                <span className="text-blue-400 font-medium pb-1">kg</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                                <div>
                                    <span className="text-slate-500 block">Section Area</span>
                                    <span className="text-slate-300 font-mono">{result.areaSqMm.toFixed(2)} mm²</span>
                                </div>
                                <div>
                                    <span className="text-slate-500 block">Total Volume</span>
                                    <span className="text-slate-300 font-mono">{result.volumeCubicCm.toFixed(2)} cm³</span>
                                </div>
                            </div>

                            <button
                                onClick={handleCopy}
                                className={`w-full mt-4 py-2 rounded-lg font-medium transition-all ${copied
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                                    }`}
                            >
                                {copied ? '✓ Copied for CAD' : 'Copy for CAD'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
