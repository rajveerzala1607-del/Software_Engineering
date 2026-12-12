import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Edit3,
  Package,
  Truck,
  Heart,
  ShoppingBag,
  MapPin,
  Lock,
  LogOut,
  MailWarning,
  RefreshCw,
  ShieldCheck,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import { fetchUserOrders } from '../services/orderService';
import { fetchSavedAddresses } from '../services/userService';
import { PRODUCTS } from '../data/catalog';
import Breadcrumbs from '../components/common/Breadcrumbs';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/LoadingState';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';
import ProfileSection from '../components/account/ProfileSection';
import OrdersSection from '../components/account/OrdersSection';
import AddressesSection from '../components/account/AddressesSection';
import SecuritySection from '../components/account/SecuritySection';

const NAV_TABS = [
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'edit-profile', label: 'Edit Profile', icon: Edit3 },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'tracking', label: 'Order Tracking', icon: Truck },
  { id: 'wishlist', label: 'My Wishlist', icon: Heart },
  { id: 'cart', label: 'Shopping Cart', icon: ShoppingBag },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'password', label: 'Change Password', icon: Lock },
];

export default function AccountPage() {
  const {
    user,
    isAdmin,
    signOut,
    resendVerificationEmail,
    refreshUser,
  } = useAuth();
  const { wishlistIds, wishlistCount } = useWishlist();
  const {
    items: cartItems,
    summary: cartSummary,
    updateQuantity,
    removeItem,
  } = useCart();
  const { format } = useCurrency();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    NAV_TABS.some((t) => t.id === urlTab) ? urlTab : 'profile'
  );

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    if (urlTab && NAV_TABS.some((t) => t.id === urlTab)) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  useEffect(() => {
    let active = true;
    if (user?.uid) {
      Promise.resolve().then(() => {
        if (active) setOrdersLoading(true);
      });
      Promise.all([
        fetchUserOrders(user.uid),
        fetchSavedAddresses(user.uid),
      ])
        .then(([orderList, addrList]) => {
          if (!active) return;
          setOrders(orderList);
          setAddresses(addrList);
        })
        .finally(() => {
          if (active) setOrdersLoading(false);
        });
    }
    return () => {
      active = false;
    };
  }, [user?.uid]);

  if (!user) return <PageLoader label="Accessing Private Circle…" />;

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleSignOut = async () => {
    await signOut();
    showToast('Signed out of your atelier session.');
    navigate('/login', { replace: true });
  };

  const handleResendVerification = async () => {
    setSendingVerify(true);
    try {
      await resendVerificationEmail();
      showToast('Verification link sent to your email address.', 'success');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSendingVerify(false);
    }
  };

  const handleRefreshStatus = async () => {
    setRefreshing(true);
    try {
      const updated = await refreshUser();
      if (updated?.emailVerified) {
        showToast('Email verification confirmed.', 'success');
      } else {
        showToast('Email is not yet verified. Please check your inbox.');
      }
    } catch (err) {
      showToast(err.message);
    } finally {
      setRefreshing(false);
    }
  };

  const savedWishlistProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Customer Dashboard' }]} />

      {/* Top Welcome Bar */}
      <div className="mt-6 mb-8 pb-7 border-b border-champagne-beige flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-1.5">
            VASTRAA Private Circle
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-royal-black">
            Welcome, {user.displayName}
          </h1>
          <p className="text-xs text-royal-black/60 mt-1">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-royal-black text-antique-gold border border-antique-gold text-[10px] tracking-[0.2em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-royal-black text-[10px] tracking-[0.2em] uppercase hover:bg-royal-black hover:text-ivory transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Email Verification Notice */}
      {!user.emailVerified && (
        <div className="mb-8 p-5 bg-pure-white border border-antique-gold flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <MailWarning className="w-5 h-5 text-antique-gold-dark shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-royal-black">
                Email Verification Pending
              </p>
              <p className="text-xs text-royal-black/70 mt-1">
                Confirm the verification link dispatched to <strong>{user.email}</strong>.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={sendingVerify}
              onClick={handleResendVerification}
              className="px-4 py-2 bg-royal-black text-ivory text-[10px] tracking-[0.18em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-50"
            >
              {sendingVerify ? 'Sending…' : 'Resend Link'}
            </button>
            <button
              type="button"
              disabled={refreshing}
              onClick={handleRefreshStatus}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-champagne-beige bg-ivory text-[10px] tracking-[0.18em] uppercase hover:border-royal-black"
            >
              <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
              Check Status
            </button>
          </div>
        </div>
      )}

      {/* Mobile Tab Selector */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto scrollbar-hide pb-4 mb-6 border-b border-champagne-beige">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-[10px] tracking-[0.18em] uppercase border transition-colors ${
                active
                  ? 'bg-royal-black text-ivory border-royal-black'
                  : 'bg-pure-white text-royal-black/80 border-champagne-beige'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-pure-white border border-champagne-beige sticky top-28">
          <nav aria-label="Customer Dashboard Menu" className="divide-y divide-champagne-beige/60">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`w-full px-5 py-4 flex items-center justify-between text-left text-xs tracking-[0.16em] uppercase transition-colors ${
                    active
                      ? 'bg-royal-black text-ivory font-medium'
                      : 'text-royal-black/80 hover:bg-ivory hover:text-royal-black'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        active ? 'text-antique-gold' : 'text-antique-gold-dark'
                      }`}
                    />
                    {tab.label}
                  </span>
                  {tab.id === 'orders' && orders.length > 0 && (
                    <span className="text-[10px] opacity-75">{orders.length}</span>
                  )}
                  {tab.id === 'wishlist' && wishlistCount > 0 && (
                    <span className="text-[10px] opacity-75">{wishlistCount}</span>
                  )}
                  {tab.id === 'cart' && cartSummary.itemCount > 0 && (
                    <span className="text-[10px] opacity-75">{cartSummary.itemCount}</span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full px-5 py-4 flex items-center gap-3 text-left text-xs tracking-[0.16em] uppercase text-red-700 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </nav>
        </aside>

        {/* Active Section Panel */}
        <div className="lg:col-span-9">
          {activeTab === 'profile' && (
            <ProfileSection
              mode="view"
              onSwitchToEdit={() => selectTab('edit-profile')}
              stats={{
                ordersCount: orders.length,
                wishlistCount,
                cartCount: cartSummary.itemCount,
                addressesCount: addresses.length,
              }}
            />
          )}

          {activeTab === 'edit-profile' && <ProfileSection mode="edit" />}

          {activeTab === 'orders' && (
            <OrdersSection
              orders={orders}
              loading={ordersLoading}
              initialView="list"
              onOrdersChange={setOrders}
            />
          )}

          {activeTab === 'tracking' && (
            <OrdersSection
              orders={orders}
              loading={ordersLoading}
              initialView="tracking"
              onOrdersChange={setOrders}
            />
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <div className="flex items-end justify-between border-b border-champagne-beige pb-4">
                <div>
                  <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
                    Saved Pieces
                  </p>
                  <h2 className="font-serif text-3xl text-royal-black">My Wishlist</h2>
                </div>
                <span className="text-xs uppercase tracking-[0.16em] text-royal-black/60">
                  {savedWishlistProducts.length} Items
                </span>
              </div>

              {savedWishlistProducts.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  eyebrow="Saved Wardrobe"
                  title="Your Wishlist Is Empty"
                  description="Save sarees, kurtas, footwear, and accessories as you explore the VASTRAA archive."
                  actionLabel="Explore Collections"
                  actionTo="/collections"
                />
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-10">
                  {savedWishlistProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickView={setQuickViewProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'cart' && (
            <div className="space-y-6">
              <div className="flex items-end justify-between border-b border-champagne-beige pb-4">
                <div>
                  <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
                    Atelier Selection
                  </p>
                  <h2 className="font-serif text-3xl text-royal-black">Shopping Cart</h2>
                </div>
                <span className="text-xs uppercase tracking-[0.16em] text-royal-black/60">
                  {cartSummary.itemCount} Items
                </span>
              </div>

              {cartItems.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  eyebrow="Shopping Bag"
                  title="Your Bag Is Empty"
                  description="Add creations from our collections or wishlist to prepare your acquisition."
                  actionLabel="Explore Archive"
                  actionTo="/collections"
                />
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.key}
                      className="p-5 bg-pure-white border border-champagne-beige flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <Link
                          to={`/product/${item.slug}`}
                          className="w-16 h-20 bg-champagne-beige/30 shrink-0 overflow-hidden"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div>
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-serif text-lg text-royal-black hover:text-antique-gold-dark"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-royal-black/60">
                            {item.color} · {item.size}
                          </p>
                          <p className="text-xs font-medium text-royal-black mt-1">
                            {format(item.priceINR)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="inline-flex items-center border border-champagne-beige bg-ivory">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-medium text-royal-black w-24 text-right">
                          {format(item.priceINR * item.quantity)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-royal-black/45 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="p-6 bg-pure-white border border-champagne-beige flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/55">
                        Estimated Bag Total
                      </p>
                      <p className="font-serif text-2xl text-royal-black mt-0.5">
                        {format(cartSummary.totalINR)}
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <Link
                        to="/cart"
                        className="px-5 py-3 border border-royal-black text-[10px] tracking-[0.2em] uppercase hover:bg-champagne-beige/40"
                      >
                        Full Bag View
                      </Link>
                      <Link
                        to="/checkout"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-royal-black text-ivory text-[10px] tracking-[0.2em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
                      >
                        Proceed to Checkout
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <AddressesSection
              addresses={addresses}
              onAddressesChange={setAddresses}
            />
          )}

          {activeTab === 'password' && <SecuritySection />}
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
