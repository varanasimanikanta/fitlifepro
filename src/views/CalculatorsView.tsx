import React, { useState } from 'react';
import {
  Calculator,
  Flame,
  Activity,
  Droplets,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { calculateBMR, calculateTDEE } from '../utils/fitnessCalculators.ts';

export const CalculatorsView: React.FC = () => {
  const { profile } = useAuth();

  // Interactive Calculator State
  const [calcGender, setCalcGender] = useState<'Male' | 'Female'>(profile?.gender === 'Female' ? 'Female' : 'Male');
  const [calcAge, setCalcAge] = useState<number>(26);
  const [calcHeight, setCalcHeight] = useState<number>(profile?.heightCm || 180);
  const [calcWeight, setCalcWeight] = useState<number>(profile?.weightKg || 78);
  const [calcActivity, setCalcActivity] = useState<string>('Moderately Active (3-5 days/wk)');
  const [calcGoal, setCalcGoal] = useState<string>('Muscle Building');

  // BMI Calculation
  const heightM = calcHeight / 100;
  const bmiValue = Math.round((calcWeight / (heightM * heightM)) * 10) / 10;
  let bmiCategory = 'Normal Weight';
  let bmiColor = 'text-emerald-400';
  if (bmiValue < 18.5) {
    bmiCategory = 'Underweight';
    bmiColor = 'text-cyan-400';
  } else if (bmiValue >= 25 && bmiValue < 30) {
    bmiCategory = 'Overweight';
    bmiColor = 'text-amber-400';
  } else if (bmiValue >= 30) {
    bmiCategory = 'Obese';
    bmiColor = 'text-rose-400';
  }

  // BMR Calculation (Mifflin-St Jeor)
  const bmrValue = Math.round(calculateBMR(calcWeight, calcHeight, calcAge, calcGender));

  // TDEE Calculation
  const tdeeValue = Math.round(calculateTDEE(bmrValue, calcActivity));

  // Goal-adjusted Calorie Requirements
  let targetCalories = tdeeValue;
  if (calcGoal === 'Muscle Building') targetCalories += 300;
  else if (calcGoal === 'Weight Gain') targetCalories += 500;
  else if (calcGoal === 'Fat Loss') targetCalories -= 450;
  else if (calcGoal === 'Weight Loss') targetCalories -= 600;

  // Macro distribution
  const targetProteinGrams = Math.round(calcWeight * 2.0); // 2g per kg
  const targetFatGrams = Math.round((targetCalories * 0.25) / 9); // 25% of calories
  const remainingCalories = targetCalories - (targetProteinGrams * 4 + targetFatGrams * 9);
  const targetCarbsGrams = Math.max(50, Math.round(remainingCalories / 4));

  // Water requirement (approx 35-40ml per kg)
  const targetWaterLiters = Math.round(((calcWeight * 0.038) + 0.4) * 10) / 10;

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Clinical Formulations
            </span>
            <span className="text-xs text-neutral-400">Mifflin-St Jeor & WHO Standards</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Precision Fitness & Metabolic Calculators
          </h1>
        </div>
      </div>

      {/* Main Grid: Interactive Parameters (Left) + Calculated Results (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs (5 Cols) */}
        <div className="lg:col-span-5 bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-400" />
            Biometric Inputs
          </h3>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">Gender</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Male', 'Female'] as const).map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setCalcGender(g)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    calcGender === g
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Age</label>
              <input
                type="number"
                value={calcAge}
                onChange={e => setCalcAge(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Height (cm)</label>
              <input
                type="number"
                value={calcHeight}
                onChange={e => setCalcHeight(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">Weight (kg)</label>
            <input
              type="number"
              step="0.5"
              value={calcWeight}
              onChange={e => setCalcWeight(Number(e.target.value))}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">Activity Multiplier</label>
            <select
              value={calcActivity}
              onChange={e => setCalcActivity(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="Sedentary (little to no exercise)">Sedentary (1.2x)</option>
              <option value="Lightly Active (1-3 days/wk)">Lightly Active (1.375x)</option>
              <option value="Moderately Active (3-5 days/wk)">Moderately Active (1.55x)</option>
              <option value="Very Active (6-7 days/wk)">Very Active (1.725x)</option>
              <option value="Extremely Active (twice per day)">Extremely Active (1.9x)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">Target Fitness Goal</label>
            <select
              value={calcGoal}
              onChange={e => setCalcGoal(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="Muscle Building">Muscle Building (+300 kcal lean surplus)</option>
              <option value="Weight Gain">Weight Gain (+500 kcal surplus)</option>
              <option value="Maintenance">Maintenance (TDEE baseline)</option>
              <option value="Fat Loss">Fat Loss (-450 kcal moderate deficit)</option>
              <option value="Weight Loss">Weight Loss (-600 kcal aggressive deficit)</option>
            </select>
          </div>
        </div>

        {/* Right Output Calculations (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Key Energy Balance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5">
              <span className="text-[10px] font-bold uppercase text-neutral-400 block">
                BMI Score
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <strong className={`text-2xl font-bold font-display ${bmiColor}`}>
                  {bmiValue}
                </strong>
                <span className="text-xs text-neutral-400">kg/m²</span>
              </div>
              <span className={`text-[10px] font-bold block mt-1 ${bmiColor}`}>
                {bmiCategory}
              </span>
            </div>

            <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5">
              <span className="text-[10px] font-bold uppercase text-neutral-400 block">
                Basal Metabolic (BMR)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <strong className="text-2xl font-bold font-display text-white font-mono">
                  {bmrValue}
                </strong>
                <span className="text-xs text-neutral-400">kcal</span>
              </div>
              <span className="text-[10px] text-neutral-500 block mt-1">Comatose expenditure</span>
            </div>

            <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5">
              <span className="text-[10px] font-bold uppercase text-neutral-400 block">
                Total Daily (TDEE)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <strong className="text-2xl font-bold font-display text-amber-400 font-mono">
                  {tdeeValue}
                </strong>
                <span className="text-xs text-neutral-400">kcal</span>
              </div>
              <span className="text-[10px] text-neutral-500 block mt-1">Maintenance ceiling</span>
            </div>
          </div>

          {/* Goal-Optimized Target Intake & Macros */}
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                  Recommendation for {calcGoal}
                </span>
                <h4 className="text-lg font-bold text-white mt-1">
                  Prescribed Daily Intake: <span className="text-emerald-400 font-mono">{targetCalories} kcal</span>
                </h4>
              </div>
            </div>

            {/* Macro Splits Grid */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 text-center">
                <span className="text-[10px] uppercase font-bold text-neutral-500 block">Protein</span>
                <strong className="text-cyan-400 font-mono text-lg">{targetProteinGrams}g</strong>
                <span className="text-[10px] text-neutral-500 block">
                  {targetProteinGrams * 4} kcal ({Math.round(((targetProteinGrams * 4) / targetCalories) * 100)}%)
                </span>
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 text-center">
                <span className="text-[10px] uppercase font-bold text-neutral-500 block">Carbs</span>
                <strong className="text-amber-400 font-mono text-lg">{targetCarbsGrams}g</strong>
                <span className="text-[10px] text-neutral-500 block">
                  {targetCarbsGrams * 4} kcal ({Math.round(((targetCarbsGrams * 4) / targetCalories) * 100)}%)
                </span>
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 text-center">
                <span className="text-[10px] uppercase font-bold text-neutral-500 block">Fat</span>
                <strong className="text-rose-400 font-mono text-lg">{targetFatGrams}g</strong>
                <span className="text-[10px] text-neutral-500 block">
                  {targetFatGrams * 9} kcal ({Math.round(((targetFatGrams * 9) / targetCalories) * 100)}%)
                </span>
              </div>
            </div>

            {/* Daily Water */}
            <div className="p-3 bg-cyan-950/20 border border-cyan-800/40 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-cyan-300">
                <Droplets className="w-4 h-4 text-cyan-400" />
                <span>Optimal Daily Water Target:</span>
              </div>
              <strong className="text-white font-mono text-sm">{targetWaterLiters} Liters/day</strong>
            </div>
          </div>

          {/* Scientific Formulas Explanation Box */}
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-5 space-y-2 text-xs text-neutral-400">
            <h4 className="font-bold text-white uppercase text-xs tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-emerald-400" /> Scientific Formula References
            </h4>
            <div className="space-y-1 font-mono text-[11px] bg-neutral-950 p-3 rounded-xl border border-neutral-800">
              <p>• BMR (Male) = (10 × Wt_kg) + (6.25 × Ht_cm) - (5 × Age) + 5</p>
              <p>• BMR (Female) = (10 × Wt_kg) + (6.25 × Ht_cm) - (5 × Age) - 161</p>
              <p>• TDEE = BMR × Physical Activity Factor [1.2 - 1.9]</p>
              <p>• BMI = Weight_kg / (Height_m)²</p>
            </div>
          </div>

          {/* Mandatory Healthcare & Medical Disclaimer */}
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl flex items-start gap-3 text-xs text-neutral-400">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block mb-0.5">Medical & Clinical Disclaimer</strong>
              <p>
                FITLIFE PRO calculators are designed strictly for informational and athletic conditioning
                purposes. These metrics do not replace professional clinical advice or personalized medical
                treatment. Always consult with a licensed physician or registered dietitian before beginning
                aggressive caloric alterations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
