import { BadgeCheck, Heart, MapPin } from 'lucide-react';
import { useMarketplace } from '../store/MarketplaceContext';
import type { Product } from '../types/marketplace';
import { formatPrice } from '../utils/format';
import { ProductArtwork } from './ProductArtwork';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { getUserById, isFavourite, toggleFavourite, navigate } = useMarketplace();
  const seller = getUserById(product.sellerId);
  const saved = isFavourite(product.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-transform duration-200 hover:-translate-y-0.5 hover:border-line-strong">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        <button
          type="button"
          onClick={() => navigate('product', { productId: product.id })}
          className="block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          aria-label={`View details for ${product.title}`}
        >
          <ProductArtwork
            product={product}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavourite(product.id);
          }}
          aria-label={saved ? `Remove ${product.title} from favourites` : `Save ${product.title} to favourites`}
          className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-ink shadow-xs transition-colors hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 ${saved ? 'fill-rose-600 text-rose-600' : 'text-ink-secondary'}`}
          />
        </button>

        {product.availability !== 'active' && (
          <div className="absolute bottom-3 left-3 bg-ink/85 px-2.5 py-1 text-xs font-medium text-white rounded-md">
            {product.availability === 'sold' ? 'Sold' : 'Reserved'}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-ink-muted">
          <span className="truncate">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{product.condition}</span>
        </div>

        <button
          type="button"
          onClick={() => navigate('product', { productId: product.id })}
          className="mt-1.5 cursor-pointer text-left font-display text-base font-semibold leading-snug text-ink line-clamp-2 hover:text-brand transition-colors"
        >
          {product.title}
        </button>

        <div className="mt-2 font-mono text-base font-medium text-ink tabular-nums">
          {formatPrice(product.price)}
        </div>

        <div className="mt-3 flex flex-col gap-1 border-t border-line pt-3 text-xs text-ink-secondary">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            <span className="truncate">{product.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => seller && navigate('profile', { userId: seller.id })}
              className="truncate cursor-pointer hover:text-ink hover:underline"
            >
              {seller?.fullName ?? 'Local Seller'}
            </button>
            {seller?.isVerifiedDemo && (
              <span
                className="inline-flex shrink-0 items-center gap-0.5 text-brand"
                title="Mock verification indicator (demonstration only)"
              >
                <BadgeCheck className="h-3.5 w-3.5" />
                <span className="sr-only">Verified (demo)</span>
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('product', { productId: product.id })}
          className="mt-4 w-full cursor-pointer rounded-lg border border-line bg-canvas px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brand hover:bg-brand hover:text-white whitespace-nowrap"
        >
          View Details
        </button>
      </div>
    </article>
  );
}
