import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useMarketplace } from '../store/MarketplaceContext';
import { formatRelativeDate } from '../utils/format';

export function SafetyPage() {
  const { state, submitReport } = useMarketplace();
  const [targetType, setTargetType] = useState<'product' | 'user'>('product');
  const [targetId, setTargetId] = useState(state.products[0]?.id ?? '');
  const [reason, setReason] = useState('Suspected scam or misleading listing');
  const [details, setDetails] = useState('');

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const label =
      targetType === 'product'
        ? state.products.find((p) => p.id === targetId)?.title ?? 'Listing'
        : state.users.find((u) => u.id === targetId)?.fullName ?? 'User';
    submitReport({
      targetType,
      targetId,
      targetLabel: label,
      reason,
      details,
    });
    setDetails('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-brand">
          <ShieldCheck className="h-5 w-5" />
          <span>Trust and Safety Centre</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Practical guidelines for safer P2P trading
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          Peer-to-peer marketplaces work best when both buyers and sellers follow clear inspection, communication, and payment habits.
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <strong>Important prototype disclosure:</strong> In this frontend-only demonstration, Trove does not independently verify seller identities, inspect items, process payments, or guarantee transactions.
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Buyer Safety Guidelines</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
            {[
              'Meet in busy, well-lit public places during daylight hours.',
              'Never send advance deposits, wire transfers, or gift cards before seeing the item.',
              'Bring a friend when purchasing high-value electronics, bikes, or vehicles.',
              'Confirm receipts, serial numbers, and unlocked status on phones before paying.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Seller Safety Guidelines</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
            {[
              'Do not share your home address for small portable items; choose a public pickup point.',
              'Verify cash or cleared bank transfer directly inside your own banking app, not via screenshots.',
              'Keep all pre-sale questions and price negotiations documented inside the chat thread.',
              'Be cautious of buyers offering overpayment or asking you to ship via third-party couriers.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-surface p-6">
          <div className="flex items-center gap-2 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="font-display text-xl font-semibold text-ink">Common Scam Warnings</h2>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-ink-secondary">
            <li>• Unrealistically low prices on flagship phones, laptops, or cameras.</li>
            <li>• Urgency tactics demanding payment immediately to &ldquo;hold&rdquo; an item.</li>
            <li>• Fake escrow emails or spoofed payment confirmation screenshots.</li>
            <li>• Requests for two-factor verification codes or personal ID documents.</li>
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-surface p-6">
          <div className="flex items-center gap-2 text-brand">
            <Wallet className="h-5 w-5" />
            <h2 className="font-display text-xl font-semibold text-ink">
              Safe Payment & Inspection
            </h2>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-ink-secondary">
            <li className="flex items-start gap-2">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
              <span>Test cameras, ports, speakers, zippers, and brakes thoroughly before agreeing to buy.</span>
            </li>
            <li className="flex items-start gap-2">
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
              <span>Use face-to-face cash or instant verifiable bank transfers only after inspection.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
              <span>For high-value items, consider meeting at a local police exchange zone if available.</span>
            </li>
          </ul>
        </section>
      </div>

      {/* Simulated Report Form */}
      <section className="mt-10 grid grid-cols-1 gap-8 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-2 text-red-700">
            <ShieldAlert className="h-5 w-5" />
            <h2 className="font-display text-xl font-semibold text-ink">
              Report suspicious user or listing
            </h2>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            Simulated reporting interface — submissions are logged only in browser localStorage.
          </p>

          <form onSubmit={handleReportSubmit} className="mt-5 space-y-4">
            <div className="inline-flex gap-1 rounded-lg bg-surface-muted p-1">
              {(['product', 'user'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTargetType(t);
                    setTargetId(
                      t === 'product'
                        ? state.products[0]?.id ?? ''
                        : state.users[0]?.id ?? '',
                    );
                  }}
                  className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium capitalize ${
                    targetType === t ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
                  }`}
                >
                  Report {t}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">
                Select {targetType === 'product' ? 'listing' : 'user'}
              </label>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                {targetType === 'product'
                  ? state.products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))
                  : state.users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} (@{u.username})
                      </option>
                    ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
              >
                <option>Suspected scam or misleading listing</option>
                <option>Requesting unsafe advance deposit</option>
                <option>Counterfeit or prohibited item</option>
                <option>Harassment or abusive messages</option>
                <option>Inaccurate price or condition</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">Details</label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Provide details to help demonstrate the reporting workflow."
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
                required
              />
            </div>

            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
            >
              Submit Safety Report
            </button>
          </form>
        </div>

        <div className="border-t border-line pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <h3 className="text-sm font-semibold text-ink">Recent local reports</h3>
          {state.reports.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              No reports submitted yet in this browser session.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-line">
              {state.reports.slice(0, 5).map((r) => (
                <div key={r.id} className="py-3 text-xs">
                  <p className="font-semibold text-ink">
                    {r.targetType === 'user' ? 'User' : 'Listing'}: {r.targetLabel}
                  </p>
                  <p className="mt-0.5 text-red-700">{r.reason}</p>
                  <p className="mt-0.5 text-ink-secondary">{r.details}</p>
                  <p className="mt-1 text-ink-muted tabular-nums">
                    {formatRelativeDate(r.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
