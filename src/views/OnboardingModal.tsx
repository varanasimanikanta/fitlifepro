import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Flame,
  User as UserIcon,
  Activity,
  Target,
  Dumbbell,
  Salad,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { FitnessGoal, FitnessLevel, DietPreference } from '../types.ts';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose, onComplete }) => {
  const { register, updateProfile, profile, user } = useAuth();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    fullName: user?.fullName || 'Alex Runner',
    email: user?.email || 'alex@fitlifepro.com',
    phone: user?.phone || '+1 555-0199',
    password: 'Password123!',
    dob: profile?.dob || '1998-05-14',
    gender: (profile?.gender as any) || 'Male',
    heightCm: profile?.heightCm || 180,
    weightKg: profile?.weightKg || 78,
    targetWeightKg: profile?.targetWeightKg || 82,
    fitnessGoal: (profile?.fitnessGoal as FitnessGoal) || 'Muscle Building',
    fitnessLevel: (profile?.fitnessLevel as FitnessLevel) || 'Intermediate',
    activityLevel: profile?.activityLevel || 'Moderately Active (3-5 days/wk)',
    dietPreference: (profile?.dietPreference as DietPreference) || 'Non-Vegetarian',
    foodAllergies: profile?.foodAllergies || ['None'],
    medicalRestrictions: profile?.medicalRestrictions || 'None',
    preferredWorkoutTime: profile?.preferredWorkoutTime || '18:00',
    sleepTime: profile?.sleepTime || '22:30',
    wakeTime: profile?.wakeTime || '06:30',
  });

  if (!isOpen) return null;

  const allergyOptions = [
    'None',
    'Dairy / Lactose',
    'Peanuts',
    'Tree Nuts',
    'Gluten / Wheat',
    'Eggs',
    'Seafood / Shellfish',
    'Soy',
  ];

  const toggleAllergy = (allergy: string) => {
    if (allergy === 'None') {
      setFormData(prev => ({ ...prev, foodAllergies: ['None'] }));
      return;
    }
    const current = formData.foodAllergies.filter(a => a !== 'None');
    if (current.includes(allergy)) {
      const next = current.filter(a => a !== allergy);
      setFormData(prev => ({ ...prev, foodAllergies: next.length === 0 ? ['None'] : next }));
    } else {
      setFormData(prev => ({ ...prev, foodAllergies: [...current, allergy] }));
    }
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      if (user) {
        // Update existing user profile
        await updateProfile({
          dob: formData.dob,
          gender: formData.gender,
          heightCm: Number(formData.heightCm),
          weightKg: Number(formData.weightKg),
          targetWeightKg: Number(formData.targetWeightKg),
          fitnessGoal: formData.fitnessGoal,
          fitnessLevel: formData.fitnessLevel,
          activityLevel: formData.activityLevel,
          dietPreference: formData.dietPreference,
          foodAllergies: formData.foodAllergies,
          medicalRestrictions: formData.medicalRestrictions,
          preferredWorkoutTime: formData.preferredWorkoutTime,
          sleepTime: formData.sleepTime,
          wakeTime: formData.wakeTime,
        });
      } else {
        // New Registration
        await register(formData);
      }
      onComplete();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to complete profile setup');
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepTitles = [
    'Account & Identity',
    'Body Metrics',
    'Fitness Goals',
    'Training Experience',
    'Nutrition & Allergies',
    'Daily Schedule',
    'Personalized Engine',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Flame className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">FITLIFE PRO Onboarding</h2>
              <p className="text-xs text-neutral-400">
                Step {step} of 7: {stepTitles[step - 1]}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper indicator */}
        <div className="w-full bg-neutral-950 px-6 py-2.5 border-b border-neutral-800/60 flex items-center justify-between gap-1">
          {[1, 2, 3, 4, 5, 6, 7].map(num => (
            <div
              key={num}
              className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                num < step
                  ? 'bg-emerald-500'
                  : num === step
                  ? 'bg-emerald-400 shadow-sm shadow-emerald-400'
                  : 'bg-neutral-800'
              }`}
            />
          ))}
        </div>

        {/* Body content */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-sm text-neutral-200">
          {errorMessage && (
            <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-xl text-rose-300 text-xs">
              {errorMessage}
            </div>
          )}

          {/* STEP 1: Account Info */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                <UserIcon className="w-4 h-4" /> User Credentials & Contact
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="e.g. Alex Morgan"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="alex@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="+1 (555) 019-2834"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={e => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Body Information */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                <Activity className="w-4 h-4" /> Physical Composition
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Biological Gender</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Male', 'Female', 'Other'].map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setFormData({ ...formData, gender: g })}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold ${
                          formData.gender === g
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Height (cm): <strong className="text-white">{formData.heightCm} cm</strong>
                  </label>
                  <input
                    type="range"
                    min="120"
                    max="220"
                    value={formData.heightCm}
                    onChange={e => setFormData({ ...formData, heightCm: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Current Weight: <strong className="text-white">{formData.weightKg} kg</strong>
                  </label>
                  <input
                    type="range"
                    min="40"
                    max="160"
                    step="0.5"
                    value={formData.weightKg}
                    onChange={e => setFormData({ ...formData, weightKg: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Target Weight: <strong className="text-white">{formData.targetWeightKg} kg</strong>
                  </label>
                  <input
                    type="range"
                    min="40"
                    max="160"
                    step="0.5"
                    value={formData.targetWeightKg}
                    onChange={e => setFormData({ ...formData, targetWeightKg: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>
              <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-xs flex justify-between items-center text-neutral-400">
                <span>Calculated Initial BMI:</span>
                <strong className="text-emerald-400 font-mono text-sm">
                  {(formData.weightKg / Math.pow(formData.heightCm / 100, 2)).toFixed(1)} kg/m²
                </strong>
              </div>
            </div>
          )}

          {/* STEP 3: Fitness Goal */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                <Target className="w-4 h-4" /> Primary Fitness Objective
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  'Weight Gain',
                  'Muscle Building',
                  'Fat Loss',
                  'Weight Loss',
                  'Maintenance',
                  'Strength',
                  'Endurance',
                  'General Fitness',
                ].map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setFormData({ ...formData, fitnessGoal: g as FitnessGoal })}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                      formData.fitnessGoal === g
                        ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-md shadow-emerald-500/10 ring-1 ring-emerald-500'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                    }`}
                  >
                    <span className="text-xs font-bold">{g}</span>
                    <span className="text-[10px] text-neutral-400 mt-2">
                      {g === 'Muscle Building'
                        ? 'Hypertrophy & high protein'
                        : g === 'Fat Loss'
                        ? 'Calorie deficit & conditioning'
                        : 'Balanced longevity'}
                    </span>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1 mt-3">
                  Weekly Activity Level
                </label>
                <select
                  value={formData.activityLevel}
                  onChange={e => setFormData({ ...formData, activityLevel: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Sedentary (little to no exercise)">Sedentary (desk job, minimal movement)</option>
                  <option value="Lightly Active (1-3 days/wk)">Lightly Active (1-3 workouts per week)</option>
                  <option value="Moderately Active (3-5 days/wk)">Moderately Active (3-5 workouts per week)</option>
                  <option value="Very Active (6-7 days/wk)">Very Active (6-7 intense training sessions)</option>
                  <option value="Extremely Active (twice per day)">Extremely Active (Athletic training, 2x daily)</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 4: Fitness Level */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                <Dumbbell className="w-4 h-4" /> Training Tier & Volume
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    level: 'Beginner',
                    desc: '0-6 months training. Focus on foundational form, core stability, and habit formation (3 days/wk).',
                  },
                  {
                    level: 'Intermediate',
                    desc: '6-24 months training. Upper/Lower or PPL splits, progressive overload tracking (4-5 days/wk).',
                  },
                  {
                    level: 'Advanced',
                    desc: '2-5 years consistent lifting. High intensity, periodized volume, targeted weak points (5-6 days/wk).',
                  },
                  {
                    level: 'Professional',
                    desc: 'Elite athletes & competitors. Maximum intensity, recovery monitoring, peak conditioning.',
                  },
                ].map(item => (
                  <button
                    key={item.level}
                    type="button"
                    onClick={() => setFormData({ ...formData, fitnessLevel: item.level as FitnessLevel })}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      formData.fitnessLevel === item.level
                        ? 'bg-emerald-500/20 border-emerald-500 text-white ring-1 ring-emerald-500'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-white">{item.level}</span>
                      {formData.fitnessLevel === item.level && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-xs text-neutral-400">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: Nutrition & Allergies */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                <Salad className="w-4 h-4" /> Dietary Preferences & Restrictions
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Diet Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Non-Vegetarian', 'Vegetarian', 'Vegan', 'Eggetarian', 'Keto', 'High Protein'].map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setFormData({ ...formData, dietPreference: d as DietPreference })}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold ${
                        formData.dietPreference === d
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Food Allergies</label>
                <div className="flex flex-wrap gap-2">
                  {allergyOptions.map(allergy => {
                    const isSelected = formData.foodAllergies.includes(allergy);
                    return (
                      <button
                        key={allergy}
                        type="button"
                        onClick={() => toggleAllergy(allergy)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                          isSelected
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {allergy}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Medical / Dietary Restrictions (Injuries, Conditions)
                </label>
                <input
                  type="text"
                  value={formData.medicalRestrictions}
                  onChange={e => setFormData({ ...formData, medicalRestrictions: e.target.value })}
                  placeholder="e.g. Mild lower back strain, no refined sugars"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 6: Daily Schedule */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                <Clock className="w-4 h-4" /> Circadian Rhythm & Training Time
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Wake-up Time</label>
                  <input
                    type="time"
                    value={formData.wakeTime}
                    onChange={e => setFormData({ ...formData, wakeTime: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Preferred Workout</label>
                  <input
                    type="time"
                    value={formData.preferredWorkoutTime}
                    onChange={e => setFormData({ ...formData, preferredWorkoutTime: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Bedtime / Sleep</label>
                  <input
                    type="time"
                    value={formData.sleepTime}
                    onChange={e => setFormData({ ...formData, sleepTime: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-400">
                <p>
                  FITLIFE PRO will automatically schedule your meal alerts, pre-workout nutrition, and
                  hydration reminders centered around your active window.
                </p>
              </div>
            </div>
          )}

          {/* STEP 7: Personalized Engine Confirmation */}
          {step === 7 && (
            <div className="space-y-4 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-400 text-neutral-950 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20 animate-bounce">
                <Sparkles className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-display text-white">
                  Your Blueprint is Ready, {formData.fullName.split(' ')[0]}!
                </h3>
                <p className="text-xs text-neutral-400 max-w-md mx-auto mt-1">
                  Our algorithm has formulated your exact caloric expenditure, macro partition, and
                  workout program tailored for <strong>{formData.fitnessGoal}</strong>.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
                  <span className="text-[10px] uppercase text-neutral-500 font-bold block">
                    Daily Calories
                  </span>
                  <span className="text-lg font-bold text-emerald-400 font-mono">
                    {formData.fitnessGoal.includes('Loss') ? '2,100' : '2,650'} kcal
                  </span>
                </div>
                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
                  <span className="text-[10px] uppercase text-neutral-500 font-bold block">
                    Daily Protein
                  </span>
                  <span className="text-lg font-bold text-cyan-400 font-mono">
                    {Math.round(formData.weightKg * 2.0)}g
                  </span>
                </div>
                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
                  <span className="text-[10px] uppercase text-neutral-500 font-bold block">
                    Water Target
                  </span>
                  <span className="text-lg font-bold text-blue-400 font-mono">3.2 Liters</span>
                </div>
                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
                  <span className="text-[10px] uppercase text-neutral-500 font-bold block">
                    Sleep Goal
                  </span>
                  <span className="text-lg font-bold text-indigo-400 font-mono">8.0 Hours</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Buttons */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-800 bg-neutral-950">
          {step > 1 ? (
            <button
              onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-1.5 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold rounded-xl transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < 7 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              className="flex items-center gap-1.5 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl transition-colors shadow-lg shadow-emerald-500/20"
            >
              <span>Next Step</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black text-xs font-extrabold rounded-xl transition-all shadow-lg shadow-emerald-500/30"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Generating Dashboard...' : 'Launch FITLIFE PRO'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
