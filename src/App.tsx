import React from 'react';
import { X } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HerSpaceAIWidget } from './components/chatbot/HerSpaceAIWidget';
import { LocationModal } from './components/location/LocationModal';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { AuthPage } from './pages/AuthPage';
import { ProfileOrdersWishlistPage } from './pages/ProfileOrdersWishlistPage';
import { MembershipPage } from './pages/MembershipPage';
import { OffersPage } from './pages/OffersPage';
import { CommunityPage } from './pages/CommunityPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { DiscoveryBoxPage } from './pages/DiscoveryBoxPage';
import { TryOnStudioPage } from './pages/TryOnStudioPage';
import { WardrobePage } from './pages/WardrobePage';
import { FreebieStudioPage } from './pages/FreebieStudioPage';
import { ExperienceHubPage } from './pages/ExperienceHubPage';

const AppShell: React.FC = () => {
  const { route, toasts, dismissToast } = useStore();

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'category':
        return <CategoryPage key={route.slug} />;
      case 'catalog':
        return <CatalogPage />;
      case 'product':
        return <ProductDetailPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'cart':
        return <CartCheckoutPage />;
      case 'auth':
        return <AuthPage />;
      case 'profile':
        return <ProfileOrdersWishlistPage />;
      case 'membership':
        return <MembershipPage />;
      case 'offers':
        return <OffersPage />;
      case 'community':
        return <CommunityPage />;
      case 'discovery':
        return <DiscoveryBoxPage />;
      case 'tryon':
        return <TryOnStudioPage />;
      case 'wardrobe':
        return <WardrobePage />;
      case 'freebies':
        return <FreebieStudioPage />;
      case 'hub':
        return <ExperienceHubPage />;
      case 'admin':
        return <AdminDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF9] text-[#231C1E]">
      <Header />
      <main
        key={route.page === 'category' ? `cat-${route.slug}` : route.page}
        className="flex-1 animate-hero-rise"
      >
        {renderPage()}
      </main>
      <Footer />
      <HerSpaceAIWidget />
      <LocationModal />

      {/* Toast stack */}
      {toasts.length > 0 && (
        <div className="fixed top-24 right-5 z-50 space-y-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-3 text-xs font-medium border shadow-md flex items-center justify-between gap-3 ${
                t.tone === 'error'
                  ? 'bg-[#FDF5F7] border-[#B56576] text-[#6B243B]'
                  : t.tone === 'info'
                    ? 'bg-white border-[#E8E1DC] text-[#231C1E]'
                    : 'bg-[#231C1E] border-[#231C1E] text-white'
              }`}
            >
              <span>{t.message}</span>
              <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss notification">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
