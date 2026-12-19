import { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { useMarketplace } from '../store/MarketplaceContext';
import type { Product } from '../types/marketplace';
import { formatPrice } from '../utils/format';

interface OfferModalProps {
  product: Product;
  conversationId?: string;
  initialAmount?: number;
  mode?: 'new' | 'counter';
  offerId?: string;
  onClose: () => void;
  onSuccess?: (convId: string) => void;
}

export function OfferModal({
  product,
  conversationId,
  initialAmount,
  mode = 'new',
  offerId,
  onClose,
  onSuccess,
}: OfferModalProps) {
  const { sendOffer, respondToOffer } = useMarketplace();
  const suggested = initialAmount ?? Math.max(1, Math.round(product.price * 0.9));
  const [amount, setAmount] = useState(String(suggested));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter a valid positive amount.');
      return;
    }
    if (mode === 'counter' && offerId) {
      respondToOffer(offerId, 'counter', numeric, note);
      onClose();
      onSuccess?.(conversationId ?? '');
      return;
    }
    const created = sendOffer(product.id, numeric, note, conversationId);
    if (created) {
      onClose();
      onSuccess?.(created.conversationId);
    }
  };

  const quickOffers = [0.85, 0.9, 0.95].map((pct) => ({
    label: `${Math.round(pct * 100)}%`,
    value: Math.max(1, Math.round(product.price * pct)),
  }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="offer-modal-title" className="font-display text-xl font-semibold text-ink">
              {mode === 'counter' ? 'Send Counteroffer' : 'Make an Offer'}
            </h2>
            <p className="mt-1 text-sm text-ink-secondary line-clamp-1">{product.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="flex items-center justify-between border-y border-line py-3 text-sm">
            <span className="text-ink-secondary">Listed price</span>
            <span className="font-mono font-medium text-ink tabular-nums">
              {formatPrice(product.price)}
            </span>
          </div>

          <div>
            <label htmlFor="offer-amount" className="block text-sm font-medium text-ink">
              Your proposed price (USD)
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-ink-muted">
                $
              </span>
              <input
                id="offer-amount"
                type="number"
                min={1}
                step={1}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full rounded-lg border border-line bg-canvas py-2.5 pl-8 pr-4 font-mono text-base text-ink tabular-nums focus:border-brand focus:bg-surface focus:outline-none"
                required
              />
            </div>
            {error && <p className="mt-1 text-xs text-red-700">{error}</p>}

            {mode === 'new' && (
              <div className="mt-2.5 flex items-center gap-2">
                {quickOffers.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => setAmount(String(q.value))}
                    className="flex-1 cursor-pointer rounded-lg border border-line bg-canvas py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brand hover:text-brand tabular-nums"
                  >
                    {formatPrice(q.value)} ({q.label})
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="offer-note" className="block text-sm font-medium text-ink">
              Message to {mode === 'counter' ? 'other party' : 'seller'} (optional)
            </label>
            <textarea
              id="offer-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Ready for local pickup this weekend after inspection."
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none"
            />
          </div>

          <p className="text-xs text-ink-muted">
            Simulated frontend negotiation: offers are stored locally in your browser and sent through the demonstration messaging inbox.
          </p>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-brand px-5 py-2 text-sm font-medium text-white hover:bg-brand-hover whitespace-nowrap"
            >
              {mode === 'counter' ? 'Send Counteroffer' : 'Send Offer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface TransactionModalProps {
  product: Product;
  buyerId: string;
  sellerId: string;
  agreedPrice: number;
  offerId?: string;
  conversationId?: string;
  onClose: () => void;
  onCreated?: (txId: string) => void;
}

export function TransactionModal({
  product,
  buyerId,
  sellerId,
  agreedPrice,
  offerId,
  conversationId,
  onClose,
  onCreated,
}: TransactionModalProps) {
  const { createTransaction, getUserById } = useMarketplace();
  const buyer = getUserById(buyerId);
  const seller = getUserById(sellerId);
  const [paymentNotes, setPaymentNotes] = useState(
    'Direct bank transfer or cash agreed independently after item inspection.',
  );
  const [deliveryArrangement, setDeliveryArrangement] = useState(
    `Public meetup in ${product.location} (time to be confirmed in chat).`,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tx = createTransaction({
      productId: product.id,
      buyerId,
      sellerId,
      agreedPrice,
      offerId,
      conversationId,
      paymentNotes,
      deliveryArrangement,
    });
    onClose();
    onCreated?.(tx.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-line bg-surface p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="tx-modal-title" className="font-display text-xl font-semibold text-ink">
              Create Transaction Record
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Log the agreed P2P terms between buyer and seller locally.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <strong>Demonstration notice:</strong> No payment is processed on Trove. Buyers and sellers arrange payments independently outside this frontend prototype.
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-4 border-y border-line py-3 text-sm">
            <div>
              <span className="text-xs text-ink-muted">Item</span>
              <p className="font-medium text-ink line-clamp-1">{product.title}</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-ink-muted">Agreed Price</span>
              <p className="font-mono font-semibold text-ink tabular-nums">
                {formatPrice(agreedPrice)}
              </p>
            </div>
            <div>
              <span className="text-xs text-ink-muted">Buyer</span>
              <p className="text-ink">{buyer?.fullName ?? 'Buyer'}</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-ink-muted">Seller</span>
              <p className="text-ink">{seller?.fullName ?? 'Seller'}</p>
            </div>
          </div>

          <div>
            <label htmlFor="tx-payment" className="block text-sm font-medium text-ink">
              Payment arrangement notes
            </label>
            <textarea
              id="tx-payment"
              rows={2}
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="tx-delivery" className="block text-sm font-medium text-ink">
              Delivery or collection arrangement
            </label>
            <textarea
              id="tx-delivery"
              rows={2}
              value={deliveryArrangement}
              onChange={(e) => setDeliveryArrangement(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-brand px-5 py-2 text-sm font-medium text-white hover:bg-brand-hover whitespace-nowrap"
            >
              Record Agreement
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ReportModalProps {
  targetType: 'user' | 'product';
  targetId: string;
  targetLabel: string;
  onClose: () => void;
}

const REPORT_REASONS = [
  'Suspected scam or misleading listing',
  'Requesting unsafe off-platform deposit',
  'Prohibited or counterfeit item',
  'Harassment or inappropriate messages',
  'Inaccurate price or description',
];

export function ReportModal({
  targetType,
  targetId,
  targetLabel,
  onClose,
}: ReportModalProps) {
  const { submitReport } = useMarketplace();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport({ targetType, targetId, targetLabel, reason, details });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-red-700" />
            <h2 id="report-modal-title" className="font-display text-lg font-semibold text-ink">
              Report {targetType === 'user' ? 'User' : 'Listing'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-ink-secondary">
          Reporting: <span className="font-medium text-ink">{targetLabel}</span>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="report-reason" className="block text-sm font-medium text-ink">
              Reason
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="report-details" className="block text-sm font-medium text-ink">
              Details
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe what happened so this demonstration report can be reviewed locally."
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              required
            />
          </div>
          <p className="text-xs text-ink-muted">
            Simulated safety report: saved only to your local browser storage for demonstration.
          </p>
          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
