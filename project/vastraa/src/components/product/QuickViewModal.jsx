import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Heart, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';
import SafeImage from '../common/SafeImage';

export default function QuickViewModal({ product, onClose }) {
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { format } = useCurrency();
  const { showToast } = useToast();

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || 'Free Size');
      setSelectedColor(product.colors?.[0]?.name || 'Signature');
      setActiveImageIdx(0);
    }
  }, [product]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && product) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const saved = isWishlisted(product.id);
  const isAvailable = product.inStock !== false && (product.stockCount ?? 1) > 0;
  const discountPercent =
    product.originalPriceINR && product.originalPriceINR > product.priceINR
      ? Math.round(((product.originalPriceINR - product.priceINR) / product.originalPriceINR) * 100)
      : 0;

  const handleAddToBag = () => {
    addItem(product, { size: selectedSize, color: selectedColor, quantity: 1 });
    showToast(`Added “${product.name}” to your shopping bag.`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-royal-black/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 bg-ivory text-royal-black w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-champagne-beige shadow-2xl grid grid-cols-1 md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 flex items-center justify-center bg-ivory/90 text-royal-black hover:bg-royal-black hover:text-ivory transition-colors border border-champagne-beige"
        >
          <X className="w-4 h-4 stroke-[1.5]" />
        </button>

        {/* Image Gallery */}
        <div className="md:col-span-6 bg-champagne-beige/30 flex flex-col justify-between p-4 gap-3">
          <div className="aspect-[3/4] overflow-hidden bg-ivory">
            <SafeImage
              src={product.images?.[activeImageIdx] || product.images?.[0]}
              alt={product.name}
              department={product.department || product.category}
              subcategory={product.subcategory}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(0, 4).map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[3/4] overflow-hidden border transition-all ${
                    activeImageIdx === idx
                      ? 'border-royal-black ring-1 ring-royal-black'
                      : 'border-champagne-beige opacity-70 hover:opacity-100'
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

        {/* Details */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark">
                {product.brand || product.collection} · {product.subcategoryLabel || product.craftOrigin}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1 font-normal leading-tight">
                {product.name}
              </h2>
              <p className="text-xs text-royal-black/65 mt-1">{product.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-lg font-medium text-royal-black">
                {format(product.priceINR)}
              </span>
              {product.originalPriceINR && (
                <span className="text-sm text-royal-black/40 line-through">
                  {format(product.originalPriceINR)}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-[10px] tracking-[0.16em] uppercase text-antique-gold-dark font-medium">
                  Save {discountPercent}%
                </span>
              )}
              <span
                className={`text-[10px] tracking-[0.16em] uppercase ${
                  isAvailable ? 'text-emerald-800' : 'text-red-700'
                }`}
              >
                {isAvailable ? `In Stock (${product.stockCount})` : 'Out of Stock'}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-royal-black/75 leading-relaxed">
              {product.description}
            </p>
            <p className="text-[11px] text-royal-black/70">
              <strong className="font-medium text-royal-black">Fabric:</strong> {product.fabric}
            </p>

            {/* Color Selection */}
            {product.colors?.length > 0 && (
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/60 mb-2">
                  Shade: <span className="text-royal-black">{selectedColor}</span>
                </p>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      title={c.name}
                      className={`w-7 h-7 rounded-full border p-0.5 transition-all ${
                        selectedColor === c.name
                          ? 'border-royal-black scale-110'
                          : 'border-champagne-beige'
                      }`}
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

            {/* Size Selection */}
            {product.sizes?.length > 0 && (
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/60 mb-2">
                  Select Size / Drape
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3.5 py-2 text-[11px] tracking-wider uppercase border transition-colors ${
                        selectedSize === sz
                          ? 'bg-royal-black text-ivory border-royal-black'
                          : 'bg-pure-white/80 text-royal-black border-champagne-beige hover:border-royal-black'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-antique-gold-dark bg-champagne-beige/30 px-3 py-2 border border-champagne-beige">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{product.leadTime}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-champagne-beige">
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={!isAvailable}
                onClick={handleAddToBag}
                className="flex-1 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAvailable ? 'Add to Shopping Bag' : 'Currently Out of Stock'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product.id);
                  showToast(added ? 'Saved to wishlist.' : 'Removed from wishlist.');
                }}
                aria-label="Toggle wishlist"
                className={`w-12 flex items-center justify-center border transition-colors ${
                  saved
                    ? 'bg-royal-black text-antique-gold border-royal-black'
                    : 'border-champagne-beige bg-pure-white text-royal-black hover:border-royal-black'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="w-full py-2 inline-flex items-center justify-center gap-1.5 text-[10px] tracking-[0.22em] uppercase text-royal-black/75 hover:text-antique-gold-dark transition-colors"
            >
              View Full Couture Details
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
