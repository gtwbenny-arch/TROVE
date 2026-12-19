import {
  CheckCircle2,
  Edit3,
  MessageSquare,
  Plus,
  Store,
  Trash2,
} from 'lucide-react';
import { ProductArtwork } from '../components/ProductArtwork';
import { useMarketplace } from '../store/MarketplaceContext';
import type { ProductAvailability } from '../types/marketplace';
import { formatPrice, formatRelativeDate } from '../utils/format';

export function SellerDashboardPage() {
  const {
    state,
    currentUser,
    getUserById,
    getProductById,
    navigate,
    updateProduct,
    deleteProduct,
    switchDemoAccount,
  } = useMarketplace();

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Store className="mx-auto h-10 w-10 text-ink-muted" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">Seller Dashboard</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Sign in or switch to the demo seller account (David Okafor) to manage listings and inquiries.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => switchDemoAccount('seller')}
            className="cursor-pointer rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
          >
            Open Seller Demo (David)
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

  const myProducts = state.products.filter((p) => p.sellerId === currentUser.id);
  const activeCount = myProducts.filter((p) => p.availability === 'active').length;
  const soldCount = myProducts.filter((p) => p.availability === 'sold').length;
  const pendingOffers = state.offers.filter(
    (o) =>
      o.sellerId === currentUser.id &&
      (o.status === 'Pending' || o.status === 'Counteroffer Received'),
  );
  const myInquiries = state.conversations.filter((c) => c.sellerId === currentUser.id);
  const myTransactions = state.transactions
    .filter((t) => t.sellerId === currentUser.id)
    .slice(0, 4);

  const stats = [
    { label: 'Total listings', value: myProducts.length },
    { label: 'Active listings', value: activeCount },
    { label: 'Sold products', value: soldCount },
    { label: 'Pending negotiations', value: pendingOffers.length },
    { label: 'Total inquiries', value: myInquiries.length },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Seller Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Managing listings and buyer inquiries for {currentUser.fullName}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => switchDemoAccount('seller')}
            className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink whitespace-nowrap"
          >
            Load Sample Seller (David)
          </button>
          <button
            type="button"
            onClick={() => navigate('create-listing')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Add New Listing
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs text-ink-muted">{s.label}</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-ink tabular-nums">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Product Management */}
      <section className="mt-8 overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-ink">Your Listings</h2>
          <span className="text-xs text-ink-muted tabular-nums">{myProducts.length} items</span>
        </div>

        {myProducts.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Store className="mx-auto h-8 w-8 text-ink-muted" />
            <p className="mt-3 text-sm font-medium text-ink">You have no listings yet</p>
            <p className="mt-1 text-xs text-ink-secondary">
              Create your first listing to test buyer inquiries and price negotiations.
            </p>
            <button
              type="button"
              onClick={() => navigate('create-listing')}
              className="mt-4 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
            >
              Create First Listing
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs text-ink-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Availability</th>
                  <th className="px-4 py-3 font-medium">Views</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {myProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-canvas/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-14 shrink-0 overflow-hidden rounded-md border border-line bg-surface-muted">
                          <ProductArtwork product={p} />
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => navigate('product', { productId: p.id })}
                            className="block max-w-[240px] truncate cursor-pointer font-medium text-ink hover:text-brand"
                          >
                            {p.title}
                          </button>
                          <p className="text-xs text-ink-muted">
                            {p.category} · {p.condition}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-medium text-ink tabular-nums whitespace-nowrap">
                      {formatPrice(p.price)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={p.availability}
                        aria-label={`Availability for ${p.title}`}
                        onChange={(e) =>
                          updateProduct(p.id, {
                            availability: e.target.value as ProductAvailability,
                          })
                        }
                        className="cursor-pointer rounded-md border border-line bg-canvas px-2 py-1 text-xs font-medium text-ink"
                      >
                        <option value="active">Active</option>
                        <option value="reserved">Reserved</option>
                        <option value="sold">Sold</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-secondary tabular-nums">
                      {p.views}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {p.availability !== 'sold' && (
                          <button
                            type="button"
                            onClick={() => updateProduct(p.id, { availability: 'sold' })}
                            title="Mark as sold"
                            className="cursor-pointer rounded-md p-1.5 text-emerald-700 hover:bg-emerald-50"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate('edit-listing', { productId: p.id })}
                          title="Edit listing"
                          className="cursor-pointer rounded-md p-1.5 text-ink-secondary hover:bg-surface-muted hover:text-ink"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          title="Delete listing"
                          className="cursor-pointer rounded-md p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Bottom 2-Column Activity */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">Recent Inquiries</h2>
            <button
              type="button"
              onClick={() => navigate('messages')}
              className="cursor-pointer text-xs font-medium text-brand hover:underline"
            >
              Open inbox
            </button>
          </div>
          {myInquiries.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">No buyer inquiries yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-line">
              {myInquiries.slice(0, 4).map((c) => {
                const buyer = getUserById(c.buyerId);
                const prod = getProductById(c.productId);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigate('messages', { conversationId: c.id })}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left hover:opacity-80"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {buyer?.fullName ?? 'Buyer'}
                      </p>
                      <p className="truncate text-xs text-ink-muted">{prod?.title}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-muted tabular-nums">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {formatRelativeDate(c.updatedAt)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              Recent Transaction Activity
            </h2>
            <button
              type="button"
              onClick={() => navigate('transactions')}
              className="cursor-pointer text-xs font-medium text-brand hover:underline"
            >
              View all
            </button>
          </div>
          {myTransactions.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">No seller transactions recorded yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-line">
              {myTransactions.map((tx) => {
                const prod = getProductById(tx.productId);
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => navigate('transactions', { transactionId: tx.id })}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left hover:opacity-80"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {prod?.title ?? tx.reference}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {tx.reference} · {tx.status}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-medium text-ink tabular-nums">
                      {formatPrice(tx.agreedPrice)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
