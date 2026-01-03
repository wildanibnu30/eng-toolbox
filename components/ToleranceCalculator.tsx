'use client';

import { useState, useMemo } from 'react';
import iso286Data from '@/data/iso286-tolerance.json';
import { formatToleranceForCAD, copyToClipboard as copyToClipboardUtil } from '@/utils/cadExport';

type FitClass = 'H7' | 'H8' | 'H9' | 'g6' | 'f7' | 'd9' | 'h6';
type FitType = 'Hole' | 'Shaft';

interface ToleranceResult {
  upperLimit: number;
  lowerLimit: number;
  upperDeviation: number;
  lowerDeviation: number;
  mean: number;
  fitType?: string;
}

export default function ToleranceCalculator() {
  const [nominalSize, setNominalSize] = useState<string>('50');
  const [fitClass, setFitClass] = useState<FitClass>('H7');
  const [fitType, setFitType] = useState<FitType>('Hole');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const toleranceResult = useMemo<ToleranceResult | null>(() => {
    const size = parseFloat(nominalSize);
    if (isNaN(size) || size <= 0 || size > 500) return null;

    // Find the appropriate tolerance range
    const range = iso286Data.basicSizes.find(
      (r) => size >= r.min && size < r.max
    );
    if (!range) return null;

    // Get tolerance data based on fit type
    const toleranceData =
      fitType === 'Hole'
        ? iso286Data.holeBasis[fitClass as keyof typeof iso286Data.holeBasis]
        : iso286Data.shaftBasis[fitClass as keyof typeof iso286Data.shaftBasis];

    if (!toleranceData) return null;

    const deviations = (toleranceData as any)[range.tolerance];

    if (!deviations) return null;

    const upperLimit = size + deviations.upper;
    const lowerLimit = size + deviations.lower;
    const mean = (upperLimit + lowerLimit) / 2;

    // Determine fit type (simplified)
    let fitTypeDescription = 'Clearance';
    if (deviations.upper < 0 && deviations.lower < 0) {
      fitTypeDescription = 'Interference';
    } else if (deviations.upper > 0 && deviations.lower < 0) {
      fitTypeDescription = 'Transition';
    }

    return {
      upperLimit,
      lowerLimit,
      upperDeviation: deviations.upper,
      lowerDeviation: deviations.lower,
      mean,
      fitType: fitTypeDescription,
    };
  }, [nominalSize, fitClass, fitType]);

  const handleCopyForCAD = async (dev: number, field: string) => {
    const nominal = parseFloat(nominalSize);
    const text = formatToleranceForCAD(nominal, dev);
    const success = await copyToClipboardUtil(text);
    if (success) {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const holeClasses: FitClass[] = ['H7', 'H8', 'H9'];
  const shaftClasses: FitClass[] = ['g6', 'f7', 'd9', 'h6'];

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 shadow-xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-blue-400 mb-2">
          Tolerance & Fits (ISO 286-1)
        </h2>
        <p className="text-slate-400 text-sm">
          Calculate limits for standard tolerance classes
        </p>
      </div>

      <div className="space-y-6">
        {/* Input Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Nominal Size (mm)
            </label>
            <input
              type="number"
              value={nominalSize}
              onChange={(e) => setNominalSize(e.target.value)}
              min="0"
              max="500"
              step="0.01"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 50"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Type
              </label>
              <select
                value={fitType}
                onChange={(e) => {
                  setFitType(e.target.value as FitType);
                  if (e.target.value === 'Hole') setFitClass('H7');
                  else setFitClass('g6');
                }}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Hole">Hole</option>
                <option value="Shaft">Shaft</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Class
              </label>
              <select
                value={fitClass}
                onChange={(e) => setFitClass(e.target.value as FitClass)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {(fitType === 'Hole' ? holeClasses : shaftClasses).map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {toleranceResult && (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-600">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-500 text-xs uppercase font-bold">Upper Limit</span>
                  <button
                    onClick={() => handleCopyForCAD(toleranceResult.upperDeviation, 'up')}
                    className={`text-[10px] px-2 py-0.5 rounded transition-all ${copiedField === 'up' ? 'bg-emerald-600' : 'bg-slate-700 hover:bg-slate-600'}`}
                  >
                    {copiedField === 'up' ? '✓' : 'Copy for CAD'}
                  </button>
                </div>
                <div className="text-xl font-bold font-mono text-blue-400">
                  {toleranceResult.upperLimit.toFixed(3)} mm
                </div>
              </div>

              <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-600">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-500 text-xs uppercase font-bold">Lower Limit</span>
                  <button
                    onClick={() => handleCopyForCAD(toleranceResult.lowerDeviation, 'low')}
                    className={`text-[10px] px-2 py-0.5 rounded transition-all ${copiedField === 'low' ? 'bg-emerald-600' : 'bg-slate-700 hover:bg-slate-600'}`}
                  >
                    {copiedField === 'low' ? '✓' : 'Copy for CAD'}
                  </button>
                </div>
                <div className="text-xl font-bold font-mono text-blue-400">
                  {toleranceResult.lowerLimit.toFixed(3)} mm
                </div>
              </div>
            </div>

            <div className="p-4 bg-blue-600/10 border border-blue-500/20 rounded-lg flex justify-between items-center">
              <div>
                <span className="text-slate-500 text-xs uppercase font-bold block">Deviation Range</span>
                <span className="font-mono text-slate-300">
                  {toleranceResult.upperDeviation >= 0 ? '+' : ''}{toleranceResult.upperDeviation.toFixed(3)} /
                  {toleranceResult.lowerDeviation >= 0 ? '+' : ''}{toleranceResult.lowerDeviation.toFixed(3)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 text-xs uppercase font-bold block">Fit</span>
                <span className="font-bold text-blue-400">{toleranceResult.fitType}</span>
              </div>
            </div>
          </div>
        )}

        {!toleranceResult && (
          <div className="text-center py-8 text-slate-500">
            Enter a valid nominal size (0-500 mm) to calculate tolerance
          </div>
        )}
      </div>
    </div>
  );
}

