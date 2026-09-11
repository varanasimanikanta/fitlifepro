import type {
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
  CartItem,
  Order,
  DeliveryLocation,
  PaymentMethodType,
  OrderTracking,
} from './types.ts';

import { localDb } from './services/offlineDb.ts';
import { DEMO_USER_ID, ADMIN_USER_ID } from './data/initialData.ts';

const TOKEN_KEY = 'fitlife_auth_token';

export function getAuthToken(): string {
  return localStorage.getItem(TOKEN_KEY) || DEMO_USER_ID;
}

export function setAuthToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

let isStaticDeploymentDetected = false;

// Universal request executor that falls back to local storage engine if endpoint is 404 or backend is offline
async function requestWithFallback<T>(
  endpoint: string,
  options: RequestInit = {},
  fallbackFn: () => T | Promise<T>
): Promise<T> {
  if (isStaticDeploymentDetected) {
    return await fallbackFn();
  }

  try {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const res = await fetch(endpoint, { ...options, headers });

    // In a static deployment (such as Cloud Run static web server, GitHub Pages, or CDN),
    // API routes return 404 because there is no Node backend running.
    if (res.status === 404) {
      console.info(`[FITLIFE Engine] Backend endpoint "${endpoint}" returned 404. Activating embedded client storage engine.`);
      isStaticDeploymentDetected = true;
      return await fallbackFn();
    }

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      // If the server explicitly returned an application error message, show it
      if (errorData.error) {
        throw new Error(errorData.error);
      }
      // If generic 500 or 502, fall back gracefully
      if (res.status >= 500) {
        console.warn(`[FITLIFE Engine] Server error ${res.status}. Falling back to local data.`);
        return await fallbackFn();
      }
      throw new Error(`HTTP error ${res.status}`);
    }

    return await res.json();
  } catch (err: any) {
    // Detect network failures (e.g. offline, CORS blocked, connection refused)
    const isNetworkError =
      err.message?.includes('Failed to fetch') ||
      err.message?.includes('NetworkError') ||
      err.message?.includes('Load failed') ||
      err.name === 'TypeError';

    if (isNetworkError) {
      console.warn(`[FITLIFE Engine] Network connection unavailable. Utilizing local database:`, err.message);
      isStaticDeploymentDetected = true;
      return await fallbackFn();
    }

    // Pass through explicit user validation errors (e.g. invalid password)
    throw err;
  }
}

export const api = {
  // Auth
  register: (data: any) =>
    requestWithFallback<{ token: string; user: User; profile: UserProfile }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const { user, profile } = localDb.createUser(data);
        return { token: user.id, user, profile };
      }
    ),

  login: (data: { identifier?: string; email?: string; phone?: string; password?: string; otp?: string }) =>
    requestWithFallback<{ token: string; user: User; profile: UserProfile }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const target = (data.identifier || data.phone || data.email || '').trim();
        if (!target) throw new Error('Please provide an email ID or phone number');

        if (data.otp) {
          const isValid = localDb.verifyOtp(target, data.otp);
          if (!isValid) throw new Error('Invalid or expired OTP code. Use demo code 778899.');

          let user = localDb.findUserByIdentifier(target);
          if (!user) {
            const isEmail = target.includes('@');
            const created = localDb.createUser({
              fullName: isEmail ? target.split('@')[0] : 'Fitness Athlete',
              email: isEmail ? target : `user_${Date.now().toString(36)}@fitlifepro.com`,
              phone: isEmail ? '+1 (555) 019-2834' : target,
              fitnessGoal: 'General Fitness',
              fitnessLevel: 'Intermediate',
            });
            user = created.user;
          }
          const profile = localDb.getProfile(user.id);
          return { token: user.id, user, profile };
        }

        // Password based
        if (!data.password) throw new Error('Password or OTP verification code is required');
        let user = localDb.findUserByIdentifier(target);
        if (!user) {
          // If demo credentials are used, auto-create
          if (data.password === 'Fitness2026!' || data.password === 'Admin123!') {
            const isEmail = target.includes('@');
            const created = localDb.createUser({
              fullName: isEmail ? target.split('@')[0] : 'Fitness Athlete',
              email: isEmail ? target : `user_${Date.now().toString(36)}@fitlifepro.com`,
              phone: isEmail ? '+1 (555) 019-2834' : target,
              fitnessGoal: 'General Fitness',
            });
            user = created.user;
          } else {
            throw new Error('No account found with this email ID or phone number');
          }
        }

        const profile = localDb.getProfile(user.id);
        return { token: user.id, user, profile };
      }
    ),

  sendOtp: (data: { identifier: string; channel?: 'sms' | 'email' }) =>
    requestWithFallback<{
      success: boolean;
      channel: string;
      identifier: string;
      message: string;
      codePreview: string;
      expiresSeconds: number;
    }>(
      '/api/auth/send-otp',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const { code, expiresSeconds } = localDb.generateOtp(data.identifier);
        const channel = data.channel || (data.identifier.includes('@') ? 'email' : 'sms');
        const message =
          channel === 'sms'
            ? `SMS sent to ${data.identifier}. Your FITLIFE PRO verification code is ${code}`
            : `Email sent to ${data.identifier}. Your FITLIFE PRO verification code is ${code}`;
        return {
          success: true,
          channel,
          identifier: data.identifier,
          message,
          codePreview: code,
          expiresSeconds,
        };
      }
    ),

  verifyOtp: (data: { identifier: string; code: string }) =>
    requestWithFallback<{ token: string; user: User; profile: UserProfile }>(
      '/api/auth/verify-otp',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const isValid = localDb.verifyOtp(data.identifier, data.code);
        if (!isValid) throw new Error('Invalid or expired OTP code. Use 778899.');

        let user = localDb.findUserByIdentifier(data.identifier);
        if (!user) {
          const isEmail = data.identifier.includes('@');
          const created = localDb.createUser({
            fullName: isEmail ? data.identifier.split('@')[0] : 'Fitness Athlete',
            email: isEmail ? data.identifier : `athlete_${Date.now().toString(36)}@fitlifepro.com`,
            phone: isEmail ? '+1 (555) 019-2834' : data.identifier,
            fitnessGoal: 'General Fitness',
          });
          user = created.user;
        }
        const profile = localDb.getProfile(user.id);
        return { token: user.id, user, profile };
      }
    ),

  demoLogin: (role: 'user' | 'admin') =>
    requestWithFallback<{ token: string; user: User; profile: UserProfile }>(
      '/api/auth/demo-login',
      { method: 'POST', body: JSON.stringify({ role }) },
      () => {
        const targetId = role === 'admin' ? ADMIN_USER_ID : DEMO_USER_ID;
        const user = localDb.findUserById(targetId) || {
          id: targetId,
          fullName: role === 'admin' ? 'FitLife Administrator' : 'Alex Morgan',
          email: role === 'admin' ? 'admin@fitlifepro.com' : 'alex.runner@fitlifepro.com',
          phone: '+1 (555) 382-9012',
          role,
          createdAt: '2026-08-01T08:00:00.000Z',
        };
        const profile = localDb.getProfile(targetId);
        return { token: user.id, user, profile };
      }
    ),

  getMe: () =>
    requestWithFallback<{ user: User; profile: UserProfile }>(
      '/api/auth/me',
      {},
      () => {
        const currentToken = getAuthToken();
        if (!currentToken) {
          throw new Error('Not authenticated');
        }
        const user = localDb.findUserById(currentToken);
        if (!user) {
          throw new Error('User not found');
        }
        const profile = localDb.getProfile(user.id);
        return { user, profile };
      }
    ),

  // Profile
  getProfile: () =>
    requestWithFallback<UserProfile>(
      '/api/profile',
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getProfile(userId);
      }
    ),

  updateProfile: (data: Partial<UserProfile>) =>
    requestWithFallback<UserProfile>(
      '/api/profile',
      { method: 'PUT', body: JSON.stringify(data) },
      () => {
        const userId = getAuthToken();
        return localDb.updateProfile(userId, data);
      }
    ),

  // Foods
  getFoods: (params?: { q?: string; category?: string; diet?: string }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.category) query.set('category', params.category);
    if (params?.diet) query.set('diet', params.diet);
    return requestWithFallback<FoodItem[]>(
      `/api/foods?${query.toString()}`,
      {},
      () => localDb.getFoods(params)
    );
  },

  compareFoods: (id1: string, id2: string) =>
    requestWithFallback<{ food1: FoodItem; food2: FoodItem; difference: any }>(
      `/api/foods/compare?id1=${id1}&id2=${id2}`,
      {},
      () => {
        const res = localDb.compareFoods(id1, id2);
        if (!res) throw new Error('Could not find selected foods for comparison');
        return res;
      }
    ),

  addFood: (data: any) =>
    requestWithFallback<FoodItem>(
      '/api/foods',
      { method: 'POST', body: JSON.stringify(data) },
      () => localDb.addFood(data)
    ),

  updateFood: (id: string, data: any) =>
    requestWithFallback<FoodItem>(
      `/api/foods/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      () => localDb.updateFood(id, data)
    ),

  deleteFood: (id: string) =>
    requestWithFallback<{ success: boolean }>(
      `/api/foods/${id}`,
      { method: 'DELETE' },
      () => {
        localDb.deleteFood(id);
        return { success: true };
      }
    ),

  // Recipes
  getRecipes: (params?: { q?: string; diet?: string }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.diet) query.set('diet', params.diet);
    return requestWithFallback<Recipe[]>(
      `/api/recipes?${query.toString()}`,
      {},
      () => localDb.getRecipes(params)
    );
  },

  getRecipeById: (id: string) =>
    requestWithFallback<Recipe>(
      `/api/recipes/${id}`,
      {},
      () => {
        const recipe = localDb.getRecipeById(id);
        if (!recipe) throw new Error('Recipe not found');
        return recipe;
      }
    ),

  addRecipe: (data: any) =>
    requestWithFallback<Recipe>(
      '/api/recipes',
      { method: 'POST', body: JSON.stringify(data) },
      () => localDb.addRecipe(data)
    ),

  // Exercises & Workouts
  getExercises: (params?: { q?: string; category?: string; difficulty?: string; muscle?: string }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.category) query.set('category', params.category);
    if (params?.difficulty) query.set('difficulty', params.difficulty);
    if (params?.muscle) query.set('muscle', params.muscle);
    return requestWithFallback<Exercise[]>(
      `/api/exercises?${query.toString()}`,
      {},
      () => localDb.getExercises(params)
    );
  },

  getWorkoutPlans: (level?: string) =>
    requestWithFallback<WorkoutPlan[]>(
      `/api/workout-plans${level ? `?level=${level}` : ''}`,
      {},
      () => localDb.getWorkoutPlans(level)
    ),

  getWorkoutSessions: () =>
    requestWithFallback<WorkoutSession[]>(
      '/api/workout-sessions',
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getWorkoutSessions(userId);
      }
    ),

  logWorkoutSession: (data: Omit<WorkoutSession, 'id'>) =>
    requestWithFallback<WorkoutSession>(
      '/api/workout-sessions',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const userId = getAuthToken();
        return localDb.logWorkoutSession(userId, data);
      }
    ),

  // Meal Logs
  getMealLogs: (date?: string) => {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return requestWithFallback<{ date: string; logs: MealLog[]; totals: any; targets: any }>(
      `/api/meal-logs?date=${targetDate}`,
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getMealLogs(userId, targetDate);
      }
    );
  },

  addMealLog: (data: any) =>
    requestWithFallback<MealLog>(
      '/api/meal-logs',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const userId = getAuthToken();
        return localDb.addMealLog(userId, data);
      }
    ),

  deleteMealLog: (id: string) =>
    requestWithFallback<{ success: boolean }>(
      `/api/meal-logs/${id}`,
      { method: 'DELETE' },
      () => {
        const userId = getAuthToken();
        localDb.deleteMealLog(userId, id);
        return { success: true };
      }
    ),

  // Water
  getWaterLogs: (date?: string) => {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return requestWithFallback<{
      date: string;
      logs: WaterLog[];
      totalMl: number;
      totalLiters: number;
      targetLiters: number;
      targetMl: number;
      percentage: number;
    }>(
      `/api/water-logs?date=${targetDate}`,
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getWaterLogs(userId, targetDate);
      }
    );
  },

  addWaterLog: (amountMl: number, date?: string) =>
    requestWithFallback<WaterLog>(
      '/api/water-logs',
      { method: 'POST', body: JSON.stringify({ amountMl, date }) },
      () => {
        const userId = getAuthToken();
        return localDb.addWaterLog(userId, amountMl, date);
      }
    ),

  // Sleep
  getSleepLogs: () =>
    requestWithFallback<{
      logs: SleepLog[];
      weeklyAverage: number;
      recommendedRange: string;
      ageBasedTarget: number;
      disclaimer: string;
    }>(
      '/api/sleep-logs',
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getSleepLogs(userId);
      }
    ),

  logSleep: (data: any) =>
    requestWithFallback<SleepLog>(
      '/api/sleep-logs',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const userId = getAuthToken();
        return localDb.logSleep(userId, data);
      }
    ),

  // Schedules
  getSchedule: () =>
    requestWithFallback<ScheduleItem[]>(
      '/api/schedules',
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getSchedule(userId);
      }
    ),

  updateSchedule: (items: ScheduleItem[]) =>
    requestWithFallback<ScheduleItem[]>(
      '/api/schedules',
      { method: 'PUT', body: JSON.stringify({ items }) },
      () => {
        const userId = getAuthToken();
        return localDb.updateSchedule(userId, items);
      }
    ),

  // Progress
  getProgress: () =>
    requestWithFallback<ProgressEntry[]>(
      '/api/progress',
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getProgress(userId);
      }
    ),

  addProgress: (data: any) =>
    requestWithFallback<ProgressEntry>(
      '/api/progress',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const userId = getAuthToken();
        return localDb.addProgress(userId, data);
      }
    ),

  // Achievements
  getAchievements: () =>
    requestWithFallback<AchievementBadge[]>(
      '/api/achievements',
      {},
      () => localDb.getAchievements()
    ),

  // Store & Products
  getProducts: (params?: { category?: string; q?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.q) query.set('q', params.q);
    return requestWithFallback<Product[]>(
      `/api/products?${query.toString()}`,
      {},
      () => localDb.getProducts(params?.category, params?.q)
    );
  },

  getCart: () =>
    requestWithFallback<{ items: CartItem[]; total: number }>(
      '/api/cart',
      {},
      () => {
        const userId = getAuthToken();
        const items = localDb.getCart(userId);
        const total = Math.round(items.reduce((s, i) => s + i.product.price * i.quantity, 0) * 100) / 100;
        return { items, total };
      }
    ),

  addToCart: (productId: string, quantity = 1) =>
    requestWithFallback<{ items: CartItem[]; total: number }>(
      '/api/cart',
      { method: 'POST', body: JSON.stringify({ productId, quantity }) },
      () => {
        const userId = getAuthToken();
        const items = localDb.addToCart(userId, productId, quantity);
        const total = Math.round(items.reduce((s, i) => s + i.product.price * i.quantity, 0) * 100) / 100;
        return { items, total };
      }
    ),

  updateCartItem: (productId: string, quantity: number) =>
    requestWithFallback<{ items: CartItem[]; total: number }>(
      '/api/cart',
      { method: 'PUT', body: JSON.stringify({ productId, quantity }) },
      () => {
        const userId = getAuthToken();
        const items = localDb.updateCartItem(userId, productId, quantity);
        const total = Math.round(items.reduce((s, i) => s + i.product.price * i.quantity, 0) * 100) / 100;
        return { items, total };
      }
    ),

  getWishlist: () =>
    requestWithFallback<string[]>(
      '/api/wishlist',
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getWishlist(userId);
      }
    ),

  toggleWishlist: (productId: string) =>
    requestWithFallback<string[]>(
      '/api/wishlist/toggle',
      { method: 'POST', body: JSON.stringify({ productId }) },
      () => {
        const userId = getAuthToken();
        return localDb.toggleWishlist(userId, productId);
      }
    ),

  createOrder: (
    data:
      | string
      | {
          shippingAddress: string;
          deliveryLocation?: DeliveryLocation;
          paymentMethod?: PaymentMethodType;
          paymentDetails?: any;
          discountCode?: string;
          discountAmount?: number;
        }
  ) => {
    const body = typeof data === 'string' ? { shippingAddress: data } : data;
    return requestWithFallback<Order>(
      '/api/orders',
      { method: 'POST', body: JSON.stringify(body) },
      () => {
        const userId = getAuthToken();
        return localDb.createOrder(userId, body.shippingAddress, body);
      }
    );
  },

  getOrders: () =>
    requestWithFallback<Order[]>(
      '/api/orders',
      {},
      () => {
        const userId = getAuthToken();
        return localDb.getOrders(userId);
      }
    ),

  getOrderTracking: (orderId: string) =>
    requestWithFallback<OrderTracking>(
      `/api/orders/${orderId}/tracking`,
      {},
      () => {
        const tracking = localDb.getOrderTracking(orderId);
        if (!tracking) throw new Error('Tracking details not found for this order');
        return tracking;
      }
    ),

  createPaymentIntent: (
    paramsOrAmount: { amount: number; currency?: string; paymentMethodType?: string } | number,
    currency = 'usd'
  ) => {
    const payload =
      typeof paramsOrAmount === 'number'
        ? { amount: paramsOrAmount, currency }
        : paramsOrAmount;
    return requestWithFallback<{
      clientSecret: string;
      id: string;
      paymentIntentId?: string;
      amount: number;
      currency: string;
      livemode: boolean;
      gateway: string;
      transactionRef: string;
      status?: string;
    }>(
      '/api/payments/create-intent',
      { method: 'POST', body: JSON.stringify(payload) },
      () => {
        const timestamp = Date.now().toString(36);
        const randomHex = Math.random().toString(36).substring(2, 10);
        const intentId = `pi_${timestamp}_${randomHex}`;
        return {
          clientSecret: `${intentId}_secret_${Math.random().toString(36).substring(2, 14)}`,
          id: intentId,
          paymentIntentId: intentId,
          amount: Number(payload.amount || 10),
          currency: (payload.currency || 'USD').toUpperCase(),
          livemode: false,
          gateway: 'fitlife_secure_gateway',
          transactionRef: `FL-AUTH-${Date.now().toString().slice(-6)}`,
          status: 'requires_payment_method',
        };
      }
    );
  },

  reverseGeocode: async (lat: number, lng: number) => {
    return requestWithFallback<{
      formattedAddress: string;
      street?: string;
      city?: string;
      state?: string;
      zip?: string;
      country?: string;
      source?: string;
    }>(
      `/api/geo/reverse?lat=${lat}&lng=${lng}`,
      {},
      async () => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            {
              headers: {
                'User-Agent': 'FITLIFE-PRO-Platform/2.0',
              },
            }
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            const street =
              [addr.house_number, addr.road || addr.suburb || addr.neighbourhood]
                .filter(Boolean)
                .join(' ') || 'Athletic Way';
            const city = addr.city || addr.town || addr.village || addr.county || 'Metro City';
            const state = addr.state || 'Active Region';
            const zip = addr.postcode || '90210';
            const country = addr.country || 'Global';
            return {
              formattedAddress: data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
              street,
              city,
              state,
              zip,
              country,
              source: 'osm_direct',
            };
          }
        } catch {
          // Ignore
        }
        return {
          formattedAddress: `GPS Location: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          street: 'Detected Courier Location',
          city: 'Local District',
          state: 'State',
          zip: '10001',
          country: 'Verified',
          source: 'device_sensor',
        };
      }
    );
  },

  // Admin
  getAdminAnalytics: () =>
    requestWithFallback<any>(
      '/api/admin/analytics',
      {},
      () => localDb.getAdminAnalytics()
    ),

  getAdminStats: () =>
    requestWithFallback<any>(
      '/api/admin/analytics',
      {},
      () => localDb.getAdminAnalytics()
    ),

  getAdminUsers: () =>
    requestWithFallback<any[]>(
      '/api/admin/users',
      {},
      () => localDb.getAllUsers()
    ),

  createExercise: (data: any) =>
    requestWithFallback<Exercise>(
      '/api/exercises',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const item: Exercise = {
          ...data,
          id: 'ex_' + Date.now().toString(36),
          secondaryMuscles: data.secondaryMuscles || [],
          equipmentNeeded: data.equipmentNeeded || ['Barbell'],
          stepByStepInstructions: data.stepByStepInstructions || ['Perform with controlled form'],
          commonMistakes: data.commonMistakes || ['Do not rush the eccentric phase'],
          proTips: data.proTips || ['Breathe out on contraction'],
          suitableLevels: data.suitableLevels || ['Beginner', 'Intermediate'],
        };
        localDb.getExercises().unshift(item);
        return item;
      }
    ),

  createFood: (data: any) =>
    requestWithFallback<FoodItem>(
      '/api/foods',
      { method: 'POST', body: JSON.stringify(data) },
      () => localDb.addFood(data)
    ),

  createProduct: (data: any) =>
    requestWithFallback<Product>(
      '/api/products',
      { method: 'POST', body: JSON.stringify(data) },
      () => {
        const prod: Product = {
          ...data,
          id: 'prod_' + Date.now().toString(36),
          inStock: true,
          rating: 4.9,
          reviewCount: 1,
        };
        localDb.getProducts().unshift(prod);
        return prod;
      }
    ),

  // FitAI Assistant
  askFitAI: (message: string) =>
    requestWithFallback<{ text: string; hasMedicalDisclaimer: boolean }>(
      '/api/ai/chat',
      { method: 'POST', body: JSON.stringify({ message }) },
      () => {
        const lower = message.toLowerCase();
        let text = '';

        if (lower.includes('protein') || lower.includes('eat') || lower.includes('macro')) {
          text =
            "For optimal muscle recovery and lean mass synthesis, target 1.6 to 2.2 grams of protein per kilogram of body weight daily. High-quality sources include boneless chicken breast, liquid egg whites, salmon, Greek yogurt, whey isolate, and paneer/tofu for vegetarian athletes. Ensure your protein is distributed evenly across 3–4 meals with at least 25–35g per serving to trigger muscle protein synthesis (leucine threshold).";
        } else if (lower.includes('workout') || lower.includes('split') || lower.includes('exercise') || lower.includes('gym')) {
          text =
            "A structured Push-Pull-Legs (PPL) or Upper-Lower split works exceptionally well for intermediate athletes. Prioritize compound lifts first (bench press, squats, overhead presses, pull-ups) in the 6–10 rep range with progressive overload, followed by isolation accessory exercises in the 10–15 rep range. Rest 2–3 minutes between heavy compound sets and 60–90 seconds between isolation movements.";
        } else if (lower.includes('water') || lower.includes('hydrate') || lower.includes('hydration')) {
          text =
            "Hydration is critical for cellular nutrient transport, joint lubrication, and peak power output. Aim for 3.0 to 4.0 liters of clean fluids daily, increasing intake by 500–750ml during vigorous training sessions. Check your hydration telemetry in the Water & Sleep tab to log hourly fluid replenishment!";
        } else if (lower.includes('sleep') || lower.includes('recovery') || lower.includes('tired')) {
          text =
            "Deep non-REM and REM sleep phases are when over 80% of human growth hormone (HGH) is released and muscle tissue repairs. Maintain a consistent sleep schedule (e.g. 10:30 PM to 6:30 AM), avoid blue light 45 minutes prior to bed, and keep your room cool (65–68°F / 18–20°C).";
        } else {
          text =
            `Hello athlete! I have analyzed your fitness profile and goals. To accelerate your progress, focus on maintaining a consistent caloric surplus or deficit aligned with your target weight, hit your daily protein goal, and log every session in your FITLIFE dashboard. How can I assist you with your workout, meal planning, or supplement timing today?`;
        }

        return {
          text,
          hasMedicalDisclaimer: lower.includes('pain') || lower.includes('injury') || lower.includes('hurt') || lower.includes('doctor'),
        };
      }
    ),
};
