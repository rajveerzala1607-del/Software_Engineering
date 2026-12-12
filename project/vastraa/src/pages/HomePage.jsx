import { useState, useEffect, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Crown,
  Sparkles,
  ShieldCheck,
  Scissors,
  Globe,
  Check,
} from 'lucide-react';
import { fetchProducts } from '../services/productService';
import { ATELIER_PILLARS } from '../data/editorial';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';
import { ProductGridSkeleton } from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';

const SHOP_CATEGORIES = [
  {
    name: 'Women',
    subtitle: 'Sarees & Couture',
    image: '/images/prod-saree-ivory.jpg',
    to: '/collections/women',
  },
  {
    name: 'Men',
    subtitle: 'Bandhgalas & Sherwanis',
    image: '/images/prod-men-jodhpuri.jpg',
    to: '/collections/men',
  },
  {
    name: 'Kids',
    subtitle: 'Junior Heritage',
    image: '/images/prod-kids-girl-dress.jpg',
    to: '/collections/kids',
  },
  {
    name: 'Footwear',
    subtitle: 'Mojaris & Juttis',
    image: '/images/prod-footwear-mojari.jpg',
    to: '/collections/footwear',
  },
  {
    name: 'Accessories',
    subtitle: 'Potlis & Clutches',
    image: '/images/prod-clutch-gold.jpg',
    to: '/collections/accessories',
  },
  {
    name: 'Heirloom Stoles',
    subtitle: 'Banarasi Brocades',
    image: '/images/prod-dupatta-gold.jpg',
    to: '/collections/stoles',
  },
];

const DEPARTMENT_BANNERS = [
  {
    eyebrow: 'Menswear Atelier',
    title: 'Men’s Ceremonial & Tailoring',
    description:
      'Structured Jodhpuri bandhgalas, hand-textured chikankari sherwanis, and Banarasi silk kurtas.',
    image: '/images/banner-men.jpg',
    to: '/collections/men',
    cta: 'Shop Men',
  },
  {
    eyebrow: 'Womenswear Couture',
    title: 'Women’s Heritage & Drapes',
    description:
      'Luminous Katan tissue sarees, 24-kali champagne organza anarkalis, and zardozi bridal sets.',
    image: '/images/banner-women-campaign.jpg',
    to: '/collections/women',
    cta: 'Shop Women',
  },
  {
    eyebrow: 'Junior Atelier',
    title: 'Kids’ Festive Mulmul & Silk',
    description:
      'Breathable organic cotton-silk kurtas and miniature organza silhouettes crafted for comfort.',
    image: '/images/banner-kids-campaign.jpg',
    to: '/collections/kids',
    cta: 'Shop Kids',
  },
];

const SERVICE_BADGES = [
  {
    icon: Globe,
    title: 'Global Insured Dispatch',
    text: 'Complimentary white-glove delivery across India above ₹25,000 and worldwide courier.',
  },
  {
    icon: Scissors,
    title: 'Bespoke Tailoring',
    text: 'Made-to-measure blouse finishing and custom silhouette adjustments by master tailors.',
  },
  {
    icon: Sparkles,
    title: 'Silk Mark Certified',
    text: 'Authentic handloom mulberry, Katan, and tested zari woven across India’s heritage guilds.',
  },
  {
    icon: ShieldCheck,
    title: 'Archival Packaging',
    text: 'Delivered in breathable unbleached muslin wraps and gold-embossed keepsake boxes.',
  },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const outletCtx = useOutletContext() || {};
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchProducts({ sortBy: 'featured' });
      setProducts(items);
    } catch (err) {
      setError(err.message || 'Could not load curated collections.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const trendingNow = products.filter((p) => p.isTrending).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestseller).slice(0, 4);
  const footwearAndAccessories = products
    .filter((p) => p.category === 'footwear' || p.category === 'accessories')
    .slice(0, 4);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    setNewsletterEmail('');
    showToast('Welcome to the VASTRAA Journal & Private Previews.', 'success');
  };

  return (
    <div>
      {/* 1-4. Full-Screen Cinematic Luxury Hero Banner */}
      <section className="relative min-h-[82vh] lg:min-h-[90vh] flex items-end bg-royal-black overflow-hidden">
        <img
          src="/images/hero-editorial.jpg"
          alt="VASTRAA Luxury Indian Fashion Editorial"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-royal-black/85 via-royal-black/35 to-royal-black/20" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pb-16 sm:pb-24 pt-28">
          <div className="max-w-2xl text-ivory">
            <p className="text-[10px] sm:text-[11px] tracking-[0.34em] uppercase text-antique-gold mb-3">
              VASTRAA · Couture &amp; Ready-to-Wear
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[72px] font-normal tracking-[0.04em] leading-[1.03] text-ivory uppercase">
              DISCOVER YOUR STYLE
            </h1>
            <p className="mt-4 text-base sm:text-xl text-ivory/90 max-w-xl leading-relaxed font-serif italic">
              Where Indian Heritage Meets Modern Fashion.
            </p>
            <p className="mt-3 text-xs sm:text-sm text-ivory/75 max-w-lg leading-relaxed">
              Handwoven Banarasi sarees, sculpted Jodhpuri bandhgalas, junior heritage edits, and artisan mojaris crafted with quiet precision.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/collections/men"
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-ivory text-royal-black text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-antique-gold transition-colors duration-300"
              >
                Shop Men
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/collections/women"
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-antique-gold text-royal-black text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-ivory transition-colors duration-300"
              >
                Shop Women
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-champagne-beige">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
              Autumn / Winter ’26
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/collections/new-arrivals"
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-royal-black hover:text-antique-gold-dark transition-colors"
          >
            View All New Arrivals
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadCatalog} />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 6. Shop By Category Section */}
      <section className="bg-pure-white/55 border-y border-champagne-beige py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
              Curated Departments
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black">
              Shop By Category
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {SHOP_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={cat.to}
                className="group block text-center"
              >
                <div className="aspect-[3/4] overflow-hidden bg-champagne-beige/30 border border-champagne-beige group-hover:border-antique-gold transition-colors">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-luxury"
                  />
                </div>
                <h3 className="font-serif text-lg text-royal-black mt-3 group-hover:text-antique-gold-dark transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[10px] tracking-[0.16em] uppercase text-royal-black/55 mt-0.5">
                  {cat.subtitle}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Men, Women & Kids Collection Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
              The House Worlds
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black">
              Men, Women &amp; Kids
            </h2>
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-royal-black hover:text-antique-gold-dark border-b border-royal-black/30 pb-1 self-start sm:self-auto"
          >
            Explore All Collections
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {DEPARTMENT_BANNERS.map((banner) => (
            <Link
              key={banner.title}
              to={banner.to}
              className="group relative aspect-[3/4] overflow-hidden bg-royal-black flex items-end"
            >
              <img
                src={banner.image}
                alt={banner.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700 ease-luxury"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-royal-black/90 via-royal-black/30 to-transparent" />
              <div className="relative z-10 p-6 sm:p-8 text-ivory">
                <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold mb-1.5">
                  {banner.eyebrow}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-ivory">
                  {banner.title}
                </h3>
                <p className="text-xs text-ivory/75 mt-2 leading-relaxed">
                  {banner.description}
                </p>
                <span className="inline-flex items-center gap-2 mt-5 text-[10px] tracking-[0.24em] uppercase text-antique-gold group-hover:gap-3 transition-all">
                  {banner.cta} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Trending Now Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pb-16 sm:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-champagne-beige">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
              In High Demand
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black">
              Trending Now
            </h2>
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-royal-black hover:text-antique-gold-dark transition-colors"
          >
            View Complete Edit
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7">
            {trendingNow.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 9. Full-Width Premium Ethnic Collection & Craftsmanship Campaign Banner */}
      <section className="relative w-full min-h-[540px] lg:min-h-[640px] bg-royal-black text-ivory my-8 sm:my-16 overflow-hidden flex items-center">
        <img
          src="/images/banner-craft.jpg"
          alt="VASTRAA Premium Ethnic Zardozi & Banarasi Collection"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-royal-black/95 via-royal-black/80 to-royal-black/45" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[10px] tracking-[0.32em] uppercase text-antique-gold">
              Full-Width Campaign &bull; The Royal Ethnic Edit
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-ivory leading-[1.08]">
              Noor-e-Banaras &amp; Dastoor Couture
            </h2>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-xl">
              Every VASTRAA creation honours Indian handcraftsmanship without visual noise—uniting kadhua Banarasi brocades, featherlight Chanderi weaves, and hand-worked zardozi with disciplined modern tailoring.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/collections/bridal"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-antique-gold text-royal-black text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-ivory transition-colors duration-300"
              >
                Explore Ethnic Couture
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/atelier"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-ivory/35 text-ivory text-[11px] tracking-[0.24em] uppercase hover:border-antique-gold hover:text-antique-gold transition-colors duration-300"
              >
                The Atelier
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
            {ATELIER_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="bg-royal-black/75 backdrop-blur-sm border border-antique-gold/30 p-5 flex gap-4 items-start"
              >
                <span className="font-serif text-2xl text-antique-gold shrink-0 leading-none mt-0.5">
                  {pillar.number}
                </span>
                <div>
                  <h3 className="text-[11px] tracking-[0.22em] uppercase text-ivory font-medium">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-ivory/70 mt-1.5 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Footwear & Accessories Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <Link
            to="/collections/footwear"
            className="group relative aspect-[16/10] overflow-hidden bg-royal-black flex items-end"
          >
            <img
              src="/images/banner-footwear-campaign.jpg"
              alt="Handcrafted Jaipur Mojaris & Italian Leather Loafers"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700 ease-luxury"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-royal-black/85 via-royal-black/25 to-transparent" />
            <div className="relative z-10 p-7 sm:p-9 text-ivory">
              <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold mb-1.5">
                Artisanal Steps
              </p>
              <h3 className="font-serif text-3xl font-normal">
                Handcrafted Footwear
              </h3>
              <p className="text-xs text-ivory/75 mt-1.5 max-w-sm">
                Palace mojaris and full-grain leather loafers with double-cushioned soles.
              </p>
              <span className="inline-flex items-center gap-2 mt-4 text-[10px] tracking-[0.22em] uppercase text-antique-gold">
                Shop Footwear <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/collections/accessories"
            className="group relative aspect-[16/10] overflow-hidden bg-royal-black flex items-end"
          >
            <img
              src="/images/banner-accessories-campaign.jpg"
              alt="Watches, Leather Bags, Belts & Zardozi Clutches"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700 ease-luxury"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-royal-black/85 via-royal-black/25 to-transparent" />
            <div className="relative z-10 p-7 sm:p-9 text-ivory">
              <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold mb-1.5">
                Atelier Objects
              </p>
              <h3 className="font-serif text-3xl font-normal">
                Watches, Bags &amp; Clutches
              </h3>
              <p className="text-xs text-ivory/75 mt-1.5 max-w-sm">
                Heirloom timepieces, full-grain calfskin bags, and botanical zardozi potlis.
              </p>
              <span className="inline-flex items-center gap-2 mt-4 text-[10px] tracking-[0.22em] uppercase text-antique-gold">
                Shop Accessories <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>

        {!loading && footwearAndAccessories.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7">
            {footwearAndAccessories.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 11. Best Sellers Section */}
      <section className="bg-champagne-beige/30 border-y border-champagne-beige py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-champagne-beige">
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
                Collector Favorites
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase text-royal-black hover:text-antique-gold-dark transition-colors"
            >
              Shop All Icons
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7">
              {bestSellers.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 12. Exclusive VASTRAA Membership Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
        <div className="bg-royal-black text-ivory border border-antique-gold/40 p-8 sm:p-14 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-[10px] tracking-[0.28em] uppercase text-antique-gold">
              <Crown className="w-4 h-4" />
              <span>Exclusive Membership</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-ivory leading-tight">
              The VASTRAA Private Circle
            </h2>
            <p className="text-sm text-ivory/75 max-w-xl leading-relaxed">
              Enjoy early access to limited-loom Banarasi editions, complimentary bespoke tailoring at our flagship salons, private trunk show invitations, and priority white-glove concierge.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 text-xs text-ivory/85">
              <span className="inline-flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                48-Hour Archive Preview
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                Bespoke Alterations
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                Dedicated Stylist
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-4">
            {isAuthenticated ? (
              <Link
                to="/account"
                className="px-8 py-4 bg-antique-gold text-royal-black text-[11px] tracking-[0.24em] uppercase font-medium text-center hover:bg-ivory transition-colors"
              >
                Open Member Portal
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => outletCtx.openAuthModal?.()}
                className="px-8 py-4 bg-antique-gold text-royal-black text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-ivory transition-colors"
              >
                Join Private Circle
              </button>
            )}
            <Link
              to="/atelier"
              className="px-8 py-4 border border-ivory/35 text-ivory text-[11px] tracking-[0.24em] uppercase text-center hover:border-antique-gold hover:text-antique-gold transition-colors"
            >
              Book Salon Appointment
            </Link>
          </div>
        </div>
      </section>

      {/* Atelier Promises Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-y border-champagne-beige py-12">
          {SERVICE_BADGES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex flex-col items-start">
                <Icon className="w-5 h-5 text-antique-gold-dark stroke-[1.4] mb-3" />
                <h3 className="text-[11px] tracking-[0.2em] uppercase text-royal-black font-medium mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs text-royal-black/65 leading-relaxed">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 13. Newsletter Subscription Section */}
      <section className="bg-pure-white border-t border-champagne-beige py-16 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[10px] tracking-[0.3em] uppercase text-antique-gold-dark mb-2.5">
            The VASTRAA Journal
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black">
            Receive Seasonal Lookbooks &amp; Private Invitations
          </h2>
          <p className="text-xs sm:text-sm text-royal-black/65 mt-3 max-w-lg mx-auto leading-relaxed">
            Subscribe to hear first about capsule couture drops, artisan stories from Varanasi and Jaipur, and private salon previews.
          </p>

          {subscribed ? (
            <div className="mt-8 inline-flex items-center gap-2 px-6 py-3.5 bg-ivory border border-antique-gold text-xs text-royal-black">
              <Check className="w-4 h-4 text-antique-gold-dark" />
              <span>You are subscribed to the VASTRAA Journal.</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mt-8 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
            >
              <label htmlFor="home-newsletter-email" className="sr-only">
                Email Address
              </label>
              <input
                id="home-newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3.5 bg-ivory border border-champagne-beige text-sm text-royal-black placeholder:text-royal-black/45 focus:outline-none focus:border-royal-black"
              />
              <button
                type="submit"
                className="px-7 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
