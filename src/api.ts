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
  CartItem,
  Order,
  DeliveryLocation,
  PaymentMethodType,
  OrderTracking,
  FitAIMessage,
} from './types.ts';

const TOKEN_KEY = 'fitlife_auth_token';

export function getAuthToken(): string {
  return localStorage.getItem(TOKEN_KEY) || 'usr_alex_runner_2026';
}

export function setAuthToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(endpoint, { ...options, headers });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Auth
  register: (data: any) => request<{ token: string; user: User; profile: UserProfile }>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { identifier?: string; email?: string; phone?: string; password?: string; otp?: string }) =>
    request<{ token: string; user: User; profile: UserProfile }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  sendOtp: (data: { identifier: string; channel?: 'sms' | 'email' }) =>
    request<{ success: boolean; channel: string; identifier: string; message: string; codePreview: string; expiresSeconds: number }>(
      '/api/auth/send-otp',
      { method: 'POST', body: JSON.stringify(data) }
    ),
  verifyOtp: (data: { identifier: string; code: string }) =>
    request<{ token: string; user: User; profile: UserProfile }>('/api/auth/verify-otp', { method: 'POST', body: JSON.stringify(data) }),
  demoLogin: (role: 'user' | 'admin') => request<{ token: string; user: User; profile: UserProfile }>('/api/auth/demo-login', { method: 'POST', body: JSON.stringify({ role }) }),
  getMe: () => request<{ user: User; profile: UserProfile }>('/api/auth/me'),

  // Profile
  getProfile: () => request<UserProfile>('/api/profile'),
  updateProfile: (data: Partial<UserProfile>) => request<UserProfile>('/api/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Foods
  getFoods: (params?: { q?: string; category?: string; diet?: string }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.category) query.set('category', params.category);
    if (params?.diet) query.set('diet', params.diet);
    return request<FoodItem[]>(`/api/foods?${query.toString()}`);
  },
  compareFoods: (id1: string, id2: string) => request<{ food1: FoodItem; food2: FoodItem; difference: any }>(`/api/foods/compare?id1=${id1}&id2=${id2}`),
  addFood: (data: any) => request<FoodItem>('/api/foods', { method: 'POST', body: JSON.stringify(data) }),
  updateFood: (id: string, data: any) => request<FoodItem>(`/api/foods/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteFood: (id: string) => request<{ success: boolean }>(`/api/foods/${id}`, { method: 'DELETE' }),

  // Recipes
  getRecipes: (params?: { q?: string; diet?: string }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.diet) query.set('diet', params.diet);
    return request<Recipe[]>(`/api/recipes?${query.toString()}`);
  },
  getRecipeById: (id: string) => request<Recipe>(`/api/recipes/${id}`),

  // Exercises & Workouts
  getExercises: (params?: { q?: string; category?: string; difficulty?: string; muscle?: string }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.category) query.set('category', params.category);
    if (params?.difficulty) query.set('difficulty', params.difficulty);
    if (params?.muscle) query.set('muscle', params.muscle);
    return request<Exercise[]>(`/api/exercises?${query.toString()}`);
  },
  getWorkoutPlans: (level?: string) => request<WorkoutPlan[]>(`/api/workout-plans${level ? `?level=${level}` : ''}`),
  getWorkoutSessions: () => request<WorkoutSession[]>('/api/workout-sessions'),
  logWorkoutSession: (data: Omit<WorkoutSession, 'id'>) => request<WorkoutSession>('/api/workout-sessions', { method: 'POST', body: JSON.stringify(data) }),

  // Meal Logs
  getMealLogs: (date?: string) => request<{ date: string; logs: MealLog[]; totals: any; targets: any }>(`/api/meal-logs${date ? `?date=${date}` : ''}`),
  addMealLog: (data: any) => request<MealLog>('/api/meal-logs', { method: 'POST', body: JSON.stringify(data) }),
  deleteMealLog: (id: string) => request<{ success: boolean }>(`/api/meal-logs/${id}`, { method: 'DELETE' }),

  // Water
  getWaterLogs: (date?: string) => request<{ date: string; logs: WaterLog[]; totalMl: number; totalLiters: number; targetLiters: number; targetMl: number; percentage: number }>(`/api/water-logs${date ? `?date=${date}` : ''}`),
  addWaterLog: (amountMl: number, date?: string) => request<WaterLog>('/api/water-logs', { method: 'POST', body: JSON.stringify({ amountMl, date }) }),

  // Sleep
  getSleepLogs: () => request<{ logs: SleepLog[]; weeklyAverage: number; recommendedRange: string; ageBasedTarget: number; disclaimer: string }>('/api/sleep-logs'),
  logSleep: (data: any) => request<SleepLog>('/api/sleep-logs', { method: 'POST', body: JSON.stringify(data) }),

  // Schedules
  getSchedule: () => request<ScheduleItem[]>('/api/schedules'),
  updateSchedule: (items: ScheduleItem[]) => request<ScheduleItem[]>('/api/schedules', { method: 'PUT', body: JSON.stringify({ items }) }),

  // Progress
  getProgress: () => request<ProgressEntry[]>('/api/progress'),
  addProgress: (data: any) => request<ProgressEntry>('/api/progress', { method: 'POST', body: JSON.stringify(data) }),

  // Achievements
  getAchievements: () => request<AchievementBadge[]>('/api/achievements'),

  // Products & Store
  getProducts: (params?: { category?: string; q?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.q) query.set('q', params.q);
    return request<Product[]>(`/api/products?${query.toString()}`);
  },
  getCart: () => request<{ items: CartItem[]; total: number }>('/api/cart'),
  addToCart: (productId: string, quantity = 1) => request<{ items: CartItem[]; total: number }>('/api/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  updateCartItem: (productId: string, quantity: number) => request<{ items: CartItem[]; total: number }>('/api/cart', { method: 'PUT', body: JSON.stringify({ productId, quantity }) }),
  getWishlist: () => request<string[]>('/api/wishlist'),
  toggleWishlist: (productId: string) => request<string[]>('/api/wishlist/toggle', { method: 'POST', body: JSON.stringify({ productId }) }),
  createOrder: (data: string | {
    shippingAddress: string;
    deliveryLocation?: DeliveryLocation;
    paymentMethod?: PaymentMethodType;
    paymentDetails?: any;
    discountCode?: string;
    discountAmount?: number;
  }) => {
    const body = typeof data === 'string' ? { shippingAddress: data } : data;
    return request<Order>('/api/orders', { method: 'POST', body: JSON.stringify(body) });
  },
  getOrders: () => request<Order[]>('/api/orders'),
  getOrderTracking: (orderId: string) => request<OrderTracking>(`/api/orders/${orderId}/tracking`),

  // Original Payment Gateway
  createPaymentIntent: (
    paramsOrAmount: { amount: number; currency?: string; paymentMethodType?: string } | number,
    currency = 'usd'
  ) => {
    const payload =
      typeof paramsOrAmount === 'number'
        ? { amount: paramsOrAmount, currency }
        : paramsOrAmount;
    return request<{
      clientSecret: string;
      id: string;
      paymentIntentId?: string;
      amount: number;
      currency: string;
      livemode: boolean;
      gateway: string;
      transactionRef: string;
      status?: string;
    }>('/api/payments/create-intent', { method: 'POST', body: JSON.stringify(payload) });
  },

  // Original Real GPS Reverse Geocoding
  reverseGeocode: (lat: number, lng: number) =>
    request<{
      formattedAddress: string;
      street?: string;
      city?: string;
      state?: string;
      zip?: string;
      country?: string;
      source?: string;
    }>(`/api/geo/reverse?lat=${lat}&lng=${lng}`),

  // Admin
  getAdminAnalytics: () => request<any>('/api/admin/analytics'),
  getAdminStats: () => request<any>('/api/admin/analytics'),
  getAdminUsers: () => request<any[]>('/api/admin/users'),
  createExercise: (data: any) => request<Exercise>('/api/exercises', { method: 'POST', body: JSON.stringify(data) }),
  createFood: (data: any) => request<FoodItem>('/api/foods', { method: 'POST', body: JSON.stringify(data) }),
  createProduct: (data: any) => request<Product>('/api/products', { method: 'POST', body: JSON.stringify(data) }),

  // FitAI Assistant
  askFitAI: (message: string) => request<{ text: string; hasMedicalDisclaimer: boolean }>('/api/ai/chat', { method: 'POST', body: JSON.stringify({ message }) }),
};
