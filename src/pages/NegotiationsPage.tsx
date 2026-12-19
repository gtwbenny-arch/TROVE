import { useMemo, useState } from 'react';
import {
  Check,
  Handshake,
  MessageSquare,
  ReceiptText,
  X,
} from 'lucide-react';
import { OfferModal, TransactionModal } from '../components/Modals';
import { ProductArtwork } from '../components/ProductArtwork';
import { useMarketplace } from '../store/MarketplaceContext';
import type { Offer, OfferStatus } from '../types/marketplace';
import { formatPrice, formatRelativeDate } from '../utils/format';

export function NegotiationsPage() {
  const {
    state,
    currentUser,
    getProductById,
    getUserById,
    navigate,
    respondToOffer,
    switchDemoAccount,
  } = useMarketplace();

  const [statusFilter, setStatusFilter] = useState<'All' | OfferStatus>('All');
  const [counterOffer, setCounterOffer] = useState<Offer | null>(null);
  const [txOffer, setTxOffer] = useState<Offer | null>(null);

  const offers = useMemo(() => {
    if (!currentUser) return [];
    return state.offers
      .filter((o) => o.buyerId === currentUser.id || o.sellerId === currentUser.id)
      .filter((o) => (statusFilter === 'All' ? true : o.status === statusFilter))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [state.offers, currentUser, statusFilter]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Handshake className="mx-auto h-10 w-10 text-ink-muted" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">
          Negotiation Centre
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Sign in to review pending offers, counteroffers, and negotiation history.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="cursor-pointer rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchDemoAccount('buyer')}
            className="cursor-pointer rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink"
          >
            Use Demo Account
          </button>
        </div>
      </div>
    );
  }

  const statuses: ('All' | OfferStatus)[] = [
    'All',
    'Pending',
    'Counteroffer Received',
    'Accepted',
    'Rejected',
  ];

  const existingTx = (offerId: string) =>
    state.transactions.find((t) => t.offerId === offerId);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Negotiation Centre
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Manage incoming and outgoing price offers, counteroffers, and negotiation histories for {currentUser.fullName}.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5 rounded-lg bg-surface-muted p-1 w-fit max-w-full overflow-x-auto">
        {statuses.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              statusFilter === st
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {offers.length === 0 ? (
        <div className="mt-8 rounded-xl border border-line bg-surface px-6 py-16 text-center">
          <Handshake className="mx-auto h-8 w-8 text-ink-muted" />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink">
            No negotiations in this view
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Explore listings and select "Make an Offer" to start a negotiation.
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
        <div className="mt-6 space-y-5">
          {offers.map((offer) => {
            const product = getProductById(offer.productId);
            if (!product) return null;
            const buyer = getUserById(offer.buyerId);
            const seller = getUserById(offer.sellerId);
            const isSeller = currentUser.id === offer.sellerId;
            const canRespond =
              (offer.status === 'Pending' || offer.status === 'Counteroffer Received') &&
              offer.lastSenderId !== currentUser.id;
            const tx = existingTx(offer.id);

            return (
              <div
                key={offer.id}
                className="overflow-hidden rounded-xl border border-line bg-surface"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: product.id })}
                      className="h-20 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-line bg-surface-muted"
                    >
                      <ProductArtwork product={product} />
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span
                          className={`font-semibold ${
                            offer.status === 'Accepted'
                              ? 'text-emerald-700'
                              : offer.status === 'Rejected'
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {offer.status}
                        </span>
                        <span className="text-ink-muted">·</span>
                        <span className="text-ink-muted">
                          {isSeller
                            ? `Buyer: ${buyer?.fullName ?? 'Member'}`
                            : `Seller: ${seller?.fullName ?? 'Member'}`}
                        </span>
                        <span className="text-ink-muted">·</span>
                        <span className="text-ink-muted tabular-nums">
                          Updated {formatRelativeDate(offer.updatedAt)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: product.id })}
                        className="mt-1 cursor-pointer text-left font-display text-lg font-semibold text-ink hover:text-brand"
                      >
                        {product.title}
                      </button>
                      <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                        <span className="font-mono font-semibold text-ink tabular-nums">
                          Offer: {formatPrice(offer.currentAmount)}
                        </span>
                        <span className="font-mono text-xs text-ink-muted line-through tabular-nums">
                          List: {formatPrice(offer.originalPrice)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {canRespond && (
                      <>
                        <button
                          type="button"
                          onClick={() => respondToOffer(offer.id, 'accept')}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-3 py-2 text-xs font-medium text-white hover:bg-brand-hover"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => setCounterOffer(offer)}
                          className="cursor-pointer rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink hover:bg-surface-muted"
                        >
                          Counteroffer
                        </button>
                        <button
                          type="button"
                          onClick={() => respondToOffer(offer.id, 'reject')}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    )}

                    {offer.status === 'Accepted' &&
                      (tx ? (
                        <button
                          type="button"
                          onClick={() => navigate('transactions', { transactionId: tx.id })}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-brand bg-brand-soft px-3 py-2 text-xs font-medium text-brand"
                        >
                          <ReceiptText className="h-3.5 w-3.5" />
                          View Transaction
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setTxOffer(offer)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-ink px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                        >
                          <ReceiptText className="h-3.5 w-3.5" />
                          Create Transaction
                        </button>
                      ))}

                    <button
                      type="button"
                      onClick={() =>
                        navigate('messages', { conversationId: offer.conversationId })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink hover:bg-surface-muted"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Open Chat
                    </button>
                  </div>
                </div>

                {/* History Timeline */}
                <div className="border-t border-line bg-canvas px-5 py-3.5">
                  <p className="text-xs font-medium text-ink-muted">Negotiation history</p>
                  <div className="mt-2 space-y-2">
                    {offer.history.map((entry) => {
                      const sender = getUserById(entry.senderId);
                      return (
                        <div
                          key={entry.id}
                          className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
                        >
                          <div className="text-ink-secondary">
                            <span className="font-medium text-ink">
                              {sender?.fullName ?? 'Member'}
                            </span>{' '}
                            <span className="font-mono font-medium text-ink tabular-nums">
                              {formatPrice(entry.amount)}
                            </span>{' '}
                            <span>({entry.status})</span>
                            {entry.note && <span className="text-ink-muted"> — {entry.note}</span>}
                          </div>
                          <span className="text-ink-muted tabular-nums">
                            {formatRelativeDate(entry.createdAt)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {counterOffer && getProductById(counterOffer.productId) && (
        <OfferModal
          product={getProductById(counterOffer.productId)!}
          conversationId={counterOffer.conversationId}
          mode="counter"
          offerId={counterOffer.id}
          initialAmount={Math.round(
            (counterOffer.currentAmount + getProductById(counterOffer.productId)!.price) / 2,
          )}
          onClose={() => setCounterOffer(null)}
        />
      )}

      {txOffer && getProductById(txOffer.productId) && (
        <TransactionModal
          product={getProductById(txOffer.productId)!}
          buyerId={txOffer.buyerId}
          sellerId={txOffer.sellerId}
          agreedPrice={txOffer.currentAmount}
          offerId={txOffer.id}
          conversationId={txOffer.conversationId}
          onClose={() => setTxOffer(null)}
          onCreated={(id) => navigate('transactions', { transactionId: id })}
        />
      )}
    </div>
  );
}
