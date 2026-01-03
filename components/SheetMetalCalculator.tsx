'use client';

import { useState, useMemo } from 'react';
import { formatForCAD, copyToClipboard } from '@/utils/cadExport';

export default function SheetMetalCalculator() {
    const [radius, setRadius] = useState<string>('2');
    const [thickness, setThickness] = useState<string>('2');
    const [angle, setAngle] = useState<string>('90');
    const [kFactor, setKFactor] = useState<string>('0.44');
    const [legA, setLegA] = useState<string>('50');
    const [legB, setLegB] = useState<string>('50');
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const result = useMemo(() => {
        const r = parseFloat(radius);
        const t = parseFloat(thickness);
        const ang = parseFloat(angle);
        const k = parseFloat(kFactor);
        const a = parseFloat(legA);
        const b = parseFloat(legB);

        if (isNaN(r) || isNaN(t) || isNaN(ang) || isNaN(k) || r < 0 || t <= 0) return null;

        // Bend Allowance BA = (pi/180) * angle * (R + K*T)
        const ba = (Math.PI / 180) * ang * (r + k * t);

        // Developed Length L = A + B + BA
        // Note: In engineering, A and B are usually the flat lengths before the bend starts
        const totalLength = (isNaN(a) ? 0 : a) + (isNaN(b) ? 0 : b) + ba;

        return {
            bendAllowance: ba,
            totalLength,
            neutralRadius: r + (k * t)
        };
    }, [radius, thickness, angle, kFactor, legA, legB]);

    const handleCopy = async (value: number, field: string) => {
        const success = await copyToClipboard(formatForCAD(value));
        if (success) {
            setCopiedField(field);
            setTimeout(() => setCopiedField(null), 2000);
        }
    };

    return (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 shadow-xl">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-blue-400 mb-2">
                    Sheet Metal Calculator
                </h2>
                <p className="text-slate-400 text-sm">
                    Calculate Bend Allowance and Developed Length
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Bend Radius (R)
                            </label>
                            <input
                                type="number"
                                value={radius}
                                onChange={(e) => setRadius(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Thickness (T)
                            </label>
                            <input
                                type="number"
                                value={thickness}
                                onChange={(e) => setThickness(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Bend Angle (°)
                            </label>
                            <input
                                type="number"
                                value={angle}
                                onChange={(e) => setAngle(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                K-Factor
                            </label>
                            <input
                                type="number"
                                value={kFactor}
                                onChange={(e) => setKFactor(e.target.value)}
                                step="0.01"
                                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Default: 0.44 (Steel)</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-700">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Flat Leg A (mm)
                            </label>
                            <input
                                type="number"
                                value={legA}
                                onChange={(e) => setLegA(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Flat Leg B (mm)
                            </label>
                            <input
                                type="number"
                                value={legB}
                                onChange={(e) => setLegB(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    {/* SVG Diagram */}
                    <div className="bg-slate-900/50 rounded-lg border border-slate-600 p-4 flex items-center justify-center min-h-[160px]">
                        <svg width="200" height="120" viewBox="0 0 200 120">
                            {/* Leg A */}
                            <line x1="20" y1="100" x2="80" y2="100" stroke="currentColor" strokeWidth="4" className="text-slate-500" />
                            {/* Leg B */}
                            <line x1="100" y1="20" x2="100" y2="80" stroke="currentColor" strokeWidth="4" className="text-slate-500" />
                            {/* Bend Arc */}
                            <path d="M 80 100 Q 100 100 100 80" fill="none" stroke="currentColor" strokeWidth="4" className="text-blue-500" />
                            {/* Labels */}
                            <text x="50" y="115" textAnchor="middle" fontSize="10" fill="gray">Leg A</text>
                            <text x="115" y="50" textAnchor="start" fontSize="10" fill="gray">Leg B</text>
                            <text x="110" y="100" textAnchor="start" fontSize="10" fill="#3b82f6">BA</text>
                        </svg>
                    </div>

                    {result && (
                        <div className="space-y-3">
                            <div className="bg-slate-900/80 rounded-lg p-4 border border-blue-500/30">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Bend Allowance (BA)</span>
                                    <button
                                        onClick={() => handleCopy(result.bendAllowance, 'ba')}
                                        className={`text-[10px] px-2 py-0.5 rounded transition-all ${copiedField === 'ba' ? 'bg-emerald-600' : 'bg-slate-700 hover:bg-slate-600'
                                            }`}
                                    >
                                        {copiedField === 'ba' ? 'Copied' : 'Copy for CAD'}
                                    </button>
                                </div>
                                <div className="text-2xl font-bold font-mono text-blue-400">
                                    {result.bendAllowance.toFixed(4)} <span className="text-sm font-normal">mm</span>
                                </div>
                            </div>

                            <div className="bg-slate-900/80 rounded-lg p-4 border border-emerald-500/30">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Total Flat Length (L)</span>
                                    <button
                                        onClick={() => handleCopy(result.totalLength, 'l')}
                                        className={`text-[10px] px-2 py-0.5 rounded transition-all ${copiedField === 'l' ? 'bg-emerald-600' : 'bg-slate-700 hover:bg-slate-600'
                                            }`}
                                    >
                                        {copiedField === 'l' ? 'Copied' : 'Copy for CAD'}
                                    </button>
                                </div>
                                <div className="text-2xl font-bold font-mono text-emerald-400">
                                    {result.totalLength.toFixed(4)} <span className="text-sm font-normal">mm</span>
                                </div>
                            </div>

                            <p className="text-[10px] text-slate-500 text-center italic">
                                Formula: BA = (π/180) × Angle × (R + K×T)
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
