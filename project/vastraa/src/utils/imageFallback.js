const DEPARTMENT_FALLBACKS = {
  women: '/images/prod-saree-ivory.jpg',
  sarees: '/images/prod-saree-ivory.jpg',
  anarkalis: '/images/prod-anarkali-champagne.jpg',
  bridal: '/images/prod-women-lehenga-emerald.jpg',
  men: '/images/prod-men-jodhpuri.jpg',
  kids: '/images/prod-kids-girl-dress.jpg',
  footwear: '/images/prod-foot-loafer-blk.jpg',
  accessories: '/images/prod-clutch-gold.jpg',
  stoles: '/images/prod-dupatta-gold.jpg',
};

const SUBCATEGORY_FALLBACKS = {
  // Women
  sarees: '/images/prod-saree-ivory.jpg',
  anarkali: '/images/prod-anarkali-champagne.jpg',
  lehengas: '/images/prod-women-lehenga-emerald.jpg',
  kurtis: '/images/prod-women-kurti.jpg',
  kurtas: '/images/prod-women-kurta.jpg',
  'salwar-suits': '/images/prod-women-salwar.jpg',
  'western-dresses': '/images/prod-women-dress.jpg',
  shirts: '/images/prod-women-shirt-trousers.jpg',
  trousers: '/images/prod-women-trousers.jpg',
  'office-wear': '/images/prod-women-shirt-trousers.jpg',
  tops: '/images/prod-women-top-coord.jpg',
  'co-ord-sets': '/images/prod-women-top-coord.jpg',
  jackets: '/images/prod-women-top-coord.jpg',
  jeans: '/images/prod-women-jeans.jpg',
  'party-wear': '/images/prod-women-party.jpg',
  'ethnic-wear': '/images/prod-saree-ivory.jpg',
  // Men
  blazers: '/images/prod-men-jodhpuri.jpg',
  suits: '/images/prod-men-suit-charcoal.jpg',
  sherwanis: '/images/prod-men-sherwani.jpg',
  'traditional-wear': '/images/banner-men.jpg',
  'casual-shirts': '/images/prod-men-casual-shirt.jpg',
  'formal-shirts': '/images/prod-men-formal-shirt.jpg',
  't-shirts': '/images/prod-men-tshirt.jpg',
  hoodies: '/images/prod-men-jacket.jpg',
  sportswear: '/images/prod-men-hoodie.jpg',
  'formal-trousers': '/images/prod-men-trousers.jpg',
  // Kids
  'kids-dresses': '/images/prod-kids-girl-dress.jpg',
  'girls-casual': '/images/prod-kids-girls-coord.jpg',
  'baby-boys': '/images/prod-kids-baby-clean.jpg',
  'baby-girls': '/images/prod-kids-baby-clean.jpg',
  'kids-traditional': '/images/prod-kids-boy-kurta.jpg',
  'kids-party-wear': '/images/prod-kids-dress.jpg',
  'boys-casual': '/images/prod-kids-boy.jpg',
  'kids-jeans': '/images/prod-kids-jeans.jpg',
  'kids-t-shirts': '/images/prod-kids-casual.jpg',
  // Footwear
  'men-loafers': '/images/prod-foot-loafer-blk.jpg',
  'men-formal-shoes': '/images/prod-foot-derby-studio.jpg',
  'men-sneakers': '/images/prod-foot-sneaker-luxury.jpg',
  'women-heels': '/images/prod-foot-heels.jpg',
  'women-sandals': '/images/prod-foot-sandals.jpg',
  'women-flats': '/images/prod-footwear-mojari.jpg',
  'kids-shoes': '/images/prod-kids-mojari.jpg',
  // Accessories
  watches: '/images/prod-acc-watch.jpg',
  belts: '/images/prod-acc-belt.jpg',
  wallets: '/images/prod-acc-wallet.jpg',
  bags: '/images/prod-acc-bag-studio.jpg',
  sunglasses: '/images/prod-acc-sunglasses-studio.jpg',
  caps: '/images/prod-men-cap.jpg',
  'fashion-accessories': '/images/prod-dupatta-gold.jpg',
};

export function getCategoryFallbackImage(departmentOrCategory = '', subcategory = '') {
  const subKey = (subcategory || '').toLowerCase();
  const deptKey = (departmentOrCategory || '').toLowerCase();

  if (subKey && SUBCATEGORY_FALLBACKS[subKey]) {
    if (deptKey === 'men' && subKey === 'kurtas') return '/images/prod-men-kurta.jpg';
    if (deptKey === 'men' && subKey === 'jackets') return '/images/prod-men-jacket-luxury.jpg';
    if (deptKey === 'men' && subKey === 'jeans') return '/images/prod-men-jeans.jpg';
    if (deptKey === 'men' && subKey === 'trousers') return '/images/prod-men-jeans.jpg';
    if (deptKey === 'men' && subKey === 'party-wear') return '/images/prod-men-suit-charcoal.jpg';
    return SUBCATEGORY_FALLBACKS[subKey];
  }

  return DEPARTMENT_FALLBACKS[deptKey] || '/images/hero-editorial.jpg';
}
