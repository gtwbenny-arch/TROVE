/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Layout } from './components/Layout';
import { ForgotPasswordPage, LoginPage, SignUpPage } from './pages/AuthPages';
import { BuyerDashboardPage } from './pages/BuyerDashboardPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ExplorePage } from './pages/ExplorePage';
import { FavouritesPage } from './pages/FavouritesPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactPage } from './pages/InfoPages';
import { ListingFormPage } from './pages/ListingFormPage';
import { MessagesPage } from './pages/MessagesPage';
import { NegotiationsPage } from './pages/NegotiationsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { SafetyPage } from './pages/SafetyPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { MarketplaceProvider, useMarketplace } from './store/MarketplaceContext';

function MarketplaceRouter() {
  const { route } = useMarketplace();

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'explore':
        return <ExplorePage />;
      case 'categories':
        return <CategoriesPage />;
      case 'product':
        return <ProductDetailPage />;
      case 'messages':
        return <MessagesPage />;
      case 'negotiations':
        return <NegotiationsPage />;
      case 'transactions':
        return <TransactionsPage />;
      case 'buyer-dashboard':
        return <BuyerDashboardPage />;
      case 'seller-dashboard':
        return <SellerDashboardPage />;
      case 'create-listing':
        return <ListingFormPage mode="create" />;
      case 'edit-listing':
        return <ListingFormPage mode="edit" />;
      case 'profile':
        return <ProfilePage />;
      case 'login':
        return <LoginPage />;
      case 'signup':
        return <SignUpPage />;
      case 'forgot-password':
        return <ForgotPasswordPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'favourites':
        return <FavouritesPage />;
      case 'safety':
        return <SafetyPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      default:
        return <HomePage />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
}

export default function App() {
  return (
    <MarketplaceProvider>
      <MarketplaceRouter />
    </MarketplaceProvider>
  );
}
