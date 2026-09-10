import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Award,
  TrendingUp,
  Camera,
  Plus,
  Flame,
  CheckCircle2,
  Lock,
  Sparkles,
  Ruler,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { api } from '../api.ts';
import { ProgressEntry, AchievementBadge } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';

export const ProgressView: React.FC = () => {
  const { profile, updateProfile } = useAuth();
  const [progressLogs, setProgressLogs] = useState<ProgressEntry[]>([]);
  const [badges, setBadges] = useState<AchievementBadge[]>([]);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);

  // New progress form
  const [newWeight, setNewWeight] = useState(profile?.weightKg || 78);
  const [newChest, setNewChest] = useState(104);
  const [newWaist, setNewWaist] = useState(82);
  const [newHips, setNewHips] = useState(98);
  const [newBiceps, setNewBiceps] = useState(38);
  const [newThighs, setNewThighs] = useState(58);
  const [newSteps, setNewSteps] = useState(10500);
  const [newNotes, setNewNotes] = useState('Feeling lean and strong.');

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const [prog, b] = await Promise.all([api.getProgress(), api.getAchievements()]);
      setProgressLogs(prog);
      setBadges(b);
    } catch (err) {
      console.error('Failed to load progress data:', err);
    }
  };

  const handleSaveProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const entry = await api.addProgress({
        date: new Date().toISOString().split('T')[0],
        weightKg: Number(newWeight),
        bodyFatPercentage: 14.5,
        chestCm: Number(newChest),
        waistCm: Number(newWaist),
        hipsCm: Number(newHips),
        bicepsCm: Number(newBiceps),
        thighsCm: Number(newThighs),
        steps: Number(newSteps),
        notes: newNotes,
      });

      // Update user profile weight to keep in sync
      await updateProfile({ weightKg: Number(newWeight) });

      setIsLogModalOpen(false);
      loadProgress();
    } catch (err) {
      console.error('Failed to save progress entry:', err);
    }
  };

  const chartData = (progressLogs || []).map(p => ({
    date: p.date ? p.date.substring(5) : '',
    weight: p.weightKg || 0,
    steps: p.steps || 0,
    waist: p.waistCm || 0,
  }));

  const latest = progressLogs[0] || {
    weightKg: profile?.weightKg || 78,
    chestCm: 104,
    waistCm: 82,
    hipsCm: 98,
    bicepsCm: 38,
    thighsCm: 58,
    steps: 11200,
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Anthropometric Tracking
            </span>
            <span className="text-xs text-neutral-400">Body Measurements & Accolades</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Progress, Streaks & Badges
          </h1>
        </div>

        <button
          onClick={() => setIsLogModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl transition-all shadow-lg shadow-emerald-500/20 w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Log New Measurements</span>
        </button>
      </div>

      {/* Streak & Milestone Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
            <span className="uppercase text-[10px] font-bold">Current Workout Streak</span>
            <Flame className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-display text-emerald-400">5</span>
            <span className="text-xs text-neutral-400">consecutive days</span>
          </div>
          <p className="text-[11px] text-neutral-500 mt-2">Personal best: 14 days</p>
        </div>

        <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
            <span className="uppercase text-[10px] font-bold">Total Workouts Completed</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-display text-cyan-400">18</span>
            <span className="text-xs text-neutral-400">sessions</span>
          </div>
          <p className="text-[11px] text-neutral-500 mt-2">Level progression: 65% to Advanced</p>
        </div>

        <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
            <span className="uppercase text-[10px] font-bold">Daily Average Steps</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-display text-amber-400">10,840</span>
            <span className="text-xs text-neutral-400">steps/day</span>
          </div>
          <p className="text-[11px] text-neutral-500 mt-2">Goal: 10,000 steps (Met)</p>
        </div>
      </div>

      {/* Weight Chart & Circumference Measurements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weight Progression Chart (8 Cols) */}
        <div className="lg:col-span-8 bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Bodyweight Trajectory (kg)
              </h3>
              <p className="text-xs text-neutral-400">
                Starting: 82.0 kg • Current: {latest.weightKg} kg • Target: {profile?.targetWeightKg || 82} kg
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-1 rounded border border-emerald-800">
              -3.4 kg Delta
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="weightArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#525252" fontSize={11} tickLine={false} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#525252" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '8px' }}
                />
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#weightArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latest Body Circumference Measurements (4 Cols) */}
        <div className="lg:col-span-4 bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <Ruler className="w-4 h-4 text-emerald-400" />
              Body Measurements (cm)
            </h3>
            <p className="text-xs text-neutral-400 mb-4">Latest recorded tape measurement metrics</p>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex justify-between items-center p-2 bg-neutral-950 rounded-lg border border-neutral-800">
                <span className="text-neutral-400">Chest</span>
                <strong className="text-white">{latest.chestCm} cm</strong>
              </div>
              <div className="flex justify-between items-center p-2 bg-neutral-950 rounded-lg border border-neutral-800">
                <span className="text-neutral-400">Waist</span>
                <strong className="text-white">{latest.waistCm} cm</strong>
              </div>
              <div className="flex justify-between items-center p-2 bg-neutral-950 rounded-lg border border-neutral-800">
                <span className="text-neutral-400">Hips</span>
                <strong className="text-white">{latest.hipsCm} cm</strong>
              </div>
              <div className="flex justify-between items-center p-2 bg-neutral-950 rounded-lg border border-neutral-800">
                <span className="text-neutral-400">Biceps (Flexed)</span>
                <strong className="text-white">{latest.bicepsCm} cm</strong>
              </div>
              <div className="flex justify-between items-center p-2 bg-neutral-950 rounded-lg border border-neutral-800">
                <span className="text-neutral-400">Thighs</span>
                <strong className="text-white">{latest.thighsCm} cm</strong>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-neutral-800 text-[11px] text-neutral-500 text-center">
            Consistent measurements ensure fat loss vs lean mass retention.
          </div>
        </div>
      </div>

      {/* Achievement Badges Section */}
      <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          Earned Achievement Badges & Milestones
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {badges.map(badge => (
            <div
              key={badge.id}
              className={`p-4 rounded-xl border text-center flex flex-col items-center justify-between transition-all ${
                badge.unlocked
                  ? 'bg-neutral-950 border-amber-500/40 shadow-md shadow-amber-500/10'
                  : 'bg-neutral-950/40 border-neutral-800/60 opacity-50'
              }`}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-2 bg-neutral-900 border border-neutral-800">
                {badge.unlocked ? badge.icon : <Lock className="w-5 h-5 text-neutral-500" />}
              </div>
              <div>
                <h4 className="text-xs font-bold text-white leading-tight">{badge.title}</h4>
                <p className="text-[10px] text-neutral-400 mt-1 line-clamp-2">{badge.description}</p>
              </div>
              <span
                className={`mt-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                  badge.unlocked
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-neutral-800 text-neutral-500'
                }`}
              >
                {badge.unlocked ? 'Unlocked' : 'In Progress'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ----------------- LOG PROGRESS MODAL ----------------- */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Log Today's Body Composition</h3>

            <form onSubmit={handleSaveProgress} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Bodyweight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newWeight}
                    onChange={e => setNewWeight(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Steps Today</label>
                  <input
                    type="number"
                    value={newSteps}
                    onChange={e => setNewSteps(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-neutral-400 text-[11px] mb-1">Chest (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newChest}
                    onChange={e => setNewChest(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 text-[11px] mb-1">Waist (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newWaist}
                    onChange={e => setNewWaist(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 text-[11px] mb-1">Hips (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newHips}
                    onChange={e => setNewHips(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-neutral-400 text-[11px] mb-1">Biceps (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newBiceps}
                    onChange={e => setNewBiceps(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 text-[11px] mb-1">Thighs (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newThighs}
                    onChange={e => setNewThighs(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Notes</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl text-xs shadow-md shadow-emerald-500/20"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
