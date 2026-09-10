import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Apple,
  Scale,
  Sparkles,
  Plus,
  CheckCircle2,
  Filter,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { api } from '../api.ts';
import { FoodItem, MealType } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';

export const FoodsView: React.FC = () => {
  const { profile } = useAuth();
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDiet, setSelectedDiet] = useState('All');
  const [activeTab, setActiveTab] = useState<'database' | 'compare' | 'recommendations'>('database');

  // Portion scaler state
  const [servingMultiplier, setServingMultiplier] = useState<{ [foodId: string]: number }>({});

  // Comparison State
  const [compareId1, setCompareId1] = useState<string>('food_1'); // Chicken Breast
  const [compareId2, setCompareId2] = useState<string>('food_3'); // Low-Fat Paneer
  const [comparisonResult, setComparisonResult] = useState<any>(null);

  // Quick Log modal state
  const [loggingFood, setLoggingFood] = useState<FoodItem | null>(null);
  const [selectedMealType, setSelectedMealType] = useState<MealType>('Lunch');
  const [logGrams, setLogGrams] = useState(100);
  const [logSuccess, setLogSuccess] = useState(false);

  useEffect(() => {
    loadFoods();
  }, []);

  useEffect(() => {
    if (activeTab === 'compare' && compareId1 && compareId2) {
      loadComparison();
    }
  }, [activeTab, compareId1, compareId2]);

  const loadFoods = async () => {
    try {
      const data = await api.getFoods();
      setFoods(data);
    } catch (err) {
      console.error('Failed to load foods:', err);
    }
  };

  const loadComparison = async () => {
    try {
      const res = await api.compareFoods(compareId1, compareId2);
      setComparisonResult(res);
    } catch (err) {
      console.error('Failed to compare foods:', err);
    }
  };

  const handleAddMealLog = async () => {
    if (!loggingFood) return;
    const ratio = logGrams / 100;
    try {
      await api.addMealLog({
        mealType: selectedMealType,
        foodName: loggingFood.name,
        quantityGrams: logGrams,
        calories: Math.round(loggingFood.calories * ratio),
        protein: Math.round(loggingFood.protein * ratio * 10) / 10,
        carbs: Math.round(loggingFood.carbs * ratio * 10) / 10,
        fat: Math.round(loggingFood.fat * ratio * 10) / 10,
        fiber: Math.round(loggingFood.fiber * ratio * 10) / 10,
      });
      setLogSuccess(true);
      setTimeout(() => {
        setLogSuccess(false);
        setLoggingFood(null);
      }, 1500);
    } catch (err) {
      console.error('Failed to log meal:', err);
    }
  };

  const availableCategories = useMemo(() => {
    const cats = new Set(foods.map(f => f.category).filter(Boolean));
    return ['All', ...Array.from(cats).sort()];
  }, [foods]);

  const availableDietTypes = useMemo(() => {
    const diets = new Set(foods.map(f => f.dietType).filter(Boolean));
    return ['All', ...Array.from(diets).sort()];
  }, [foods]);

  const filteredFoods = foods.filter(f => {
    const matchSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.benefits.some(b => b.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchCategory = selectedCategory === 'All' || f.category === selectedCategory;
    const matchDiet = selectedDiet === 'All' || f.dietType === selectedDiet;
    return matchSearch && matchCategory && matchDiet;
  });

  // Filter recommendations tailored to user's current goal
  const recommendedFoods = foods.filter(f => {
    if (profile?.dietPreference && profile.dietPreference !== 'Non-Vegetarian') {
      if (profile.dietPreference === 'Vegetarian' && f.dietType === 'Non-Vegetarian') return false;
      if (profile.dietPreference === 'Vegan' && f.dietType !== 'Vegan') return false;
    }
    if (profile?.fitnessGoal === 'Muscle Building' || profile?.fitnessGoal === 'Strength') {
      return f.protein >= 15;
    }
    if (profile?.fitnessGoal === 'Fat Loss' || profile?.fitnessGoal === 'Weight Loss') {
      return f.calories <= 150 || (f.protein >= 15 && f.fat <= 5);
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Verified Nutrition Engine
            </span>
            <span className="text-xs text-neutral-400">USDA-Verified & Clinical Standards</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Nutrition Database & Food Guide
          </h1>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center bg-neutral-900 p-1 border border-neutral-800 rounded-xl text-xs">
          <button
            onClick={() => setActiveTab('database')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'database' ? 'bg-neutral-800 text-white font-bold shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Food Library ({foods.length})
          </button>
          <button
            onClick={() => setActiveTab('compare')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'compare' ? 'bg-neutral-800 text-white font-bold shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Compare Foods Side-by-Side
          </button>
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'recommendations' ? 'bg-neutral-800 text-white font-bold shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Recommended for You</span>
          </button>
        </div>
      </div>

      {/* ----------------- TAB 1: FOOD DATABASE ----------------- */}
      {activeTab === 'database' && (
        <div className="space-y-4">
          {/* Search and Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search food by name, category, or benefit..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-300 focus:outline-none focus:border-emerald-500"
            >
              {availableCategories.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
              ))}
            </select>

            <select
              value={selectedDiet}
              onChange={e => setSelectedDiet(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-300 focus:outline-none focus:border-emerald-500"
            >
              {availableDietTypes.map(d => (
                <option key={d} value={d}>{d === 'All' ? 'All Diet Types' : d}</option>
              ))}
            </select>
          </div>

          {/* Quick Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {availableCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full whitespace-nowrap transition-all text-xs font-medium ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-neutral-950 font-bold shadow-sm'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-neutral-800'
                }`}
              >
                {cat === 'All' ? 'All Foods' : cat}
              </button>
            ))}
          </div>

          {/* Foods Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFoods.map(food => {
              const currentMultiplier = servingMultiplier[food.id] || 1.0;
              const scaledCalories = Math.round(food.calories * currentMultiplier);
              const scaledProtein = Math.round(food.protein * currentMultiplier * 10) / 10;
              const scaledCarbs = Math.round(food.carbs * currentMultiplier * 10) / 10;
              const scaledFat = Math.round(food.fat * currentMultiplier * 10) / 10;

              return (
                <div
                  key={food.id}
                  className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 flex flex-col justify-between hover:border-neutral-700 transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-800 text-emerald-400">
                        {food.category}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{food.verifiedSource}</span>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-white mb-1">{food.name}</h3>
                    <p className="text-xs text-neutral-400 mb-3">
                      Best Time: <strong className="text-neutral-200">{food.bestTimeToEat}</strong>
                    </p>

                    {/* Portion Scaler Selector */}
                    <div className="flex items-center gap-1.5 p-1 bg-neutral-950 rounded-lg border border-neutral-800 text-xs mb-4">
                      <span className="text-[10px] text-neutral-500 font-bold px-2 uppercase">Portion:</span>
                      {[
                        { label: '100g', mult: 1.0 },
                        { label: '150g', mult: 1.5 },
                        { label: '200g', mult: 2.0 },
                        { label: '1 Serv', mult: food.servingSizeGrams / 100 },
                      ].map(p => (
                        <button
                          key={p.label}
                          onClick={() => setServingMultiplier(prev => ({ ...prev, [food.id]: p.mult }))}
                          className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                            currentMultiplier === p.mult
                              ? 'bg-emerald-500 text-black font-bold'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    {/* Macro Breakdown Chips */}
                    <div className="grid grid-cols-4 gap-2 text-center text-xs bg-neutral-950/80 p-3 rounded-xl border border-neutral-800">
                      <div>
                        <span className="text-[10px] text-neutral-500 block uppercase">Calories</span>
                        <strong className="text-amber-400 font-mono text-sm">{scaledCalories}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-500 block uppercase">Protein</span>
                        <strong className="text-cyan-400 font-mono text-sm">{scaledProtein}g</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-500 block uppercase">Carbs</span>
                        <strong className="text-neutral-300 font-mono text-sm">{scaledCarbs}g</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-500 block uppercase">Fat</span>
                        <strong className="text-rose-400 font-mono text-sm">{scaledFat}g</strong>
                      </div>
                    </div>

                    {/* Micronutrients */}
                    <div className="mt-3 pt-3 border-t border-neutral-800/80 space-y-1 text-[11px] text-neutral-400">
                      <div className="flex justify-between">
                        <span>Sodium: {(food as any).micronutrients?.sodiumMg ?? food.sodiumMg ?? 0}mg</span>
                        <span>Potassium: {(food as any).micronutrients?.potassiumMg ?? food.potassiumMg ?? 0}mg</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Calcium: {(food as any).micronutrients?.calciumMg ?? food.calciumMg ?? 0}mg</span>
                        <span>
                          Vitamins:{' '}
                          {(food as any).micronutrients?.vitamins
                            ? Array.isArray((food as any).micronutrients.vitamins)
                              ? (food as any).micronutrients.vitamins.slice(0, 2).join(', ')
                              : (food as any).micronutrients.vitamins
                            : (food.vitamins ? (typeof food.vitamins === 'string' ? food.vitamins.split(',').slice(0, 2).join(', ') : 'B-Complex, C') : 'Essential')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-neutral-800 flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-neutral-500">
                      {food.dietType}
                    </span>
                    <button
                      onClick={() => {
                        setLoggingFood(food);
                        setLogGrams(Math.round(100 * currentMultiplier));
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white rounded-xl text-xs font-semibold transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Log to Diary</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ----------------- TAB 2: SIDE-BY-SIDE FOOD COMPARISON ----------------- */}
      {activeTab === 'compare' && (
        <div className="space-y-6">
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-400" />
              Nutritional Head-to-Head Comparison (Per 100g)
            </h3>
            <p className="text-xs text-neutral-400 mb-6">
              Compare two foods to evaluate macro-efficiency, calorie density, and micronutrient suitability for your fitness goals.
            </p>

            {/* Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1.5">
                  Item A
                </label>
                <select
                  value={compareId1}
                  onChange={e => setCompareId1(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {foods.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.calories} kcal, {f.protein}g protein)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase mb-1.5">
                  Item B
                </label>
                <select
                  value={compareId2}
                  onChange={e => setCompareId2(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {foods.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.calories} kcal, {f.protein}g protein)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Comparison Grid Results */}
            {comparisonResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                  <div className="text-left text-white">{comparisonResult.food1.name}</div>
                  <div className="text-neutral-400 uppercase tracking-wider text-[10px]">Nutrient Metric</div>
                  <div className="text-right text-white">{comparisonResult.food2.name}</div>
                </div>

                {/* Rows */}
                {[
                  {
                    name: 'Calories',
                    val1: `${comparisonResult.food1.calories} kcal`,
                    val2: `${comparisonResult.food2.calories} kcal`,
                    diff: `${comparisonResult.difference.caloriesDiff > 0 ? '+' : ''}${comparisonResult.difference.caloriesDiff} kcal`,
                  },
                  {
                    name: 'Protein',
                    val1: `${comparisonResult.food1.protein}g`,
                    val2: `${comparisonResult.food2.protein}g`,
                    diff: `${comparisonResult.difference.proteinDiff > 0 ? '+' : ''}${comparisonResult.difference.proteinDiff}g`,
                  },
                  {
                    name: 'Carbohydrates',
                    val1: `${comparisonResult.food1.carbs}g`,
                    val2: `${comparisonResult.food2.carbs}g`,
                    diff: `${comparisonResult.difference.carbsDiff > 0 ? '+' : ''}${comparisonResult.difference.carbsDiff}g`,
                  },
                  {
                    name: 'Fats',
                    val1: `${comparisonResult.food1.fat}g`,
                    val2: `${comparisonResult.food2.fat}g`,
                    diff: `${comparisonResult.difference.fatDiff > 0 ? '+' : ''}${comparisonResult.difference.fatDiff}g`,
                  },
                  {
                    name: 'Dietary Fiber',
                    val1: `${comparisonResult.food1.fiber}g`,
                    val2: `${comparisonResult.food2.fiber}g`,
                    diff: `${comparisonResult.difference.fiberDiff > 0 ? '+' : ''}${comparisonResult.difference.fiberDiff}g`,
                  },
                  {
                    name: 'Best Time to Eat',
                    val1: comparisonResult.food1.bestTimeToEat,
                    val2: comparisonResult.food2.bestTimeToEat,
                    diff: '—',
                  },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-3 gap-2 items-center p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 text-xs"
                  >
                    <div className="font-semibold text-neutral-200">{row.val1}</div>
                    <div className="text-center text-neutral-400 font-medium">
                      {row.name}
                      {row.diff !== '—' && (
                        <span className="block text-[10px] text-emerald-400 font-mono">
                          (Diff: {row.diff})
                        </span>
                      )}
                    </div>
                    <div className="text-right font-semibold text-neutral-200">{row.val2}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------- TAB 3: RECOMMENDATIONS ----------------- */}
      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          <div className="p-4 bg-gradient-to-r from-emerald-950/40 to-neutral-900 border border-emerald-800/40 rounded-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              Personalized Fuel Recommendations for {profile?.fitnessGoal || 'Muscle Building'}
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              Curated by FITLIFE PRO based on your {profile?.dietPreference} preference, allergen exclusions (
              {profile?.foodAllergies.join(', ')}), and metabolic target of {profile?.dailyCaloriesTarget} kcal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedFoods.map(food => (
              <div
                key={food.id}
                className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                      Ideal for {profile?.fitnessGoal}
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-400">
                      {food.calories} kcal
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-white">{food.name}</h4>
                  <p className="text-xs text-neutral-400 mt-1">
                    Protein density: <strong className="text-cyan-400">{food.protein}g per 100g</strong>
                  </p>

                  <div className="mt-3 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                      Why it fits your blueprint:
                    </span>
                    <ul className="text-xs text-neutral-300 list-disc pl-4 space-y-1">
                      {(food.benefits || []).map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-neutral-800 flex items-center justify-between">
                  <span className="text-[10px] text-neutral-500">{food.dietType}</span>
                  <button
                    onClick={() => {
                      setLoggingFood(food);
                      setLogGrams(100);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log to Diary</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ----------------- QUICK LOG MODAL ----------------- */}
      {loggingFood && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Log {loggingFood.name} to Diary</h3>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Meal Window</label>
              <select
                value={selectedMealType}
                onChange={e => setSelectedMealType(e.target.value as MealType)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {[
                  'Early morning',
                  'Breakfast',
                  'Mid-morning snack',
                  'Lunch',
                  'Pre-workout',
                  'Post-workout',
                  'Evening snack',
                  'Dinner',
                  'Before bed',
                  'Drinks',
                ].map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Quantity: <strong className="text-emerald-400 font-mono">{logGrams} grams</strong>
              </label>
              <input
                type="range"
                min="20"
                max="500"
                step="5"
                value={logGrams}
                onChange={e => setLogGrams(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 grid grid-cols-4 gap-2 text-center text-xs font-mono">
              <div>
                <span className="text-[10px] text-neutral-500 block">Kcal</span>
                <strong className="text-amber-400">
                  {Math.round(loggingFood.calories * (logGrams / 100))}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">Protein</span>
                <strong className="text-cyan-400">
                  {Math.round(loggingFood.protein * (logGrams / 100) * 10) / 10}g
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">Carbs</span>
                <strong className="text-neutral-300">
                  {Math.round(loggingFood.carbs * (logGrams / 100) * 10) / 10}g
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">Fat</span>
                <strong className="text-rose-400">
                  {Math.round(loggingFood.fat * (logGrams / 100) * 10) / 10}g
                </strong>
              </div>
            </div>

            {logSuccess && (
              <div className="p-2.5 bg-emerald-950/60 border border-emerald-800 rounded-xl text-emerald-300 text-xs font-semibold text-center flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Added to today's diary!
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setLoggingFood(null)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMealLog}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20"
              >
                Confirm Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
