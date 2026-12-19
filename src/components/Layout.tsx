import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Handshake,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  User as UserIcon,
  X,
} from 'lucide-react';
import { CATEGORIES, DEMO_BUYER_ID, LOCATIONS } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type { PageRoute } from '../types/marketplace';
import { Avatar } from './Avatar';

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    route,
    navigate,
    globalSearch,
    setGlobalSearch,
    globalLocation,
    setGlobalLocation,
    unreadMessageCount,
    unreadNotificationCount,
    switchDemoAccount,
    logout,
    resetDemoData,
    toasts,
    dismissToast,
  } = useMarketplace();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [demoBannerVisible, setDemoBannerVisible] = useState(true);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('explore', { query: globalSearch, location: globalLocation });
    setMobileMenuOpen(false);
  };

  const go = (r: PageRoute, p = {}) => {
    navigate(r, p);
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  };

  const navItems: { label: string; route: PageRoute }[] = [
    { label: 'Explore', route: 'explore' },
    { label: 'Categories', route: 'categories' },
    { label: 'Negotiations', route: 'negotiations' },
    { label: 'Transactions', route: 'transactions' },
    { label: 'Safety', route: 'safety' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink overflow-x-clip">
      {demoBannerVisible && (
        <div className="border-b border-line bg-brand-soft text-xs text-brand">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
            <p className="truncate">
              <strong>Frontend demonstration:</strong> All listings, chats, offers, and transactions run locally via browser storage. No real payments or accounts.
            </p>
            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  switchDemoAccount(currentUser?.id === DEMO_BUYER_ID ? 'seller' : 'buyer')
                }
                className="hidden cursor-pointer font-semibold underline underline-offset-2 hover:text-brand-hover sm:inline whitespace-nowrap"
              >
                Switch to {currentUser?.id === DEMO_BUYER_ID ? 'Seller Demo' : 'Buyer Demo'}
              </button>
              <button
                type="button"
                onClick={() => setDemoBannerVisible(false)}
                aria-label="Dismiss demo notice"
                className="cursor-pointer rounded p-0.5 hover:bg-black/5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Header — clean single-row sticky bar on both desktop & mobile */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8">
          {/* Logo */}
          <button
            type="button"
            onClick={() => go('home')}
            className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap"
            aria-label="Trove homepage"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="28" height="28" rx="7" fill="#0F5132" />
              <path
                d="M7.5 9.5H20.5M14 9.5V20"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="19.5" cy="18.5" r="2.2" fill="#A7D7BE" />
            </svg>
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              Trove
            </span>
          </button>

          {/* Desktop Search + Location Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden flex-1 max-w-xl items-center overflow-hidden rounded-lg border border-line bg-canvas focus-within:border-brand focus-within:bg-surface md:flex"
          >
            <div className="flex flex-1 items-center pl-3">
              <Search className="h-4 w-4 shrink-0 text-ink-muted" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search cameras, laptops, chairs, bikes..."
                className="w-full bg-transparent px-2.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                aria-label="Search products"
              />
            </div>
            <div className="flex items-center border-l border-line px-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
              <select
                value={globalLocation}
                onChange={(e) => {
                  setGlobalLocation(e.target.value);
                  if (route === 'explore') {
                    navigate('explore', { query: globalSearch, location: e.target.value });
                  }
                }}
                aria-label="Filter by location"
                className="cursor-pointer bg-transparent py-2 pl-1 pr-2 text-xs font-medium text-ink-secondary focus:outline-none"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="cursor-pointer bg-surface-muted px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-brand hover:text-white whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {/* Desktop Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go('messages')}
              aria-label="Private messages"
              className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-surface-muted ${
                route === 'messages' ? 'bg-surface-muted text-brand' : 'text-ink-secondary'
              }`}
            >
              <MessageSquare className="h-5 w-5" />
              {unreadMessageCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                  {unreadMessageCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => go('notifications')}
              aria-label="Notifications"
              className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-surface-muted ${
                route === 'notifications' ? 'bg-surface-muted text-brand' : 'text-ink-secondary'
              }`}
            >
              <Bell className="h-5 w-5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {/* Account dropdown (desktop) */}
            <div className="relative hidden md:block" ref={accountRef}>
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-transparent px-1.5 transition-colors hover:border-line hover:bg-canvas"
                  aria-expanded={accountMenuOpen}
                >
                  <Avatar user={currentUser} size="sm" />
                  <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => go('login')}
                  className="cursor-pointer rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-surface-muted whitespace-nowrap"
                >
                  Sign In
                </button>
              )}

              {accountMenuOpen && currentUser && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
                  <div className="border-b border-line p-3">
                    <p className="font-medium text-sm text-ink truncate">{currentUser.fullName}</p>
                    <p className="text-xs text-ink-muted truncate">
                      @{currentUser.username} · {currentUser.role === 'both' ? 'Buyer & Seller' : currentUser.role === 'seller' ? 'Seller' : 'Buyer'}
                    </p>
                  </div>

                  <div className="border-b border-line p-1.5">
                    <button
                      type="button"
                      onClick={() => go('buyer-dashboard')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted"
                    >
                      <LayoutDashboard className="h-4 w-4 text-ink-muted" />
                      Buyer Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => go('seller-dashboard')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted"
                    >
                      <Store className="h-4 w-4 text-ink-muted" />
                      Seller Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => go('favourites')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted"
                    >
                      <Heart className="h-4 w-4 text-ink-muted" />
                      Favourites
                    </button>
                    <button
                      type="button"
                      onClick={() => go('negotiations')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted"
                    >
                      <Handshake className="h-4 w-4 text-ink-muted" />
                      Negotiation Centre
                    </button>
                    <button
                      type="button"
                      onClick={() => go('transactions')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted"
                    >
                      <ReceiptText className="h-4 w-4 text-ink-muted" />
                      Transaction History
                    </button>
                    <button
                      type="button"
                      onClick={() => go('profile', { userId: currentUser.id })}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted"
                    >
                      <UserIcon className="h-4 w-4 text-ink-muted" />
                      My Profile
                    </button>
                  </div>

                  <div className="border-b border-line p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        switchDemoAccount(currentUser.id === DEMO_BUYER_ID ? 'seller' : 'buyer');
                        setAccountMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-brand hover:bg-brand-soft"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Switch to {currentUser.id === DEMO_BUYER_ID ? 'Seller Demo (David)' : 'Buyer Demo (Maya)'}
                    </button>
                  </div>

                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => go('create-listing')}
              className="hidden cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-hover sm:inline-flex whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Sell an Item
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-ink hover:bg-surface-muted md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Category & Page Bar (non-sticky so sticky chrome stays slim) */}
      <div className="hidden border-b border-line bg-surface md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2.5 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-5 overflow-x-auto text-sm font-medium text-ink-secondary">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => go(item.route)}
                className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-ink ${
                  route === item.route
                    ? 'text-brand font-semibold underline decoration-2 underline-offset-8'
                    : ''
                }`}
              >
                {item.label}
              </button>
            ))}
            <span className="h-4 w-px bg-line shrink-0" aria-hidden="true" />
            {CATEGORIES.slice(0, 5).map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => go('explore', { category: cat.name })}
                className="cursor-pointer whitespace-nowrap shrink-0 text-xs text-ink-muted transition-colors hover:text-ink"
              >
                {cat.name}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-4 text-xs font-medium text-ink-secondary">
            <button
              type="button"
              onClick={() => go('buyer-dashboard')}
              className={`cursor-pointer whitespace-nowrap hover:text-ink ${
                route === 'buyer-dashboard' ? 'text-brand font-semibold' : ''
              }`}
            >
              Buyer Hub
            </button>
            <button
              type="button"
              onClick={() => go('seller-dashboard')}
              className={`cursor-pointer whitespace-nowrap hover:text-ink ${
                route === 'seller-dashboard' ? 'text-brand font-semibold' : ''
              }`}
            >
              Seller Hub
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Search Strip (non-sticky for <= 15% mobile sticky cap) */}
      <div className="border-b border-line bg-surface px-4 py-2.5 md:hidden">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="flex flex-1 items-center rounded-lg border border-line bg-canvas px-3">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search items..."
              className="w-full bg-transparent px-2 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white whitespace-nowrap"
          >
            Go
          </button>
        </form>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-b border-line bg-surface px-4 py-4 md:hidden">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => go('create-listing')}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Sell an Item
            </button>

            <div>
              <label htmlFor="mobile-loc" className="block text-xs font-medium text-ink-muted">
                Location
              </label>
              <select
                id="mobile-loc"
                value={globalLocation}
                onChange={(e) => setGlobalLocation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-1.5 border-t border-line pt-3 text-sm">
              {[
                { label: 'Home', route: 'home' as PageRoute },
                { label: 'Explore', route: 'explore' as PageRoute },
                { label: 'Categories', route: 'categories' as PageRoute },
                { label: 'Favourites', route: 'favourites' as PageRoute },
                { label: 'Messages', route: 'messages' as PageRoute },
                { label: 'Negotiations', route: 'negotiations' as PageRoute },
                { label: 'Transactions', route: 'transactions' as PageRoute },
                { label: 'Notifications', route: 'notifications' as PageRoute },
                { label: 'Buyer Hub', route: 'buyer-dashboard' as PageRoute },
                { label: 'Seller Hub', route: 'seller-dashboard' as PageRoute },
                { label: 'Safety Centre', route: 'safety' as PageRoute },
                { label: 'About Us', route: 'about' as PageRoute },
                { label: 'Contact Us', route: 'contact' as PageRoute },
              ].map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => go(item.route)}
                  className={`cursor-pointer rounded-lg px-3 py-2.5 text-left font-medium ${
                    route === item.route
                      ? 'bg-brand-soft text-brand'
                      : 'text-ink-secondary hover:bg-surface-muted'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="border-t border-line pt-3 space-y-2">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => go('profile', { userId: currentUser.id })}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-line p-2.5 text-left"
                  >
                    <Avatar user={currentUser} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{currentUser.fullName}</p>
                      <p className="truncate text-xs text-ink-muted">View & edit profile</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchDemoAccount(currentUser.id === DEMO_BUYER_ID ? 'seller' : 'buyer');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full cursor-pointer rounded-lg bg-brand-soft px-3 py-2.5 text-sm font-medium text-brand"
                  >
                    Switch to {currentUser.id === DEMO_BUYER_ID ? 'Seller Demo' : 'Buyer Demo'}
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full cursor-pointer rounded-lg border border-line px-3 py-2.5 text-sm font-medium text-red-700"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => go('login')}
                    className="cursor-pointer rounded-lg border border-line py-2.5 text-sm font-medium text-ink"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => go('signup')}
                    className="cursor-pointer rounded-lg bg-brand py-2.5 text-sm font-medium text-white"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="mt-16 border-t border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2">
                <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                  <rect width="28" height="28" rx="7" fill="#0F5132" />
                  <path d="M7.5 9.5H20.5M14 9.5V20" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="19.5" cy="18.5" r="2.2" fill="#A7D7BE" />
                </svg>
                <span className="font-display text-lg font-bold text-ink">Trove</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Direct peer-to-peer marketplace for discovering goods, negotiating privately, and arranging local handovers.
              </p>
              <p className="mt-3 flex items-start gap-1.5 text-xs text-ink-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-brand mt-0.5" />
                <span>Frontend-only prototype using mock data and localStorage.</span>
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink">Marketplace</h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                <li><button type="button" onClick={() => go('explore')} className="cursor-pointer hover:text-ink">Explore Products</button></li>
                <li><button type="button" onClick={() => go('categories')} className="cursor-pointer hover:text-ink">All Categories</button></li>
                <li><button type="button" onClick={() => go('create-listing')} className="cursor-pointer hover:text-ink">Sell an Item</button></li>
                <li><button type="button" onClick={() => go('favourites')} className="cursor-pointer hover:text-ink">Favourites</button></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink">Your Account</h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                <li><button type="button" onClick={() => go('buyer-dashboard')} className="cursor-pointer hover:text-ink">Buyer Dashboard</button></li>
                <li><button type="button" onClick={() => go('seller-dashboard')} className="cursor-pointer hover:text-ink">Seller Dashboard</button></li>
                <li><button type="button" onClick={() => go('messages')} className="cursor-pointer hover:text-ink">Private Messages</button></li>
                <li><button type="button" onClick={() => go('negotiations')} className="cursor-pointer hover:text-ink">Negotiation Centre</button></li>
                <li><button type="button" onClick={() => go('transactions')} className="cursor-pointer hover:text-ink">Transaction History</button></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink">Trust & Info</h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                <li><button type="button" onClick={() => go('safety')} className="cursor-pointer hover:text-ink">Safety Centre</button></li>
                <li><button type="button" onClick={() => go('about')} className="cursor-pointer hover:text-ink">About Us</button></li>
                <li><button type="button" onClick={() => go('contact')} className="cursor-pointer hover:text-ink">Contact Us</button></li>
                <li><button type="button" onClick={() => go('login')} className="cursor-pointer hover:text-ink">Demo Login / Sign Up</button></li>
                <li><button type="button" onClick={resetDemoData} className="cursor-pointer hover:text-red-700">Reset Demo Data</button></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Trove Marketplace. Frontend demonstration only.</p>
            <p>Payments and identity verification are not performed on this platform.</p>
          </div>
        </div>
      </footer>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-md ${
              t.tone === 'error'
                ? 'border-red-200 bg-red-50 text-red-900'
                : t.tone === 'info'
                  ? 'border-line bg-surface text-ink'
                  : 'border-emerald-200 bg-brand text-white'
            }`}
          >
            <span>{t.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
