import { GoogleGenAI } from '@google/genai';
import type { UserProfile, MealLog, WorkoutSession } from '../src/types.ts';

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export async function askFitAI(
  userPrompt: string,
  profile?: UserProfile,
  todayMealLogs: MealLog[] = [],
  recentWorkouts: WorkoutSession[] = []
): Promise<{ text: string; hasMedicalDisclaimer: boolean }> {
  // Check for medical condition keywords to ensure safety disclaimer
  const medicalRegex = /\b(injury|injured|pain|hurt|tear|fracture|eating disorder|anorexia|bulimia|heart disease|diabetes|pregnancy|pregnant|medication|prescription|doctor|surgery|sprain)\b/i;
  const isMedicalQuery = medicalRegex.test(userPrompt);

  const totalProteinToday = todayMealLogs.reduce((sum, m) => sum + m.protein, 0);
  const totalCaloriesToday = todayMealLogs.reduce((sum, m) => sum + m.calories, 0);

  const contextData = `
User Profile Context:
- Name: ${profile?.fullName || 'Athlete'}
- Goal: ${profile?.fitnessGoal || 'General Fitness'}
- Fitness Level: ${profile?.fitnessLevel || 'Intermediate'}
- Weight: ${profile?.weightKg || 75} kg, Height: ${profile?.heightCm || 175} cm
- Daily Calorie Target: ${profile?.dailyCaloriesTarget || 2500} kcal
- Daily Protein Target: ${profile?.dailyProteinTargetGrams || 150} g
- Diet Preference: ${profile?.dietPreference || 'Non-Vegetarian'}
- Food Allergies: ${profile?.foodAllergies?.join(', ') || 'None'}
- Medical Restrictions: ${profile?.medicalRestrictions || 'None'}
- Today's Nutrition Progress: Consumed ${Math.round(totalCaloriesToday)} / ${profile?.dailyCaloriesTarget || 2500} kcal, ${Math.round(totalProteinToday)} / ${profile?.dailyProteinTargetGrams || 150}g protein.
- Recent Workouts Logged: ${recentWorkouts.map(w => `${w.planName} (${w.durationMin} mins, ${w.caloriesBurned} kcal)`).join(', ') || 'None logged yet today'}.
`;

  const systemInstruction = `You are FitAI, an elite, encouraging, and evidence-based fitness, sports nutrition, and workout assistant for the FITLIFE PRO platform.
You tailor every recommendation directly to the user's logged profile metrics, dietary preferences, and current daily targets.

CRITICAL HEALTH & MEDICAL POLICY:
If the user asks about medical conditions, physical injuries, severe joint pain, eating disorders, or prescription medication, you MUST provide a clear, empathetic recommendation that they consult a licensed physician, physical therapist, or qualified healthcare professional. Do NOT prescribe medical diagnoses, physical therapy rehabilitation, or medical treatment plans.

Tone: Professional, motivational, specific, and actionable. Keep responses concise, structured with bullet points where appropriate, and cite specific foods or exercises available in FITLIFE PRO.`;

  const promptWithContext = `${contextData}\n\nUser Question: ${userPrompt}`;

  const ai = getAiClient();
  if (ai) {
    const candidateModels = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
    for (const model of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: promptWithContext,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });

        const text = response.text?.trim();
        if (text) {
          return {
            text,
            hasMedicalDisclaimer:
              isMedicalQuery ||
              text.toLowerCase().includes('healthcare professional') ||
              text.toLowerCase().includes('consult a doctor'),
          };
        }
      } catch (err: any) {
        // If the model is experiencing temporary high demand (503), quota limits (429), or transient outage, try next candidate
        const isTemporarySpike =
          err?.status === 'UNAVAILABLE' ||
          err?.code === 503 ||
          (typeof err?.message === 'string' && (err.message.includes('503') || err.message.includes('high demand')));
        
        if (isTemporarySpike) {
          console.info(`[FitAI] Model ${model} experiencing temporary demand spike, failing over to alternate model...`);
        }
      }
    }
  }

  // Graceful smart fallback grounded in profile and user data
  return {
    text: getFallbackResponse(userPrompt, profile, totalProteinToday, totalCaloriesToday),
    hasMedicalDisclaimer: isMedicalQuery,
  };
}

function getFallbackResponse(
  prompt: string,
  profile?: UserProfile,
  proteinToday = 0,
  caloriesToday = 0
): string {
  const p = prompt.toLowerCase();
  const goal = profile?.fitnessGoal || 'Muscle Building';
  const diet = profile?.dietPreference || 'Non-Vegetarian';
  const targetProtein = profile?.dailyProteinTargetGrams || 150;

  if (p.includes('eat after workout') || p.includes('post workout')) {
    if (diet === 'Vegetarian') {
      return `After your workout, aim for 25-35g of rapid-digesting protein and 40-50g of carbohydrates to replenish glycogen and stimulate muscle protein synthesis (MPS).
Recommended options in FITLIFE PRO:
• Low-fat Paneer / Greek Yogurt bowl with banana and 1 tbsp honey.
• 1 scoop Whey Protein Isolate mixed with cold water or milk, plus 2 rice cakes.
• Grilled Herb Paneer & Quinoa Super Bowl with roasted chickpeas.`;
    }
    return `Great post-workout nutrition refuels glycogen stores and kickstarts muscle repair within 45 minutes:
• 150g Grilled Chicken Breast with 1 cup cooked Brown Basmati Rice and steamed broccoli.
• 1 scoop Whey Protein Isolate shaken with cold water + 1 banana (fast-absorbing carbs).
• Wild Salmon Fillet with baked sweet potato for anti-inflammatory Omega-3 recovery.`;
  }

  if (p.includes('high protein breakfast') || p.includes('breakfast')) {
    return `Here are top high-protein breakfasts tailored to your ${diet} plan:
• Berry Blast Overnight Power Oats: Rolled oats, vanilla whey protein, chia seeds, and fresh berries (39g protein, 449 kcal).
• 3 Whole Eggs + 3 Liquid Egg Whites scrambled with spinach, served with whole wheat toast (32g protein).
• ${diet === 'Vegetarian' ? '200g Greek Yogurt with 30g almonds and a scoop of protein powder (38g protein)' : 'Smoked salmon or turkey breast with avocado and eggs (35g protein)'}.`;
  }

  if (p.includes('instead of chicken') || p.includes('chicken alternative')) {
    return `Great high-protein alternatives to chicken breast per 100g serving:
• Fresh Low-Fat Paneer / Cottage Cheese: ~18-20g protein, high in slow-release casein.
• Wild Atlantic Salmon / White Fish: ~22g protein, loaded with heart-healthy Omega-3s.
• Organic Firm Tofu: ~17g protein (100% plant-based, zero cholesterol).
• Yellow Moong Dal or Boiled Chickpeas: ~7-9g protein with high prebiotic fiber.
• Egg Whites: ~11g protein per 100g with virtually zero carbs or fats.`;
  }

  if (p.includes('how much protein') || p.includes('protein did i eat')) {
    const remaining = Math.max(0, targetProtein - proteinToday);
    return `According to your tracked food logs for today:
• Protein consumed today: ${Math.round(proteinToday)}g
• Your daily target: ${targetProtein}g
• Remaining to goal: ${Math.round(remaining)}g (${Math.round((proteinToday / targetProtein) * 100)}% achieved).
${remaining > 0 ? `To hit your goal before bed, try adding 1 scoop of Whey Isolate (27g protein) or 100g of grilled paneer/chicken!` : 'Awesome job! You have reached your daily protein target!'}`;
  }

  if (p.includes('beginner leg workout') || p.includes('leg workout')) {
    return `Here is an optimal Beginner Leg & Lower Body routine:
1. Goblet Squat / Barbell Back Squat (Light) — 3 sets × 10-12 reps (focus on depth and knee tracking).
2. Dumbbell Romanian Deadlift (RDL) — 3 sets × 10 reps (feel the deep stretch in hamstrings).
3. Walking Bodyweight Lunges — 3 sets × 12 reps per leg.
4. Standing Calf Raises — 3 sets × 15 reps.
Rest 60-90 seconds between sets and keep your core braced!`;
  }

  if (p.includes('muscle gain meal') || p.includes('muscle')) {
    return `High-Protein Muscle Building Meal (approx 650 kcal, 50g protein):
• 180g Boneless Grilled Chicken Breast or 150g Pan-Seared Paneer.
• 1.5 cups Cooked Brown Basmati Rice or Baked Sweet Potato.
• 1 cup Steamed Broccoli florets tossed in 1 tsp olive oil.
• Seasoning: Smoked paprika, oregano, lemon juice, sea salt.`;
  }

  return `Based on your goal of **${goal}** and ${diet} preference:
Your daily targets are set to **${profile?.dailyCaloriesTarget || 2500} calories** and **${targetProtein}g protein**.
To stay on track, prioritize whole food protein at each meal, drink ${profile?.dailyWaterTargetLiters || 3}L of water, and ensure 7.5-8 hours of sleep for cellular repair.
Ask me for specific recipes, workout plans, or food swap recommendations anytime!`;
}
