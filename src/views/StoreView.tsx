import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Heart,
  Star,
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
  RotateCw,
} from 'lucide-react';
import { api } from '../api.ts';
import { Product, CartItem, Order, DeliveryLocation, PaymentMethodType } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { PaymentSection } from '../components/store/PaymentSection.tsx';
import { LocationTrackingSection } from '../components/store/LocationTrackingSection.tsx';
import { LiveOrderTrackingModal } from '../components/store/LiveOrderTrackingModal.tsx';

interface StoreViewProps {
  onOpenAuthModal?: () => void;
}

export const StoreView: React.FC<StoreViewProps> = ({ onOpenAuthModal = () => {} }) => {
  const { user, isAuthenticated } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<{ items: CartItem[]; total: number }>({ items: [], total: 0 });
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'catalog' | 'orders'>('catalog');

  // Checkout modal & multi-step flow
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2>(1); // 1 = Location, 2 = Payment
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState<Order | null>(null);

  // Live tracking modal
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);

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
    instructions: 'Leave at front porch inside weatherproof storage box.',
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
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  useEffect(() => {
    loadStore();
  }, []);

  // Update default recipient name & phone when auth user changes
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

  const loadStore = async () => {
    try {
      const [prodList, cartData, wishData, orderList] = await Promise.all([
        api.getProducts(),
        api.getCart(),
        api.getWishlist(),
        api.getOrders(),
      ]);
      setProducts(prodList || []);
      setCart(cartData || { items: [], total: 0 });
      setWishlist(wishData || []);
      setOrders(orderList || []);
    } catch (err) {
      console.error('Failed to load store:', err);
    }
  };

  const handleAddToCart = async (productId: string) => {
    try {
      const updated = await api.addToCart(productId, 1);
      setCart(updated);
    } catch (err) {
      console.error('Failed to add to cart:', err);
    }
  };

  const handleUpdateQuantity = async (productId: string, qty: number) => {
    try {
      const updated = await api.updateCartItem(productId, qty);
      setCart(updated);
    } catch (err) {
      console.error('Failed to update cart quantity:', err);
    }
  };

  const handleToggleWishlist = async (productId: string) => {
    try {
      const updated = await api.toggleWishlist(productId);
      setWishlist(updated);
    } catch (err) {
      console.error('Failed to toggle wishlist:', err);
    }
  };

  const handleApplyDiscount = (code: string, amount: number) => {
    setDiscountCode(code);
    setDiscountAmount(amount);
  };

  const handleRemoveDiscount = () => {
    setDiscountCode('');
    setDiscountAmount(0);
  };

  const handleOpenCheckout = () => {
    setIsCartOpen(false);
    setCheckoutStep(1);
    setCheckoutSuccess(null);
    setIsCheckoutOpen(true);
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
        discountCode: discountAmount > 0 ? discountCode : undefined,
        discountAmount,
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

  const handleOpenTracking = (order: Order) => {
    setActiveTrackingOrder(order);
    setIsTrackingModalOpen(true);
  };

  const filteredProducts = products.filter(p => {
    const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const cartTotalItems = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const finalPayableTotal = Math.max(0, Math.round((cart.total - discountAmount) * 100) / 100);

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Pro Fitness Store
            </span>
            <span className="text-xs text-neutral-400">Pure Grade Supplements & Precision Gear</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            FITLIFE PRO Performance Store
          </h1>
        </div>

        {/* View Switcher & Cart Trigger */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-neutral-900 p-1 border border-neutral-800 rounded-xl text-xs">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'catalog'
                  ? 'bg-neutral-800 text-white font-bold shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Catalog
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'bg-neutral-800 text-white font-bold shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Orders ({orders.length})</span>
            </button>
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl transition-all shadow-lg shadow-emerald-500/20"
          >
            <ShoppingBag className="w-4 h-4 fill-black" />
            <span>Cart ({cartTotalItems})</span>
            <span className="ml-1 font-mono">${cart.total.toFixed(2)}</span>
          </button>
        </div>
      </div>

      {/* Guest Athlete Sign In Banner (If not authenticated) */}
      {!isAuthenticated && (
        <div className="p-3.5 bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <LogIn className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">
                Unlock 1-Click Checkout & Live GPS Telemetry
              </p>
              <p className="text-[11px] text-neutral-400">
                Log in to sync past orders, track couriers in real-time, and apply athlete loyalty discounts.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenAuthModal}
            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl transition-all shrink-0 flex items-center justify-center gap-1.5 shadow-sm"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In / Register</span>
          </button>
        </div>
      )}

      {/* ----------------- CATALOG TAB ----------------- */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Categories & Search */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search fruits, veggies, meat, almonds, supplements, gear..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1 sm:pb-0">
              {['All', 'Fruits', 'Dry fruits', 'Vegetables', 'Meat & Poultry', 'Supplements', 'Nutrition', 'Accessories', 'Apparel'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-emerald-500 text-black font-bold'
                      : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map(product => {
              const inWish = wishlist.includes(product.id);
              const inCartItem = cart.items.find(i => i.product.id === product.id);

              return (
                <div
                  key={product.id}
                  className="bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 rounded-2xl p-5 flex flex-col justify-between transition-all group"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-800 text-emerald-400">
                        {product.category}
                      </span>
                      <button
                        onClick={() => handleToggleWishlist(product.id)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          inWish
                            ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:text-white'
                        }`}
                        title="Wishlist"
                      >
                        <Heart className={`w-3.5 h-3.5 ${inWish ? 'fill-rose-500' : ''}`} />
                      </button>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors mb-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-neutral-400 line-clamp-2 mb-3">
                      {product.description}
                    </p>

                    {/* Ratings */}
                    <div className="flex items-center gap-1.5 text-xs text-neutral-300 mb-3">
                      <div className="flex items-center text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span className="ml-1 font-bold">{product.rating}</span>
                      </div>
                      <span className="text-neutral-500">({product.reviewsCount} reviews)</span>
                      <span className="ml-auto text-[10px] text-emerald-400 font-medium">
                        In Stock
                      </span>
                    </div>

                    {/* Nutrition highlights */}
                    {product.nutritionHighlight && (
                      <div className="p-2 bg-neutral-950 rounded-xl border border-neutral-800 text-center text-[10px] font-mono text-neutral-400 mb-4">
                        <span className="text-emerald-400 font-bold">
                          {product.nutritionHighlight}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-neutral-500 block uppercase font-mono">
                        Price
                      </span>
                      <strong className="text-lg font-bold text-white font-mono">
                        ${product.price.toFixed(2)}
                      </strong>
                    </div>

                    {inCartItem ? (
                      <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 rounded-xl p-1">
                        <button
                          onClick={() => handleUpdateQuantity(product.id, inCartItem.quantity - 1)}
                          className="p-1 text-neutral-400 hover:text-white"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-mono font-bold text-white px-1">
                          {inCartItem.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(product.id, inCartItem.quantity + 1)}
                          className="p-1 text-neutral-400 hover:text-white"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddToCart(product.id)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-500/20"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ----------------- ORDER HISTORY TAB ----------------- */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-neutral-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-400" />
                <span>Verified Shipments & Live Couriers ({orders.length})</span>
              </h3>
              <p className="text-xs text-neutral-400 font-mono">
                Real-time cold-chain logistics telemetry & GPS tracking
              </p>
            </div>

            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map(order => {
                  const orderTotal = order.totalAmount ?? (order as any).total ?? 0;
                  return (
                    <div
                      key={order.id}
                      className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 sm:p-5 space-y-4 hover:border-neutral-700 transition-all shadow-xs"
                    >
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800/80 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                            <Truck className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-white">
                                Order #{order.id}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                {order.status}
                              </span>
                            </div>
                            <p className="text-[11px] text-neutral-400 mt-0.5">
                              Placed on {order.date}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-white font-mono">
                            ${orderTotal.toFixed(2)}
                          </span>

                          {/* Primary Live GPS Tracking Action Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenTracking(order)}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-500/20 shrink-0"
                          >
                            <Navigation className="w-3.5 h-3.5 fill-black" />
                            <span>Track Live Courier</span>
                          </button>
                        </div>
                      </div>

                      {/* Items Purchased List */}
                      <div className="space-y-1.5">
                        {(order.items || []).map((item, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between text-xs text-neutral-300 py-1"
                          >
                            <span className="flex items-center gap-2">
                              <span className="font-mono text-emerald-400 font-bold">
                                {item.quantity}x
                              </span>
                              <span>{item.product.name}</span>
                            </span>
                            <span className="font-mono text-neutral-400">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Footer Details: Address & Payment Method */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-neutral-400 pt-3 border-t border-neutral-900">
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                          <span className="truncate">Destination: {order.shippingAddress}</span>
                        </div>

                        <div className="flex items-center gap-2 font-mono shrink-0">
                          <span className="text-neutral-500">Payment:</span>
                          <span className="px-2 py-0.5 bg-neutral-900 border border-neutral-800 rounded text-emerald-400 font-bold uppercase text-[10px]">
                            {order.paymentMethod || 'Card'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-neutral-500 space-y-2">
                <Truck className="w-8 h-8 text-neutral-600 mx-auto mb-2" />
                <p>No orders placed yet. Browse the catalog to grab peak performance nutrition!</p>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="px-4 py-1.5 bg-emerald-500 text-black font-bold text-xs rounded-xl"
                >
                  Explore Supplements
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------- CART DRAWER MODAL ----------------- */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md h-full bg-neutral-900 border-l border-neutral-800 shadow-2xl flex flex-col justify-between">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Your Shopping Cart</h3>
                <span className="text-xs font-mono text-neutral-400">({cartTotalItems} items)</span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              {cart?.items && cart.items.length > 0 ? (
                cart.items.map(item => (
                  <div
                    key={item.product.id}
                    className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-white truncate">{item.product.name}</h4>
                      <span className="font-mono text-neutral-400 text-[11px]">
                        ${item.product.price.toFixed(2)} each
                      </span>
                    </div>

                    <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-lg p-1 shrink-0">
                      <button
                        onClick={() => handleUpdateQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 text-neutral-400 hover:text-white"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-white px-1 text-xs">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(item.product.id, item.quantity + 1)}
                        className="p-1 text-neutral-400 hover:text-white"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center text-neutral-500 text-xs">
                  <ShoppingBag className="w-10 h-10 mx-auto mb-2 text-neutral-700" />
                  Your cart is currently empty.
                </div>
              )}
            </div>

            {/* Drawer Checkout Footer */}
            <div className="p-6 border-t border-neutral-800 bg-neutral-950 space-y-4">
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal:</span>
                  <span className="text-white">${cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Express Cold-Chain Logistics:</span>
                  <span className="text-emerald-400 font-semibold">FREE ($0.00)</span>
                </div>
                <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-neutral-800">
                  <span>Total Due:</span>
                  <span className="text-emerald-400 font-mono font-extrabold text-base">
                    ${cart.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={handleOpenCheckout}
                disabled={!cart.items || cart.items.length === 0}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-neutral-800 disabled:text-neutral-500 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- CHECKOUT MODAL (LOCATION & PAYMENT) ----------------- */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {!checkoutSuccess ? (
              <form onSubmit={handlePlaceOrder} className="flex flex-col h-full overflow-hidden">
                {/* Modal Header */}
                <div className="p-4 sm:p-5 border-b border-neutral-800 bg-neutral-950/80 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-400" />
                      <span>Secure Athlete Checkout</span>
                    </h3>
                    <p className="text-xs text-neutral-400 font-mono">
                      Step {checkoutStep} of 2 •{' '}
                      {checkoutStep === 1
                        ? 'Delivery Location & Geolocation'
                        : 'Payment Method & Confirmation'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Phase Step Navigation Indicators */}
                <div className="grid grid-cols-2 bg-neutral-950 border-b border-neutral-800 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(1)}
                    className={`py-2.5 px-4 flex items-center justify-center gap-2 border-b-2 transition-all ${
                      checkoutStep === 1
                        ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                        : 'border-transparent text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-neutral-800 text-neutral-300 text-[10px] flex items-center justify-center font-bold">
                      1
                    </span>
                    <span>1. Delivery & Geolocation</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCheckoutStep(2)}
                    className={`py-2.5 px-4 flex items-center justify-center gap-2 border-b-2 transition-all ${
                      checkoutStep === 2
                        ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                        : 'border-transparent text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-neutral-800 text-neutral-300 text-[10px] flex items-center justify-center font-bold">
                      2
                    </span>
                    <span>2. Payment & Authorization</span>
                  </button>
                </div>

                {/* Modal Scrollable Content */}
                <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
                  {checkoutStep === 1 ? (
                    <LocationTrackingSection
                      location={deliveryLocation}
                      onChange={setDeliveryLocation}
                    />
                  ) : (
                    <PaymentSection
                      subtotal={cart.total}
                      paymentMethod={paymentMethod}
                      onPaymentMethodChange={setPaymentMethod}
                      paymentDetails={paymentDetails}
                      onPaymentDetailsChange={setPaymentDetails}
                      discountCode={discountCode}
                      discountAmount={discountAmount}
                      onApplyDiscount={handleApplyDiscount}
                      onRemoveDiscount={handleRemoveDiscount}
                    />
                  )}
                </div>

                {/* Modal Footer Controls */}
                <div className="p-4 sm:p-5 border-t border-neutral-800 bg-neutral-950/80 flex items-center justify-between gap-3">
                  {checkoutStep === 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsCheckoutOpen(false)}
                        className="px-4 py-2 bg-neutral-850 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-xl text-xs font-medium"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => setCheckoutStep(2)}
                        className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                      >
                        <span>Continue to Payment</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setCheckoutStep(1)}
                        className="px-4 py-2 bg-neutral-850 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-xl text-xs font-medium flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Location</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isPlacingOrder}
                        className="px-7 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-neutral-800 disabled:text-neutral-500 text-black font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                      >
                        <Lock className="w-3.5 h-3.5 fill-black" />
                        <span>
                          {isPlacingOrder
                            ? 'Authorizing Security Gateway...'
                            : `Authorize & Pay $${finalPayableTotal.toFixed(2)}`}
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </form>
            ) : (
              /* Checkout Success Confirmation */
              <div className="py-10 px-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-xl">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-extrabold font-display text-white">
                  Payment Authorized & Order Confirmed!
                </h3>
                <p className="text-xs text-neutral-300 max-w-md mx-auto leading-relaxed">
                  Your order <span className="font-mono text-emerald-400 font-bold">#{checkoutSuccess.id}</span> has been dispatched to fulfillment.
                  A cold-chain certified courier van is preparing for delivery.
                </p>

                {/* Quick Delivery Summary Box */}
                <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-xl max-w-md mx-auto text-left text-xs font-mono space-y-1 text-neutral-400">
                  <div className="flex justify-between">
                    <span>Payment Method:</span>
                    <span className="text-white uppercase font-bold">
                      {checkoutSuccess.paymentMethod || 'Card'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Charged:</span>
                    <span className="text-emerald-400 font-bold">
                      ${(checkoutSuccess.totalAmount ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between truncate">
                    <span>Destination:</span>
                    <span className="text-white truncate max-w-[200px]">
                      {checkoutSuccess.shippingAddress}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      handleOpenTracking(checkoutSuccess);
                    }}
                    className="w-full sm:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25"
                  >
                    <Navigation className="w-4 h-4 fill-black" />
                    <span>Track Live Delivery with GPS 🚚</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutSuccess(null);
                      setIsCheckoutOpen(false);
                      setActiveTab('orders');
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-medium"
                  >
                    View in Order History
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------- LIVE ORDER TRACKING MODAL ----------------- */}
      <LiveOrderTrackingModal
        order={activeTrackingOrder}
        isOpen={isTrackingModalOpen}
        onClose={() => {
          setIsTrackingModalOpen(false);
          setActiveTrackingOrder(null);
        }}
      />
    </div>
  );
};
