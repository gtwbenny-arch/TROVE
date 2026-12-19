import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { useMarketplace } from '../store/MarketplaceContext';

export function AboutPage() {
  const { navigate, resetDemoData } = useMarketplace();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          About Trove
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Trove is a frontend-only peer-to-peer e-commerce marketplace prototype designed to demonstrate direct local buying, selling, private messaging, price negotiation, and transaction record tracking.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Direct connection</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Instead of rigid fixed-price checkout carts, buyers and sellers speak directly, negotiate fair prices, and decide how to meet or deliver.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Calm interface</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Designed without cluttered countdown banners or noise so product photography, condition details, and seller conversations stay front and center.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Local-only prototype</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            No backend server, database, API keys, or real payment gateways are connected. All data persists solely in your browser via localStorage.
          </p>
        </div>
      </div>

      <div className="mt-10 rounded-xl border border-line bg-surface p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Simulated vs. real-world services
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              Authentication, seller verification badges, ratings, online/offline indicators, image uploads, messaging, offers, and transaction statuses are all simulated on the client side for demonstration. No real money changes hands on this site.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
              >
                Explore Products
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
              >
                Reset Sample Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { submitContact, state } = useMarketplace();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Marketplace Question');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContact({ name, email, subject, message });
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Contact Us
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Have feedback about the Trove marketplace prototype? Submit a simulated support note below.
          </p>

          <div className="mt-8 space-y-4 text-sm text-ink-secondary">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-brand" />
              <div>
                <p className="font-medium text-ink">Demonstration contact</p>
                <p className="text-xs text-ink-muted">support@demo.trove (not monitored)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-brand" />
              <div>
                <p className="font-medium text-ink">Coverage</p>
                <p className="text-xs text-ink-muted">Sample listings across six US cities</p>
              </div>
            </div>
          </div>

          {state.contactSubmissions.length > 0 && (
            <div className="mt-8 border-t border-line pt-5">
              <p className="text-xs font-semibold text-ink">
                Your local demo submissions ({state.contactSubmissions.length})
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                {state.contactSubmissions.slice(0, 3).map((s) => (
                  <li key={s.id} className="truncate">
                    • {s.subject} — {s.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
            {sent && (
              <div className="mb-5 flex items-start gap-2 rounded-lg border border-emerald-200 bg-brand-soft p-3 text-sm text-brand">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Message recorded locally (no external email was sent).</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="block text-sm font-medium text-ink">
                    Your name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-sm font-medium text-ink">
                    Email address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="c-subject" className="block text-sm font-medium text-ink">
                  Subject
                </label>
                <select
                  id="c-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-ink"
                >
                  <option>General Marketplace Question</option>
                  <option>Safety & Reporting Feedback</option>
                  <option>Listing & Negotiation Inquiry</option>
                  <option>Interface Suggestion</option>
                </select>
              </div>
              <div>
                <label htmlFor="c-msg" className="block text-sm font-medium text-ink">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your note here..."
                  className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink"
                  required
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
              >
                Send Demo Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
