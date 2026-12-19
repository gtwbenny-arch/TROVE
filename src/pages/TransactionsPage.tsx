import { useState } from 'react';
import {
  AlertCircle,
  MessageSquare,
  ReceiptText,
  Save,
} from 'lucide-react';
import { ProductArtwork } from '../components/ProductArtwork';
import { TRANSACTION_STATUSES } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type { Transaction, TransactionStatus } from '../types/marketplace';
import { formatPrice, formatShortDate } from '../utils/format';

function statusTone(status: TransactionStatus): string {
  switch (status) {
    case 'Completed':
    case 'Payment Confirmed':
      return 'text-emerald-700';
    case 'Cancelled':
      return 'text-red-700';
    default:
      return 'text-amber-700';
  }
}

export function TransactionsPage() {
  const {
    state,
    currentUser,
    getProductById,
    getUserById,
    navigate,
    updateTransactionStatus,
    updateTransactionDetails,
    switchDemoAccount,
  } = useMarketplace();

  const [filterStatus, setFilterStatus] = useState<'All' | TransactionStatus>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [paymentNotes, setPaymentNotes] = useState('');
  const [deliveryArrangement, setDeliveryArrangement] = useState('');

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ReceiptText className="mx-auto h-10 w-10 text-ink-muted" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">
          Transaction History
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Sign in to inspect P2P transaction records and arrangement notes.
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

  const userTx = state.transactions
    .filter((t) => t.buyerId === currentUser.id || t.sellerId === currentUser.id)
    .filter((t) => (filterStatus === 'All' ? true : t.status === filterStatus))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const startEdit = (tx: Transaction) => {
    setEditingId(tx.id);
    setPaymentNotes(tx.paymentNotes);
    setDeliveryArrangement(tx.deliveryArrangement);
  };

  const saveEdit = (txId: string) => {
    updateTransactionDetails(txId, { paymentNotes, deliveryArrangement });
    setEditingId(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Transaction History
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Local P2P records tracking agreements, manual payment notes, and collection arrangements.
        </p>
      </div>

      {/* Mandatory Payment Disclaimer */}
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-semibold">No payments are processed on this platform</p>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-900">
            Buyers and sellers arrange payments independently outside this frontend demonstration. Selecting &ldquo;Payment Confirmed&rdquo; is a manual demonstration status only and does not represent verified payment clearing.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as 'All' | TransactionStatus)}
          aria-label="Filter transactions by status"
          className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {TRANSACTION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <span className="text-xs text-ink-muted tabular-nums">
          {userTx.length} {userTx.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      {userTx.length === 0 ? (
        <div className="mt-8 rounded-xl border border-line bg-surface px-6 py-16 text-center">
          <ReceiptText className="mx-auto h-8 w-8 text-ink-muted" />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink">
            No transactions recorded yet
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Once an offer is accepted in Private Messages or the Negotiation Centre, click &ldquo;Create Transaction Record&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => navigate('negotiations')}
            className="mt-5 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
          >
            Open Negotiation Centre
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {userTx.map((tx) => {
            const product = getProductById(tx.productId);
            const buyer = getUserById(tx.buyerId);
            const seller = getUserById(tx.sellerId);
            const isEditing = editingId === tx.id;

            return (
              <article
                key={tx.id}
                className="overflow-hidden rounded-xl border border-line bg-surface"
              >
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    {product && (
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: product.id })}
                        className="h-20 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-line bg-surface-muted"
                      >
                        <ProductArtwork product={product} />
                      </button>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span className="font-mono font-medium text-ink-secondary">
                          {tx.reference}
                        </span>
                        <span className="text-ink-muted">·</span>
                        <span className={`font-semibold ${statusTone(tx.status)}`}>
                          {tx.status}
                          {tx.status === 'Payment Confirmed' ? ' (manual demo)' : ''}
                        </span>
                        <span className="text-ink-muted">·</span>
                        <span className="text-ink-muted">{formatShortDate(tx.createdAt)}</span>
                      </div>
                      <h2 className="mt-1 font-display text-lg font-semibold text-ink">
                        {product?.title ?? 'Archived item'}
                      </h2>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Buyer: <strong className="font-medium text-ink">{buyer?.fullName}</strong> · Seller:{' '}
                        <strong className="font-medium text-ink">{seller?.fullName}</strong>
                      </p>
                      <p className="mt-2 font-mono text-lg font-semibold text-ink tabular-nums">
                        {formatPrice(tx.agreedPrice)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                    <div className="w-full sm:w-56">
                      <label
                        htmlFor={`tx-status-${tx.id}`}
                        className="sr-only"
                      >
                        Update status
                      </label>
                      <select
                        id={`tx-status-${tx.id}`}
                        value={tx.status}
                        onChange={(e) =>
                          updateTransactionStatus(tx.id, e.target.value as TransactionStatus)
                        }
                        className="w-full cursor-pointer rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink focus:border-brand focus:bg-surface focus:outline-none"
                      >
                        {TRANSACTION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s === 'Payment Confirmed'
                              ? 'Payment Confirmed (manual demo)'
                              : s}
                          </option>
                        ))}
                      </select>
                    </div>

                    {tx.conversationId && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate('messages', { conversationId: tx.conversationId })
                        }
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink hover:bg-surface-muted whitespace-nowrap"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Open Chat
                      </button>
                    )}
                  </div>
                </div>

                {/* Arrangement Notes */}
                <div className="grid grid-cols-1 gap-4 border-t border-line bg-canvas px-5 py-4 md:grid-cols-2">
                  {isEditing ? (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-ink-secondary">
                          Payment arrangement notes (arranged independently)
                        </label>
                        <textarea
                          rows={2}
                          value={paymentNotes}
                          onChange={(e) => setPaymentNotes(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-ink-secondary">
                          Delivery or collection arrangement
                        </label>
                        <textarea
                          rows={2}
                          value={deliveryArrangement}
                          onChange={(e) => setDeliveryArrangement(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink"
                        />
                      </div>
                      <div className="flex items-center gap-2 md:col-span-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(tx.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white"
                        >
                          <Save className="h-3.5 w-3.5" />
                          Save Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <p className="text-xs font-medium text-ink-muted">
                          Payment arrangement notes
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                          {tx.paymentNotes}
                        </p>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium text-ink-muted">
                            Delivery or collection arrangement
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                            {tx.deliveryArrangement}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => startEdit(tx)}
                          className="shrink-0 cursor-pointer text-xs font-medium text-brand hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* History log */}
                <div className="border-t border-line px-5 py-3">
                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-muted">
                    {tx.history.map((h, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5">
                        <strong className="font-medium text-ink">{h.status}</strong>
                        <span>({formatShortDate(h.at)})</span>
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
