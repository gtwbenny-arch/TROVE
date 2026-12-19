import { useState } from 'react';
import {
  ArrowRight,
  Bike,
  Camera,
  Car,
  Home,
  Laptop,
  Package,
  Search,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sofa,
  Sparkles,
  Watch,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { CATEGORIES, HERO_IMAGE } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type { CategoryName } from '../types/marketplace';

const CATEGORY_ICON: Record<CategoryName, React.ComponentType<{ className?: string }>> = {
  Electronics: Camera,
  'Phones and Tablets': Smartphone,
  Computers: Laptop,
  Fashion: Shirt,
  'Home and Furniture': Sofa,
  Vehicles: Car,
  'Beauty and Personal Care': Sparkles,
  'Sports and Fitness': Bike,
  'Real Estate': Home,
  Accessories: Watch,
  'Other Products': Package,
};

export function HomePage() {
  const { state, navigate, setGlobalSearch, globalLocation } = useMarketplace();
  const [heroQuery, setHeroQuery] = useState('');

  const activeProducts = state.products.filter((p) => p.availability === 'active');
  const featured = activeProducts.filter((p) => p.featured).slice(0, 6);
  const recent = [...activeProducts]
    .sort((a, b) => new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime())
    .slice(0, 6);

  const countByCategory = (name: CategoryName) =>
    state.products.filter((p) => p.category === name && p.availability === 'active').length;

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalSearch(heroQuery);
    navigate('explore', { query: heroQuery, location: globalLocation });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-14">
          <div className="flex flex-col justify-center lg:col-span-6">
            <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl leading-[1.08]">
              Buy, sell, and negotiate directly with people nearby.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Trove connects individual buyers and sellers in one calm marketplace. Browse local listings, chat privately, agree on a fair price, and arrange collection directly.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center rounded-lg border border-line bg-canvas px-3.5 py-2.5 focus-within:border-brand focus-within:bg-surface">
                <Search className="h-4 w-4 shrink-0 text-ink-muted" />
                <input
                  type="search"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="What are you looking for?"
                  className="w-full bg-transparent px-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover whitespace-nowrap"
              >
                Search Listings
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-canvas whitespace-nowrap"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('create-listing')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-brand-soft whitespace-nowrap"
              >
                Start Selling
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-6 border-t border-line pt-6 text-sm">
              <div>
                <p className="font-mono text-xl font-semibold text-ink tabular-nums">
                  {activeProducts.length}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">Active listings</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-ink tabular-nums">
                  {CATEGORIES.length}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">Categories</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-ink tabular-nums">
                  {state.users.length}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">Demo members</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-line bg-surface-muted sm:h-96 lg:h-full lg:min-h-[420px]">
              <img
                src={HERO_IMAGE}
                alt="Curated peer-to-peer marketplace items including a laptop, mirrorless camera, leather bag, and studio headphones"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Browse by category
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Explore listings across eleven everyday marketplace categories.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="hidden cursor-pointer items-center gap-1 text-sm font-medium text-brand hover:underline sm:inline-flex whitespace-nowrap"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICON[cat.name];
            const count = countByCategory(cat.name);
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => navigate('explore', { category: cat.name })}
                className="group flex cursor-pointer flex-col items-start rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:border-brand hover:bg-brand-soft/40"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-canvas text-ink transition-colors group-hover:bg-brand group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-3 text-sm font-semibold leading-snug text-ink">
                  {cat.name}
                </span>
                <span className="mt-0.5 text-xs text-ink-muted tabular-nums">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Featured listings
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Well-kept items ready for private inquiry and direct offers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-brand hover:underline whitespace-nowrap"
            >
              See all
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Listed */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Recently listed
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Fresh items added by sellers across our sample communities.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-brand hover:underline whitespace-nowrap"
          >
            Explore catalog
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* How It Works & Trust & Safety */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              How Trove works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
              No hidden platform checkout or complicated intermediaries. Trade directly in three straightforward steps.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                num: '01.',
                title: 'Find a product',
                body: 'Search by keyword, category, condition, price range, or city. Save favourites and inspect seller details before reaching out.',
              },
              {
                num: '02.',
                title: 'Chat and negotiate privately',
                body: 'Ask questions about condition, send a price offer, and review counteroffers directly inside your private conversation inbox.',
              },
              {
                num: '03.',
                title: 'Agree directly with the seller',
                body: 'Record your agreed terms and coordinate payment and collection independently outside this frontend demonstration.',
              },
            ].map((step) => (
              <div key={step.num} className="border-t border-line pt-5">
                <span className="font-mono text-sm font-medium text-brand tabular-nums">
                  {step.num}
                </span>
                <h3 className="mt-2 font-display text-xl font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {step.body}
                </p>
              </div>
            ))}
          </div>

          {/* Trust & Safety Highlight */}
          <div className="mt-14 grid grid-cols-1 items-center gap-8 rounded-2xl border border-line bg-canvas p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-sm font-semibold text-brand">
                <ShieldCheck className="h-5 w-5" />
                <span>Trust and Safety</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-ink">
                Practical habits for safer peer-to-peer trading
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Inspect items thoroughly before paying, meet in well-lit public places, and never send advance deposits to unverified strangers. Note that in this frontend prototype, verification badges and transaction statuses are mock demonstrations only.
              </p>
              <button
                type="button"
                onClick={() => navigate('safety')}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap"
              >
                Visit Safety Centre
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
              {[
                { title: 'Meet publicly', text: 'Choose busy daytime spots such as cafés, libraries, or transit hubs.' },
                { title: 'Inspect first', text: 'Test electronics, battery health, serial numbers, and accessories on site.' },
                { title: 'Pay carefully', text: 'Avoid wire transfers or gift cards for items you have not seen in person.' },
                { title: 'Report red flags', text: 'Log suspicious listings or users directly inside the Safety Centre.' },
              ].map((tip) => (
                <div key={tip.title} className="border-t border-line pt-3">
                  <p className="text-sm font-semibold text-ink">{tip.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{tip.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
