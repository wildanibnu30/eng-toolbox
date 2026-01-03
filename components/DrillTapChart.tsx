'use client';

import { useState, useMemo } from 'react';
import tapDrillData from '@/data/tap-drill-data.json';
import { formatForCAD, copyToClipboard } from '@/utils/cadExport';

type ThreadStandard = 'metric' | 'imperial';
type ClearanceFit = 'close' | 'normal';

interface MetricThread {
    size: string;
    pitch: number;
    tapDrill: number;
    clearanceClose: number;
    clearanceNormal: number;
}

interface ImperialThread {
    size: string;
    pitch: number;
    tapDrill: number;
    clearanceClose: number;
    clearanceNormal: number;
    tpi: number;
    majorDia: number;
}

export default function DrillTapChart() {
    const [standard, setStandard] = useState<ThreadStandard>('metric');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedThread, setSelectedThread] = useState<string | null>(null);
    const [clearanceFit, setClearanceFit] = useState<ClearanceFit>('normal');
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const threads = useMemo(() => {
        const data = standard === 'metric'
            ? tapDrillData.metricThreads
            : tapDrillData.imperialThreads;

        if (!searchQuery) return data;

        return data.filter(thread =>
            thread.size.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [standard, searchQuery]);

    const selectedThreadData = useMemo(() => {
        if (!selectedThread) return null;

        const data = standard === 'metric'
            ? tapDrillData.metricThreads
            : tapDrillData.imperialThreads;

        return data.find(t => t.size === selectedThread) || null;
    }, [selectedThread, standard]);

    const handleCopy = async (value: number, field: string) => {
        const formattedValue = formatForCAD(value).replace(/[()]/g, '');
        const success = await copyToClipboard(formattedValue);
        if (success) {
            setCopiedField(field);
            setTimeout(() => setCopiedField(null), 2000);
        }
    };

    const handleCopyForCAD = async (value: number, field: string) => {
        const success = await copyToClipboard(formatForCAD(value));
        if (success) {
            setCopiedField(`cad-${field}`);
            setTimeout(() => setCopiedField(null), 2000);
        }
    };

    return (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 shadow-xl">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-blue-400 mb-2">
                    Drill & Tap Chart
                </h2>
                <p className="text-slate-400 text-sm">
                    ISO Metric & Imperial (UTS) thread specifications
                </p>
            </div>

            {/* Controls */}
            <div className="space-y-4 mb-6">
                {/* Standard Toggle */}
                <div className="flex gap-2 p-1 bg-slate-900/50 rounded-lg w-fit">
                    <button
                        onClick={() => {
                            setStandard('metric');
                            setSelectedThread(null);
                        }}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${standard === 'metric'
                            ? 'bg-blue-600 text-white shadow-lg'
                            : 'text-slate-400 hover:text-white hover:bg-slate-700'
                            }`}
                    >
                        ISO Metric
                    </button>
                    <button
                        onClick={() => {
                            setStandard('imperial');
                            setSelectedThread(null);
                        }}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${standard === 'imperial'
                            ? 'bg-blue-600 text-white shadow-lg'
                            : 'text-slate-400 hover:text-white hover:bg-slate-700'
                            }`}
                    >
                        Imperial (UTS)
                    </button>
                </div>

                {/* Search */}
                <div className="relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={`Search ${standard === 'metric' ? 'M3, M10...' : '1/4", #10...'}`}
                        className="w-full px-4 py-2 pl-10 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
                </div>

                {/* Thread Selection Grid */}
                <div className="bg-slate-900/30 rounded-lg p-4 max-h-48 overflow-y-auto">
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                        {threads.map((thread) => (
                            <button
                                key={thread.size}
                                onClick={() => setSelectedThread(thread.size)}
                                className={`px-2 py-1.5 text-xs font-mono rounded transition-all ${selectedThread === thread.size
                                    ? 'bg-blue-600 text-white ring-2 ring-blue-400'
                                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                    }`}
                            >
                                {thread.size}
                            </button>
                        ))}
                    </div>
                    {threads.length === 0 && (
                        <p className="text-center text-slate-500 py-4">No threads found</p>
                    )}
                </div>
            </div>

            {/* Selected Thread Details */}
            {selectedThreadData && (
                <div className="bg-slate-900/50 rounded-lg border border-slate-600 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-blue-400">
                            {selectedThreadData.size}
                        </h3>
                        <span className="px-3 py-1 bg-slate-700 rounded-full text-xs text-slate-300">
                            {standard === 'metric' ? 'ISO Metric' : 'UTS/Imperial'}
                        </span>
                    </div>

                    {/* Clearance Fit Selection */}
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => setClearanceFit('close')}
                            className={`px-3 py-1.5 text-sm rounded transition-all ${clearanceFit === 'close'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                                }`}
                        >
                            Close Fit
                        </button>
                        <button
                            onClick={() => setClearanceFit('normal')}
                            className={`px-3 py-1.5 text-sm rounded transition-all ${clearanceFit === 'normal'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                                }`}
                        >
                            Normal Fit
                        </button>
                    </div>

                    {/* Data Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Tap Drill */}
                        <div className="bg-slate-800 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                                <div>
                                    <span className="text-slate-400 text-sm block mb-1">Tap Drill Ø</span>
                                    <span className="text-2xl font-bold font-mono text-emerald-400">
                                        {selectedThreadData.tapDrill.toFixed(2)} mm
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <button
                                        onClick={() => handleCopy(selectedThreadData.tapDrill, 'tapDrill')}
                                        className={`px-2 py-1 text-xs rounded transition-all ${copiedField === 'tapDrill'
                                            ? 'bg-green-600 text-white'
                                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                                            }`}
                                    >
                                        {copiedField === 'tapDrill' ? '✓' : 'Copy'}
                                    </button>
                                    <button
                                        onClick={() => handleCopyForCAD(selectedThreadData.tapDrill, 'tapDrill')}
                                        className={`px-2 py-1 text-xs rounded transition-all ${copiedField === 'cad-tapDrill'
                                            ? 'bg-green-600 text-white'
                                            : 'bg-orange-600 hover:bg-orange-700 text-white'
                                            }`}
                                        title="Copy for CAD"
                                    >
                                        {copiedField === 'cad-tapDrill' ? '✓' : '📐'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Clearance Hole */}
                        <div className="bg-slate-800 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                                <div>
                                    <span className="text-slate-400 text-sm block mb-1">
                                        Clearance Hole Ø ({clearanceFit === 'close' ? 'Close' : 'Normal'})
                                    </span>
                                    <span className="text-2xl font-bold font-mono text-blue-400">
                                        {(clearanceFit === 'close'
                                            ? selectedThreadData.clearanceClose
                                            : selectedThreadData.clearanceNormal
                                        ).toFixed(2)} mm
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <button
                                        onClick={() => handleCopy(
                                            clearanceFit === 'close'
                                                ? selectedThreadData.clearanceClose
                                                : selectedThreadData.clearanceNormal,
                                            'clearance'
                                        )}
                                        className={`px-2 py-1 text-xs rounded transition-all ${copiedField === 'clearance'
                                            ? 'bg-green-600 text-white'
                                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                                            }`}
                                    >
                                        {copiedField === 'clearance' ? '✓' : 'Copy'}
                                    </button>
                                    <button
                                        onClick={() => handleCopyForCAD(
                                            clearanceFit === 'close'
                                                ? selectedThreadData.clearanceClose
                                                : selectedThreadData.clearanceNormal,
                                            'clearance'
                                        )}
                                        className={`px-2 py-1 text-xs rounded transition-all ${copiedField === 'cad-clearance'
                                            ? 'bg-green-600 text-white'
                                            : 'bg-orange-600 hover:bg-orange-700 text-white'
                                            }`}
                                        title="Copy for CAD"
                                    >
                                        {copiedField === 'cad-clearance' ? '✓' : '📐'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Pitch */}
                        <div className="bg-slate-800 rounded-lg p-4">
                            <span className="text-slate-400 text-sm block mb-1">
                                {standard === 'metric' ? 'Pitch' : 'TPI'}
                            </span>
                            <span className="text-xl font-bold font-mono text-slate-100">
                                {standard === 'metric'
                                    ? `${selectedThreadData.pitch} mm`
                                    : `${(selectedThreadData as ImperialThread).tpi} TPI`
                                }
                            </span>
                        </div>

                        {/* Major Diameter (Imperial only) */}
                        {standard === 'imperial' && (
                            <div className="bg-slate-800 rounded-lg p-4">
                                <span className="text-slate-400 text-sm block mb-1">Major Ø</span>
                                <span className="text-xl font-bold font-mono text-slate-100">
                                    {(selectedThreadData as ImperialThread).majorDia.toFixed(3)} mm
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Quick Reference */}
                    <div className="mt-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                        <p className="text-xs text-slate-400">
                            💡 <strong>Tip:</strong> Click <span className="text-orange-400">📐</span> to copy in CAD format: <code className="bg-slate-700 px-1 rounded">({selectedThreadData.tapDrill.toFixed(3)} mm)</code>
                        </p>
                    </div>
                </div>
            )}

            {!selectedThreadData && (
                <div className="text-center py-12 text-slate-500">
                    <span className="text-4xl mb-4 block">🔩</span>
                    Select a thread size to view specifications
                </div>
            )}
        </div>
    );
}
