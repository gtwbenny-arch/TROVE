import {
  ArrowRight,
  Bike,
  Camera,
  Car,
  Home,
  Laptop,
  Package,
  Shirt,
  Smartphone,
  Sofa,
  Sparkles,
  Watch,
} from 'lucide-react';
import { CATEGORIES } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type { CategoryName } from '../types/marketplace';

const ICON_MAP: Record<CategoryName, React.ComponentType<{ className?: string }>> = {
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

export function CategoriesPage() {
  const { state, navigate } = useMarketplace();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          All Categories
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-secondary sm:text-base">
          Browse peer-to-peer listings organized across eleven categories. Select any category to filter the marketplace catalog.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const Icon = ICON_MAP[cat.name];
          const items = state.products.filter((p) => p.category === cat.name);
          const activeCount = items.filter((p) => p.availability === 'active').length;
          return (
            <button
              key={cat.name}
              type="button"
              onClick={() => navigate('explore', { category: cat.name })}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-line bg-surface p-6 text-left transition-colors hover:border-brand"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-canvas text-ink transition-colors group-hover:bg-brand group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">
                    {activeCount} active
                  </span>
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold text-ink">
                  {cat.name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {cat.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                Browse {cat.name}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
