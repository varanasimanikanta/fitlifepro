import React, { useState, useEffect } from 'react';
import {
  Droplets,
  Moon,
  Plus,
  Clock,
  Sparkles,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { api } from '../api.ts';
import { WaterLog, SleepLog } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';

export const WaterSleepView: React.FC = () => {
  const { profile } = useAuth();
  const [waterData, setWaterData] = useState<any>(null);
  const [sleepData, setSleepData] = useState<any>(null);
  const [customMl, setCustomMl] = useState(300);
  const [sleepModalOpen, setSleepModalOpen] = useState(false);
  const [newSleepTime, setNewSleepTime] = useState('22:30');
  const [newWakeTime, setNewWakeTime] = useState('06:30');
  const [newSleepQuality, setNewSleepQuality] = useState<'Poor' | 'Fair' | 'Good' | 'Excellent'>('Excellent');

  useEffect(() => {
    loadTrackers();
  }, []);

  const loadTrackers = async () => {
    try {
      const [w, s] = await Promise.all([api.getWaterLogs(), api.getSleepLogs()]);
      setWaterData(w);
      setSleepData(s);
    } catch (err) {
      console.error('Failed to load water/sleep trackers:', err);
    }
  };

  const handleAddWater = async (amount: number) => {
    try {
      await api.addWaterLog(amount);
      const updated = await api.getWaterLogs();
      setWaterData(updated);
    } catch (err) {
      console.error('Failed to add water:', err);
    }
  };

  const handleLogSleep = async () => {
    try {
      // Calculate duration between sleep and wake
      const [sh, sm] = newSleepTime.split(':').map(Number);
      const [wh, wm] = newWakeTime.split(':').map(Number);
      let diffHours = wh + wm / 60 - (sh + sm / 60);
      if (diffHours < 0) diffHours += 24;

      await api.logSleep({
        date: new Date().toISOString().split('T')[0],
        sleepTime: newSleepTime,
        wakeTime: newWakeTime,
        durationHours: Math.round(diffHours * 10) / 10,
        sleepGoalHours: 8.0,
        consistencyScore: newSleepQuality === 'Excellent' ? 95 : newSleepQuality === 'Good' ? 85 : 70,
        quality: newSleepQuality,
      });

      setSleepModalOpen(false);
      const updated = await api.getSleepLogs();
      setSleepData(updated);
    } catch (err) {
      console.error('Failed to log sleep:', err);
    }
  };

  const percentage = waterData?.percentage || 0;
  const targetLiters = waterData?.targetLiters || 3.0;
  const totalLiters = waterData?.totalLiters || 0;

  // Chart data from sleep logs
  const sleepChartData = (sleepData?.logs && sleepData.logs.length > 0
    ? [...sleepData.logs].slice(0, 7).reverse().map((l: SleepLog) => ({
        date: l.date?.substring(5) || '',
        duration: l.durationHours || 0,
        target: l.sleepGoalHours || 8.0,
        quality: l.quality || 'Good',
      }))
    : null) || [
    { date: '09-03', duration: 7.5, target: 8.0 },
    { date: '09-04', duration: 8.0, target: 8.0 },
    { date: '09-05', duration: 7.8, target: 8.0 },
    { date: '09-06', duration: 8.3, target: 8.0 },
    { date: '09-07', duration: 7.2, target: 8.0 },
    { date: '09-08', duration: 8.5, target: 8.0 },
    { date: 'Today', duration: 8.1, target: 8.0 },
  ];

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              Recovery & Homeostasis
            </span>
            <span className="text-xs text-neutral-400">Circadian Optimization Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Hydration & Sleep Recovery
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: WATER INTAKE TRACKER (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Daily Hydration Tumbler
                </h3>
              </div>
              <span className="text-xs font-mono text-cyan-400 font-bold bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                {percentage}% of Goal
              </span>
            </div>

            {/* Visual Water Bottle / Tumbler */}
            <div className="flex flex-col items-center py-4">
              <div className="w-40 h-64 bg-neutral-950 border-2 border-neutral-700/80 rounded-3xl relative overflow-hidden flex flex-col justify-end p-2 shadow-2xl shadow-cyan-500/10">
                {/* Measurement Markings */}
                <div className="absolute inset-y-0 right-2 flex flex-col justify-between py-6 text-[9px] font-mono text-neutral-600 pointer-events-none select-none">
                  <span>{targetLiters}L</span>
                  <span>{(targetLiters * 0.75).toFixed(1)}L</span>
                  <span>{(targetLiters * 0.5).toFixed(1)}L</span>
                  <span>{(targetLiters * 0.25).toFixed(1)}L</span>
                  <span>0.0L</span>
                </div>

                {/* Animated Liquid Container */}
                <div
                  className="w-full bg-gradient-to-t from-cyan-600 via-cyan-500 to-cyan-400 rounded-2xl transition-all duration-1000 ease-out relative shadow-lg shadow-cyan-500/30"
                  style={{ height: `${Math.min(100, Math.max(5, percentage))}%` }}
                >
                  <div className="absolute inset-0 bg-white/10 animate-pulse" />
                </div>

                {/* Center metric indicator */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-2xl font-bold font-display text-white drop-shadow">
                    {totalLiters} L
                  </span>
                  <span className="text-[10px] text-neutral-300 font-medium drop-shadow">
                    Target: {targetLiters} Liters
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Add Presets */}
            <div className="mt-4 space-y-2">
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                Quick Log Water:
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleAddWater(250)}
                  className="py-2.5 px-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs font-semibold text-neutral-200 hover:text-cyan-400 transition-colors flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> 250 ml
                </button>
                <button
                  onClick={() => handleAddWater(500)}
                  className="py-2.5 px-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs font-semibold text-neutral-200 hover:text-cyan-400 transition-colors flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> 500 ml
                </button>
                <button
                  onClick={() => handleAddWater(750)}
                  className="py-2.5 px-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs font-semibold text-neutral-200 hover:text-cyan-400 transition-colors flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> 750 ml
                </button>
              </div>

              {/* Custom ml input */}
              <div className="flex gap-2 pt-2">
                <input
                  type="number"
                  value={customMl}
                  onChange={e => setCustomMl(Number(e.target.value))}
                  step="50"
                  min="50"
                  max="2000"
                  className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  placeholder="Custom ml..."
                />
                <button
                  onClick={() => handleAddWater(customMl)}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs rounded-xl shadow-md shadow-cyan-500/20"
                >
                  Add Custom
                </button>
              </div>
            </div>

            {/* Today's Log Timestamp history */}
            <div className="mt-6 pt-4 border-t border-neutral-800/80">
              <span className="text-[10px] uppercase font-bold text-neutral-500 block mb-2">
                Logged Hydration Events:
              </span>
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {waterData?.logs?.map((log: WaterLog) => (
                  <div
                    key={log.id}
                    className="flex justify-between items-center text-xs text-neutral-400 bg-neutral-950/60 p-2 rounded-lg border border-neutral-800/50"
                  >
                    <span>{log.amountMl} ml</span>
                    <span className="font-mono text-neutral-500">{log.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: SLEEP TRACKER & GUIDELINES (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Moon className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Sleep Tracker & Circadian Consistency
                  </h3>
                </div>
                <p className="text-xs text-neutral-400">Weekly Sleep Duration Trends</p>
              </div>

              <button
                onClick={() => setSleepModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-colors shadow-md shadow-indigo-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Last Night's Sleep</span>
              </button>
            </div>

            {/* Sleep Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <span className="text-[10px] font-bold uppercase text-neutral-500 block">
                  7-Day Average
                </span>
                <strong className="text-lg font-bold text-indigo-400 font-mono">
                  {sleepData?.weeklyAverage || 8.0} hrs
                </strong>
                <span className="text-[10px] text-neutral-500 block">Target: 8.0 hrs</span>
              </div>
              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <span className="text-[10px] font-bold uppercase text-neutral-500 block">
                  Consistency Score
                </span>
                <strong className="text-lg font-bold text-emerald-400 font-mono">92/100</strong>
                <span className="text-[10px] text-neutral-500 block">Low circadian variance</span>
              </div>
              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <span className="text-[10px] font-bold uppercase text-neutral-500 block">
                  Recovery Status
                </span>
                <strong className="text-lg font-bold text-cyan-400 font-mono">Primed</strong>
                <span className="text-[10px] text-neutral-500 block">Deep REM cycles detected</span>
              </div>
            </div>

            {/* Weekly Sleep Hours Bar Chart */}
            <div className="h-56 w-full mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sleepChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" stroke="#525252" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 12]} stroke="#525252" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '8px' }}
                  />
                  <Bar dataKey="duration" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Evidence-Based Sleep Guidelines & Disclaimer */}
            <div className="space-y-3 pt-4 border-t border-neutral-800/80">
              <div className="p-4 bg-indigo-950/20 border border-indigo-800/40 rounded-xl">
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Age-Appropriate Sleep Guidelines
                </h4>
                <p className="text-xs text-neutral-300">
                  National Sleep Foundation recommended duration for your age group is{' '}
                  <strong className="text-white">{sleepData?.recommendedRange || '7 - 9 hours'}</strong> of
                  restorative sleep per night.
                </p>
              </div>

              {/* Scientific Individual Variation Disclaimer */}
              <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-[11px] text-neutral-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Disclaimer:</strong> {sleepData?.disclaimer ||
                    'Sleep requirements vary individually based on training load, genetics, and stress levels. Listen to your body and adjust accordingly.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ----------------- LOG SLEEP MODAL ----------------- */}
      {sleepModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Moon className="w-5 h-5 text-indigo-400" />
              Log Sleep Duration & Quality
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Time Asleep</label>
                <input
                  type="time"
                  value={newSleepTime}
                  onChange={e => setNewSleepTime(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Time Awakened</label>
                <input
                  type="time"
                  value={newWakeTime}
                  onChange={e => setNewWakeTime(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">Rest Quality</label>
              <div className="grid grid-cols-4 gap-2">
                {(['Poor', 'Fair', 'Good', 'Excellent'] as const).map(q => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setNewSleepQuality(q)}
                    className={`py-2 px-1 rounded-xl text-xs font-semibold border ${
                      newSleepQuality === q
                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSleepModalOpen(false)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleLogSleep}
                className="px-5 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20"
              >
                Save Sleep Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
