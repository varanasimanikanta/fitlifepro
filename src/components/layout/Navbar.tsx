import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  ShoppingBag,
  Package,
  ShieldCheck,
  User as UserIcon,
  Flame,
  Menu,
  Sparkles,
  Carrot,
  Palette,
  LogIn,
  LogOut,
  Phone,
  Mail,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface NavbarProps {
  onOpenSearch?: () => void;
  onOpenCart?: () => void;
  cartCount?: number;
  onOpenNotifications?: () => void;
  unreadNotifications?: number;
  onToggleMobileSidebar?: () => void;
  onOpenSidebar?: () => void;
  onSelectView: (view: string) => void;
  currentView?: string;
  onOpenAuthModal?: (initialMode?: 'signin' | 'signup') => void;
  onOpenThemeModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch = () => {},
  onOpenCart = () => {},
  cartCount = 0,
  onOpenNotifications = () => {},
  unreadNotifications = 0,
  onToggleMobileSidebar,
  onOpenSidebar,
  onSelectView,
  currentView = 'dashboard',
  onOpenAuthModal = (_mode?: 'signin' | 'signup') => {},
  onOpenThemeModal = () => {},
}) => {
  const { user, profile, logout, isAuthenticated } = useAuth();
  const { currentThemeOption } = useTheme();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleMobileMenu = onOpenSidebar || onToggleMobileSidebar || (() => {});

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-neutral-950/85 backdrop-blur-md border-b border-neutral-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Drawer Trigger & Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={handleMobileMenu}
            className="md:hidden p-2 text-neutral-400 hover:text-white rounded-xl hover:bg-neutral-800/60 transition-colors touch-manipulation"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => onSelectView('dashboard')}
            className="flex items-center gap-2.5 group text-left focus:outline-none"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-neutral-900 border border-neutral-700/80 flex items-center justify-center shadow-md group-hover:border-emerald-500/60 transition-all shrink-0">
              <Flame className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-emerald-400 fill-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold tracking-tight text-white text-sm sm:text-base">
                  FITLIFE
                </span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  PRO
                </span>
              </div>
              <p className="hidden md:block text-[9px] font-mono text-neutral-400 uppercase tracking-wider">
                Human Performance Platform
              </p>
            </div>
          </button>
        </div>

        {/* Center: Global Search Bar Button (Desktop & Tablets) */}
        <button
          onClick={onOpenSearch}
          className="flex-1 max-w-md hidden sm:flex items-center justify-between px-3.5 py-1.5 bg-neutral-900/90 hover:bg-neutral-800/80 border border-neutral-800 rounded-xl text-xs text-neutral-400 hover:text-neutral-200 transition-all shadow-inner group"
        >
          <div className="flex items-center gap-2.5 truncate">
            <Search className="w-4 h-4 text-emerald-400 group-hover:text-emerald-300 shrink-0" />
            <span className="truncate">Search workouts, foods, recipes, metrics...</span>
          </div>
          <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-neutral-800 border border-neutral-700 text-neutral-300 rounded shrink-0">
            ⌘K
          </kbd>
        </button>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Mobile Search Icon Button */}
          <button
            onClick={onOpenSearch}
            className="sm:hidden p-2 text-neutral-300 hover:text-white hover:bg-neutral-800/80 rounded-xl transition-colors touch-manipulation"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Fresh Market Quick Launcher */}
          <button
            onClick={() => onSelectView('fresh-market')}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              currentView === 'fresh-market'
                ? 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20'
                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:bg-neutral-800'
            }`}
          >
            <Carrot className="w-3.5 h-3.5 text-emerald-400" />
            <span>Fresh Market</span>
          </button>

          {/* FitAI Quick Launcher */}
          <button
            onClick={() => onSelectView('ai')}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              currentView === 'ai'
                ? 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20'
                : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60 hover:bg-emerald-900/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="hidden md:inline">FitAI Assistant</span>
            <span className="md:hidden">FitAI</span>
          </button>

          {/* THEME SWITCHER BUTTON */}
          <button
            onClick={onOpenThemeModal}
            title={`Active Theme: ${currentThemeOption.name}. Click to change theme`}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 rounded-xl text-xs font-medium text-neutral-300 hover:text-white transition-all shadow-sm touch-manipulation"
          >
            <Palette className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="hidden md:inline text-[11px] font-semibold">Theme</span>
            <div
              className="w-2.5 h-2.5 rounded-full ring-1 ring-neutral-700 shadow shrink-0"
              style={{ backgroundColor: currentThemeOption.accentColor }}
            />
          </button>

          {/* Notification bell */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2 text-neutral-300 hover:text-white hover:bg-neutral-800/80 rounded-xl transition-colors touch-manipulation"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-neutral-950 animate-pulse" />
            )}
          </button>

          {/* My Orders Quick Launcher */}
          <button
            onClick={() => onSelectView('orders')}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              currentView === 'orders'
                ? 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20'
                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:bg-neutral-800'
            }`}
            title="My Orders & Live Delivery Tracking"
          >
            <Package className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">My Orders</span>
          </button>

          {/* Store Cart Trigger */}
          <button
            onClick={onOpenCart}
            className="relative p-2 text-neutral-300 hover:text-white hover:bg-neutral-800/80 rounded-xl transition-colors touch-manipulation"
            aria-label="Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-emerald-500 text-neutral-950 font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {/* AUTHENTICATION CONTROLS (LOGIN & SIGN OUT) */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              {/* Single Athlete Profile Pill */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(prev => !prev)}
                  className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 pr-2 sm:pr-2.5 py-1.5 bg-neutral-900/90 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 rounded-xl transition-colors text-left touch-manipulation"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {user?.fullName?.charAt(0) || 'A'}
                  </div>
                  <div className="hidden sm:block max-w-[100px] md:max-w-[130px] truncate">
                    <p className="text-xs font-semibold text-white leading-tight truncate">
                      {user?.fullName || 'Athlete'}
                    </p>
                    <p className="text-[10px] text-emerald-400 truncate font-mono">
                      {user?.phone ? user.phone : user?.email ? user.email.split('@')[0] : 'Signed In'}
                    </p>
                  </div>
                  <ChevronDown className="w-3 h-3 text-neutral-400 ml-0.5 shrink-0" />
                </button>

                {/* Dropdown User Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl shadow-black/80 py-2 z-50 animate-fade-in divide-y divide-neutral-800">
                    {/* User Info Header */}
                    <div className="px-4 py-3">
                      <p className="text-xs font-bold text-white">{user?.fullName || 'Athlete'}</p>
                      {user?.phone && (
                        <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 mt-1">
                          <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span className="font-mono">{user.phone}</span>
                        </div>
                      )}
                      {user?.email && (
                        <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 mt-0.5 truncate">
                          <Mail className="w-3 h-3 text-cyan-400 shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </div>
                      )}
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider rounded bg-neutral-800 text-emerald-400 border border-emerald-500/30">
                          Personal Athlete Account
                        </span>
                      </div>
                    </div>

                    {/* Menu Actions */}
                    <div className="py-1.5">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onSelectView('orders');
                        }}
                        className="w-full px-4 py-2.5 text-left text-xs font-semibold text-emerald-300 hover:bg-emerald-950/40 flex items-center justify-between transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Package className="w-4 h-4 text-emerald-400" />
                          <span>My Orders & Purchases</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                          Track
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onSelectView('profile');
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-neutral-200 hover:bg-neutral-800/80 flex items-center gap-2.5 transition-colors"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Athlete Profile & Biometrics</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          if (onOpenAuthModal) onOpenAuthModal('signin');
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-neutral-200 hover:bg-neutral-800/80 flex items-center gap-2.5 transition-colors"
                      >
                        <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Log In (Switch Member)</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          if (onOpenAuthModal) onOpenAuthModal('signup');
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-neutral-200 hover:bg-neutral-800/80 flex items-center gap-2.5 transition-colors"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Sign In (Register New Member)</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenThemeModal();
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-neutral-200 hover:bg-neutral-800/80 flex items-center gap-2.5 transition-colors"
                      >
                        <Palette className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Change Theme ({currentThemeOption.name})</span>
                      </button>
                    </div>

                    {/* Sign Out Option */}
                    <div className="py-1.5">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logout();
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-400 hover:bg-rose-950/20 flex items-center gap-2.5 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Log In & Sign In Shortcut Buttons in Header */}
              <button
                onClick={() => onOpenAuthModal && onOpenAuthModal('signin')}
                title="Log In / Switch Account"
                className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 hover:text-white rounded-xl text-xs font-semibold transition-all shadow-xs touch-manipulation"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span>Log In</span>
              </button>

              <button
                onClick={() => onOpenAuthModal && onOpenAuthModal('signup')}
                title="Sign In as New User"
                className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 hover:text-white rounded-xl text-xs font-semibold transition-all shadow-xs touch-manipulation"
              >
                <UserIcon className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sign In</span>
              </button>

              {/* Direct One-Click Sign Out Button in Header */}
              <button
                onClick={() => {
                  logout();
                }}
                title="Sign Out of FITLIFE PRO"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/30 hover:border-rose-500/50 rounded-xl text-xs font-bold transition-all shadow-xs touch-manipulation"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            /* Logged Out State: Prominent Log In & Sign In Options */
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuthModal && onOpenAuthModal('signin')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl transition-all shadow-md shadow-emerald-500/20 touch-manipulation"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Log In</span>
              </button>

              <button
                onClick={() => onOpenAuthModal && onOpenAuthModal('signup')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 hover:text-white font-bold text-xs rounded-xl transition-all touch-manipulation shadow-xs"
              >
                <UserIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sign In</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
