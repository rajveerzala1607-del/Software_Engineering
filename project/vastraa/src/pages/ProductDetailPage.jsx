import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Ruler,
  Sparkles,
  Truck,
  ShieldCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star,
} from 'lucide-react';
import {
  fetchProductBySlug,
  getRelatedProducts,
  getCategoryMeta,
} from '../services/productService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { ProductDetailSkeleton } from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';
import SafeImage from '../components/common/SafeImage';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [openAccordion, setOpenAccordion] = useState('provenance');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { format } = useCurrency();
  const { showToast } = useToast();

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProductBySlug(slug);
      setProduct(data);
      setActiveImageIdx(0);
      setSelectedSize(data.sizes?.[0] || 'Free Size');
      setSelectedColor(data.colors?.[0]?.name || 'Signature');
    } catch (err) {
      setError(err.message || 'Creation could not be retrieved.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  if (loading) return <ProductDetailSkeleton />;
  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <ErrorState
          title="Creation Not Found"
          message={error || 'This piece is not currently available in our archive.'}
          onRetry={loadProduct}
          homeLink
        />
      </div>
    );
  }

  const categoryMeta = getCategoryMeta(product.department || product.category);
  const related = getRelatedProducts(product, 4);
  const saved = isWishlisted(product.id);
  const isAvailable = product.inStock !== false && (product.stockCount ?? 1) > 0;
  const discountPercent =
    product.originalPriceINR && product.originalPriceINR > product.priceINR
      ? Math.round(((product.originalPriceINR - product.priceINR) / product.originalPriceINR) * 100)
      : 0;
  const imagesCount = product.images?.length || 1;

  const handleAddToBag = () => {
    addItem(product, { size: selectedSize, color: selectedColor, quantity: 1 });
    showToast(`Added “${product.name}” to your shopping bag.`, 'success');
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    showToast(
      added ? `Saved “${product.name}” to wishlist.` : `Removed from wishlist.`,
      added ? 'success' : 'info'
    );
  };

  const accordions = [
    {
      id: 'provenance',
      title: 'Fabric & Loom Provenance',
      content: `${product.fabric}. Handcrafted in ${product.craftOrigin}. ${product.artisanNotes}`,
    },
    {
      id: 'care',
      title: 'Archival Care & Storage',
      content: product.care,
    },
    {
      id: 'delivery',
      title: 'White-Glove Dispatch & Alterations',
      content: `${product.leadTime}. Complimentary insured courier across India on orders above ₹25,000, with bespoke blouse or hem adjustments available at our Mumbai, New Delhi, and London salons.`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'Collections', to: '/collections' },
          { label: categoryMeta.name, to: `/collections/${product.department || product.category}` },
          { label: product.name },
        ]}
      />

      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Editorial Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[3/4] bg-champagne-beige/30 border border-champagne-beige/60 overflow-hidden group">
            <SafeImage
              src={product.images?.[activeImageIdx] || product.images?.[0]}
              alt={`${product.name} view ${activeImageIdx + 1}`}
              department={product.department || product.category}
              subcategory={product.subcategory}
              className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-[1.04]"
            />
            {imagesCount > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx((i) => (i - 1 + imagesCount) % imagesCount)
                  }
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-ivory/85 text-royal-black hover:bg-royal-black hover:text-ivory transition-colors border border-champagne-beige"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImageIdx((i) => (i + 1) % imagesCount)}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-ivory/85 text-royal-black hover:bg-royal-black hover:text-ivory transition-colors border border-champagne-beige"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[3/4] overflow-hidden border transition-all ${
                    activeImageIdx === idx
                      ? 'border-royal-black ring-1 ring-royal-black'
                      : 'border-champagne-beige opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    department={product.department || product.category}
                    subcategory={product.subcategory}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Couture Specification & Purchase Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start space-y-6">
          <div className="border-b border-champagne-beige pb-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark">
                {product.brand || product.collection} · {product.subcategoryLabel || product.collection}
              </p>
              <span className="inline-flex items-center gap-1 text-xs text-royal-black/75">
                <Star className="w-3.5 h-3.5 fill-antique-gold text-antique-gold" />
                {product.rating} ({product.reviewCount})
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black mt-2 leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-royal-black/65 mt-1.5">{product.subtitle}</p>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-normal text-royal-black tracking-wide">
                {format(product.priceINR)}
              </span>
              {product.originalPriceINR && (
                <span className="text-sm text-royal-black/40 line-through">
                  {format(product.originalPriceINR)}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="px-2 py-0.5 bg-antique-gold/20 text-antique-gold-dark text-[10px] tracking-[0.16em] uppercase font-medium">
                  Save {discountPercent}%
                </span>
              )}
              <span
                className={`text-[10px] tracking-[0.16em] uppercase font-medium ${
                  isAvailable ? 'text-emerald-800' : 'text-red-700'
                }`}
              >
                {isAvailable
                  ? product.stockCount <= 4
                    ? `Low Stock (${product.stockCount} left)`
                    : `In Stock (${product.stockCount} available)`
                  : 'Currently Out of Stock'}
              </span>
            </div>
          </div>

          <p className="text-sm text-royal-black/80 leading-relaxed">
            {product.description}
          </p>

          {/* Fabric & Origin Pills */}
          <div className="space-y-2 text-xs text-royal-black/80 bg-pure-white/80 border border-champagne-beige p-4">
            <p>
              <strong className="font-medium text-royal-black uppercase tracking-[0.14em] text-[10px]">
                Fabric &amp; Material:{' '}
              </strong>
              {product.fabric}
            </p>
            <p className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-antique-gold-dark shrink-0" />
              <span>
                Origin: <strong className="font-medium text-royal-black">{product.craftOrigin}</strong>
              </span>
            </p>
          </div>

          {/* Color Selector */}
          {product.colors?.length > 0 && (
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-royal-black/60 mb-2.5">
                Colorway: <span className="text-royal-black font-medium">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-8 h-8 rounded-full p-0.5 border transition-all ${
                      selectedColor === c.name
                        ? 'border-royal-black scale-105'
                        : 'border-champagne-beige hover:border-royal-black/50'
                    }`}
                    title={c.name}
                  >
                    <span
                      className="block w-full h-full rounded-full border border-royal-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-[10px] tracking-[0.22em] uppercase text-royal-black/60">
                Select Size / Drape
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-[10px] tracking-[0.18em] uppercase text-antique-gold-dark hover:text-royal-black underline underline-offset-4"
              >
                <Ruler className="w-3 h-3" />
                Atelier Size Guide
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`px-4 py-2.5 text-xs tracking-wider uppercase border transition-colors ${
                    selectedSize === sz
                      ? 'bg-royal-black text-ivory border-royal-black'
                      : 'bg-pure-white text-royal-black border-champagne-beige hover:border-royal-black'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              <button
                type="button"
                disabled={!isAvailable}
                onClick={handleAddToBag}
                className="flex-1 py-4 bg-royal-black text-ivory text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAvailable ? 'Add to Shopping Bag' : 'Out of Stock'}
              </button>
              <button
                type="button"
                onClick={handleWishlist}
                aria-label="Save to wishlist"
                className={`w-14 flex items-center justify-center border transition-colors ${
                  saved
                    ? 'bg-royal-black text-antique-gold border-royal-black'
                    : 'bg-pure-white border-champagne-beige text-royal-black hover:border-royal-black'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px] text-royal-black/70 pt-2">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-antique-gold-dark shrink-0" />
                <span>{product.leadTime}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-antique-gold-dark shrink-0" />
                <span>Silk Mark Certified</span>
              </div>
            </div>
          </div>

          {/* Accordions */}
          <div className="border-t border-champagne-beige pt-2">
            {accordions.map((acc) => {
              const isOpen = openAccordion === acc.id;
              return (
                <div key={acc.id} className="border-b border-champagne-beige">
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                    className="w-full py-4 flex items-center justify-between text-left text-xs tracking-[0.18em] uppercase text-royal-black hover:text-antique-gold-dark transition-colors"
                  >
                    <span>{acc.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-antique-gold-dark transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-xs sm:text-sm text-royal-black/70 leading-relaxed">
                      {acc.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Related Creations */}
      {related.length > 0 && (
        <section className="mt-20 sm:mt-28 pt-12 border-t border-champagne-beige">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark mb-1.5">
                Complete the Ensemble
              </p>
              <h2 className="font-serif text-3xl font-normal text-royal-black">
                Curated Pairings
              </h2>
            </div>
            <Link
              to="/collections"
              className="text-[11px] tracking-[0.2em] uppercase text-royal-black hover:text-antique-gold-dark"
            >
              View Archive
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Atelier Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="VASTRAA Couture Size Chart"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-royal-black/65 backdrop-blur-xs"
            onClick={() => setSizeGuideOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-ivory border border-champagne-beige p-7 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
                  Measurements in Inches
                </p>
                <h3 className="font-serif text-2xl text-royal-black">
                  VASTRAA Couture Size Chart
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="text-xs uppercase tracking-widest text-royal-black/60 hover:text-royal-black"
              >
                Close
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-royal-black/20 text-[10px] uppercase tracking-[0.18em] text-royal-black/60">
                    <th className="py-2.5">Size</th>
                    <th className="py-2.5">Bust</th>
                    <th className="py-2.5">Waist</th>
                    <th className="py-2.5">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-champagne-beige">
                  {[
                    ['XS (34)', '32"', '26"', '35"'],
                    ['S (36)', '34"', '28"', '37"'],
                    ['M (38)', '36"', '30"', '39"'],
                    ['L (40)', '38"', '32"', '41"'],
                    ['XL (42)', '40"', '34"', '43"'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      <td className="py-2.5 font-medium">{row[0]}</td>
                      <td className="py-2.5">{row[1]}</td>
                      <td className="py-2.5">{row[2]}</td>
                      <td className="py-2.5">{row[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-[11px] text-royal-black/65 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-antique-gold-dark shrink-0" />
              For Bespoke orders, our concierge contacts you within 24 hours for custom measurements.
            </p>
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
