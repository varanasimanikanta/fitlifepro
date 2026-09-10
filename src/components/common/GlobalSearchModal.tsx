import React, { useState, useEffect } from 'react';
import { Search, X, Dumbbell, Apple, Utensils, ShoppingBag, ArrowRight } from 'lucide-react';
import { api } from '../../api.ts';
import { FoodItem, Exercise, Recipe, Product, WorkoutPlan } from '../../types.ts';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectView: (view: string, itemData?: any) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose, onSelectView }) => {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Foods' | 'Recipes' | 'Workouts' | 'Products'>('All');
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        const [f, e, r, p] = await Promise.all([
          api.getFoods(),
          api.getExercises(),
          api.getRecipes(),
          api.getProducts(),
        ]);
        setFoods(f);
        setExercises(e);
        setRecipes(r);
        setProducts(p);
      } catch (err) {
        console.error('Failed to load search data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const filteredFoods = q ? foods.filter(f => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)) : [];
  const filteredExercises = q ? exercises.filter(e => e.name.toLowerCase().includes(q) || e.targetMuscle.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)) : [];
  const filteredRecipes = q ? recipes.filter(r => r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)) : [];
  const filteredProducts = q ? products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) : [];

  const totalResults =
    (filterType === 'All' || filterType === 'Foods' ? filteredFoods.length : 0) +
    (filterType === 'All' || filterType === 'Workouts' ? filteredExercises.length : 0) +
    (filterType === 'All' || filterType === 'Recipes' ? filteredRecipes.length : 0) +
    (filterType === 'All' || filterType === 'Products' ? filteredProducts.length : 0);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="relative flex items-center px-4 py-3.5 border-b border-neutral-800">
          <Search className="w-5 h-5 text-neutral-400 mr-3 shrink-0" />
          <input
            type="text"
            placeholder="Search foods, exercises, recipes, workouts, products (e.g. Chicken, Bench Press, Oats)..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-white placeholder-neutral-500 focus:outline-none text-base"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-white mr-2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-300 px-2 py-1 rounded"
          >
            ESC
          </button>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-neutral-800/60 bg-neutral-950/40 overflow-x-auto text-xs">
          {(['All', 'Foods', 'Workouts', 'Recipes', 'Products'] as const).map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors ${
                filterType === type
                  ? 'bg-emerald-500 text-black font-semibold'
                  : 'bg-neutral-800/80 text-neutral-400 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Search Results list */}
        <div className="p-4 overflow-y-auto space-y-4">
          {!query ? (
            <div className="py-10 text-center text-neutral-500">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-30 text-emerald-400" />
              <p className="text-sm">Type to search across the comprehensive FITLIFE PRO database</p>
              <div className="flex flex-wrap justify-center gap-2 mt-4 text-xs">
                {['Chicken', 'Oats', 'Bench Press', 'Paneer', 'Deadlift', 'Salmon', 'Whey Isolate'].map(term => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg"
                  >
                    "{term}"
                  </button>
                ))}
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center text-neutral-500">
              <p className="text-sm">No matches found for "{query}"</p>
              <p className="text-xs text-neutral-600 mt-1">Try searching by category, muscle, or ingredient</p>
            </div>
          ) : (
            <>
              {/* Foods */}
              {(filterType === 'All' || filterType === 'Foods') && filteredFoods.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Apple className="w-3.5 h-3.5" /> Foods & Nutrition ({filteredFoods.length})
                  </h4>
                  <div className="space-y-1.5">
                    {filteredFoods.slice(0, 4).map(food => (
                      <div
                        key={food.id}
                        onClick={() => {
                          onSelectView('foods', food);
                          onClose();
                        }}
                        className="flex items-center justify-between p-2.5 bg-neutral-800/40 hover:bg-neutral-800/80 rounded-xl cursor-pointer transition-colors border border-neutral-800/50"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{food.name}</p>
                          <p className="text-xs text-neutral-400">
                            {food.category} • {food.calories} kcal • {food.protein}g protein per 100g
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-neutral-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Workouts */}
              {(filterType === 'All' || filterType === 'Workouts') && filteredExercises.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5" /> Exercises & Workouts ({filteredExercises.length})
                  </h4>
                  <div className="space-y-1.5">
                    {filteredExercises.slice(0, 4).map(exercise => (
                      <div
                        key={exercise.id}
                        onClick={() => {
                          onSelectView('workouts', exercise);
                          onClose();
                        }}
                        className="flex items-center justify-between p-2.5 bg-neutral-800/40 hover:bg-neutral-800/80 rounded-xl cursor-pointer transition-colors border border-neutral-800/50"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{exercise.name}</p>
                          <p className="text-xs text-neutral-400">
                            {exercise.category} • Muscle: {exercise.targetMuscle} • {exercise.difficulty}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-neutral-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recipes */}
              {(filterType === 'All' || filterType === 'Recipes') && filteredRecipes.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5" /> Recipes & Cooking ({filteredRecipes.length})
                  </h4>
                  <div className="space-y-1.5">
                    {filteredRecipes.slice(0, 3).map(recipe => (
                      <div
                        key={recipe.id}
                        onClick={() => {
                          onSelectView('recipes', recipe);
                          onClose();
                        }}
                        className="flex items-center justify-between p-2.5 bg-neutral-800/40 hover:bg-neutral-800/80 rounded-xl cursor-pointer transition-colors border border-neutral-800/50"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{recipe.name}</p>
                          <p className="text-xs text-neutral-400">
                            {recipe.prepTimeMin + recipe.cookTimeMin} mins • {recipe.nutritionPerServing.calories} kcal • {recipe.nutritionPerServing.protein}g protein
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-neutral-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Products */}
              {(filterType === 'All' || filterType === 'Products') && filteredProducts.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5" /> Store Products ({filteredProducts.length})
                  </h4>
                  <div className="space-y-1.5">
                    {filteredProducts.slice(0, 3).map(product => (
                      <div
                        key={product.id}
                        onClick={() => {
                          onSelectView('store', product);
                          onClose();
                        }}
                        className="flex items-center justify-between p-2.5 bg-neutral-800/40 hover:bg-neutral-800/80 rounded-xl cursor-pointer transition-colors border border-neutral-800/50"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{product.name}</p>
                          <p className="text-xs text-neutral-400">
                            ${product.price.toFixed(2)} • ★ {product.rating} ({product.reviewsCount} reviews)
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-neutral-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
