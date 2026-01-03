'use client';

import { useState, useMemo } from 'react';

type UnitType = 'length' | 'force' | 'pressure' | 'torque';

interface ConversionGroup {
  type: UnitType;
  label: string;
  units: {
    name: string;
    toBase: (value: number) => number;
    fromBase: (value: number) => number;
  }[];
}

const conversionGroups: ConversionGroup[] = [
  {
    type: 'length',
    label: 'Length',
    units: [
      {
        name: 'mm',
        toBase: (v) => v / 1000,
        fromBase: (v) => v * 1000,
      },
      {
        name: 'm',
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        name: 'inch',
        toBase: (v) => v * 0.0254,
        fromBase: (v) => v / 0.0254,
      },
      {
        name: 'ft',
        toBase: (v) => v * 0.3048,
        fromBase: (v) => v / 0.3048,
      },
    ],
  },
  {
    type: 'force',
    label: 'Force',
    units: [
      {
        name: 'N',
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        name: 'kgf',
        toBase: (v) => v * 9.80665,
        fromBase: (v) => v / 9.80665,
      },
      {
        name: 'lbf',
        toBase: (v) => v * 4.44822,
        fromBase: (v) => v / 4.44822,
      },
    ],
  },
  {
    type: 'pressure',
    label: 'Pressure',
    units: [
      {
        name: 'Bar',
        toBase: (v) => v * 100000,
        fromBase: (v) => v / 100000,
      },
      {
        name: 'Psi',
        toBase: (v) => v * 6894.76,
        fromBase: (v) => v / 6894.76,
      },
      {
        name: 'MPa',
        toBase: (v) => v * 1000000,
        fromBase: (v) => v / 1000000,
      },
      {
        name: 'Pa',
        toBase: (v) => v,
        fromBase: (v) => v,
      },
    ],
  },
  {
    type: 'torque',
    label: 'Torque',
    units: [
      {
        name: 'Nm',
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        name: 'kgf-m',
        toBase: (v) => v * 9.80665,
        fromBase: (v) => v / 9.80665,
      },
      {
        name: 'lbf-ft',
        toBase: (v) => v * 1.35582,
        fromBase: (v) => v / 1.35582,
      },
    ],
  },
];

export default function UnitConverter() {
  const [values, setValues] = useState<Record<string, string>>({});

  const handleValueChange = (
    groupType: UnitType,
    unitName: string,
    value: string
  ) => {
    const group = conversionGroups.find((g) => g.type === groupType);
    if (!group) return;

    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      // Clear all values in this group
      const newValues = { ...values };
      group.units.forEach((unit) => {
        delete newValues[`${groupType}-${unit.name}`];
      });
      setValues(newValues);
      return;
    }

    const unit = group.units.find((u) => u.name === unitName);
    if (!unit) return;

    const baseValue = unit.toBase(numValue);
    const newValues = { ...values };

    group.units.forEach((u) => {
      if (u.name !== unitName) {
        const converted = u.fromBase(baseValue);
        newValues[`${groupType}-${u.name}`] = converted.toFixed(6).replace(/\.?0+$/, '');
      } else {
        newValues[`${groupType}-${u.name}`] = value;
      }
    });

    setValues(newValues);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 shadow-xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-blue-400 mb-2">
          Unit Converter
        </h2>
        <p className="text-slate-400 text-sm">
          Bi-directional unit conversion for engineering calculations
        </p>
      </div>

      <div className="space-y-8">
        {conversionGroups.map((group) => (
          <div
            key={group.type}
            className="bg-slate-900/50 rounded-lg border border-slate-600 p-6"
          >
            <h3 className="text-lg font-semibold text-blue-400 mb-4">
              {group.label}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.units.map((unit) => {
                const key = `${group.type}-${unit.name}`;
                const value = values[key] || '';

                return (
                  <div key={unit.name} className="space-y-2">
                    <label className="block text-sm font-medium text-slate-300">
                      {unit.name}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={value}
                        onChange={(e) =>
                          handleValueChange(group.type, unit.name, e.target.value)
                        }
                        step="0.000001"
                        className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        placeholder="0"
                      />
                      {value && (
                        <button
                          onClick={() => copyToClipboard(value)}
                          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium"
                          title="Copy"
                        >
                          📋
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-slate-900/30 rounded-lg border border-slate-700">
        <p className="text-sm text-slate-400">
          💡 <strong>Tip:</strong> Enter a value in any unit field to automatically
          convert to all other units in that category. Changes update in real-time.
        </p>
      </div>
    </div>
  );
}


