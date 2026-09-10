// Client-safe fitness and metabolic calculations

export function calculateBMR(
  a: string | number,
  b: number,
  c: number,
  d: string | number
): number {
  let gender = 'male';
  let weightKg = 70;
  let heightCm = 175;
  let age = 25;

  if (typeof a === 'string') {
    gender = a;
    weightKg = b;
    heightCm = c;
    age = typeof d === 'number' ? d : 25;
  } else {
    weightKg = a;
    heightCm = b;
    age = c;
    gender = typeof d === 'string' ? d : 'male';
  }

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
export function calculateTargets(tdee: number, weightKg: number, goal: string) {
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
