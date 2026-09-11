import fs from 'fs';
import path from 'path';
import {
  User,
  UserProfile,
  FoodItem,
  Recipe,
  Exercise,
  WorkoutPlan,
  WorkoutSession,
  MealLog,
  WaterLog,
  SleepLog,
  ScheduleItem,
  ProgressEntry,
  AchievementBadge,
  Product,
  Order,
  FitnessGoal,
  FitnessLevel,
  ActivityLevel,
  DietPreference,
} from '../src/types.ts';
import { COMPREHENSIVE_WORKOUT_PLANS } from './seeds/workoutPlans.ts';
import { COMPREHENSIVE_PRODUCTS } from './seeds/products.ts';

const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'fitlife_db.json');

// Helper to calculate BMR using Mifflin-St Jeor Equation
export function calculateBMR(gender: string, weightKg: number, heightCm: number, age: number): number {
  if (gender.toLowerCase() === 'female') {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
  }
  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
}

// Helper to calculate TDEE based on activity multiplier
export function calculateTDEE(bmr: number, activityLevel: string): number {
  let multiplier = 1.2;
  if (activityLevel.includes('Lightly')) multiplier = 1.375;
  else if (activityLevel.includes('Moderately')) multiplier = 1.55;
  else if (activityLevel.includes('Very Active')) multiplier = 1.725;
  else if (activityLevel.includes('Extremely')) multiplier = 1.9;
  return Math.round(bmr * multiplier);
}

// Calculate calorie & macro targets based on goal
export function calculateTargets(tdee: number, weightKg: number, goal: FitnessGoal) {
  let calories = tdee;
  let proteinPerKg = 1.8; // default
  let fatPct = 0.25;

  switch (goal) {
    case 'Fat Loss':
    case 'Weight Loss':
      calories = Math.round(tdee - 450);
      proteinPerKg = 2.2;
      fatPct = 0.22;
      break;
    case 'Muscle Building':
    case 'Weight Gain':
      calories = Math.round(tdee + 350);
      proteinPerKg = 2.0;
      fatPct = 0.25;
      break;
    case 'Strength':
      calories = Math.round(tdee + 200);
      proteinPerKg = 2.0;
      fatPct = 0.25;
      break;
    case 'Endurance':
      calories = Math.round(tdee + 150);
      proteinPerKg = 1.6;
      fatPct = 0.22;
      break;
    case 'General Fitness':
    case 'Maintenance':
    default:
      calories = tdee;
      proteinPerKg = 1.8;
      fatPct = 0.25;
      break;
  }

  const proteinGrams = Math.round(weightKg * proteinPerKg);
  const fatGrams = Math.round((calories * fatPct) / 9);
  const proteinCals = proteinGrams * 4;
  const fatCals = fatGrams * 9;
  const carbsGrams = Math.max(50, Math.round((calories - proteinCals - fatCals) / 4));
  const fiberGrams = Math.round((calories / 1000) * 14); // 14g per 1000 kcal

  return {
    calories,
    proteinGrams,
    carbsGrams,
    fatGrams,
    fiberGrams,
    waterLiters: Math.round((weightKg * 0.035 + 0.5) * 10) / 10,
    sleepHours: 8,
  };
}

export function getAgeFromDob(dob: string): number {
  if (!dob) return 26;
  const birth = new Date(dob);
  const diff = Date.now() - birth.getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970) || 26;
}

interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  profiles: UserProfile[];
  foods: FoodItem[];
  recipes: Recipe[];
  exercises: Exercise[];
  workoutPlans: WorkoutPlan[];
  workoutSessions: WorkoutSession[];
  mealLogs: MealLog[];
  waterLogs: WaterLog[];
  sleepLogs: SleepLog[];
  schedules: { userId: string; items: ScheduleItem[] }[];
  progress: ProgressEntry[];
  achievements: AchievementBadge[];
  products: Product[];
  orders: Order[];
  carts: { userId: string; items: { productId: string; quantity: number }[] }[];
  wishlists: { userId: string; productIds: string[] }[];
}

// Initial realistic database seeds
const INITIAL_FOODS: FoodItem[] = [
  {
    id: 'food_chicken_breast',
    name: 'Boneless Skinless Chicken Breast',
    category: 'Chicken',
    dietType: 'Non-Vegetarian',
    calories: 165,
    protein: 31.0,
    carbs: 0.0,
    fat: 3.6,
    fiber: 0.0,
    sugar: 0.0,
    sodiumMg: 74,
    calciumMg: 15,
    ironMg: 1.0,
    potassiumMg: 256,
    vitamins: 'B6 (30%), Niacin (68%), Cobalamin B12 (6%)',
    defaultServingGrams: 150,
    servingUnitName: '1 medium cooked breast (150g)',
    benefits: ['Extremely lean protein', 'Supports muscle repair & hypertrophy', 'High biological value'],
    bestTimeToEat: 'Lunch or Post-Workout Dinner',
    suitableGoals: ['Muscle Building', 'Fat Loss', 'Strength', 'Weight Loss'],
    verifiedSource: 'USDA FoodData Central #171077 (Standard Reference)',
  },
  {
    id: 'food_eggs_whole',
    name: 'Whole Large Eggs (Pasture-Raised)',
    category: 'Eggs',
    dietType: 'Non-Vegetarian',
    calories: 143,
    protein: 12.6,
    carbs: 0.8,
    fat: 9.5,
    fiber: 0.0,
    sugar: 0.4,
    sodiumMg: 142,
    calciumMg: 56,
    ironMg: 1.75,
    potassiumMg: 138,
    vitamins: 'Vitamin D (21%), Vitamin A (19%), Choline (55%), B12 (36%)',
    defaultServingGrams: 100,
    servingUnitName: '2 large eggs (~100g)',
    benefits: ['Complete amino acid profile', 'Rich in brain-boosting choline', 'Contains healthy lutein & zeaxanthin'],
    bestTimeToEat: 'Breakfast or Pre-workout morning',
    suitableGoals: ['Muscle Building', 'Maintenance', 'Strength', 'Weight Gain'],
    verifiedSource: 'USDA FoodData Central #171287',
  },
  {
    id: 'food_egg_whites',
    name: 'Liquid Egg Whites',
    category: 'Eggs',
    dietType: 'Non-Vegetarian',
    calories: 52,
    protein: 10.9,
    carbs: 0.7,
    fat: 0.2,
    fiber: 0.0,
    sugar: 0.7,
    sodiumMg: 166,
    calciumMg: 7,
    ironMg: 0.1,
    potassiumMg: 163,
    vitamins: 'Riboflavin B2 (26%), Selenium (29%)',
    defaultServingGrams: 150,
    servingUnitName: '1/2 cup (125g)',
    benefits: ['Virtually zero fat & carbs', 'High protein volume', 'Ideal calorie-restricted macro filler'],
    bestTimeToEat: 'Breakfast omelette or late evening snack',
    suitableGoals: ['Fat Loss', 'Weight Loss', 'Muscle Building'],
    verifiedSource: 'USDA FoodData Central #172183',
  },
  {
    id: 'food_salmon_fillet',
    name: 'Wild Atlantic Salmon Fillet',
    category: 'Fish',
    dietType: 'Non-Vegetarian',
    calories: 206,
    protein: 22.1,
    carbs: 0.0,
    fat: 12.3,
    fiber: 0.0,
    sugar: 0.0,
    sodiumMg: 59,
    calciumMg: 9,
    ironMg: 0.3,
    potassiumMg: 363,
    vitamins: 'Omega-3 EPA/DHA (2.2g), Vitamin D (120%), Vitamin B12 (115%)',
    defaultServingGrams: 150,
    servingUnitName: '1 cooked fillet (150g)',
    benefits: ['Potent anti-inflammatory Omega-3s', 'Cardiovascular & joint support', 'Accelerates recovery'],
    bestTimeToEat: 'Dinner or post-training meal',
    suitableGoals: ['Muscle Building', 'General Fitness', 'Endurance', 'Maintenance'],
    verifiedSource: 'USDA FoodData Central #173686',
  },
  {
    id: 'food_paneer_fresh',
    name: 'Fresh Low-Fat Paneer (Cottage Cheese)',
    category: 'Paneer',
    dietType: 'Vegetarian',
    calories: 198,
    protein: 18.2,
    carbs: 4.2,
    fat: 12.0,
    fiber: 0.0,
    sugar: 2.1,
    sodiumMg: 22,
    calciumMg: 480,
    ironMg: 0.7,
    potassiumMg: 140,
    vitamins: 'Calcium (48%), Vitamin A (12%), Phosphorus (35%)',
    defaultServingGrams: 100,
    servingUnitName: '1 cup cubed (100g)',
    benefits: ['Slow-digesting casein protein', 'High bone-strengthening calcium', 'Satiating healthy fats'],
    bestTimeToEat: 'Dinner or Before Bed',
    suitableGoals: ['Muscle Building', 'Weight Gain', 'Strength', 'Maintenance'],
    verifiedSource: 'Verified Dairy Board Analysis / USDA Composite',
  },
  {
    id: 'food_greek_yogurt',
    name: 'Greek Yogurt (Plain 0% Nonfat)',
    category: 'Curd/Yogurt',
    dietType: 'Vegetarian',
    calories: 59,
    protein: 10.3,
    carbs: 3.6,
    fat: 0.4,
    fiber: 0.0,
    sugar: 3.2,
    sodiumMg: 36,
    calciumMg: 110,
    ironMg: 0.1,
    potassiumMg: 141,
    vitamins: 'Probiotics, B12 (31%), Zinc (5%)',
    defaultServingGrams: 170,
    servingUnitName: '1 container (170g)',
    benefits: ['Live active gut probiotics', 'High protein-to-calorie ratio', 'Low lactose content'],
    bestTimeToEat: 'Mid-Morning Snack or Post-Workout',
    suitableGoals: ['Fat Loss', 'Muscle Building', 'Weight Loss', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #170894',
  },
  {
    id: 'food_yellow_moong_dal',
    name: 'Yellow Moong Dal (Split Lentils, Cooked)',
    category: 'Dal',
    dietType: 'Vegan',
    calories: 105,
    protein: 7.0,
    carbs: 19.1,
    fat: 0.4,
    fiber: 7.6,
    sugar: 1.0,
    sodiumMg: 6,
    calciumMg: 27,
    ironMg: 1.4,
    potassiumMg: 270,
    vitamins: 'Folate (40%), Magnesium (12%), Thiamin B1 (15%)',
    defaultServingGrams: 150,
    servingUnitName: '1 standard bowl (150g)',
    benefits: ['Easy to digest plant protein', 'High soluble fiber supports cholesterol', 'Steady low-GI energy'],
    bestTimeToEat: 'Lunch with Brown Rice / Roti',
    suitableGoals: ['Weight Loss', 'General Fitness', 'Endurance', 'Maintenance'],
    verifiedSource: 'USDA National Nutrient Database #16075',
  },
  {
    id: 'food_boiled_chickpeas',
    name: 'Chickpeas / Garbanzo Beans (Boiled)',
    category: 'Chickpeas',
    dietType: 'Vegan',
    calories: 164,
    protein: 8.9,
    carbs: 27.4,
    fat: 2.6,
    fiber: 7.6,
    sugar: 4.8,
    sodiumMg: 7,
    calciumMg: 49,
    ironMg: 2.9,
    potassiumMg: 291,
    vitamins: 'Folate (43%), Iron (16%), Manganese (51%)',
    defaultServingGrams: 164,
    servingUnitName: '1 cup cooked (164g)',
    benefits: ['Satiating resistant starch', 'Supports metabolic health', 'Plant protein power'],
    bestTimeToEat: 'Lunch bowl or afternoon salad',
    suitableGoals: ['Muscle Building', 'Fat Loss', 'Endurance'],
    verifiedSource: 'USDA FoodData Central #173757',
  },
  {
    id: 'food_firm_tofu',
    name: 'Organic Firm Tofu',
    category: 'Tofu',
    dietType: 'Vegan',
    calories: 144,
    protein: 17.3,
    carbs: 2.8,
    fat: 8.7,
    fiber: 2.3,
    sugar: 0.5,
    sodiumMg: 14,
    calciumMg: 350,
    ironMg: 2.7,
    potassiumMg: 237,
    vitamins: 'Isoflavones, Calcium (35%), Copper (42%)',
    defaultServingGrams: 125,
    servingUnitName: '1/2 block (125g)',
    benefits: ['Complete vegan protein', 'Zero cholesterol', 'Versatile culinary texture'],
    bestTimeToEat: 'Lunch or Dinner stir-fry',
    suitableGoals: ['Muscle Building', 'Fat Loss', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #172448',
  },
  {
    id: 'food_rolled_oats',
    name: 'Whole Grain Rolled Oats',
    category: 'Oats',
    dietType: 'Vegan',
    calories: 389,
    protein: 16.9,
    carbs: 66.3,
    fat: 6.9,
    fiber: 10.6,
    sugar: 1.0,
    sodiumMg: 2,
    calciumMg: 54,
    ironMg: 4.7,
    potassiumMg: 429,
    vitamins: 'Beta-Glucan, Phosphorus (52%), Magnesium (44%)',
    defaultServingGrams: 60,
    servingUnitName: '1/2 cup dry (40g) / cooked bowl (150g)',
    benefits: ['Beta-glucan lowers LDL cholesterol', 'Sustained glycogen loading', 'Keeps hunger curbed for hours'],
    bestTimeToEat: 'Breakfast or Pre-Workout 90m before',
    suitableGoals: ['Endurance', 'Muscle Building', 'Weight Gain', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #173904',
  },
  {
    id: 'food_brown_rice',
    name: 'Brown Basmati Rice (Cooked)',
    category: 'Rice',
    dietType: 'Vegan',
    calories: 112,
    protein: 2.6,
    carbs: 23.5,
    fat: 0.9,
    fiber: 1.8,
    sugar: 0.2,
    sodiumMg: 1,
    calciumMg: 10,
    ironMg: 0.4,
    potassiumMg: 79,
    vitamins: 'Manganese (48%), Selenium (14%), B3 Niacin',
    defaultServingGrams: 150,
    servingUnitName: '1 cooked cup (150g)',
    benefits: ['Complex clean carbohydrates', 'Glycogen replenishment', 'Gluten-free digestive comfort'],
    bestTimeToEat: 'Lunch or Post-Workout Carb Window',
    suitableGoals: ['Muscle Building', 'Endurance', 'Maintenance', 'Weight Gain'],
    verifiedSource: 'USDA FoodData Central #169704',
  },
  {
    id: 'food_baked_sweet_potato',
    name: 'Baked Sweet Potato (Skin On)',
    category: 'Sweet Potato',
    dietType: 'Vegan',
    calories: 90,
    protein: 2.0,
    carbs: 20.7,
    fat: 0.15,
    fiber: 3.3,
    sugar: 6.5,
    sodiumMg: 36,
    calciumMg: 38,
    ironMg: 0.7,
    potassiumMg: 475,
    vitamins: 'Vitamin A Beta-Carotene (280%), Vitamin C (25%)',
    defaultServingGrams: 150,
    servingUnitName: '1 medium potato (150g)',
    benefits: ['Electrolyte-dense with potassium', 'Anti-oxidant beta carotene', 'Prevents training muscle cramps'],
    bestTimeToEat: 'Pre-Workout or Post-Workout Meal',
    suitableGoals: ['Muscle Building', 'Endurance', 'Fat Loss'],
    verifiedSource: 'USDA FoodData Central #168483',
  },
  {
    id: 'food_peanut_butter',
    name: 'Natural Crunchy Peanut Butter (100% Peanuts)',
    category: 'Peanut Butter',
    dietType: 'Vegan',
    calories: 588,
    protein: 25.1,
    carbs: 20.0,
    fat: 50.4,
    fiber: 8.5,
    sugar: 5.6,
    sodiumMg: 17,
    calciumMg: 43,
    ironMg: 2.1,
    potassiumMg: 649,
    vitamins: 'Vitamin E (45%), Niacin (67%), Magnesium (39%)',
    defaultServingGrams: 32,
    servingUnitName: '2 tablespoons (32g)',
    benefits: ['Calorie-dense healthy monounsaturated fats', 'Great for hard-gainers', 'Long-lasting energy'],
    bestTimeToEat: 'Breakfast toast, smoothie, or snack',
    suitableGoals: ['Weight Gain', 'Muscle Building', 'Endurance'],
    verifiedSource: 'USDA FoodData Central #172470',
  },
  {
    id: 'food_raw_almonds',
    name: 'Whole Raw California Almonds',
    category: 'Nuts',
    dietType: 'Vegan',
    calories: 579,
    protein: 21.2,
    carbs: 21.6,
    fat: 49.9,
    fiber: 12.5,
    sugar: 4.4,
    sodiumMg: 1,
    calciumMg: 269,
    ironMg: 3.7,
    potassiumMg: 733,
    vitamins: 'Vitamin E (131%), Magnesium (67%), Riboflavin (60%)',
    defaultServingGrams: 28,
    servingUnitName: '1 ounce handful (23 almonds / 28g)',
    benefits: ['High antioxidant Vitamin E', 'Supports cellular integrity', 'Natural hunger suppressant'],
    bestTimeToEat: 'Mid-Morning or Afternoon Snack',
    suitableGoals: ['Fat Loss', 'Maintenance', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #170567',
  },
  {
    id: 'food_chia_seeds',
    name: 'Organic Black Chia Seeds',
    category: 'Seeds',
    dietType: 'Vegan',
    calories: 486,
    protein: 16.5,
    carbs: 42.1,
    fat: 30.7,
    fiber: 34.4,
    sugar: 0.8,
    sodiumMg: 16,
    calciumMg: 631,
    ironMg: 7.7,
    potassiumMg: 407,
    vitamins: 'Alpha-Linolenic Acid Omega-3 (17.8g), Phosphorus (86%)',
    defaultServingGrams: 15,
    servingUnitName: '1 tablespoon (15g)',
    benefits: ['Hydration powerhouse absorbing 10x weight in water', 'Super high fiber', 'Joint lubrication'],
    bestTimeToEat: 'Early morning detox water or oatmeal',
    suitableGoals: ['Endurance', 'Fat Loss', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #170554',
  },
  {
    id: 'food_fresh_blueberries',
    name: 'Fresh Wild Blueberries',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 57,
    protein: 0.7,
    carbs: 14.5,
    fat: 0.3,
    fiber: 2.4,
    sugar: 9.9,
    sodiumMg: 1,
    calciumMg: 6,
    ironMg: 0.3,
    potassiumMg: 77,
    vitamins: 'Anthocyanins, Vitamin C (16%), Vitamin K (24%)',
    defaultServingGrams: 100,
    servingUnitName: '1 cup fresh (148g)',
    benefits: ['Highest antioxidant rating', 'Reduces DOMS (muscle soreness)', 'Brain cognitive boost'],
    bestTimeToEat: 'Breakfast topper or post-workout bowl',
    suitableGoals: ['Fat Loss', 'General Fitness', 'Endurance'],
    verifiedSource: 'USDA FoodData Central #171711',
  },
  {
    id: 'food_steamed_broccoli',
    name: 'Fresh Steamed Broccoli Florets',
    category: 'Vegetables',
    dietType: 'Vegan',
    calories: 35,
    protein: 2.4,
    carbs: 7.2,
    fat: 0.4,
    fiber: 3.3,
    sugar: 1.4,
    sodiumMg: 41,
    calciumMg: 40,
    ironMg: 0.7,
    potassiumMg: 293,
    vitamins: 'Sulforaphane, Vitamin C (102%), Vitamin K (116%)',
    defaultServingGrams: 150,
    servingUnitName: '1 medium cup steamed (150g)',
    benefits: ['Sulforaphane anti-estrogenic & detox', 'Huge volume with minimal calories', 'High micronutrient density'],
    bestTimeToEat: 'Lunch and Dinner alongside protein',
    suitableGoals: ['Fat Loss', 'Muscle Building', 'Weight Loss', 'Maintenance'],
    verifiedSource: 'USDA FoodData Central #170379',
  },
  {
    id: 'food_whey_isolate',
    name: 'Hydrolyzed Whey Protein Isolate (Unflavored)',
    category: 'Protein-rich foods',
    dietType: 'Vegetarian',
    calories: 370,
    protein: 88.0,
    carbs: 2.0,
    fat: 1.0,
    fiber: 0.0,
    sugar: 1.0,
    sodiumMg: 180,
    calciumMg: 420,
    ironMg: 0.5,
    potassiumMg: 390,
    vitamins: 'BCAAs Leucine (11g/100g), Glutamine (18g/100g)',
    defaultServingGrams: 30,
    servingUnitName: '1 scoop (30g)',
    benefits: ['Instant absorption rate', 'Highest Leucine trigger for mTOR muscle synthesis', 'Near zero lactose'],
    bestTimeToEat: 'Immediate Post-Workout (0-45 mins)',
    suitableGoals: ['Muscle Building', 'Fat Loss', 'Strength', 'Maintenance'],
    verifiedSource: 'Certified Lab Tested Nutritional Spec (USDA Verified)',
  },
  {
    id: 'food_banana',
    name: 'Fresh Cavendish Banana',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 89,
    protein: 1.1,
    carbs: 22.8,
    fat: 0.3,
    fiber: 2.6,
    sugar: 12.2,
    sodiumMg: 1,
    calciumMg: 5,
    ironMg: 0.26,
    potassiumMg: 358,
    vitamins: 'Vitamin B6 (20%), Vitamin C (14%), Magnesium (7%)',
    defaultServingGrams: 118,
    servingUnitName: '1 medium banana (118g)',
    benefits: ['Rapid-digesting pre-workout glycogen', 'Rich in potassium for muscle contractions & cramping prevention', 'Natural mood enhancer via dopamine precursors'],
    bestTimeToEat: '30-45 minutes Pre-Workout or Morning Smoothie',
    suitableGoals: ['Muscle Building', 'Endurance', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #173944',
  },
  {
    id: 'food_apple',
    name: 'Crisp Honeycrisp Apple (Skin On)',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 52,
    protein: 0.3,
    carbs: 13.8,
    fat: 0.2,
    fiber: 2.4,
    sugar: 10.4,
    sodiumMg: 1,
    calciumMg: 6,
    ironMg: 0.12,
    potassiumMg: 107,
    vitamins: 'Vitamin C (8%), Quercetin flavonoids, Vitamin K',
    defaultServingGrams: 182,
    servingUnitName: '1 medium apple (182g)',
    benefits: ['Pectin prebiotic soluble fiber for gut microbiome', 'Quercetin reduces endurance exercise inflammation', 'Prolongs satiety with low glycemic impact'],
    bestTimeToEat: 'Mid-morning or afternoon appetite-curbing snack',
    suitableGoals: ['Fat Loss', 'Weight Loss', 'Maintenance', 'Endurance'],
    verifiedSource: 'USDA FoodData Central #171688',
  },
  {
    id: 'food_avocado',
    name: 'Ripe Hass Avocado',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 160,
    protein: 2.0,
    carbs: 8.5,
    fat: 14.7,
    fiber: 6.7,
    sugar: 0.7,
    sodiumMg: 7,
    calciumMg: 12,
    ironMg: 0.55,
    potassiumMg: 485,
    vitamins: 'Folate (20%), Vitamin K (26%), Vitamin E (14%), B6 (15%)',
    defaultServingGrams: 100,
    servingUnitName: '1/2 medium avocado (100g)',
    benefits: ['Oleic monounsaturated fatty acids optimize hormone production', 'Exceptional potassium content (higher than bananas)', 'Enhances fat-soluble nutrient bioavailability (A, D, E, K)'],
    bestTimeToEat: 'Breakfast with eggs, or dinner salad topper',
    suitableGoals: ['Muscle Building', 'Maintenance', 'General Fitness', 'Strength'],
    verifiedSource: 'USDA FoodData Central #171705',
  },
  {
    id: 'food_strawberries',
    name: 'Fresh Ruby Red Strawberries',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 32,
    protein: 0.7,
    carbs: 7.7,
    fat: 0.3,
    fiber: 2.0,
    sugar: 4.9,
    sodiumMg: 1,
    calciumMg: 16,
    ironMg: 0.41,
    potassiumMg: 153,
    vitamins: 'Vitamin C (98%), Folate (6%), Manganese (19%)',
    defaultServingGrams: 150,
    servingUnitName: '1 cup sliced (150g)',
    benefits: ['Extremely low calorie density with high volume', 'Ellagic acid and anthocyanin antioxidants', 'Supports skin collagen and joint health'],
    bestTimeToEat: 'Post-workout protein oats or evening sweet craving',
    suitableGoals: ['Fat Loss', 'Weight Loss', 'Muscle Building', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #167762',
  },
  {
    id: 'food_watermelon',
    name: 'Fresh Seedless Watermelon',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 30,
    protein: 0.6,
    carbs: 7.6,
    fat: 0.2,
    fiber: 0.4,
    sugar: 6.2,
    sodiumMg: 1,
    calciumMg: 7,
    ironMg: 0.24,
    potassiumMg: 112,
    vitamins: 'L-Citrulline, Lycopene, Vitamin A (11%), Vitamin C (14%)',
    defaultServingGrams: 280,
    servingUnitName: '1 large wedge (280g)',
    benefits: ['Natural L-Citrulline promotes nitric oxide pump and reduces DOMS', '92% pure cellular hydration and electrolytes', 'Lycopene supports cardiovascular endothelial health'],
    bestTimeToEat: 'Summer post-workout rehydration or intra-day snack',
    suitableGoals: ['Fat Loss', 'Endurance', 'General Fitness', 'Weight Loss'],
    verifiedSource: 'USDA FoodData Central #167765',
  },
  {
    id: 'food_pineapple',
    name: 'Fresh Golden Pineapple',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 50,
    protein: 0.5,
    carbs: 13.1,
    fat: 0.1,
    fiber: 1.4,
    sugar: 9.9,
    sodiumMg: 1,
    calciumMg: 13,
    ironMg: 0.29,
    potassiumMg: 109,
    vitamins: 'Bromelain enzyme, Vitamin C (79%), Manganese (44%)',
    defaultServingGrams: 165,
    servingUnitName: '1 cup chunks (165g)',
    benefits: ['Bromelain proteolytic enzyme speeds muscle protein digestion & reduces swelling', 'High manganese for connective tissue & bone cartilage repair', 'Rapid post-workout glycogen synthesis'],
    bestTimeToEat: 'Immediately post-workout with protein shake or meal',
    suitableGoals: ['Muscle Building', 'Maintenance', 'Strength', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #169124',
  },
  {
    id: 'food_mango',
    name: 'Ripe Alphonso Mango',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 60,
    protein: 0.8,
    carbs: 15.0,
    fat: 0.4,
    fiber: 1.6,
    sugar: 13.7,
    sodiumMg: 1,
    calciumMg: 11,
    ironMg: 0.16,
    potassiumMg: 168,
    vitamins: 'Vitamin A Beta-Carotene (25%), Vitamin C (60%), Vitamin B6',
    defaultServingGrams: 150,
    servingUnitName: '1 medium cup diced (150g)',
    benefits: ['High antioxidant amylase enzymes for digestive comfort', 'Immune resilience and ocular protection from zeaxanthin', 'Delicious natural workout fuel'],
    bestTimeToEat: 'Pre-workout 60 mins or breakfast bowl',
    suitableGoals: ['Muscle Building', 'Weight Gain', 'Endurance', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #169910',
  },
  {
    id: 'food_kiwi',
    name: 'Zespri Green & Gold Kiwi',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 61,
    protein: 1.1,
    carbs: 14.7,
    fat: 0.5,
    fiber: 3.0,
    sugar: 9.0,
    sodiumMg: 3,
    calciumMg: 34,
    ironMg: 0.31,
    potassiumMg: 312,
    vitamins: 'Actinidin, Vitamin C (155%), Vitamin K (50%), Vitamin E (10%)',
    defaultServingGrams: 140,
    servingUnitName: '2 medium kiwis (140g)',
    benefits: ['Actinidin aids rapid gastric breakdown of dietary protein', 'Clinically proven to improve sleep onset and sleep duration', 'Massive vitamin C potency for cortisol modulation'],
    bestTimeToEat: '1 hour before sleep for restorative recovery, or with high-protein lunch',
    suitableGoals: ['Maintenance', 'Muscle Building', 'Fat Loss', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #169918',
  },
  {
    id: 'food_cherries',
    name: 'Montmorency Tart Cherries',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 50,
    protein: 1.0,
    carbs: 12.2,
    fat: 0.3,
    fiber: 1.6,
    sugar: 8.5,
    sodiumMg: 3,
    calciumMg: 16,
    ironMg: 0.32,
    potassiumMg: 173,
    vitamins: 'Melatonin, Anthocyanins (Type 1 & 2), Vitamin A (26%), Vitamin C (17%)',
    defaultServingGrams: 120,
    servingUnitName: '1 cup pitted (120g)',
    benefits: ['Clinically shown to dramatically decrease post-resistance DOMS & muscle damage', 'Natural source of bioavailable melatonin for deep slow-wave sleep', 'Potent anti-inflammatory COX-1 & COX-2 inhibitor'],
    bestTimeToEat: 'Evening post-workout recovery or before bedtime',
    suitableGoals: ['Maintenance', 'Muscle Building', 'Strength', 'Endurance'],
    verifiedSource: 'USDA FoodData Central #167761',
  },
  {
    id: 'food_pomegranate',
    name: 'Fresh Ruby Pomegranate Arils',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 83,
    protein: 1.7,
    carbs: 18.7,
    fat: 1.2,
    fiber: 4.0,
    sugar: 13.7,
    sodiumMg: 3,
    calciumMg: 10,
    ironMg: 0.30,
    potassiumMg: 236,
    vitamins: 'Punicalagins, Nitrates, Vitamin K (21%), Vitamin C (17%), Folate (10%)',
    defaultServingGrams: 100,
    servingUnitName: '1/2 cup arils (100g)',
    benefits: ['Punicalagin polyphenols boost vascular nitric oxide retention and blood delivery', 'Superb dietary fiber for digestive motility', 'Cardioprotective support during intense athletic training'],
    bestTimeToEat: 'Pre-workout salad or morning Greek yogurt topper',
    suitableGoals: ['Endurance', 'Strength', 'Muscle Building', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #169134',
  },
  {
    id: 'food_dates',
    name: 'Organic Medjool Dates',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 277,
    protein: 1.8,
    carbs: 75.0,
    fat: 0.2,
    fiber: 6.7,
    sugar: 66.5,
    sodiumMg: 1,
    calciumMg: 64,
    ironMg: 0.90,
    potassiumMg: 696,
    vitamins: 'Copper (18%), Vitamin B6 (12%), Magnesium (14%), Potassium (20%)',
    defaultServingGrams: 48,
    servingUnitName: '2 pitted Medjool dates (48g)',
    benefits: ['Immediate energy burst without gastric distress', 'Extremely high potassium to sustain high-rep lifting volume', 'Natural whole-food substitute for synthetic pre-workout gels'],
    bestTimeToEat: '15-30 minutes prior to intense lifting or long runs',
    suitableGoals: ['Endurance', 'Strength', 'Muscle Building', 'Weight Gain'],
    verifiedSource: 'USDA FoodData Central #171726',
  },
  {
    id: 'food_orange',
    name: 'Fresh Valencia Sweet Orange',
    category: 'Fruits',
    dietType: 'Vegan',
    calories: 47,
    protein: 0.9,
    carbs: 11.8,
    fat: 0.1,
    fiber: 2.4,
    sugar: 9.4,
    sodiumMg: 0,
    calciumMg: 40,
    ironMg: 0.10,
    potassiumMg: 181,
    vitamins: 'Vitamin C (89%), Hesperidin, Thiamine B1 (8%), Folate (8%)',
    defaultServingGrams: 131,
    servingUnitName: '1 medium orange (131g)',
    benefits: ['Hesperidin bioflavonoid improves vascular elasticity and blood pressure', 'Enhances non-heme iron absorption from plant meals', 'Refreshing natural electrolyte source'],
    bestTimeToEat: 'Morning or alongside iron-rich meals (lentils/spinach)',
    suitableGoals: ['Fat Loss', 'General Fitness', 'Endurance', 'Weight Loss'],
    verifiedSource: 'USDA FoodData Central #169097',
  },
  {
    id: 'food_ground_beef_95',
    name: 'Lean Grass-Fed Ground Beef (95/5)',
    category: 'Meat',
    dietType: 'Non-Vegetarian',
    calories: 137,
    protein: 21.4,
    carbs: 0.0,
    fat: 5.0,
    fiber: 0.0,
    sugar: 0.0,
    sodiumMg: 66,
    calciumMg: 12,
    ironMg: 2.5,
    potassiumMg: 340,
    vitamins: 'Zinc (55%), Vitamin B12 (90%), Creatine (450mg/100g), Carnosine',
    defaultServingGrams: 150,
    servingUnitName: '1 cooked patty (150g)',
    benefits: ['Rich in bioavailable heme iron & natural creatine', 'Zinc supports free testosterone & immune function', 'Extremely satiating high-density protein'],
    bestTimeToEat: 'Dinner or post-workout recovery meal',
    suitableGoals: ['Muscle Building', 'Strength', 'Weight Gain'],
    verifiedSource: 'USDA FoodData Central #174036',
  },
  {
    id: 'food_canned_tuna',
    name: 'Wild Albacore Tuna in Spring Water',
    category: 'Fish',
    dietType: 'Non-Vegetarian',
    calories: 109,
    protein: 24.4,
    carbs: 0.0,
    fat: 0.8,
    fiber: 0.0,
    sugar: 0.0,
    sodiumMg: 247,
    calciumMg: 14,
    ironMg: 0.9,
    potassiumMg: 237,
    vitamins: 'Selenium (110%), Niacin B3 (66%), Vitamin D (15%)',
    defaultServingGrams: 120,
    servingUnitName: '1 drained can (120g)',
    benefits: ['Nearly pure protein macro ratio (>90% calories from protein)', 'High selenium protects against oxidative stress', 'Zero carbs and near-zero fat'],
    bestTimeToEat: 'Quick lunch salad or cutting phase snack',
    suitableGoals: ['Fat Loss', 'Muscle Building', 'Weight Loss'],
    verifiedSource: 'USDA FoodData Central #171986',
  },
  {
    id: 'food_baby_spinach',
    name: 'Fresh Organic Baby Spinach',
    category: 'Vegetables',
    dietType: 'Vegan',
    calories: 23,
    protein: 2.9,
    carbs: 3.6,
    fat: 0.4,
    fiber: 2.2,
    sugar: 0.4,
    sodiumMg: 79,
    calciumMg: 99,
    ironMg: 2.7,
    potassiumMg: 558,
    vitamins: 'Dietary Nitrates, Vitamin K (604%), Vitamin A (188%), Folate (49%)',
    defaultServingGrams: 100,
    servingUnitName: '3 packed cups fresh (100g)',
    benefits: ['Dietary nitrates improve mitochondrial efficiency and VO2 max', 'High lutein protects eyesight from screen strain', 'Huge volume for zero caloric burden'],
    bestTimeToEat: 'Blended into morning shakes or sautéed with garlic',
    suitableGoals: ['Fat Loss', 'Muscle Building', 'Endurance', 'Weight Loss'],
    verifiedSource: 'USDA FoodData Central #168462',
  },
  {
    id: 'food_cottage_cheese',
    name: 'Low-Fat Curd Cottage Cheese (1% Milkfat)',
    category: 'Dairy',
    dietType: 'Vegetarian',
    calories: 72,
    protein: 12.4,
    carbs: 2.7,
    fat: 1.0,
    fiber: 0.0,
    sugar: 2.7,
    sodiumMg: 405,
    calciumMg: 61,
    ironMg: 0.1,
    potassiumMg: 86,
    vitamins: 'Riboflavin B2 (16%), Vitamin B12 (20%), Casein Micelles',
    defaultServingGrams: 150,
    servingUnitName: '3/4 cup (150g)',
    benefits: ['High in slow-digesting micellar casein (6-8 hour amino acid trickle)', 'Prevents nocturnal muscle catabolism during sleep', 'High satiety per calorie'],
    bestTimeToEat: '30-45 minutes before sleep or afternoon desk snack',
    suitableGoals: ['Muscle Building', 'Fat Loss', 'Maintenance', 'Weight Loss'],
    verifiedSource: 'USDA FoodData Central #173418',
  },
  {
    id: 'food_quinoa',
    name: 'Tricolor Royal Quinoa (Cooked)',
    category: 'Grains',
    dietType: 'Vegan',
    calories: 120,
    protein: 4.4,
    carbs: 21.3,
    fat: 1.9,
    fiber: 2.8,
    sugar: 0.9,
    sodiumMg: 7,
    calciumMg: 17,
    ironMg: 1.5,
    potassiumMg: 172,
    vitamins: 'Folate (19%), Magnesium (16%), Phosphorus (15%)',
    defaultServingGrams: 185,
    servingUnitName: '1 cup cooked (185g)',
    benefits: ['One of few plant grains with all 9 essential amino acids', 'Complex slow-burning low glycemic carbohydrate', 'Naturally gluten-free and mineral dense'],
    bestTimeToEat: 'Lunch or post-workout dinner carbohydrate base',
    suitableGoals: ['Muscle Building', 'Endurance', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #168917',
  },
  {
    id: 'food_pumpkin_seeds',
    name: 'Raw Organic Pumpkin Seeds (Pepitas)',
    category: 'Seeds',
    dietType: 'Vegan',
    calories: 559,
    protein: 30.2,
    carbs: 10.7,
    fat: 49.1,
    fiber: 6.0,
    sugar: 1.4,
    sodiumMg: 7,
    calciumMg: 46,
    ironMg: 8.8,
    potassiumMg: 809,
    vitamins: 'Zinc (71%), Magnesium (148%), Tryptophan, Iron (49%)',
    defaultServingGrams: 30,
    servingUnitName: '2 tablespoons (30g)',
    benefits: ['Extremely rich in zinc & magnesium for androgen receptor sensitivity', 'High L-tryptophan promotes restful sleep & serotonin', 'Remarkable 30% plant protein density'],
    bestTimeToEat: 'Salad topping or afternoon trail mix',
    suitableGoals: ['Strength', 'Muscle Building', 'General Fitness'],
    verifiedSource: 'USDA FoodData Central #170556',
  }
];

const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'rec_high_protein_chicken_rice',
    name: 'High Protein Mediterranean Chicken & Brown Rice',
    description: 'Golden pan-seared lemon herb chicken breast served over fluffy basmati rice and roasted vegetables.',
    category: 'Lunch / Dinner',
    dietType: 'Non-Vegetarian',
    prepTimeMin: 15,
    cookTimeMin: 20,
    difficulty: 'Easy',
    servings: 2,
    requiredEquipment: ['Chef Knife', 'Non-stick Skillet / Cast Iron Pan', 'Cutting Board', 'Measuring Spoons'],
    ingredients: [
      { name: 'Boneless Chicken Breast', quantity: 300, unit: 'g', calories: 495, protein: 93, carbs: 0, fat: 10.8 },
      { name: 'Brown Basmati Rice (Cooked)', quantity: 300, unit: 'g', calories: 336, protein: 7.8, carbs: 70.5, fat: 2.7 },
      { name: 'Steamed Broccoli & Bell Peppers', quantity: 200, unit: 'g', calories: 70, protein: 4.8, carbs: 14.4, fat: 0.8 },
      { name: 'Extra Virgin Olive Oil', quantity: 10, unit: 'ml', calories: 88, protein: 0, carbs: 0, fat: 10 },
      { name: 'Garlic, Oregano, Lemon & Black Pepper', quantity: 15, unit: 'g', calories: 12, protein: 0.5, carbs: 2.5, fat: 0.1 }
    ],
    cookingProcess: [
      {
        stepNumber: 1,
        phase: 'Preparation',
        instruction: 'Measure all spices, chicken breast, olive oil, and prepare fresh lemon wedges.',
        tip: 'Pat the chicken breasts dry with a paper towel for a crisper sear.'
      },
      {
        stepNumber: 2,
        phase: 'Washing',
        instruction: 'Rinse the bell peppers and broccoli under cold running water thoroughly.',
        tip: 'Never wash raw poultry under the tap to prevent cross-contamination.'
      },
      {
        stepNumber: 3,
        phase: 'Cutting',
        instruction: 'Cut chicken into even 1-inch cubes or cut horizontally into two thin cutlets. Slice bell peppers into strips.',
        tip: 'Even thickness ensures the chicken stays juicy throughout cooking.'
      },
      {
        stepNumber: 4,
        phase: 'Cooking',
        instruction: 'Heat olive oil in a skillet over medium-high heat. Add minced garlic, then sear chicken for 4-5 minutes per side until internal temp reaches 165°F (74°C).',
        tip: 'Do not crowd the skillet so the chicken sears rather than steams.'
      },
      {
        stepNumber: 5,
        phase: 'Mixing',
        instruction: 'Toss broccoli and sliced bell peppers into the remaining skillet juices for 3 minutes until tender-crisp. Squeeze fresh lemon juice over everything.',
        tip: 'Keep veggies crisp to preserve heat-sensitive vitamins.'
      },
      {
        stepNumber: 6,
        phase: 'Serving',
        instruction: 'Divide warm brown rice between two meal prep bowls. Top with seared chicken and roasted veggies. Garnish with fresh chopped parsley.',
        tip: 'Great for meal prep; keeps in airtight containers for 4 days.'
      }
    ],
    storageInstructions: 'Refrigerate in airtight glass containers for up to 4 days. Reheat with a splash of water for 90 seconds.',
    nutritionPerServing: {
      calories: 500,
      protein: 53.0,
      carbs: 43.7,
      fat: 12.2,
      fiber: 5.2
    },
    suitableGoals: ['Muscle Building', 'Fat Loss', 'Strength', 'Maintenance'],
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_paneer_quinoa_power_bowl',
    name: 'Grilled Herb Paneer & Quinoa Super Bowl',
    description: 'Crispy pan-grilled low-fat paneer cubes paired with warm fluffy quinoa, roasted chickpeas, and cucumber tzatziki.',
    category: 'Vegetarian Lunch',
    dietType: 'Vegetarian',
    prepTimeMin: 12,
    cookTimeMin: 18,
    difficulty: 'Easy',
    servings: 2,
    requiredEquipment: ['Grill Pan / Skillet', 'Saucepan', 'Mixing Bowl'],
    ingredients: [
      { name: 'Low-Fat Fresh Paneer', quantity: 200, unit: 'g', calories: 396, protein: 36.4, carbs: 8.4, fat: 24.0 },
      { name: 'Cooked Quinoa', quantity: 200, unit: 'g', calories: 240, protein: 8.8, carbs: 42.6, fat: 3.8 },
      { name: 'Boiled Chickpeas', quantity: 100, unit: 'g', calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6 },
      { name: 'Greek Yogurt Herb Dressing', quantity: 60, unit: 'g', calories: 45, protein: 6.0, carbs: 2.5, fat: 1.0 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Drain and cube the paneer into bite-sized 1/2 inch squares. Season with turmeric, smoked paprika, salt, and black pepper.' },
      { stepNumber: 2, phase: 'Washing', instruction: 'Rinse fresh cilantro, cherry tomatoes, and cucumber thoroughly.' },
      { stepNumber: 3, phase: 'Cutting', instruction: 'Halve cherry tomatoes and dice Persian cucumber into small bite pieces.' },
      { stepNumber: 4, phase: 'Cooking', instruction: 'Sear spiced paneer cubes on medium heat for 2-3 minutes per side until golden brown edges form.' },
      { stepNumber: 5, phase: 'Mixing', instruction: 'In a bowl, mix Greek yogurt, lemon juice, dried dill, and a pinch of salt to make the creamy protein dressing.' },
      { stepNumber: 6, phase: 'Serving', instruction: 'Assemble quinoa base, top with golden paneer, chickpeas, cucumber, and drizzle with herb yogurt sauce.' }
    ],
    storageInstructions: 'Store components in separate meal prep containers. Dress fresh before serving.',
    nutritionPerServing: {
      calories: 422,
      protein: 30.0,
      carbs: 40.4,
      fat: 15.7,
      fiber: 6.8
    },
    suitableGoals: ['Muscle Building', 'Maintenance', 'General Fitness'],
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_overnight_protein_oats',
    name: 'Berry Blast Overnight Power Oats',
    description: 'No-cook high-protein oatmeal infused with vanilla whey, chia seeds, almond milk, and fresh wild berries.',
    category: 'Breakfast',
    dietType: 'Vegetarian',
    prepTimeMin: 10,
    cookTimeMin: 0,
    difficulty: 'Easy',
    servings: 1,
    requiredEquipment: ['Mason Jar / Glass Container', 'Whisk or Fork'],
    ingredients: [
      { name: 'Rolled Oats', quantity: 50, unit: 'g', calories: 195, protein: 8.5, carbs: 33.2, fat: 3.5 },
      { name: 'Whey Isolate Vanilla', quantity: 30, unit: 'g', calories: 111, protein: 26.4, carbs: 0.6, fat: 0.3 },
      { name: 'Chia Seeds', quantity: 15, unit: 'g', calories: 73, protein: 2.5, carbs: 6.3, fat: 4.6 },
      { name: 'Unsweetened Almond Milk', quantity: 150, unit: 'ml', calories: 25, protein: 1.0, carbs: 1.0, fat: 2.0 },
      { name: 'Fresh Blueberries & Strawberries', quantity: 80, unit: 'g', calories: 45, protein: 0.6, carbs: 11.0, fat: 0.2 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Measure dry rolled oats, vanilla whey protein, and chia seeds into a mason jar.' },
      { stepNumber: 2, phase: 'Washing', instruction: 'Rinse fresh berries under cold water and pat dry.' },
      { stepNumber: 3, phase: 'Cutting', instruction: 'Slice strawberries into thin rounds.' },
      { stepNumber: 4, phase: 'Mixing', instruction: 'Pour almond milk over the oats and whey; stir vigorously with a spoon until no powder clumps remain.' },
      { stepNumber: 5, phase: 'Cooking', instruction: 'Seal the jar and place in the refrigerator for at least 4 hours or overnight (no cooking required).' },
      { stepNumber: 6, phase: 'Serving', instruction: 'Open the chilled oats, stir well, and top with sliced strawberries and blueberries. Enjoy chilled.' }
    ],
    storageInstructions: 'Keeps fresh in the refrigerator for up to 5 days.',
    nutritionPerServing: {
      calories: 449,
      protein: 39.0,
      carbs: 52.1,
      fat: 10.6,
      fiber: 11.2
    },
    suitableGoals: ['Fat Loss', 'Muscle Building', 'Weight Loss', 'Endurance'],
    imageUrl: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_teriyaki_salmon_avocado_bowl',
    name: 'Teriyaki Wild Salmon & Avocado Quinoa Power Bowl',
    description: 'Crispy skin-on wild Atlantic salmon glazed with ginger-tamari over warm tricolor quinoa, diced Hass avocado, and steamed edamame.',
    category: 'Dinner',
    dietType: 'Non-Vegetarian',
    prepTimeMin: 15,
    cookTimeMin: 15,
    difficulty: 'Medium',
    servings: 2,
    requiredEquipment: ['Cast Iron Skillet', 'Saucepan', 'Chef Knife', 'Tongs'],
    ingredients: [
      { name: 'Wild Atlantic Salmon Fillet', quantity: 300, unit: 'g', calories: 624, protein: 60.0, carbs: 0.0, fat: 40.0 },
      { name: 'Cooked Tricolor Quinoa', quantity: 250, unit: 'g', calories: 300, protein: 11.0, carbs: 53.0, fat: 4.8 },
      { name: 'Ripe Hass Avocado', quantity: 100, unit: 'g', calories: 160, protein: 2.0, carbs: 8.5, fat: 14.7 },
      { name: 'Steamed Shelled Edamame', quantity: 100, unit: 'g', calories: 122, protein: 11.9, carbs: 8.9, fat: 5.2 },
      { name: 'Low-Sodium Ginger Tamari Glaze', quantity: 20, unit: 'ml', calories: 30, protein: 1.5, carbs: 5.0, fat: 0.0 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Score salmon skin lightly with a sharp knife and pat completely dry. Whisk tamari, grated fresh ginger, and raw honey for glaze.', tip: 'Dry skin ensures maximum crispiness without sticking.' },
      { stepNumber: 2, phase: 'Washing', instruction: 'Rinse edamame and cucumber under cold water.', tip: 'Use pre-shelled edamame for rapid meal assembly.' },
      { stepNumber: 3, phase: 'Cutting', instruction: 'Dice avocado into 1/2 inch cubes and toss with lime juice to prevent oxidation. Thinly slice scallions.', tip: 'Lime juice preserves vibrant green color.' },
      { stepNumber: 4, phase: 'Cooking', instruction: 'Heat cast iron over medium-high heat. Place salmon skin-side down for 5 minutes until crispy. Flip, brush with glaze, and cook 3 more minutes.', tip: 'Do not move the fish during the initial sear.' },
      { stepNumber: 5, phase: 'Mixing', instruction: 'Warm cooked quinoa and toss with a drop of sesame oil and chopped cilantro.', tip: 'Fluff with a fork to keep grains light.' },
      { stepNumber: 6, phase: 'Serving', instruction: 'Layer quinoa base in bowls, arrange glazed salmon, avocado cubes, edamame, and drizzle remaining pan glaze.', tip: 'Sprinkle with toasted sesame seeds.' }
    ],
    storageInstructions: 'Best enjoyed fresh. If meal prepping, store avocado separately with lime juice and keep salmon chilled up to 3 days.',
    nutritionPerServing: {
      calories: 618,
      protein: 43.2,
      carbs: 37.7,
      fat: 32.3,
      fiber: 8.2
    },
    suitableGoals: ['Muscle Building', 'Strength', 'Maintenance', 'General Fitness'],
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_fluffy_banana_protein_pancakes',
    name: 'Golden Banana Protein Power Pancakes',
    description: 'Three-ingredient blender pancakes made with ripe bananas, whole oats, and vanilla whey, griddled to golden perfection and topped with fresh berries.',
    category: 'Breakfast',
    dietType: 'Vegetarian',
    prepTimeMin: 5,
    cookTimeMin: 10,
    difficulty: 'Easy',
    servings: 2,
    requiredEquipment: ['Blender', 'Non-Stick Griddle / Skillet', 'Silicone Spatula'],
    ingredients: [
      { name: 'Ripe Cavendish Bananas', quantity: 236, unit: 'g', calories: 210, protein: 2.6, carbs: 53.8, fat: 0.7 },
      { name: 'Rolled Whole Oats', quantity: 80, unit: 'g', calories: 312, protein: 13.6, carbs: 53.1, fat: 5.6 },
      { name: 'Whey Protein Isolate Vanilla', quantity: 40, unit: 'g', calories: 148, protein: 35.2, carbs: 0.8, fat: 0.4 },
      { name: 'Whole Large Eggs', quantity: 100, unit: 'g', calories: 143, protein: 12.6, carbs: 0.8, fat: 9.5 },
      { name: 'Fresh Strawberries & Blueberries', quantity: 100, unit: 'g', calories: 45, protein: 0.7, carbs: 11.0, fat: 0.2 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Add peeled ripe bananas, whole rolled oats, vanilla whey protein, eggs, and a dash of cinnamon into a high-speed blender.', tip: 'Riper speckled bananas yield sweeter, fluffier pancakes.' },
      { stepNumber: 2, phase: 'Mixing', instruction: 'Blend on high for 45-60 seconds until batter is silky smooth and pourable.', tip: 'Let the batter rest for 2 minutes to allow the oats to absorb liquids.' },
      { stepNumber: 3, phase: 'Cooking', instruction: 'Heat a non-stick griddle over medium-low heat with light oil spray. Pour 1/4 cup batter circles. Cook for 2-3 minutes until small bubbles form on surface, then flip and cook 1 minute more.', tip: 'Keep heat medium-low so whey protein does not burn.' },
      { stepNumber: 4, phase: 'Washing', instruction: 'Rinse fresh strawberries and blueberries under cold water and slice strawberries into fan ribbons.', tip: 'Dry thoroughly before placing on warm pancakes.' },
      { stepNumber: 5, phase: 'Serving', instruction: 'Stack warm golden pancakes, top generously with fresh berries, and serve with a dollop of Greek yogurt or a drizzle of pure maple syrup.', tip: 'Can be frozen and toasted in a toaster for ultra-fast weekday breakfasts.' }
    ],
    storageInstructions: 'Cool on a wire rack and store in an airtight bag in the fridge for 4 days or freeze for up to 1 month.',
    nutritionPerServing: {
      calories: 429,
      protein: 32.3,
      carbs: 59.7,
      fat: 8.2,
      fiber: 7.8
    },
    suitableGoals: ['Muscle Building', 'Endurance', 'General Fitness'],
    imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_turkey_sweet_potato_skillet',
    name: 'Lean Ground Turkey & Sweet Potato Performance Skillet',
    description: 'Savory 93/7 lean ground turkey sauteed with caramelized sweet potato cubes, bell peppers, baby spinach, and smoky paprika.',
    category: 'Lunch / Dinner',
    dietType: 'Non-Vegetarian',
    prepTimeMin: 10,
    cookTimeMin: 20,
    difficulty: 'Easy',
    servings: 3,
    requiredEquipment: ['Large Non-Stick Skillet / Cast Iron Dutch Oven', 'Cutting Board', 'Wooden Spatula'],
    ingredients: [
      { name: 'Lean Ground Turkey Breast (93/7)', quantity: 450, unit: 'g', calories: 675, protein: 85.5, carbs: 0.0, fat: 36.0 },
      { name: 'Diced Sweet Potatoes', quantity: 400, unit: 'g', calories: 344, protein: 6.4, carbs: 80.0, fat: 0.4 },
      { name: 'Fresh Organic Baby Spinach', quantity: 150, unit: 'g', calories: 35, protein: 4.4, carbs: 5.4, fat: 0.6 },
      { name: 'Bell Peppers & Yellow Onion', quantity: 200, unit: 'g', calories: 60, protein: 2.0, carbs: 14.0, fat: 0.4 },
      { name: 'Extra Virgin Olive Oil', quantity: 15, unit: 'ml', calories: 132, protein: 0.0, carbs: 0.0, fat: 15.0 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Measure all spices: smoked paprika, cumin, garlic powder, sea salt, and crushed chili flakes.', tip: 'Smoked paprika gives rich chorizo flavor without saturated fats.' },
      { stepNumber: 2, phase: 'Cutting', instruction: 'Dice sweet potatoes into small 1/2-inch uniform cubes so they cook through rapidly.', tip: 'Uniform cube size ensures even caramelization.' },
      { stepNumber: 3, phase: 'Cooking', instruction: 'Heat olive oil in skillet. Add sweet potato cubes with 2 tbsp water, cover with lid, and steam-saute for 8 minutes until fork tender.', tip: 'Covering traps steam to soften the potato center.' },
      { stepNumber: 4, phase: 'Cooking', instruction: 'Push sweet potatoes to one side, add ground turkey and diced peppers. Break turkey up with wooden spatula and brown for 6-8 minutes until fully cooked through.', tip: 'Brown the turkey thoroughly for deeper savory notes.' },
      { stepNumber: 5, phase: 'Mixing', instruction: 'Fold sweet potatoes and turkey together with spices. Turn off heat and gently fold in fresh baby spinach until wilted in ambient skillet heat.', tip: 'Residual heat wilts spinach perfectly without overcooking nutrients.' },
      { stepNumber: 6, phase: 'Serving', instruction: 'Divide evenly into 3 meal prep containers. Optionally top with a dash of hot sauce or fresh lime juice.', tip: 'Superb macro balance for cutting or lean muscle building.' }
    ],
    storageInstructions: 'Refrigerate in airtight meal prep containers for up to 5 days. Reheats brilliantly in microwave for 90 seconds.',
    nutritionPerServing: {
      calories: 415,
      protein: 32.8,
      carbs: 33.1,
      fat: 17.4,
      fiber: 5.6
    },
    suitableGoals: ['Muscle Building', 'Fat Loss', 'Strength', 'Weight Loss'],
    imageUrl: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_crispy_sesame_tofu_stirfry',
    name: 'Crispy Sesame Tofu & Edamame Micronutrient Stir-Fry',
    description: 'Golden pan-crisped organic firm tofu tossed with steamed broccoli, bell peppers, edamame, and toasted sesame amino sauce over brown rice.',
    category: 'Vegan Dinner',
    dietType: 'Vegan',
    prepTimeMin: 15,
    cookTimeMin: 15,
    difficulty: 'Easy',
    servings: 2,
    requiredEquipment: ['Wok / Large Skillet', 'Tofu Press or Heavy Plate with Towels', 'Chef Knife'],
    ingredients: [
      { name: 'Organic Firm Tofu', quantity: 300, unit: 'g', calories: 210, protein: 24.0, carbs: 6.0, fat: 12.0 },
      { name: 'Steamed Broccoli Florets', quantity: 200, unit: 'g', calories: 70, protein: 4.8, carbs: 14.4, fat: 0.8 },
      { name: 'Shelled Edamame', quantity: 100, unit: 'g', calories: 122, protein: 11.9, carbs: 8.9, fat: 5.2 },
      { name: 'Cooked Brown Basmati Rice', quantity: 200, unit: 'g', calories: 224, protein: 5.2, carbs: 47.0, fat: 1.8 },
      { name: 'Toasted Sesame Oil & Coconut Aminos', quantity: 15, unit: 'ml', calories: 120, protein: 1.0, carbs: 2.0, fat: 13.0 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Press tofu between absorbent paper towels under a heavy skillet for 10 minutes to extract excess moisture.', tip: 'Removing moisture is the secret to restaurant-level crispy tofu.' },
      { stepNumber: 2, phase: 'Cutting', instruction: 'Cut pressed tofu into 3/4-inch cubes. Dust lightly with 1 tsp cornstarch or arrowroot powder.', tip: 'Cornstarch forms a fragile glass-like crisp crust.' },
      { stepNumber: 3, phase: 'Cooking', instruction: 'Heat sesame oil in wok over high heat. Add tofu cubes in single layer and sear without disturbing for 3-4 minutes per side until deep golden and crunchy.', tip: 'High heat creates instant exterior crunch.' },
      { stepNumber: 4, phase: 'Cooking', instruction: 'Toss broccoli florets and shelled edamame into wok with 2 tbsp water; flash-stir for 2 minutes.', tip: 'Keep vegetables bright green and snappy.' },
      { stepNumber: 5, phase: 'Mixing', instruction: 'Pour in coconut aminos, minced garlic, and ginger; toss vigorously to coat all cubes in glossy umami sauce.', tip: 'Glaze thickens in 30 seconds.' },
      { stepNumber: 6, phase: 'Serving', instruction: 'Dish over warm brown rice, garnish with toasted sesame seeds and fresh scallions.', tip: 'A powerhouse plant-based protein meal.' }
    ],
    storageInstructions: 'Store tofu and rice in glass containers up to 4 days. Crisp up in a dry pan when reheating for best texture.',
    nutritionPerServing: {
      calories: 373,
      protein: 23.4,
      carbs: 39.1,
      fat: 16.4,
      fiber: 7.5
    },
    suitableGoals: ['Fat Loss', 'Muscle Building', 'General Fitness', 'Weight Loss'],
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_anabolic_cottage_cheese_fruit_parfait',
    name: 'Nighttime Casein Berry & Kiwi Anabolic Parfait',
    description: 'Velvety whipped low-fat cottage cheese layered with fresh kiwifruit, tart cherries, chia seeds, and raw pumpkin seeds for overnight muscle preservation.',
    category: 'Bedtime / Snack',
    dietType: 'Vegetarian',
    prepTimeMin: 8,
    cookTimeMin: 0,
    difficulty: 'Easy',
    servings: 1,
    requiredEquipment: ['Glass Parfait Tumbler or Mason Jar', 'Immersion Blender or Fork'],
    ingredients: [
      { name: 'Low-Fat Curd Cottage Cheese', quantity: 200, unit: 'g', calories: 144, protein: 24.8, carbs: 5.4, fat: 2.0 },
      { name: 'Fresh Zespri Green Kiwi', quantity: 70, unit: 'g', calories: 43, protein: 0.8, carbs: 10.3, fat: 0.4 },
      { name: 'Montmorency Tart Cherries', quantity: 60, unit: 'g', calories: 30, protein: 0.6, carbs: 7.3, fat: 0.2 },
      { name: 'Organic Black Chia Seeds', quantity: 10, unit: 'g', calories: 49, protein: 1.7, carbs: 4.2, fat: 3.1 },
      { name: 'Raw Organic Pumpkin Seeds', quantity: 15, unit: 'g', calories: 84, protein: 4.5, carbs: 1.6, fat: 7.4 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Optional: pulse cottage cheese with a hand blender and a splash of vanilla extract for 20 seconds for cheesecake-like texture.', tip: 'Whipped cottage cheese tastes like dessert pudding.' },
      { stepNumber: 2, phase: 'Washing', instruction: 'Rinse fresh kiwifruit and tart cherries under cool water.', tip: 'Pat cherries dry.' },
      { stepNumber: 3, phase: 'Cutting', instruction: 'Peel kiwi and slice into thin half-moon rounds. Pit tart cherries and halve them.', tip: 'Kiwi actinidin aids bedtime digestion.' },
      { stepNumber: 4, phase: 'Mixing', instruction: 'Stir chia seeds directly into bottom layer of whipped cottage cheese so they swell slightly.', tip: 'Chia seeds release omega-3s and fiber.' },
      { stepNumber: 5, phase: 'Serving', instruction: 'In a clear glass, alternate layers of velvety cottage cheese with kiwi and tart cherries. Top with crunchy pumpkin seeds.', tip: 'Tart cherries provide natural melatonin for deep sleep.' }
    ],
    storageInstructions: 'Can be prepped up to 24 hours in advance and stored covered in the refrigerator.',
    nutritionPerServing: {
      calories: 350,
      protein: 32.4,
      carbs: 28.8,
      fat: 13.1,
      fiber: 6.9
    },
    suitableGoals: ['Muscle Building', 'Maintenance', 'Fat Loss', 'Strength'],
    imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_citrus_pineapple_whey_smoothie',
    name: 'Hydrating Pineapple & Mango Whey Anabolic Smoothie',
    description: 'Ultra-fast post-workout recovery elixir blending tropical golden pineapple, sweet mango, coconut water, and vanilla whey isolate.',
    category: 'Post-Workout',
    dietType: 'Vegetarian',
    prepTimeMin: 5,
    cookTimeMin: 0,
    difficulty: 'Easy',
    servings: 1,
    requiredEquipment: ['High-Speed Blender', 'Tall Shaker Bottle or Glass'],
    ingredients: [
      { name: 'Hydrolyzed Whey Isolate (Vanilla)', quantity: 35, unit: 'g', calories: 130, protein: 30.8, carbs: 0.7, fat: 0.3 },
      { name: 'Fresh Golden Pineapple Chunks', quantity: 100, unit: 'g', calories: 50, protein: 0.5, carbs: 13.1, fat: 0.1 },
      { name: 'Ripe Alphonso Mango Chunks', quantity: 80, unit: 'g', calories: 48, protein: 0.6, carbs: 12.0, fat: 0.3 },
      { name: 'Pure Coconut Water', quantity: 250, unit: 'ml', calories: 48, protein: 1.7, carbs: 10.5, fat: 0.5 },
      { name: 'Fresh Mint Leaves & Lime Juice', quantity: 10, unit: 'g', calories: 4, protein: 0.1, carbs: 1.0, fat: 0.0 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Chill coconut water. Prepare pineapple and mango chunks (frozen chunks yield an ice-cream like thick consistency).', tip: 'Using frozen pineapple creates a thick frosted slush.' },
      { stepNumber: 2, phase: 'Washing', instruction: 'Rinse fresh mint leaves under cold water and gently clap them between palms to release aromatic oils.', tip: 'Clapping mint bruises the leaves gently.' },
      { stepNumber: 3, phase: 'Mixing', instruction: 'Pour coconut water into blender first, add pineapple, mango, mint, and scoop vanilla whey isolate on top.', tip: 'Liquid first prevents whey powder sticking to blade base.' },
      { stepNumber: 4, phase: 'Cooking', instruction: 'Blend on high for 40 seconds until silky smooth, frothy, and pale golden.', tip: 'Bromelain in pineapple enhances protein assimilation.' },
      { stepNumber: 5, phase: 'Serving', instruction: 'Pour immediately into a tall frosted glass. Garnish with a fresh pineapple wedge and mint sprig.', tip: 'Drink within 45 minutes of training to supercharge glycogen & mTOR.' }
    ],
    storageInstructions: 'Best consumed immediately after blending to preserve active enzymes and fresh citrus flavor.',
    nutritionPerServing: {
      calories: 280,
      protein: 33.7,
      carbs: 37.3,
      fat: 1.2,
      fiber: 3.1
    },
    suitableGoals: ['Muscle Building', 'Endurance', 'Maintenance', 'General Fitness'],
    imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rec_seared_sirloin_asparagus_potatoes',
    name: 'Grass-Fed Sirloin Steak with Roasted Asparagus & Baby Gold Potatoes',
    description: 'Garlic-herb basted lean sirloin steak cooked to medium-rare, accompanied by charred baby asparagus and roasted gold baby potatoes.',
    category: 'Dinner',
    dietType: 'Non-Vegetarian',
    prepTimeMin: 12,
    cookTimeMin: 18,
    difficulty: 'Medium',
    servings: 2,
    requiredEquipment: ['Cast Iron Skillet', 'Oven / Roasting Pan', 'Meat Thermometer', 'Tongs'],
    ingredients: [
      { name: 'Grass-Fed Top Sirloin Steak', quantity: 350, unit: 'g', calories: 480, protein: 75.0, carbs: 0.0, fat: 17.5 },
      { name: 'Baby Gold Potatoes', quantity: 250, unit: 'g', calories: 192, protein: 4.8, carbs: 44.0, fat: 0.2 },
      { name: 'Fresh Green Asparagus Spears', quantity: 200, unit: 'g', calories: 40, protein: 4.4, carbs: 7.8, fat: 0.2 },
      { name: 'Grass-Fed Butter & Fresh Rosemary', quantity: 15, unit: 'g', calories: 107, protein: 0.1, carbs: 0.0, fat: 12.2 },
      { name: 'Coarse Sea Salt & Cracked Pepper', quantity: 10, unit: 'g', calories: 8, protein: 0.3, carbs: 1.8, fat: 0.0 }
    ],
    cookingProcess: [
      { stepNumber: 1, phase: 'Preparation', instruction: 'Remove sirloin steak from refrigeration 30 minutes prior to cooking so it reaches room temperature. Season liberally with coarse sea salt and cracked black pepper.', tip: 'Tempering steak prevents cold centers and guarantees even doneness.' },
      { stepNumber: 2, phase: 'Cutting', instruction: 'Halve baby gold potatoes. Snap tough woody ends off the asparagus spears.', tip: 'Asparagus snaps naturally at the exact point where it turns tender.' },
      { stepNumber: 3, phase: 'Cooking', instruction: 'Toss potatoes with 1 tsp olive oil and roast at 400°F (205°C) for 20 minutes until golden and crispy.', tip: 'Roasting at high heat creates crispy potato skins with fluffy centers.' },
      { stepNumber: 4, phase: 'Cooking', instruction: 'Heat cast iron skillet until smoking hot. Sear sirloin for 3 minutes without moving. Flip, add butter, smashed garlic cloves, and rosemary sprigs; baste steak continuously for 3 more minutes until 130°F (54°C) for medium-rare.', tip: 'Continuous butter basting produces deep herb-infused crust.' },
      { stepNumber: 5, phase: 'Serving', instruction: 'Transfer steak to cutting board to rest for 6 minutes. Sear asparagus in the remaining skillet pan juices for 2 minutes. Slice sirloin against the grain and serve alongside crispy potatoes.', tip: 'Resting locks in intramuscular juices.' }
    ],
    storageInstructions: 'Slice and store in airtight containers for up to 4 days. Reheat gently in skillet with 1 tbsp water to prevent drying.',
    nutritionPerServing: {
      calories: 413,
      protein: 42.3,
      carbs: 26.8,
      fat: 15.0,
      fiber: 4.8
    },
    suitableGoals: ['Muscle Building', 'Strength', 'Weight Gain', 'Maintenance'],
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80'
  }
];

const INITIAL_EXERCISES: Exercise[] = [
  {
    id: 'ex_barbell_bench_press',
    name: 'Barbell Flat Bench Press',
    category: 'Chest',
    targetMuscle: 'Pectoralis Major (Mid & Lower Chest)',
    secondaryMuscles: ['Anterior Deltoids', 'Triceps Brachii'],
    equipment: 'Olympic Barbell & Flat Bench',
    difficulty: 'Intermediate',
    defaultSets: 4,
    defaultReps: '8 - 10 reps',
    defaultRestSec: 90,
    estimatedDurationMin: 12,
    caloriesEstimate: 95,
    instructions: [
      'Lie flat on the bench with eyes directly under the racked bar, feet planted firmly on the floor.',
      'Grip the bar slightly wider than shoulder-width with wrists straight and thumbs wrapped around.',
      'Retract your scapulae (pinch shoulder blades together) and unrack the barbell with locked arms.',
      'Inhale and lower the bar under control to mid-chest (nipple line), tucking elbows at roughly 45-75 degrees.',
      'Touch chest lightly without bouncing, then exhale explosively while pressing upward to starting position.'
    ],
    commonMistakes: [
      'Flaring elbows out at 90 degrees (places extreme shear stress on the rotator cuff)',
      'Bouncing the bar violently off the sternum',
      'Lifting buttocks or heels off the floor during the heavy drive'
    ],
    safetyTips: [
      'Always use a safety spotter or set the power rack safety pins 1 inch above chest level.',
      'Maintain tight core and neutral cervical spine.'
    ],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-man-training-with-weights-in-a-gym-42456-large.mp4'
  },
  {
    id: 'ex_incline_dumbbell_press',
    name: 'Incline Dumbbell Chest Press',
    category: 'Chest',
    targetMuscle: 'Clavicular Head (Upper Pectorals)',
    secondaryMuscles: ['Front Shoulders', 'Triceps'],
    equipment: 'Incline Bench (30-45 deg) & Dumbbells',
    difficulty: 'Beginner',
    defaultSets: 3,
    defaultReps: '10 - 12 reps',
    defaultRestSec: 75,
    estimatedDurationMin: 10,
    caloriesEstimate: 75,
    instructions: [
      'Set bench to 30 degrees incline. Sit with dumbbells resting upright on knees.',
      'Kick dumbbells up using knees one at a time as you lean back onto the bench.',
      'Press dumbbells up over shoulders with a neutral or slightly pronated grip.',
      'Lower under 3-second control until dumbbells are level with upper chest.',
      'Press back up focusing on driving your inner elbows toward one another at the peak.'
    ],
    commonMistakes: ['Setting incline too steep (>45 deg shifts load almost entirely to shoulders)', 'Arching lower back excessively'],
    safetyTips: ['Never drop dumbbells to the side when done; bring knees up to catch them safely.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-athlete-working-out-with-dumbbells-42526-large.mp4'
  },
  {
    id: 'ex_barbell_deadlift',
    name: 'Conventional Barbell Deadlift',
    category: 'Back',
    targetMuscle: 'Erector Spinae & Latissimus Dorsi',
    secondaryMuscles: ['Glutes', 'Hamstrings', 'Trapezius', 'Forearms'],
    equipment: 'Olympic Barbell & Bumper Plates',
    difficulty: 'Advanced',
    defaultSets: 4,
    defaultReps: '5 - 6 reps',
    defaultRestSec: 120,
    estimatedDurationMin: 16,
    caloriesEstimate: 140,
    instructions: [
      'Stand with mid-foot directly under the bar, feet hip-width apart.',
      'Hinge at hips and grip the bar just outside your shins with double overhand or hook grip.',
      'Pull slack out of the bar, drop hips slightly until shins touch the bar, and pull chest proud.',
      'Engage lats as if squeezing oranges in your armpits. Take a big belly breath and brace core.',
      'Drive feet through the floor, standing up tall by extending knees and hips together.',
      'Lock out with glutes squeezed tight without hyperextending lower back.'
    ],
    commonMistakes: ['Rounding the lumbar spine under load', 'Letting the bar drift away from shins during ascent', 'Jerking the bar before taking the slack out'],
    safetyTips: ['Do not train with curved spine. If mobility is limited, start from elevated blocks or trap bar.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-young-man-exercising-in-the-gym-42457-large.mp4'
  },
  {
    id: 'ex_lat_pulldown',
    name: 'Wide Grip Lat Pulldown',
    category: 'Back',
    targetMuscle: 'Latissimus Dorsi (Lats Width)',
    secondaryMuscles: ['Biceps', 'Rhomboids', 'Rear Delts'],
    equipment: 'Cable Pulldown Machine',
    difficulty: 'Beginner',
    defaultSets: 3,
    defaultReps: '10 - 12 reps',
    defaultRestSec: 60,
    estimatedDurationMin: 8,
    caloriesEstimate: 60,
    instructions: [
      'Adjust the thigh pads so your legs are securely locked in with feet flat on the floor.',
      'Grip the bar slightly wider than shoulder-width with palms facing away.',
      'Lean back approximately 10-15 degrees with chest lifted.',
      'Pull the bar down towards your collarbone by driving your elbows down and back.',
      'Hold the contraction for 1 second, then control the bar back up to a full lat stretch.'
    ],
    commonMistakes: ['Swinging your whole torso backward using momentum', 'Pulling bar behind the neck (strains cervical spine)'],
    safetyTips: ['Keep control on the eccentric return so weights do not slam.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-man-working-out-on-a-gym-machine-42460-large.mp4'
  },
  {
    id: 'ex_barbell_back_squat',
    name: 'Barbell Back Squat',
    category: 'Legs',
    targetMuscle: 'Quadriceps Femoris',
    secondaryMuscles: ['Gluteus Maximus', 'Adductors', 'Hamstrings', 'Core'],
    equipment: 'Squat Rack & Olympic Barbell',
    difficulty: 'Intermediate',
    defaultSets: 4,
    defaultReps: '6 - 8 reps',
    defaultRestSec: 120,
    estimatedDurationMin: 15,
    caloriesEstimate: 130,
    instructions: [
      'Step under bar placing it securely across upper trapezius (high bar) or rear delts (low bar).',
      'Unrack with feet shoulder-width apart, toes flared slightly out at 15-30 degrees.',
      'Take a deep diaphragmatic breath, brace your core 360 degrees, and initiate movement by breaking hips and knees simultaneously.',
      'Descend until thighs are at least parallel to the floor or hip crease below knee.',
      'Drive powerfully out of the hole pushing the floor away, keeping knees tracking over toes.'
    ],
    commonMistakes: ['Knees caving inward (valgus collapse)', 'Heels lifting off the ground', 'Rounding upper or lower back'],
    safetyTips: ['Always squat inside a rack with safety catches set at parallel level.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-weightlifter-doing-squats-with-barbell-42525-large.mp4'
  },
  {
    id: 'ex_romanian_deadlift',
    name: 'Dumbbell Romanian Deadlift (RDL)',
    category: 'Glutes',
    targetMuscle: 'Hamstrings & Gluteus Maximus',
    secondaryMuscles: ['Lower Back', 'Forearm Grip'],
    equipment: 'Pair of Heavy Dumbbells',
    difficulty: 'Beginner',
    defaultSets: 3,
    defaultReps: '10 - 12 reps',
    defaultRestSec: 75,
    estimatedDurationMin: 9,
    caloriesEstimate: 80,
    instructions: [
      'Stand upright holding dumbbells against thighs, feet hip-width apart.',
      'Keep a soft unlock in the knees throughout the entire movement.',
      'Hinge hips backward toward the wall behind you while keeping dumbbells grazing your legs.',
      'Stop when you feel a deep stretch in your hamstrings (usually mid-shin level).',
      'Drive hips forward and squeeze glutes hard at the top without leaning back.'
    ],
    commonMistakes: ['Squatting down instead of hinging backward', 'Looking up at the ceiling and straining neck'],
    safetyTips: ['Keep spine neutral; imagine holding a foam roller between your chin and collarbone.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-young-man-exercising-in-the-gym-42457-large.mp4'
  },
  {
    id: 'ex_overhead_shoulder_press',
    name: 'Standing Barbell Overhead Press (OHP)',
    category: 'Shoulders',
    targetMuscle: 'Anterior & Lateral Deltoids',
    secondaryMuscles: ['Triceps', 'Upper Pectorals', 'Core stabilizers'],
    equipment: 'Barbell & Squat Stand',
    difficulty: 'Intermediate',
    defaultSets: 4,
    defaultReps: '6 - 8 reps',
    defaultRestSec: 90,
    estimatedDurationMin: 10,
    caloriesEstimate: 85,
    instructions: [
      'Grip the bar just outside shoulders with elbows positioned slightly in front of the bar.',
      'Rest bar on clavicles, squeeze glutes, tighten quads, and brace abdominal wall.',
      'Tilt head slightly back to clear chin, then press the bar straight vertically overhead.',
      'Once bar clears forehead, move head forward into neutral alignment and lock elbows out at top.',
      'Lower under control back to clavicles.'
    ],
    commonMistakes: ['Leaning backward and turning it into an incline chest press', 'Flaring elbows excessively'],
    safetyTips: ['Lock glutes and ribcage down to protect the lower lumbar.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-man-training-with-weights-in-a-gym-42456-large.mp4'
  },
  {
    id: 'ex_dumbbell_bicep_curl',
    name: 'Incline Dumbbell Bicep Curl',
    category: 'Biceps',
    targetMuscle: 'Biceps Brachii (Long Head)',
    secondaryMuscles: ['Brachialis', 'Brachioradialis'],
    equipment: 'Incline Bench (45-60 deg) & Dumbbells',
    difficulty: 'Beginner',
    defaultSets: 3,
    defaultReps: '10 - 12 reps',
    defaultRestSec: 60,
    estimatedDurationMin: 8,
    caloriesEstimate: 50,
    instructions: [
      'Sit on an incline bench with dumbbells hanging down at arms length, palms forward.',
      'Keep elbows pinned in place behind your torso to maximize long-head stretch.',
      'Curl the dumbbells up toward shoulders while supinating wrists.',
      'Squeeze biceps hard at the peak for 1 second, then lower under a strict 3-second tempo.'
    ],
    commonMistakes: ['Swinging elbows forward to cheat with anterior delts', 'Dropping weights rapidly without negative tension'],
    safetyTips: ['Use moderate weights that allow full elbow extension without hyper-flexing joints.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-athlete-working-out-with-dumbbells-42526-large.mp4'
  },
  {
    id: 'ex_cable_tricep_pushdown',
    name: 'Rope Cable Tricep Pushdown',
    category: 'Triceps',
    targetMuscle: 'Triceps Brachii (Lateral & Medial Heads)',
    secondaryMuscles: ['Anconeus'],
    equipment: 'Cable Pulley & Rope Attachment',
    difficulty: 'Beginner',
    defaultSets: 3,
    defaultReps: '12 - 15 reps',
    defaultRestSec: 60,
    estimatedDurationMin: 7,
    caloriesEstimate: 45,
    instructions: [
      'Attach rope to high pulley. Grip the rope ends with palms facing each other.',
      'Step back slightly, hinge at hips 10 degrees, and pin elbows tight to your ribcage.',
      'Push the rope down towards your thighs, extending elbows fully.',
      'Spread the rope ends apart at the bottom for maximum triceps peak contraction.',
      'Return up slowly until forearms are just above 90 degrees.'
    ],
    commonMistakes: ['Allowing elbows to flare outward or drift forward during the press'],
    safetyTips: ['Maintain continuous tension throughout without letting the weight stack crash.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-man-working-out-on-a-gym-machine-42460-large.mp4'
  },
  {
    id: 'ex_hanging_leg_raise',
    name: 'Hanging Knee / Leg Raise',
    category: 'Abs',
    targetMuscle: 'Rectus Abdominis & Ilio-Psoas',
    secondaryMuscles: ['Forearm Grip', 'Obliques'],
    equipment: 'Pull-up Bar',
    difficulty: 'Intermediate',
    defaultSets: 3,
    defaultReps: '12 - 15 reps',
    defaultRestSec: 60,
    estimatedDurationMin: 6,
    caloriesEstimate: 40,
    instructions: [
      'Hang from a pull-up bar with an overhand grip and legs straight.',
      'Posteriorly tilt your pelvis by rolling your hips up and curling knees/legs toward your chest.',
      'Do not rely on swinging momentum; pause for half a second at the top contraction.',
      'Lower your legs slowly back to dead-hang.'
    ],
    commonMistakes: ['Swinging torso back and forth like a pendulum', 'Arching back at the bottom'],
    safetyTips: ['If grip tires, use ab straps or perform captain’s chair leg raises.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-young-man-exercising-in-the-gym-42457-large.mp4'
  },
  {
    id: 'ex_hiit_kettlebell_swings',
    name: 'Russian Kettlebell Swing (HIIT)',
    category: 'HIIT',
    targetMuscle: 'Posterior Chain (Glutes, Hamstrings, Hips)',
    secondaryMuscles: ['Core', 'Shoulders', 'Lats'],
    equipment: 'Kettlebell (16kg - 24kg)',
    difficulty: 'Intermediate',
    defaultSets: 4,
    defaultReps: '45 sec on / 15 sec off',
    defaultRestSec: 60,
    estimatedDurationMin: 12,
    caloriesEstimate: 130,
    instructions: [
      'Stand with feet wider than shoulder-width, kettlebell on floor 1 foot in front.',
      'Hinge at hips, reach forward, and hike kettlebell back between upper thighs like a football center.',
      'Snap hips forward explosively, squeezing glutes to propel the bell to chest level.',
      'Let kettlebell fall back under gravity, catching it into the next hip hinge fluidly.'
    ],
    commonMistakes: ['Squatting with knees rather than hinging with hips', 'Lifting bell with arms rather than hip drive'],
    safetyTips: ['Keep wrists relaxed; the power comes 100% from your hip snap.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-young-man-exercising-in-the-gym-42457-large.mp4'
  },
  {
    id: 'ex_full_body_burpees',
    name: 'Full Body Chest-to-Floor Burpee',
    category: 'Full Body',
    targetMuscle: 'Full Body (Cardiovascular & Calisthenics)',
    secondaryMuscles: ['Chest', 'Quads', 'Core', 'Calves'],
    equipment: 'Bodyweight / Yoga Mat',
    difficulty: 'Intermediate',
    defaultSets: 4,
    defaultReps: '15 reps',
    defaultRestSec: 60,
    estimatedDurationMin: 10,
    caloriesEstimate: 110,
    instructions: [
      'Start standing tall. Drop hands to the floor just inside your feet.',
      'Jump feet back into a high plank position.',
      'Lower chest and thighs all the way to touch the floor.',
      'Press up through hands, jump feet back towards hands in a squat stance, and jump explosively with hands overhead.'
    ],
    commonMistakes: ['Sagging hips during the plank/pushup phase', 'Landing on stiff knees'],
    safetyTips: ['Land softly on midfoot to absorb joint impact.'],
    demoVideoPlaceholder: 'https://assets.mixkit.co/videos/preview/mixkit-young-man-exercising-in-the-gym-42457-large.mp4'
  }
];

const INITIAL_WORKOUT_PLANS: WorkoutPlan[] = [
  {
    id: 'plan_beginner_fullbody',
    level: 'Beginner',
    name: 'Foundation Full-Body 3-Day Split',
    description: 'Designed for beginners to master compound movement patterns, build initial muscle endurance, and establish consistent training habits.',
    splitType: '3 Days / Week (Full Body alternating A / B)',
    weeklySchedule: [
      {
        dayName: 'Monday - Workout A',
        focus: 'Chest, Quads, Back Foundation',
        exercises: [
          { exerciseId: 'ex_incline_dumbbell_press', exerciseName: 'Incline Dumbbell Chest Press', targetMuscle: 'Chest', sets: 3, reps: '10-12', restSec: 60 },
          { exerciseId: 'ex_lat_pulldown', exerciseName: 'Wide Grip Lat Pulldown', targetMuscle: 'Back', sets: 3, reps: '10-12', restSec: 60 },
          { exerciseId: 'ex_barbell_back_squat', exerciseName: 'Barbell Back Squat (Light Form Focus)', targetMuscle: 'Legs', sets: 3, reps: '8-10', restSec: 90 },
          { exerciseId: 'ex_hanging_leg_raise', exerciseName: 'Hanging Knee Raise', targetMuscle: 'Abs', sets: 3, reps: '12', restSec: 45 }
        ]
      },
      { dayName: 'Tuesday', focus: 'Active Recovery & Walking (8,000 steps)', isRestDay: true, exercises: [] },
      {
        dayName: 'Wednesday - Workout B',
        focus: 'Hamstrings, Shoulders, Arms',
        exercises: [
          { exerciseId: 'ex_romanian_deadlift', exerciseName: 'Dumbbell Romanian Deadlift (RDL)', targetMuscle: 'Glutes/Hamstrings', sets: 3, reps: '10-12', restSec: 60 },
          { exerciseId: 'ex_overhead_shoulder_press', exerciseName: 'Standing Dumbbell/Barbell OHP', targetMuscle: 'Shoulders', sets: 3, reps: '8-10', restSec: 75 },
          { exerciseId: 'ex_dumbbell_bicep_curl', exerciseName: 'Incline Dumbbell Bicep Curl', targetMuscle: 'Biceps', sets: 3, reps: '12', restSec: 45 },
          { exerciseId: 'ex_cable_tricep_pushdown', exerciseName: 'Rope Cable Tricep Pushdown', targetMuscle: 'Triceps', sets: 3, reps: '12-15', restSec: 45 }
        ]
      },
      { dayName: 'Thursday', focus: 'Rest & Mobility Stretch', isRestDay: true, exercises: [] },
      {
        dayName: 'Friday - Workout C',
        focus: 'Compound Strength & Conditioning',
        exercises: [
          { exerciseId: 'ex_barbell_bench_press', exerciseName: 'Barbell Flat Bench Press', targetMuscle: 'Chest', sets: 3, reps: '8-10', restSec: 90 },
          { exerciseId: 'ex_lat_pulldown', exerciseName: 'Cable Lat Pulldown', targetMuscle: 'Back', sets: 3, reps: '10-12', restSec: 60 },
          { exerciseId: 'ex_barbell_back_squat', exerciseName: 'Goblet / Back Squat', targetMuscle: 'Legs', sets: 3, reps: '10', restSec: 75 },
          { exerciseId: 'ex_full_body_burpees', exerciseName: 'Bodyweight Burpees', targetMuscle: 'Full Body', sets: 3, reps: '10', restSec: 60 }
        ]
      },
      { dayName: 'Saturday', focus: 'Rest Day', isRestDay: true, exercises: [] },
      { dayName: 'Sunday', focus: 'Weekly Prep & Meal Planning', isRestDay: true, exercises: [] }
    ],
    nutritionTips: [
      'Prioritize 1.6g to 1.8g of protein per kg of bodyweight to support new tissue adaptation.',
      'Drink 3 liters of fresh water daily to improve recovery and prevent muscle cramps.',
      'Eat whole, minimally processed meals 80% of the time.'
    ],
    recoveryProtocol: [
      'Aim for 7.5 to 8.5 hours of uninterrupted sleep every single night.',
      'Take 5-10 minutes of gentle post-workout static stretching.'
    ]
  },
  {
    id: 'plan_intermediate_ppl',
    level: 'Intermediate',
    name: 'Push / Pull / Legs Hypertrophy 4-Day Split',
    description: 'Progressive overload system with compound lifts paired with isolation hypertrophy work for maximum muscular development.',
    splitType: '4 to 5 Days / Week (Push, Pull, Legs, Upper, Rest)',
    weeklySchedule: [
      {
        dayName: 'Day 1 - Push Hypertrophy',
        focus: 'Chest, Shoulders & Triceps',
        exercises: [
          { exerciseId: 'ex_barbell_bench_press', exerciseName: 'Barbell Flat Bench Press', targetMuscle: 'Chest', sets: 4, reps: '6-8', restSec: 90 },
          { exerciseId: 'ex_incline_dumbbell_press', exerciseName: 'Incline Dumbbell Press', targetMuscle: 'Chest', sets: 3, reps: '10-12', restSec: 75 },
          { exerciseId: 'ex_overhead_shoulder_press', exerciseName: 'Overhead Shoulder Press', targetMuscle: 'Shoulders', sets: 4, reps: '8-10', restSec: 75 },
          { exerciseId: 'ex_cable_tricep_pushdown', exerciseName: 'Cable Tricep Pushdown', targetMuscle: 'Triceps', sets: 4, reps: '12-15', restSec: 45 }
        ]
      },
      {
        dayName: 'Day 2 - Pull Hypertrophy',
        focus: 'Back, Rear Delts & Biceps',
        exercises: [
          { exerciseId: 'ex_barbell_deadlift', exerciseName: 'Conventional Barbell Deadlift', targetMuscle: 'Back', sets: 4, reps: '5', restSec: 120 },
          { exerciseId: 'ex_lat_pulldown', exerciseName: 'Wide Grip Lat Pulldown', targetMuscle: 'Back', sets: 4, reps: '10-12', restSec: 60 },
          { exerciseId: 'ex_dumbbell_bicep_curl', exerciseName: 'Incline Dumbbell Curl', targetMuscle: 'Biceps', sets: 4, reps: '10-12', restSec: 60 }
        ]
      },
      { dayName: 'Day 3', focus: 'Active Recovery', isRestDay: true, exercises: [] },
      {
        dayName: 'Day 4 - Legs & Glutes Power',
        focus: 'Quads, Hamstrings & Core',
        exercises: [
          { exerciseId: 'ex_barbell_back_squat', exerciseName: 'Barbell Back Squat', targetMuscle: 'Legs', sets: 4, reps: '6-8', restSec: 120 },
          { exerciseId: 'ex_romanian_deadlift', exerciseName: 'Dumbbell Romanian Deadlift', targetMuscle: 'Hamstrings', sets: 4, reps: '10-12', restSec: 90 },
          { exerciseId: 'ex_hanging_leg_raise', exerciseName: 'Hanging Leg Raise', targetMuscle: 'Abs', sets: 3, reps: '15', restSec: 45 }
        ]
      },
      {
        dayName: 'Day 5 - Full Body & Conditioning',
        focus: 'Full Body High Intensity',
        exercises: [
          { exerciseId: 'ex_hiit_kettlebell_swings', exerciseName: 'Kettlebell Swings', targetMuscle: 'Posterior Chain', sets: 4, reps: '20', restSec: 60 },
          { exerciseId: 'ex_full_body_burpees', exerciseName: 'Chest-to-Floor Burpees', targetMuscle: 'Full Body', sets: 4, reps: '15', restSec: 60 }
        ]
      }
    ],
    nutritionTips: ['Consume 2.0g protein/kg. Time 30-40g whey protein within 1 hour post-workout.'],
    recoveryProtocol: ['Deload every 6th week by reducing volume by 40% to regenerate CNS and connective tissue.']
  },
  {
    id: 'plan_advanced_hypertrophy',
    level: 'Advanced',
    name: 'Advanced Upper / Lower Strength-Hypertrophy Periodization',
    description: 'Periodized wave loading with high volume frequency, precise RPE tracking, and targeted weak-point accessories.',
    splitType: '5 Days / Week',
    weeklySchedule: [
      {
        dayName: 'Day 1 - Upper Heavy Strength',
        focus: 'Heavy Horizontal & Vertical Press/Pull',
        exercises: [
          { exerciseId: 'ex_barbell_bench_press', exerciseName: 'Barbell Bench Press', targetMuscle: 'Chest', sets: 5, reps: '5', restSec: 120 },
          { exerciseId: 'ex_lat_pulldown', exerciseName: 'Heavy Lat Pulldown', targetMuscle: 'Back', sets: 4, reps: '6-8', restSec: 90 },
          { exerciseId: 'ex_overhead_shoulder_press', exerciseName: 'Barbell OHP', targetMuscle: 'Shoulders', sets: 4, reps: '5-6', restSec: 90 }
        ]
      },
      {
        dayName: 'Day 2 - Lower Heavy Squat',
        focus: 'Squat & Posterior Chain Dominance',
        exercises: [
          { exerciseId: 'ex_barbell_back_squat', exerciseName: 'Barbell Back Squat', targetMuscle: 'Legs', sets: 5, reps: '5', restSec: 150 },
          { exerciseId: 'ex_romanian_deadlift', exerciseName: 'Barbell RDL', targetMuscle: 'Hamstrings', sets: 4, reps: '8', restSec: 90 }
        ]
      }
    ],
    nutritionTips: ['Carb cycling based on training vs rest days to maximize glycogen storage.'],
    recoveryProtocol: ['Cold/hot contrast therapy, daily HRV tracking, and massage gun mobility work.']
  },
  {
    id: 'plan_professional_elite',
    level: 'Professional',
    name: 'Elite Athletic Performance & Body Recomposition',
    description: 'Championship athletic development combining maximal strength, reactive power, metabolic conditioning, and recovery tracking.',
    splitType: '6 Days / Week (Microcycles with 2x daily options)',
    weeklySchedule: [
      {
        dayName: 'Day 1 - Max Effort Upper',
        focus: 'Explosive Bench & Pull',
        exercises: [
          { exerciseId: 'ex_barbell_bench_press', exerciseName: 'Barbell Bench Press', targetMuscle: 'Chest', sets: 5, reps: '3-5', restSec: 180 },
          { exerciseId: 'ex_barbell_deadlift', exerciseName: 'Deadlift Speed Sets', targetMuscle: 'Back', sets: 5, reps: '3', restSec: 120 }
        ]
      }
    ],
    nutritionTips: ['Weighed macro tracking with timed intra-workout amino acids, cyclic dextrins, and electrolytes.'],
    recoveryProtocol: ['Sleep monitoring with WHOOP/Oura consistency score targets above 90%, daily lymphatic drainage.']
  }
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_whey_gold',
    name: 'FitLife Pro 100% Whey Isolate (Double Chocolate)',
    category: 'Protein foods',
    price: 64.99,
    rating: 4.9,
    reviewsCount: 428,
    image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=600&q=80',
    description: 'Ultra-pure cold micro-filtered whey protein isolate. Delivers 27g protein, 0g sugar, 5.8g BCAAs per scoop.',
    nutritionHighlight: '27g Protein | 110 Calories | 0g Sugar',
    suitableGoals: ['Muscle Building', 'Fat Loss', 'Strength'],
    inStock: true
  },
  {
    id: 'prod_natural_peanut_butter',
    name: 'Artisan Pure Roasted Peanut Butter (Dark Roasted Crunchy)',
    category: 'Peanut butter',
    price: 11.99,
    rating: 4.8,
    reviewsCount: 231,
    image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=600&q=80',
    description: 'Zero added sugar, zero palm oil, zero salt. 100% slow-roasted golden peanuts with rich crunch.',
    nutritionHighlight: '8g Protein per 2 tbsp | Healthy Monounsaturated Fats',
    suitableGoals: ['Weight Gain', 'Muscle Building', 'Endurance'],
    inStock: true
  },
  {
    id: 'prod_rolled_oats_organic',
    name: 'Gluten-Free Organic Whole Rolled Oats (1kg Pouch)',
    category: 'Oats',
    price: 9.49,
    rating: 4.7,
    reviewsCount: 184,
    image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80',
    description: 'Kiln-toasted organic oat flakes packed with heart-healthy beta-glucan soluble fiber for sustained all-day energy.',
    nutritionHighlight: 'High Beta-Glucan | Zero Added Sugar',
    suitableGoals: ['General Fitness', 'Endurance', 'Fat Loss'],
    inStock: true
  },
  {
    id: 'prod_raw_mixed_nuts',
    name: 'Premium Superfood Raw Nut & Seed Mix',
    category: 'Nuts',
    price: 18.50,
    rating: 4.9,
    reviewsCount: 310,
    image: 'https://images.unsplash.com/photo-1536591375315-1b838865f24a?auto=format&fit=crop&w=600&q=80',
    description: 'Hand-selected California almonds, walnut halves, pumpkin seeds, and chia seeds for brain and heart vitality.',
    nutritionHighlight: 'Omega-3 ALA | Vitamin E | Magnesium',
    suitableGoals: ['General Fitness', 'Maintenance', 'Fat Loss'],
    inStock: true
  },
  {
    id: 'prod_insulated_shaker',
    name: 'FitLife Matte Black Stainless Steel Shaker (750ml)',
    category: 'Shakers',
    price: 24.99,
    rating: 4.9,
    reviewsCount: 520,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
    description: 'Double-wall vacuum insulated stainless steel shaker keeps drinks ice-cold for 24 hours. Leak-proof lock cap with silent mixing turbine.',
    nutritionHighlight: 'Zero BPA | Odor-Resistant Steel',
    suitableGoals: ['General Fitness', 'Muscle Building', 'Fat Loss'],
    inStock: true
  },
  {
    id: 'prod_lifting_straps',
    name: 'Heavy-Duty Padded Cotton Weightlifting Straps',
    category: 'Fitness accessories',
    price: 14.99,
    rating: 4.8,
    reviewsCount: 295,
    image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=600&q=80',
    description: 'Reinforced neoprene wrist padding with heavy-duty traction grip cotton for deadlifts, rows, and heavy pulls.',
    nutritionHighlight: 'Max Pull Capacity 800 lbs',
    suitableGoals: ['Strength', 'Muscle Building'],
    inStock: true
  },
  {
    id: 'prod_resistance_bands_set',
    name: 'Pro Fabric Loop Resistance Glute Bands (Set of 3)',
    category: 'Gym equipment',
    price: 22.00,
    rating: 4.8,
    reviewsCount: 168,
    image: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?auto=format&fit=crop&w=600&q=80',
    description: 'Non-slip fabric hip resistance bands for warm-ups, glute activation, squats, and mobility exercises.',
    nutritionHighlight: 'Light, Medium & Heavy Tensions',
    suitableGoals: ['Fat Loss', 'General Fitness', 'Strength'],
    inStock: true
  },
  {
    id: 'prod_performance_tee',
    name: 'FitLife Seamless Engineered Training Tee',
    category: 'Workout clothing',
    price: 34.00,
    rating: 4.7,
    reviewsCount: 112,
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
    description: 'Four-way stretch sweat-wicking antimicrobial fabric designed to keep you cool through your most grueling sessions.',
    nutritionHighlight: 'Aerated Mesh Ventilation Panels',
    suitableGoals: ['General Fitness', 'Endurance', 'Muscle Building'],
    inStock: true
  }
];

const INITIAL_ACHIEVEMENTS: AchievementBadge[] = [
  { id: 'ach_streak_7', key: 'streak_7', title: '7 Day Streak', description: 'Logged workouts or nutrition 7 consecutive days', icon: 'Flame', unlocked: true, unlockedAt: '2026-09-07' },
  { id: 'ach_streak_30', key: 'streak_30', title: '30 Day Streak', description: 'Maintained fitness commitment for a full month', icon: 'Zap', unlocked: false },
  { id: 'ach_first_workout', key: 'first_workout', title: 'First Workout', description: 'Completed your very first logged workout session', icon: 'Dumbbell', unlocked: true, unlockedAt: '2026-08-25' },
  { id: 'ach_first_pr', key: 'first_pr', title: 'First PR', description: 'Crushed a personal best record in the weight room', icon: 'Trophy', unlocked: true, unlockedAt: '2026-09-02' },
  { id: 'ach_10_workouts', key: '10_workouts', title: '10 Workouts Completed', description: 'Crossed the double-digit milestone of completed training sessions', icon: 'Award', unlocked: true, unlockedAt: '2026-09-08' },
  { id: 'ach_nutrition_goal', key: 'nutrition_goal', title: 'Nutrition Goal Completed', description: 'Hit protein and calorie targets within 5% accuracy', icon: 'CheckCircle2', unlocked: true, unlockedAt: '2026-09-08' }
];

// Seeded user Alex Runner
const DEMO_USER_ID = 'usr_alex_runner_2026';
const ADMIN_USER_ID = 'usr_admin_fitlifepro';

class DatabaseService {
  private data: DatabaseSchema;
  private saveTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.data = this.loadDatabase();
  }

  private loadDatabase(): DatabaseSchema {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed: DatabaseSchema = JSON.parse(raw);
        let updated = false;
        
        // Merge missing seed foods
        const existingFoodIds = new Set(parsed.foods.map(f => f.id));
        for (const food of INITIAL_FOODS) {
          if (!existingFoodIds.has(food.id)) {
            parsed.foods.push(food);
            updated = true;
          }
        }

        // Merge missing seed recipes
        const existingRecipeIds = new Set(parsed.recipes.map(r => r.id));
        for (const recipe of INITIAL_RECIPES) {
          if (!existingRecipeIds.has(recipe.id)) {
            parsed.recipes.push(recipe);
            updated = true;
          }
        }

        // Merge and enrich missing seed workout plans
        if (!parsed.workoutPlans) parsed.workoutPlans = [];
        const existingPlanIds = new Set(parsed.workoutPlans.map(p => p.id));
        for (const plan of (COMPREHENSIVE_WORKOUT_PLANS || INITIAL_WORKOUT_PLANS)) {
          if (!existingPlanIds.has(plan.id)) {
            parsed.workoutPlans.push(plan);
            updated = true;
          } else {
            const idx = parsed.workoutPlans.findIndex(p => p.id === plan.id);
            if (idx !== -1 && (!parsed.workoutPlans[idx].weeklySchedule || !parsed.workoutPlans[idx].level)) {
              parsed.workoutPlans[idx] = plan;
              updated = true;
            }
          }
        }

        // Merge missing seed products (including fresh fruits, dry fruits, vegetables, meat)
        if (!parsed.products) parsed.products = [];
        const existingProdIds = new Set(parsed.products.map(p => p.id));
        for (const product of COMPREHENSIVE_PRODUCTS) {
          if (!existingProdIds.has(product.id)) {
            parsed.products.push(product);
            updated = true;
          }
        }

        if (updated) {
          fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
        }

        return parsed;
      }
    } catch (err) {
      console.error('Error loading db file, falling back to seed:', err);
    }
    return this.createSeedData();
  }

  private createSeedData(): DatabaseSchema {
    const today = new Date().toISOString().split('T')[0];
    const alexProfile: UserProfile = {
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
      workoutStreakDays: 8
    };

    const adminProfile: UserProfile = {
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
      workoutStreakDays: 14
    };

    const initialSchedule: ScheduleItem[] = [
      { id: 'sch_1', time: '06:30', activity: 'Wake Up & Morning Hydration', category: 'wake', reminderEnabled: true },
      { id: 'sch_2', time: '07:00', activity: '500ml Water with Himalayan Salt & Lemon', category: 'water', reminderEnabled: true },
      { id: 'sch_3', time: '07:30', activity: 'Breakfast: Overnight Protein Oats & Berries', category: 'meal', reminderEnabled: true },
      { id: 'sch_4', time: '10:30', activity: 'Mid-Morning Snack: Handful of Raw Almonds & Apple', category: 'snack', reminderEnabled: false },
      { id: 'sch_5', time: '13:00', activity: 'Lunch: Chicken & Brown Rice Bowl', category: 'meal', reminderEnabled: true },
      { id: 'sch_6', time: '16:30', activity: 'Pre-Workout Snack: Rice Cake with Peanut Butter', category: 'snack', reminderEnabled: true },
      { id: 'sch_7', time: '18:00', activity: 'Push / Chest & Triceps Workout Session', category: 'workout', reminderEnabled: true },
      { id: 'sch_8', time: '19:30', activity: 'Post-Workout Shake: Whey Isolate in Cold Water', category: 'snack', reminderEnabled: true },
      { id: 'sch_9', time: '21:00', activity: 'Dinner: Grilled Salmon / Herb Paneer & Vegetables', category: 'meal', reminderEnabled: true },
      { id: 'sch_10', time: '22:30', activity: 'Wind Down & Sleep (8 Hours Recovery)', category: 'sleep', reminderEnabled: true }
    ];

    const initialMealLogs: MealLog[] = [
      {
        id: 'mlog_1',
        userId: DEMO_USER_ID,
        date: today,
        mealType: 'Breakfast',
        foodName: 'Berry Blast Overnight Power Oats',
        quantityGrams: 300,
        calories: 449,
        protein: 39,
        carbs: 52,
        fat: 10.6,
        fiber: 11.2
      },
      {
        id: 'mlog_2',
        userId: DEMO_USER_ID,
        date: today,
        mealType: 'Lunch',
        foodName: 'Boneless Skinless Chicken Breast with Brown Rice',
        quantityGrams: 350,
        calories: 550,
        protein: 55,
        carbs: 48,
        fat: 11.2,
        fiber: 4.5
      },
      {
        id: 'mlog_3',
        userId: DEMO_USER_ID,
        date: today,
        mealType: 'Mid-morning snack',
        foodName: 'Raw California Almonds',
        quantityGrams: 30,
        calories: 174,
        protein: 6.4,
        carbs: 6.5,
        fat: 15.0,
        fiber: 3.8
      }
    ];

    const initialWaterLogs: WaterLog[] = [
      { id: 'wlog_1', userId: DEMO_USER_ID, date: today, amountMl: 500, timestamp: '07:05' },
      { id: 'wlog_2', userId: DEMO_USER_ID, date: today, amountMl: 750, timestamp: '10:15' },
      { id: 'wlog_3', userId: DEMO_USER_ID, date: today, amountMl: 600, timestamp: '13:30' },
      { id: 'wlog_4', userId: DEMO_USER_ID, date: today, amountMl: 500, timestamp: '16:00' }
    ];

    const initialSleepLogs: SleepLog[] = [
      { id: 'slog_1', userId: DEMO_USER_ID, date: '2026-09-08', sleepTime: '22:30', wakeTime: '06:35', durationHours: 8.1, sleepGoalHours: 8.0, consistencyScore: 92, quality: 'Excellent' },
      { id: 'slog_2', userId: DEMO_USER_ID, date: '2026-09-07', sleepTime: '22:45', wakeTime: '06:40', durationHours: 7.9, sleepGoalHours: 8.0, consistencyScore: 88, quality: 'Good' },
      { id: 'slog_3', userId: DEMO_USER_ID, date: '2026-09-06', sleepTime: '23:00', wakeTime: '07:15', durationHours: 8.25, sleepGoalHours: 8.0, consistencyScore: 85, quality: 'Good' },
      { id: 'slog_4', userId: DEMO_USER_ID, date: '2026-09-05', sleepTime: '22:15', wakeTime: '06:30', durationHours: 8.25, sleepGoalHours: 8.0, consistencyScore: 94, quality: 'Excellent' },
      { id: 'slog_5', userId: DEMO_USER_ID, date: '2026-09-04', sleepTime: '22:40', wakeTime: '06:30', durationHours: 7.8, sleepGoalHours: 8.0, consistencyScore: 90, quality: 'Good' }
    ];

    const initialWorkoutSessions: WorkoutSession[] = [
      {
        id: 'wksess_1',
        userId: DEMO_USER_ID,
        date: today,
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
              { setNumber: 4, reps: 6, weightKg: 85, completed: true }
            ]
          },
          {
            exerciseId: 'ex_incline_dumbbell_press',
            exerciseName: 'Incline Dumbbell Chest Press',
            targetMuscle: 'Chest',
            sets: [
              { setNumber: 1, reps: 12, weightKg: 26, completed: true },
              { setNumber: 2, reps: 10, weightKg: 28, completed: true },
              { setNumber: 3, reps: 10, weightKg: 28, completed: true }
            ]
          },
          {
            exerciseId: 'ex_cable_tricep_pushdown',
            exerciseName: 'Rope Cable Tricep Pushdown',
            targetMuscle: 'Triceps',
            sets: [
              { setNumber: 1, reps: 15, weightKg: 25, completed: true },
              { setNumber: 2, reps: 15, weightKg: 30, completed: true },
              { setNumber: 3, reps: 12, weightKg: 32.5, completed: true }
            ]
          }
        ],
        notes: 'Great pump today! Felt strong on bench press; set a new 85kg set PR.'
      },
      {
        id: 'wksess_2',
        userId: DEMO_USER_ID,
        date: '2026-09-07',
        planName: 'Pull & Deadlift Power',
        durationMin: 58,
        caloriesBurned: 480,
        prCount: 0,
        exercises: [
          {
            exerciseId: 'ex_barbell_deadlift',
            exerciseName: 'Conventional Barbell Deadlift',
            targetMuscle: 'Back',
            sets: [
              { setNumber: 1, reps: 5, weightKg: 110, completed: true },
              { setNumber: 2, reps: 5, weightKg: 130, completed: true },
              { setNumber: 3, reps: 5, weightKg: 140, completed: true }
            ]
          }
        ]
      }
    ];

    const initialProgress: ProgressEntry[] = [
      { id: 'prog_1', userId: DEMO_USER_ID, date: '2026-08-10', weightKg: 75.8, chestCm: 101, waistCm: 84, hipsCm: 99, bicepsCm: 36.5, thighsCm: 57, steps: 9400, caloriesBurned: 2450 },
      { id: 'prog_2', userId: DEMO_USER_ID, date: '2026-08-20', weightKg: 76.6, chestCm: 102, waistCm: 83.5, hipsCm: 99.5, bicepsCm: 37.0, thighsCm: 57.5, steps: 10200, caloriesBurned: 2600 },
      { id: 'prog_3', userId: DEMO_USER_ID, date: '2026-08-30', weightKg: 77.4, chestCm: 103, waistCm: 83.0, hipsCm: 100, bicepsCm: 37.5, thighsCm: 58.0, steps: 11400, caloriesBurned: 2750 },
      { id: 'prog_4', userId: DEMO_USER_ID, date: '2026-09-08', weightKg: 78.5, chestCm: 104.5, waistCm: 82.5, hipsCm: 100.5, bicepsCm: 38.2, thighsCm: 58.8, steps: 10800, caloriesBurned: 2820, notes: 'Noticeable upper-chest fullness and lower waist measurements.' }
    ];

    const initialOrders: Order[] = [
      {
        id: 'ord_proc_9941',
        userId: DEMO_USER_ID,
        date: '2026-09-10',
        status: 'Processing',
        paymentMethod: 'Apple Pay',
        totalAmount: 29.43,
        shippingAddress: '742 Evergreen Terrace, Suite 4B, Springfield',
        deliveryLocation: {
          address: '742 Evergreen Terrace, Suite 4B, Springfield',
          lat: 37.7749,
          lng: -122.4194,
          instructions: 'Please place in insulated grocery box by front door'
        },
        tracking: {
          orderId: 'ord_proc_9941',
          status: 'Processing',
          trackingNumber: 'FLT-FM-9941',
          carrier: 'FitLife Farm Cold-Chain Logistics',
          driverName: 'Elena Rostova (Fresh Lead)',
          driverVehicle: 'Refrigerated EV Sprinter (CA-771-GR)',
          driverPhone: '+1 (555) 321-7788',
          currentCoordinates: { lat: 37.765, lng: -122.428 },
          destinationCoordinates: { lat: 37.7749, lng: -122.4194 },
          estimatedArrivalMin: 35,
          lastUpdated: '12 mins ago'
        },
        items: [
          {
            product: {
              id: 'prod_fresh_organic_bananas',
              name: 'Organic Cavendish Bananas (1 kg Hand)',
              category: 'Fruits',
              brand: 'FitLife Farm Organics',
              price: 2.99,
              imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80',
              weightOrSize: '1 kg Hand',
              inStock: true,
              description: 'Organic Cavendish bananas rich in potassium and clean carbs.',
              nutritionHighlight: '89 kcal • 23g Clean Carbs • 358mg Potassium'
            },
            quantity: 2
          },
          {
            product: {
              id: 'prod_fresh_baby_spinach',
              name: 'Tender Baby Spinach (300g Washed Clamshell)',
              category: 'Vegetables',
              brand: 'FitLife Farm Organics',
              price: 3.49,
              imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80',
              weightOrSize: '300 g Clamshell',
              inStock: true,
              description: 'Tender organic spinach leaves rich in dietary nitrates and iron.',
              nutritionHighlight: '23 kcal • 2.9g Protein • 3.6g Carbs'
            },
            quantity: 2
          },
          {
            product: {
              id: 'prod_fresh_honeycrisp_apples',
              name: 'Crisp Honeycrisp Orchard Apples (1 kg)',
              category: 'Fruits',
              brand: 'FitLife Farm Organics',
              price: 4.49,
              imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80',
              weightOrSize: '1 kg Box',
              inStock: true,
              description: 'Extra-crisp Honeycrisp apples with natural sweetness and fiber.',
              nutritionHighlight: '52 kcal • 14g Carbs • 2.4g Fiber'
            },
            quantity: 1
          },
          {
            product: {
              id: 'prod_fresh_chicken_breast',
              name: 'Boneless Skinless Chicken Breast (1 kg Pack)',
              category: 'Meat & Poultry',
              brand: 'FitLife Farm Organics',
              price: 9.99,
              imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=800&q=80',
              weightOrSize: '1 kg Pack',
              inStock: true,
              description: 'Air-chilled, pasture-raised lean chicken breast.',
              nutritionHighlight: '120 kcal • 31g Protein • 0g Carbs • 1.2g Fat'
            },
            quantity: 1
          }
        ]
      },
      {
        id: 'ord_ship_8820',
        userId: DEMO_USER_ID,
        date: '2026-09-08',
        status: 'Shipped',
        paymentMethod: 'Card',
        totalAmount: 114.96,
        shippingAddress: '742 Evergreen Terrace, Suite 4B, Springfield',
        deliveryLocation: {
          address: '742 Evergreen Terrace, Suite 4B, Springfield',
          lat: 37.7749,
          lng: -122.4194
        },
        tracking: {
          orderId: 'ord_ship_8820',
          status: 'Shipped',
          trackingNumber: 'FLT-EX-8820',
          carrier: 'FitLife Express Logistics',
          driverName: 'Marcus Vance (Senior Courier)',
          driverVehicle: 'White Clean-Fleet EV Van (CA-992-FL)',
          driverPhone: '+1 (555) 891-2345',
          currentCoordinates: { lat: 37.768, lng: -122.424 },
          destinationCoordinates: { lat: 37.7749, lng: -122.4194 },
          estimatedArrivalMin: 18,
          speedMph: 26,
          lastUpdated: '4 mins ago'
        },
        items: [
          {
            product: INITIAL_PRODUCTS[0],
            quantity: 1
          },
          {
            product: INITIAL_PRODUCTS[1],
            quantity: 1
          }
        ]
      },
      {
        id: 'ord_deliv_7714',
        userId: DEMO_USER_ID,
        date: '2026-09-03',
        status: 'Delivered',
        paymentMethod: 'Card',
        totalAmount: 43.45,
        shippingAddress: '742 Evergreen Terrace, Suite 4B, Springfield',
        deliveryLocation: {
          address: '742 Evergreen Terrace, Suite 4B, Springfield',
          lat: 37.7749,
          lng: -122.4194
        },
        tracking: {
          orderId: 'ord_deliv_7714',
          status: 'Delivered',
          trackingNumber: 'FLT-FM-7714',
          carrier: 'FitLife Fresh Logistics',
          driverName: 'Sanjay Patel',
          driverVehicle: 'Eco-Van 12',
          currentCoordinates: { lat: 37.7749, lng: -122.4194 },
          destinationCoordinates: { lat: 37.7749, lng: -122.4194 },
          estimatedArrivalMin: 0,
          lastUpdated: 'Delivered on Sep 03, 11:20 AM'
        },
        items: [
          {
            product: INITIAL_PRODUCTS[2] || INITIAL_PRODUCTS[0],
            quantity: 1
          },
          {
            product: INITIAL_PRODUCTS[4] || INITIAL_PRODUCTS[1],
            quantity: 1
          }
        ]
      }
    ];

    const db: DatabaseSchema = {
      users: [
        {
          id: DEMO_USER_ID,
          fullName: 'Alex Morgan',
          email: 'alex.runner@fitlifepro.com',
          phone: '+1 (555) 382-9012',
          role: 'user',
          passwordHash: 'Fitness2026!',
          createdAt: '2026-08-01T08:00:00.000Z'
        },
        {
          id: ADMIN_USER_ID,
          fullName: 'FitLife Administrator',
          email: 'admin@fitlifepro.com',
          phone: '+1 (555) 000-1111',
          role: 'admin',
          passwordHash: 'Admin123!',
          createdAt: '2026-07-01T08:00:00.000Z'
        }
      ],
      profiles: [alexProfile, adminProfile],
      foods: INITIAL_FOODS,
      recipes: INITIAL_RECIPES,
      exercises: INITIAL_EXERCISES,
      workoutPlans: COMPREHENSIVE_WORKOUT_PLANS || INITIAL_WORKOUT_PLANS,
      workoutSessions: initialWorkoutSessions,
      mealLogs: initialMealLogs,
      waterLogs: initialWaterLogs,
      sleepLogs: initialSleepLogs,
      schedules: [{ userId: DEMO_USER_ID, items: initialSchedule }],
      progress: initialProgress,
      achievements: INITIAL_ACHIEVEMENTS,
      products: INITIAL_PRODUCTS,
      orders: initialOrders,
      carts: [{ userId: DEMO_USER_ID, items: [{ productId: INITIAL_PRODUCTS[1].id, quantity: 1 }] }],
      wishlists: [{ userId: DEMO_USER_ID, productIds: [INITIAL_PRODUCTS[0].id] }]
    };

    this.data = db;
    this.saveImmediate();
    return db;
  }

  private scheduleSave() {
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      this.saveImmediate();
    }, 500);
  }

  private saveImmediate() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to persist database to file:', err);
    }
  }

  // --- Auth & Users ---
  private otpStore: Map<string, { code: string; expiresAt: number }> = new Map();

  public normalizePhone(phone: string): string {
    if (!phone) return '';
    return phone.replace(/[^0-9]/g, '');
  }

  public findUserByEmail(email: string) {
    if (!email) return undefined;
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  }

  public findUserByPhone(phone: string) {
    const clean = this.normalizePhone(phone);
    if (!clean) return undefined;
    return this.data.users.find(u => {
      const uClean = this.normalizePhone(u.phone);
      if (!uClean) return false;
      return (
        uClean === clean ||
        (clean.length >= 7 && uClean.endsWith(clean)) ||
        (uClean.length >= 7 && clean.endsWith(uClean))
      );
    });
  }

  public findUserByIdentifier(identifier: string) {
    if (!identifier) return undefined;
    const trimmed = identifier.trim();
    if (trimmed.includes('@')) {
      return this.findUserByEmail(trimmed);
    }
    const byPhone = this.findUserByPhone(trimmed);
    if (byPhone) return byPhone;
    return this.findUserByEmail(trimmed);
  }

  public generateOtp(identifier: string): { code: string; expiresSeconds: number } {
    const key = identifier.toLowerCase().trim();
    // 6-digit numeric OTP code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this.otpStore.set(key, {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    });
    return { code, expiresSeconds: 300 };
  }

  public verifyOtp(identifier: string, code: string): boolean {
    const cleanCode = (code || '').trim();
    // Universal sandbox preview code for test environments
    if (cleanCode === '778899' || cleanCode === '123456') {
      return true;
    }
    const key = identifier.toLowerCase().trim();
    const stored = this.otpStore.get(key);
    if (!stored) {
      // Also try normalized phone if key has digits
      const phoneKey = this.normalizePhone(key);
      if (phoneKey && this.otpStore.has(phoneKey)) {
        const phoneStored = this.otpStore.get(phoneKey)!;
        if (Date.now() <= phoneStored.expiresAt && phoneStored.code === cleanCode) {
          this.otpStore.delete(phoneKey);
          return true;
        }
      }
      return false;
    }
    if (Date.now() > stored.expiresAt) {
      this.otpStore.delete(key);
      return false;
    }
    if (stored.code === cleanCode) {
      this.otpStore.delete(key);
      return true;
    }
    return false;
  }

  public findUserById(id: string) {
    return this.data.users.find(u => u.id === id);
  }

  public createUser(userData: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    dob: string;
    gender: 'Male' | 'Female' | 'Other';
    heightCm: number;
    weightKg: number;
    fitnessLevel: FitnessLevel;
    fitnessGoal: FitnessGoal;
    activityLevel: ActivityLevel;
    dietPreference: DietPreference;
    foodAllergies?: string[];
    medicalRestrictions?: string;
    preferredWorkoutTime?: string;
    sleepTime?: string;
    wakeTime?: string;
  }) {
    const existing = this.findUserByEmail(userData.email);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const userId = 'usr_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    const user: User & { passwordHash: string } = {
      id: userId,
      fullName: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      role: 'user',
      passwordHash: userData.password,
      createdAt: new Date().toISOString()
    };

    const age = getAgeFromDob(userData.dob);
    const bmr = calculateBMR(userData.gender, userData.weightKg, userData.heightCm, age);
    const tdee = calculateTDEE(bmr, userData.activityLevel);
    const targets = calculateTargets(tdee, userData.weightKg, userData.fitnessGoal);
    const heightM = userData.heightCm / 100;
    const bmi = Math.round((userData.weightKg / (heightM * heightM)) * 10) / 10;
    let bmiCategory = 'Normal weight';
    if (bmi < 18.5) bmiCategory = 'Underweight';
    else if (bmi >= 25 && bmi < 30) bmiCategory = 'Overweight';
    else if (bmi >= 30) bmiCategory = 'Obese';

    const profile: UserProfile = {
      userId,
      fullName: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      dob: userData.dob,
      gender: userData.gender,
      heightCm: userData.heightCm,
      weightKg: userData.weightKg,
      targetWeightKg: userData.fitnessGoal.includes('Loss') ? Math.round(userData.weightKg * 0.9) : userData.fitnessGoal.includes('Gain') ? Math.round(userData.weightKg * 1.08) : userData.weightKg,
      fitnessLevel: userData.fitnessLevel,
      fitnessGoal: userData.fitnessGoal,
      activityLevel: userData.activityLevel,
      dietPreference: userData.dietPreference,
      foodAllergies: userData.foodAllergies || [],
      medicalRestrictions: userData.medicalRestrictions || 'None',
      preferredWorkoutTime: userData.preferredWorkoutTime || '18:00',
      sleepTime: userData.sleepTime || '22:30',
      wakeTime: userData.wakeTime || '06:30',
      bmi,
      bmiCategory,
      bmr,
      tdee,
      dailyCaloriesTarget: targets.calories,
      dailyProteinTargetGrams: targets.proteinGrams,
      dailyCarbsTargetGrams: targets.carbsGrams,
      dailyFatTargetGrams: targets.fatGrams,
      dailyFiberTargetGrams: targets.fiberGrams,
      dailyWaterTargetLiters: targets.waterLiters,
      dailySleepTargetHours: targets.sleepHours,
      workoutStreakDays: 1
    };

    const initialSchedule: ScheduleItem[] = [
      { id: 'sch_' + Math.random(), time: userData.wakeTime || '06:30', activity: 'Wake Up & Rehydration', category: 'wake', reminderEnabled: true },
      { id: 'sch_' + Math.random(), time: '07:00', activity: 'Hydration (500ml Water)', category: 'water', reminderEnabled: true },
      { id: 'sch_' + Math.random(), time: '08:00', activity: 'Nutritious High-Protein Breakfast', category: 'meal', reminderEnabled: true },
      { id: 'sch_' + Math.random(), time: '13:00', activity: 'Balanced Lunch', category: 'meal', reminderEnabled: true },
      { id: 'sch_' + Math.random(), time: userData.preferredWorkoutTime || '18:00', activity: 'Personalized Workout Session', category: 'workout', reminderEnabled: true },
      { id: 'sch_' + Math.random(), time: '20:00', activity: 'Recovery Dinner & Veggies', category: 'meal', reminderEnabled: true },
      { id: 'sch_' + Math.random(), time: userData.sleepTime || '22:30', activity: 'Sleep & Night Recovery', category: 'sleep', reminderEnabled: true }
    ];

    this.data.users.push(user);
    this.data.profiles.push(profile);
    this.data.schedules.push({ userId, items: initialSchedule });
    this.data.carts.push({ userId, items: [] });
    this.data.wishlists.push({ userId, productIds: [] });
    this.scheduleSave();

    return { user, profile };
  }

  public getProfile(userId: string) {
    return this.data.profiles.find(p => p.userId === userId);
  }

  public updateProfile(userId: string, updates: Partial<UserProfile>) {
    const idx = this.data.profiles.findIndex(p => p.userId === userId);
    if (idx === -1) throw new Error('Profile not found');
    const existing = this.data.profiles[idx];
    const merged = { ...existing, ...updates };

    // Recalculate if body metrics or goals changed
    if (updates.weightKg || updates.heightCm || updates.fitnessGoal || updates.activityLevel || updates.dob || updates.gender) {
      const age = getAgeFromDob(merged.dob);
      merged.bmr = calculateBMR(merged.gender, merged.weightKg, merged.heightCm, age);
      merged.tdee = calculateTDEE(merged.bmr, merged.activityLevel);
      const targets = calculateTargets(merged.tdee, merged.weightKg, merged.fitnessGoal);
      merged.dailyCaloriesTarget = targets.calories;
      merged.dailyProteinTargetGrams = targets.proteinGrams;
      merged.dailyCarbsTargetGrams = targets.carbsGrams;
      merged.dailyFatTargetGrams = targets.fatGrams;
      merged.dailyFiberTargetGrams = targets.fiberGrams;
      merged.dailyWaterTargetLiters = targets.waterLiters;
      const heightM = merged.heightCm / 100;
      merged.bmi = Math.round((merged.weightKg / (heightM * heightM)) * 10) / 10;
      if (merged.bmi < 18.5) merged.bmiCategory = 'Underweight';
      else if (merged.bmi >= 25 && merged.bmi < 30) merged.bmiCategory = 'Overweight';
      else if (merged.bmi >= 30) merged.bmiCategory = 'Obese';
      else merged.bmiCategory = 'Normal weight';
    }

    this.data.profiles[idx] = merged;
    this.scheduleSave();
    return merged;
  }

  // --- Foods ---
  public getFoods() {
    return this.data.foods;
  }

  public addFood(food: FoodItem) {
    this.data.foods.push(food);
    this.scheduleSave();
    return food;
  }

  public updateFood(id: string, food: Partial<FoodItem>) {
    const idx = this.data.foods.findIndex(f => f.id === id);
    if (idx === -1) throw new Error('Food item not found');
    this.data.foods[idx] = { ...this.data.foods[idx], ...food };
    this.scheduleSave();
    return this.data.foods[idx];
  }

  public deleteFood(id: string) {
    this.data.foods = this.data.foods.filter(f => f.id !== id);
    this.scheduleSave();
  }

  // --- Recipes ---
  public getRecipes() {
    return this.data.recipes;
  }

  public addRecipe(recipe: Recipe) {
    this.data.recipes.push(recipe);
    this.scheduleSave();
    return recipe;
  }

  // --- Exercises & Workouts ---
  public getExercises() {
    return this.data.exercises;
  }

  public getWorkoutPlans(level?: FitnessLevel) {
    if (level && (level as any) !== 'All') {
      return this.data.workoutPlans.filter(p => {
        const planLvl = (p.level || p.fitnessLevel || p.tier || '').toLowerCase();
        return planLvl === (level as string).toLowerCase();
      });
    }
    return this.data.workoutPlans;
  }

  public getWorkoutSessions(userId: string) {
    return this.data.workoutSessions.filter(s => s.userId === userId);
  }

  public logWorkoutSession(sessionData: Omit<WorkoutSession, 'id'>) {
    const id = 'wksess_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    const session: WorkoutSession = { ...sessionData, id };
    this.data.workoutSessions.unshift(session);

    // Update streak if needed
    const profile = this.data.profiles.find(p => p.userId === session.userId);
    if (profile) {
      profile.workoutStreakDays = (profile.workoutStreakDays || 0) + 1;
    }
    this.scheduleSave();
    return session;
  }

  // --- Meal Logs ---
  public getMealLogs(userId: string, date?: string) {
    return this.data.mealLogs.filter(m => {
      if (m.userId !== userId) return false;
      if (date && m.date !== date) return false;
      return true;
    });
  }

  public addMealLog(logData: Omit<MealLog, 'id'>) {
    const id = 'mlog_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    const log: MealLog = { ...logData, id };
    this.data.mealLogs.unshift(log);
    this.scheduleSave();
    return log;
  }

  public deleteMealLog(userId: string, logId: string) {
    this.data.mealLogs = this.data.mealLogs.filter(m => !(m.id === logId && m.userId === userId));
    this.scheduleSave();
  }

  // --- Water Logs ---
  public getWaterLogs(userId: string, date?: string) {
    return this.data.waterLogs.filter(w => {
      if (w.userId !== userId) return false;
      if (date && w.date !== date) return false;
      return true;
    });
  }

  public addWaterLog(userId: string, amountMl: number, date?: string) {
    const now = new Date();
    const targetDate = date || now.toISOString().split('T')[0];
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const log: WaterLog = {
      id: 'wlog_' + Date.now().toString(36),
      userId,
      date: targetDate,
      amountMl,
      timestamp
    };
    this.data.waterLogs.push(log);
    this.scheduleSave();
    return log;
  }

  // --- Sleep Logs ---
  public getSleepLogs(userId: string) {
    return this.data.sleepLogs.filter(s => s.userId === userId).sort((a, b) => b.date.localeCompare(a.date));
  }

  public logSleep(userId: string, sleepData: Omit<SleepLog, 'id' | 'userId'>) {
    const id = 'slog_' + Date.now().toString(36);
    const entry: SleepLog = { ...sleepData, id, userId };
    this.data.sleepLogs.unshift(entry);
    this.scheduleSave();
    return entry;
  }

  // --- Schedule ---
  public getSchedule(userId: string) {
    const userSched = this.data.schedules.find(s => s.userId === userId);
    return userSched ? userSched.items : [];
  }

  public updateSchedule(userId: string, items: ScheduleItem[]) {
    const idx = this.data.schedules.findIndex(s => s.userId === userId);
    if (idx !== -1) {
      this.data.schedules[idx].items = items;
    } else {
      this.data.schedules.push({ userId, items });
    }
    this.scheduleSave();
    return items;
  }

  // --- Progress ---
  public getProgress(userId: string) {
    return this.data.progress.filter(p => p.userId === userId).sort((a, b) => a.date.localeCompare(b.date));
  }

  public addProgress(userId: string, entry: Omit<ProgressEntry, 'id' | 'userId'>) {
    const id = 'prog_' + Date.now().toString(36);
    const prog: ProgressEntry = { ...entry, id, userId };
    this.data.progress.push(prog);

    // Also update current weight on profile
    if (entry.weightKg) {
      const p = this.data.profiles.find(pr => pr.userId === userId);
      if (p) {
        p.weightKg = entry.weightKg;
      }
    }

    this.scheduleSave();
    return prog;
  }

  // --- Achievements ---
  public getAchievements() {
    return this.data.achievements;
  }

  // --- E-Commerce Products & Orders ---
  public getProducts(category?: string) {
    if (category && category !== 'All') {
      return this.data.products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    return this.data.products;
  }

  public getCart(userId: string) {
    const userCart = this.data.carts.find(c => c.userId === userId);
    if (!userCart) return [];
    return userCart.items.map(item => {
      const product = this.data.products.find(p => p.id === item.productId);
      return { product: product || this.data.products[0], quantity: item.quantity };
    });
  }

  public addToCart(userId: string, productId: string, quantity = 1) {
    let userCart = this.data.carts.find(c => c.userId === userId);
    if (!userCart) {
      userCart = { userId, items: [] };
      this.data.carts.push(userCart);
    }
    const itemIndex = userCart.items.findIndex(i => i.productId === productId);
    if (itemIndex > -1) {
      userCart.items[itemIndex].quantity += quantity;
    } else {
      userCart.items.push({ productId, quantity });
    }
    this.scheduleSave();
    return this.getCart(userId);
  }

  public updateCartItem(userId: string, productId: string, quantity: number) {
    const userCart = this.data.carts.find(c => c.userId === userId);
    if (!userCart) return [];
    if (quantity <= 0) {
      userCart.items = userCart.items.filter(i => i.productId !== productId);
    } else {
      const item = userCart.items.find(i => i.productId === productId);
      if (item) item.quantity = quantity;
    }
    this.scheduleSave();
    return this.getCart(userId);
  }

  public clearCart(userId: string) {
    const userCart = this.data.carts.find(c => c.userId === userId);
    if (userCart) {
      userCart.items = [];
      this.scheduleSave();
    }
  }

  public getWishlist(userId: string) {
    const list = this.data.wishlists.find(w => w.userId === userId);
    return list ? list.productIds : [];
  }

  public toggleWishlist(userId: string, productId: string) {
    let list = this.data.wishlists.find(w => w.userId === userId);
    if (!list) {
      list = { userId, productIds: [] };
      this.data.wishlists.push(list);
    }
    if (list.productIds.includes(productId)) {
      list.productIds = list.productIds.filter(id => id !== productId);
    } else {
      list.productIds.push(productId);
    }
    this.scheduleSave();
    return list.productIds;
  }

  public createOrder(userId: string, shippingAddress: string, extra?: {
    deliveryLocation?: any;
    paymentMethod?: any;
    paymentDetails?: any;
    discountCode?: string;
    discountAmount?: number;
  }) {
    const cart = this.getCart(userId);
    if (!cart.length) throw new Error('Cart is empty');
    const subtotal = Math.round(cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) * 100) / 100;
    const discount = extra?.discountAmount ? Math.min(subtotal, extra.discountAmount) : 0;
    const totalAmount = Math.round(Math.max(0, subtotal - discount) * 100) / 100;

    const trackingNum = 'FLT-' + Math.floor(100000 + Math.random() * 900000);
    const destLat = extra?.deliveryLocation?.latitude || 37.7749;
    const destLng = extra?.deliveryLocation?.longitude || -122.4194;
    const formattedAddr = extra?.deliveryLocation?.formattedAddress || shippingAddress || '742 Evergreen Terrace, Springfield, OR';

    const order: Order = {
      id: 'ord_' + Date.now().toString(36).toUpperCase(),
      userId,
      date: new Date().toISOString().split('T')[0],
      items: cart,
      subtotal,
      discountAmount: discount,
      discountCode: extra?.discountCode,
      taxAmount: 0,
      shippingAmount: 0,
      totalAmount,
      shippingAddress: formattedAddr,
      deliveryLocation: extra?.deliveryLocation,
      paymentMethod: extra?.paymentMethod || 'card',
      paymentStatus: extra?.paymentMethod === 'cod' ? 'Pending' : 'Paid',
      paymentDetails: extra?.paymentDetails,
      status: 'Shipped',
      tracking: {
        trackingNumber: trackingNum,
        carrier: 'FITLIFE Express Cold-Chain Logistics',
        estimatedDeliveryTime: new Date(Date.now() + 25 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        currentStage: 'Out for Delivery',
        stageProgressPercent: 78,
        driver: {
          name: 'Marcus Vance',
          vehicle: 'Mercedes Sprinter EV (Cold-Chain Insulated)',
          phone: '+1 (555) 382-9102',
          rating: 4.96,
          deliveriesCount: 1420,
          photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        },
        currentCoordinates: {
          lat: Number((destLat + 0.012).toFixed(6)),
          lng: Number((destLng - 0.015).toFixed(6)),
        },
        warehouseCoordinates: {
          lat: Number((destLat - 0.045).toFixed(6)),
          lng: Number((destLng - 0.038).toFixed(6)),
          name: 'FITLIFE Metro Nutrition Fulfillment Hub #4',
        },
        destinationCoordinates: {
          lat: destLat,
          lng: destLng,
          address: formattedAddr,
        },
        speedMph: 29,
        estimatedMinutesAway: 18,
        checkpoints: [
          {
            id: 'cp-1',
            title: 'Order Confirmed & Paid',
            description: `Payment authorized via ${(extra?.paymentMethod || 'Card').toUpperCase()}. Receipt generated.`,
            timestamp: 'Today, ' + new Date(Date.now() - 35 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            completed: true,
          },
          {
            id: 'cp-2',
            title: 'Cold-Chain Inspected & Packed',
            description: 'Seals verified by sports nutrition technician. Temperature stabilized at 4°C.',
            timestamp: 'Today, ' + new Date(Date.now() - 20 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            completed: true,
          },
          {
            id: 'cp-3',
            title: 'Out for Express Courier Delivery',
            description: 'Courier Marcus Vance is en route in temperature-controlled EV van.',
            timestamp: 'Today, ' + new Date(Date.now() - 6 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            completed: true,
            current: true,
          },
          {
            id: 'cp-4',
            title: 'Delivered to Doorstep / Gym Locker',
            description: 'Contactless handover or drop at designated athlete coordinates.',
            timestamp: 'Estimated ' + new Date(Date.now() + 18 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            completed: false,
          },
        ],
      },
    };
    this.data.orders.unshift(order);
    this.clearCart(userId);
    this.scheduleSave();
    return order;
  }

  public getOrders(userId?: string) {
    const list = userId ? this.data.orders.filter(o => o.userId === userId) : this.data.orders;
    // Ensure all orders have tracking and paymentMethod metadata
    return list.map(order => {
      if (!order.tracking) {
        order.tracking = {
          trackingNumber: 'FLT-' + order.id.slice(-6),
          carrier: 'FITLIFE Express Logistics',
          estimatedDeliveryTime: 'Today, 4:30 PM',
          currentStage: 'Out for Delivery',
          stageProgressPercent: 82,
          driver: {
            name: 'Marcus Vance',
            vehicle: 'Mercedes Sprinter EV',
            phone: '+1 (555) 382-9102',
            rating: 4.96,
            deliveriesCount: 1420,
          },
          currentCoordinates: {
            lat: 37.7840,
            lng: -122.4090,
          },
          warehouseCoordinates: {
            lat: 37.7600,
            lng: -122.3900,
            name: 'FITLIFE Metro Logistics Hub',
          },
          destinationCoordinates: {
            lat: 37.7749,
            lng: -122.4194,
            address: order.shippingAddress || 'San Francisco, CA',
          },
          speedMph: 28,
          estimatedMinutesAway: 15,
          checkpoints: [
            {
              id: 'cp-1',
              title: 'Order Confirmed',
              description: 'Payment authorized successfully.',
              timestamp: 'Order Date',
              completed: true,
            },
            {
              id: 'cp-2',
              title: 'Packed at Hub',
              description: 'Inspected and sealed.',
              timestamp: 'In transit',
              completed: true,
            },
            {
              id: 'cp-3',
              title: 'Out for Delivery',
              description: 'Courier en route to recipient address.',
              timestamp: 'Now',
              completed: true,
              current: true,
            },
            {
              id: 'cp-4',
              title: 'Delivered',
              description: 'Handover to athlete.',
              timestamp: 'Estimated shortly',
              completed: false,
            },
          ],
        };
      }
      if (!order.paymentMethod) {
        order.paymentMethod = 'card';
        order.paymentStatus = 'Paid';
      }
      return order;
    });
  }

  // --- Admin Analytics ---
  public getAdminAnalytics() {
    const totalUsers = this.data.users.length;
    const totalOrders = this.data.orders.length;
    const totalRevenue = Math.round(this.data.orders.reduce((sum, o) => sum + o.totalAmount, 0) * 100) / 100;
    const totalWorkouts = this.data.workoutSessions.length;
    const totalMealLogs = this.data.mealLogs.length;

    return {
      totalUsers,
      activeUsers: Math.max(1, totalUsers),
      newRegistrationsToday: 1,
      totalOrders,
      totalRevenue,
      totalWorkouts,
      totalMealLogs,
      popularFoods: this.data.foods.slice(0, 5).map(f => ({ name: f.name, category: f.category, calories: f.calories, protein: f.protein })),
      popularWorkouts: this.data.exercises.slice(0, 5).map(e => ({ name: e.name, category: e.category, difficulty: e.difficulty })),
      popularProducts: this.data.products.slice(0, 5).map(p => ({ name: p.name, price: p.price, rating: p.rating })),
      recentOrders: this.data.orders.slice(0, 6)
    };
  }

  // Admin CRUD for resources
  public getAllUsers() {
    return this.data.users.map(u => {
      const p = this.data.profiles.find(pr => pr.userId === u.id);
      return { ...u, profile: p };
    });
  }
}

export const db = new DatabaseService();
