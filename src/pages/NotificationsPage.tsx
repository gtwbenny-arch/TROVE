import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useMarketplace } from '../store/MarketplaceContext';
import { formatRelativeDate } from '../utils/format';

export function NotificationsPage() {
  const {
    state,
    currentUser,
    markNotificationRead,
    markAllNotificationsRead,
    navigate,
  } = useMarketplace();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Bell className="mx-auto h-10 w-10 text-ink-muted" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">Notifications</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Sign in to see messages, offers, counteroffers, and transaction updates.
        </p>
        <button
          type="button"
          onClick={() => navigate('login')}
          className="mt-5 cursor-pointer rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
        >
          Sign In
        </button>
      </div>
    );
  }

  const list = state.notifications
    .filter((n) => n.userId === currentUser.id)
    .filter((n) => (filter === 'unread' ? !n.read : true))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = state.notifications.filter(
    (n) => n.userId === currentUser.id && !n.read,
  ).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Notifications</h1>
          <p className="mt-1 text-sm text-ink-secondary tabular-nums">
            {unreadCount} unread {unreadCount === 1 ? 'update' : 'updates'} for{' '}
            {currentUser.fullName}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-muted self-start sm:self-auto"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="mt-5 inline-flex gap-1 rounded-lg bg-surface-muted p-1">
        {(['all', 'unread'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium capitalize ${
              filter === f ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {list.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-ink-secondary">
            {filter === 'unread' ? 'You are all caught up.' : 'No notifications yet.'}
          </div>
        ) : (
          list.map((n) => (
            <div
              key={n.id}
              className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                !n.read ? 'bg-brand-soft/35' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  navigate(n.linkRoute, n.linkParams);
                }}
                className="flex-1 cursor-pointer text-left"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{n.title}</span>
                  {!n.read && (
                    <span className="text-[11px] font-medium text-brand">New</span>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-ink-secondary">{n.body}</p>
                <p className="mt-1 text-xs text-ink-muted tabular-nums">
                  {formatRelativeDate(n.createdAt)} · {n.type}
                </p>
              </button>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="shrink-0 cursor-pointer self-start rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted sm:self-center"
                >
                  Mark read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
