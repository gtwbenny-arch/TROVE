import { useState } from 'react';
import { LayoutDashboard, MessageSquare } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useMarketplace } from '../store/MarketplaceContext';
import { formatPrice, formatRelativeDate } from '../utils/format';

export function BuyerDashboardPage() {
  const {
    state,
    currentUser,
    getProductById,
    getUserById,
    navigate,
    switchDemoAccount,
  } = useMarketplace();

  const [tab, setTab] = useState<'saved' | 'viewed' | 'offers' | 'transactions'>('saved');

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <LayoutDashboard className="mx-auto h-10 w-10 text-ink-muted" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">Buyer Dashboard</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Sign in or use the Buyer Demo Account (Maya Lin) to view saved items, offers, and transactions.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => switchDemoAccount('buyer')}
            className="cursor-pointer rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
          >
            Open Buyer Demo (Maya)
          </button>
          <button
            type="button"
            onClick={() => navigate('login')}
            className="cursor-pointer rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const savedProducts = (state.favouritesByUser[currentUser.id] ?? [])
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const viewedProducts = (state.recentlyViewedByUser[currentUser.id] ?? [])
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const activeChats = state.conversations.filter(
    (c) =>
      c.buyerId === currentUser.id && !c.deletedBy.includes(currentUser.id),
  );
  const myOffers = state.offers.filter((o) => o.buyerId === currentUser.id);
  const pendingOffers = myOffers.filter(
    (o) => o.status === 'Pending' || o.status === 'Counteroffer Received',
  );
  const acceptedOffers = myOffers.filter((o) => o.status === 'Accepted');
  const myTx = state.transactions.filter((t) => t.buyerId === currentUser.id);
  const activeTx = myTx.filter(
    (t) => t.status !== 'Completed' && t.status !== 'Cancelled',
  );
  const completedTx = myTx.filter((t) => t.status === 'Completed');

  const stats = [
    { label: 'Saved items', value: savedProducts.length },
    { label: 'Recently viewed', value: viewedProducts.length },
    { label: 'Active chats', value: activeChats.length },
    { label: 'Pending offers', value: pendingOffers.length },
    { label: 'Accepted offers', value: acceptedOffers.length },
    { label: 'Active / Done deals', value: `${activeTx.length} / ${completedTx.length}` },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Buyer Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Saved items, negotiation history, and transaction activity for {currentUser.fullName}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('explore')}
          className="cursor-pointer self-start rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover sm:self-auto"
        >
          Explore Products
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs text-ink-muted">{s.label}</p>
            <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-1.5 rounded-lg bg-surface-muted p-1 w-fit max-w-full overflow-x-auto">
        {[
          { id: 'saved' as const, label: `Saved (${savedProducts.length})` },
          { id: 'viewed' as const, label: `Recently Viewed (${viewedProducts.length})` },
          { id: 'offers' as const, label: `Offers (${myOffers.length})` },
          { id: 'transactions' as const, label: `Transactions (${myTx.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
              tab === t.id ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'saved' &&
          (savedProducts.length === 0 ? (
            <EmptyPanel text="No saved products yet." action={() => navigate('explore')} cta="Browse Listings" />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ))}

        {tab === 'viewed' &&
          (viewedProducts.length === 0 ? (
            <EmptyPanel text="No recently viewed products yet." action={() => navigate('explore')} cta="Browse Listings" />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {viewedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ))}

        {tab === 'offers' &&
          (myOffers.length === 0 ? (
            <EmptyPanel
              text="You have not sent any price offers yet."
              action={() => navigate('explore')}
              cta="Find an Item"
            />
          ) : (
            <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {myOffers.map((o) => {
                const prod = getProductById(o.productId);
                const seller = getUserById(o.sellerId);
                return (
                  <div
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{prod?.title ?? 'Listing'}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Seller: {seller?.fullName} · {o.status} · Updated{' '}
                        {formatRelativeDate(o.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                        {formatPrice(o.currentAmount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('messages', { conversationId: o.conversationId })}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Chat
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

        {tab === 'transactions' &&
          (myTx.length === 0 ? (
            <EmptyPanel
              text="No transaction records yet."
              action={() => navigate('negotiations')}
              cta="Open Negotiations"
            />
          ) : (
            <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {myTx.map((tx) => {
                const prod = getProductById(tx.productId);
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => navigate('transactions', { transactionId: tx.id })}
                    className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-4 p-4 text-left hover:bg-canvas"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{prod?.title ?? tx.reference}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {tx.reference} · {tx.status}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                      {formatPrice(tx.agreedPrice)}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
      </div>
    </div>
  );
}

function EmptyPanel({
  text,
  action,
  cta,
}: {
  text: string;
  action: () => void;
  cta: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
      <p className="text-sm text-ink-secondary">{text}</p>
      <button
        type="button"
        onClick={action}
        className="mt-4 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
      >
        {cta}
      </button>
    </div>
  );
}
