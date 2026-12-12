import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusSquare,
  Sliders,
  Layers,
  ShoppingBag,
  Users,
  Boxes,
  Tag,
  MessageSquare,
  Image as ImageIcon,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchAdminProducts,
  fetchAdminOrders,
  fetchAdminCustomers,
  fetchAdminCoupons,
  fetchAdminReviews,
  fetchAdminBanners,
  fetchAdminSettings,
} from '../../services/adminService';
import AdminOverview from '../../components/admin/AdminOverview';
import AdminProductForm from '../../components/admin/AdminProductForm';
import AdminProductsManager from '../../components/admin/AdminProductsManager';
import AdminOrdersManager from '../../components/admin/AdminOrdersManager';
import AdminCategoriesSection from '../../components/admin/AdminCategoriesSection';
import AdminInventorySection from '../../components/admin/AdminInventorySection';
import AdminCustomersSection from '../../components/admin/AdminCustomersSection';
import {
  AdminCouponsSection,
  AdminReviewsSection,
  AdminBannersSection,
} from '../../components/admin/AdminMarketingSections';
import {
  AdminReportsSection,
  AdminSettingsSection,
} from '../../components/admin/AdminReportsAndSettings';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'add-product', label: 'Add Product', icon: PlusSquare },
  { id: 'manage-products', label: 'Manage Products', icon: Sliders },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'coupons', label: 'Coupons', icon: Tag },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'banners', label: 'Banners', icon: ImageIcon },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSection = searchParams.get('section') || 'overview';
  const [activeTab, setActiveTabState] = useState(
    SIDEBAR_ITEMS.some((item) => item.id === initialSection) ? initialSection : 'overview'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [banners, setBanners] = useState([]);
  const [settings, setSettings] = useState(null);

  const [editingProduct, setEditingProduct] = useState(null);

  const setActiveTab = useCallback(
    (tabId) => {
      setActiveTabState(tabId);
      setMobileMenuOpen(false);
      setSearchParams({ section: tabId }, { replace: true });
    },
    [setSearchParams]
  );

  const loadWorkspaceData = useCallback(async () => {
    setLoadError('');
    try {
      const [prods, ords, custs, cpns, revs, bnrs, stgs] = await Promise.all([
        fetchAdminProducts(),
        fetchAdminOrders(),
        fetchAdminCustomers(),
        fetchAdminCoupons(),
        fetchAdminReviews(),
        fetchAdminBanners(),
        fetchAdminSettings(),
      ]);
      setProducts(prods);
      setOrders(ords);
      setCustomers(custs);
      setCoupons(cpns);
      setReviews(revs);
      setBanners(bnrs);
      setSettings(stgs);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load administrator workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.resolve().then(() => {
      if (mounted) loadWorkspaceData();
    });
    return () => {
      mounted = false;
    };
  }, [loadWorkspaceData]);

  const handleSignOut = async () => {
    await signOut();
    showToast('Administrator session closed.', 'info');
    navigate('/admin/login', { replace: true });
  };

  const handleStartAdd = () => {
    setEditingProduct(null);
    setActiveTab('add-product');
  };

  const handleStartEdit = (product) => {
    setEditingProduct(product);
    setActiveTab('add-product');
  };

  const handleProductSaved = (savedProduct, isEdit) => {
    setProducts((prev) => {
      if (isEdit) {
        return prev.map((p) => (p.id === savedProduct.id ? { ...p, ...savedProduct } : p));
      }
      return [savedProduct, ...prev];
    });
    setEditingProduct(null);
    setActiveTab('manage-products');
  };

  const renderSection = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <AdminOverview
            products={products}
            orders={orders}
            customers={customers}
            onNavigateTab={setActiveTab}
          />
        );

      case 'products':
        return (
          <div className="space-y-6">
            <div className="bg-royal-black text-ivory p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-antique-gold/30">
              <div>
                <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
                  Curated Catalog Hub
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl mt-1">
                  VASTRAA Creations ({products.length})
                </h2>
                <p className="font-sans text-xs text-ivory/70 mt-1.5 max-w-xl">
                  Manage heritage couture, menswear, kidswear, footwear, and atelier objects across
                  all 54 subcategories.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleStartAdd}
                  className="inline-flex items-center gap-2 bg-antique-gold text-royal-black px-5 py-2.5 font-sans text-xs uppercase tracking-[0.18em] font-medium hover:bg-ivory transition-colors"
                >
                  <PlusSquare className="w-4 h-4" /> Add Product
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className="inline-flex items-center gap-2 border border-ivory/30 text-ivory px-5 py-2.5 font-sans text-xs uppercase tracking-[0.18em] hover:border-antique-gold transition-colors"
                >
                  <Boxes className="w-4 h-4" /> Inventory Ledger
                </button>
              </div>
            </div>

            <AdminProductsManager
              products={products}
              onProductsChange={setProducts}
              onEditProduct={handleStartEdit}
              onAddNew={handleStartAdd}
            />
          </div>
        );

      case 'add-product':
        return (
          <AdminProductForm
            editingProduct={editingProduct}
            onSaved={handleProductSaved}
            onCancel={() => {
              setEditingProduct(null);
              setActiveTab('manage-products');
            }}
          />
        );

      case 'manage-products':
        return (
          <AdminProductsManager
            products={products}
            onProductsChange={setProducts}
            onEditProduct={handleStartEdit}
            onAddNew={handleStartAdd}
          />
        );

      case 'categories':
        return (
          <AdminCategoriesSection
            products={products}
            onFilterByDepartment={() => setActiveTab('manage-products')}
            onAddNewInDepartment={handleStartAdd}
          />
        );

      case 'orders':
        return <AdminOrdersManager orders={orders} onOrdersChange={setOrders} />;

      case 'customers':
        return <AdminCustomersSection customers={customers} orders={orders} />;

      case 'inventory':
        return <AdminInventorySection products={products} onProductsChange={setProducts} />;

      case 'coupons':
        return <AdminCouponsSection coupons={coupons} onCouponsChange={setCoupons} />;

      case 'reviews':
        return <AdminReviewsSection reviews={reviews} onReviewsChange={setReviews} />;

      case 'banners':
        return <AdminBannersSection banners={banners} onBannersChange={setBanners} />;

      case 'reports':
        return <AdminReportsSection products={products} orders={orders} />;

      case 'settings':
        return <AdminSettingsSection settings={settings} onSettingsChange={setSettings} />;

      default:
        return (
          <AdminOverview
            products={products}
            orders={orders}
            customers={customers}
            onNavigateTab={setActiveTab}
          />
        );
    }
  };

  return (
    <div className="bg-ivory min-h-screen flex flex-col">
      {/* Top Executive Header */}
      <header className="bg-royal-black text-ivory border-b border-antique-gold/30 relative z-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 border border-ivory/20 text-ivory hover:border-antique-gold"
              aria-label="Toggle admin navigation"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-antique-gold shrink-0" />
              <div>
                <p className="font-serif text-lg tracking-[0.2em] text-ivory leading-none">
                  VASTRAA <span className="text-antique-gold text-xs tracking-[0.25em] ml-1">ADMIN</span>
                </p>
                <p className="font-sans text-[10px] text-ivory/55 hidden sm:block mt-0.5">
                  Executive Atelier Control &bull; {user?.email || 'Administrator'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                loadWorkspaceData();
              }}
              className="inline-flex items-center gap-1.5 border border-ivory/25 px-3 py-1.5 font-sans text-[10px] uppercase tracking-[0.16em] text-ivory/85 hover:border-antique-gold hover:text-antique-gold transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 border border-antique-gold/50 px-3 py-1.5 font-sans text-[10px] uppercase tracking-[0.16em] text-antique-gold hover:bg-antique-gold hover:text-royal-black transition-colors"
            >
              Storefront <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-[1600px] w-full mx-auto flex relative">
        {/* Desktop & Mobile Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-0 top-16 z-40 block bg-royal-black/40 lg:static lg:bg-transparent' : 'hidden lg:block'
          } lg:w-64 shrink-0`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <nav
            aria-label="Admin sidebar navigation"
            className="w-64 h-full lg:min-h-[calc(100vh-4rem)] bg-pure-white border-r border-champagne-beige py-5 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-0.5 px-3">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'add-product') setEditingProduct(null);
                      setActiveTab(item.id);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left font-sans text-xs transition-colors ${
                      isActive
                        ? 'bg-royal-black text-ivory font-medium border-l-2 border-antique-gold'
                        : 'text-royal-black/75 hover:bg-ivory hover:text-royal-black'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-antique-gold' : 'text-royal-black/50'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="px-3 pt-4 mt-6 border-t border-champagne-beige">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left font-sans text-xs text-red-700 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {loading ? (
            <div className="bg-pure-white border border-champagne-beige p-12 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-antique-gold border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="font-sans text-xs uppercase tracking-[0.2em] text-royal-black/60">
                Synchronizing Atelier Ledger...
              </p>
            </div>
          ) : loadError ? (
            <div className="bg-pure-white border border-red-200 p-8 text-center space-y-4">
              <p className="font-serif text-xl text-royal-black">Unable to load dashboard</p>
              <p className="font-sans text-xs text-red-700">{loadError}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  loadWorkspaceData();
                }}
                className="inline-flex items-center gap-2 bg-royal-black text-ivory px-5 py-2.5 font-sans text-xs uppercase tracking-[0.18em]"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : (
            renderSection()
          )}
        </main>
      </div>
    </div>
  );
}
