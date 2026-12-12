import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../../data/catalog';
import { fetchProducts } from '../../services/productService';
import { useCurrency } from '../../context/CurrencyContext';
import SafeImage from '../common/SafeImage';

const SUGGESTED_TERMS = ['Banarasi', 'Chanderi', 'Anarkali', 'Zardozi', 'Organza', 'Potli'];

export default function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [catalog, setCatalog] = useState(PRODUCTS);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { format } = useCurrency();

  const handleClose = useCallback(() => {
    setQuery('');
    onClose();
  }, [onClose]);

  useEffect(() => {
    let active = true;
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
      fetchProducts({ simulateDelay: 0 })
        .then((list) => {
          if (active && list.length > 0) setCatalog(list);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? catalog.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          (p.subtitle || '').toLowerCase().includes(trimmed) ||
          (p.subcategoryLabel || '').toLowerCase().includes(trimmed) ||
          (p.brand || '').toLowerCase().includes(trimmed) ||
          (p.collection || '').toLowerCase().includes(trimmed) ||
          (p.fabric || '').toLowerCase().includes(trimmed) ||
          (p.craftOrigin || '').toLowerCase().includes(trimmed)
      )
    : catalog.slice(0, 4);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const target = query.trim()
      ? `/collections?q=${encodeURIComponent(query.trim())}`
      : '/collections';
    handleClose();
    navigate(target);
  };

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-royal-black/65 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative bg-ivory border-b border-champagne-beige shadow-2xl mega-menu-enter">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-3 border-b border-royal-black/25 pb-3.5"
          >
            <Search className="w-5 h-5 text-antique-gold-dark stroke-[1.5] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sarees, suits, hoodies, sneakers, Varanasi…"
              className="w-full bg-transparent text-base sm:text-xl font-serif tracking-wide text-royal-black placeholder:text-royal-black/40 focus:outline-none"
            />
            {query.trim() && (
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-royal-black text-ivory text-[10px] tracking-[0.2em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors shrink-0"
              >
                Search
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close search"
              className="p-1.5 text-royal-black/70 hover:text-royal-black transition-colors"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-[10px] tracking-[0.22em] uppercase text-royal-black/50 mr-1">
              Curated Searches:
            </span>
            {SUGGESTED_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="px-3 py-1 text-[10px] tracking-[0.18em] uppercase border border-champagne-beige bg-pure-white/70 hover:border-royal-black transition-colors"
              >
                {term}
              </button>
            ))}
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] tracking-[0.24em] uppercase text-royal-black/60">
                {trimmed ? `Results (${matches.length})` : 'Featured Pieces'}
              </p>
              <Link
                to={trimmed ? `/collections?q=${encodeURIComponent(query.trim())}` : '/collections'}
                onClick={handleClose}
                className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark hover:text-royal-black transition-colors"
              >
                View All Archive
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {matches.length === 0 ? (
              <p className="py-10 text-center text-sm text-royal-black/60">
                No creations matched “{query}”. Try searching by craft such as Banarasi, Chanderi, or Zardozi.
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {matches.slice(0, 4).map((product) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.slug}`}
                    onClick={handleClose}
                    className="group flex flex-col"
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-champagne-beige/30 border border-champagne-beige/60">
                      <SafeImage
                        src={product.images?.[0]}
                        alt={product.name}
                        department={product.department || product.category}
                        subcategory={product.subcategory}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-luxury"
                      />
                    </div>
                    <p className="mt-2.5 text-[10px] tracking-[0.18em] uppercase text-antique-gold-dark">
                      {product.collection}
                    </p>
                    <h4 className="font-serif text-base text-royal-black group-hover:text-antique-gold-dark transition-colors line-clamp-1">
                      {product.name}
                    </h4>
                    <p className="text-xs text-royal-black/75 mt-0.5">
                      {format(product.priceINR)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
