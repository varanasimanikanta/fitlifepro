import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Play,
  Filter,
  Search,
  CheckCircle2,
  Clock,
  Flame,
  Trophy,
  AlertCircle,
  X,
  Plus,
  RotateCcw,
  Sparkles,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { api } from '../api.ts';
import { Exercise, WorkoutPlan, WorkoutSession } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface WorkoutsViewProps {
  activeLivePlan?: WorkoutPlan | null;
  onCloseLivePlan?: () => void;
  onOpenLivePlan?: (plan: WorkoutPlan) => void;
}

export const WorkoutsView: React.FC<WorkoutsViewProps> = ({
  activeLivePlan,
  onCloseLivePlan,
  onOpenLivePlan,
}) => {
  const { profile } = useAuth();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>(profile?.fitnessLevel || 'Beginner');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMuscle, setSelectedMuscle] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'plans' | 'exercises' | 'history'>('plans');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modal State for Exercise Detail
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  // Live Workout Session State
  const [internalLivePlan, setInternalLivePlan] = useState<WorkoutPlan | null>(null);
  const currentLivePlan = activeLivePlan !== undefined ? activeLivePlan : internalLivePlan;

  const handleCloseLive = () => {
    if (onCloseLivePlan) onCloseLivePlan();
    setInternalLivePlan(null);
    setIsFinished(false);
  };

  const handleOpenLive = (plan: WorkoutPlan) => {
    if (onOpenLivePlan) onOpenLivePlan(plan);
    setInternalLivePlan(plan);
  };

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [restTimerSeconds, setRestTimerSeconds] = useState(0);
  const [loggedSets, setLoggedSets] = useState<{ [exerciseId: string]: { weight: number; reps: number; completed: boolean }[] }>({});
  const [prCelebration, setPrCelebration] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    loadData();
  }, [selectedLevel]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [exList, plans, hist] = await Promise.all([
        api.getExercises(),
        api.getWorkoutPlans(selectedLevel === 'All' ? undefined : selectedLevel),
        api.getWorkoutSessions(),
      ]);
      setExercises(exList || []);
      setWorkoutPlans(plans || []);
      setSessions(hist || []);
    } catch (err) {
      console.error('Error fetching workout data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Timer loop for active live workout
  useEffect(() => {
    let interval: any;
    if (currentLivePlan && isTimerRunning && !isFinished) {
      interval = setInterval(() => {
        setSessionSeconds(prev => prev + 1);
        if (restTimerSeconds > 0) {
          setRestTimerSeconds(prev => prev - 1);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentLivePlan, isTimerRunning, restTimerSeconds, isFinished]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartWorkout = (plan: WorkoutPlan) => {
    handleOpenLive(plan);
    setCurrentExerciseIndex(0);
    setSessionSeconds(0);
    setIsTimerRunning(true);
    setIsFinished(false);
    // Initialize default sets for the plan
    const initial: any = {};
    const allPlanExercises =
      (plan.exercises && plan.exercises.length > 0 ? plan.exercises : null) ||
      plan.weeklySchedule?.find(d => !d.isRestDay && d.exercises?.length)?.exercises ||
      plan.weeklySchedule?.[0]?.exercises ||
      plan.weeklySchedule?.flatMap(d => d.exercises || []) ||
      [];
    allPlanExercises.forEach((item: any) => {
      const exId = item.exerciseId || item.id || (typeof item === 'string' ? item : 'ex_default');
      const numSets = Number(item.sets) || 3;
      const numReps = typeof item.reps === 'string' ? Number(item.reps.split('-')[0]) || 10 : Number(item.reps) || 10;
      initial[exId] = Array.from({ length: numSets }, () => ({
        weight: 60,
        reps: numReps,
        completed: false,
      }));
    });
    setLoggedSets(initial);
  };

  const toggleSetComplete = (exerciseId: string, setIndex: number) => {
    setLoggedSets(prev => {
      const sets = [...(prev[exerciseId] || [])];
      if (sets[setIndex]) {
        const wasCompleted = sets[setIndex].completed;
        sets[setIndex] = { ...sets[setIndex], completed: !wasCompleted };
        // Trigger PR simulation if high weight
        if (!wasCompleted && sets[setIndex].weight >= 100) {
          setPrCelebration(`🎉 New Personal Record on Set ${setIndex + 1}! ${sets[setIndex].weight}kg`);
          setTimeout(() => setPrCelebration(null), 4000);
        }
        // Start rest timer (60 seconds)
        if (!wasCompleted) {
          setRestTimerSeconds(60);
        }
      }
      return { ...prev, [exerciseId]: sets };
    });
  };

  const updateSetWeight = (exerciseId: string, setIndex: number, weight: number) => {
    setLoggedSets(prev => {
      const sets = [...(prev[exerciseId] || [])];
      if (sets[setIndex]) {
        sets[setIndex] = { ...sets[setIndex], weight };
      }
      return { ...prev, [exerciseId]: sets };
    });
  };

  const updateSetReps = (exerciseId: string, setIndex: number, reps: number) => {
    setLoggedSets(prev => {
      const sets = [...(prev[exerciseId] || [])];
      if (sets[setIndex]) {
        sets[setIndex] = { ...sets[setIndex], reps };
      }
      return { ...prev, [exerciseId]: sets };
    });
  };

  const handleFinishWorkout = async () => {
    if (!currentLivePlan) return;
    setIsFinished(true);
    setIsTimerRunning(false);

    let prCount = 0;
    const exercisesLogMap: { [exId: string]: any } = {};

    Object.entries(loggedSets).forEach(([exId, setsList]) => {
      const ex = exercises.find(e => e.id === exId);
      const setArray = (setsList as any[]) || [];
      const completedSets = setArray.filter(s => s.completed);

      if (completedSets.length > 0) {
        exercisesLogMap[exId] = {
          exerciseId: exId,
          exerciseName: ex?.name || 'Exercise',
          targetMuscle: ex?.targetMuscle || 'General',
          sets: completedSets.map((s, idx) => {
            const isPr = s.weight >= 100;
            if (isPr) prCount++;
            return {
              setNumber: idx + 1,
              reps: s.reps,
              weightKg: s.weight,
              isPr,
              completed: true,
            };
          }),
        };
      }
    });

    const sessionDurationMin = Math.max(1, Math.round(sessionSeconds / 60));
    const caloriesBurned = Math.round(sessionDurationMin * 7.5);

    try {
      await api.logWorkoutSession({
        userId: 'usr_alex_runner_2026',
        planName: currentLivePlan.name,
        date: new Date().toISOString().split('T')[0],
        durationMin: sessionDurationMin,
        caloriesBurned,
        exercises: Object.values(exercisesLogMap),
        prCount,
        notes: 'Great workout intensity! Pushed through all sets.',
      });
      const updatedSessions = await api.getWorkoutSessions();
      setSessions(updatedSessions);
    } catch (err) {
      console.error('Failed to log workout session:', err);
    }
  };

  // Filter exercises
  const filteredExercises = exercises.filter(ex => {
    const matchSearch =
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.targetMuscle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = selectedCategory === 'All' || ex.category === selectedCategory;
    const matchMuscle =
      selectedMuscle === 'All' ||
      ex.targetMuscle.toLowerCase() === selectedMuscle.toLowerCase() ||
      ex.secondaryMuscles.some(m => m.toLowerCase() === selectedMuscle.toLowerCase());
    return matchSearch && matchCategory && matchMuscle;
  });

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header with Title & Level Filter */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Training Matrix
            </span>
            <span className="text-xs text-neutral-400">Scientifically Periodized Programs</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Workouts & Exercise Library
          </h1>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center bg-neutral-900 p-1 border border-neutral-800 rounded-xl text-xs">
          <button
            onClick={() => setActiveTab('plans')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'plans' ? 'bg-neutral-800 text-white font-bold shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Workout Plans
          </button>
          <button
            onClick={() => setActiveTab('exercises')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'exercises' ? 'bg-neutral-800 text-white font-bold shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Exercise Library ({exercises.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'history' ? 'bg-neutral-800 text-white font-bold shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            History & PRs
          </button>
        </div>
      </div>

      {/* Fitness Level Selector Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-neutral-500 font-medium whitespace-nowrap">Tier:</span>
        {['All', 'Beginner', 'Intermediate', 'Advanced', 'Professional'].map(lvl => (
          <button
            key={lvl}
            onClick={() => setSelectedLevel(lvl)}
            className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all ${
              selectedLevel === lvl
                ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            {lvl === 'All' ? 'All Tiers' : `${lvl} Tier`}
          </button>
        ))}
      </div>

      {/* ----------------- TAB 1: WORKOUT PLANS ----------------- */}
      {activeTab === 'plans' && (
        isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-neutral-900/60 border border-neutral-800/60 rounded-2xl p-6 h-80 animate-pulse flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <div className="h-4 w-16 bg-neutral-800 rounded" />
                    <div className="h-4 w-24 bg-neutral-800 rounded" />
                  </div>
                  <div className="h-6 w-3/4 bg-neutral-800 rounded" />
                  <div className="h-3 w-full bg-neutral-800/60 rounded" />
                  <div className="h-3 w-2/3 bg-neutral-800/60 rounded" />
                </div>
                <div className="h-10 w-full bg-neutral-800/50 rounded-xl" />
              </div>
            ))}
          </div>
        ) : workoutPlans.length === 0 ? (
          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-12 text-center">
            <h3 className="text-lg font-bold text-white mb-2">No Workout Plans Found</h3>
            <p className="text-neutral-400 text-xs max-w-md mx-auto">
              There are currently no workout plans matching {selectedLevel === 'All' ? 'the active filter' : `${selectedLevel} Tier`}.
            </p>
            <button
              onClick={() => setSelectedLevel('All')}
              className="mt-5 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-500/20"
            >
              Show All Workout Plans
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workoutPlans.map(plan => {
              const planMuscles =
                plan.targetMuscles ||
                Array.from(
                  new Set(
                    plan.weeklySchedule
                      ?.flatMap(d => d.exercises?.map(e => e.targetMuscle))
                      .filter(Boolean) || []
                  )
                );
              const planExercises =
                (plan.exercises && plan.exercises.length > 0 ? plan.exercises : null) ||
                plan.weeklySchedule?.find(d => !d.isRestDay && d.exercises?.length)?.exercises ||
                plan.weeklySchedule?.[0]?.exercises ||
                plan.weeklySchedule?.flatMap(d => d.exercises || []) ||
                [];
              const duration = (plan as any).estimatedDurationMin || (plan as any).estimatedMinutesPerSession || 50;
              const calories = (plan as any).estimatedCalories || (duration * 8);
              const category = (plan as any).category || (plan as any).goal || plan.splitType?.split(' ')?.[0] || 'Strength';
              const daysCount = (plan as any).daysPerWeek || plan.weeklySchedule?.filter(d => !d.isRestDay).length || 3;

              return (
                <div
                  key={plan.id}
                  className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 flex flex-col justify-between hover:border-neutral-700 transition-all group"
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-800 text-emerald-400">
                        {category}
                      </span>
                      <div className="flex items-center gap-2 text-xs text-neutral-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{duration}m</span>
                        <span className="text-neutral-600">•</span>
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        <span>~{calories} kcal</span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {plan.name || plan.title}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{plan.description}</p>

                    {/* Target muscles */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(planMuscles.length > 0 ? planMuscles : ['Full Body']).slice(0, 4).map(m => (
                        <span key={m} className="text-[10px] px-2 py-0.5 rounded bg-neutral-950 text-neutral-300 border border-neutral-800">
                          {m}
                        </span>
                      ))}
                    </div>

                    {/* Exercise List preview */}
                    <div className="mt-4 space-y-1.5 border-t border-neutral-800/80 pt-3">
                      <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                        Routine ({planExercises.length} movements):
                      </span>
                      {planExercises.slice(0, 3).map((item: any, idx: number) => {
                        const ex = exercises.find(e => e.id === item.exerciseId);
                        return (
                          <div key={idx} className="flex items-center justify-between text-xs text-neutral-300">
                            <span className="truncate max-w-[180px]">
                              {ex?.name || item.exerciseName || item.exerciseId?.replace('ex_', '').replace(/_/g, ' ')}
                            </span>
                            <span className="text-neutral-500 font-mono text-[11px] shrink-0">
                              {item.sets} × {item.reps}
                            </span>
                          </div>
                        );
                      })}
                      {planExercises.length > 3 && (
                        <span className="text-[10px] text-neutral-500 block italic">
                          + {planExercises.length - 3} more exercises
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-400">
                      {daysCount} days / week
                    </span>
                    <button
                      onClick={() => handleStartWorkout(plan)}
                      className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-black" />
                      <span>Start Live Session</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* ----------------- TAB 2: EXERCISE LIBRARY ----------------- */}
      {activeTab === 'exercises' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search exercise by name or muscle..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-300 focus:outline-none"
            >
              <option value="All">All Categories (Strength, HIIT, Cardio...)</option>
              {['Strength', 'Hypertrophy', 'Cardio', 'HIIT', 'Mobility', 'Stretching'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={selectedMuscle}
              onChange={e => setSelectedMuscle(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-300 focus:outline-none"
            >
              <option value="All">All Muscles (Chest, Back, Legs...)</option>
              {['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs', 'Glutes', 'Abs', 'Full Body'].map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Exercise Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises.map(exercise => (
              <div
                key={exercise.id}
                onClick={() => setSelectedExercise(exercise)}
                className="bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                      {exercise.category}
                    </span>
                    <span className="text-[10px] text-neutral-500">{exercise.difficulty}</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-1">{exercise.name}</h4>
                  <p className="text-xs text-neutral-400">
                    Primary: <strong className="text-white">{exercise.targetMuscle}</strong>
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Equipment: {exercise.equipment}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                  <span>View Instructions & Form</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ----------------- TAB 3: WORKOUT HISTORY & PRs ----------------- */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              Logged Workout Sessions & Performance
            </h3>

            <div className="space-y-4">
              {sessions.map(session => {
                const completedSets =
                  (session as any).setsCompleted ||
                  session.exercises?.flatMap(e =>
                    (e.sets || []).map(s => ({
                      exerciseName: e.exerciseName,
                      weightKg: s.weightKg,
                      reps: s.reps,
                      isPersonalRecord: s.isPr,
                    }))
                  ) ||
                  [];

                return (
                  <div
                    key={session.id}
                    className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">{session.planName}</h4>
                        <p className="text-xs text-neutral-400">
                          {session.date} • {session.durationMin} minutes • {session.caloriesBurned} kcal burned
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800 w-fit">
                        {completedSets.length} Sets Completed
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {completedSets.map((set, idx) => (
                        <div
                          key={idx}
                          className={`p-2 rounded-lg border flex items-center justify-between ${
                            set.isPersonalRecord
                              ? 'bg-amber-950/30 border-amber-800/60 text-amber-300'
                              : 'bg-neutral-900 border-neutral-800 text-neutral-300'
                          }`}
                        >
                          <div>
                            <span className="text-[10px] block font-medium truncate max-w-[120px]">
                              {set.exerciseName}
                            </span>
                            <span className="font-mono font-bold">
                              {set.weightKg}kg × {set.reps}
                            </span>
                          </div>
                          {set.isPersonalRecord && (
                            <span className="text-[9px] font-bold bg-amber-500 text-black px-1 rounded">
                              PR
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ----------------- EXERCISE DETAIL MODAL ----------------- */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                  {selectedExercise.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{selectedExercise.name}</h3>
              </div>
              <button
                onClick={() => setSelectedExercise(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-neutral-950 p-3 rounded-xl border border-neutral-800 font-mono text-neutral-300">
                <div>
                  <span className="text-neutral-500 block text-[10px]">Target Muscle</span>
                  <strong className="text-white text-sm">{selectedExercise.targetMuscle}</strong>
                </div>
                <div>
                  <span className="text-neutral-500 block text-[10px]">Equipment</span>
                  <strong className="text-white text-sm">{selectedExercise.equipment}</strong>
                </div>
              </div>

              {/* Instructions */}
              <div>
                <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-2">
                  Execution Instructions
                </h4>
                <ol className="list-decimal pl-4 space-y-1.5 text-neutral-300">
                  {selectedExercise.instructions.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>

              {/* Common Mistakes */}
              <div className="p-3 bg-amber-950/20 border border-amber-800/40 rounded-xl">
                <h4 className="font-bold text-amber-400 text-xs uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" /> Common Form Mistakes
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-neutral-300">
                  {selectedExercise.commonMistakes.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>

              {/* Safety Tips */}
              <div className="p-3 bg-emerald-950/20 border border-emerald-800/40 rounded-xl">
                <h4 className="font-bold text-emerald-400 text-xs uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Biomechanical Safety Tips
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-neutral-300">
                  {selectedExercise.safetyTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-3 border-t border-neutral-800 bg-neutral-950 flex justify-end">
              <button
                onClick={() => setSelectedExercise(null)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- LIVE WORKOUT SESSION RUNNER MODAL ----------------- */}
      {currentLivePlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-3xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* PR Celebration Banner */}
            {prCelebration && (
              <div className="bg-gradient-to-r from-amber-500 to-amber-400 text-black px-4 py-2 text-center text-xs font-black tracking-wide animate-pulse">
                {prCelebration}
              </div>
            )}

            {/* Header with Timers */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <h3 className="text-base font-bold text-white">{currentLivePlan.name}</h3>
                </div>
                <p className="text-xs text-neutral-400">Live Interactive Workout Tracker</p>
              </div>

              <div className="flex items-center gap-4">
                {/* Session Elapsed Timer */}
                <div className="text-right font-mono">
                  <span className="text-[10px] text-neutral-500 block uppercase">Elapsed Time</span>
                  <span className="text-lg font-bold text-emerald-400">
                    {formatTime(sessionSeconds)}
                  </span>
                </div>

                {/* Rest Timer */}
                {restTimerSeconds > 0 && (
                  <div className="text-right font-mono bg-cyan-950/60 border border-cyan-800/60 px-2.5 py-1 rounded-lg">
                    <span className="text-[9px] text-cyan-300 block uppercase">Rest Time</span>
                    <span className="text-sm font-bold text-cyan-400">
                      {restTimerSeconds}s
                    </span>
                  </div>
                )}

                <button
                  onClick={handleCloseLive}
                  className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Workout Tracker Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {!isFinished ? (
                <>
                  <div className="space-y-6">
                    {(() => {
                      const liveExercises =
                        currentLivePlan.exercises ||
                        currentLivePlan.weeklySchedule?.find(d => !d.isRestDay && d.exercises?.length)?.exercises ||
                        currentLivePlan.weeklySchedule?.[0]?.exercises ||
                        currentLivePlan.weeklySchedule?.flatMap(d => d.exercises || []) ||
                        [];

                      return liveExercises.map((planItem: any, exIdx: number) => {
                        const ex = exercises.find(e => e.id === planItem.exerciseId);
                        const currentSets = loggedSets[planItem.exerciseId] || [];

                        return (
                          <div
                            key={planItem.exerciseId || exIdx}
                            className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-[10px] text-neutral-500 font-bold uppercase">
                                  Movement {exIdx + 1} of {liveExercises.length}
                                </span>
                                <h4 className="text-base font-bold text-white">
                                  {ex?.name || planItem.exerciseName || planItem.exerciseId}
                                </h4>
                                <p className="text-xs text-neutral-400">
                                  Target: {planItem.sets} sets • {planItem.reps} reps • Rest {planItem.restSeconds || 60}s
                                </p>
                              </div>
                              <span className="text-xs px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                                {ex?.targetMuscle || planItem.targetMuscle || 'General'}
                              </span>
                            </div>

                            {/* Sets Table */}
                            <div className="space-y-2">
                              <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-neutral-500 uppercase px-2">
                                <span className="col-span-2">Set</span>
                                <span className="col-span-4">Weight (kg)</span>
                                <span className="col-span-3">Reps</span>
                                <span className="col-span-3 text-right">Complete</span>
                              </div>

                              {currentSets.map((s, setIdx) => (
                                <div
                                  key={setIdx}
                                  className={`grid grid-cols-12 gap-2 items-center p-2 rounded-lg border transition-all ${
                                    s.completed
                                      ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                                      : 'bg-neutral-900 border-neutral-800 text-neutral-200'
                                  }`}
                                >
                                  <span className="col-span-2 font-mono font-bold text-xs pl-1">
                                    #{setIdx + 1}
                                  </span>
                                  <div className="col-span-4 flex items-center gap-1">
                                    <input
                                      type="number"
                                      value={s.weight}
                                      onChange={e =>
                                        updateSetWeight(planItem.exerciseId, setIdx, Number(e.target.value))
                                      }
                                      className="w-16 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-xs text-white focus:outline-none"
                                    />
                                    <span className="text-[10px] text-neutral-500">kg</span>
                                  </div>
                                  <div className="col-span-3">
                                    <input
                                      type="number"
                                      value={s.reps}
                                      onChange={e =>
                                        updateSetReps(planItem.exerciseId, setIdx, Number(e.target.value))
                                      }
                                      className="w-14 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-xs text-white focus:outline-none"
                                    />
                                  </div>
                                  <div className="col-span-3 flex justify-end">
                                    <button
                                      onClick={() => toggleSetComplete(planItem.exerciseId, setIdx)}
                                      className={`p-1.5 rounded-lg transition-colors ${
                                        s.completed
                                          ? 'bg-emerald-500 text-black'
                                          : 'bg-neutral-800 text-neutral-400 hover:text-white'
                                      }`}
                                    >
                                      <CheckCircle2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </>
              ) : (
                /* Workout Finished Celebration Screen */
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-400 text-black flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
                    <Trophy className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold font-display text-white">
                    Workout Crushed! 🚀
                  </h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    Outstanding effort! Your workout volume, reps, and calories have been logged to your
                    history and will sync with your daily recovery score.
                  </p>

                  <div className="grid grid-cols-3 gap-3 max-w-md mx-auto py-3 text-left">
                    <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
                      <span className="text-[10px] text-neutral-500 block">Total Duration</span>
                      <strong className="text-emerald-400 text-base font-mono">
                        {Math.round(sessionSeconds / 60)} mins
                      </strong>
                    </div>
                    <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
                      <span className="text-[10px] text-neutral-500 block">Calories Burned</span>
                      <strong className="text-amber-400 text-base font-mono">
                        ~{Math.round((sessionSeconds / 60) * 7.5)} kcal
                      </strong>
                    </div>
                    <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
                      <span className="text-[10px] text-neutral-500 block">Status</span>
                      <strong className="text-cyan-400 text-base font-mono">Synced</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Live Mode Footer Actions */}
            <div className="px-6 py-4 border-t border-neutral-800 bg-neutral-950 flex items-center justify-between">
              {!isFinished ? (
                <>
                  <button
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold rounded-lg"
                  >
                    {isTimerRunning ? 'Pause Session' : 'Resume Session'}
                  </button>

                  <button
                    onClick={handleFinishWorkout}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Finish & Save Workout</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={handleCloseLive}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl transition-colors"
                >
                  Return to Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
