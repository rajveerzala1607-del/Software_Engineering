import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import {
  CATEGORIES,
  DEPARTMENT_SUBCATEGORIES,
  PRICE_RANGES,
  PRODUCTS,
} from '../data/catalog';
import {
  fetchProducts,
  filterByCategory,
  getCategoryMeta,
} from '../services/productService';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';
import { ProductGridSkeleton } from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import Breadcrumbs from '../components/common/Breadcrumbs';

const PAGE_SIZE = 12;

const TOP_DEPARTMENTS = ['all', 'new-arrivals', 'men', 'women', 'kids', 'footwear', 'accessories'];

const CATEGORY_BANNERS = {
  all: { image: '/images/hero-editorial.jpg', tag: 'The Complete Archive', pos: 'object-[center_25%]' },
  'new-arrivals': { image: '/images/banner-women-campaign.jpg', tag: 'Autumn / Winter ’26', pos: 'object-[center_20%]' },
  men: { image: '/images/banner-men.jpg', tag: 'Menswear Atelier', pos: 'object-[center_18%]' },
  women: { image: '/images/banner-women-campaign.jpg', tag: 'Womenswear Couture', pos: 'object-[center_20%]' },
  kids: { image: '/images/banner-kids-campaign.jpg', tag: 'Junior Heritage', pos: 'object-[center_18%]' },
  footwear: { image: '/images/banner-footwear-campaign.jpg', tag: 'Artisanal Steps', pos: 'object-center' },
  accessories: { image: '/images/banner-accessories-campaign.jpg', tag: 'Atelier Objects', pos: 'object-center' },
  sarees: { image: '/images/banner-craft.jpg', tag: 'Handloom Sarees', pos: 'object-center' },
  anarkalis: { image: '/images/prod-anarkali-champagne.jpg', tag: 'Couture Anarkalis', pos: 'object-[center_20%]' },
  bridal: { image: '/images/banner-craft.jpg', tag: 'The Ceremonial Edit', pos: 'object-center' },
  stoles: { image: '/images/prod-dupatta-gold.jpg', tag: 'Woven Heirloom Layers', pos: 'object-center' },
};

export default function CollectionsPage() {
  const { category = 'all' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeSubcategory = searchParams.get('sub') || '';
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [filtersOpen, setFiltersOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [currentPage, setCurrentPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const categoryMeta = getCategoryMeta(category);

  // Determine available filter facets strictly scoped to the current department
  const departmentBaseProducts = useMemo(
    () => filterByCategory(PRODUCTS, category),
    [category]
  );

  const availableSubcategories = useMemo(() => {
    if (DEPARTMENT_SUBCATEGORIES[category]) {
      return DEPARTMENT_SUBCATEGORIES[category];
    }
    return [];
  }, [category]);

  const availableSizes = useMemo(() => {
    const set = new Set();
    departmentBaseProducts.forEach((p) => p.sizes?.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [departmentBaseProducts]);

  const availableColors = useMemo(() => {
    const map = new Map();
    departmentBaseProducts.forEach((p) =>
      p.colors?.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      })
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [departmentBaseProducts]);

  const availableBrands = useMemo(() => {
    const set = new Set();
    departmentBaseProducts.forEach((p) => p.brand && set.add(p.brand));
    return Array.from(set);
  }, [departmentBaseProducts]);

  // Reset facet filters & page when switching primary department
  useEffect(() => {
    setSelectedSize('');
    setSelectedColor('');
    setSelectedBrand('');
    setSelectedPrice('all');
    setAvailability('all');
    setCurrentPage(1);
  }, [category]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeSubcategory, searchTerm, selectedSize, selectedColor, selectedBrand, selectedPrice, availability, sortBy]);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await fetchProducts({
        category,
        subcategory: activeSubcategory,
        search: searchTerm,
        size: selectedSize,
        color: selectedColor,
        brand: selectedBrand,
        priceRange: selectedPrice,
        availability,
        sortBy,
      });
      setProducts(results);
    } catch (err) {
      setError(err.message || 'Unable to load collection pieces.');
    } finally {
      setLoading(false);
    }
  }, [
    category,
    activeSubcategory,
    searchTerm,
    selectedSize,
    selectedColor,
    selectedBrand,
    selectedPrice,
    availability,
    sortBy,
  ]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleCategoryChange = (slug) => {
    if (slug === 'all') {
      navigate('/collections');
    } else {
      navigate(`/collections/${slug}`);
    }
  };

  const handleSubcategoryClick = (subSlug) => {
    const next = new URLSearchParams(searchParams);
    if (activeSubcategory === subSlug || !subSlug) {
      next.delete('sub');
    } else {
      next.set('sub', subSlug);
    }
    setSearchParams(next);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedSize('');
    setSelectedColor('');
    setSelectedBrand('');
    setSelectedPrice('all');
    setAvailability('all');
    setSortBy('featured');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    activeSubcategory ||
      searchTerm ||
      selectedSize ||
      selectedColor ||
      selectedBrand ||
      selectedPrice !== 'all' ||
      availability !== 'all'
  );

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedProducts = products.slice(startIdx, startIdx + PAGE_SIZE);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const bannerMeta = CATEGORY_BANNERS[category] || CATEGORY_BANNERS.all;

  return (
    <div className="w-full max-w-full overflow-x-clip">
      {/* Full-Width Editorial Category Campaign Banner */}
      <section className="relative w-full h-[260px] sm:h-[340px] lg:h-[380px] bg-royal-black overflow-hidden flex items-end">
        <img
          src={bannerMeta.image}
          alt={categoryMeta.name}
          className={`absolute inset-0 w-full h-full object-cover ${bannerMeta.pos || 'object-center'} opacity-80`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-royal-black/95 via-royal-black/55 to-royal-black/25" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 pb-8 sm:pb-12 pt-12 flex flex-col lg:flex-row lg:items-end justify-between gap-4 text-ivory">
          <div className="max-w-2xl">
            <p className="text-[10px] tracking-[0.3em] uppercase text-antique-gold mb-2">
              {categoryMeta.eyebrow || bannerMeta.tag}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-ivory leading-tight">
              {categoryMeta.name}
            </h1>
            <p className="text-xs sm:text-sm text-ivory/80 mt-2.5 leading-relaxed max-w-xl">
              {categoryMeta.description}
            </p>
          </div>
          <p className="text-[11px] tracking-[0.22em] uppercase text-antique-gold shrink-0">
            {loading
              ? 'Curating Archive…'
              : `${products.length} ${products.length === 1 ? 'Creation' : 'Creations'}`}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto w-full min-w-0 px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <Breadcrumbs
            items={[
              { label: 'Collections', to: '/collections' },
              ...(category !== 'all' ? [{ label: categoryMeta.name }] : []),
            ]}
          />
          {!loading && products.length > 0 && (
            <p className="text-[11px] tracking-[0.2em] uppercase text-royal-black/60 shrink-0">
              Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, products.length)} of {products.length}
            </p>
          )}
        </div>

      {/* Primary Department Tabs */}
      <div className="w-full max-w-full flex items-center gap-2 overflow-x-auto scrollbar-hide pb-4 mb-4">
        {TOP_DEPARTMENTS.map((slug) => {
          const cat = CATEGORIES.find((c) => c.slug === slug);
          if (!cat) return null;
          const active = category === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`shrink-0 px-4 py-2 text-[10px] tracking-[0.22em] uppercase border transition-colors ${
                active
                  ? 'bg-royal-black text-ivory border-royal-black'
                  : 'bg-pure-white/75 text-royal-black/75 border-champagne-beige hover:border-royal-black hover:text-royal-black'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Subcategory Pills for the Active Department */}
      {availableSubcategories.length > 0 && (
        <div className="w-full max-w-full flex items-center lg:flex-wrap gap-2 overflow-x-auto lg:overflow-visible scrollbar-hide pb-4 mb-6 border-b border-champagne-beige/70">
          <button
            type="button"
            onClick={() => handleSubcategoryClick('')}
            className={`shrink-0 px-3.5 py-1.5 text-[10px] tracking-[0.18em] uppercase border transition-colors ${
              !activeSubcategory
                ? 'bg-antique-gold text-royal-black border-antique-gold font-medium'
                : 'bg-ivory text-royal-black/75 border-champagne-beige hover:border-royal-black'
            }`}
          >
            All {categoryMeta.name}
          </button>
          {availableSubcategories.map((sub) => {
            const active = activeSubcategory === sub.slug;
            return (
              <button
                key={sub.slug}
                type="button"
                onClick={() => handleSubcategoryClick(sub.slug)}
                className={`shrink-0 px-3.5 py-1.5 text-[10px] tracking-[0.18em] uppercase border transition-colors ${
                  active
                    ? 'bg-antique-gold text-royal-black border-antique-gold font-medium'
                    : 'bg-pure-white/70 text-royal-black/75 border-champagne-beige hover:border-royal-black'
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Search & Sort Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-6 p-3.5 bg-pure-white/75 border border-champagne-beige min-w-0">
        <div className="relative flex-1 w-full md:max-w-md min-w-0">
          <Search className="w-4 h-4 text-royal-black/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by garment, fabric, brand, or origin…"
            className="w-full pl-9 pr-8 py-2 bg-ivory/70 border border-champagne-beige text-xs text-royal-black placeholder:text-royal-black/45 focus:outline-none focus:border-royal-black"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-royal-black/50 hover:text-royal-black"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-[10px] tracking-[0.2em] uppercase border transition-colors ${
              filtersOpen
                ? 'bg-royal-black text-ivory border-royal-black'
                : 'bg-ivory text-royal-black border-champagne-beige hover:border-royal-black'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {filtersOpen ? 'Hide Filters' : 'Show Filters'}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[10px] tracking-[0.18em] uppercase text-antique-gold-dark hover:text-royal-black border border-champagne-beige bg-ivory"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}

          <div className="inline-flex items-center gap-2 border border-champagne-beige bg-ivory/70 px-3 py-1.5">
            <label htmlFor="sort-select" className="sr-only">
              Sort creations
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-[11px] tracking-[0.14em] uppercase text-royal-black focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Highest Savings</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content: Sidebar Filters + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {filtersOpen && (
          <aside className="lg:col-span-3 p-5 bg-pure-white/80 border border-champagne-beige space-y-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between border-b border-champagne-beige pb-3">
              <h2 className="text-[11px] tracking-[0.24em] uppercase text-royal-black font-medium">
                Refine Archive
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[10px] tracking-[0.16em] uppercase text-antique-gold-dark hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Category / Subcategory Dropdown */}
            {availableSubcategories.length > 0 && (
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/65 mb-2">
                  Category
                </label>
                <select
                  value={activeSubcategory}
                  onChange={(e) => handleSubcategoryClick(e.target.value)}
                  className="w-full px-3 py-2 bg-ivory border border-champagne-beige text-xs text-royal-black focus:outline-none focus:border-royal-black"
                >
                  <option value="">All {categoryMeta.name}</option>
                  {availableSubcategories.map((sub) => (
                    <option key={sub.slug} value={sub.slug}>
                      {sub.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Price Filter */}
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/65 mb-2.5">
                Price (INR)
              </p>
              <div className="space-y-1.5">
                {PRICE_RANGES.map((range) => (
                  <button
                    key={range.id}
                    type="button"
                    onClick={() => setSelectedPrice(range.id)}
                    className={`w-full text-left px-3 py-1.5 text-xs border transition-colors ${
                      selectedPrice === range.id
                        ? 'bg-royal-black text-ivory border-royal-black'
                        : 'bg-ivory/60 text-royal-black/80 border-champagne-beige hover:border-royal-black'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Filter */}
            {availableSizes.length > 0 && (
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/65 mb-2.5">
                  Size
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableSizes.slice(0, 14).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(selectedSize === sz ? '' : sz)}
                      className={`px-2.5 py-1.5 text-[10px] tracking-wider uppercase border transition-colors ${
                        selectedSize === sz
                          ? 'bg-royal-black text-ivory border-royal-black'
                          : 'bg-ivory/70 text-royal-black/80 border-champagne-beige hover:border-royal-black'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Filter */}
            {availableColors.length > 0 && (
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/65 mb-2.5">
                  Color
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((c) => {
                    const active = selectedColor === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(active ? '' : c.name)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-wider border transition-colors ${
                          active
                            ? 'bg-royal-black text-ivory border-royal-black'
                            : 'bg-ivory/70 text-royal-black/80 border-champagne-beige hover:border-royal-black'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-royal-black/25"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Brand Filter */}
            {availableBrands.length > 0 && (
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/65 mb-2">
                  Atelier Line / Brand
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full px-3 py-2 bg-ivory border border-champagne-beige text-xs text-royal-black focus:outline-none focus:border-royal-black"
                >
                  <option value="">All VASTRAA Lines</option>
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Availability Filter */}
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/65 mb-2">
                Availability
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'all', label: 'All Pieces' },
                  { id: 'in-stock', label: 'In Stock Only' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAvailability(opt.id)}
                    className={`py-2 text-[10px] tracking-[0.16em] uppercase border transition-colors ${
                      availability === opt.id
                        ? 'bg-royal-black text-ivory border-royal-black'
                        : 'bg-ivory text-royal-black/80 border-champagne-beige hover:border-royal-black'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Product Grid Column */}
        <div className={`min-w-0 ${filtersOpen ? 'lg:col-span-9' : 'lg:col-span-12'}`}>
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadCatalog} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={Search}
              eyebrow="Archive Search"
              title="No Matching Creations"
              description="No garments in this department matched your active Size, Color, Price, Brand, or Availability filters."
              actionLabel="Reset All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <div
                className={`grid grid-cols-2 md:grid-cols-3 ${
                  filtersOpen ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
                } gap-x-5 gap-y-10 md:gap-x-6 md:gap-y-12`}
              >
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-14 pt-8 border-t border-champagne-beige flex items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => handlePageChange(safePage - 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-champagne-beige bg-pure-white text-[10px] tracking-[0.2em] uppercase disabled:opacity-40 hover:border-royal-black transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-9 h-9 text-xs border transition-colors ${
                            safePage === pageNum
                              ? 'bg-royal-black text-ivory border-royal-black'
                              : 'bg-pure-white text-royal-black border-champagne-beige hover:border-royal-black'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => handlePageChange(safePage + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-champagne-beige bg-pure-white text-[10px] tracking-[0.2em] uppercase disabled:opacity-40 hover:border-royal-black transition-colors"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
      </div>
    </div>
  );
}
