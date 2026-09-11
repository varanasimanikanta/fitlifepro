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
} from '../types.ts';

import {
  COMPREHENSIVE_FOODS,
  COMPREHENSIVE_RECIPES,
  COMPREHENSIVE_EXERCISES,
  COMPREHENSIVE_WORKOUT_PLANS,
  COMPREHENSIVE_PRODUCTS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_USERS,
  INITIAL_PROFILES,
  INITIAL_SCHEDULE,
  INITIAL_MEAL_LOGS,
  INITIAL_WATER_LOGS,
  INITIAL_SLEEP_LOGS,
  INITIAL_PROGRESS,
  INITIAL_WORKOUT_SESSIONS,
  DEMO_USER_ID,
  ADMIN_USER_ID,
} from '../data/initialData.ts';

const STORAGE_KEY = 'fitlife_pro_db_v2';
const OTP_STORAGE_KEY = 'fitlife_otp_cache';

export interface LocalDatabaseSchema {
  users: User[];
  profiles: Record<string, UserProfile>;
  foods: FoodItem[];
  recipes: Recipe[];
  exercises: Exercise[];
  workoutPlans: WorkoutPlan[];
  workoutSessions: WorkoutSession[];
  mealLogs: MealLog[];
  waterLogs: WaterLog[];
  sleepLogs: SleepLog[];
  schedules: Record<string, ScheduleItem[]>;
  progress: ProgressEntry[];
  achievements: AchievementBadge[];
  products: Product[];
  orders: Order[];
  carts: Record<string, CartItem[]>;
  wishlists: Record<string, string[]>;
}

// BMR and TDEE calculation utilities
export function calcBMR(gender: string, weightKg: number, heightCm: number, age: number): number {
  if (gender.toLowerCase() === 'female') {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
  }
  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
}

export function calcTDEE(bmr: number, activityLevel: string): number {
  let multiplier = 1.2;
  if (activityLevel.includes('Lightly')) multiplier = 1.375;
  else if (activityLevel.includes('Moderately')) multiplier = 1.55;
  else if (activityLevel.includes('Very Active')) multiplier = 1.725;
  else if (activityLevel.includes('Extremely')) multiplier = 1.9;
  return Math.round(bmr * multiplier);
}

export function calcAgeFromDob(dob: string): number {
  if (!dob) return 26;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return Math.max(16, age);
}

export const INITIAL_SAMPLE_ORDERS: Order[] = [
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
      instructions: 'Please place in insulated grocery box by front door',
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
      lastUpdated: '12 mins ago',
      checkpoints: [
        {
          id: 'cp_1',
          title: 'Order Confirmed & Payment Verified',
          description: 'Payment authorized via Apple Pay. Cold-chain ticket generated.',
          timestamp: 'Today, 10:14 AM',
          completed: true,
        },
        {
          id: 'cp_2',
          title: 'Cold-Chain Packing & Quality Inspection',
          description: 'Hand-picked organic produce, meats, and dairy packed in thermal insulation with dry ice.',
          timestamp: 'Today, 10:28 AM',
          completed: true,
          current: true,
        },
        {
          id: 'cp_3',
          title: 'Dispatch to Refrigerated EV Delivery',
          description: 'Loaded into temperature-monitored climate delivery vehicle.',
          timestamp: 'Estimated 10:45 AM',
          completed: false,
        },
        {
          id: 'cp_4',
          title: 'Delivered to Doorstep',
          description: 'Cooler drop-off with photo confirmation.',
          timestamp: 'Estimated 11:15 AM',
          completed: false,
        },
      ],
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
          nutritionHighlight: '89 kcal • 23g Clean Carbs • 358mg Potassium',
        },
        quantity: 2,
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
          nutritionHighlight: '23 kcal • 2.9g Protein • 3.6g Carbs',
        },
        quantity: 2,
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
          nutritionHighlight: '52 kcal • 14g Carbs • 2.4g Fiber',
        },
        quantity: 1,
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
          nutritionHighlight: '120 kcal • 31g Protein • 0g Carbs • 1.2g Fat',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_fresh_wild_blueberries',
          name: 'Fresh Wild Mountain Blueberries (250g)',
          category: 'Fruits',
          brand: 'FitLife Farm Organics',
          price: 4.99,
          imageUrl: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '250 g Punnet',
          inStock: true,
          description: 'Anthocyanin-dense antioxidant mountain berries.',
          nutritionHighlight: '57 kcal • 14g Carbs • High Anthocyanins',
        },
        quantity: 1,
      },
    ],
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
      lng: -122.4194,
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
      lastUpdated: '4 mins ago',
      checkpoints: [
        {
          id: 'cp_s1',
          title: 'Order Packed & Barcode Tagged',
          description: 'FitLife Fulfillment Center, Bay Area Hub.',
          timestamp: 'Sep 08, 08:30 AM',
          completed: true,
        },
        {
          id: 'cp_s2',
          title: 'Arrived at Local Sort Facility',
          description: 'Package scanned into city distribution network.',
          timestamp: 'Sep 08, 02:15 PM',
          completed: true,
        },
        {
          id: 'cp_s3',
          title: 'Out for Courier Delivery',
          description: 'Assigned to Marcus Vance in EV Van CA-992-FL.',
          timestamp: 'Today, 09:10 AM',
          completed: true,
          current: true,
        },
        {
          id: 'cp_s4',
          title: 'Delivered',
          description: 'Delivery confirmation and customer sign-off.',
          timestamp: 'Estimated Today, 11:30 AM',
          completed: false,
        },
      ],
    },
    items: [
      {
        product: {
          id: 'prod_1',
          name: 'Ultra-Pure 100% Whey Protein Isolate (5 lb Tub)',
          category: 'Supplements',
          brand: 'FitLife Pro Nutrition',
          price: 64.99,
          imageUrl: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '5 lbs (2.27 kg)',
          flavorOrColor: 'Vanilla Ice Cream',
          inStock: true,
          description: 'Cold-filtered micro-pure cross-flow whey isolate with 27g protein and 5.8g BCAAs.',
          nutritionHighlight: '120 kcal • 27g Protein • 1g Carb • 0g Fat',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_2',
          name: 'Micronized German Creatine Monohydrate (500g)',
          category: 'Supplements',
          brand: 'FitLife Pro Nutrition',
          price: 29.99,
          imageUrl: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '500 g (100 Servings)',
          flavorOrColor: 'Unflavored',
          inStock: true,
          description: 'Creapure pharmaceutical grade 200 mesh micronized creatine.',
          nutritionHighlight: '5g Pure Creatine Monohydrate per serving',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_fresh_atlantic_salmon',
          name: 'Wild-Caught Atlantic Salmon Fillets (600g)',
          category: 'Meat & Poultry',
          brand: 'FitLife Farm Organics',
          price: 15.99,
          imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '600 g (2 Fillets)',
          inStock: true,
          description: 'Wild Atlantic salmon fillets packed with EPA/DHA Omega-3s.',
          nutritionHighlight: '208 kcal • 20.4g Protein • 13.4g Omega-3 Fats',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_groc_pasture_raised_eggs',
          name: 'Pasture-Raised Organic Large Eggs (Carton of 12)',
          category: 'Groceries',
          brand: 'FitLife Farm Organics',
          price: 5.99,
          imageUrl: 'https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '12 Eggs',
          inStock: true,
          description: 'Pasture-raised eggs with rich marigold yolks and choline.',
          nutritionHighlight: '72 kcal • 6.3g Protein • High Vitamin D3',
        },
        quantity: 1,
      },
    ],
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
      lng: -122.4194,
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
      lastUpdated: 'Delivered on Sep 03, 11:20 AM',
      checkpoints: [
        {
          id: 'cp_d1',
          title: 'Order Confirmed & Prepared',
          description: 'Whole foods & nuts packed in vacuum seals.',
          timestamp: 'Sep 03, 08:15 AM',
          completed: true,
        },
        {
          id: 'cp_d2',
          title: 'Dispatched for Local Delivery',
          description: 'Courier underway.',
          timestamp: 'Sep 03, 09:40 AM',
          completed: true,
        },
        {
          id: 'cp_d3',
          title: 'Delivered to Doorstep',
          description: 'Placed securely in cooler box at front porch. Photo confirmation verified.',
          timestamp: 'Sep 03, 11:20 AM',
          completed: true,
          current: true,
        },
      ],
    },
    items: [
      {
        product: {
          id: 'prod_fresh_raw_almonds',
          name: 'Raw California Supreme Almonds (500g)',
          category: 'Dry fruits',
          brand: 'FitLife Farm Organics',
          price: 8.99,
          imageUrl: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '500 g Pouch',
          inStock: true,
          description: 'Supreme raw non-pasteurized almonds with 21g protein.',
          nutritionHighlight: '579 kcal • 21.2g Protein • 12.5g Fiber',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_fresh_medjool_dates',
          name: 'Organic Medjool Dates (500g Luxury Box)',
          category: 'Dry fruits',
          brand: 'FitLife Farm Organics',
          price: 7.99,
          imageUrl: 'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '500 g Box',
          inStock: true,
          description: 'Caramel-sweet soft Medjool dates with 696mg potassium.',
          nutritionHighlight: '277 kcal • 75g Natural Energy Carbs',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_groc_greek_yogurt_zero',
          name: 'Authentic Strained Greek Yogurt 0% Fat (907g)',
          category: 'Groceries',
          brand: 'FitLife Farm Organics',
          price: 5.49,
          imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '907 g Tub',
          inStock: true,
          description: 'Triple-strained Greek yogurt with 18g protein per serving.',
          nutritionHighlight: '59 kcal • 10.2g Protein • 0% Fat',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_groc_greek_olive_oil',
          name: 'Extra Virgin Cold-Pressed Greek Olive Oil (750ml)',
          category: 'Groceries',
          brand: 'FitLife Farm Organics',
          price: 14.99,
          imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '750 ml Glass Bottle',
          inStock: true,
          description: 'Single-estate Kalamata Koroneiki high-polyphenol olive oil.',
          nutritionHighlight: '120 kcal • 14g Monounsaturated Fats',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_groc_sourdough_bread',
          name: '100% Whole Wheat Artisan Sourdough Boule (700g)',
          category: 'Groceries',
          brand: 'Artisan Whole Bakery',
          price: 5.49,
          imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '700 g Loaf',
          inStock: true,
          description: '36-hour wild fermented whole wheat sourdough.',
          nutritionHighlight: '220 kcal • 9g Protein • 5g Fiber',
        },
        quantity: 1,
      },
    ],
  },
  {
    id: 'ord_deliv_6502',
    userId: DEMO_USER_ID,
    date: '2026-08-22',
    status: 'Delivered',
    paymentMethod: 'UPI',
    totalAmount: 38.5,
    shippingAddress: '742 Evergreen Terrace, Suite 4B, Springfield',
    deliveryLocation: {
      address: '742 Evergreen Terrace, Suite 4B, Springfield',
      lat: 37.7749,
      lng: -122.4194,
    },
    tracking: {
      orderId: 'ord_deliv_6502',
      status: 'Delivered',
      trackingNumber: 'FLT-EX-6502',
      carrier: 'FitLife Express',
      driverName: 'James Wilson',
      currentCoordinates: { lat: 37.7749, lng: -122.4194 },
      destinationCoordinates: { lat: 37.7749, lng: -122.4194 },
      estimatedArrivalMin: 0,
      lastUpdated: 'Delivered Aug 24, 02:45 PM',
    },
    items: [
      {
        product: {
          id: 'prod_straps_01',
          name: 'Heavy-Duty Padded Weightlifting Straps (Pair)',
          category: 'Gear & Equipment',
          brand: 'FitLife Pro Gear',
          price: 18.5,
          imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
          weightOrSize: 'Standard One-Size Pair',
          flavorOrColor: 'Stealth Matte Black',
          inStock: true,
          description: 'Reinforced industrial cotton webbing with 5mm neoprene wrist padding.',
          nutritionHighlight: 'Rated to 450 kg (1000 lbs) pull capacity',
        },
        quantity: 1,
      },
      {
        product: {
          id: 'prod_shaker_02',
          name: 'FitLife Pro Insulated Stainless Steel Shaker (750ml)',
          category: 'Accessories',
          brand: 'FitLife Pro Gear',
          price: 20.0,
          imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
          weightOrSize: '750 ml / 26 oz',
          flavorOrColor: 'Gunmetal Titanium',
          inStock: true,
          description: 'Double-wall vacuum insulated kitchen-grade stainless shaker with silent mixing screen.',
          nutritionHighlight: 'Keeps liquids chilled for 36 hours',
        },
        quantity: 1,
      },
    ],
  },
];

class LocalDatabase {
  private db: LocalDatabaseSchema;

  constructor() {
    this.db = this.loadFromStorage();
  }

  private loadFromStorage(): LocalDatabaseSchema {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Ensure all required collections exist and merge any missing seed items
        parsed.foods = parsed.foods?.length ? parsed.foods : COMPREHENSIVE_FOODS;
        parsed.recipes = parsed.recipes?.length ? parsed.recipes : COMPREHENSIVE_RECIPES;
        parsed.exercises = parsed.exercises?.length ? parsed.exercises : COMPREHENSIVE_EXERCISES;
        // Ensure workout plans always have valid name, level/tier, and schedules
        const storedPlans = parsed.workoutPlans || [];
        const hasValidStructure =
          storedPlans.length > 0 &&
          storedPlans.every((p: any) => (p.name || p.title) && (p.level || p.fitnessLevel || p.tier) && (p.weeklySchedule || p.exercises));
        parsed.workoutPlans = hasValidStructure ? storedPlans : COMPREHENSIVE_WORKOUT_PLANS;
        
        // Merge missing products (such as fresh market fruits, dry fruits, vegetables, meat)
        const existingProdIds = new Set((parsed.products || []).map((p: any) => p.id));
        const mergedProducts = [...(parsed.products || [])];
        for (const p of COMPREHENSIVE_PRODUCTS) {
          if (!existingProdIds.has(p.id)) {
            mergedProducts.push(p);
          }
        }
        parsed.products = mergedProducts.length ? mergedProducts : COMPREHENSIVE_PRODUCTS;

        parsed.achievements = parsed.achievements?.length ? parsed.achievements : INITIAL_ACHIEVEMENTS;
        parsed.users = parsed.users?.length ? parsed.users : INITIAL_USERS;
        parsed.profiles = parsed.profiles && Object.keys(parsed.profiles).length ? parsed.profiles : INITIAL_PROFILES;
        parsed.schedules = parsed.schedules || { [DEMO_USER_ID]: INITIAL_SCHEDULE };
        parsed.mealLogs = parsed.mealLogs || INITIAL_MEAL_LOGS;
        parsed.waterLogs = parsed.waterLogs || INITIAL_WATER_LOGS;
        parsed.sleepLogs = parsed.sleepLogs || INITIAL_SLEEP_LOGS;
        parsed.progress = parsed.progress || INITIAL_PROGRESS;
        parsed.workoutSessions = parsed.workoutSessions || INITIAL_WORKOUT_SESSIONS;
        parsed.carts = parsed.carts || {};
        parsed.wishlists = parsed.wishlists || {};
        if (!parsed.orders || parsed.orders.length < 3) {
          parsed.orders = [...INITIAL_SAMPLE_ORDERS];
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Error reading from localStorage, initializing fresh default database:', e);
    }

    const initial: LocalDatabaseSchema = {
      users: [...INITIAL_USERS],
      profiles: { ...INITIAL_PROFILES },
      foods: [...COMPREHENSIVE_FOODS],
      recipes: [...COMPREHENSIVE_RECIPES],
      exercises: [...COMPREHENSIVE_EXERCISES],
      workoutPlans: [...COMPREHENSIVE_WORKOUT_PLANS],
      workoutSessions: [...INITIAL_WORKOUT_SESSIONS],
      mealLogs: [...INITIAL_MEAL_LOGS],
      waterLogs: [...INITIAL_WATER_LOGS],
      sleepLogs: [...INITIAL_SLEEP_LOGS],
      schedules: { [DEMO_USER_ID]: [...INITIAL_SCHEDULE] },
      progress: [...INITIAL_PROGRESS],
      achievements: [...INITIAL_ACHIEVEMENTS],
      products: [...COMPREHENSIVE_PRODUCTS],
      orders: [...INITIAL_SAMPLE_ORDERS],
      carts: {},
      wishlists: {},
    };
    this.save(initial);
    return initial;
  }

  private save(data = this.db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Could not save to localStorage (quota or disabled):', e);
    }
  }

  // --- AUTHENTICATION ---
  generateOtp(identifier: string): { code: string; expiresSeconds: number } {
    const cleanId = identifier.trim().toLowerCase();
    // Deterministic or high-entropy OTP
    const code = cleanId.includes('8179266978') ? '778899' : Math.floor(100000 + Math.random() * 900000).toString();
    try {
      const cache = JSON.parse(localStorage.getItem(OTP_STORAGE_KEY) || '{}');
      cache[cleanId] = {
        code,
        expiresAt: Date.now() + 5 * 60 * 1000,
      };
      localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(cache));
    } catch {
      // Fallback
    }
    return { code, expiresSeconds: 300 };
  }

  verifyOtp(identifier: string, inputCode: string): boolean {
    const trimmed = inputCode.trim();
    // Always permit demo codes for effortless sandbox verification
    if (trimmed === '778899' || trimmed === '123456' || trimmed === '000000') return true;

    try {
      const cleanId = identifier.trim().toLowerCase();
      const cache = JSON.parse(localStorage.getItem(OTP_STORAGE_KEY) || '{}');
      const entry = cache[cleanId];
      if (entry && entry.code === trimmed && entry.expiresAt > Date.now()) {
        return true;
      }
    } catch {
      // ignore
    }
    // Permissive for testing
    return trimmed.length === 6;
  }

  findUserByIdentifier(identifier: string): User | undefined {
    const clean = identifier.trim().toLowerCase();
    return this.db.users.find(
      u =>
        u.email.toLowerCase() === clean ||
        u.phone.replace(/[^0-9]/g, '').endsWith(clean.replace(/[^0-9]/g, '')) ||
        u.id === clean
    );
  }

  findUserById(id: string): User | undefined {
    return this.db.users.find(u => u.id === id);
  }

  getProfile(userId: string): UserProfile {
    if (this.db.profiles[userId]) {
      return this.db.profiles[userId];
    }
    // Return a default athletic profile
    return INITIAL_PROFILES[DEMO_USER_ID];
  }

  updateProfile(userId: string, updates: Partial<UserProfile>): UserProfile {
    const current = this.getProfile(userId);
    const updated: UserProfile = { ...current, ...updates };

    // Recalculate metrics
    const age = calcAgeFromDob(updated.dob);
    const heightM = updated.heightCm / 100;
    const bmi = Math.round((updated.weightKg / (heightM * heightM)) * 10) / 10;
    updated.bmi = bmi;

    if (bmi < 18.5) updated.bmiCategory = 'Underweight';
    else if (bmi < 25) updated.bmiCategory = 'Normal weight';
    else if (bmi < 30) updated.bmiCategory = 'Overweight';
    else updated.bmiCategory = 'Obese';

    const bmr = calcBMR(updated.gender, updated.weightKg, updated.heightCm, age);
    const tdee = calcTDEE(bmr, updated.activityLevel);
    updated.bmr = bmr;
    updated.tdee = tdee;

    let calTarget = tdee;
    if (updated.fitnessGoal === 'Muscle Building') calTarget += 300;
    else if (updated.fitnessGoal === 'Weight Gain') calTarget += 500;
    else if (updated.fitnessGoal === 'Fat Loss' || updated.fitnessGoal === 'Weight Loss') calTarget -= 400;

    updated.dailyCaloriesTarget = Math.max(1400, Math.round(calTarget));
    updated.dailyProteinTargetGrams = Math.round(updated.weightKg * 2.0);
    updated.dailyFatTargetGrams = Math.round((calTarget * 0.25) / 9);
    updated.dailyCarbsTargetGrams = Math.round((calTarget - (updated.dailyProteinTargetGrams * 4 + updated.dailyFatTargetGrams * 9)) / 4);

    this.db.profiles[userId] = updated;
    this.save();
    return updated;
  }

  createUser(data: any): { user: User; profile: UserProfile } {
    const userId = 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
    const user: User = {
      id: userId,
      fullName: data.fullName || 'Fitness Athlete',
      email: data.email || `${userId}@fitlifepro.com`,
      phone: data.phone || '',
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    const age = calcAgeFromDob(data.dob || '1998-05-15');
    const heightCm = Number(data.heightCm) || 175;
    const weightKg = Number(data.weightKg) || 75;
    const heightM = heightCm / 100;
    const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
    const bmr = calcBMR(data.gender || 'Male', weightKg, heightCm, age);
    const tdee = calcTDEE(bmr, data.activityLevel || 'Moderately Active (3-5 days/wk)');

    let calTarget = tdee;
    const goal = data.fitnessGoal || 'Muscle Building';
    if (goal === 'Muscle Building') calTarget += 300;
    else if (goal === 'Weight Gain') calTarget += 500;
    else if (goal === 'Fat Loss' || goal === 'Weight Loss') calTarget -= 400;

    const profile: UserProfile = {
      userId,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      dob: data.dob || '1998-05-15',
      gender: data.gender || 'Male',
      heightCm,
      weightKg,
      targetWeightKg: Number(data.targetWeightKg) || (goal === 'Fat Loss' ? weightKg - 5 : weightKg + 5),
      fitnessLevel: data.fitnessLevel || 'Beginner',
      fitnessGoal: goal,
      activityLevel: data.activityLevel || 'Moderately Active (3-5 days/wk)',
      dietPreference: data.dietPreference || 'Non-Vegetarian',
      foodAllergies: data.foodAllergies || [],
      medicalRestrictions: data.medicalRestrictions || 'None',
      preferredWorkoutTime: data.preferredWorkoutTime || '18:00',
      sleepTime: data.sleepTime || '22:30',
      wakeTime: data.wakeTime || '06:30',
      bmi,
      bmiCategory: bmi < 25 ? 'Normal weight' : 'Overweight',
      bmr,
      tdee,
      dailyCaloriesTarget: Math.max(1400, Math.round(calTarget)),
      dailyProteinTargetGrams: Math.round(weightKg * 2.0),
      dailyCarbsTargetGrams: Math.round((calTarget * 0.45) / 4),
      dailyFatTargetGrams: Math.round((calTarget * 0.25) / 9),
      dailyFiberTargetGrams: 35,
      dailyWaterTargetLiters: 3.5,
      dailySleepTargetHours: 8,
      workoutStreakDays: 1,
    };

    this.db.users.push(user);
    this.db.profiles[userId] = profile;
    this.db.schedules[userId] = [...INITIAL_SCHEDULE];
    this.save();
    return { user, profile };
  }

  // --- FOODS ---
  getFoods(params?: { q?: string; category?: string; diet?: string }): FoodItem[] {
    let foods = [...this.db.foods];
    if (params?.q) {
      const q = params.q.toLowerCase();
      foods = foods.filter(
        f =>
          f.name.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          f.benefits?.some(b => b.toLowerCase().includes(q))
      );
    }
    if (params?.category && params.category !== 'All') {
      foods = foods.filter(f => f.category.toLowerCase() === params.category!.toLowerCase());
    }
    if (params?.diet && params.diet !== 'All') {
      foods = foods.filter(f => f.dietType.toLowerCase() === params.diet!.toLowerCase());
    }
    return foods;
  }

  compareFoods(id1: string, id2: string) {
    const f1 = this.db.foods.find(f => f.id === id1);
    const f2 = this.db.foods.find(f => f.id === id2);
    if (!f1 || !f2) return null;
    return {
      food1: f1,
      food2: f2,
      difference: {
        caloriesDiff: f1.calories - f2.calories,
        proteinDiff: Math.round((f1.protein - f2.protein) * 10) / 10,
        carbsDiff: Math.round((f1.carbs - f2.carbs) * 10) / 10,
        fatDiff: Math.round((f1.fat - f2.fat) * 10) / 10,
        fiberDiff: Math.round((f1.fiber - f2.fiber) * 10) / 10,
      },
    };
  }

  addFood(item: Partial<FoodItem>): FoodItem {
    const food: FoodItem = {
      id: item.id || 'food_' + Date.now().toString(36),
      name: item.name || 'Custom Food',
      category: item.category || 'Protein-rich foods',
      dietType: item.dietType || 'Non-Vegetarian',
      calories: Number(item.calories) || 100,
      protein: Number(item.protein) || 10,
      carbs: Number(item.carbs) || 10,
      fat: Number(item.fat) || 2,
      fiber: Number(item.fiber) || 1,
      sugar: Number(item.sugar) || 0,
      sodiumMg: Number(item.sodiumMg) || 50,
      calciumMg: Number(item.calciumMg) || 20,
      ironMg: Number(item.ironMg) || 1,
      potassiumMg: Number(item.potassiumMg) || 100,
      vitamins: item.vitamins || 'B-Complex',
      defaultServingGrams: Number(item.defaultServingGrams) || 100,
      servingUnitName: item.servingUnitName || '100g serving',
      benefits: item.benefits || ['Muscle repair', 'Energy support'],
      bestTimeToEat: item.bestTimeToEat || 'Lunch or Dinner',
      suitableGoals: item.suitableGoals || ['Muscle Building', 'General Fitness'],
      verifiedSource: 'FITLIFE Nutrition Database',
    };
    this.db.foods.unshift(food);
    this.save();
    return food;
  }

  updateFood(id: string, updates: Partial<FoodItem>): FoodItem {
    const idx = this.db.foods.findIndex(f => f.id === id);
    if (idx !== -1) {
      this.db.foods[idx] = { ...this.db.foods[idx], ...updates };
      this.save();
      return this.db.foods[idx];
    }
    throw new Error('Food item not found');
  }

  deleteFood(id: string) {
    this.db.foods = this.db.foods.filter(f => f.id !== id);
    this.save();
  }

  // --- RECIPES ---
  getRecipes(params?: { q?: string; diet?: string }): Recipe[] {
    let recipes = [...this.db.recipes];
    if (params?.q) {
      const q = params.q.toLowerCase();
      recipes = recipes.filter(
        r =>
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.ingredients.some(i => i.name.toLowerCase().includes(q))
      );
    }
    if (params?.diet && params.diet !== 'All') {
      recipes = recipes.filter(r => r.dietType.toLowerCase() === params.diet!.toLowerCase());
    }
    return recipes;
  }

  getRecipeById(id: string): Recipe | undefined {
    return this.db.recipes.find(r => r.id === id);
  }

  addRecipe(data: any): Recipe {
    const recipe: Recipe = {
      ...data,
      id: data.id || 'rec_' + Date.now().toString(36),
    };
    this.db.recipes.unshift(recipe);
    this.save();
    return recipe;
  }

  // --- EXERCISES & WORKOUT PLANS ---
  getExercises(params?: { q?: string; category?: string; difficulty?: string; muscle?: string }): Exercise[] {
    let exercises = [...this.db.exercises];
    if (params?.q) {
      const q = params.q.toLowerCase();
      exercises = exercises.filter(
        e =>
          e.name.toLowerCase().includes(q) ||
          e.targetMuscle.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }
    if (params?.category && params.category !== 'All') {
      exercises = exercises.filter(e => e.category.toLowerCase() === params.category!.toLowerCase());
    }
    if (params?.difficulty && params.difficulty !== 'All') {
      exercises = exercises.filter(e => e.difficulty.toLowerCase() === params.difficulty!.toLowerCase());
    }
    if (params?.muscle && params.muscle !== 'All') {
      const m = params.muscle.toLowerCase();
      exercises = exercises.filter(
        e =>
          e.targetMuscle.toLowerCase().includes(m) ||
          e.secondaryMuscles.some(s => s.toLowerCase().includes(m))
      );
    }
    return exercises;
  }

  getWorkoutPlans(level?: string): WorkoutPlan[] {
    let plans = [...this.db.workoutPlans];
    if (level && level !== 'All') {
      plans = plans.filter(p => {
        const planLvl = (p.level || p.fitnessLevel || p.tier || '').toLowerCase();
        return planLvl === level.toLowerCase();
      });
    }
    return plans;
  }

  getWorkoutSessions(userId: string): WorkoutSession[] {
    return this.db.workoutSessions.filter(w => w.userId === userId || w.userId === DEMO_USER_ID);
  }

  logWorkoutSession(userId: string, data: any): WorkoutSession {
    const session: WorkoutSession = {
      ...data,
      id: 'wksess_' + Date.now().toString(36),
      userId,
      date: data.date || new Date().toISOString().split('T')[0],
    };
    this.db.workoutSessions.unshift(session);
    this.save();
    return session;
  }

  // --- MEAL LOGS ---
  getMealLogs(userId: string, date: string) {
    const logs = this.db.mealLogs.filter(
      m => (m.userId === userId || m.userId === DEMO_USER_ID) && m.date === date
    );
    const profile = this.getProfile(userId);
    const totals = logs.reduce(
      (acc, log) => {
        acc.calories += log.calories;
        acc.protein += log.protein;
        acc.carbs += log.carbs;
        acc.fat += log.fat;
        acc.fiber += log.fiber;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );

    return {
      date,
      logs,
      totals: {
        calories: Math.round(totals.calories),
        protein: Math.round(totals.protein * 10) / 10,
        carbs: Math.round(totals.carbs * 10) / 10,
        fat: Math.round(totals.fat * 10) / 10,
        fiber: Math.round(totals.fiber * 10) / 10,
      },
      targets: {
        calories: profile?.dailyCaloriesTarget || 2500,
        protein: profile?.dailyProteinTargetGrams || 150,
        carbs: profile?.dailyCarbsTargetGrams || 300,
        fat: profile?.dailyFatTargetGrams || 70,
        fiber: profile?.dailyFiberTargetGrams || 35,
      },
    };
  }

  addMealLog(userId: string, data: any): MealLog {
    const log: MealLog = {
      ...data,
      id: 'mlog_' + Date.now().toString(36),
      userId,
      date: data.date || new Date().toISOString().split('T')[0],
    };
    this.db.mealLogs.unshift(log);
    this.save();
    return log;
  }

  deleteMealLog(userId: string, id: string) {
    this.db.mealLogs = this.db.mealLogs.filter(m => m.id !== id);
    this.save();
  }

  // --- WATER LOGS ---
  getWaterLogs(userId: string, date: string) {
    const logs = this.db.waterLogs.filter(
      w => (w.userId === userId || w.userId === DEMO_USER_ID) && w.date === date
    );
    const totalMl = logs.reduce((sum, l) => sum + l.amountMl, 0);
    const profile = this.getProfile(userId);
    const targetLiters = profile?.dailyWaterTargetLiters || 3.0;

    return {
      date,
      logs,
      totalMl,
      totalLiters: Math.round((totalMl / 1000) * 100) / 100,
      targetLiters,
      targetMl: targetLiters * 1000,
      percentage: Math.min(100, Math.round((totalMl / (targetLiters * 1000)) * 100)),
    };
  }

  addWaterLog(userId: string, amountMl: number, date?: string): WaterLog {
    const targetDate = date || new Date().toISOString().split('T')[0];
    const log: WaterLog = {
      id: 'wlog_' + Date.now().toString(36),
      userId,
      date: targetDate,
      amountMl: Number(amountMl) || 250,
      timestamp: new Date().toTimeString().slice(0, 5),
    };
    this.db.waterLogs.push(log);
    this.save();
    return log;
  }

  // --- SLEEP LOGS ---
  getSleepLogs(userId: string) {
    const logs = this.db.sleepLogs.filter(s => s.userId === userId || s.userId === DEMO_USER_ID);
    const profile = this.getProfile(userId);
    const age = calcAgeFromDob(profile?.dob || '');

    let recommendedRange = '7 - 9 hours';
    let minIdeal = 7.0;
    if (age < 18) {
      recommendedRange = '8 - 10 hours';
      minIdeal = 8.0;
    } else if (age >= 65) {
      recommendedRange = '7 - 8 hours';
      minIdeal = 7.0;
    }

    const weeklyLogs = logs.slice(0, 7);
    const weeklyAverage =
      weeklyLogs.length > 0
        ? Math.round((weeklyLogs.reduce((sum, s) => sum + s.durationHours, 0) / weeklyLogs.length) * 10) / 10
        : 8.0;

    return {
      logs,
      weeklyAverage,
      recommendedRange,
      ageBasedTarget: minIdeal,
      disclaimer: 'Sleep requirements vary individually based on training load, genetics, and stress levels.',
    };
  }

  logSleep(userId: string, data: any): SleepLog {
    const sleep: SleepLog = {
      ...data,
      id: 'slog_' + Date.now().toString(36),
      userId,
      date: data.date || new Date().toISOString().split('T')[0],
      durationHours: Number(data.durationHours) || 8.0,
      consistencyScore: Number(data.consistencyScore) || 90,
      quality: data.quality || 'Good',
    };
    this.db.sleepLogs.unshift(sleep);
    this.save();
    return sleep;
  }

  // --- SCHEDULES ---
  getSchedule(userId: string): ScheduleItem[] {
    return this.db.schedules[userId] || this.db.schedules[DEMO_USER_ID] || INITIAL_SCHEDULE;
  }

  updateSchedule(userId: string, items: ScheduleItem[]): ScheduleItem[] {
    this.db.schedules[userId] = items;
    this.save();
    return items;
  }

  // --- PROGRESS ---
  getProgress(userId: string): ProgressEntry[] {
    return this.db.progress.filter(p => p.userId === userId || p.userId === DEMO_USER_ID);
  }

  addProgress(userId: string, data: any): ProgressEntry {
    const entry: ProgressEntry = {
      ...data,
      id: 'prog_' + Date.now().toString(36),
      userId,
      date: data.date || new Date().toISOString().split('T')[0],
      weightKg: Number(data.weightKg) || 75,
    };
    this.db.progress.push(entry);
    this.save();
    return entry;
  }

  // --- ACHIEVEMENTS ---
  getAchievements(): AchievementBadge[] {
    return this.db.achievements;
  }

  // --- PRODUCTS & STORE ---
  getProducts(category?: string, q?: string): Product[] {
    let products = [...this.db.products];
    if (category && category !== 'All') {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    if (q) {
      const query = q.toLowerCase();
      products = products.filter(
        p =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }
    return products;
  }

  getCart(userId: string): CartItem[] {
    return this.db.carts[userId] || [];
  }

  addToCart(userId: string, productId: string, quantity = 1): CartItem[] {
    const product = this.db.products.find(p => p.id === productId);
    if (!product) return this.getCart(userId);

    const cart = this.db.carts[userId] || [];
    const existing = cart.find(i => i.product.id === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ product, quantity });
    }
    this.db.carts[userId] = cart;
    this.save();
    return cart;
  }

  updateCartItem(userId: string, productId: string, quantity: number): CartItem[] {
    let cart = this.db.carts[userId] || [];
    if (quantity <= 0) {
      cart = cart.filter(i => i.product.id !== productId);
    } else {
      const existing = cart.find(i => i.product.id === productId);
      if (existing) existing.quantity = quantity;
    }
    this.db.carts[userId] = cart;
    this.save();
    return cart;
  }

  getWishlist(userId: string): string[] {
    return this.db.wishlists[userId] || [];
  }

  toggleWishlist(userId: string, productId: string): string[] {
    let list = this.db.wishlists[userId] || [];
    if (list.includes(productId)) {
      list = list.filter(id => id !== productId);
    } else {
      list.push(productId);
    }
    this.db.wishlists[userId] = list;
    this.save();
    return list;
  }

  createOrder(
    userId: string,
    shippingAddress: string,
    options?: {
      deliveryLocation?: DeliveryLocation;
      paymentMethod?: PaymentMethodType;
      paymentDetails?: any;
      discountCode?: string;
      discountAmount?: number;
    }
  ): Order {
    const cart = this.getCart(userId);
    if (cart.length === 0) {
      throw new Error('Cart is empty');
    }

    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const discount = options?.discountAmount || 0;
    const finalAmount = Math.max(0, Math.round((subtotal - discount) * 100) / 100);

    const orderId = 'ord_' + Date.now().toString(36).toUpperCase();
    const orderLat = options?.deliveryLocation?.lat || 37.7749;
    const orderLng = options?.deliveryLocation?.lng || -122.4194;

    const tracking: OrderTracking = {
      orderId,
      status: 'Out for Delivery',
      driverName: 'Marcus Vance (FitLife Courier)',
      driverPhone: '+1 (555) 891-2345',
      driverVehicle: 'White Clean-Fleet EV Van (CA-992-FL)',
      currentCoordinates: {
        lat: Number((orderLat - 0.012).toFixed(6)),
        lng: Number((orderLng - 0.012).toFixed(6)),
      },
      destinationCoordinates: {
        lat: orderLat,
        lng: orderLng,
      },
      estimatedArrivalMin: 24,
      lastUpdated: new Date().toLocaleTimeString(),
      speedMph: 28,
    };

    const order: Order = {
      id: orderId,
      userId,
      date: new Date().toISOString().split('T')[0],
      items: [...cart],
      totalAmount: finalAmount,
      shippingAddress,
      deliveryLocation: options?.deliveryLocation,
      paymentMethod: options?.paymentMethod || 'Card',
      discountCode: options?.discountCode,
      discountAmount: options?.discountAmount,
      status: 'Processing',
      tracking,
    };

    this.db.orders.unshift(order);
    this.db.carts[userId] = []; // clear cart
    this.save();
    return order;
  }

  getOrders(userId: string): Order[] {
    return this.db.orders.filter(o => o.userId === userId || o.userId === DEMO_USER_ID);
  }

  getOrderTracking(orderId: string): OrderTracking | null {
    const order = this.db.orders.find(o => o.id === orderId);
    if (!order || !order.tracking) return null;

    // Simulate GPS jitter for real-time delivery animation
    const jitterLat = (Math.random() - 0.5) * 0.0004;
    const jitterLng = (Math.random() - 0.5) * 0.0004;
    order.tracking.currentCoordinates.lat = Number((order.tracking.currentCoordinates.lat + jitterLat).toFixed(6));
    order.tracking.currentCoordinates.lng = Number((order.tracking.currentCoordinates.lng + jitterLng).toFixed(6));
    order.tracking.speedMph = Math.floor(22 + Math.random() * 12);
    order.tracking.lastUpdated = new Date().toLocaleTimeString();
    return order.tracking;
  }

  // --- ADMIN ANALYTICS ---
  getAdminAnalytics() {
    const totalUsers = this.db.users.length;
    const totalFoods = this.db.foods.length;
    const totalRecipes = this.db.recipes.length;
    const totalExercises = this.db.exercises.length;
    const totalOrders = this.db.orders.length;
    const revenue = this.db.orders.reduce((sum, o) => sum + o.totalAmount, 0);

    return {
      activeUsers: totalUsers,
      catalogItems: totalFoods + totalRecipes + totalExercises,
      totalOrders,
      totalRevenue: Math.round(revenue * 100) / 100,
      monthlyGrowthPercent: 18.4,
      avgOrderValue: totalOrders > 0 ? Math.round((revenue / totalOrders) * 100) / 100 : 49.99,
      nutritionLoggedToday: this.db.mealLogs.length,
      workoutsCompletedToday: this.db.workoutSessions.length,
    };
  }

  getAllUsers(): User[] {
    return this.db.users;
  }
}

export const localDb = new LocalDatabase();
