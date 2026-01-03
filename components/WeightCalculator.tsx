'use client';

import { useState, useMemo } from 'react';
import materialsData from '@/data/materials.json';

export default function WeightCalculator() {
  const [length, setLength] = useState<string>('');
  const [width, setWidth] = useState<string>('');
  const [thickness, setThickness] = useState<string>('');
  const [volume, setVolume] = useState<string>('');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('Steel (Carbon)');
  const [useVolume, setUseVolume] = useState<boolean>(false);

  const weightResult = useMemo(() => {
    const material = materialsData.materials.find((m) => m.name === selectedMaterial);
    if (!material) return null;

    let volumeValue = 0;

    if (useVolume) {
      const vol = parseFloat(volume);
      if (isNaN(vol) || vol <= 0) return null;
      volumeValue = vol; // Assume input is in m³
    } else {
      const l = parseFloat(length);
      const w = parseFloat(width);
      const t = parseFloat(thickness);

      if (isNaN(l) || isNaN(w) || isNaN(t) || l <= 0 || w <= 0 || t <= 0) {
        return null;
      }

      // Convert mm to m
      volumeValue = (l * w * t) / 1e9; // mm³ to m³
    }

    const mass = volumeValue * material.density; // kg
    return { mass, volume: volumeValue };
  }, [length, width, thickness, volume, selectedMaterial, useVolume]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 shadow-xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-blue-400 mb-2">
          Material Weight Calculator
        </h2>
        <p className="text-slate-400 text-sm">
          Calculate material weight from dimensions or volume
        </p>
      </div>

      <div className="space-y-6">
        {/* Input Mode Toggle */}
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={!useVolume}
              onChange={() => setUseVolume(false)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-slate-300">Dimensions (L × W × T)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={useVolume}
              onChange={() => setUseVolume(true)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-slate-300">Volume</span>
          </label>
        </div>

        {/* Material Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Material
          </label>
          <select
            value={selectedMaterial}
            onChange={(e) => setSelectedMaterial(e.target.value)}
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {materialsData.materials.map((material) => (
              <option key={material.name} value={material.name}>
                {material.name} ({material.density} {material.unit})
              </option>
            ))}
          </select>
        </div>

        {/* Input Fields */}
        {useVolume ? (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Volume (m³)
            </label>
            <input
              type="number"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              min="0"
              step="0.000001"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 0.001"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Length (mm)
              </label>
              <input
                type="number"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                min="0"
                step="0.01"
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Width (mm)
              </label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                min="0"
                step="0.01"
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Thickness (mm)
              </label>
              <input
                type="number"
                value={thickness}
                onChange={(e) => setThickness(e.target.value)}
                min="0"
                step="0.01"
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 10"
              />
            </div>
          </div>
        )}

        {/* Results Section */}
        {weightResult && (
          <div className="mt-6 p-6 bg-slate-900/50 rounded-lg border border-slate-600">
            <h3 className="text-lg font-semibold text-blue-400 mb-4">
              Calculation Results
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                <div>
                  <span className="text-slate-400 block text-sm">Mass</span>
                  <span className="text-2xl font-bold text-blue-400 font-mono">
                    {weightResult.mass.toFixed(4)} kg
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(weightResult.mass.toFixed(4))}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium"
                >
                  Copy
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="p-3 bg-slate-800 rounded-lg">
                  <span className="text-slate-400 text-sm block">In Grams</span>
                  <span className="text-slate-100 font-mono font-semibold">
                    {(weightResult.mass * 1000).toFixed(2)} g
                  </span>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg">
                  <span className="text-slate-400 text-sm block">In Pounds</span>
                  <span className="text-slate-100 font-mono font-semibold">
                    {(weightResult.mass * 2.20462).toFixed(4)} lbs
                  </span>
                </div>
              </div>

              {!useVolume && (
                <div className="mt-4 p-3 bg-slate-800 rounded-lg">
                  <span className="text-slate-400 text-sm block">Volume</span>
                  <span className="text-slate-100 font-mono font-semibold">
                    {(weightResult.volume * 1e9).toFixed(2)} mm³
                    {' '}
                    ({weightResult.volume.toFixed(6)} m³)
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {!weightResult && (
          <div className="text-center py-8 text-slate-500">
            {useVolume
              ? 'Enter volume to calculate weight'
              : 'Enter dimensions to calculate weight'}
          </div>
        )}
      </div>
    </div>
  );
}


