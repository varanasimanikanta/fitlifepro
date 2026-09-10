import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Trash2,
  Apple,
  Flame,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { api } from '../api.ts';
import { MealLog, MealType, FoodItem } from '../types.ts';
import { MacroBar } from '../components/common/MacroBar.tsx';
import { useAuth } from '../context/AuthContext.tsx';

export const MealPlannerView: React.FC = () => {
  const { profile } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [totals, setTotals] = useState<any>({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
  const [targets, setTargets] = useState<any>({});
  const [availableFoods, setAvailableFoods] = useState<FoodItem[]>([]);

  // Add Item Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeSlot, setActiveSlot] = useState<MealType>('Breakfast');
  const [searchFoodQuery, setSearchFoodQuery] = useState('');
  const [selectedFoodItem, setSelectedFoodItem] = useState<FoodItem | null>(null);
  const [customGrams, setCustomGrams] = useState(100);

  const mealSlots: MealType[] = [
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
  ];

  useEffect(() => {
    loadMealLogs();
    loadFoods();
  }, [selectedDate]);

  const loadMealLogs = async () => {
    try {
      const data = await api.getMealLogs(selectedDate);
      setMealLogs(data?.logs || []);
      if (data?.totals) setTotals(data.totals);
      if (data?.targets) setTargets(data.targets);
    } catch (err) {
      console.error('Failed to load meal logs:', err);
    }
  };

  const loadFoods = async () => {
    try {
      const data = await api.getFoods();
      setAvailableFoods(data || []);
    } catch (err) {
      console.error('Failed to load foods:', err);
    }
  };

  const handleDeleteLog = async (id: string) => {
    try {
      await api.deleteMealLog(id);
      loadMealLogs();
    } catch (err) {
      console.error('Failed to delete meal log:', err);
    }
  };

  const handleConfirmAddFood = async () => {
    if (!selectedFoodItem) return;
    const ratio = customGrams / 100;
    try {
      await api.addMealLog({
        date: selectedDate,
        mealType: activeSlot,
        foodName: selectedFoodItem.name,
        quantityGrams: customGrams,
        calories: Math.round(selectedFoodItem.calories * ratio),
        protein: Math.round(selectedFoodItem.protein * ratio * 10) / 10,
        carbs: Math.round(selectedFoodItem.carbs * ratio * 10) / 10,
        fat: Math.round(selectedFoodItem.fat * ratio * 10) / 10,
        fiber: Math.round(selectedFoodItem.fiber * ratio * 10) / 10,
      });
      setIsAddModalOpen(false);
      setSelectedFoodItem(null);
      setSearchFoodQuery('');
      setCustomGrams(100);
      loadMealLogs();
    } catch (err) {
      console.error('Failed to add food to meal planner:', err);
    }
  };

  const openAddForSlot = (slot: MealType) => {
    setActiveSlot(slot);
    setSelectedFoodItem(null);
    setSearchFoodQuery('');
    setCustomGrams(100);
    setIsAddModalOpen(true);
  };

  const filteredSearchFoods = availableFoods.filter(f =>
    f.name.toLowerCase().includes(searchFoodQuery.toLowerCase()) ||
    f.category.toLowerCase().includes(searchFoodQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header with Date Navigator */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Macro Precision Planner
            </span>
            <span className="text-xs text-neutral-400">Target: {targets.calories || 2500} kcal/day</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Daily Meal Planner & Food Diary
          </h1>
        </div>

        {/* Date Selector */}
        <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-1.5 gap-2 text-xs">
          <Calendar className="w-4 h-4 text-emerald-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="bg-transparent text-white focus:outline-none font-mono"
          />
        </div>
      </div>

      {/* Macro Progress Dashboard Card (ASCII & Percentage bars) */}
      <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Today's Nutrition Breakdown & Targets
            </h3>
            <p className="text-xs text-neutral-400">
              Real-time synchronization with active meal entries
            </p>
          </div>
          <div className="text-right font-mono text-xs">
            <span className="text-neutral-400">Calories: </span>
            <strong className="text-amber-400 text-sm">{totals.calories}</strong>
            <span className="text-neutral-500"> / {targets.calories} kcal</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
          <MacroBar
            label="Protein"
            consumed={totals.protein}
            target={targets.protein || 150}
            color="cyan"
          />
          <MacroBar
            label="Carbohydrates"
            consumed={totals.carbs}
            target={targets.carbs || 300}
            color="amber"
          />
          <MacroBar
            label="Fats"
            consumed={totals.fat}
            target={targets.fat || 70}
            color="rose"
          />
          <MacroBar
            label="Fiber"
            consumed={totals.fiber}
            target={targets.fiber || 35}
            color="emerald"
          />
        </div>
      </div>

      {/* 10 Meal Slots Matrix */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider">
          Scheduled Meal Slots (10 Timing Windows)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mealSlots.map(slot => {
            const slotLogs = mealLogs.filter(m => m.mealType === slot);
            const slotCalories = slotLogs.reduce((sum, m) => sum + m.calories, 0);
            const slotProtein = slotLogs.reduce((sum, m) => sum + m.protein, 0);

            return (
              <div
                key={slot}
                className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Apple className="w-4 h-4 text-emerald-400" />
                      <h4 className="text-sm font-bold text-white">{slot}</h4>
                    </div>
                    <span className="text-xs font-mono text-neutral-400">
                      {slotCalories} kcal • {Math.round(slotProtein * 10) / 10}g P
                    </span>
                  </div>

                  {/* Slot Items */}
                  {slotLogs.length > 0 ? (
                    <div className="space-y-2 mb-3">
                      {slotLogs.map(item => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-2.5 bg-neutral-950/70 border border-neutral-800/80 rounded-xl text-xs"
                        >
                          <div>
                            <span className="font-semibold text-white block">{item.foodName}</span>
                            <span className="text-[11px] text-neutral-400">
                              {item.quantityGrams}g • {item.calories} kcal • {item.protein}g P • {item.carbs}g C • {item.fat}g F
                            </span>
                          </div>
                          <button
                            onClick={() => handleDeleteLog(item.id)}
                            className="p-1 text-neutral-500 hover:text-rose-400 rounded transition-colors"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-4 text-center text-xs text-neutral-500 italic mb-2">
                      No foods logged for this slot yet.
                    </div>
                  )}
                </div>

                <button
                  onClick={() => openAddForSlot(slot)}
                  className="w-full flex items-center justify-center gap-1.5 py-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs font-semibold text-neutral-300 hover:text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Add Food to {slot}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ----------------- ADD FOOD MODAL ----------------- */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Target Slot: {activeSlot}
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">Select Food from Verified Database</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {/* Search input */}
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchFoodQuery}
                  onChange={e => setSearchFoodQuery(e.target.value)}
                  placeholder="Search chicken, paneer, oats, salmon, eggs..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Food Selection list */}
              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {filteredSearchFoods.map(food => (
                  <div
                    key={food.id}
                    onClick={() => setSelectedFoodItem(food)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all ${
                      selectedFoodItem?.id === food.id
                        ? 'bg-emerald-950/30 border-emerald-500 text-emerald-300'
                        : 'bg-neutral-950 border-neutral-800/80 hover:border-neutral-700 text-neutral-300'
                    }`}
                  >
                    <div>
                      <strong className="block text-white">{food.name}</strong>
                      <span className="text-[10px] text-neutral-400">
                        {food.calories} kcal • {food.protein}g protein per 100g
                      </span>
                    </div>
                    {selectedFoodItem?.id === food.id && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                ))}
              </div>

              {/* Quantity Slider */}
              {selectedFoodItem && (
                <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-neutral-300">Portion Serving Weight</span>
                    <strong className="text-emerald-400 font-mono text-sm">{customGrams} grams</strong>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="500"
                    step="5"
                    value={customGrams}
                    onChange={e => setCustomGrams(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />

                  {/* Dynamic Calculated Nutrition */}
                  <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono pt-2 border-t border-neutral-800">
                    <div>
                      <span className="text-[9px] text-neutral-500 block">Kcal</span>
                      <strong className="text-amber-400">
                        {Math.round(selectedFoodItem.calories * (customGrams / 100))}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-neutral-500 block">Protein</span>
                      <strong className="text-cyan-400">
                        {Math.round(selectedFoodItem.protein * (customGrams / 100) * 10) / 10}g
                      </strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-neutral-500 block">Carbs</span>
                      <strong className="text-neutral-300">
                        {Math.round(selectedFoodItem.carbs * (customGrams / 100) * 10) / 10}g
                      </strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-neutral-500 block">Fat</span>
                      <strong className="text-rose-400">
                        {Math.round(selectedFoodItem.fat * (customGrams / 100) * 10) / 10}g
                      </strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-neutral-800 bg-neutral-950 flex justify-end gap-2">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAddFood}
                disabled={!selectedFoodItem}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20"
              >
                Add to Diary
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
