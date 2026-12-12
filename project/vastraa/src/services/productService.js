import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { PRODUCTS, CATEGORIES, PRICE_RANGES } from '../data/catalog';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function filterByCategory(list, category = 'all') {
  if (!category || category === 'all') return list;
  if (category === 'new-arrivals') return list.filter((p) => p.isNew);
  if (category === 'women') return list.filter((p) => p.department === 'women');
  if (category === 'men') return list.filter((p) => p.department === 'men');
  if (category === 'kids') return list.filter((p) => p.department === 'kids');
  if (category === 'footwear') return list.filter((p) => p.department === 'footwear');
  if (category === 'accessories') return list.filter((p) => p.department === 'accessories');
  return list.filter((p) => p.category === category);
}

export async function fetchProducts({
  category = 'all',
  subcategory = '',
  search = '',
  size = '',
  color = '',
  brand = '',
  priceRange = 'all',
  availability = 'all',
  sortBy = 'featured',
  onlyNew = false,
  onlyTrending = false,
  onlyBestseller = false,
  simulateDelay = 160,
} = {}) {
  if (simulateDelay > 0) {
    await delay(simulateDelay);
  }

  let list = [...PRODUCTS];

  if (isFirebaseConfigured && db) {
    try {
      const colRef = collection(db, 'products');
      const snapshot = await getDocs(colRef);
      if (!snapshot.empty) {
        list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      }
    } catch (err) {
      console.warn('[VASTRAA Products] Using curated catalog fallback:', err.message);
    }
  }

  list = filterByCategory(list, category);

  if (subcategory) {
    list = list.filter((p) => p.subcategory === subcategory);
  }

  if (size) {
    list = list.filter((p) => p.sizes?.includes(size));
  }

  if (color) {
    const targetColor = color.toLowerCase();
    list = list.filter((p) =>
      p.colors?.some((c) => c.name.toLowerCase() === targetColor)
    );
  }

  if (brand) {
    list = list.filter((p) => p.brand === brand);
  }

  if (priceRange && priceRange !== 'all') {
    const range = PRICE_RANGES.find((r) => r.id === priceRange);
    if (range) {
      list = list.filter((p) => p.priceINR >= range.min && p.priceINR <= range.max);
    }
  }

  if (availability === 'in-stock') {
    list = list.filter((p) => p.inStock !== false && p.stockCount > 0);
  } else if (availability === 'out-of-stock') {
    list = list.filter((p) => p.inStock === false || p.stockCount <= 0);
  }

  if (onlyNew) {
    list = list.filter((p) => p.isNew);
  }

  if (onlyTrending) {
    list = list.filter((p) => p.isTrending);
  }

  if (onlyBestseller) {
    list = list.filter((p) => p.isBestseller);
  }

  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.subtitle.toLowerCase().includes(term) ||
        (p.subcategoryLabel || '').toLowerCase().includes(term) ||
        (p.brand || '').toLowerCase().includes(term) ||
        p.collection.toLowerCase().includes(term) ||
        p.fabric.toLowerCase().includes(term) ||
        p.craftOrigin.toLowerCase().includes(term)
    );
  }

  switch (sortBy) {
    case 'price-asc':
      list.sort((a, b) => a.priceINR - b.priceINR);
      break;
    case 'price-desc':
      list.sort((a, b) => b.priceINR - a.priceINR);
      break;
    case 'discount':
      list.sort((a, b) => {
        const discA = a.originalPriceINR
          ? (a.originalPriceINR - a.priceINR) / a.originalPriceINR
          : 0;
        const discB = b.originalPriceINR
          ? (b.originalPriceINR - b.priceINR) / b.originalPriceINR
          : 0;
        return discB - discA;
      });
      break;
    case 'newest':
      list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
      break;
    case 'featured':
    default:
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
      break;
  }

  return list;
}

export async function fetchProductBySlug(slug) {
  await delay(140);

  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'products'), where('slug', '==', slug));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const docSnap = snapshot.docs[0];
        return { id: docSnap.id, ...docSnap.data() };
      }
    } catch (err) {
      console.warn('[VASTRAA Product] Using catalog fallback:', err.message);
    }
  }

  const found = PRODUCTS.find((p) => p.slug === slug);
  if (!found) {
    throw new Error('This creation could not be found in our current archive.');
  }
  return found;
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const sameDept = PRODUCTS.filter(
    (p) => p.id !== product.id && p.department === product.department
  );
  const sameCat = sameDept.filter((p) => p.subcategory === product.subcategory);
  const restDept = sameDept.filter((p) => p.subcategory !== product.subcategory);
  return [...sameCat, ...restDept].slice(0, limit);
}

export function getCategoryMeta(slug = 'all') {
  return CATEGORIES.find((c) => c.slug === slug) || CATEGORIES[0];
}
