import { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { MEGA_MENUS } from '../../data/editorial';
import AnnouncementBar from './AnnouncementBar';
import SearchOverlay from './SearchOverlay';

const NAV_ITEMS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Men', to: '/collections/men', megaKey: 'men' },
  { label: 'Women', to: '/collections/women', megaKey: 'women' },
  { label: 'Kids', to: '/collections/kids', megaKey: 'kids' },
  { label: 'Footwear', to: '/collections/footwear' },
  { label: 'Accessories', to: '/collections/accessories' },
  { label: 'New Arrivals', to: '/collections/new-arrivals' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMega, setActiveMega] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const closeTimerRef = useRef(null);

  const { summary, openCart } = useCart();
  const { wishlistCount } = useWishlist();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveMega(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleMegaEnter = (key) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveMega(key || null);
  };

  const handleMegaLeave = () => {
    closeTimerRef.current = setTimeout(() => {
      setActiveMega(null);
    }, 140);
  };

  const closeAllMenus = () => {
    setActiveMega(null);
    setMobileOpen(false);
  };

  const activeMegaData = activeMega ? MEGA_MENUS[activeMega] : null;

  return (
    <>
      <header
        className="sticky top-0 z-40 w-full"
        onMouseLeave={handleMegaLeave}
      >
        <AnnouncementBar />

        <div
          className={`transition-all duration-300 border-b ${
            scrolled
              ? 'bg-ivory/95 backdrop-blur-md border-champagne-beige shadow-sm'
              : 'bg-ivory/95 backdrop-blur-sm border-champagne-beige/80'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-3">
            {/* Left: Mobile Menu Button + Premium Gold VASTRAA Logo */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-1.5 -ml-1.5 text-royal-black hover:text-antique-gold-dark transition-colors"
              >
                <Menu className="w-5 h-5 stroke-[1.5]" />
              </button>

              <Link
                to="/"
                onClick={closeAllMenus}
                className="flex items-center gap-2.5 group"
                aria-label="VASTRAA Home"
              >
                {/* Gold Emblem */}
                <span className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-royal-black border border-antique-gold text-antique-gold font-serif text-sm sm:text-base tracking-wider shrink-0 group-hover:bg-antique-gold group-hover:text-royal-black transition-colors duration-300">
                  V
                </span>
                <span className="flex flex-col">
                  <span className="font-serif text-lg sm:text-[22px] tracking-[0.28em] text-antique-gold-dark font-medium leading-none group-hover:text-royal-black transition-colors">
                    VASTRAA
                  </span>
                  <span className="hidden xl:block text-[7.5px] tracking-[0.28em] uppercase text-royal-black/60 mt-1 leading-none">
                    The Art of Indian Fashion
                  </span>
                </span>
              </Link>
            </div>

            {/* Center: Primary Navigation Links + Mega Menu Triggers */}
            <nav aria-label="Main Navigation" className="hidden lg:flex items-center justify-center gap-4 xl:gap-7">
              {NAV_ITEMS.map((item) => {
                const hasMega = Boolean(item.megaKey);
                const isMegaOpen = hasMega && activeMega === item.megaKey;

                return (
                  <div
                    key={item.label}
                    onMouseEnter={() => handleMegaEnter(item.megaKey)}
                    className="relative py-3"
                  >
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={closeAllMenus}
                      className={({ isActive }) =>
                        `inline-flex items-center gap-1 whitespace-nowrap text-[10.5px] xl:text-[11px] tracking-[0.18em] uppercase transition-colors relative py-1 ${
                          isActive || isMegaOpen
                            ? 'text-royal-black font-medium after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-antique-gold'
                            : 'text-royal-black/80 hover:text-royal-black'
                        }`
                      }
                    >
                      <span>{item.label}</span>
                      {hasMega && (
                        <ChevronDown
                          className={`w-3 h-3 text-antique-gold-dark transition-transform duration-200 ${
                            isMegaOpen ? 'rotate-180' : ''
                          }`}
                        />
                      )}
                    </NavLink>
                  </div>
                );
              })}
            </nav>

            {/* Right: Search, Account, Wishlist, Shopping Bag */}
            <div className="flex items-center justify-end gap-2 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveMega(null);
                  setSearchOpen(true);
                }}
                aria-label="Search archive"
                className="p-1.5 text-royal-black hover:text-antique-gold-dark transition-colors"
              >
                <Search className="w-[18px] h-[18px] stroke-[1.5]" />
              </button>

              <Link
                to={isAuthenticated ? '/account' : '/login'}
                onClick={closeAllMenus}
                aria-label={isAuthenticated ? 'My Atelier Account' : 'Sign In'}
                title={isAuthenticated ? user?.displayName || 'Account' : 'Sign In'}
                className="p-1.5 text-royal-black hover:text-antique-gold-dark transition-colors"
              >
                <User className="w-[18px] h-[18px] stroke-[1.5]" />
              </Link>

              <Link
                to="/wishlist"
                onClick={closeAllMenus}
                aria-label={`Wishlist (${wishlistCount})`}
                className="relative p-1.5 text-royal-black hover:text-antique-gold-dark transition-colors"
              >
                <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-antique-gold text-royal-black text-[9px] font-medium flex items-center justify-center rounded-full">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => {
                  setActiveMega(null);
                  openCart();
                }}
                aria-label={`Shopping bag (${summary.itemCount})`}
                className="relative p-1.5 text-royal-black hover:text-antique-gold-dark transition-colors flex items-center"
              >
                <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
                {summary.itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-royal-black text-ivory text-[9px] font-medium flex items-center justify-center rounded-full">
                    {summary.itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Editorial Mega Menu (Men, Women, Kids) */}
        {activeMegaData && (
          <div
            onMouseEnter={() => handleMegaEnter(activeMega)}
            onMouseLeave={handleMegaLeave}
            className="hidden lg:block absolute left-0 right-0 bg-ivory border-b border-champagne-beige shadow-2xl mega-menu-enter"
          >
            <div className="max-w-7xl mx-auto px-8 py-9 grid grid-cols-12 gap-8 items-start">
              {/* Department Summary */}
              <div className="col-span-3 pr-4 border-r border-champagne-beige">
                <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark mb-1.5">
                  Collection Department
                </p>
                <h3 className="font-serif text-3xl text-royal-black font-normal">
                  {activeMegaData.title}
                </h3>
                <p className="text-xs text-royal-black/65 mt-2 leading-relaxed">
                  {activeMegaData.subtitle}
                </p>
                <Link
                  to={activeMegaData.allTo}
                  onClick={closeAllMenus}
                  className="inline-flex items-center gap-1.5 mt-5 text-[10px] tracking-[0.22em] uppercase text-royal-black font-medium border-b border-antique-gold pb-1 hover:text-antique-gold-dark transition-colors"
                >
                  Explore All
                  <ArrowRight className="w-3 h-3 text-antique-gold-dark" />
                </Link>
              </div>

              {/* Subcategory Columns */}
              <div
                className={`col-span-6 grid gap-6 px-2 ${
                  activeMegaData.columns.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {activeMegaData.columns.map((col) => (
                  <div key={col.heading}>
                    <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark mb-3.5">
                      {col.heading}
                    </p>
                    <ul className="space-y-2">
                      {col.links.map((sub) => (
                        <li key={sub.label}>
                          <Link
                            to={sub.to}
                            onClick={closeAllMenus}
                            className="text-xs text-royal-black/80 hover:text-royal-black hover:pl-1 transition-all inline-flex items-center gap-1.5"
                          >
                            <span>{sub.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Editorial Feature Card */}
              <div className="col-span-3">
                <Link
                  to={activeMegaData.featured.to}
                  onClick={closeAllMenus}
                  className="group block p-3 bg-pure-white/80 border border-champagne-beige hover:border-antique-gold transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-champagne-beige/30 mb-3">
                    <img
                      src={activeMegaData.featured.image}
                      alt={activeMegaData.featured.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <p className="text-[9px] tracking-[0.24em] uppercase text-antique-gold-dark">
                    {activeMegaData.featured.eyebrow}
                  </p>
                  <p className="font-serif text-lg text-royal-black mt-0.5 group-hover:text-antique-gold-dark transition-colors">
                    {activeMegaData.featured.title}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] tracking-[0.18em] uppercase text-royal-black/75">
                    Shop Edit <ArrowRight className="w-3 h-3 text-antique-gold-dark" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Full-Height Drawer with Men/Women/Kids Accordions */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-royal-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed top-0 left-0 bottom-0 w-full max-w-sm bg-ivory text-royal-black flex flex-col justify-between overflow-y-auto shadow-2xl border-r border-champagne-beige drawer-slide-in">
            <div>
              <div className="px-6 h-16 flex items-center justify-between border-b border-champagne-beige">
                <span className="font-serif text-xl tracking-[0.28em] uppercase text-antique-gold-dark">
                  VASTRAA
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-2 text-royal-black hover:text-antique-gold-dark"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              <div className="px-6 py-5 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const mega = item.megaKey ? MEGA_MENUS[item.megaKey] : null;
                  const isExpanded = mobileExpanded === item.megaKey;

                  if (!mega) {
                    return (
                      <NavLink
                        key={item.label}
                        to={item.to}
                        end={item.end}
                        onClick={closeAllMenus}
                        className={({ isActive }) =>
                          `flex items-center justify-between py-3.5 border-b border-champagne-beige/70 text-xs tracking-[0.2em] uppercase ${
                            isActive ? 'text-antique-gold-dark font-medium' : 'text-royal-black'
                          }`
                        }
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="w-4 h-4 text-antique-gold" />
                      </NavLink>
                    );
                  }

                  return (
                    <div key={item.label} className="border-b border-champagne-beige/70">
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExpanded(isExpanded ? null : item.megaKey)
                        }
                        className="w-full flex items-center justify-between py-3.5 text-xs tracking-[0.2em] uppercase text-royal-black"
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-antique-gold transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="pb-4 pl-3 space-y-3">
                          <Link
                            to={mega.allTo}
                            onClick={closeAllMenus}
                            className="block text-[11px] tracking-[0.18em] uppercase text-antique-gold-dark font-medium"
                          >
                            View All {item.label}
                          </Link>
                          {mega.columns.map((col) => (
                            <div key={col.heading} className="space-y-1.5">
                              <p className="text-[9px] tracking-[0.2em] uppercase text-royal-black/50">
                                {col.heading}
                              </p>
                              {col.links.map((sub) => (
                                <Link
                                  key={sub.label}
                                  to={sub.to}
                                  onClick={closeAllMenus}
                                  className="block py-1 text-xs text-royal-black/80"
                                >
                                  {sub.label}
                                </Link>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="pt-3 space-y-1">
                  <Link
                    to="/lookbook"
                    onClick={closeAllMenus}
                    className="flex items-center justify-between py-3 text-xs tracking-[0.2em] uppercase text-royal-black/75"
                  >
                    <span>Lookbook ’26</span>
                    <ChevronRight className="w-4 h-4 text-antique-gold" />
                  </Link>
                  <Link
                    to="/atelier"
                    onClick={closeAllMenus}
                    className="flex items-center justify-between py-3 text-xs tracking-[0.2em] uppercase text-royal-black/75"
                  >
                    <span>The Atelier</span>
                    <ChevronRight className="w-4 h-4 text-antique-gold" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="px-6 py-6 bg-champagne-beige/35 border-t border-champagne-beige space-y-4">
              <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase">
                <span className="text-royal-black/65">Region &amp; Currency</span>
                <span className="text-royal-black font-medium">India · INR (₹)</span>
              </div>

              {isAuthenticated ? (
                <Link
                  to="/account"
                  onClick={closeAllMenus}
                  className="block w-full py-3 text-center bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase"
                >
                  Atelier Account · {user?.displayName}
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={closeAllMenus}
                    className="py-3 text-center bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeAllMenus}
                    className="py-3 text-center border border-royal-black text-royal-black text-[11px] tracking-[0.22em] uppercase"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
