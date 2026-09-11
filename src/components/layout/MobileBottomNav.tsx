import React from 'react';
import {
  LayoutDashboard,
  Dumbbell,
  Apple,
  Sparkles,
  Package,
  Grid,
} from 'lucide-react';

interface MobileBottomNavProps {
  currentView: string;
  onSelectView: (view: string) => void;
  onOpenMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onSelectView,
  onOpenMenu,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workouts', label: 'Workouts', icon: Dumbbell },
    { id: 'foods', label: 'Nutrition', icon: Apple },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'ai', label: 'FitAI', icon: Sparkles },
  ];

  return (
    <nav
      id="mobile-bottom-dock"
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/95 backdrop-blur-xl border-t border-neutral-800/80 px-2 py-1.5 pb-safe shadow-2xl shadow-black"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all relative touch-manipulation min-h-[48px] ${
                isActive
                  ? 'text-emerald-400 font-bold'
                  : 'text-neutral-400 hover:text-neutral-200 font-medium'
              }`}
            >
              <div
                className={`p-1 rounded-lg transition-transform ${
                  isActive ? 'scale-110 bg-emerald-500/15' : ''
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-400' : 'text-neutral-400'}`} />
              </div>
              <span className="text-[10px] leading-tight tracking-tight mt-0.5">
                {item.label}
              </span>
              {isActive && (
                <div className="w-1 h-1 rounded-full bg-emerald-400 mt-0.5 shadow-sm shadow-emerald-400" />
              )}
            </button>
          );
        })}

        {/* More / Menu Drawer trigger */}
        <button
          onClick={onOpenMenu}
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-xl text-neutral-400 hover:text-neutral-200 transition-all touch-manipulation min-h-[48px]"
          aria-label="Open Full Navigation Menu"
        >
          <div className="p-1 rounded-lg">
            <Grid className="w-5 h-5 text-neutral-400" />
          </div>
          <span className="text-[10px] leading-tight tracking-tight mt-0.5 font-medium">
            More
          </span>
        </button>
      </div>
    </nav>
  );
};
