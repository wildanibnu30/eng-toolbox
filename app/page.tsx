'use client';

import { useState, useEffect } from 'react';
import ToleranceCalculator from '@/components/ToleranceCalculator';
import ToleranceVisualizer from '@/components/ToleranceVisualizer';
import WeightCalculator from '@/components/WeightCalculator';
import UnitConverter from '@/components/UnitConverter';
import DrillTapChart from '@/components/DrillTapChart';
import WeldingEstimator from '@/components/WeldingEstimator';
import SheetMetalCalculator from '@/components/SheetMetalCalculator';

type TabType = 'tolerance' | 'visualizer' | 'drill-tap' | 'welding' | 'sheet-metal' | 'weight' | 'converter';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('drill-tap');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOffline, setIsOffline] = useState(false);
  const [isPwaReady, setIsPwaReady] = useState(false);

  useEffect(() => {
    // Check online status
    const updateOfflineStatus = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', updateOfflineStatus);
    window.addEventListener('offline', updateOfflineStatus);
    updateOfflineStatus();

    // Check if SW is ready (PWA Ready)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => setIsPwaReady(true));
    }

    return () => {
      window.removeEventListener('online', updateOfflineStatus);
      window.removeEventListener('offline', updateOfflineStatus);
    };
  }, []);

  const tabs = [
    { id: 'drill-tap' as TabType, label: 'Drill & Tap', icon: '🔩' },
    { id: 'welding' as TabType, label: 'Welding', icon: '👨‍🏭' },
    { id: 'sheet-metal' as TabType, label: 'Sheet Metal', icon: '📏' },
    { id: 'visualizer' as TabType, label: 'Fit Visualizer', icon: '👁️' },
    { id: 'tolerance' as TabType, label: 'Tolerance Calc', icon: '📐' },
    { id: 'weight' as TabType, label: 'Material Weight', icon: '⚖️' },
    { id: 'converter' as TabType, label: 'Unit Converter', icon: '🔄' },
  ];

  const filteredTabs = tabs.filter(tab =>
    tab.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 md:py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                  Engineering Toolbox
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-slate-400 text-xs md:text-sm">
                    Professional Engineering Suite
                  </p>
                  {isPwaReady && (
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${isOffline ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                      }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isOffline ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                      {isOffline ? 'Offline Mode' : 'Offline Ready'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md w-full">
              <input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm"
              />
              <span className="absolute right-3 top-2.5 text-slate-400">🔍</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="border-b border-slate-700 bg-slate-800/30 sticky top-[89px] md:top-[105px] z-40 backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="flex overflow-x-auto scrollbar-hide no-scrollbar">
            {filteredTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all whitespace-nowrap border-b-2 ${activeTab === tab.id
                  ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-600'
                  }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'drill-tap' && <DrillTapChart />}
          {activeTab === 'welding' && <WeldingEstimator />}
          {activeTab === 'sheet-metal' && <SheetMetalCalculator />}
          {activeTab === 'visualizer' && <ToleranceVisualizer />}
          {activeTab === 'tolerance' && <ToleranceCalculator />}
          {activeTab === 'weight' && <WeightCalculator />}
          {activeTab === 'converter' && <UnitConverter />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-800/30 mt-12">
        <div className="container mx-auto px-4 py-8 text-center text-slate-500 text-sm">
          <p>© 2026 Engineering Toolbox - Engineering Calculator Suite</p>
          <div className="flex justify-center gap-4 mt-2">
            <span>ISO 286-1</span>
            <span className="text-slate-700">|</span>
            <span>ANSI/UTS</span>
            <span className="text-slate-700">|</span>
            <span>Offline Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}


