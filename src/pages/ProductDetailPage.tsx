import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Flag,
  Handshake,
  Heart,
  MapPin,
  MessageSquare,
  Share2,
  Star,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { OfferModal, ReportModal } from '../components/Modals';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProductCard } from '../components/ProductCard';
import { useMarketplace } from '../store/MarketplaceContext';
import { formatPrice, formatShortDate } from '../utils/format';

export function ProductDetailPage() {
  const {
    state,
    params,
    currentUser,
    getProductById,
    getUserById,
    isFavourite,
    toggleFavourite,
    navigate,
    startOrOpenConversation,
    recordProductView,
    showToast,
  } = useMarketplace();

  const product = params.productId ? getProductById(params.productId) : undefined;
  const seller = product ? getUserById(product.sellerId) : undefined;
  const [selectedImage, setSelectedImage] = useState(0);
  const [offerOpen, setOfferOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    setSelectedImage(0);
    if (product?.id) {
      recordProductView(product.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Listing not found</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          This listing may have been removed or deleted locally.
        </p>
        <button
          type="button"
          onClick={() => navigate('explore')}
          className="mt-5 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
        >
          Back to Explore
        </button>
      </div>
    );
  }

  const saved = isFavourite(product.id);
  const isOwner = currentUser?.id === product.sellerId;
  const related = state.products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.featured))
    .slice(0, 3);

  const handleChat = () => {
    const convId = startOrOpenConversation(product.id);
    if (convId) navigate('messages', { conversationId: convId });
  };

  const handleShare = async () => {
    const shareText = `${product.title} — ${formatPrice(product.price)} on Trove`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast('Listing summary copied to clipboard.', 'info');
        return;
      }
    } catch {
      // fallback toast below
    }
    showToast(`Share ready: ${shareText}`, 'info');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-ink-muted">
        <button
          type="button"
          onClick={() => navigate('explore')}
          className="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Explore
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate('explore', { category: product.category })}
          className="cursor-pointer hover:text-ink"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink-secondary">{product.title}</span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface-muted aspect-[4/3]">
            <ProductArtwork product={product} imageIndex={selectedImage} />
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`h-20 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 ${
                    selectedImage === i ? 'border-brand' : 'border-transparent'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.title} view ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Description */}
          <div className="mt-8 border-t border-line pt-6">
            <h2 className="font-display text-xl font-semibold text-ink">Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-secondary sm:text-base">
              {product.description}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-ink-muted">Condition</dt>
                <dd className="mt-1 font-medium text-ink">{product.condition}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Category</dt>
                <dd className="mt-1 font-medium text-ink">{product.category}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Availability</dt>
                <dd className="mt-1 font-medium capitalize text-ink">{product.availability}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Views</dt>
                <dd className="mt-1 font-mono font-medium text-ink tabular-nums">
                  {product.views}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Sticky Purchase / Negotiation Module */}
        <div className="lg:col-span-5">
          <div className="space-y-6 rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-24">
            <div>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.condition}</span>
                {product.availability !== 'active' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium capitalize text-amber-700">
                      {product.availability}
                    </span>
                  </>
                )}
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
                {product.title}
              </h1>
              <p className="mt-3 font-mono text-3xl font-semibold text-ink tabular-nums">
                {formatPrice(product.price)}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                  {product.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-ink-muted" />
                  Listed {formatShortDate(product.listedAt)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 border-t border-line pt-5">
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => navigate('edit-listing', { productId: product.id })}
                  className="w-full cursor-pointer rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                  Edit Your Listing
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleChat}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Chat with Seller
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        navigate('login');
                        return;
                      }
                      setOfferOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-brand bg-brand-soft px-4 py-3 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
                  >
                    <Handshake className="h-4 w-4" />
                    Make an Offer
                  </button>
                </>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => toggleFavourite(product.id)}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                    saved
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-line bg-canvas text-ink hover:bg-surface-muted'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${saved ? 'fill-rose-600' : ''}`} />
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
              </div>
            </div>

            {/* Seller Card */}
            {seller && (
              <div className="border-t border-line pt-5">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('profile', { userId: seller.id })}
                    className="flex cursor-pointer items-center gap-3 text-left"
                  >
                    <Avatar user={seller} size="md" showOnline />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-ink hover:underline">
                          {seller.fullName}
                        </span>
                        {seller.isVerifiedDemo && (
                          <span
                            className="inline-flex items-center gap-0.5 text-xs text-brand"
                            title="Mock verification badge (demonstration only)"
                          >
                            <BadgeCheck className="h-4 w-4" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink-muted">
                        {seller.location} · Joined {formatShortDate(seller.createdAt)}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 text-sm font-medium text-ink tabular-nums">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {seller.rating.toFixed(1)}
                    <span className="text-xs font-normal text-ink-muted">
                      ({seller.reviewCount})
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-xs text-ink-muted">
                  Seller verification and ratings shown here are sample data for demonstration. Arrange payment independently after inspecting the item.
                </p>
                {!isOwner && (
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-red-700"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Report this listing
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-line pt-12">
          <h2 className="font-display text-2xl font-bold text-ink">Related listings</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {offerOpen && (
        <OfferModal
          product={product}
          onClose={() => setOfferOpen(false)}
          onSuccess={(convId) => navigate('messages', { conversationId: convId })}
        />
      )}

      {reportOpen && (
        <ReportModal
          targetType="product"
          targetId={product.id}
          targetLabel={product.title}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  );
}
