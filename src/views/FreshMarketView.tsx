import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle2,
  Trash2,
  X,
  Search,
  Truck,
  ShieldCheck,
  CreditCard,
  MapPin,
  Navigation,
  ArrowRight,
  ArrowLeft,
  Lock,
  Tag,
  LogIn,
  Eye,
  Star,
  Sparkles,
  Flame,
  Clock,
  Carrot,
  Apple,
  Beef,
  Nut,
  BadgeCheck,
  Percent,
} from 'lucide-react';
import { api } from '../api.ts';
import { Product, CartItem, Order, DeliveryLocation, PaymentMethodType } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { FRESH_MARKET_PRODUCTS } from '../data/freshMarketProducts.ts';

interface FreshMarketViewProps {
  onOpenAuthModal?: () => void;
  onNavigateToStore?: () => void;
}

export const FreshMarketView: React.FC<FreshMarketViewProps> = ({
  onOpenAuthModal = () => {},
  onNavigateToStore = () => {},
}) => {
  const { user, isAuthenticated } = useAuth();

  const [products, setProducts] = useState<Product[]>(FRESH_MARKET_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterTag, setFilterTag] = useState<'all' | 'high-protein' | 'low-cal' | 'organic'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'protein'>('featured');

  // Quantities selected for each product before adding
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>({});

  // Cart & Orders state
  const [cart, setCart] = useState<{ items: CartItem[]; total: number }>({ items: [], total: 0 });
  const [orders, setOrders] = useState<Order[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Checkout flow state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2>(1); // 1 = Delivery, 2 = Payment
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState<Order | null>(null);

  // Delivery Location State
  const [deliveryLocation, setDeliveryLocation] = useState<DeliveryLocation>({
    latitude: 37.7749,
    longitude: -122.4194,
    formattedAddress: '742 Evergreen Terrace, Springfield, OR 97477',
    street: '742 Evergreen Terrace',
    aptSuite: 'Apt 4B',
    city: 'Springfield',
    state: 'OR',
    zip: '97477',
    recipientName: user?.fullName || 'Alex Vance',
    phone: user?.phone || '+1 (555) 382-9102',
    instructions: 'Ring doorbell and leave inside insulated grocery cooler box.',
  });

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');
  const [paymentDetails, setPaymentDetails] = useState<any>({
    cardNumber: '4532 8920 1192 8821',
    cardBrand: 'Visa',
    cardholderName: user?.fullName || 'Alex Vance',
    expiry: '09/28',
    cvc: '891',
    upiId: 'athlete@okhdfcbank',
    walletProvider: 'Apple Pay',
  });
  const [discountCode, setDiscountCode] = useState<string>('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [discountStatus, setDiscountStatus] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (user) {
      setDeliveryLocation(prev => ({
        ...prev,
        recipientName: user.fullName || prev.recipientName,
        phone: user.phone || prev.phone,
      }));
      setPaymentDetails((prev: any) => ({
        ...prev,
        cardholderName: user.fullName || prev.cardholderName,
      }));
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [allProducts, cartData, orderList] = await Promise.all([
        api.getProducts(),
        api.getCart(),
        api.getOrders(),
      ]);

      if (allProducts && allProducts.length > 0) {
        // Filter or prioritize the fresh market categories
        const freshFromApi = allProducts.filter(p =>
          ['Fruits', 'Dry fruits', 'Vegetables', 'Groceries', 'Meat & Poultry'].includes(p.category)
        );
        // Merge with full FRESH_MARKET_PRODUCTS so all fruits, vegetables, and market groceries are guaranteed
        const mergedMap = new Map<string, Product>();
        FRESH_MARKET_PRODUCTS.forEach(p => mergedMap.set(p.id, p));
        freshFromApi.forEach(p => mergedMap.set(p.id, p));
        setProducts(Array.from(mergedMap.values()));
      } else {
        setProducts(FRESH_MARKET_PRODUCTS);
      }

      setCart(cartData || { items: [], total: 0 });
      setOrders(orderList || []);
    } catch (err) {
      console.warn('Failed to load fresh market data, using local seeds:', err);
      setProducts(FRESH_MARKET_PRODUCTS);
    }
  };

  const getItemQty = (productId: string) => itemQuantities[productId] || 1;

  const setItemQty = (productId: string, qty: number) => {
    setItemQuantities(prev => ({ ...prev, [productId]: Math.max(1, qty) }));
  };

  const handleAddToCart = async (product: Product) => {
    const qty = getItemQty(product.id);
    try {
      const updated = await api.addToCart(product.id, qty);
      setCart(updated);
      setJustAddedId(product.id);
      setTimeout(() => setJustAddedId(null), 1600);
    } catch (err) {
      console.error('Failed to add to cart:', err);
    }
  };

  const handleBuyNow = async (product: Product) => {
    const qty = getItemQty(product.id);
    try {
      const updated = await api.addToCart(product.id, qty);
      setCart(updated);
      setIsCartOpen(false);
      setCheckoutStep(1);
      setCheckoutSuccess(null);
      setIsCheckoutOpen(true);
    } catch (err) {
      console.error('Buy Now failed:', err);
    }
  };

  const handleUpdateCartQty = async (productId: string, newQty: number) => {
    try {
      const updated = await api.updateCartItem(productId, newQty);
      setCart(updated);
    } catch (err) {
      console.error('Failed to update cart quantity:', err);
    }
  };

  const handleApplyPromo = () => {
    const code = discountCode.trim().toUpperCase();
    if (code === 'FRESH20' || code === 'FITLIFE20') {
      const discount = Math.round(cart.total * 0.2 * 100) / 100;
      setAppliedDiscount(discount);
      setDiscountStatus('20% Athlete Fresh discount applied!');
    } else if (code === 'HEALTHY10' || code === 'FRESH10') {
      const discount = Math.round(cart.total * 0.1 * 100) / 100;
      setAppliedDiscount(discount);
      setDiscountStatus('10% Fresh Market discount applied!');
    } else {
      setDiscountStatus('Invalid promo code. Try FRESH20 or HEALTHY10');
      setAppliedDiscount(0);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsPlacingOrder(true);
      const newOrder = await api.createOrder({
        shippingAddress:
          deliveryLocation.formattedAddress || '742 Evergreen Terrace, Springfield, OR',
        deliveryLocation,
        paymentMethod,
        paymentDetails,
        discountCode: appliedDiscount > 0 ? discountCode : undefined,
        discountAmount: appliedDiscount,
      });

      setCheckoutSuccess(newOrder);
      setCart({ items: [], total: 0 });
      const updatedOrders = await api.getOrders();
      setOrders(updatedOrders);
    } catch (err) {
      console.error('Checkout failed:', err);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Filter & Sort
  const filteredProducts = products.filter(p => {
    const matchCategory =
      selectedCategory === 'All' ||
      p.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());

    let matchTag = true;
    if (filterTag === 'high-protein') {
      matchTag = (p.nutrition?.protein || 0) >= 15;
    } else if (filterTag === 'low-cal') {
      matchTag = (p.nutrition?.calories || 999) <= 60;
    } else if (filterTag === 'organic') {
      matchTag = p.organic === true;
    }

    return matchCategory && matchSearch && matchTag;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'protein') return (b.nutrition?.protein || 0) - (a.nutrition?.protein || 0);
    return 0; // featured
  });

  const totalCartItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const payableTotal = Math.max(0, Math.round((cart.total - appliedDiscount) * 100) / 100);
  const freeDeliveryThreshold = 35;
  const isFreeDelivery = cart.total >= freeDeliveryThreshold;

  const categoriesList = [
    { id: 'All', label: 'All Fresh Items', icon: Sparkles, count: products.length },
    {
      id: 'Fruits',
      label: 'Fresh Fruits',
      icon: Apple,
      count: products.filter(p => p.category.toLowerCase() === 'fruits').length,
    },
    {
      id: 'Dry fruits',
      label: 'Dry Fruits & Nuts',
      icon: Nut,
      count: products.filter(p => p.category.toLowerCase() === 'dry fruits').length,
    },
    {
      id: 'Vegetables',
      label: 'Vegetables & Greens',
      icon: Carrot,
      count: products.filter(p => p.category.toLowerCase() === 'vegetables').length,
    },
    {
      id: 'Groceries',
      label: 'Market Groceries & Whole Foods',
      icon: ShoppingBag,
      count: products.filter(p => p.category.toLowerCase() === 'groceries').length,
    },
    {
      id: 'Meat & Poultry',
      label: 'Meat, Poultry & Seafood',
      icon: Beef,
      count: products.filter(p => p.category.toLowerCase().includes('meat')).length,
    },
  ];

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-emerald-950/40 border border-neutral-800 p-5 sm:p-8">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Farm-to-Athlete Fresh Nutrition</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
            Fresh Market & Whole Foods
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl">
            Order premium organic fruits, energy-dense dry fruits, crisp farm vegetables, and prime lean meats.
            Packed with verified macronutrients, cold-chain delivered fresh to your door in 45-60 minutes.
          </p>

          {/* Quick value props */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-neutral-950/70 border border-neutral-800 text-[11px] text-neutral-300">
              <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>45-Min Cold Chain</span>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-neutral-950/70 border border-neutral-800 text-[11px] text-neutral-300">
              <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>100% Organic & Fresh</span>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-neutral-950/70 border border-neutral-800 text-[11px] text-neutral-300">
              <Beef className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Prime Lean Cuts</span>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-neutral-950/70 border border-neutral-800 text-[11px] text-neutral-300">
              <Flame className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Macro Verified</span>
            </div>
          </div>
        </div>

        {/* Floating Cart Trigger Top Right */}
        <div className="mt-4 sm:mt-0 sm:absolute sm:top-6 sm:right-6 flex items-center gap-2">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full sm:w-auto relative flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Cart ({totalCartItems})</span>
            {totalCartItems > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-black text-white text-[10px] font-mono">
                ${cart.total.toFixed(2)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Guest Athlete Notice (If not logged in) */}
      {!isAuthenticated && (
        <div className="p-4 rounded-2xl bg-neutral-900 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3 text-left">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <LogIn className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Sign In to Save Addresses & 1-Click Order</p>
              <p className="text-[11px] text-neutral-400">
                Log in to link orders with your metabolic meal plans, track courier in real-time, and get 20% off.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenAuthModal}
            className="w-full sm:w-auto px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In / Register</span>
          </button>
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categoriesList.map(cat => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20'
                  : 'bg-neutral-900 hover:bg-neutral-800/80 text-neutral-300 border-neutral-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  isActive ? 'bg-black/20 text-black' : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search bananas, almonds, sweet potatoes, chicken breast, salmon..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 p-1 text-neutral-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Nutritional & Tag Filters */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          <button
            onClick={() => setFilterTag('all')}
            className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors ${
              filterTag === 'all'
                ? 'bg-neutral-800 text-white font-bold border border-neutral-700'
                : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            All Macros
          </button>
          <button
            onClick={() => setFilterTag('high-protein')}
            className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              filterTag === 'high-protein'
                ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40'
                : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            <Beef className="w-3 h-3" />
            <span>High Protein (&ge;15g)</span>
          </button>
          <button
            onClick={() => setFilterTag('low-cal')}
            className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              filterTag === 'low-cal'
                ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40'
                : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            <Apple className="w-3 h-3" />
            <span>Low Calorie (&le;60 kcal)</span>
          </button>
          <button
            onClick={() => setFilterTag('organic')}
            className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              filterTag === 'organic'
                ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40'
                : 'bg-neutral-900/60 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            <BadgeCheck className="w-3 h-3" />
            <span>100% Organic</span>
          </button>

          {/* Sort Selector */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="protein">Highest Protein</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {sortedProducts.length === 0 ? (
        <div className="p-12 text-center bg-neutral-900/50 rounded-3xl border border-neutral-800 space-y-3">
          <Carrot className="w-10 h-10 text-neutral-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No fresh items found</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Try adjusting your search query or reset the filter tags to explore all available fruits, dry fruits, vegetables, and meat.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setFilterTag('all');
            }}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold rounded-xl"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sortedProducts.map(product => {
            const qty = getItemQty(product.id);
            const isAdded = justAddedId === product.id;

            return (
              <div
                key={product.id}
                className="group flex flex-col bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-xl hover:shadow-black/40"
              >
                {/* Product Image & Badges */}
                <div className="relative aspect-4/3 w-full bg-neutral-950 overflow-hidden">
                  <img
                    src={product.imageUrl || product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  {/* Category Pill */}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase bg-black/75 backdrop-blur-md text-emerald-400 border border-white/10">
                    {product.category}
                  </span>

                  {/* Organic Badge */}
                  {product.organic && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/90 text-black flex items-center gap-1 shadow">
                      <BadgeCheck className="w-3 h-3" />
                      <span>Organic</span>
                    </span>
                  )}

                  {/* Weight / Pack Badge */}
                  {product.weightOrSize && (
                    <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-lg text-[10px] font-mono bg-neutral-900/80 backdrop-blur-md text-neutral-300 border border-white/5">
                      {product.weightOrSize}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-neutral-400">
                      <span className="font-medium text-emerald-400">{product.brand || 'FitLife Farm'}</span>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span className="text-white font-bold">{product.rating}</span>
                        <span>({product.reviewCount || 120})</span>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-white line-clamp-1 group-hover:text-emerald-400 transition-colors">
                      {product.name}
                    </h3>

                    <p className="text-[11px] text-neutral-400 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    {/* Macro Highlight Pill */}
                    {product.nutrition && (
                      <div className="pt-1 flex items-center gap-2 text-[10px] font-mono text-neutral-300">
                        <span className="px-2 py-0.5 rounded bg-neutral-800 text-white font-bold">
                          {product.nutrition.calories} kcal
                        </span>
                        <span className="px-2 py-0.5 rounded bg-neutral-800 text-emerald-400 font-bold">
                          {product.nutrition.protein}g P
                        </span>
                        <span className="px-2 py-0.5 rounded bg-neutral-800 text-amber-300">
                          {product.nutrition.carbs}g C
                        </span>
                        <span className="px-2 py-0.5 rounded bg-neutral-800 text-sky-300">
                          {product.nutrition.fat}g F
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Price & Quantity & Actions */}
                  <div className="pt-2 border-t border-neutral-800 space-y-2.5">
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black font-display text-white">
                          ${product.price.toFixed(2)}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="text-xs text-neutral-500 line-through">
                            ${product.originalPrice.toFixed(2)}
                          </span>
                        )}
                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center bg-neutral-800 rounded-lg p-0.5 border border-neutral-700">
                        <button
                          onClick={() => setItemQty(product.id, qty - 1)}
                          className="p-1 text-neutral-400 hover:text-white rounded transition-colors"
                          title="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono font-bold text-white min-w-5 text-center">
                          {qty}
                        </span>
                        <button
                          onClick={() => setItemQty(product.id, qty + 1)}
                          className="p-1 text-neutral-400 hover:text-white rounded transition-colors"
                          title="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleAddToCart(product)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                          isAdded
                            ? 'bg-emerald-500 text-black shadow-md'
                            : 'bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleBuyNow(product)}
                        className="py-2 px-3 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition-all flex items-center justify-center gap-1 shadow-sm active:scale-95"
                      >
                        <span>Buy Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Cart Bar for fast checkout */}
      {totalCartItems > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-2xl bg-neutral-900/95 backdrop-blur-md border border-emerald-500/50 rounded-2xl p-3 sm:p-4 shadow-2xl shadow-emerald-500/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold font-mono shrink-0">
              {totalCartItems}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-400">Cart Total:</span>
                <span className="text-sm font-bold text-white">${cart.total.toFixed(2)}</span>
              </div>
              <p className="text-[11px] text-emerald-400 font-medium">
                {isFreeDelivery
                  ? '🎉 Free Express Cold Delivery Unlocked!'
                  : `Add $${(freeDeliveryThreshold - cart.total).toFixed(2)} more for Free Express Delivery`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCartOpen(true)}
              className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold transition-colors"
            >
              View Cart
            </button>
            <button
              onClick={() => {
                setIsCartOpen(false);
                setCheckoutStep(1);
                setCheckoutSuccess(null);
                setIsCheckoutOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
            >
              <span>Order Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ----------------- CART SLIDE-OVER DRAWER ----------------- */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md h-full bg-neutral-950 border-l border-neutral-800 flex flex-col p-5 overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
              <div className="flex items-center gap-2.5">
                <ShoppingCart className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">Your Fresh Cart</h2>
                <span className="px-2 py-0.5 rounded-full bg-neutral-800 text-[11px] font-mono text-neutral-300">
                  {totalCartItems} items
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Bar */}
            <div className="py-3 border-b border-neutral-800/80">
              <div className="flex justify-between text-[11px] text-neutral-400 mb-1.5">
                <span>Free Cold-Chain Delivery: $35</span>
                <span className="font-mono text-emerald-400">
                  {isFreeDelivery ? 'Achieved!' : `$${cart.total.toFixed(2)} / $35`}
                </span>
              </div>
              <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (cart.total / freeDeliveryThreshold) * 100)}%` }}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 py-4 space-y-3 overflow-y-auto">
              {cart.items.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 text-neutral-600 mx-auto" />
                  <p className="text-sm text-neutral-400">Your cart is empty</p>
                  <p className="text-xs text-neutral-500">
                    Add some fresh fruits, dry fruits, vegetables, or prime meat to get started!
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="mt-2 px-4 py-2 bg-emerald-500 text-black text-xs font-bold rounded-xl"
                  >
                    Browse Fresh Market
                  </button>
                </div>
              ) : (
                cart.items.map(item => (
                  <div
                    key={item.product.id}
                    className="p-3 bg-neutral-900 border border-neutral-800 rounded-2xl flex items-center gap-3"
                  >
                    <img
                      src={item.product.imageUrl || item.product.image}
                      alt={item.product.name}
                      className="w-14 h-14 object-cover rounded-xl shrink-0 bg-neutral-950"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{item.product.name}</h4>
                      <p className="text-[10px] text-neutral-400">{item.product.category}</p>
                      <div className="text-xs font-bold text-emerald-400 mt-0.5">
                        ${item.product.price.toFixed(2)}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        onClick={() => handleUpdateCartQty(item.product.id, 0)}
                        className="p-1 text-neutral-500 hover:text-rose-400 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex items-center bg-neutral-800 rounded-lg p-0.5 border border-neutral-700">
                        <button
                          onClick={() => handleUpdateCartQty(item.product.id, item.quantity - 1)}
                          className="p-1 text-neutral-400 hover:text-white"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="px-1.5 text-[11px] font-mono font-bold text-white min-w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateCartQty(item.product.id, item.quantity + 1)}
                          className="p-1 text-neutral-400 hover:text-white"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Promo Code & Order Summary */}
            {cart.items.length > 0 && (
              <div className="pt-4 border-t border-neutral-800 space-y-3">
                {/* Promo code */}
                <div className="space-y-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={discountCode}
                      onChange={e => setDiscountCode(e.target.value)}
                      placeholder="Promo code (e.g. FRESH20)"
                      className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      onClick={handleApplyPromo}
                      className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white rounded-xl transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {discountStatus && (
                    <p
                      className={`text-[10px] ${
                        appliedDiscount > 0 ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {discountStatus}
                    </p>
                  )}
                </div>

                {/* Subtotal, delivery & total */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-neutral-400">
                    <span>Subtotal</span>
                    <span className="font-mono text-white">${cart.total.toFixed(2)}</span>
                  </div>
                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount (FRESH20)</span>
                      <span className="font-mono">-${appliedDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-400">
                    <span>Climate Cold Delivery</span>
                    <span className="font-mono text-emerald-400">
                      {isFreeDelivery ? 'FREE' : '$4.99'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-neutral-800">
                    <span>Total Due</span>
                    <span className="font-mono text-emerald-400">
                      ${(payableTotal + (isFreeDelivery ? 0 : 4.99)).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setCheckoutStep(1);
                    setCheckoutSuccess(null);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------- CHECKOUT & ORDER PLACEMENT MODAL ----------------- */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-xl max-h-[90vh] bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    {checkoutSuccess ? 'Order Confirmed!' : 'Cold-Chain Express Checkout'}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-neutral-400">
                    {checkoutSuccess
                      ? `Order ID: #${checkoutSuccess.id}`
                      : `Step ${checkoutStep} of 2: ${
                          checkoutStep === 1 ? 'Delivery Location' : 'Payment Method'
                        }`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
              {checkoutSuccess ? (
                /* Success State */
                <div className="py-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto animate-bounce">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Your Fresh Order is Placed!</h3>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto mt-1">
                      Our climate-controlled van is packing your fresh organic items now.
                      Estimated delivery in 45-60 minutes.
                    </p>
                  </div>

                  <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl text-left space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Order Reference:</span>
                      <span className="font-mono text-emerald-400 font-bold">#{checkoutSuccess.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Delivery Address:</span>
                      <span className="text-white text-right font-medium max-w-[220px] truncate">
                        {checkoutSuccess.shippingAddress}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Total Charged:</span>
                      <span className="font-mono text-white font-bold">
                        ${checkoutSuccess.totalAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Status:</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                        Out for Packing & Dispatch
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <button
                      onClick={() => setIsCheckoutOpen(false)}
                      className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl transition-colors"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              ) : (
                /* Active Checkout Steps */
                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  {checkoutStep === 1 && (
                    <div className="space-y-3">
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-emerald-300">
                          <Clock className="w-4 h-4 text-emerald-400" />
                          <span>Same-Day Cold Delivery in 45-60 mins</span>
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-400">
                          FASTEST
                        </span>
                      </div>

                      {/* Recipient Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] text-neutral-400 block mb-1">
                            Recipient Name
                          </label>
                          <input
                            type="text"
                            required
                            value={deliveryLocation.recipientName}
                            onChange={e =>
                              setDeliveryLocation(prev => ({
                                ...prev,
                                recipientName: e.target.value,
                              }))
                            }
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-neutral-400 block mb-1">
                            Contact Phone
                          </label>
                          <input
                            type="tel"
                            required
                            value={deliveryLocation.phone}
                            onChange={e =>
                              setDeliveryLocation(prev => ({ ...prev, phone: e.target.value }))
                            }
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Street Address */}
                      <div>
                        <label className="text-[11px] text-neutral-400 block mb-1">
                          Delivery Street Address
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            required
                            value={deliveryLocation.street}
                            onChange={e =>
                              setDeliveryLocation(prev => ({
                                ...prev,
                                street: e.target.value,
                                formattedAddress: `${e.target.value}, ${prev.city}, ${prev.state} ${prev.zip}`,
                              }))
                            }
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                          <MapPin className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-2.5" />
                        </div>
                      </div>

                      {/* Apt & City & State & Zip */}
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] text-neutral-400 block mb-1">Apt/Unit</label>
                          <input
                            type="text"
                            value={deliveryLocation.aptSuite}
                            onChange={e =>
                              setDeliveryLocation(prev => ({ ...prev, aptSuite: e.target.value }))
                            }
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-neutral-400 block mb-1">City</label>
                          <input
                            type="text"
                            value={deliveryLocation.city}
                            onChange={e =>
                              setDeliveryLocation(prev => ({ ...prev, city: e.target.value }))
                            }
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-neutral-400 block mb-1">Zip Code</label>
                          <input
                            type="text"
                            value={deliveryLocation.zip}
                            onChange={e =>
                              setDeliveryLocation(prev => ({ ...prev, zip: e.target.value }))
                            }
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Dropoff Instructions */}
                      <div>
                        <label className="text-[11px] text-neutral-400 block mb-1">
                          Dropoff Instructions
                        </label>
                        <input
                          type="text"
                          value={deliveryLocation.instructions}
                          onChange={e =>
                            setDeliveryLocation(prev => ({ ...prev, instructions: e.target.value }))
                          }
                          placeholder="e.g. Leave inside cooler box on front porch"
                          className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setCheckoutStep(2)}
                          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors"
                        >
                          <span>Continue to Payment</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {checkoutStep === 2 && (
                    <div className="space-y-3">
                      {/* Payment Method Selector */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { id: 'card', label: 'Card' },
                          { id: 'wallet', label: 'Apple/GPay' },
                          { id: 'upi', label: 'UPI / QR' },
                          { id: 'cod', label: 'Cash on Deliv.' },
                        ].map(m => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPaymentMethod(m.id as any)}
                            className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all ${
                              paymentMethod === m.id
                                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500'
                                : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>

                      {/* Card Details */}
                      {paymentMethod === 'card' && (
                        <div className="space-y-2.5 p-3.5 bg-neutral-900/60 border border-neutral-800 rounded-2xl">
                          <div>
                            <label className="text-[10px] text-neutral-400 block mb-1">
                              Cardholder Name
                            </label>
                            <input
                              type="text"
                              value={paymentDetails.cardholderName}
                              onChange={e =>
                                setPaymentDetails((prev: any) => ({
                                  ...prev,
                                  cardholderName: e.target.value,
                                }))
                              }
                              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] text-neutral-400 block mb-1">
                              Card Number
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                value={paymentDetails.cardNumber}
                                onChange={e =>
                                  setPaymentDetails((prev: any) => ({
                                    ...prev,
                                    cardNumber: e.target.value,
                                  }))
                                }
                                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white font-mono"
                              />
                              <CreditCard className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-2.5" />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-neutral-400 block mb-1">
                                Expiry (MM/YY)
                              </label>
                              <input
                                type="text"
                                value={paymentDetails.expiry}
                                onChange={e =>
                                  setPaymentDetails((prev: any) => ({
                                    ...prev,
                                    expiry: e.target.value,
                                  }))
                                }
                                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-neutral-400 block mb-1">CVC</label>
                              <input
                                type="password"
                                maxLength={4}
                                value={paymentDetails.cvc}
                                onChange={e =>
                                  setPaymentDetails((prev: any) => ({ ...prev, cvc: e.target.value }))
                                }
                                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* UPI Details */}
                      {paymentMethod === 'upi' && (
                        <div className="p-3.5 bg-neutral-900/60 border border-neutral-800 rounded-2xl space-y-2">
                          <label className="text-[10px] text-neutral-400 block">UPI Virtual ID</label>
                          <input
                            type="text"
                            value={paymentDetails.upiId}
                            onChange={e =>
                              setPaymentDetails((prev: any) => ({ ...prev, upiId: e.target.value }))
                            }
                            placeholder="e.g. athlete@okhdfcbank"
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                          />
                          <p className="text-[10px] text-neutral-500">
                            Payment request will be pushed to your UPI app upon ordering.
                          </p>
                        </div>
                      )}

                      {/* COD Notice */}
                      {paymentMethod === 'cod' && (
                        <div className="p-3.5 bg-neutral-900/60 border border-neutral-800 rounded-2xl text-xs text-neutral-300">
                          <p className="font-bold text-white mb-1">Cash / Card on Delivery</p>
                          <p className="text-[11px] text-neutral-400">
                            Pay the courier at your doorstep via cash, credit card POS, or dynamic QR.
                          </p>
                        </div>
                      )}

                      {/* Total Review */}
                      <div className="p-3 bg-neutral-900 border border-neutral-800 rounded-2xl flex items-center justify-between text-xs">
                        <div>
                          <span className="text-neutral-400 block">Total Amount to Pay</span>
                          <span className="text-sm font-bold text-white font-mono">
                            ${(payableTotal + (isFreeDelivery ? 0 : 4.99)).toFixed(2)}
                          </span>
                        </div>
                        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                          Encrypted & Secure 256-Bit
                        </span>
                      </div>

                      {/* Navigation buttons */}
                      <div className="pt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setCheckoutStep(1)}
                          className="px-4 py-2 text-xs text-neutral-400 hover:text-white rounded-xl flex items-center gap-1"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>Back to Address</span>
                        </button>
                        <button
                          type="submit"
                          disabled={isPlacingOrder}
                          className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
                        >
                          {isPlacingOrder ? (
                            <span>Placing Order...</span>
                          ) : (
                            <>
                              <span>Place Fresh Order</span>
                              <CheckCircle2 className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
