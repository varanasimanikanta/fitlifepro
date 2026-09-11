import React, { useState, useEffect } from 'react';
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  Search,
  Receipt,
  RotateCw,
  ExternalLink,
  MapPin,
  CreditCard,
  User,
  ShieldCheck,
  ShoppingBag,
  Apple,
  Dumbbell,
  AlertCircle,
  Copy,
  Printer,
  X,
  Phone,
  Calendar,
  Sparkles,
  ArrowRight,
  Flame,
  ChevronRight,
  Eye,
  Plus,
} from 'lucide-react';
import { api } from '../api.ts';
import { Order, OrderTracking, Product, CartItem, UserProfile } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface ProfileViewProps {
  initialTab?: 'orders' | 'profile' | 'addresses' | 'payments';
  onNavigateToFreshMarket?: () => void;
  onNavigateToStore?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  initialTab = 'orders',
  onNavigateToFreshMarket = () => {},
  onNavigateToStore = () => {},
}) => {
  const { user, profile, updateProfile, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'addresses' | 'payments'>(initialTab);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Processing' | 'Shipped' | 'Delivered'>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Grocery' | 'Store'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState<Order | null>(null);
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<Order | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [reorderSuccessId, setReorderSuccessId] = useState<string | null>(null);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || 'Alex Morgan',
    email: user?.email || 'alex.runner@fitlifepro.com',
    phone: user?.phone || '+1 (555) 382-9012',
    fitnessGoal: profile?.fitnessGoal || 'Hypertrophy & Muscle Gain',
    fitnessLevel: profile?.fitnessLevel || 'Intermediate',
    targetCalories: profile?.targetCalories || 2650,
    targetProteinGrams: profile?.targetProteinGrams || 180,
    targetCarbsGrams: profile?.targetCarbsGrams || 290,
    targetFatGrams: profile?.targetFatGrams || 65,
    weightKg: profile?.weightKg || 78.5,
    heightCm: profile?.heightCm || 182,
    age: profile?.age || 27,
  });
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState([
    {
      id: 'addr_home',
      label: 'Home (Primary Porch Cooler)',
      address: '742 Evergreen Terrace, Suite 4B',
      city: 'Springfield',
      state: 'CA',
      zip: '97477',
      isDefault: true,
      instructions: 'Leave inside insulated grocery cooler on front porch. Gate code #4491.',
    },
    {
      id: 'addr_gym',
      label: 'Performance Athletic Club',
      address: '100 Fitness Boulevard, Locker Suite 12',
      city: 'Springfield',
      state: 'CA',
      zip: '97477',
      isDefault: false,
      instructions: 'Deliver to front athlete reception desk during 6 AM - 9 PM.',
    },
  ]);

  // Load orders
  const loadOrders = async () => {
    try {
      setLoadingOrders(true);
      const data = await api.getOrders();
      setOrders(data || []);
    } catch (err) {
      console.warn('Could not load orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (profile) {
      setProfileForm(prev => ({
        ...prev,
        fitnessGoal: profile.fitnessGoal || prev.fitnessGoal,
        fitnessLevel: profile.fitnessLevel || prev.fitnessLevel,
        targetCalories: profile.targetCalories || prev.targetCalories,
        targetProteinGrams: profile.targetProteinGrams || prev.targetProteinGrams,
        targetCarbsGrams: profile.targetCarbsGrams || prev.targetCarbsGrams,
        targetFatGrams: profile.targetFatGrams || prev.targetFatGrams,
        weightKg: profile.weightKg || prev.weightKg,
        heightCm: profile.heightCm || prev.heightCm,
        age: profile.age || prev.age,
      }));
    }
  }, [profile]);

  // Handle reorder
  const handleReorder = async (order: Order) => {
    try {
      for (const item of order.items) {
        if (item.product?.id) {
          await api.addToCart(item.product.id, item.quantity);
        }
      }
      setReorderSuccessId(order.id);
      setTimeout(() => setReorderSuccessId(null), 4000);
    } catch (e) {
      console.warn('Failed to reorder items:', e);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchStatus = statusFilter === 'All' || order.status === statusFilter;

    const isGroceryOrder = order.items.some(
      item =>
        ['Fruits', 'Vegetables', 'Dry fruits', 'Groceries', 'Meat & Poultry'].includes(item.product?.category)
    );
    const isStoreOrder = order.items.some(
      item =>
        !['Fruits', 'Vegetables', 'Dry fruits', 'Groceries', 'Meat & Poultry'].includes(item.product?.category)
    );

    const matchCategory =
      categoryFilter === 'All'
        ? true
        : categoryFilter === 'Grocery'
        ? isGroceryOrder
        : isStoreOrder;

    const matchSearch =
      searchQuery.trim() === '' ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.shippingAddress?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.tracking?.trackingNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some(i => i.product?.name.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchStatus && matchCategory && matchSearch;
  });

  const processingCount = orders.filter(o => o.status === 'Processing').length;
  const shippedCount = orders.filter(o => o.status === 'Shipped').length;
  const deliveredCount = orders.filter(o => o.status === 'Delivered').length;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        fitnessGoal: profileForm.fitnessGoal as any,
        fitnessLevel: profileForm.fitnessLevel as any,
        targetCalories: Number(profileForm.targetCalories),
        targetProteinGrams: Number(profileForm.targetProteinGrams),
        targetCarbsGrams: Number(profileForm.targetCarbsGrams),
        targetFatGrams: Number(profileForm.targetFatGrams),
        weightKg: Number(profileForm.weightKg),
        heightCm: Number(profileForm.heightCm),
        age: Number(profileForm.age),
      });
      setProfileSaveSuccess(true);
      setIsEditingProfile(false);
      setTimeout(() => setProfileSaveSuccess(false), 3500);
      refreshProfile();
    } catch (err) {
      console.warn('Failed to update profile:', err);
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fadeIn" id="profile-view-container">
      {/* Top Header Card */}
      <div className="relative overflow-hidden rounded-3xl bg-neutral-900 border border-neutral-800 p-6 sm:p-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-950/40">
              <div className="w-full h-full rounded-2xl bg-neutral-900 flex items-center justify-center font-bold text-2xl text-emerald-400">
                {user?.fullName?.slice(0, 1) || 'A'}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {user?.fullName || 'Athlete Profile'}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Member
                </span>
              </div>
              <p className="text-neutral-400 text-sm mt-1">
                {user?.email || 'alex.runner@fitlifepro.com'} • {profileForm.fitnessGoal}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateToFreshMarket}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors shadow-md shadow-emerald-950/50"
            >
              <Apple className="w-4 h-4" />
              <span>Shop Fresh Market</span>
            </button>
            <button
              onClick={onNavigateToStore}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-sm font-medium border border-neutral-700 transition-colors"
            >
              <Dumbbell className="w-4 h-4 text-emerald-400" />
              <span>Performance Store</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 border-b border-neutral-800 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2.5 px-4 py-2.5 font-medium text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'border-emerald-500 text-emerald-400 bg-neutral-800/60'
                : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/30'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders & Purchases</span>
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-neutral-800 text-neutral-300 font-semibold">
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2.5 px-4 py-2.5 font-medium text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'profile'
                ? 'border-emerald-500 text-emerald-400 bg-neutral-800/60'
                : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/30'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Biometrics & Nutrition Targets</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`flex items-center gap-2.5 px-4 py-2.5 font-medium text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'addresses'
                ? 'border-emerald-500 text-emerald-400 bg-neutral-800/60'
                : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/30'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Delivery Addresses</span>
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-2.5 px-4 py-2.5 font-medium text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'payments'
                ? 'border-emerald-500 text-emerald-400 bg-neutral-800/60'
                : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/30'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>FitLife Wallet & Cards</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: MY ORDERS & PURCHASES                                              */}
      {/* ========================================================================= */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Status Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div
              onClick={() => setStatusFilter('All')}
              className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                statusFilter === 'All'
                  ? 'bg-neutral-800/90 border-emerald-500/50 shadow-md shadow-emerald-950/20'
                  : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Total Orders</span>
                <Package className="w-4 h-4 text-neutral-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">{orders.length}</div>
              <div className="text-xs text-neutral-400 mt-1">Lifetime store & fresh market</div>
            </div>

            <div
              onClick={() => setStatusFilter('Processing')}
              className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                statusFilter === 'Processing'
                  ? 'bg-amber-950/30 border-amber-500/50 shadow-md shadow-amber-950/20'
                  : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">Processing</span>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              </div>
              <div className="mt-2 text-2xl font-bold text-amber-300">{processingCount}</div>
              <div className="text-xs text-amber-400/80 mt-1">Cold-chain packing & prep</div>
            </div>

            <div
              onClick={() => setStatusFilter('Shipped')}
              className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                statusFilter === 'Shipped'
                  ? 'bg-sky-950/30 border-sky-500/50 shadow-md shadow-sky-950/20'
                  : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">Shipped</span>
                <Truck className="w-4 h-4 text-sky-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-sky-300">{shippedCount}</div>
              <div className="text-xs text-sky-400/80 mt-1">On courier vehicle (in transit)</div>
            </div>

            <div
              onClick={() => setStatusFilter('Delivered')}
              className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                statusFilter === 'Delivered'
                  ? 'bg-emerald-950/30 border-emerald-500/50 shadow-md shadow-emerald-950/20'
                  : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Delivered</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-emerald-300">{deliveredCount}</div>
              <div className="text-xs text-emerald-400/80 mt-1">Confirmed drop-offs</div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-neutral-900/90 border border-neutral-800 rounded-2xl p-3">
            {/* Status Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
              {(['All', 'Processing', 'Shipped', 'Delivered'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                    statusFilter === status
                      ? status === 'Processing'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : status === 'Shipped'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : status === 'Delivered'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-neutral-700 text-white border border-neutral-600'
                      : 'bg-neutral-800/60 text-neutral-400 hover:text-neutral-200 border border-transparent'
                  }`}
                >
                  {status === 'All' ? 'All Statuses' : status}
                </button>
              ))}

              <div className="w-px h-5 bg-neutral-800 mx-1 hidden sm:block" />

              {/* Category Pills */}
              {(['All', 'Grocery', 'Store'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                    categoryFilter === cat
                      ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-neutral-800/40 text-neutral-400 hover:text-neutral-200 border border-transparent'
                  }`}
                >
                  {cat === 'All' ? 'All Types' : cat === 'Grocery' ? '🍎 Fresh Market' : '🏋️ Performance Store'}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                type="text"
                placeholder="Search orders, items, tracking #..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Reorder feedback banner */}
          {reorderSuccessId && (
            <div className="rounded-xl p-3 bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between text-xs text-emerald-300 animate-fadeIn">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>All items from order #{reorderSuccessId} have been re-added to your cart!</span>
              </div>
              <button
                onClick={onNavigateToFreshMarket}
                className="font-semibold underline hover:text-white text-emerald-400"
              >
                Go to Cart →
              </button>
            </div>
          )}

          {/* Orders List */}
          {loadingOrders ? (
            <div className="py-20 text-center space-y-3 bg-neutral-900 rounded-2xl border border-neutral-800">
              <RotateCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
              <p className="text-neutral-400 text-sm">Loading your orders and live tracking...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-16 text-center space-y-4 bg-neutral-900 rounded-2xl border border-neutral-800 p-6">
              <div className="w-14 h-14 rounded-2xl bg-neutral-800 border border-neutral-700 flex items-center justify-center mx-auto text-neutral-400">
                <Package className="w-7 h-7" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-lg font-bold text-white">No Orders Found</h3>
                <p className="text-xs text-neutral-400">
                  {searchQuery || statusFilter !== 'All' || categoryFilter !== 'All'
                    ? 'No orders match your filter criteria. Try resetting the filters.'
                    : "You haven't placed any grocery or store orders yet. Browse our farm fresh market or performance store to stock up!"}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={onNavigateToFreshMarket}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  Shop Fresh Market
                </button>
                <button
                  onClick={onNavigateToStore}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold border border-neutral-700 transition-colors"
                >
                  Browse Supplements & Gear
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map(order => {
                const isProcessing = order.status === 'Processing';
                const isShipped = order.status === 'Shipped';
                const isDelivered = order.status === 'Delivered';

                const totalItemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

                return (
                  <div
                    key={order.id}
                    className={`rounded-2xl border transition-all overflow-hidden bg-neutral-900 ${
                      isProcessing
                        ? 'border-amber-500/30 shadow-sm shadow-amber-950/10'
                        : isShipped
                        ? 'border-sky-500/30 shadow-sm shadow-sky-950/10'
                        : 'border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    {/* Order Card Header */}
                    <div className="p-4 sm:p-5 border-b border-neutral-800 bg-neutral-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-mono text-xs font-bold text-white bg-neutral-800 px-2.5 py-1 rounded-lg border border-neutral-700">
                            #{order.id}
                          </span>
                          <span className="text-neutral-400 text-xs flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                            {order.date}
                          </span>
                          <span className="text-neutral-400 text-xs flex items-center gap-1">
                            <CreditCard className="w-3.5 h-3.5 text-neutral-500" />
                            {order.paymentMethod || 'Card'}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400 flex items-center gap-1.5 pt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                          <span className="truncate max-w-md">{order.shippingAddress}</span>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        {isProcessing && (
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
                            <div className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                            <span>Processing • Cold-Chain Packing</span>
                          </div>
                        )}
                        {isShipped && (
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-bold">
                            <Truck className="w-3.5 h-3.5 text-sky-400" />
                            <span>Shipped • Out for Delivery</span>
                          </div>
                        )}
                        {isDelivered && (
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Delivered • Porch Cooler Drop-off</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Order Items Listing */}
                    <div className="p-4 sm:p-5 divide-y divide-neutral-800/60">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-14 h-14 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center p-1">
                              {item.product?.imageUrl ? (
                                <img
                                  src={item.product.imageUrl}
                                  alt={item.product.name}
                                  className="w-full h-full object-cover rounded-lg"
                                  onError={e => {
                                    (e.target as HTMLElement).style.display = 'none';
                                  }}
                                />
                              ) : (
                                <Apple className="w-6 h-6 text-neutral-600" />
                              )}
                            </div>
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-semibold text-white truncate max-w-sm">
                                  {item.product?.name || 'FitLife Item'}
                                </h4>
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-neutral-800 text-neutral-400 font-medium">
                                  {item.product?.category || 'Grocery'}
                                </span>
                              </div>
                              {item.product?.weightOrSize && (
                                <p className="text-xs text-neutral-400">{item.product.weightOrSize}</p>
                              )}
                              {item.product?.nutritionHighlight && (
                                <div className="text-[11px] text-emerald-400 font-mono">
                                  {item.product.nutritionHighlight}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-sm font-bold text-white">
                              ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                            </div>
                            <div className="text-xs text-neutral-400">
                              ${(item.product?.price || 0).toFixed(2)} × {item.quantity}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Order Card Footer */}
                    <div className="p-4 sm:p-5 bg-neutral-950/70 border-t border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4 text-xs text-neutral-400">
                        <div>
                          <span className="text-neutral-400 font-medium">Items: </span>
                          <span className="text-white font-bold">{totalItemsCount}</span>
                        </div>
                        <div className="w-px h-3 bg-neutral-800" />
                        <div>
                          <span className="text-neutral-400 font-medium">Total Paid: </span>
                          <span className="text-emerald-400 font-bold text-sm">
                            ${Number(order.totalAmount).toFixed(2)}
                          </span>
                        </div>
                        {order.tracking?.trackingNumber && (
                          <>
                            <div className="w-px h-3 bg-neutral-800" />
                            <div className="flex items-center gap-1 font-mono text-[11px]">
                              <span>Track: </span>
                              <span className="text-neutral-300 font-bold">{order.tracking.trackingNumber}</span>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Live Tracking Button */}
                        <button
                          onClick={() => setSelectedTrackingOrder(order)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                            isProcessing
                              ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : isShipped
                              ? 'bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30'
                              : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700'
                          }`}
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>{isDelivered ? 'Delivery Details' : 'Live Courier GPS'}</span>
                        </button>

                        {/* Digital Receipt Button */}
                        <button
                          onClick={() => setSelectedReceiptOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold border border-neutral-700 transition-colors"
                        >
                          <Receipt className="w-3.5 h-3.5 text-neutral-400" />
                          <span>Digital Receipt</span>
                        </button>

                        {/* Reorder Button */}
                        <button
                          onClick={() => handleReorder(order)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm shadow-emerald-950/40"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          <span>Reorder All</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ATHLETE PROFILE & BIOMETRICS                                       */}
      {/* ========================================================================= */}
      {activeTab === 'profile' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Athlete Biometrics & Macro Targets</h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Synchronized with the nutrition engine for macro meal calculations and calorie expenditure.
                </p>
              </div>
              <button
                onClick={() => setIsEditingProfile(!isEditingProfile)}
                className="px-3.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white border border-neutral-700 transition-colors"
              >
                {isEditingProfile ? 'Cancel' : 'Edit Targets'}
              </button>
            </div>

            {profileSaveSuccess && (
              <div className="mb-6 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Athlete biometrics and targets successfully saved!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Primary Fitness Goal</label>
                  <select
                    disabled={!isEditingProfile}
                    value={profileForm.fitnessGoal}
                    onChange={e => setProfileForm({ ...profileForm, fitnessGoal: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  >
                    <option value="Hypertrophy & Muscle Gain">Hypertrophy & Muscle Gain</option>
                    <option value="Fat Loss & Definition">Fat Loss & Definition</option>
                    <option value="Endurance & Cardiovascular Health">Endurance & Cardiovascular Health</option>
                    <option value="Strength & Powerlifting">Strength & Powerlifting</option>
                    <option value="Athletic Performance & Mobility">Athletic Performance & Mobility</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Training Level</label>
                  <select
                    disabled={!isEditingProfile}
                    value={profileForm.fitnessLevel}
                    onChange={e => setProfileForm({ ...profileForm, fitnessLevel: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Elite">Elite</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Daily Calorie Target (kcal)</label>
                  <input
                    type="number"
                    disabled={!isEditingProfile}
                    value={profileForm.targetCalories}
                    onChange={e => setProfileForm({ ...profileForm, targetCalories: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Target Protein (g)</label>
                  <input
                    type="number"
                    disabled={!isEditingProfile}
                    value={profileForm.targetProteinGrams}
                    onChange={e => setProfileForm({ ...profileForm, targetProteinGrams: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Target Carbohydrates (g)</label>
                  <input
                    type="number"
                    disabled={!isEditingProfile}
                    value={profileForm.targetCarbsGrams}
                    onChange={e => setProfileForm({ ...profileForm, targetCarbsGrams: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Target Healthy Fats (g)</label>
                  <input
                    type="number"
                    disabled={!isEditingProfile}
                    value={profileForm.targetFatGrams}
                    onChange={e => setProfileForm({ ...profileForm, targetFatGrams: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Body Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    disabled={!isEditingProfile}
                    value={profileForm.weightKg}
                    onChange={e => setProfileForm({ ...profileForm, weightKg: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Height (cm)</label>
                  <input
                    type="number"
                    disabled={!isEditingProfile}
                    value={profileForm.heightCm}
                    onChange={e => setProfileForm({ ...profileForm, heightCm: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Athlete Age</label>
                  <input
                    type="number"
                    disabled={!isEditingProfile}
                    value={profileForm.age}
                    onChange={e => setProfileForm({ ...profileForm, age: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  />
                </div>
              </div>

              {isEditingProfile && (
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-md shadow-emerald-950/40"
                  >
                    Save Targets
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: DELIVERY ADDRESSES & COLD-CHAIN DROP-OFF                           */}
      {/* ========================================================================= */}
      {activeTab === 'addresses' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedAddresses.map(addr => (
              <div
                key={addr.id}
                className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900 space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <h4 className="text-sm font-bold text-white">{addr.label}</h4>
                  </div>
                  {addr.isDefault && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                      Default Delivery
                    </span>
                  )}
                </div>

                <div className="text-xs text-neutral-300 space-y-0.5">
                  <p>{addr.address}</p>
                  <p>
                    {addr.city}, {addr.state} {addr.zip}
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-400">
                  <span className="text-neutral-300 font-semibold">Courier Instruction: </span>
                  {addr.instructions}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: FITLIFE WALLET & CARDS                                             */}
      {/* ========================================================================= */}
      {activeTab === 'payments' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Wallet Balance Card */}
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-neutral-900 to-emerald-950/40 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">FitLife Pro Wallet</span>
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <div className="text-3xl font-bold text-white">$45.00</div>
                <div className="text-xs text-emerald-400/80 mt-1">Available Fresh Nutrition Credits</div>
              </div>
              <p className="text-[11px] text-neutral-400">
                Automatically applied at checkout on organic groceries, supplements, and farm produce.
              </p>
            </div>

            {/* Saved Cards */}
            <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-400 uppercase">Primary Card</span>
                <span className="text-xs font-bold text-white">Visa</span>
              </div>
              <div className="font-mono text-sm text-white tracking-wider">•••• •••• •••• 8821</div>
              <div className="text-xs text-neutral-400 flex items-center justify-between">
                <span>Exp 09/28</span>
                <span>Alex Morgan</span>
              </div>
            </div>

            {/* UPI / Instant Pay */}
            <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-400 uppercase">Instant Payment</span>
                <span className="text-xs font-bold text-emerald-400">Apple Pay / UPI</span>
              </div>
              <div className="font-mono text-sm text-white">alex.runner@fitlife.id</div>
              <div className="text-xs text-neutral-400 flex items-center justify-between">
                <span>Verified Biometric Gateway</span>
                <span className="text-emerald-400 font-medium">Active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: LIVE COURIER GPS TRACKING                                        */}
      {/* ========================================================================= */}
      {selectedTrackingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl space-y-0">
            {/* Modal Header */}
            <div className="p-5 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Live Courier Tracking
                    <span className="text-xs font-mono font-normal text-neutral-400">
                      #{selectedTrackingOrder.id}
                    </span>
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Carrier: {selectedTrackingOrder.tracking?.carrier || 'FitLife Express Logistics'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTrackingOrder(null)}
                className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Radar / Live Map Simulation */}
            <div className="relative h-48 bg-neutral-950 flex items-center justify-center overflow-hidden border-b border-neutral-800">
              {/* Concentric Radar Rings */}
              <div className="absolute w-72 h-72 rounded-full border border-neutral-800/60" />
              <div className="absolute w-52 h-52 rounded-full border border-emerald-500/20" />
              <div className="absolute w-32 h-32 rounded-full border border-emerald-500/30" />

              {/* Courier Vehicle Beacon */}
              <div className="relative z-10 flex flex-col items-center gap-1.5">
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold text-white">
                    {selectedTrackingOrder.tracking?.driverName || 'Courier Active'}
                  </div>
                  <div className="text-[11px] text-emerald-400 font-mono">
                    {selectedTrackingOrder.status === 'Delivered'
                      ? 'Delivered to Porch Cooler'
                      : `ETA: Approx. ${selectedTrackingOrder.tracking?.estimatedArrivalMin || 20} mins`}
                  </div>
                </div>
              </div>

              {/* Coordinates overlay */}
              <div className="absolute bottom-2 left-3 text-[10px] font-mono text-neutral-500">
                GPS: 37.7749° N, 122.4194° W • Safe Cold-Chain Sealed
              </div>
              <div className="absolute top-2 right-3 text-[10px] font-semibold text-emerald-400 px-2 py-0.5 rounded-md bg-emerald-950/60 border border-emerald-500/30">
                Climate Controlled: 3.2°C
              </div>
            </div>

            {/* Driver & Delivery Information */}
            <div className="p-5 space-y-4 max-h-[380px] overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 text-xs">
                <div>
                  <span className="text-neutral-500 text-[10px] uppercase font-bold block">Tracking Number</span>
                  <div className="flex items-center gap-1.5 font-mono text-white font-bold mt-0.5">
                    <span>{selectedTrackingOrder.tracking?.trackingNumber || 'FLT-FM-9921'}</span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          selectedTrackingOrder.tracking?.trackingNumber || 'FLT-FM-9921',
                          'modal_track'
                        )
                      }
                      className="text-neutral-400 hover:text-emerald-400"
                    >
                      {copiedCode === 'modal_track' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-neutral-500 text-[10px] uppercase font-bold block">Driver & Vehicle</span>
                  <span className="text-neutral-200 font-medium block mt-0.5 truncate">
                    {selectedTrackingOrder.tracking?.driverName || 'FitLife Courier'} (
                    {selectedTrackingOrder.tracking?.driverVehicle?.split(' ')[0] || 'EV Van'})
                  </span>
                </div>

                <div>
                  <span className="text-neutral-500 text-[10px] uppercase font-bold block">Current Status</span>
                  <span
                    className={`font-bold block mt-0.5 ${
                      selectedTrackingOrder.status === 'Processing'
                        ? 'text-amber-400'
                        : selectedTrackingOrder.status === 'Shipped'
                        ? 'text-sky-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {selectedTrackingOrder.status}
                  </span>
                </div>
              </div>

              {/* Milestone Checkpoints */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Logistics Timeline</h4>
                <div className="space-y-3 relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-800">
                  {(selectedTrackingOrder.tracking?.checkpoints || [
                    {
                      id: 'cp_1',
                      title: 'Order Confirmed & Payment Verified',
                      description: 'Electronic order receipt logged and processed.',
                      timestamp: 'Today, 10:14 AM',
                      completed: true,
                    },
                    {
                      id: 'cp_2',
                      title: 'Packed in Temperature-Controlled Insulation',
                      description: 'Cold-chain dry ice insulation verified.',
                      timestamp: 'Today, 10:30 AM',
                      completed: selectedTrackingOrder.status !== 'Processing',
                      current: selectedTrackingOrder.status === 'Processing',
                    },
                    {
                      id: 'cp_3',
                      title: 'Out for Courier Delivery',
                      description: 'Dispatched to neighborhood route.',
                      timestamp: 'Estimated 10:45 AM',
                      completed: selectedTrackingOrder.status === 'Delivered',
                      current: selectedTrackingOrder.status === 'Shipped',
                    },
                    {
                      id: 'cp_4',
                      title: 'Delivered to Doorstep Cooler',
                      description: 'Safe contact-free delivery with photo verification.',
                      timestamp: 'Estimated 11:15 AM',
                      completed: selectedTrackingOrder.status === 'Delivered',
                    },
                  ]).map((step, sIdx) => (
                    <div key={sIdx} className="relative">
                      <div
                        className={`absolute -left-6 top-0.5 w-4 h-4 rounded-full border flex items-center justify-center ${
                          step.completed
                            ? 'bg-emerald-500 border-emerald-400 text-black'
                            : step.current
                            ? 'bg-amber-500 border-amber-400 text-black animate-pulse'
                            : 'bg-neutral-900 border-neutral-700 text-neutral-600'
                        }`}
                      >
                        {step.completed ? (
                          <CheckCircle2 className="w-2.5 h-2.5 stroke-[3]" />
                        ) : (
                          <div className="w-1.5 h-1.5 rounded-full bg-current" />
                        )}
                      </div>
                      <div className="text-xs">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-semibold ${
                              step.completed
                                ? 'text-white'
                                : step.current
                                ? 'text-amber-300 font-bold'
                                : 'text-neutral-400'
                            }`}
                          >
                            {step.title}
                          </span>
                          <span className="text-[10px] text-neutral-400">{step.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-0.5">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
              <div className="text-xs text-neutral-400">
                Destination: <span className="text-white font-medium">{selectedTrackingOrder.shippingAddress}</span>
              </div>
              <button
                onClick={() => setSelectedTrackingOrder(null)}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold transition-colors"
              >
                Close Tracking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: DIGITAL RECEIPT & TAX INVOICE                                    */}
      {/* ========================================================================= */}
      {selectedReceiptOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl space-y-0">
            {/* Modal Header */}
            <div className="p-5 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Official Tax Invoice</h3>
                  <p className="text-xs text-neutral-400">FitLife Pro Nutrition & Fresh Farm Markets</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setSelectedReceiptOrder(null)}
                  className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Receipt Content */}
            <div className="p-6 space-y-5 max-h-[440px] overflow-y-auto">
              <div className="flex items-start justify-between text-xs border-b border-neutral-800 pb-4">
                <div>
                  <div className="font-bold text-white text-sm">Invoice #{selectedReceiptOrder.id}</div>
                  <div className="text-neutral-400 mt-1">Date: {selectedReceiptOrder.date}</div>
                  <div className="text-neutral-400">
                    Payment Method: {selectedReceiptOrder.paymentMethod || 'Credit Card'}
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${
                      selectedReceiptOrder.status === 'Processing'
                        ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                        : selectedReceiptOrder.status === 'Shipped'
                        ? 'bg-sky-500/10 text-sky-300 border border-sky-500/30'
                        : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    Status: {selectedReceiptOrder.status}
                  </span>
                  <div className="text-[11px] text-neutral-400 mt-1">Auth Code: #AUTH-78891</div>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider pb-1 border-b border-neutral-800">
                  <div className="col-span-7">Item Description</div>
                  <div className="col-span-2 text-center">Qty</div>
                  <div className="col-span-3 text-right">Amount</div>
                </div>
                {selectedReceiptOrder.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 text-xs text-neutral-300 py-1.5 items-center">
                    <div className="col-span-7">
                      <div className="font-medium text-white truncate">{item.product?.name}</div>
                      <div className="text-[10px] text-neutral-400">{item.product?.weightOrSize}</div>
                    </div>
                    <div className="col-span-2 text-center font-mono">{item.quantity}</div>
                    <div className="col-span-3 text-right font-mono text-white">
                      ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Cost Summary */}
              <div className="pt-4 border-t border-neutral-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal:</span>
                  <span className="font-mono text-neutral-200">
                    ${Number(selectedReceiptOrder.totalAmount).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Insulated Cold-Chain Packing:</span>
                  <span className="font-mono text-emerald-400 font-medium">FREE ($0.00)</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Estimated Tax:</span>
                  <span className="font-mono text-neutral-200">$0.00</span>
                </div>
                <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-neutral-800">
                  <span>Total Paid:</span>
                  <span className="font-mono text-emerald-400">
                    ${Number(selectedReceiptOrder.totalAmount).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-400 space-y-0.5">
                <p className="font-semibold text-neutral-300">Deliver To:</p>
                <p>{selectedReceiptOrder.shippingAddress}</p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
              <span className="text-[11px] text-neutral-400">
                FitLife Farm Organics & Performance LLC • All rights reserved
              </span>
              <button
                onClick={() => setSelectedReceiptOrder(null)}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
