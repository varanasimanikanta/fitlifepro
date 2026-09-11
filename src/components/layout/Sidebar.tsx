import React from 'react';
import {
  LayoutDashboard,
  Dumbbell,
  Apple,
  Carrot,
  UtensilsCrossed,
  CalendarDays,
  Droplets,
  Clock,
  LineChart,
  Calculator,
  ShoppingBag,
  Package,
  User,
  Sparkles,
  SlidersHorizontal,
  X,
  LogIn,
  LogOut,
  Palette,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

interface SidebarProps {
  currentView: string;
  onSelectView: (viewId: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenOnboarding: () => void;
  onOpenAuthModal?: (initialMode?: 'signin' | 'signup') => void;
  onOpenThemeModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  isOpenMobile,
  onCloseMobile,
  onOpenOnboarding,
  onOpenAuthModal = (_mode?: 'signin' | 'signup') => {},
  onOpenThemeModal = () => {},
}) => {
  const { logout, profile, user, isAuthenticated } = useAuth();

  // Structured athlete performance navigation categories
  const navigationSections = [
    {
      title: 'Training & Protocols',
      items: [
        { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, badge: null },
        { id: 'workouts', label: 'Workouts & Plans', icon: Dumbbell, badge: 'Live' },
        { id: 'schedule', label: 'Daily Periodization', icon: Clock, badge: null },
      ],
    },
    {
      title: 'Metabolic & Nutrition',
      items: [
        { id: 'fresh-market', label: 'Fresh Market & Grocery', icon: Carrot, badge: 'New' },
        { id: 'foods', label: 'Food Telemetry', icon: Apple, badge: 'Verified' },
        { id: 'meal-planner', label: 'Meal Architecture', icon: CalendarDays, badge: 'Daily' },
        { id: 'recipes', label: 'Performance Kitchen', icon: UtensilsCrossed, badge: null },
      ],
    },
    {
      title: 'Biometrics & Science',
      items: [
        { id: 'water-sleep', label: 'Circadian & Sleep', icon: Droplets, badge: null },
        { id: 'progress', label: 'Biometric Trajectory', icon: LineChart, badge: 'Streaks' },
        { id: 'calculators', label: 'Sports Calculators', icon: Calculator, badge: null },
      ],
    },
    {
      title: 'Intelligence & Gear',
      items: [
        { id: 'ai', label: 'FitAI Sports Science', icon: Sparkles, badge: 'AI' },
        { id: 'store', label: 'Performance Store', icon: ShoppingBag, badge: 'Gear' },
      ],
    },
    {
      title: 'User Profile & Purchases',
      items: [
        { id: 'orders', label: 'My Orders', icon: Package, badge: 'Track' },
        { id: 'profile', label: 'Athlete Profile', icon: User, badge: null },
      ],
    },
  ];

  const handleItemClick = (id: string) => {
    onSelectView(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Desktop & Tablet Persistent Sidebar (Slim on Tablet, Full on Laptop/Desktop) */}
      <aside className="hidden md:flex flex-col shrink-0 sticky top-16 h-[calc(100vh-4rem)] z-30 bg-neutral-950 border-r border-neutral-800/80 md:w-20 lg:w-64 transition-all duration-200 select-none">
        {/* Navigation list */}
        <div className="flex-1 py-4 px-2 lg:px-3 space-y-4 overflow-y-auto">
          {navigationSections.map(section => (
            <div key={section.title} className="space-y-1">
              <div className="hidden lg:block px-3 pb-1 text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-500">
                {section.title}
              </div>
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item.id)}
                    title={item.label}
                    className={`w-full flex md:flex-col lg:flex-row items-center md:justify-center lg:justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all group ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold shadow-xs'
                        : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900/80 border border-transparent'
                    }`}
                  >
                    <div className="flex md:flex-col lg:flex-row items-center gap-1.5 lg:gap-3">
                      <Icon
                        className={`w-5 h-5 lg:w-4 lg:h-4 shrink-0 transition-transform group-hover:scale-110 ${
                          isActive ? 'text-emerald-400' : 'text-neutral-500 group-hover:text-neutral-300'
                        }`}
                      />
                      <span className="text-[10px] md:text-[10px] lg:text-xs text-center lg:text-left leading-tight truncate">
                        {item.label}
                      </span>
                    </div>
                    {item.badge && (
                      <span
                        className={`hidden lg:inline-block text-[9px] px-1.5 py-0.5 rounded font-mono font-medium shrink-0 ${
                          isActive
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-neutral-800/80 text-neutral-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Quick Athlete Goal & Controls */}
        <div className="p-2 lg:p-3 border-t border-neutral-800/80 bg-neutral-900/40">
          {/* Laptop Expanded Target Card */}
          <div className="hidden lg:block bg-neutral-900/90 border border-neutral-800 rounded-xl p-3 mb-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-mono font-bold uppercase text-neutral-400 tracking-wider">
                Training Macro Target
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400">
                {profile?.fitnessLevel || 'Intermediate'}
              </span>
            </div>
            <p className="text-xs font-bold text-white mb-2 truncate">
              {profile?.fitnessGoal || 'Hypertrophy & Strength'}
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono text-neutral-300 bg-neutral-950/60 p-2 rounded-lg border border-neutral-850">
              <div>
                <span className="text-neutral-500 text-[9px] block">Energy</span>
                <strong>{profile?.dailyCaloriesTarget || 2500}</strong> kcal
              </div>
              <div>
                <span className="text-neutral-500 text-[9px] block">Protein</span>
                <strong>{profile?.dailyProteinTargetGrams || 160}</strong>g
              </div>
            </div>
            <button
              onClick={onOpenOnboarding}
              className="w-full mt-2.5 flex items-center justify-center gap-1.5 py-1.5 bg-neutral-850 hover:bg-neutral-800 text-neutral-300 text-xs font-medium rounded-lg transition-colors border border-neutral-800"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
              <span>Calibrate Targets</span>
            </button>
          </div>

          {/* Tablet Compact Goal Trigger */}
          <div className="flex lg:hidden flex-col items-center gap-1 mb-1">
            <button
              onClick={onOpenOnboarding}
              title="Calibrate Targets & Biometrics"
              className="w-full flex flex-col items-center justify-center p-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-neutral-300 hover:text-emerald-400 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-emerald-400 mb-0.5" />
              <span className="text-[9px] font-medium">Targets</span>
            </button>
          </div>

          {/* Laptop Theme & Auth Grid */}
          {isAuthenticated && user ? (
            <>
              <div className="hidden lg:grid grid-cols-2 gap-1.5 mb-2">
                <button
                  onClick={onOpenAuthModal}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-lg text-[11px] font-semibold text-emerald-300 hover:text-white transition-colors"
                >
                  <LogIn className="w-3 h-3" />
                  <span>Account</span>
                </button>
                <button
                  onClick={onOpenThemeModal}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-lg text-[11px] font-semibold text-neutral-300 hover:text-white transition-colors"
                >
                  <Palette className="w-3 h-3 text-cyan-400" />
                  <span>Theme</span>
                </button>
              </div>

              {/* Quick Log In & Sign In Switchers */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  onClick={() => onOpenAuthModal('signin')}
                  title="Switch Athlete Account"
                  className="flex items-center justify-center gap-1 py-1.5 px-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-lg text-[11px] font-semibold text-neutral-300 hover:text-white transition-colors"
                >
                  <LogIn className="w-3 h-3 text-emerald-400" />
                  <span className="hidden lg:inline">Log In</span>
                </button>
                <button
                  onClick={() => onOpenAuthModal('signup')}
                  title="Create New Profile"
                  className="flex items-center justify-center gap-1 py-1.5 px-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-lg text-[11px] font-semibold text-neutral-300 hover:text-white transition-colors"
                >
                  <User className="w-3 h-3 text-cyan-400" />
                  <span className="hidden lg:inline">Sign In</span>
                </button>
              </div>

              {/* Sign Out Button */}
              <button
                onClick={() => {
                  logout();
                }}
                title="Sign Out of FITLIFE PRO"
                className="w-full flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-xl transition-all shadow-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            </>
          ) : (
            /* Logged Out State */
            <div className="space-y-1.5">
              <button
                onClick={() => onOpenAuthModal('signin')}
                title="Log In to FITLIFE PRO"
                className="w-full flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-bold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-all shadow-md shadow-emerald-500/20"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Log In</span>
              </button>
              <button
                onClick={() => onOpenAuthModal('signup')}
                title="Sign In / Register"
                className="w-full flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-bold text-neutral-200 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl transition-all"
              >
                <User className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden lg:inline">Sign In</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer (Accessible on Phones when user taps Menu) */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full bg-neutral-950 border-r border-neutral-800 shadow-2xl flex flex-col">
            {/* Mobile Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-neutral-800/80 bg-neutral-900/40">
              <div>
                <span className="font-display font-black text-white text-base tracking-wider">
                  FITLIFE <span className="text-emerald-400">PRO</span>
                </span>
                <p className="text-[9px] font-mono text-neutral-400 uppercase tracking-wider">
                  Athlete Command Portal
                </p>
              </div>
              <button
                onClick={onCloseMobile}
                className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800/80 transition-colors touch-manipulation"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Drawer Navigation List */}
            <div className="flex-1 py-3 px-3 space-y-4 overflow-y-auto">
              {navigationSections.map(section => (
                <div key={section.title} className="space-y-1">
                  <div className="px-3 pb-1 text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-500">
                    {section.title}
                  </div>
                  {section.items.map(item => {
                    const Icon = item.icon;
                    const isActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleItemClick(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all touch-manipulation ${
                          isActive
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold'
                            : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-neutral-400'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded font-mono bg-neutral-800 text-neutral-300">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Mobile Drawer Bottom Actions */}
            <div className="p-4 border-t border-neutral-800/80 bg-neutral-900/60 pb-safe">
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  onClick={() => {
                    onCloseMobile();
                    onOpenThemeModal();
                  }}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs font-semibold text-neutral-200 touch-manipulation"
                >
                  <Palette className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Themes</span>
                </button>
                <button
                  onClick={() => {
                    onCloseMobile();
                    onOpenOnboarding();
                  }}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs font-semibold text-emerald-400 touch-manipulation"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Targets</span>
                </button>
              </div>

              {isAuthenticated && user ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        onCloseMobile();
                        onOpenAuthModal('signin');
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-emerald-400 bg-neutral-900 border border-neutral-800 rounded-xl transition-colors touch-manipulation"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Log In</span>
                    </button>
                    <button
                      onClick={() => {
                        onCloseMobile();
                        onOpenAuthModal('signup');
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-cyan-400 bg-neutral-900 border border-neutral-800 rounded-xl transition-colors touch-manipulation"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      onCloseMobile();
                      logout();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-xl transition-colors touch-manipulation"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      onCloseMobile();
                      onOpenAuthModal('signin');
                    }}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-all shadow-md shadow-emerald-500/20 touch-manipulation"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Log In</span>
                  </button>
                  <button
                    onClick={() => {
                      onCloseMobile();
                      onOpenAuthModal('signup');
                    }}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl transition-all touch-manipulation"
                  >
                    <User className="w-4 h-4 text-cyan-400" />
                    <span>Sign In</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
