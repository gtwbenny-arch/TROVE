import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Check,
  Handshake,
  ImagePlus,
  MessageSquare,
  ReceiptText,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { OfferModal, TransactionModal } from '../components/Modals';
import { ProductArtwork } from '../components/ProductArtwork';
import { DEMO_BUYER_ID } from '../data/seed';
import { useMarketplace } from '../store/MarketplaceContext';
import type { Offer } from '../types/marketplace';
import { formatPrice, formatRelativeDate, formatTime } from '../utils/format';

export function MessagesPage() {
  const {
    state,
    currentUser,
    params,
    getUserById,
    getProductById,
    navigate,
    sendMessage,
    markConversationRead,
    archiveConversation,
    deleteConversation,
    respondToOffer,
    switchDemoAccount,
  } = useMarketplace();

  const [selectedId, setSelectedId] = useState<string | null>(params.conversationId ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [draft, setDraft] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [offerModalState, setOfferModalState] = useState<{
    open: boolean;
    mode: 'new' | 'counter';
    offerId?: string;
    initialAmount?: number;
  }>({ open: false, mode: 'new' });
  const [txModalOffer, setTxModalOffer] = useState<Offer | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (params.conversationId) {
      setSelectedId(params.conversationId);
    }
  }, [params.conversationId]);

  const userConversations = useMemo(() => {
    if (!currentUser) return [];
    const q = searchQuery.trim().toLowerCase();
    return state.conversations
      .filter((c) => {
        if (c.buyerId !== currentUser.id && c.sellerId !== currentUser.id) return false;
        if (c.deletedBy.includes(currentUser.id)) return false;
        const isArchived = c.archivedBy.includes(currentUser.id);
        if (showArchived ? !isArchived : isArchived) return false;
        if (q) {
          const otherId = c.buyerId === currentUser.id ? c.sellerId : c.buyerId;
          const other = getUserById(otherId);
          const product = getProductById(c.productId);
          const hay = `${other?.fullName ?? ''} ${other?.username ?? ''} ${product?.title ?? ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [state.conversations, currentUser, searchQuery, showArchived, getUserById, getProductById]);

  useEffect(() => {
    if (!selectedId && userConversations.length > 0 && window.innerWidth >= 768) {
      setSelectedId(userConversations[0].id);
    }
  }, [userConversations, selectedId]);

  const activeConv = useMemo(
    () => userConversations.find((c) => c.id === selectedId) ?? null,
    [userConversations, selectedId],
  );

  useEffect(() => {
    if (activeConv) {
      markConversationRead(activeConv.id);
    }
  }, [activeConv, markConversationRead]);

  const activeMessages = useMemo(() => {
    if (!activeConv) return [];
    return state.messages
      .filter((m) => m.conversationId === activeConv.id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [state.messages, activeConv]);

  const activeOffers = useMemo(() => {
    if (!activeConv) return [];
    return state.offers
      .filter((o) => o.conversationId === activeConv.id)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [state.offers, activeConv]);

  const latestOffer = activeOffers[0] ?? null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeMessages.length, activeConv?.id]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <MessageSquare className="mx-auto h-10 w-10 text-ink-muted" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">
          Sign in to access private messages
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Messages and price negotiations are tied to your demonstration account in browser storage.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="cursor-pointer rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white"
          >
            Go to Login
          </button>
          <button
            type="button"
            onClick={() => switchDemoAccount('buyer')}
            className="cursor-pointer rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink"
          >
            Use Buyer Demo Account
          </button>
        </div>
      </div>
    );
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || (!draft.trim() && !pendingImage)) return;
    sendMessage(activeConv.id, draft, pendingImage ?? undefined);
    setDraft('');
    setPendingImage(null);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPendingImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const otherUser = activeConv
    ? getUserById(activeConv.buyerId === currentUser.id ? activeConv.sellerId : activeConv.buyerId)
    : undefined;
  const activeProduct = activeConv ? getProductById(activeConv.productId) : undefined;
  const existingTxForOffer = (offerId: string) =>
    state.transactions.find((t) => t.offerId === offerId);

  const canActOnOffer = (offer: Offer) =>
    (offer.status === 'Pending' || offer.status === 'Counteroffer Received') &&
    offer.lastSenderId !== currentUser.id;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Private Messages</h1>
          <p className="text-xs text-ink-muted">
            Local demonstration inbox — messages are stored in your browser, not real-time external chat.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            switchDemoAccount(currentUser.id === DEMO_BUYER_ID ? 'seller' : 'buyer')
          }
          className="cursor-pointer self-start rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-brand hover:bg-brand-soft sm:self-auto whitespace-nowrap"
        >
          Viewing as {currentUser.fullName} · Switch to{' '}
          {currentUser.id === DEMO_BUYER_ID ? 'Seller Demo' : 'Buyer Demo'}
        </button>
      </div>

      <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-12">
        {/* Left Inbox Column */}
        <div
          className={`flex flex-col border-r border-line md:col-span-4 ${
            activeConv ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="border-b border-line p-3 space-y-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full rounded-lg border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1">
              <button
                type="button"
                onClick={() => setShowArchived(false)}
                className={`cursor-pointer rounded-md py-1.5 text-xs font-medium ${
                  !showArchived ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
                }`}
              >
                Inbox
              </button>
              <button
                type="button"
                onClick={() => setShowArchived(true)}
                className={`cursor-pointer rounded-md py-1.5 text-xs font-medium ${
                  showArchived ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
                }`}
              >
                Archived
              </button>
            </div>
          </div>

          <div className="flex-1 divide-y divide-line overflow-y-auto">
            {userConversations.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-ink-muted">
                {showArchived
                  ? 'No archived conversations.'
                  : 'No conversations yet. Start chatting from any product listing.'}
              </div>
            ) : (
              userConversations.map((conv) => {
                const other = getUserById(
                  conv.buyerId === currentUser.id ? conv.sellerId : conv.buyerId,
                );
                const prod = getProductById(conv.productId);
                const msgs = state.messages.filter((m) => m.conversationId === conv.id);
                const lastMsg = msgs[msgs.length - 1];
                const unread = msgs.some((m) => m.senderId !== currentUser.id && !m.read);
                const selected = conv.id === activeConv?.id;

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSelectedId(conv.id)}
                    className={`flex w-full cursor-pointer items-start gap-3 p-3.5 text-left transition-colors ${
                      selected ? 'bg-brand-soft/60' : 'hover:bg-canvas'
                    }`}
                  >
                    <Avatar user={other} size="md" showOnline />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-ink">
                          {other?.fullName ?? 'Member'}
                        </span>
                        <span className="shrink-0 text-[11px] text-ink-muted tabular-nums">
                          {formatRelativeDate(conv.updatedAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-medium text-brand">
                        {prod?.title ?? 'Removed listing'}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-ink-secondary">
                          {lastMsg?.text || (lastMsg?.imageUrl ? 'Image attachment' : 'No messages yet')}
                        </p>
                        {unread && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-brand" aria-label="Unread messages" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Chat Thread Column */}
        <div
          className={`flex flex-col md:col-span-8 ${
            activeConv ? 'flex' : 'hidden md:flex'
          }`}
        >
          {!activeConv || !activeProduct ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <MessageSquare className="h-9 w-9 text-ink-muted" />
              <p className="mt-3 font-display text-lg font-semibold text-ink">
                Select a conversation
              </p>
              <p className="mt-1 text-sm text-ink-secondary">
                Choose a thread on the left or open any listing to start chatting privately.
              </p>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Back to inbox"
                    className="cursor-pointer rounded-lg p-1.5 text-ink hover:bg-surface-muted md:hidden"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <Avatar user={otherUser} size="sm" showOnline />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => otherUser && navigate('profile', { userId: otherUser.id })}
                      className="block truncate cursor-pointer text-sm font-semibold text-ink hover:underline"
                    >
                      {otherUser?.fullName ?? 'Member'}
                    </button>
                    <p className="text-xs text-ink-muted">
                      {otherUser?.isOnlineDemo ? 'Online (mock)' : 'Offline (mock)'} ·{' '}
                      {otherUser?.location}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => archiveConversation(activeConv.id)}
                    title={showArchived ? 'Unarchive conversation' : 'Archive conversation'}
                    className="cursor-pointer rounded-lg p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink"
                  >
                    <Archive className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteConversation(activeConv.id);
                      setSelectedId(null);
                    }}
                    title="Delete conversation locally"
                    className="cursor-pointer rounded-lg p-2 text-ink-secondary hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Product Reference Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: activeProduct.id })}
                  className="flex min-w-0 cursor-pointer items-center gap-3 text-left"
                >
                  <div className="h-11 w-14 shrink-0 overflow-hidden rounded-md border border-line bg-surface-muted">
                    <ProductArtwork product={activeProduct} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink hover:text-brand">
                      {activeProduct.title}
                    </p>
                    <p className="font-mono text-xs text-ink-secondary tabular-nums">
                      Listed {formatPrice(activeProduct.price)} · {activeProduct.condition}
                    </p>
                  </div>
                </button>

                {currentUser.id === activeConv.buyerId && (
                  <button
                    type="button"
                    onClick={() => setOfferModalState({ open: true, mode: 'new' })}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand bg-surface px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white whitespace-nowrap"
                  >
                    <Handshake className="h-3.5 w-3.5" />
                    Make Offer
                  </button>
                )}
              </div>

              {/* Active Negotiation Bar */}
              {latestOffer && (
                <div className="border-b border-line bg-surface-muted/60 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      <span className="font-semibold text-ink">
                        Latest offer:{' '}
                        <span className="font-mono tabular-nums">
                          {formatPrice(latestOffer.currentAmount)}
                        </span>
                      </span>
                      <span className="mx-1.5 text-ink-muted">·</span>
                      <span
                        className={`font-medium ${
                          latestOffer.status === 'Accepted'
                            ? 'text-emerald-700'
                            : latestOffer.status === 'Rejected'
                              ? 'text-red-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {latestOffer.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {canActOnOffer(latestOffer) && (
                        <>
                          <button
                            type="button"
                            onClick={() => respondToOffer(latestOffer.id, 'accept')}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-brand px-2.5 py-1.5 text-xs font-medium text-white hover:bg-brand-hover"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setOfferModalState({
                                open: true,
                                mode: 'counter',
                                offerId: latestOffer.id,
                                initialAmount: Math.round(
                                  (latestOffer.currentAmount + activeProduct.price) / 2,
                                ),
                              })
                            }
                            className="cursor-pointer rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-canvas"
                          >
                            Counter
                          </button>
                          <button
                            type="button"
                            onClick={() => respondToOffer(latestOffer.id, 'reject')}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                          >
                            <X className="h-3.5 w-3.5" />
                            Decline
                          </button>
                        </>
                      )}

                      {latestOffer.status === 'Accepted' &&
                        (existingTxForOffer(latestOffer.id) ? (
                          <button
                            type="button"
                            onClick={() =>
                              navigate('transactions', {
                                transactionId: existingTxForOffer(latestOffer.id)?.id,
                              })
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-brand bg-brand-soft px-2.5 py-1.5 text-xs font-medium text-brand"
                          >
                            <ReceiptText className="h-3.5 w-3.5" />
                            View Transaction Record
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setTxModalOffer(latestOffer)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-ink px-2.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800"
                          >
                            <ReceiptText className="h-3.5 w-3.5" />
                            Create Transaction Record
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Messages Stream */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-canvas/50 p-4 max-h-[460px]">
                {activeMessages.map((msg) => {
                  const mine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[70%] ${
                          mine
                            ? 'bg-brand text-white'
                            : 'border border-line bg-surface text-ink'
                        }`}
                      >
                        {msg.offerId && (
                          <div
                            className={`mb-1 text-[11px] font-medium ${
                              mine ? 'text-emerald-100' : 'text-brand'
                            }`}
                          >
                            Price negotiation update
                          </div>
                        )}
                        {msg.imageUrl && (
                          <img
                            src={msg.imageUrl}
                            alt="Shared attachment"
                            referrerPolicy="no-referrer"
                            className="mb-2 max-h-56 w-auto rounded-lg object-cover"
                          />
                        )}
                        {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}
                      </div>
                      <span className="mt-1 px-1 text-[11px] text-ink-muted tabular-nums">
                        {formatTime(msg.createdAt)} · {formatRelativeDate(msg.createdAt)}
                      </span>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              {/* Composer */}
              <form onSubmit={handleSend} className="border-t border-line bg-surface p-3">
                {pendingImage && (
                  <div className="mb-2 flex items-center gap-2 rounded-lg border border-line bg-canvas p-2">
                    <img
                      src={pendingImage}
                      alt="Attachment preview"
                      className="h-12 w-12 rounded object-cover"
                    />
                    <span className="flex-1 text-xs text-ink-secondary">
                      Simulated image attachment ready
                    </span>
                    <button
                      type="button"
                      onClick={() => setPendingImage(null)}
                      aria-label="Remove attachment"
                      className="cursor-pointer rounded p-1 text-ink-muted hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-end gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImagePick}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    title="Attach image (simulated local preview)"
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-surface-muted hover:text-ink"
                  >
                    <ImagePlus className="h-4 w-4" />
                  </button>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message..."
                    className="flex-1 rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() && !pendingImage}
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {offerModalState.open && activeProduct && activeConv && (
        <OfferModal
          product={activeProduct}
          conversationId={activeConv.id}
          mode={offerModalState.mode}
          offerId={offerModalState.offerId}
          initialAmount={offerModalState.initialAmount}
          onClose={() => setOfferModalState({ open: false, mode: 'new' })}
        />
      )}

      {txModalOffer && activeProduct && (
        <TransactionModal
          product={activeProduct}
          buyerId={txModalOffer.buyerId}
          sellerId={txModalOffer.sellerId}
          agreedPrice={txModalOffer.currentAmount}
          offerId={txModalOffer.id}
          conversationId={txModalOffer.conversationId}
          onClose={() => setTxModalOffer(null)}
          onCreated={(txId) => navigate('transactions', { transactionId: txId })}
        />
      )}
    </div>
  );
}
