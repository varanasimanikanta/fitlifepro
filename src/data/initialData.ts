import type {
  User,
  UserProfile,
  ScheduleItem,
  MealLog,
  WaterLog,
  SleepLog,
  WorkoutSession,
  ProgressEntry,
  AchievementBadge,
  Order,
} from '../types.ts';

export { COMPREHENSIVE_FOODS } from './foodsData.ts';
export { COMPREHENSIVE_RECIPES } from './recipesData.ts';
export { COMPREHENSIVE_EXERCISES } from './exercisesData.ts';
export { COMPREHENSIVE_WORKOUT_PLANS } from './workoutPlansData.ts';
export { COMPREHENSIVE_PRODUCTS } from './productsData.ts';

export const DEMO_USER_ID = 'usr_alex_runner_2026';
export const ADMIN_USER_ID = 'usr_admin_fitlifepro';

export const INITIAL_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'ach_streak_7',
    key: 'streak_7',
    title: '7 Day Streak',
    description: 'Logged workouts or nutrition 7 consecutive days',
    icon: 'Flame',
    unlocked: true,
    unlockedAt: '2026-09-07',
  },
  {
    id: 'ach_streak_30',
    key: 'streak_30',
    title: '30 Day Streak',
    description: 'Maintained fitness commitment for a full month',
    icon: 'Zap',
    unlocked: false,
  },
  {
    id: 'ach_first_workout',
    key: 'first_workout',
    title: 'First Workout',
    description: 'Completed your very first logged workout session',
    icon: 'Dumbbell',
    unlocked: true,
    unlockedAt: '2026-08-25',
  },
  {
    id: 'ach_first_pr',
    key: 'first_pr',
    title: 'First PR',
    description: 'Crushed a personal best record in the weight room',
    icon: 'Trophy',
    unlocked: true,
    unlockedAt: '2026-09-02',
  },
  {
    id: 'ach_10_workouts',
    key: '10_workouts',
    title: '10 Workouts Completed',
    description: 'Crossed the double-digit milestone of completed training sessions',
    icon: 'Award',
    unlocked: true,
    unlockedAt: '2026-09-08',
  },
  {
    id: 'ach_nutrition_goal',
    key: 'nutrition_goal',
    title: 'Nutrition Goal Completed',
    description: 'Hit protein and calorie targets within 5% accuracy',
    icon: 'CheckCircle2',
    unlocked: true,
    unlockedAt: '2026-09-08',
  },
];

export const INITIAL_USERS: User[] = [
  {
    id: DEMO_USER_ID,
    fullName: 'Alex Morgan',
    email: 'alex.runner@fitlifepro.com',
    phone: '+1 (555) 382-9012',
    role: 'user',
    createdAt: '2026-08-01T08:00:00.000Z',
  },
  {
    id: ADMIN_USER_ID,
    fullName: 'FitLife Administrator',
    email: 'admin@fitlifepro.com',
    phone: '+1 (555) 000-1111',
    role: 'admin',
    createdAt: '2026-07-01T08:00:00.000Z',
  },
];

export const INITIAL_PROFILES: Record<string, UserProfile> = {
  [DEMO_USER_ID]: {
    userId: DEMO_USER_ID,
    fullName: 'Alex Morgan',
    email: 'alex.runner@fitlifepro.com',
    phone: '+1 (555) 382-9012',
    dob: '1998-04-12',
    gender: 'Male',
    heightCm: 180,
    weightKg: 78.5,
    targetWeightKg: 82.0,
    fitnessLevel: 'Intermediate',
    fitnessGoal: 'Muscle Building',
    activityLevel: 'Moderately Active (3-5 days/wk)',
    dietPreference: 'Non-Vegetarian',
    foodAllergies: ['None'],
    medicalRestrictions: 'None',
    preferredWorkoutTime: '18:00',
    sleepTime: '22:30',
    wakeTime: '06:30',
    bmi: 24.2,
    bmiCategory: 'Normal weight',
    bmr: 1780,
    tdee: 2760,
    dailyCaloriesTarget: 2950,
    dailyProteinTargetGrams: 165,
    dailyCarbsTargetGrams: 370,
    dailyFatTargetGrams: 82,
    dailyFiberTargetGrams: 38,
    dailyWaterTargetLiters: 3.5,
    dailySleepTargetHours: 8,
    workoutStreakDays: 8,
  },
  [ADMIN_USER_ID]: {
    userId: ADMIN_USER_ID,
    fullName: 'FitLife Administrator',
    email: 'admin@fitlifepro.com',
    phone: '+1 (555) 000-1111',
    dob: '1990-01-01',
    gender: 'Other',
    heightCm: 175,
    weightKg: 70,
    targetWeightKg: 70,
    fitnessLevel: 'Advanced',
    fitnessGoal: 'General Fitness',
    activityLevel: 'Moderately Active (3-5 days/wk)',
    dietPreference: 'Vegetarian',
    foodAllergies: [],
    medicalRestrictions: 'None',
    preferredWorkoutTime: '07:00',
    sleepTime: '23:00',
    wakeTime: '07:00',
    bmi: 22.9,
    bmiCategory: 'Normal weight',
    bmr: 1650,
    tdee: 2500,
    dailyCaloriesTarget: 2500,
    dailyProteinTargetGrams: 140,
    dailyCarbsTargetGrams: 310,
    dailyFatTargetGrams: 70,
    dailyFiberTargetGrams: 35,
    dailyWaterTargetLiters: 3.0,
    dailySleepTargetHours: 8,
    workoutStreakDays: 14,
  },
};

export const INITIAL_SCHEDULE: ScheduleItem[] = [
  { id: 'sch_1', time: '06:30', activity: 'Wake Up & Morning Hydration', category: 'wake', reminderEnabled: true },
  { id: 'sch_2', time: '07:00', activity: '500ml Water with Himalayan Salt & Lemon', category: 'water', reminderEnabled: true },
  { id: 'sch_3', time: '07:30', activity: 'Breakfast: Overnight Protein Oats & Berries', category: 'meal', reminderEnabled: true },
  { id: 'sch_4', time: '10:30', activity: 'Mid-Morning Snack: Handful of Raw Almonds & Apple', category: 'snack', reminderEnabled: false },
  { id: 'sch_5', time: '13:00', activity: 'Lunch: Chicken & Brown Rice Bowl', category: 'meal', reminderEnabled: true },
  { id: 'sch_6', time: '16:30', activity: 'Pre-Workout Snack: Rice Cake with Peanut Butter', category: 'snack', reminderEnabled: true },
  { id: 'sch_7', time: '18:00', activity: 'Push / Chest & Triceps Workout Session', category: 'workout', reminderEnabled: true },
  { id: 'sch_8', time: '19:30', activity: 'Post-Workout Shake: Whey Isolate in Cold Water', category: 'snack', reminderEnabled: true },
  { id: 'sch_9', time: '21:00', activity: 'Dinner: Grilled Salmon / Herb Paneer & Vegetables', category: 'meal', reminderEnabled: true },
  { id: 'sch_10', time: '22:30', activity: 'Wind Down & Sleep (8 Hours Recovery)', category: 'sleep', reminderEnabled: true },
];

export const INITIAL_WATER_LOGS: WaterLog[] = [
  { id: 'wlog_1', userId: DEMO_USER_ID, date: new Date().toISOString().split('T')[0], amountMl: 500, timestamp: '07:05' },
  { id: 'wlog_2', userId: DEMO_USER_ID, date: new Date().toISOString().split('T')[0], amountMl: 750, timestamp: '10:15' },
  { id: 'wlog_3', userId: DEMO_USER_ID, date: new Date().toISOString().split('T')[0], amountMl: 600, timestamp: '13:30' },
  { id: 'wlog_4', userId: DEMO_USER_ID, date: new Date().toISOString().split('T')[0], amountMl: 500, timestamp: '16:00' },
];

export const INITIAL_MEAL_LOGS: MealLog[] = [
  {
    id: 'mlog_1',
    userId: DEMO_USER_ID,
    date: new Date().toISOString().split('T')[0],
    mealType: 'Breakfast',
    foodName: 'Berry Blast Overnight Power Oats',
    quantityGrams: 300,
    calories: 449,
    protein: 39,
    carbs: 52,
    fat: 10.6,
    fiber: 11.2,
  },
  {
    id: 'mlog_2',
    userId: DEMO_USER_ID,
    date: new Date().toISOString().split('T')[0],
    mealType: 'Lunch',
    foodName: 'Boneless Skinless Chicken Breast with Brown Rice',
    quantityGrams: 350,
    calories: 550,
    protein: 55,
    carbs: 48,
    fat: 11.2,
    fiber: 4.5,
  },
  {
    id: 'mlog_3',
    userId: DEMO_USER_ID,
    date: new Date().toISOString().split('T')[0],
    mealType: 'Mid-morning snack',
    foodName: 'Raw California Almonds',
    quantityGrams: 30,
    calories: 174,
    protein: 6.4,
    carbs: 6.5,
    fat: 15.0,
    fiber: 3.8,
  },
];

export const INITIAL_SLEEP_LOGS: SleepLog[] = [
  { id: 'slog_1', userId: DEMO_USER_ID, date: '2026-09-08', sleepTime: '22:30', wakeTime: '06:35', durationHours: 8.1, sleepGoalHours: 8.0, consistencyScore: 92, quality: 'Excellent' },
  { id: 'slog_2', userId: DEMO_USER_ID, date: '2026-09-07', sleepTime: '22:45', wakeTime: '06:40', durationHours: 7.9, sleepGoalHours: 8.0, consistencyScore: 88, quality: 'Good' },
  { id: 'slog_3', userId: DEMO_USER_ID, date: '2026-09-06', sleepTime: '23:00', wakeTime: '07:15', durationHours: 8.25, sleepGoalHours: 8.0, consistencyScore: 85, quality: 'Good' },
  { id: 'slog_4', userId: DEMO_USER_ID, date: '2026-09-05', sleepTime: '22:15', wakeTime: '06:30', durationHours: 8.25, sleepGoalHours: 8.0, consistencyScore: 94, quality: 'Excellent' },
  { id: 'slog_5', userId: DEMO_USER_ID, date: '2026-09-04', sleepTime: '22:40', wakeTime: '06:30', durationHours: 7.8, sleepGoalHours: 8.0, consistencyScore: 90, quality: 'Good' },
];

export const INITIAL_PROGRESS: ProgressEntry[] = [
  { id: 'prog_1', userId: DEMO_USER_ID, date: '2026-08-10', weightKg: 75.8, chestCm: 101, waistCm: 84, hipsCm: 99, bicepsCm: 36.5, thighsCm: 57, steps: 9400, caloriesBurned: 2450 },
  { id: 'prog_2', userId: DEMO_USER_ID, date: '2026-08-20', weightKg: 76.6, chestCm: 102, waistCm: 83.5, hipsCm: 99.5, bicepsCm: 37.0, thighsCm: 57.5, steps: 10200, caloriesBurned: 2600 },
  { id: 'prog_3', userId: DEMO_USER_ID, date: '2026-08-30', weightKg: 77.4, chestCm: 103, waistCm: 83.0, hipsCm: 100, bicepsCm: 37.5, thighsCm: 58.0, steps: 11400, caloriesBurned: 2750 },
  { id: 'prog_4', userId: DEMO_USER_ID, date: '2026-09-08', weightKg: 78.5, chestCm: 104.5, waistCm: 82.5, hipsCm: 100.5, bicepsCm: 38.2, thighsCm: 58.8, steps: 10800, caloriesBurned: 2820, notes: 'Noticeable upper-chest fullness and lower waist measurements.' },
];

export const INITIAL_WORKOUT_SESSIONS: WorkoutSession[] = [
  {
    id: 'wksess_1',
    userId: DEMO_USER_ID,
    date: new Date().toISOString().split('T')[0],
    planName: 'Push Hypertrophy',
    durationMin: 52,
    caloriesBurned: 420,
    prCount: 1,
    exercises: [
      {
        exerciseId: 'ex_barbell_bench_press',
        exerciseName: 'Barbell Flat Bench Press',
        targetMuscle: 'Chest',
        sets: [
          { setNumber: 1, reps: 10, weightKg: 70, completed: true },
          { setNumber: 2, reps: 8, weightKg: 80, completed: true },
          { setNumber: 3, reps: 8, weightKg: 85, isPr: true, completed: true },
          { setNumber: 4, reps: 6, weightKg: 85, completed: true },
        ],
      },
      {
        exerciseId: 'ex_incline_dumbbell_press',
        exerciseName: 'Incline Dumbbell Chest Press',
        targetMuscle: 'Chest',
        sets: [
          { setNumber: 1, reps: 12, weightKg: 26, completed: true },
          { setNumber: 2, reps: 10, weightKg: 28, completed: true },
          { setNumber: 3, reps: 10, weightKg: 28, completed: true },
        ],
      },
      {
        exerciseId: 'ex_cable_tricep_pushdown',
        exerciseName: 'Rope Cable Tricep Pushdown',
        targetMuscle: 'Triceps',
        sets: [
          { setNumber: 1, reps: 15, weightKg: 25, completed: true },
          { setNumber: 2, reps: 15, weightKg: 30, completed: true },
          { setNumber: 3, reps: 12, weightKg: 32.5, completed: true },
        ],
      },
    ],
    notes: 'Great pump today! Felt strong on bench press; set a new 85kg set PR.',
  },
];
