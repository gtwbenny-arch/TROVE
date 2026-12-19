import { useRef, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  Camera,
  Edit3,
  Flag,
  MapPin,
  Star,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { ReportModal } from '../components/Modals';
import { ProductCard } from '../components/ProductCard';
import { LOCATIONS } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type { UserRole } from '../types/marketplace';
import { formatShortDate } from '../utils/format';

export function ProfilePage() {
  const {
    state,
    currentUser,
    params,
    getUserById,
    updateProfile,
    navigate,
  } = useMarketplace();

  const targetId = params.userId ?? currentUser?.id;
  const user = targetId ? getUserById(targetId) : undefined;
  const isSelf = Boolean(currentUser && user && currentUser.id === user.id);

  const [editing, setEditing] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [location, setLocation] = useState(user?.location ?? 'Austin, TX');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [role, setRole] = useState<UserRole>(user?.role ?? 'both');
  const avatarRef = useRef<HTMLInputElement>(null);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Profile not found</h1>
        <button
          type="button"
          onClick={() => navigate('login')}
          className="mt-5 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
        >
          Sign In
        </button>
      </div>
    );
  }

  const activeListings = state.products.filter(
    (p) => p.sellerId === user.id && p.availability === 'active',
  );

  const openEditor = () => {
    setFullName(user.fullName);
    setUsername(user.username);
    setLocation(user.location);
    setBio(user.bio);
    setRole(user.role);
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, username, location, bio, role });
    setEditing(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="relative">
              <Avatar user={user} size="xl" showOnline />
              {isSelf && (
                <>
                  <input
                    ref={avatarRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => avatarRef.current?.click()}
                    aria-label="Upload profile photo"
                    className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink shadow-xs hover:bg-canvas"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  {user.fullName}
                </h1>
                {user.isVerifiedDemo && (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand"
                    title="Mock verification status for demonstration only"
                  >
                    <BadgeCheck className="h-4 w-4" />
                    Verified (demo)
                  </span>
                )}
              </div>
              <p className="text-sm text-ink-muted">
                @{user.username} · {user.role === 'both' ? 'Buyer & Seller' : user.role === 'seller' ? 'Seller' : 'Buyer'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                  {user.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-ink-muted" />
                  Member since {formatShortDate(user.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {user.rating.toFixed(1)} ({user.reviewCount} sample reviews)
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isSelf ? (
              <button
                type="button"
                onClick={openEditor}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
              >
                <Edit3 className="h-4 w-4" />
                Edit Profile
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3.5 py-2 text-xs font-medium text-ink-secondary hover:border-red-200 hover:text-red-700"
              >
                <Flag className="h-3.5 w-3.5" />
                Report User
              </button>
            )}
          </div>
        </div>

        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-ink-secondary">
          {user.bio}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5 text-sm sm:max-w-lg">
          <div>
            <p className="font-mono text-xl font-semibold text-ink tabular-nums">
              {activeListings.length}
            </p>
            <p className="text-xs text-ink-muted">Active listings</p>
          </div>
          <div>
            <p className="font-mono text-xl font-semibold text-ink tabular-nums">
              {user.completedTransactions}
            </p>
            <p className="text-xs text-ink-muted">Completed deals (mock)</p>
          </div>
          <div>
            <p className="font-mono text-xl font-semibold text-ink tabular-nums">
              {user.rating.toFixed(1)}
            </p>
            <p className="text-xs text-ink-muted">Sample rating</p>
          </div>
        </div>

        {editing && (
          <form
            onSubmit={handleSave}
            className="mt-6 space-y-4 border-t border-line pt-6"
          >
            <h2 className="font-display text-lg font-semibold text-ink">Edit Profile</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink-secondary">Full name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary">Location</label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
                >
                  {LOCATIONS.filter((l) => l !== 'All Locations').map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary">Account role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
                >
                  <option value="buyer">Buyer</option>
                  <option value="seller">Seller</option>
                  <option value="both">Buyer & Seller</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary">Biography</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
              >
                Save Profile
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Active Listings */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-ink">
          Active listings by {user.fullName}
        </h2>
        {activeListings.length === 0 ? (
          <p className="mt-3 text-sm text-ink-secondary">No active listings right now.</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activeListings.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {reportOpen && (
        <ReportModal
          targetType="user"
          targetId={user.id}
          targetLabel={`${user.fullName} (@${user.username})`}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  );
}
