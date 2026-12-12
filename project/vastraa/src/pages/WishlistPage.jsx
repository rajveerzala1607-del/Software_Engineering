import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { fetchProducts } from '../services/productService';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';
import Breadcrumbs from '../components/common/Breadcrumbs';
import EmptyState from '../components/common/EmptyState';

export default function WishlistPage() {
  const { wishlistIds } = useWishlist();
  const [catalog, setCatalog] = useState(PRODUCTS);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    let active = true;
    fetchProducts({ simulateDelay: 0 })
      .then((list) => {
        if (active && list.length > 0) setCatalog(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const savedProducts = catalog.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Saved Wardrobe' }]} />

      <div className="mt-6 mb-10 pb-8 border-b border-champagne-beige flex items-end justify-between">
        <div>
          <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
            Private Curation
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-royal-black">
            Saved Wardrobe
          </h1>
        </div>
        <p className="text-xs tracking-[0.2em] uppercase text-royal-black/60">
          {savedProducts.length} {savedProducts.length === 1 ? 'Piece' : 'Pieces'}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          eyebrow="Saved Wardrobe"
          title="No Saved Creations Yet"
          description="Tap the heart icon on any saree, anarkali, or atelier keepsake to curate your personal wishlist."
          actionLabel="Explore the Archive"
          actionTo="/collections"
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7 md:gap-y-12">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
