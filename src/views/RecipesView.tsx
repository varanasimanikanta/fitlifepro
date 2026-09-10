import React, { useState, useEffect, useMemo } from 'react';
import {
  UtensilsCrossed,
  Clock,
  Flame,
  ChefHat,
  Search,
  CheckCircle2,
  X,
  Plus,
  Users,
  Sparkles,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api.ts';
import { Recipe } from '../types.ts';

export const RecipesView: React.FC = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [servingMultiplier, setServingMultiplier] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDiet, setSelectedDiet] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [completedSteps, setCompletedSteps] = useState<{ [stepIdx: number]: boolean }>({});

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    try {
      const data = await api.getRecipes();
      setRecipes(data);
    } catch (err) {
      console.error('Failed to load recipes:', err);
    }
  };

  const handleOpenRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setServingMultiplier(1);
    setCompletedSteps({});
  };

  const toggleStep = (idx: number) => {
    setCompletedSteps(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const availableCategories = useMemo(() => {
    const cats = new Set(recipes.map(r => r.category).filter(Boolean));
    return ['All', ...Array.from(cats).sort()];
  }, [recipes]);

  const filteredRecipes = recipes.filter(r => {
    const matchSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.ingredients.some(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchDiet = selectedDiet === 'All' || r.dietType === selectedDiet;
    const matchCategory = selectedCategory === 'All' || r.category === selectedCategory;
    return matchSearch && matchDiet && matchCategory;
  });

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
              Culinary Performance Kitchen
            </span>
            <span className="text-xs text-neutral-400">Chef-Formulated Fitness Recipes</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            High-Protein Healthy Recipes
          </h1>
        </div>

        {/* Diet filter chips */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          {['All', 'Vegetarian', 'Non-Vegetarian', 'Vegan'].map(d => (
            <button
              key={d}
              onClick={() => setSelectedDiet(d)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                selectedDiet === d
                  ? 'bg-amber-500 text-black font-bold'
                  : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search recipes (e.g. Salmon, Pancakes, Turkey, Quinoa, Tofu)..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Quick Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          {availableCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition-all text-xs font-medium ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-sm'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-neutral-800'
              }`}
            >
              {cat === 'All' ? 'All Meal Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Recipe Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecipes.map(recipe => (
          <div
            key={recipe.id}
            onClick={() => handleOpenRecipe(recipe)}
            className="bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 rounded-2xl p-6 flex flex-col justify-between cursor-pointer transition-all group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                  {recipe.category}
                </span>
                <span className="text-[10px] text-neutral-400">{recipe.difficulty}</span>
              </div>

              <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors mb-1">
                {recipe.name}
              </h3>
              <p className="text-xs text-neutral-400 line-clamp-2 mb-4">{recipe.description}</p>

              {/* Time & Servings chips */}
              <div className="flex items-center gap-3 text-xs text-neutral-300 font-mono mb-4">
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-neutral-500" />
                  <span>{recipe.prepTimeMin + recipe.cookTimeMin}m</span>
                </div>
                <span className="text-neutral-600">•</span>
                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-neutral-500" />
                  <span>{recipe.servings} Servings</span>
                </div>
              </div>

              {/* Macros Summary Box */}
              <div className="grid grid-cols-4 gap-1.5 p-2.5 bg-neutral-950 rounded-xl border border-neutral-800 text-center text-xs font-mono">
                <div>
                  <span className="text-[9px] text-neutral-500 block uppercase">Kcal</span>
                  <strong className="text-amber-400">{recipe.nutritionPerServing.calories}</strong>
                </div>
                <div>
                  <span className="text-[9px] text-neutral-500 block uppercase">Protein</span>
                  <strong className="text-cyan-400">{recipe.nutritionPerServing.protein}g</strong>
                </div>
                <div>
                  <span className="text-[9px] text-neutral-500 block uppercase">Carbs</span>
                  <strong className="text-neutral-300">{recipe.nutritionPerServing.carbs}g</strong>
                </div>
                <div>
                  <span className="text-[9px] text-neutral-500 block uppercase">Fat</span>
                  <strong className="text-rose-400">{recipe.nutritionPerServing.fat}g</strong>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-neutral-800 flex items-center justify-between text-xs text-amber-400 font-semibold">
              <span>View Cook Mode & Steps</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>

      {/* ----------------- INTERACTIVE RECIPE DETAIL MODAL ----------------- */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-3xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                  {selectedRecipe.category} • {selectedRecipe.dietType}
                </span>
                <h2 className="text-lg font-bold text-white mt-1">{selectedRecipe.name}</h2>
              </div>
              <button
                onClick={() => setSelectedRecipe(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs text-neutral-300">
              {/* Portion Multiplier Scaler */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-neutral-950 rounded-xl border border-neutral-800">
                <div>
                  <span className="text-[10px] font-bold uppercase text-neutral-500 block">
                    Dynamic Portion Scaler
                  </span>
                  <p className="text-xs text-neutral-300">
                    Adjust serving multiplier to recalculate all ingredients and macro totals:
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4].map(s => (
                    <button
                      key={s}
                      onClick={() => setServingMultiplier(s)}
                      className={`px-3 py-1.5 rounded-lg font-mono font-bold text-xs transition-colors ${
                        servingMultiplier === s
                          ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                          : 'bg-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {s}x ({s * selectedRecipe.servings} Servings)
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Macro Nutrition Card */}
              <div className="grid grid-cols-4 gap-2 text-center bg-neutral-950/80 p-4 rounded-xl border border-neutral-800 font-mono">
                <div>
                  <span className="text-[10px] text-neutral-500 block uppercase">Total Calories</span>
                  <strong className="text-amber-400 text-base">
                    {Math.round(selectedRecipe.nutritionPerServing.calories * servingMultiplier)} kcal
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 block uppercase">Protein</span>
                  <strong className="text-cyan-400 text-base">
                    {Math.round(selectedRecipe.nutritionPerServing.protein * servingMultiplier * 10) / 10}g
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 block uppercase">Carbohydrates</span>
                  <strong className="text-neutral-300 text-base">
                    {Math.round(selectedRecipe.nutritionPerServing.carbs * servingMultiplier * 10) / 10}g
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 block uppercase">Healthy Fats</span>
                  <strong className="text-rose-400 text-base">
                    {Math.round(selectedRecipe.nutritionPerServing.fat * servingMultiplier * 10) / 10}g
                  </strong>
                </div>
              </div>

              {/* Equipment Needed */}
              <div>
                <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-2">
                  Kitchen Equipment Needed
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(selectedRecipe.equipmentNeeded || []).map((eq, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-neutral-800 text-neutral-300 text-[11px]"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              </div>

              {/* Ingredients List */}
              <div>
                <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-2">
                  Ingredients ({(selectedRecipe.ingredients || []).length} items)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(selectedRecipe.ingredients || []).map((ing, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-neutral-950/60 rounded-xl border border-neutral-800/80 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-semibold text-white">{ing.name}</span>
                        {ing.prepNote && (
                          <span className="text-[10px] text-neutral-500 block">({ing.prepNote})</span>
                        )}
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">
                        {Math.round((ing.quantity || 0) * servingMultiplier * 10) / 10} {ing.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step-by-Step Cooking Process */}
              <div>
                <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-2">
                  Cooking Process & Preparation Steps
                </h4>
                <div className="space-y-3">
                  {(selectedRecipe.instructions || []).map((inst, idx) => (
                    <div
                      key={idx}
                      onClick={() => toggleStep(idx)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                        completedSteps[idx]
                          ? 'bg-emerald-950/20 border-emerald-500/40 opacity-75'
                          : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      <button className="mt-0.5 shrink-0">
                        {completedSteps[idx] ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-neutral-600 flex items-center justify-center text-[9px] font-mono text-neutral-400">
                            {idx + 1}
                          </div>
                        )}
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-neutral-800 text-amber-400">
                            {inst.phase}
                          </span>
                          {inst.durationMin && (
                            <span className="text-[10px] text-neutral-500 font-mono">
                              ~{inst.durationMin} mins
                            </span>
                          )}
                        </div>
                        <p className={`text-xs ${completedSteps[idx] ? 'line-through text-neutral-500' : 'text-neutral-200'}`}>
                          {inst.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chef Tips */}
              <div className="p-4 bg-amber-950/20 border border-amber-800/40 rounded-xl space-y-1.5">
                <h4 className="text-amber-400 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <ChefHat className="w-4 h-4" /> Chef Pro Tips
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-neutral-300 text-xs">
                  {(selectedRecipe.chefTips || []).map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-neutral-800 bg-neutral-950 flex justify-end">
              <button
                onClick={() => setSelectedRecipe(null)}
                className="px-5 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-xs rounded-xl"
              >
                Close Recipe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
