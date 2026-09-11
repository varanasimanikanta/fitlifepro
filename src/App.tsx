import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { Navbar } from './components/layout/Navbar.tsx';
import { Sidebar } from './components/layout/Sidebar.tsx';
import { MobileBottomNav } from './components/layout/MobileBottomNav.tsx';
import { GlobalSearchModal } from './components/common/GlobalSearchModal.tsx';
import { OnboardingModal } from './views/OnboardingModal.tsx';
import { AuthModal } from './components/auth/AuthModal.tsx';
import { ThemeSelectorModal } from './components/common/ThemeSelectorModal.tsx';
import { LoginGate } from './components/auth/LoginGate.tsx';

// Single User Athlete Views
import { DashboardView } from './views/DashboardView.tsx';
import { WorkoutsView } from './views/WorkoutsView.tsx';
import { FoodsView } from './views/FoodsView.tsx';
import { RecipesView } from './views/RecipesView.tsx';
import { MealPlannerView } from './views/MealPlannerView.tsx';
import { WaterSleepView } from './views/WaterSleepView.tsx';
import { ScheduleView } from './views/ScheduleView.tsx';
import { ProgressView } from './views/ProgressView.tsx';
import { CalculatorsView } from './views/CalculatorsView.tsx';
import { StoreView } from './views/StoreView.tsx';
import { FreshMarketView } from './views/FreshMarketView.tsx';
import { FitAIView } from './views/FitAIView.tsx';
import { ProfileView } from './views/ProfileView.tsx';

const AppContent: React.FC = () => {
  const { user, profile, loading, isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  const handleOpenAuthModal = (mode?: 'signin' | 'signup') => {
    if (mode) setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  // Global hotkey for search (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectSearchResult = (type: string, id: string) => {
    if (type === 'workout' || type === 'exercise') {
      setCurrentView('workouts');
    } else if (type === 'food') {
      setCurrentView('foods');
    } else if (type === 'recipe') {
      setCurrentView('recipes');
    } else if (type === 'product') {
      setCurrentView('store');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-white p-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center animate-pulse mb-4">
          <span className="font-display font-extrabold text-lg tracking-wider">FL</span>
        </div>
        <h2 className="text-base font-bold font-display tracking-tight text-white mb-1">
          Loading FITLIFE PRO Platform
        </h2>
        <p className="text-xs text-neutral-400 font-mono">
          Syncing biometric telemetry, nutrition database, and workout modules...
        </p>
      </div>
    );
  }

  // Mandatory Login Gate when opening the website
  if (!isAuthenticated || !user) {
    return <LoginGate onSuccess={() => setCurrentView('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-emerald-500 selection:text-black">
      {/* Top Sticky Navbar */}
      <Navbar
        onOpenSidebar={() => setIsMobileSidebarOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        onSelectView={setCurrentView}
        currentView={currentView}
        onOpenAuthModal={handleOpenAuthModal}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
      />

      {/* Main Container: Sidebar + Content View */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Left Navigation Sidebar */}
        <Sidebar
          currentView={currentView}
          onSelectView={setCurrentView}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenOnboarding={() => setIsOnboardingOpen(true)}
          onOpenAuthModal={handleOpenAuthModal}
          onOpenThemeModal={() => setIsThemeModalOpen(true)}
        />

        {/* Dynamic Viewport Content (Responsive across Laptop, Tablet, Phone) */}
        <main className="flex-1 min-w-0 px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-8 overflow-x-hidden">
          {currentView === 'dashboard' && <DashboardView onNavigate={setCurrentView} />}
          {currentView === 'workouts' && <WorkoutsView />}
          {currentView === 'foods' && <FoodsView />}
          {currentView === 'recipes' && <RecipesView />}
          {currentView === 'meal-planner' && <MealPlannerView />}
          {currentView === 'water-sleep' && <WaterSleepView />}
          {currentView === 'schedule' && <ScheduleView />}
          {currentView === 'progress' && <ProgressView />}
          {currentView === 'calculators' && <CalculatorsView />}
          {currentView === 'store' && (
            <StoreView onOpenAuthModal={() => setIsAuthModalOpen(true)} />
          )}
          {currentView === 'fresh-market' && (
            <FreshMarketView
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
              onNavigateToStore={() => setCurrentView('store')}
            />
          )}
          {currentView === 'ai' && <FitAIView />}
          {currentView === 'profile' && (
            <ProfileView
              initialTab="profile"
              onNavigateToFreshMarket={() => setCurrentView('fresh-market')}
              onNavigateToStore={() => setCurrentView('store')}
            />
          )}
          {currentView === 'orders' && (
            <ProfileView
              initialTab="orders"
              onNavigateToFreshMarket={() => setCurrentView('fresh-market')}
              onNavigateToStore={() => setCurrentView('store')}
            />
          )}
          {currentView === 'admin' && <DashboardView onNavigate={setCurrentView} />}
        </main>
      </div>

      {/* Mobile Bottom Navigation Dock (Phones & Handhelds) */}
      <MobileBottomNav
        currentView={currentView}
        onSelectView={setCurrentView}
        onOpenMenu={() => setIsMobileSidebarOpen(true)}
      />

      {/* Global Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectItem={handleSelectSearchResult}
      />

      {/* Profile & Goal Customization Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Phone & Email Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      {/* Visual Theme Selector Modal */}
      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
