import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { CATEGORIES, LOCATIONS } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type { CategoryName, ProductCondition } from '../types/marketplace';

type SortOption = 'recent' | 'price-asc' | 'price-desc';

export function ExplorePage() {
  const { state, params, globalSearch, setGlobalSearch, globalLocation, setGlobalLocation } =
    useMarketplace();

  const [query, setQuery] = useState(params.query ?? globalSearch);
  const [category, setCategory] = useState<CategoryName | 'All'>(params.category ?? 'All');
  const [location, setLocation] = useState<string>(params.location ?? globalLocation);
  const [condition, setCondition] = useState<ProductCondition | 'All'>('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    if (params.category !== undefined) setCategory(params.category);
    if (params.query !== undefined) setQuery(params.query);
    if (params.location !== undefined) setLocation(params.location);
  }, [params.category, params.query, params.location]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice.trim() ? Number(minPrice) : null;
    const max = maxPrice.trim() ? Number(maxPrice) : null;

    const list = state.products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (location !== 'All Locations' && p.location !== location) return false;
      if (condition !== 'All' && p.condition !== condition) return false;
      if (min !== null && Number.isFinite(min) && p.price < min) return false;
      if (max !== null && Number.isFinite(max) && p.price > max) return false;
      if (q) {
        const hay = `${p.title} ${p.description} ${p.category} ${p.location} ${(p.tags ?? []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort(
      (a, b) => new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime(),
    );
  }, [state.products, query, category, location, condition, minPrice, maxPrice, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setGlobalSearch('');
    setCategory('All');
    setLocation('All Locations');
    setGlobalLocation('All Locations');
    setCondition('All');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('recent');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            {category === 'All' ? 'Explore Products' : category}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'listing' : 'listings'}
            {location !== 'All Locations' ? ` in ${location}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-medium text-ink lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <label htmlFor="sort-select" className="sr-only">
            Sort products
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink focus:border-brand focus:outline-none"
          >
            <option value="recent">Sort: Recently listed</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}
        >
          <div className="space-y-6 rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Filters</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-brand hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div>
              <label htmlFor="explore-search" className="block text-xs font-medium text-ink-secondary">
                Keyword
              </label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                <input
                  id="explore-search"
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setGlobalSearch(e.target.value);
                  }}
                  placeholder="Search listings..."
                  className="w-full rounded-lg border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="explore-cat" className="block text-xs font-medium text-ink-secondary">
                Category
              </label>
              <select
                id="explore-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryName | 'All')}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="explore-loc" className="block text-xs font-medium text-ink-secondary">
                Location
              </label>
              <select
                id="explore-loc"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setGlobalLocation(e.target.value);
                }}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-ink-secondary">Condition</span>
              <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1">
                {(['All', 'New', 'Used'] as const).map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setCondition(cond)}
                    className={`cursor-pointer rounded-md py-1.5 text-xs font-medium transition-colors ${
                      condition === cond
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {cond}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-ink-secondary">Price range (USD)</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  aria-label="Minimum price"
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-sm text-ink tabular-nums focus:border-brand focus:bg-surface focus:outline-none"
                />
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  aria-label="Maximum price"
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-sm text-ink tabular-nums focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-line bg-surface px-6 py-16 text-center">
              <Search className="h-8 w-8 text-ink-muted" />
              <h2 className="mt-3 font-display text-lg font-semibold text-ink">
                No matching listings found
              </h2>
              <p className="mt-1 max-w-sm text-sm text-ink-secondary">
                Try broadening your keyword, removing a price limit, or selecting all locations.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
