export type CategoryName =
  | 'Electronics'
  | 'Phones and Tablets'
  | 'Computers'
  | 'Fashion'
  | 'Home and Furniture'
  | 'Vehicles'
  | 'Beauty and Personal Care'
  | 'Sports and Fitness'
  | 'Real Estate'
  | 'Accessories'
  | 'Other Products';

export type ProductCondition = 'New' | 'Used';

export type ProductAvailability = 'active' | 'reserved' | 'sold';

export type UserRole = 'buyer' | 'seller' | 'both';

export type PageRoute =
  | 'home'
  | 'explore'
  | 'categories'
  | 'product'
  | 'messages'
  | 'negotiations'
  | 'transactions'
  | 'buyer-dashboard'
  | 'seller-dashboard'
  | 'create-listing'
  | 'edit-listing'
  | 'profile'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'notifications'
  | 'favourites'
  | 'safety'
  | 'about'
  | 'contact';

export interface RouteParams {
  productId?: string;
  userId?: string;
  conversationId?: string;
  category?: CategoryName | 'All';
  query?: string;
  location?: string;
  transactionId?: string;
}

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: UserRole;
  location: string;
  bio: string;
  avatarUrl?: string;
  avatarInitials: string;
  avatarColor: string;
  createdAt: string;
  rating: number;
  reviewCount: number;
  isVerifiedDemo: boolean;
  isOnlineDemo: boolean;
  completedTransactions: number;
}

export interface ArtworkConfig {
  variant:
    | 'headphones'
    | 'jacket'
    | 'car'
    | 'skincare'
    | 'apartment'
    | 'watch'
    | 'espresso';
  bgFrom: string;
  bgTo: string;
  accent: string;
  label: string;
  sublabel: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: CategoryName;
  condition: ProductCondition;
  location: string;
  sellerId: string;
  images: string[];
  artwork?: ArtworkConfig;
  listedAt: string;
  featured: boolean;
  availability: ProductAvailability;
  views: number;
  tags?: string[];
}

export type OfferStatus =
  | 'Pending'
  | 'Accepted'
  | 'Rejected'
  | 'Counteroffer Received';

export interface OfferHistoryEntry {
  id: string;
  senderId: string;
  amount: number;
  note?: string;
  status: OfferStatus;
  createdAt: string;
}

export interface Offer {
  id: string;
  conversationId: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  currentAmount: number;
  originalPrice: number;
  lastSenderId: string;
  status: OfferStatus;
  history: OfferHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  imageUrl?: string;
  offerId?: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  archivedBy: string[];
  deletedBy: string[];
  updatedAt: string;
}

export type TransactionStatus =
  | 'Negotiating'
  | 'Agreement Reached'
  | 'Awaiting Payment'
  | 'Payment Confirmed'
  | 'Awaiting Delivery'
  | 'Completed'
  | 'Cancelled';

export interface Transaction {
  id: string;
  reference: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  offerId?: string;
  conversationId?: string;
  agreedPrice: number;
  status: TransactionStatus;
  paymentNotes: string;
  deliveryArrangement: string;
  createdAt: string;
  updatedAt: string;
  history: {
    status: TransactionStatus;
    note: string;
    at: string;
  }[];
}

export type NotificationType =
  | 'message'
  | 'inquiry'
  | 'offer'
  | 'accepted'
  | 'counteroffer'
  | 'transaction';

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  linkRoute: PageRoute;
  linkParams?: RouteParams;
}

export interface SafetyReport {
  id: string;
  reporterId: string;
  targetType: 'user' | 'product';
  targetId: string;
  targetLabel: string;
  reason: string;
  details: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface MarketplaceState {
  currentUserId: string | null;
  users: User[];
  products: Product[];
  favouritesByUser: Record<string, string[]>;
  recentlyViewedByUser: Record<string, string[]>;
  conversations: Conversation[];
  messages: Message[];
  offers: Offer[];
  transactions: Transaction[];
  notifications: NotificationItem[];
  reports: SafetyReport[];
  contactSubmissions: ContactSubmission[];
}
