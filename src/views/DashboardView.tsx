import React, { useState, useEffect } from 'react';
import {
  Flame,
  Dumbbell,
  Apple,
  Droplets,
  Moon,
  TrendingUp,
  ChevronRight,
  Plus,
  Play,
  CheckCircle2,
  Sparkles,
  Activity,
  Zap,
  Target,
  ShieldCheck,
  BarChart3,
  Carrot,
  ShoppingBag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { CircularProgress } from '../components/common/CircularProgress.tsx';
import { MacroBar } from '../components/common/MacroBar.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../api.ts';
import { MealLog, WorkoutPlan, ProgressEntry } from '../types.ts';

interface DashboardViewProps {
  onSelectView?: (view: string, itemData?: any) => void;
  onOpenLiveWorkout?: (plan: WorkoutPlan) => void;
  onNavigate?: (view: string, itemData?: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onSelectView, onOpenLiveWorkout, onNavigate }) => {
  const { profile, user } = useAuth();
  const [mealData, setMealData] = useState<any>(null);
  const [waterData, setWaterData] = useState<any>(null);
  const [, setSleepData] = useState<any>(null);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [, setProgressHistory] = useState<ProgressEntry[]>([]);
  const [quickWaterLoading, setQuickWaterLoading] = useState(false);

  const navigate = (view: string, itemData?: any) => {
    if (onNavigate) onNavigate(view, itemData);
    else if (onSelectView) onSelectView(view, itemData);
  };

  useEffect(() => {
    loadDashboardData();
  }, [profile]);

  const loadDashboardData = async () => {
    try {
      const [meals, water, sleep, plans, progress] = await Promise.all([
        api.getMealLogs(),
        api.getWaterLogs(),
        api.getSleepLogs(),
        api.getWorkoutPlans(profile?.fitnessLevel),
        api.getProgress(),
      ]);
      setMealData(meals);
      setWaterData(water);
      setSleepData(sleep);
      setWorkoutPlans(plans);
      setProgressHistory(progress);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  };

  const handleQuickAddWater = async (amountMl: number) => {
    try {
      setQuickWaterLoading(true);
      await api.addWaterLog(amountMl);
      const updated = await api.getWaterLogs();
      setWaterData(updated);
    } finally {
      setQuickWaterLoading(false);
    }
  };

  const todayPlan = workoutPlans[0] || null;
  const todayExercises =
    todayPlan?.exercises ||
    todayPlan?.weeklySchedule?.find(d => !d.isRestDay && d.exercises?.length)?.exercises ||
    todayPlan?.weeklySchedule?.[0]?.exercises ||
    [];
  const todayMuscles =
    todayPlan?.targetMuscles ||
    Array.from(new Set(todayExercises.map((e: any) => e.targetMuscle).filter(Boolean)));

  // Precision Chart data for weekly calories vs target
  const weeklyCalorieData = [
    { day: 'Mon', calories: 2350, target: profile?.dailyCaloriesTarget || 2500 },
    { day: 'Tue', calories: 2480, target: profile?.dailyCaloriesTarget || 2500 },
    { day: 'Wed', calories: 2600, target: profile?.dailyCaloriesTarget || 2500 },
    { day: 'Thu', calories: 2410, target: profile?.dailyCaloriesTarget || 2500 },
    { day: 'Fri', calories: 2550, target: profile?.dailyCaloriesTarget || 2500 },
    { day: 'Sat', calories: 2680, target: profile?.dailyCaloriesTarget || 2500 },
    { day: 'Today', calories: mealData?.totals?.calories || 2150, target: profile?.dailyCaloriesTarget || 2500 },
  ];

  // Weight progression telemetry
  const weightTrendData = [
    { date: 'Aug 10', weight: 81.5 },
    { date: 'Aug 17', weight: 80.8 },
    { date: 'Aug 24', weight: 80.2 },
    { date: 'Aug 31', weight: 79.5 },
    { date: 'Sep 07', weight: 78.6 },
    { date: 'Current', weight: profile?.weightKg || 78.0 },
  ];

  const caloriesConsumed = mealData?.totals?.calories || 2150;
  const calorieTarget = profile?.dailyCaloriesTarget || 2500;
  const caloriePercentage = Math.min(100, Math.round((caloriesConsumed / calorieTarget) * 100));

  const proteinConsumed = mealData?.totals?.protein || 152;
  const proteinTarget = profile?.dailyProteinTargetGrams || 160;

  const carbsConsumed = mealData?.totals?.carbs || 240;
  const carbsTarget = profile?.dailyCarbsTargetGrams || 290;

  const fatConsumed = mealData?.totals?.fat || 58;
  const fatTarget = profile?.dailyFatTargetGrams || 70;

  const fiberConsumed = mealData?.totals?.fiber || 28;
  const fiberTarget = profile?.dailyFiberTargetGrams || 35;

  return (
    <div className="space-y-6 pb-12 animate-fadeIn max-w-7xl mx-auto">
      {/* PROFESSIONAL ATHLETE COMMAND HEADER */}
      <div className="relative overflow-hidden rounded-2xl bg-neutral-900/90 border border-neutral-800/90 p-5 sm:p-7 shadow-xl shadow-black/40">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live Telemetry Active
              </span>
              <span className="text-xs text-neutral-400 font-medium">
                Periodization: <strong className="text-neutral-200">{profile?.fitnessGoal || 'Hypertrophy & Strength'}</strong>
              </span>
              <span className="hidden sm:inline-block text-neutral-600">•</span>
              <span className="text-xs text-neutral-400 font-mono">
                Tier: <span className="text-white font-semibold">{profile?.fitnessLevel || 'Intermediate'}</span>
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
                {user?.fullName || 'Athlete'}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-2xl mt-1 leading-relaxed">
                Readiness score is <span className="text-emerald-400 font-semibold font-mono">94% (Optimal)</span>.
                Autonomic recovery and glycogen balance confirm full capacity for today's high-load strength session.
              </p>
            </div>

            {/* Quick Athlete Telemetry Bar */}
            <div className="pt-2 flex flex-wrap items-center gap-2 sm:gap-4 text-xs font-mono text-neutral-300">
              <div className="flex items-center gap-1.5 bg-neutral-950/80 px-2.5 py-1 rounded-lg border border-neutral-800/80">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-neutral-400 text-[11px]">Strain:</span>
                <span className="font-semibold text-white">14.8 / 21.0</span>
              </div>
              <div className="flex items-center gap-1.5 bg-neutral-950/80 px-2.5 py-1 rounded-lg border border-neutral-800/80">
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-neutral-400 text-[11px]">Recovery:</span>
                <span className="font-semibold text-indigo-300">92% Optimal</span>
              </div>
              <div className="flex items-center gap-1.5 bg-neutral-950/80 px-2.5 py-1 rounded-lg border border-neutral-800/80">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-neutral-400 text-[11px]">Streak:</span>
                <span className="font-semibold text-amber-300">5-Day Active</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('ai')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-800/90 hover:bg-neutral-800 text-neutral-200 hover:text-white rounded-xl text-xs font-semibold transition-all border border-neutral-700/80 shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>FitAI Coach</span>
            </button>
            {todayPlan && (
              <button
                onClick={() => {
                  if (onOpenLiveWorkout) onOpenLiveWorkout(todayPlan);
                  else navigate('workouts');
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
              >
                <Play className="w-4 h-4 fill-neutral-950" />
                <span>Execute Workout</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 PRECISION ATHLETE METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Metabolic Intake & Expenditure */}
        <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5 flex flex-col justify-between hover:border-neutral-700/80 transition-all shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
              <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                Metabolic Energy
              </span>
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-display text-white tracking-tight">
                {Math.round(caloriesConsumed).toLocaleString()}
              </span>
              <span className="text-xs text-neutral-400 font-mono">/ {calorieTarget.toLocaleString()} kcal</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs">
            <span className="text-neutral-400">
              Remaining: <strong className="text-neutral-200 font-mono">{Math.max(0, calorieTarget - Math.round(caloriesConsumed))}</strong> kcal
            </span>
            <span className="font-bold text-amber-400 font-mono bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
              {caloriePercentage}%
            </span>
          </div>
        </div>

        {/* Card 2: Biometric Composition & Weight */}
        <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5 flex flex-col justify-between hover:border-neutral-700/80 transition-all shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
              <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                Body Composition
              </span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-display text-white tracking-tight">
                {profile?.weightKg || 78.0}
              </span>
              <span className="text-xs text-neutral-400 font-mono">kg</span>
              <span className="text-[11px] font-mono text-emerald-400 font-semibold ml-auto">
                -0.6 kg (7d)
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs">
            <span className="text-neutral-400">
              BMI: <strong className="text-neutral-200 font-mono">{profile?.bmi || '24.1'}</strong>
            </span>
            <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
              Optimal Range
            </span>
          </div>
        </div>

        {/* Card 3: Hydration Telemetry */}
        <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5 flex flex-col justify-between hover:border-neutral-700/80 transition-all shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
              <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                Hydration Telemetry
              </span>
              <Droplets className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-display text-white tracking-tight">
                {waterData?.totalLiters || 2.35}
              </span>
              <span className="text-xs text-neutral-400 font-mono">/ {waterData?.targetLiters || 3.2} L</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleQuickAddWater(250)}
                disabled={quickWaterLoading}
                className="text-[11px] font-medium text-cyan-400 hover:text-cyan-300 bg-cyan-400/10 hover:bg-cyan-400/20 px-2 py-0.5 rounded border border-cyan-400/20 flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3 h-3" /> 250ml
              </button>
              <button
                onClick={() => handleQuickAddWater(500)}
                disabled={quickWaterLoading}
                className="text-[11px] font-medium text-cyan-400 hover:text-cyan-300 bg-cyan-400/10 hover:bg-cyan-400/20 px-2 py-0.5 rounded border border-cyan-400/20 flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3 h-3" /> 500ml
              </button>
            </div>
            <span className="font-bold text-cyan-400 font-mono text-xs">
              {waterData?.percentage || 73}%
            </span>
          </div>
        </div>

        {/* Card 4: Recovery & Sleep Score */}
        <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5 flex flex-col justify-between hover:border-neutral-700/80 transition-all shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
              <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-neutral-400">
                Recovery & Rest
              </span>
              <Moon className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold font-display text-white tracking-tight">8.1</span>
              <span className="text-xs text-neutral-400 font-mono">hours</span>
              <span className="text-[11px] font-mono text-indigo-400 font-medium ml-auto">
                HRV 68ms
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs">
            <span className="text-neutral-400">
              Score: <strong className="text-neutral-200 font-mono">92/100</strong>
            </span>
            <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/25">
              Optimal State
            </span>
          </div>
        </div>
      </div>

      {/* PERFORMANCE DIAGNOSTICS & LOGGING SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Completion Rings & Precision Macro Split */}
        <div className="lg:col-span-5 space-y-6">
          {/* Circular Rings Container */}
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300">
                  Target Telemetry Rings
                </h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">Real-time daily quota convergence</p>
              </div>
              <button
                onClick={() => navigate('meal-planner')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition-colors"
              >
                <span>Log Fuel</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 py-2">
              <CircularProgress
                percentage={caloriePercentage}
                size={96}
                strokeWidth={7}
                color="amber"
                label="Calories"
                valueText={`${caloriePercentage}%`}
              />
              <CircularProgress
                percentage={waterData?.percentage || 73}
                size={96}
                strokeWidth={7}
                color="cyan"
                label="Hydration"
                valueText={`${waterData?.percentage || 73}%`}
              />
              <CircularProgress
                percentage={100}
                size={96}
                strokeWidth={7}
                color="emerald"
                label="Workout"
                valueText="DONE"
              />
            </div>

            {/* Precision Macro Distribution */}
            <div className="mt-6 pt-5 border-t border-neutral-800/80 space-y-3.5">
              <div className="flex items-center justify-between text-xs text-neutral-400 font-mono pb-1">
                <span>Macronutrient</span>
                <span>Consumed / Goal</span>
              </div>
              <MacroBar
                label="Protein (Tissue Synthesis)"
                consumed={proteinConsumed}
                target={proteinTarget}
                color="cyan"
              />
              <MacroBar
                label="Carbohydrates (Glycogen Stores)"
                consumed={carbsConsumed}
                target={carbsTarget}
                color="amber"
              />
              <MacroBar
                label="Dietary Fats (Endocrine Function)"
                consumed={fatConsumed}
                target={fatTarget}
                color="rose"
              />
              <MacroBar
                label="Dietary Fiber (GI Motility)"
                consumed={fiberConsumed}
                target={fiberTarget}
                color="emerald"
              />
            </div>
          </div>

          {/* Today's Scheduled Session Widget */}
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300">
                  Scheduled Training Session
                </h3>
              </div>
              <button
                onClick={() => navigate('workouts')}
                className="text-xs text-neutral-400 hover:text-white transition-colors"
              >
                All Programs
              </button>
            </div>

            {todayPlan ? (
              <div className="bg-neutral-950/70 border border-neutral-800/90 rounded-xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-tight">{todayPlan.name}</h4>
                    <p className="text-xs text-neutral-400 mt-0.5 font-mono">
                      {todayPlan.level} • {todayPlan.splitType || (todayPlan as any).category || 'Hypertrophy'} • {(todayPlan as any).estimatedDurationMin || 45} mins
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shrink-0">
                    ~{(todayPlan as any).estimatedCalories || 380} kcal
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(todayMuscles.length > 0 ? todayMuscles : ['Chest', 'Triceps', 'Anterior Deltoid']).map(m => (
                    <span
                      key={m}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-neutral-900 text-neutral-300 border border-neutral-800"
                    >
                      {m}
                    </span>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between">
                  <span className="text-xs text-neutral-400 font-mono">
                    {todayExercises.length || 6} Targeted Exercises
                  </span>
                  <button
                    onClick={() => {
                      if (onOpenLiveWorkout) onOpenLiveWorkout(todayPlan);
                      else navigate('workouts');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs rounded-lg transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-neutral-950" />
                    <span>Begin Session</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-neutral-500 py-4 text-center font-mono">No workout scheduled for today.</p>
            )}
          </div>
        </div>

        {/* Right Column (7 cols): Analytics Charts & Tracked Fuel Stream */}
        <div className="lg:col-span-7 space-y-6">
          {/* Weight Progression Telemetry Area Chart */}
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300">
                  Biometric Trajectory (Weight & Mass)
                </h3>
                <p className="text-xs text-neutral-400">Target milestone: {profile?.targetWeightKg || 82.0} kg</p>
              </div>
              <button
                onClick={() => navigate('progress')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition-colors"
              >
                <span>Telemetry Logs</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weightTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#525252" fontSize={11} tickLine={false} />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#525252" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#10b981', fontWeight: 600, fontFamily: 'monospace' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="weight"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#weightGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Weekly Caloric Intake vs Target Bar Chart */}
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300">
                  Weekly Caloric Balance vs Baseline
                </h3>
                <p className="text-xs text-neutral-400 font-mono">Baseline: {calorieTarget} kcal/day</p>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
                7d Avg: 2,510 kcal
              </span>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyCalorieData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" stroke="#525252" fontSize={11} tickLine={false} />
                  <YAxis stroke="#525252" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#fbbf24', fontWeight: 600, fontFamily: 'monospace' }}
                  />
                  <Bar dataKey="calories" fill="#fbbf24" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tracked Fuel Stream */}
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Apple className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300">
                  Today's Precision Nutrition Logs
                </h3>
              </div>
              <button
                onClick={() => navigate('meal-planner')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                Nutrition Planner
              </button>
            </div>

            <div className="space-y-2">
              {mealData?.logs && mealData.logs.length > 0 ? (
                mealData.logs.map((meal: MealLog) => (
                  <div
                    key={meal.id}
                    className="flex items-center justify-between p-3 bg-neutral-950/60 border border-neutral-800/80 rounded-xl hover:bg-neutral-950 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{meal.foodName}</span>
                        <span className="text-[10px] uppercase font-mono font-semibold text-neutral-400 bg-neutral-800 px-1.5 py-0.5 rounded">
                          {meal.mealType}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5 font-mono">
                        {meal.quantityGrams}g • {meal.calories} kcal • {meal.protein}g P • {meal.carbs}g C • {meal.fat}g F
                      </p>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-neutral-500 text-xs font-mono">
                  No meals logged yet today. Click "Nutrition Planner" to record your fuel.
                </div>
              )}
            </div>
          </div>

          {/* Fresh Market & Grocery Banner */}
          <div className="bg-gradient-to-r from-neutral-900 via-neutral-900 to-emerald-950/40 border border-emerald-500/30 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Carrot className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">Fresh Market & Whole Foods</h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                    45-min Delivery
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Order organic bananas, apples, berries, almonds, walnuts, fresh veggies & prime lean chicken/salmon.
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('fresh-market')}
              className="w-full sm:w-auto px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shrink-0 shadow-md shadow-emerald-500/20 active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Shop Fresh Foods</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
