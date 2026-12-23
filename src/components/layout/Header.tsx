import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Heart, MapPin, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const Header: React.FC = () => {
  const { route, navigate, user, cart, wishlistIds, activeLocation, openLocationModal } = useStore();
  const [showPromo, setShowPromo] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [worldOpen, setWorldOpen] = useState(false);
  const worldRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (worldRef.current && !worldRef.current.contains(e.target as Node)) {
        setWorldOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const worldItems: { label: string; subtitle: string; action: () => void; active: boolean }[] = [
    {
      label: 'Discovery Box',
      subtitle: 'Try 5–8 minis before buying full size',
      action: () => navigate({ page: 'discovery' }),
      active: route.page === 'discovery',
    },
    {
      label: 'Virtual Try-On',
      subtitle: 'Interactive demo for shades & accessories',
      action: () => navigate({ page: 'tryon' }),
      active: route.page === 'tryon',
    },
    {
      label: 'Digital Wardrobe',
      subtitle: 'Organize pieces & plan weekly outfits',
      action: () => navigate({ page: 'wardrobe' }),
      active: route.page === 'wardrobe',
    },
    {
      label: 'Freebie Studio',
      subtitle: 'Unlock gifts with qualifying orders',
      action: () => navigate({ page: 'freebies' }),
      active: route.page === 'freebies',
    },
    {
      label: 'Style & Occasion Hub',
      subtitle: 'Style Match, Calendar & Beauty Shelf',
      action: () => navigate({ page: 'hub', tab: 'style-match' }),
      active: route.page === 'hub',
    },
    {
      label: 'Membership & Rewards',
      subtitle: 'Glow, Luxe & Elite points and perks',
      action: () => navigate({ page: 'membership' }),
      active: route.page === 'membership',
    },
  ];
  const worldActive = ['discovery', 'tryon', 'wardrobe', 'freebies', 'hub', 'membership'].includes(route.page);

  const navItems: { label: string; action: () => void; active: boolean }[] = [
    { label: 'Home', action: () => navigate({ page: 'home' }), active: route.page === 'home' },
    { label: 'Skincare', action: () => navigate({ page: 'category', slug: 'skincare' }), active: route.page === 'category' && route.slug === 'skincare' },
    { label: 'Makeup', action: () => navigate({ page: 'category', slug: 'makeup' }), active: route.page === 'category' && route.slug === 'makeup' },
    { label: 'Haircare', action: () => navigate({ page: 'category', slug: 'haircare' }), active: route.page === 'category' && route.slug === 'haircare' },
    { label: 'Fashion', action: () => navigate({ page: 'category', slug: 'fashion' }), active: route.page === 'category' && route.slug === 'fashion' },
    { label: 'Bath & Body', action: () => navigate({ page: 'category', slug: 'bath-body' }), active: route.page === 'category' && route.slug === 'bath-body' },
    { label: 'Offers', action: () => navigate({ page: 'offers' }), active: route.page === 'offers' },
    { label: 'Community', action: () => navigate({ page: 'community' }), active: route.page === 'community' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileOpen(false);
    navigate({ page: 'catalog', category: 'all', q });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FCFBF9]/95 backdrop-blur-md border-b border-[#E8E1DC]">
      {showPromo && (
        <div className="bg-[#6B243B] text-[#FCFBF9] h-9 px-4 flex items-center justify-center relative text-xs tracking-wide">
          <p className="truncate pr-6">
            Free delivery above ₹200 · First 3 orders get Free Delivery &amp; No GST · Code <span className="font-mono font-medium">HERSPACE10</span> for 10% off
          </p>
          <button
            type="button"
            onClick={() => setShowPromo(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-[#FCFBF9]/80 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="font-serif text-[26px] font-semibold tracking-tight text-[#231C1E] whitespace-nowrap shrink-0"
        >
          HerSpace
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium text-[#5C5053]" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
                item.active
                  ? 'text-[#6B243B] border-[#6B243B]'
                  : 'border-transparent hover:text-[#231C1E] hover:border-[#B78478]/60'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div ref={worldRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setWorldOpen((prev) => !prev)}
              aria-expanded={worldOpen}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
                worldActive
                  ? 'text-[#6B243B] border-[#6B243B]'
                  : 'border-transparent hover:text-[#231C1E] hover:border-[#B78478]/60'
              }`}
            >
              <span>Explore</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${worldOpen ? 'rotate-180' : ''}`} />
            </button>

            {worldOpen && (
              <div className="absolute right-0 top-full mt-3 w-72 bg-[#FCFBF9] border border-[#E8E1DC] shadow-xl rounded-xl py-2 z-50">
                <p className="px-4 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#B78478]">
                  HerSpace World
                </p>
                {worldItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      item.action();
                      setWorldOpen(false);
                    }}
                    className={`block w-full text-left px-4 py-2.5 transition-colors hover:bg-[#F4F0ED] ${
                      item.active ? 'bg-[#FDF5F7]' : ''
                    }`}
                  >
                    <span className={`block text-sm font-medium ${item.active ? 'text-[#6B243B]' : 'text-[#231C1E]'}`}>
                      {item.label}
                    </span>
                    <span className="block text-[11px] text-[#5C5053]">{item.subtitle}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Utility Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={openLocationModal}
            aria-label="Select delivery location"
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-full border border-[#E8E1DC] bg-[#FDF5F7]/70 hover:border-[#C8A97E] hover:bg-[#FDF5F7] text-left transition-colors max-w-[140px] sm:max-w-[175px]"
          >
            <MapPin className="w-3.5 h-3.5 text-[#6B243B] shrink-0" strokeWidth={1.9} />
            <span className="min-w-0 leading-tight">
              <span className="block text-[9px] uppercase tracking-wider text-[#8A7D80]">Deliver to</span>
              <span className="block text-[11px] font-semibold text-[#231C1E] truncate">
                {activeLocation
                  ? `${activeLocation.city || activeLocation.area}${activeLocation.postalCode ? ` ${activeLocation.postalCode}` : ''}`
                  : 'Select location'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search catalog"
            className="p-2.5 text-[#231C1E] hover:text-[#6B243B] transition-colors"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.7} />
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'wishlist' })}
            aria-label="Wishlist"
            className="relative p-2.5 text-[#231C1E] hover:text-[#6B243B] transition-colors"
          >
            <Heart
              className={`w-[18px] h-[18px] ${wishlistIds.length > 0 ? 'text-[#6B243B]' : ''}`}
              fill={wishlistIds.length > 0 ? 'currentColor' : 'none'}
              strokeWidth={1.7}
            />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#6B243B] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'cart' })}
            aria-label="Shopping bag"
            className="relative p-2.5 text-[#231C1E] hover:text-[#6B243B] transition-colors"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.7} />
            {cart.totalQuantity > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#6B243B] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {cart.totalQuantity}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate(user ? (user.role === 'ADMIN' ? { page: 'admin' } : { page: 'profile', tab: 'profile' }) : { page: 'auth', mode: 'login' })}
            aria-label={user ? 'Account' : 'Sign in'}
            className="hidden sm:inline-flex items-center gap-1.5 pl-2 pr-3 py-1.5 text-sm font-medium text-[#231C1E] hover:text-[#6B243B] transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.7} />
            <span>{user ? (user.role === 'ADMIN' ? 'Admin' : user.fullName.split(' ')[0]) : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="lg:hidden p-2.5 text-[#231C1E] hover:text-[#6B243B]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E8E1DC] bg-[#FCFBF9]">
          <form onSubmit={handleSearchSubmit} className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3">
            <Search className="w-4 h-4 text-[#5C5053] shrink-0" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search serums, matte lipstick, frizz elixir, pearl earrings..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-[#231C1E] placeholder-[#8A7D80] focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] transition-colors whitespace-nowrap shrink-0"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E8E1DC] bg-[#FCFBF9] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                item.action();
                setMobileOpen(false);
              }}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#231C1E] border-b border-[#E8E1DC]/60"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 pb-1">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#B78478] pb-1.5">
              HerSpace World
            </p>
            {worldItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  item.action();
                  setMobileOpen(false);
                }}
                className="block w-full text-left py-2 text-sm font-medium text-[#231C1E] border-b border-[#E8E1DC]/50"
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              navigate({ page: 'wishlist' });
              setMobileOpen(false);
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#231C1E] border-b border-[#E8E1DC]/50"
          >
            Wishlist ({wishlistIds.length})
          </button>
          <button
            type="button"
            onClick={() => {
              navigate(user ? { page: 'profile', tab: 'profile' } : { page: 'auth', mode: 'login' });
              setMobileOpen(false);
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#6B243B]"
          >
            {user ? `Account (${user.fullName})` : 'Sign In / Create Account'}
          </button>
        </div>
      )}
    </header>
  );
};
