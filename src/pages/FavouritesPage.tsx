import { Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useMarketplace } from '../store/MarketplaceContext';

export function FavouritesPage() {
  const { state, currentUser, getProductById, navigate } = useMarketplace();

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Heart className="mx-auto h-10 w-10 text-ink-muted" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">Favourites</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Sign in to view and manage products you have saved.
        </p>
        <button
          type="button"
          onClick={() => navigate('login')}
          className="mt-5 cursor-pointer rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
        >
          Sign In
        </button>
      </div>
    );
  }

  const saved = (state.favouritesByUser[currentUser.id] ?? [])
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-bold text-ink">Saved Favourites</h1>
        <p className="mt-1 text-sm text-ink-secondary tabular-nums">
          {saved.length} saved {saved.length === 1 ? 'listing' : 'listings'}
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="mt-8 rounded-xl border border-line bg-surface px-6 py-16 text-center">
          <Heart className="mx-auto h-8 w-8 text-ink-muted" />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink">
            No saved items yet
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Click the heart icon on any listing to keep track of it here.
          </p>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="mt-5 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
          >
            Explore Products
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
