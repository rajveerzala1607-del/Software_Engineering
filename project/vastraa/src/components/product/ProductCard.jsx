import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';
import SafeImage from '../common/SafeImage';

export default function ProductCard({ product, onQuickView }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const { format } = useCurrency();
  const { showToast } = useToast();

  const saved = isWishlisted(product.id);
  const primaryImage = product.images?.[0];
  const secondaryImage = product.images?.[1] || primaryImage;
  const isAvailable = product.inStock !== false && (product.stockCount ?? 1) > 0;
  const discountPercent =
    product.originalPriceINR && product.originalPriceINR > product.priceINR
      ? Math.round(((product.originalPriceINR - product.priceINR) / product.originalPriceINR) * 100)
      : 0;

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    showToast(
      added ? `Saved “${product.name}” to wishlist.` : `Removed “${product.name}” from wishlist.`,
      added ? 'success' : 'info'
    );
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes?.[0] || 'Free Size';
    addItem(product, { size: defaultSize, quantity: 1 });
    showToast(`Added “${product.name}” to your bag.`, 'success');
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-champagne-beige/30 border border-champagne-beige/60 group-hover:border-antique-gold/60 transition-colors duration-500">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <SafeImage
            src={primaryImage}
            alt={product.name}
            department={product.department || product.category}
            subcategory={product.subcategory}
            loading="lazy"
            className="w-full h-full object-cover transition-all duration-700 ease-luxury group-hover:opacity-0 group-hover:scale-[1.06]"
          />
          <SafeImage
            src={secondaryImage}
            alt={`${product.name} detail`}
            department={product.department || product.category}
            subcategory={product.subcategory}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-700 ease-luxury group-hover:opacity-100 ${
              product.secondaryCrop || 'group-hover:scale-[1.06]'
            }`}
          />
        </Link>

        {/* Top-left Status Badge */}
        {(!isAvailable || discountPercent > 0 || product.isNew) && (
          <div className="absolute top-3 left-3 pointer-events-none">
            <span
              className={`inline-block px-2.5 py-1 text-[9px] tracking-[0.22em] uppercase border ${
                !isAvailable
                  ? 'bg-royal-black/90 text-ivory border-royal-black'
                  : 'bg-ivory/90 backdrop-blur-xs text-royal-black border-champagne-beige'
              }`}
            >
              {!isAvailable
                ? 'Out of Stock'
                : discountPercent > 0
                ? `${discountPercent}% Off`
                : 'New Season'}
            </span>
          </div>
        )}

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-xs transition-all duration-300 ${
            saved
              ? 'bg-royal-black text-antique-gold'
              : 'bg-ivory/85 text-royal-black hover:bg-royal-black hover:text-ivory'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 stroke-[1.6] ${saved ? 'fill-current' : ''}`} />
        </button>

        {/* Desktop Hover Action Strip */}
        <div className="hidden md:grid grid-cols-2 gap-px bg-champagne-beige/60 absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-luxury shadow-lg">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView?.(product);
            }}
            className="py-2.5 bg-ivory/95 hover:bg-pure-white text-royal-black text-[10px] tracking-[0.2em] uppercase inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 stroke-[1.5]" />
            Quick View
          </button>
          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleQuickAdd}
            className="py-2.5 bg-royal-black hover:bg-antique-gold hover:text-royal-black text-ivory text-[10px] tracking-[0.2em] uppercase inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[1.5]" />
            {isAvailable ? 'Add to Bag' : 'Sold Out'}
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="pt-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark truncate">
              {product.brand || product.collection}
            </p>
            {product.colors?.length > 0 && (
              <div className="flex items-center gap-1" aria-label="Available finishes">
                {product.colors.map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="w-2.5 h-2.5 rounded-full border border-royal-black/25"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            )}
          </div>

          <Link to={`/product/${product.slug}`} className="block mt-1">
            <h3 className="font-serif text-lg sm:text-[19px] text-royal-black group-hover:text-antique-gold-dark transition-colors leading-snug font-normal">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-royal-black/60 mt-0.5 line-clamp-1">
            {product.subtitle}
          </p>
        </div>

        <div className="mt-2.5 flex items-baseline gap-2.5">
          <span className="text-xs sm:text-sm font-medium text-royal-black tracking-wide">
            {format(product.priceINR)}
          </span>
          {product.originalPriceINR && (
            <span className="text-xs text-royal-black/40 line-through">
              {format(product.originalPriceINR)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
