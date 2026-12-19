import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEMO_BUYER_ID,
  DEMO_SELLER_ID,
  createInitialState,
} from '../data/seed';
import type {
  CategoryName,
  MarketplaceState,
  NotificationItem,
  Offer,
  PageRoute,
  Product,
  ProductAvailability,
  ProductCondition,
  RouteParams,
  Transaction,
  TransactionStatus,
  User,
  UserRole,
} from '../types/marketplace';
import { generateId, generateTxRef, getInitials } from '../utils/format';

const STORAGE_KEY = 'trove_marketplace_v1';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface RegisterInput {
  fullName: string;
  username: string;
  email: string;
  role: UserRole;
  location: string;
  bio: string;
}

interface ProductInput {
  title: string;
  category: CategoryName;
  description: string;
  price: number;
  location: string;
  condition: ProductCondition;
  images: string[];
  availability?: ProductAvailability;
}

interface MarketplaceContextValue {
  state: MarketplaceState;
  currentUser: User | null;
  route: PageRoute;
  params: RouteParams;
  globalSearch: string;
  setGlobalSearch: (v: string) => void;
  globalLocation: string;
  setGlobalLocation: (v: string) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
  navigate: (route: PageRoute, params?: RouteParams) => void;

  // Helpers
  getUserById: (id: string) => User | undefined;
  getProductById: (id: string) => Product | undefined;
  isFavourite: (productId: string) => boolean;
  unreadMessageCount: number;
  unreadNotificationCount: number;

  // Auth & profile
  loginDemo: (email: string) => { ok: boolean; error?: string };
  registerUser: (input: RegisterInput) => { ok: boolean; error?: string };
  logout: () => void;
  switchDemoAccount: (target: 'buyer' | 'seller') => void;
  updateProfile: (patch: Partial<Pick<User, 'fullName' | 'username' | 'location' | 'bio' | 'role' | 'avatarUrl'>>) => void;

  // Products
  createProduct: (input: ProductInput) => Product | null;
  updateProduct: (productId: string, patch: Partial<ProductInput>) => void;
  deleteProduct: (productId: string) => void;
  toggleFavourite: (productId: string) => void;
  recordProductView: (productId: string) => void;

  // Messaging
  startOrOpenConversation: (productId: string) => string | null;
  sendMessage: (conversationId: string, text: string, imageUrl?: string) => void;
  markConversationRead: (conversationId: string) => void;
  archiveConversation: (conversationId: string) => void;
  deleteConversation: (conversationId: string) => void;

  // Negotiations
  sendOffer: (productId: string, amount: number, note?: string, existingConvId?: string) => Offer | null;
  respondToOffer: (
    offerId: string,
    action: 'accept' | 'reject' | 'counter',
    counterAmount?: number,
    note?: string,
  ) => void;

  // Transactions
  createTransaction: (input: {
    productId: string;
    buyerId: string;
    sellerId: string;
    agreedPrice: number;
    offerId?: string;
    conversationId?: string;
    paymentNotes: string;
    deliveryArrangement: string;
  }) => Transaction;
  updateTransactionStatus: (txId: string, status: TransactionStatus, note?: string) => void;
  updateTransactionDetails: (
    txId: string,
    patch: Partial<Pick<Transaction, 'paymentNotes' | 'deliveryArrangement'>>,
  ) => void;

  // Notifications & safety & contact
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  submitReport: (input: {
    targetType: 'user' | 'product';
    targetId: string;
    targetLabel: string;
    reason: string;
    details: string;
  }) => void;
  submitContact: (input: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => void;
  resetDemoData: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

function loadState(): MarketplaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as MarketplaceState;
    if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.users)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MarketplaceState>(() => loadState());
  const [route, setRoute] = useState<PageRoute>('home');
  const [params, setParams] = useState<RouteParams>({});
  const [globalSearch, setGlobalSearch] = useState('');
  const [globalLocation, setGlobalLocation] = useState('All Locations');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors gracefully for demo uploads
    }
  }, [state]);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'info' | 'error' = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((nextRoute: PageRoute, nextParams: RouteParams = {}) => {
    setRoute(nextRoute);
    setParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const getUserById = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users],
  );

  const getProductById = useCallback(
    (id: string) => state.products.find((p) => p.id === id),
    [state.products],
  );

  const isFavourite = useCallback(
    (productId: string) => {
      if (!currentUser) return false;
      return (state.favouritesByUser[currentUser.id] ?? []).includes(productId);
    },
    [currentUser, state.favouritesByUser],
  );

  const unreadMessageCount = useMemo(() => {
    if (!currentUser) return 0;
    const activeConvIds = new Set(
      state.conversations
        .filter(
          (c) =>
            (c.buyerId === currentUser.id || c.sellerId === currentUser.id) &&
            !c.deletedBy.includes(currentUser.id),
        )
        .map((c) => c.id),
    );
    return state.messages.filter(
      (m) => activeConvIds.has(m.conversationId) && m.senderId !== currentUser.id && !m.read,
    ).length;
  }, [currentUser, state.conversations, state.messages]);

  const unreadNotificationCount = useMemo(() => {
    if (!currentUser) return 0;
    return state.notifications.filter((n) => n.userId === currentUser.id && !n.read).length;
  }, [currentUser, state.notifications]);

  const pushNotification = (
    list: NotificationItem[],
    notif: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>,
  ): NotificationItem[] => [
    {
      ...notif,
      id: generateId('notif'),
      read: false,
      createdAt: new Date().toISOString(),
    },
    ...list,
  ];

  const loginDemo = useCallback(
    (email: string) => {
      const normalized = email.trim().toLowerCase();
      const found = state.users.find(
        (u) => u.email.toLowerCase() === normalized || u.username.toLowerCase() === normalized,
      );
      if (!found) {
        return {
          ok: false,
          error: 'No demo account matched that email. Try maya.lin@demo.trove or david.okafor@demo.trove.',
        };
      }
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      showToast(`Signed in as ${found.fullName} (demo mode).`, 'info');
      return { ok: true };
    },
    [state.users, showToast],
  );

  const registerUser = useCallback(
    (input: RegisterInput) => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const exists = state.users.some((u) => u.email.toLowerCase() === normalizedEmail);
      if (exists) {
        return { ok: false, error: 'An account with this email already exists in local storage.' };
      }
      const colors = ['#0F5132', '#1E3A5F', '#4A3728', '#374151', '#3F4F44'];
      const newUser: User = {
        id: generateId('user'),
        fullName: input.fullName.trim(),
        username: input.username.trim().toLowerCase().replace(/\s+/g, '') || 'member',
        email: normalizedEmail,
        role: input.role,
        location: input.location,
        bio: input.bio.trim() || 'New member on Trove marketplace.',
        avatarInitials: getInitials(input.fullName),
        avatarColor: colors[state.users.length % colors.length],
        createdAt: new Date().toISOString(),
        rating: 5.0,
        reviewCount: 0,
        isVerifiedDemo: false,
        isOnlineDemo: true,
        completedTransactions: 0,
      };
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
      }));
      showToast(`Welcome to Trove, ${newUser.fullName}!`, 'success');
      return { ok: true };
    },
    [state.users, showToast],
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out of demonstration session.', 'info');
    navigate('home');
  }, [navigate, showToast]);

  const switchDemoAccount = useCallback(
    (target: 'buyer' | 'seller') => {
      const targetId = target === 'buyer' ? DEMO_BUYER_ID : DEMO_SELLER_ID;
      setState((prev) => ({ ...prev, currentUserId: targetId }));
      const label = target === 'buyer' ? 'Maya Lin (Buyer Demo)' : 'David Okafor (Seller Demo)';
      showToast(`Switched to ${label}.`, 'info');
    },
    [showToast],
  );

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<User, 'fullName' | 'username' | 'location' | 'bio' | 'role' | 'avatarUrl'>
      >,
    ) => {
      if (!state.currentUserId) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== prev.currentUserId) return u;
          const fullName = patch.fullName ?? u.fullName;
          return {
            ...u,
            ...patch,
            avatarInitials: getInitials(fullName),
          };
        }),
      }));
      showToast('Profile saved locally.');
    },
    [state.currentUserId, showToast],
  );

  const createProduct = useCallback(
    (input: ProductInput) => {
      if (!state.currentUserId) {
        showToast('Please sign in to publish a listing.', 'error');
        return null;
      }
      const newProduct: Product = {
        id: generateId('prod'),
        title: input.title.trim(),
        category: input.category,
        description: input.description.trim(),
        price: Math.max(0, Number(input.price)),
        location: input.location,
        condition: input.condition,
        sellerId: state.currentUserId,
        images: input.images,
        listedAt: new Date().toISOString(),
        featured: false,
        availability: input.availability ?? 'active',
        views: 1,
        artwork:
          input.images.length === 0
            ? {
                variant: 'watch',
                bgFrom: '#ECEFF1',
                bgTo: '#DDE2E6',
                accent: '#1F2937',
                label: input.category,
                sublabel: input.condition,
              }
            : undefined,
      };
      setState((prev) => ({
        ...prev,
        products: [newProduct, ...prev.products],
      }));
      showToast('Listing published to marketplace.');
      return newProduct;
    },
    [state.currentUserId, showToast],
  );

  const updateProduct = useCallback(
    (productId: string, patch: Partial<ProductInput>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          if (p.id !== productId) return p;
          return {
            ...p,
            ...patch,
            price: patch.price !== undefined ? Math.max(0, Number(patch.price)) : p.price,
          };
        }),
      }));
      showToast('Listing updated.');
    },
    [showToast],
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      }));
      showToast('Listing removed locally.', 'info');
    },
    [showToast],
  );

  const toggleFavourite = useCallback(
    (productId: string) => {
      if (!state.currentUserId) {
        showToast('Sign in to save items to favourites.', 'info');
        navigate('login');
        return;
      }
      setState((prev) => {
        const uid = prev.currentUserId!;
        const list = prev.favouritesByUser[uid] ?? [];
        const exists = list.includes(productId);
        const nextList = exists ? list.filter((id) => id !== productId) : [productId, ...list];
        return {
          ...prev,
          favouritesByUser: {
            ...prev.favouritesByUser,
            [uid]: nextList,
          },
        };
      });
    },
    [state.currentUserId, navigate, showToast],
  );

  const recordProductView = useCallback((productId: string) => {
    setState((prev) => {
      const uid = prev.currentUserId;
      const nextViewed = uid
        ? {
            ...prev.recentlyViewedByUser,
            [uid]: [
              productId,
              ...(prev.recentlyViewedByUser[uid] ?? []).filter((id) => id !== productId),
            ].slice(0, 10),
          }
        : prev.recentlyViewedByUser;
      return {
        ...prev,
        recentlyViewedByUser: nextViewed,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, views: p.views + 1 } : p,
        ),
      };
    });
  }, []);

  const startOrOpenConversation = useCallback(
    (productId: string) => {
      if (!state.currentUserId) {
        showToast('Sign in to message a seller.', 'info');
        navigate('login');
        return null;
      }
      const product = state.products.find((p) => p.id === productId);
      if (!product) return null;
      if (product.sellerId === state.currentUserId) {
        showToast('This is your own listing.', 'info');
        return null;
      }
      const existing = state.conversations.find(
        (c) =>
          c.productId === productId &&
          c.buyerId === state.currentUserId &&
          c.sellerId === product.sellerId,
      );
      if (existing) {
        if (
          existing.deletedBy.includes(state.currentUserId) ||
          existing.archivedBy.includes(state.currentUserId)
        ) {
          setState((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.id === existing.id
                ? {
                    ...c,
                    deletedBy: c.deletedBy.filter((id) => id !== state.currentUserId),
                    archivedBy: c.archivedBy.filter((id) => id !== state.currentUserId),
                  }
                : c,
            ),
          }));
        }
        return existing.id;
      }
      const newConvId = generateId('conv');
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        conversations: [
          {
            id: newConvId,
            productId,
            buyerId: prev.currentUserId!,
            sellerId: product.sellerId,
            archivedBy: [],
            deletedBy: [],
            updatedAt: nowIso,
          },
          ...prev.conversations,
        ],
      }));
      return newConvId;
    },
    [state.currentUserId, state.products, state.conversations, navigate, showToast],
  );

  const sendMessage = useCallback(
    (conversationId: string, text: string, imageUrl?: string) => {
      if (!state.currentUserId) return;
      const trimmed = text.trim();
      if (!trimmed && !imageUrl) return;
      const conv = state.conversations.find((c) => c.id === conversationId);
      if (!conv) return;
      const nowIso = new Date().toISOString();
      const recipientId =
        conv.buyerId === state.currentUserId ? conv.sellerId : conv.buyerId;
      const sender = state.users.find((u) => u.id === state.currentUserId);
      const product = state.products.find((p) => p.id === conv.productId);
      const isFirstMessage = !state.messages.some((m) => m.conversationId === conversationId);

      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            id: generateId('msg'),
            conversationId,
            senderId: prev.currentUserId!,
            text: trimmed,
            imageUrl,
            createdAt: nowIso,
            read: false,
          },
        ],
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                updatedAt: nowIso,
                archivedBy: c.archivedBy.filter((id) => id !== recipientId),
                deletedBy: c.deletedBy.filter((id) => id !== recipientId),
              }
            : c,
        ),
        notifications: pushNotification(prev.notifications, {
          userId: recipientId,
          type: isFirstMessage ? 'inquiry' : 'message',
          title: isFirstMessage
            ? `New buyer inquiry from ${sender?.fullName ?? 'Member'}`
            : `New message from ${sender?.fullName ?? 'Member'}`,
          body: trimmed || `Sent an image about ${product?.title ?? 'a listing'}.`,
          linkRoute: 'messages',
          linkParams: { conversationId },
        }),
      }));
    },
    [state.currentUserId, state.conversations, state.users, state.products, state.messages],
  );

  const markConversationRead = useCallback((conversationId: string) => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      const hasUnread = prev.messages.some(
        (m) =>
          m.conversationId === conversationId &&
          m.senderId !== prev.currentUserId &&
          !m.read,
      );
      if (!hasUnread) return prev;
      return {
        ...prev,
        messages: prev.messages.map((m) =>
          m.conversationId === conversationId && m.senderId !== prev.currentUserId
            ? { ...m, read: true }
            : m,
        ),
      };
    });
  }, []);

  const archiveConversation = useCallback(
    (conversationId: string) => {
      if (!state.currentUserId) return;
      setState((prev) => {
        const uid = prev.currentUserId!;
        return {
          ...prev,
          conversations: prev.conversations.map((c) => {
            if (c.id !== conversationId) return c;
            const archived = c.archivedBy.includes(uid);
            return {
              ...c,
              archivedBy: archived
                ? c.archivedBy.filter((id) => id !== uid)
                : [...c.archivedBy, uid],
            };
          }),
        };
      });
      showToast('Conversation archive status updated.', 'info');
    },
    [state.currentUserId, showToast],
  );

  const deleteConversation = useCallback(
    (conversationId: string) => {
      if (!state.currentUserId) return;
      setState((prev) => {
        const uid = prev.currentUserId!;
        return {
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.id === conversationId && !c.deletedBy.includes(uid)
              ? { ...c, deletedBy: [...c.deletedBy, uid] }
              : c,
          ),
        };
      });
      showToast('Conversation removed from your inbox.', 'info');
    },
    [state.currentUserId, showToast],
  );

  const sendOffer = useCallback(
    (productId: string, amount: number, note?: string, existingConvId?: string) => {
      if (!state.currentUserId) {
        showToast('Sign in to send an offer.', 'info');
        navigate('login');
        return null;
      }
      const product = state.products.find((p) => p.id === productId);
      if (!product) return null;
      const numericAmount = Math.round(Number(amount));
      if (!numericAmount || numericAmount <= 0) {
        showToast('Please enter a valid offer amount.', 'error');
        return null;
      }

      const convId = existingConvId ?? startOrOpenConversation(productId);
      if (!convId) return null;

      const nowIso = new Date().toISOString();
      const offerId = generateId('offer');
      const offer: Offer = {
        id: offerId,
        conversationId: convId,
        productId,
        buyerId: state.currentUserId,
        sellerId: product.sellerId,
        currentAmount: numericAmount,
        originalPrice: product.price,
        lastSenderId: state.currentUserId,
        status: 'Pending',
        createdAt: nowIso,
        updatedAt: nowIso,
        history: [
          {
            id: generateId('oh'),
            senderId: state.currentUserId,
            amount: numericAmount,
            note: note?.trim(),
            status: 'Pending',
            createdAt: nowIso,
          },
        ],
      };

      const buyerName =
        state.users.find((u) => u.id === state.currentUserId)?.fullName ?? 'Buyer';

      setState((prev) => ({
        ...prev,
        offers: [offer, ...prev.offers],
        messages: [
          ...prev.messages,
          {
            id: generateId('msg'),
            conversationId: convId,
            senderId: prev.currentUserId!,
            text: note?.trim()
              ? `Proposed an offer of $${numericAmount.toLocaleString()}: ${note.trim()}`
              : `Proposed an offer of $${numericAmount.toLocaleString()} for this item.`,
            offerId,
            createdAt: nowIso,
            read: false,
          },
        ],
        conversations: prev.conversations.map((c) =>
          c.id === convId ? { ...c, updatedAt: nowIso } : c,
        ),
        notifications: pushNotification(prev.notifications, {
          userId: product.sellerId,
          type: 'offer',
          title: `New offer: $${numericAmount.toLocaleString()}`,
          body: `${buyerName} submitted an offer on ${product.title}.`,
          linkRoute: 'messages',
          linkParams: { conversationId: convId },
        }),
      }));

      showToast(`Offer of $${numericAmount.toLocaleString()} sent!`);
      return offer;
    },
    [state.currentUserId, state.products, state.users, startOrOpenConversation, navigate, showToast],
  );

  const respondToOffer = useCallback(
    (
      offerId: string,
      action: 'accept' | 'reject' | 'counter',
      counterAmount?: number,
      note?: string,
    ) => {
      if (!state.currentUserId) return;
      const offer = state.offers.find((o) => o.id === offerId);
      if (!offer) return;
      const product = state.products.find((p) => p.id === offer.productId);
      const actor = state.users.find((u) => u.id === state.currentUserId);
      const recipientId =
        state.currentUserId === offer.buyerId ? offer.sellerId : offer.buyerId;
      const nowIso = new Date().toISOString();

      let nextStatus = offer.status;
      let nextAmount = offer.currentAmount;
      let messageText = '';
      let notifType: NotificationItem['type'] = 'offer';
      let notifTitle = '';

      if (action === 'accept') {
        nextStatus = 'Accepted';
        messageText = note?.trim()
          ? `Accepted the offer of $${offer.currentAmount.toLocaleString()}. ${note.trim()}`
          : `Accepted the offer of $${offer.currentAmount.toLocaleString()}. Ready to arrange the transaction directly.`;
        notifType = 'accepted';
        notifTitle = `Offer accepted: $${offer.currentAmount.toLocaleString()}`;
      } else if (action === 'reject') {
        nextStatus = 'Rejected';
        messageText = note?.trim()
          ? `Declined the offer of $${offer.currentAmount.toLocaleString()}. ${note.trim()}`
          : `Declined the offer of $${offer.currentAmount.toLocaleString()}.`;
        notifTitle = `Offer declined on ${product?.title ?? 'listing'}`;
      } else {
        const numeric = Math.round(Number(counterAmount));
        if (!numeric || numeric <= 0) {
          showToast('Enter a valid counteroffer amount.', 'error');
          return;
        }
        nextStatus = 'Counteroffer Received';
        nextAmount = numeric;
        messageText = note?.trim()
          ? `Sent a counteroffer of $${numeric.toLocaleString()}: ${note.trim()}`
          : `Sent a counteroffer of $${numeric.toLocaleString()}.`;
        notifType = 'counteroffer';
        notifTitle = `Counteroffer received: $${numeric.toLocaleString()}`;
      }

      setState((prev) => ({
        ...prev,
        offers: prev.offers.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: nextStatus,
                currentAmount: nextAmount,
                lastSenderId: prev.currentUserId!,
                updatedAt: nowIso,
                history: [
                  ...o.history,
                  {
                    id: generateId('oh'),
                    senderId: prev.currentUserId!,
                    amount: nextAmount,
                    note: note?.trim(),
                    status: nextStatus,
                    createdAt: nowIso,
                  },
                ],
              }
            : o,
        ),
        messages: [
          ...prev.messages,
          {
            id: generateId('msg'),
            conversationId: offer.conversationId,
            senderId: prev.currentUserId!,
            text: messageText,
            offerId,
            createdAt: nowIso,
            read: false,
          },
        ],
        conversations: prev.conversations.map((c) =>
          c.id === offer.conversationId ? { ...c, updatedAt: nowIso } : c,
        ),
        notifications: pushNotification(prev.notifications, {
          userId: recipientId,
          type: notifType,
          title: notifTitle,
          body: `${actor?.fullName ?? 'Member'}: ${messageText}`,
          linkRoute: 'messages',
          linkParams: { conversationId: offer.conversationId },
        }),
      }));

      showToast(
        action === 'accept'
          ? 'Offer accepted! You can now create a transaction record.'
          : action === 'reject'
            ? 'Offer declined.'
            : `Counteroffer of $${nextAmount.toLocaleString()} sent.`,
      );
    },
    [state.currentUserId, state.offers, state.products, state.users, showToast],
  );

  const createTransaction = useCallback(
    (input: {
      productId: string;
      buyerId: string;
      sellerId: string;
      agreedPrice: number;
      offerId?: string;
      conversationId?: string;
      paymentNotes: string;
      deliveryArrangement: string;
    }) => {
      const nowIso = new Date().toISOString();
      const tx: Transaction = {
        id: generateId('tx'),
        reference: generateTxRef(),
        productId: input.productId,
        buyerId: input.buyerId,
        sellerId: input.sellerId,
        offerId: input.offerId,
        conversationId: input.conversationId,
        agreedPrice: Math.round(Number(input.agreedPrice)),
        status: 'Agreement Reached',
        paymentNotes: input.paymentNotes.trim(),
        deliveryArrangement: input.deliveryArrangement.trim(),
        createdAt: nowIso,
        updatedAt: nowIso,
        history: [
          {
            status: 'Agreement Reached',
            note: 'P2P transaction record created locally.',
            at: nowIso,
          },
        ],
      };
      const otherId = state.currentUserId === input.buyerId ? input.sellerId : input.buyerId;
      const product = state.products.find((p) => p.id === input.productId);

      setState((prev) => ({
        ...prev,
        transactions: [tx, ...prev.transactions],
        notifications: pushNotification(prev.notifications, {
          userId: otherId,
          type: 'transaction',
          title: `Transaction ${tx.reference} created`,
          body: `Agreement recorded for ${product?.title ?? 'item'} at $${tx.agreedPrice.toLocaleString()}.`,
          linkRoute: 'transactions',
          linkParams: { transactionId: tx.id },
        }),
      }));
      showToast(`Transaction ${tx.reference} recorded locally.`);
      return tx;
    },
    [state.currentUserId, state.products, showToast],
  );

  const updateTransactionStatus = useCallback(
    (txId: string, status: TransactionStatus, note?: string) => {
      const nowIso = new Date().toISOString();
      const tx = state.transactions.find((t) => t.id === txId);
      if (!tx) return;
      const otherId = state.currentUserId === tx.buyerId ? tx.sellerId : tx.buyerId;

      setState((prev) => {
        const nextProducts =
          status === 'Completed'
            ? prev.products.map((p) =>
                p.id === tx.productId ? { ...p, availability: 'sold' as const } : p,
              )
            : status === 'Agreement Reached' || status === 'Awaiting Payment'
              ? prev.products.map((p) =>
                  p.id === tx.productId && p.availability === 'active'
                    ? { ...p, availability: 'reserved' as const }
                    : p,
                )
              : status === 'Cancelled'
                ? prev.products.map((p) =>
                    p.id === tx.productId && p.availability === 'reserved'
                      ? { ...p, availability: 'active' as const }
                      : p,
                  )
                : prev.products;

        const nextUsers =
          status === 'Completed' && tx.status !== 'Completed'
            ? prev.users.map((u) =>
                u.id === tx.buyerId || u.id === tx.sellerId
                  ? { ...u, completedTransactions: u.completedTransactions + 1 }
                  : u,
              )
            : prev.users;

        return {
          ...prev,
          products: nextProducts,
          users: nextUsers,
          transactions: prev.transactions.map((t) =>
            t.id === txId
              ? {
                  ...t,
                  status,
                  updatedAt: nowIso,
                  history: [
                    ...t.history,
                    {
                      status,
                      note: note?.trim() || `Status updated manually to ${status}.`,
                      at: nowIso,
                    },
                  ],
                }
              : t,
          ),
          notifications: pushNotification(prev.notifications, {
            userId: otherId,
            type: 'transaction',
            title: `${tx.reference} updated: ${status}`,
            body: note?.trim() || `Transaction status changed to ${status} (demo record).`,
            linkRoute: 'transactions',
            linkParams: { transactionId: txId },
          }),
        };
      });
      showToast(`Status updated to ${status}.`);
    },
    [state.transactions, state.currentUserId, showToast],
  );

  const updateTransactionDetails = useCallback(
    (
      txId: string,
      patch: Partial<Pick<Transaction, 'paymentNotes' | 'deliveryArrangement'>>,
    ) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === txId ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t,
        ),
      }));
      showToast('Transaction arrangement saved.');
    },
    [showToast],
  );

  const markNotificationRead = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n,
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!state.currentUserId) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === prev.currentUserId ? { ...n, read: true } : n,
      ),
    }));
    showToast('All notifications marked as read.', 'info');
  }, [state.currentUserId, showToast]);

  const submitReport = useCallback(
    (input: {
      targetType: 'user' | 'product';
      targetId: string;
      targetLabel: string;
      reason: string;
      details: string;
    }) => {
      setState((prev) => ({
        ...prev,
        reports: [
          {
            id: generateId('rep'),
            reporterId: prev.currentUserId ?? 'anonymous',
            ...input,
            createdAt: new Date().toISOString(),
          },
          ...prev.reports,
        ],
      }));
      showToast('Report logged in local demonstration history.');
    },
    [showToast],
  );

  const submitContact = useCallback(
    (input: { name: string; email: string; subject: string; message: string }) => {
      setState((prev) => ({
        ...prev,
        contactSubmissions: [
          {
            id: generateId('contact'),
            ...input,
            createdAt: new Date().toISOString(),
          },
          ...prev.contactSubmissions,
        ],
      }));
      showToast('Message recorded (local demo submission).');
    },
    [showToast],
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    showToast('Demonstration data reset to defaults.', 'info');
    navigate('home');
  }, [navigate, showToast]);

  const value: MarketplaceContextValue = {
    state,
    currentUser,
    route,
    params,
    globalSearch,
    setGlobalSearch,
    globalLocation,
    setGlobalLocation,
    toasts,
    dismissToast,
    showToast,
    navigate,
    getUserById,
    getProductById,
    isFavourite,
    unreadMessageCount,
    unreadNotificationCount,
    loginDemo,
    registerUser,
    logout,
    switchDemoAccount,
    updateProfile,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleFavourite,
    recordProductView,
    startOrOpenConversation,
    sendMessage,
    markConversationRead,
    archiveConversation,
    deleteConversation,
    sendOffer,
    respondToOffer,
    createTransaction,
    updateTransactionStatus,
    updateTransactionDetails,
    markNotificationRead,
    markAllNotificationsRead,
    submitReport,
    submitContact,
    resetDemoData,
  };

  return (
    <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return ctx;
}
