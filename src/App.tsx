import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useState, useCallback } from 'react';
import { Calculator as CalcIcon, History as HistoryIcon, Settings as SettingsIcon, Trash2, X, ChevronLeft, Copy, Check } from 'lucide-react';
import { evaluate } from 'mathjs';
import { CRTOverlay } from './components/CRTOverlay';
import { GlitchButton } from './components/GlitchButton';
import { GlitchText } from './components/GlitchText';
import { Calculation, AppSettings, View } from './types';

const INITIAL_SETTINGS: AppSettings = {
  glitchIntensity: 50,
  crtEffect: true,
  noiseEffect: true,
  soundEnabled: true,
};

export default function App() {
  const [view, setView] = useState<View>('calculate');
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<Calculation[]>([]);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load state from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('neural_calc_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedSettings = localStorage.getItem('neural_calc_settings');
    if (savedSettings) setSettings(JSON.parse(savedSettings));
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('neural_calc_history', JSON.stringify(history));
  }, [history]);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('neural_calc_settings', JSON.stringify(settings));
  }, [settings]);

  const handleCalculate = useCallback(() => {
    if (!expression) return;
    try {
      const calculatedResult = evaluate(expression).toString();
      setResult(calculatedResult);
      setError(null);

      const newCalculation: Calculation = {
        id: Math.random().toString(36).substring(2, 9),
        expression,
        result: calculatedResult,
        timestamp: Date.now(),
      };

      setHistory(prev => [newCalculation, ...prev].slice(0, 50));
    } catch (err) {
      console.error(err);
      setError('MALFUNCTION: INVALID_EXPRESSION');
      setResult(null);
    }
  }, [expression]);

  const handleKeyPress = (key: string) => {
    setError(null);
    if (key === 'C') {
      setExpression('');
      setResult(null);
    } else if (key === '=') {
      handleCalculate();
    } else if (key === 'DEL') {
      setExpression(prev => prev.slice(0, -1));
    } else {
      setExpression(prev => prev + key);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="relative min-h-screen bg-bento-bg overflow-hidden flex flex-col font-sans p-4 sm:p-8">
      {settings.crtEffect && <CRTOverlay />}

      {/* Bento Grid Container */}
      <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-[300px_1fr_300px] gap-6 overflow-hidden">
        
        {/* Sidebar: History (Left in Desktop, Hidden/Modal in Mobile if desired, but we'll show simplified) */}
        <aside className="hidden lg:flex flex-col gap-6 overflow-hidden">
          <div className="bento-card flex-1">
            <span className="tag">Calculation History</span>
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
              {history.length === 0 ? (
                <div className="h-full flex items-center justify-center text-bento-muted text-xs italic">
                  NO_RECORDS_FOUND
                </div>
              ) : (
                history.map((calc) => (
                  <div key={calc.id} className="border-b border-bento-border pb-4 last:border-0">
                    <div className="text-[10px] text-bento-muted mb-1">
                      {new Date(calc.timestamp).toLocaleTimeString()}
                    </div>
                    <div className="text-sm truncate mb-1">{calc.expression}</div>
                    <div className="text-lg font-bold text-bento-accent">{calc.result}</div>
                  </div>
                ))
              )}
            </div>
            <button 
              onClick={clearHistory}
              className="mt-4 text-[11px] text-bento-muted hover:text-bento-accent transition-colors text-left"
            >
              Clear all history &rarr;
            </button>
          </div>
        </aside>

        {/* Center: Main Calculator */}
        <main className="flex flex-col gap-6 overflow-hidden z-10">
          {/* Display Card */}
          <div className="bento-card bg-gradient-to-br from-bento-card to-bento-bg h-64 justify-end">
            <span className="tag">Main Display</span>
            <div className="text-right">
              <div className="text-2xl text-bento-muted mb-2 font-mono h-8 overflow-hidden">
                {expression || '0'}
              </div>
              <motion.div 
                key={result}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-6xl sm:text-8xl font-light tracking-tighter"
              >
                {result || '0'}
                <span className="inline-block w-1.5 h-12 sm:h-16 bg-bento-accent ml-2 animate-pulse align-middle" />
              </motion.div>
            </div>
          </div>

          {/* Keypad Card */}
          <div className="bento-card flex-1 p-8">
            <div className="grid grid-cols-4 gap-4 h-full">
              {['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', 'DEL', '='].map((btn) => (
                <GlitchButton 
                  key={btn}
                  onClick={() => handleKeyPress(btn)}
                  className={`flex-1 min-h-[60px] ${btn === '0' ? 'col-span-1' : ''} ${btn === '=' ? 'bg-bento-accent' : ''}`}
                >
                  {btn}
                </GlitchButton>
              ))}
            </div>
          </div>
        </main>

        {/* Right Sidebar: Extra Tools */}
        <aside className="hidden lg:flex flex-col gap-6">
          {/* Unit Converter Mock */}
          <div className="bento-card">
            <span className="tag">Unit Converter</span>
            <div className="space-y-4">
              <div>
                <div className="text-[10px] text-bento-muted">USD</div>
                <div className="text-2xl font-semibold">$1,240.22</div>
              </div>
              <div className="w-8 h-px bg-bento-border" />
              <div>
                <div className="text-[10px] text-bento-muted">EUR</div>
                <div className="text-2xl font-semibold text-bento-secondary">€1,142.10</div>
              </div>
            </div>
          </div>

          {/* Settings / Config */}
          <div className="bento-card flex-1">
            <span className="tag">Scientific Mode</span>
            <div className="grid grid-cols-2 gap-3">
              {['sin', 'cos', 'tan', 'log', '√', 'π', 'e', 'x²'].map(func => (
                <button 
                  key={func} 
                  onClick={() => {
                    if (func === 'π') setExpression(prev => prev + 'pi');
                    else if (func === 'e') setExpression(prev => prev + 'e');
                    else if (func === '√') setExpression(prev => prev + 'sqrt(');
                    else if (func === 'x²') setExpression(prev => prev + '^2');
                    else setExpression(prev => prev + func + '(');
                  }}
                  className="p-3 border border-bento-border rounded-xl text-center text-sm font-semibold hover:bg-bento-accent hover:text-bento-bg transition-all"
                >
                  {func}
                </button>
              ))}
            </div>
            
            <div className="mt-auto pt-6 border-t border-bento-border">
              <span className="tag">System Config</span>
              <div className="flex justify-between items-center text-xs">
                <span>CRT_MODE</span>
                <input 
                  type="checkbox" 
                  checked={settings.crtEffect}
                  onChange={(e) => setSettings(s => ({ ...s, crtEffect: e.target.checked }))}
                  className="accent-bento-accent"
                />
              </div>
            </div>
          </div>

          {/* Quick Action */}
          <div className="bento-card bg-bento-accent !text-bento-bg">
            <span className="tag !text-bento-bg opacity-60">Quick Action</span>
            <div className="text-lg font-bold">EXPORT_SESSION</div>
          </div>
        </aside>

        {/* Footer info (Mobile & Desktop) */}
        <div className="lg:col-span-3 flex justify-between items-center px-4 py-2 opacity-40 text-[10px] tracking-[0.2em]">
          <div>NUMERA OS v4.2</div>
          <div className="hidden sm:block">SYSTEM SECURE • PRECISION CALCULATION ACTIVE</div>
        </div>
      </div>
    </div>
  );
}
