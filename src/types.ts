export type FitnessGoal =
  | 'Weight Gain'
  | 'Muscle Building'
  | 'Fat Loss'
  | 'Weight Loss'
  | 'Maintenance'
  | 'Strength'
  | 'Endurance'
  | 'General Fitness';

export type FitnessLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';

export type ActivityLevel =
  | 'Sedentary (office job, little movement)'
  | 'Lightly Active (1-3 days/wk)'
  | 'Moderately Active (3-5 days/wk)'
  | 'Very Active (6-7 days/wk)'
  | 'Extremely Active (physical job & training)';

export type DietPreference =
  | 'Vegetarian'
  | 'Non-Vegetarian'
  | 'Vegan'
  | 'Eggetarian'
  | 'Keto'
  | 'Pescatarian';

export type AppTheme =
  | 'cyan-titanium'
  | 'clean-light'
  | 'emerald-dark'
  | 'crimson-ember'
  | 'midnight-violet';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  fitnessLevel: FitnessLevel;
  fitnessGoal: FitnessGoal;
  activityLevel: ActivityLevel;
  dietPreference: DietPreference;
  foodAllergies: string[];
  medicalRestrictions: string;
  preferredWorkoutTime: string;
  sleepTime: string;
  wakeTime: string;
  // Calculated stats & daily targets
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  dailyCaloriesTarget: number;
  dailyProteinTargetGrams: number;
  dailyCarbsTargetGrams: number;
  dailyFatTargetGrams: number;
  dailyFiberTargetGrams: number;
  dailyWaterTargetLiters: number;
  dailySleepTargetHours: number;
  workoutStreakDays: number;
}

export interface FoodItem {
  id: string;
  name: string;
  category:
    | 'Chicken'
    | 'Eggs'
    | 'Fish'
    | 'Meat'
    | 'Milk'
    | 'Curd/Yogurt'
    | 'Paneer'
    | 'Cheese'
    | 'Dal'
    | 'Beans'
    | 'Chickpeas'
    | 'Soy'
    | 'Tofu'
    | 'Rice'
    | 'Oats'
    | 'Wheat'
    | 'Ragi'
    | 'Millet'
    | 'Sweet Potato'
    | 'Potato'
    | 'Fruits'
    | 'Vegetables'
    | 'Nuts'
    | 'Seeds'
    | 'Peanut Butter'
    | 'Protein-rich foods'
    | 'Vegetarian foods'
    | 'Non-vegetarian foods'
    | 'Vegan foods'
    | string;
  dietType: 'Vegetarian' | 'Non-Vegetarian' | 'Vegan';
  // Per 100g reference values (verified approximations based on USDA FoodData Central)
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodiumMg: number;
  calciumMg: number;
  ironMg: number;
  potassiumMg: number;
  vitamins: string;
  defaultServingGrams: number;
  servingUnitName: string;
  benefits: string[];
  bestTimeToEat: string;
  suitableGoals: FitnessGoal[];
  verifiedSource: string;
  imageUrl?: string;
}

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface CookingStep {
  stepNumber: number;
  phase: 'Preparation' | 'Washing' | 'Cutting' | 'Cooking' | 'Mixing' | 'Serving';
  instruction: string;
  tip?: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  category: string;
  dietType: 'Vegetarian' | 'Non-Vegetarian' | 'Vegan';
  prepTimeMin: number;
  cookTimeMin: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
  requiredEquipment: string[];
  ingredients: RecipeIngredient[];
  cookingProcess: CookingStep[];
  storageInstructions: string;
  nutritionPerServing: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  suitableGoals: FitnessGoal[];
  imageUrl: string;
}

export interface Exercise {
  id: string;
  name: string;
  category:
    | 'Chest'
    | 'Back'
    | 'Shoulders'
    | 'Biceps'
    | 'Triceps'
    | 'Legs'
    | 'Glutes'
    | 'Abs'
    | 'Full Body'
    | 'Cardio'
    | 'HIIT'
    | 'Strength'
    | 'Mobility'
    | 'Stretching';
  targetMuscle: string;
  secondaryMuscles: string[];
  equipment: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';
  defaultSets: number;
  defaultReps: string;
  defaultRestSec: number;
  estimatedDurationMin: number;
  caloriesEstimate: number;
  instructions: string[];
  commonMistakes: string[];
  safetyTips: string[];
  demoVideoPlaceholder: string;
  iconName?: string;
}

export interface WorkoutPlanDay {
  dayNumber?: number;
  dayName: string;
  focus: string;
  isRestDay?: boolean;
  exerciseIds?: string[];
  exercises: {
    exerciseId: string;
    exerciseName: string;
    targetMuscle: string;
    sets: number;
    reps: string;
    restSec: number;
  }[];
}

export interface WorkoutPlan {
  id: string;
  level?: FitnessLevel;
  fitnessLevel?: FitnessLevel;
  tier?: string;
  goal?: string;
  durationWeeks?: number;
  daysPerWeek?: number;
  totalWorkouts?: number;
  estimatedMinutesPerSession?: number;
  estimatedDurationMin?: number;
  featuredImage?: string;
  name?: string;
  title?: string;
  description: string;
  splitType?: string;
  weeklySchedule?: WorkoutPlanDay[];
  schedule?: any[];
  nutritionTips?: string[];
  recoveryProtocol?: string[];
  exercises?: {
    exerciseId: string;
    exerciseName?: string;
    targetMuscle?: string;
    sets: number;
    reps: string | number;
    restSeconds?: number;
    restSec?: number;
  }[];
}

export interface WorkoutSetLog {
  setNumber: number;
  reps: number;
  weightKg: number;
  isPr?: boolean;
  completed: boolean;
}

export interface WorkoutSessionExerciseLog {
  exerciseId: string;
  exerciseName: string;
  targetMuscle: string;
  sets: WorkoutSetLog[];
}

export interface WorkoutSession {
  id: string;
  userId: string;
  date: string;
  planName: string;
  durationMin: number;
  caloriesBurned: number;
  exercises: WorkoutSessionExerciseLog[];
  prCount: number;
  notes?: string;
}

export type MealType =
  | 'Early morning'
  | 'Breakfast'
  | 'Mid-morning snack'
  | 'Lunch'
  | 'Pre-workout'
  | 'Post-workout'
  | 'Evening snack'
  | 'Dinner'
  | 'Before bed'
  | 'Drinks';

export interface MealLog {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  foodName: string;
  quantityGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface WaterLog {
  id: string;
  userId: string;
  date: string;
  amountMl: number;
  timestamp: string;
}

export interface SleepLog {
  id: string;
  userId: string;
  date: string;
  sleepTime: string;
  wakeTime: string;
  durationHours: number;
  sleepGoalHours: number;
  consistencyScore: number; // 0 - 100
  quality: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  notes?: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  title?: string;
  activity?: string;
  category: 'wake' | 'water' | 'meal' | 'workout' | 'sleep' | 'snack' | 'supplement';
  reminderEnabled: boolean;
}

export interface ProgressEntry {
  id: string;
  userId: string;
  date: string;
  weightKg: number;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  bicepsCm?: number;
  thighsCm?: number;
  steps?: number;
  caloriesBurned?: number;
  photoUrl?: string;
  notes?: string;
}

export interface AchievementBadge {
  id: string;
  key: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface Product {
  id: string;
  name: string;
  brand?: string;
  category:
    | 'Protein foods'
    | 'Healthy snacks'
    | 'Oats'
    | 'Peanut butter'
    | 'Dry fruits'
    | 'Nuts'
    | 'Seeds'
    | 'Fitness accessories'
    | 'Gym equipment'
    | 'Shakers'
    | 'Water bottles'
    | 'Workout clothing'
    | 'Apparel'
    | 'Protein'
    | 'Creatine'
    | 'Pre-Workout'
    | 'Vitamins'
    | 'Nuts & Seeds'
    | string;
  price: number;
  originalPrice?: number;
  rating?: number;
  reviewsCount?: number;
  reviewCount?: number;
  image?: string;
  imageUrl?: string;
  description: string;
  shortSpecs?: string | string[];
  nutritionHighlight?: string;
  weightOrSize?: string;
  flavorOrColor?: string;
  isBestseller?: boolean;
  isFeatured?: boolean;
  suitableGoals?: FitnessGoal[];
  inStock: boolean;
  stockCount?: number;
  organic?: boolean;
  nutrition?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber?: number;
  };
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DeliveryLocation {
  latitude?: number;
  longitude?: number;
  lat?: number;
  lng?: number;
  formattedAddress?: string;
  address?: string;
  street?: string;
  aptSuite?: string;
  city?: string;
  state?: string;
  zip?: string;
  recipientName?: string;
  phone?: string;
  instructions?: string;
}

export interface TrackingCheckpoint {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  completed: boolean;
  current?: boolean;
}

export interface OrderTracking {
  trackingNumber?: string;
  carrier?: string;
  estimatedDeliveryTime?: string;
  orderId?: string;
  status?: string;
  driverName?: string;
  driverPhone?: string;
  driverVehicle?: string;
  currentStage?: 'Order Confirmed' | 'Hub Dispatched' | 'Out for Delivery' | 'Delivered';
  stageProgressPercent?: number;
  driver?: {
    name: string;
    vehicle: string;
    phone: string;
    rating: number;
    deliveriesCount: number;
    photoUrl?: string;
  };
  currentCoordinates: {
    lat: number;
    lng: number;
  };
  warehouseCoordinates?: {
    lat: number;
    lng: number;
    name: string;
  };
  destinationCoordinates: {
    lat: number;
    lng: number;
    address?: string;
  };
  speedMph?: number;
  estimatedMinutesAway?: number;
  estimatedArrivalMin?: number;
  lastUpdated?: string;
  checkpoints?: TrackingCheckpoint[];
}

export type PaymentMethodType =
  | 'card'
  | 'upi'
  | 'wallet'
  | 'cod'
  | 'Card'
  | 'UPI'
  | 'Wallet'
  | 'COD'
  | 'Apple Pay'
  | 'Google Pay'
  | string;

export interface Order {
  id: string;
  userId: string;
  date: string;
  items: CartItem[];
  subtotal?: number;
  discountAmount?: number;
  discountCode?: string;
  taxAmount?: number;
  shippingAmount?: number;
  totalAmount: number;
  shippingAddress: string;
  deliveryLocation?: DeliveryLocation;
  paymentMethod?: PaymentMethodType;
  paymentStatus?: 'Paid' | 'Authorized' | 'Pending';
  paymentDetails?: {
    cardBrand?: string;
    cardLast4?: string;
    upiId?: string;
    walletProvider?: string;
  };
  status: 'Processing' | 'Shipped' | 'Delivered';
  tracking?: OrderTracking;
}

export interface FitAIMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  medicalDisclaimer?: boolean;
}
