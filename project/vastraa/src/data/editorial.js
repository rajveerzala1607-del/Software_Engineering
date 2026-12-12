export const MEGA_MENUS = {
  men: {
    title: 'Menswear Atelier',
    subtitle: 'Tailoring, Casuals & Ceremonial Silk',
    allTo: '/collections/men',
    columns: [
      {
        heading: 'Casual & Denim',
        links: [
          { label: 'Casual Shirts', to: '/collections/men?sub=casual-shirts' },
          { label: 'T-Shirts', to: '/collections/men?sub=t-shirts' },
          { label: 'Jeans', to: '/collections/men?sub=jeans' },
          { label: 'Trousers', to: '/collections/men?sub=trousers' },
          { label: 'Hoodies', to: '/collections/men?sub=hoodies' },
        ],
      },
      {
        heading: 'Tailoring & Outerwear',
        links: [
          { label: 'Formal Shirts', to: '/collections/men?sub=formal-shirts' },
          { label: 'Formal Trousers', to: '/collections/men?sub=formal-trousers' },
          { label: 'Blazers', to: '/collections/men?sub=blazers' },
          { label: 'Suits', to: '/collections/men?sub=suits' },
          { label: 'Jackets', to: '/collections/men?sub=jackets' },
        ],
      },
      {
        heading: 'Ethnic & Occasion',
        links: [
          { label: 'Kurtas', to: '/collections/men?sub=kurtas' },
          { label: 'Sherwanis', to: '/collections/men?sub=sherwanis' },
          { label: 'Traditional Wear', to: '/collections/men?sub=traditional-wear' },
          { label: 'Party Wear', to: '/collections/men?sub=party-wear' },
          { label: 'Sportswear', to: '/collections/men?sub=sportswear' },
        ],
      },
    ],
    featured: {
      eyebrow: 'Signature Menswear',
      title: 'Rajwada Bandhgala & Suits',
      image: '/images/prod-men-jodhpuri.jpg',
      to: '/collections/men',
    },
  },
  women: {
    title: 'Womenswear Couture',
    subtitle: 'Western Studio & Heirloom Couture',
    allTo: '/collections/women',
    columns: [
      {
        heading: 'Western & Tailoring',
        links: [
          { label: 'Western Dresses', to: '/collections/women?sub=western-dresses' },
          { label: 'Tops', to: '/collections/women?sub=tops' },
          { label: 'Shirts', to: '/collections/women?sub=shirts' },
          { label: 'Jeans', to: '/collections/women?sub=jeans' },
          { label: 'Trousers', to: '/collections/women?sub=trousers' },
          { label: 'Co-ord Sets', to: '/collections/women?sub=co-ord-sets' },
        ],
      },
      {
        heading: 'Indian Heritage',
        links: [
          { label: 'Kurtis', to: '/collections/women?sub=kurtis' },
          { label: 'Kurtas', to: '/collections/women?sub=kurtas' },
          { label: 'Sarees', to: '/collections/women?sub=sarees' },
          { label: 'Lehengas', to: '/collections/women?sub=lehengas' },
          { label: 'Salwar Suits', to: '/collections/women?sub=salwar-suits' },
          { label: 'Anarkali', to: '/collections/women?sub=anarkali' },
        ],
      },
      {
        heading: 'Occasion & Layers',
        links: [
          { label: 'Party Wear', to: '/collections/women?sub=party-wear' },
          { label: 'Office Wear', to: '/collections/women?sub=office-wear' },
          { label: 'Ethnic Wear', to: '/collections/women?sub=ethnic-wear' },
          { label: 'Jackets', to: '/collections/women?sub=jackets' },
        ],
      },
    ],
    featured: {
      eyebrow: 'Autumn / Winter ’26',
      title: 'Noor-e-Banaras & Couture',
      image: '/images/prod-saree-ivory.jpg',
      to: '/collections/women',
    },
  },
  kids: {
    title: 'Junior Heritage',
    subtitle: 'Baby, Everyday & Festive Couture',
    allTo: '/collections/kids',
    columns: [
      {
        heading: 'Baby & Everyday',
        links: [
          { label: 'Baby Boys', to: '/collections/kids?sub=baby-boys' },
          { label: 'Baby Girls', to: '/collections/kids?sub=baby-girls' },
          { label: 'Boys Casual', to: '/collections/kids?sub=boys-casual' },
          { label: 'Girls Casual', to: '/collections/kids?sub=girls-casual' },
          { label: 'Kids T-Shirts', to: '/collections/kids?sub=kids-t-shirts' },
        ],
      },
      {
        heading: 'Dresses & Occasion',
        links: [
          { label: 'Kids Traditional', to: '/collections/kids?sub=kids-traditional' },
          { label: 'Kids Party Wear', to: '/collections/kids?sub=kids-party-wear' },
          { label: 'Kids Jeans', to: '/collections/kids?sub=kids-jeans' },
          { label: 'Kids Dresses', to: '/collections/kids?sub=kids-dresses' },
        ],
      },
    ],
    featured: {
      eyebrow: 'Junior Atelier',
      title: 'Festive Mulmul & Silk',
      image: '/images/banner-kids-campaign.jpg',
      to: '/collections/kids',
    },
  },
};

export const EDITORIAL_COLLECTIONS = [
  {
    id: 'noor-e-banaras',
    title: 'Noor-e-Banaras',
    subtitle: 'Autumn / Winter Couture',
    description:
      'Luminous Katan silks and liquid tissue weaves crafted by master looms along the ghats of Varanasi.',
    image: '/images/prod-saree-ivory.jpg',
    to: '/collections/sarees',
  },
  {
    id: 'dastoor-couture',
    title: 'Dastoor Couture',
    subtitle: 'Ceremonial Silhouettes',
    description:
      'Architectural 24-kali organza anarkalis and bridal couture traced with antique gold zardozi.',
    image: '/images/prod-anarkali-champagne.jpg',
    to: '/collections/anarkalis',
  },
  {
    id: 'atelier-objects',
    title: 'Atelier Objects',
    subtitle: 'Potlis, Clutches & Stoles',
    description:
      'Sculpted brass box clutches, zardozi raw silk potlis, and collector-grade zari heirlooms.',
    image: '/images/prod-clutch-gold.jpg',
    to: '/collections/accessories',
  },
];

export const LOOKBOOK_SPREADS = [
  {
    id: 'look-01',
    number: '01',
    season: 'Couture ’26',
    title: 'Light Across Sandstone',
    caption: 'Rajputana Chanderi Palace Saree paired with minimalist gold jhumkas.',
    image: '/images/hero-editorial.jpg',
    productSlug: 'rajputana-chanderi-palace-saree',
  },
  {
    id: 'look-02',
    number: '02',
    season: 'Couture ’26',
    title: 'Liquid Tissue & Zari',
    caption: 'Chandni Banarasi Tissue Saree loomed in pure mulberry silk.',
    image: '/images/prod-saree-ivory.jpg',
    productSlug: 'chandni-banarasi-tissue-saree',
  },
  {
    id: 'look-03',
    number: '03',
    season: 'Couture ’26',
    title: 'The Twenty-Four Kali Sweep',
    caption: 'Mehrab Organza Anarkali Ensemble in sunlit champagne beige.',
    image: '/images/prod-anarkali-champagne.jpg',
    productSlug: 'mehrab-organza-anarkali-ensemble',
  },
  {
    id: 'look-04',
    number: '04',
    season: 'Atelier Craft',
    title: 'Hands of the Karigar',
    caption: 'Over 480 hours of hand-worked bullion wire and pure zari brocade.',
    image: '/images/banner-craft.jpg',
    productSlug: 'nizam-ivory-zardozi-bridal-ensemble',
  },
  {
    id: 'look-05',
    number: '05',
    season: 'Atelier Objects',
    title: 'Noir & Bullion',
    caption: 'Gulbahar Zardozi Box Clutch & Begum Potli in royal black raw silk.',
    image: '/images/prod-clutch-gold.jpg',
    productSlug: 'gulbahar-zardozi-box-clutch-potli',
  },
  {
    id: 'look-06',
    number: '06',
    season: 'Heirloom Weaves',
    title: 'Kashi Geometric Jaal',
    caption: 'Kashi Katan Jaal Heirloom Dupatta with hand-knotted tassels.',
    image: '/images/prod-dupatta-gold.jpg',
    productSlug: 'kashi-katan-jaal-heirloom-dupatta',
  },
];

export const ATELIER_PILLARS = [
  {
    number: '01',
    title: 'Heritage Looms',
    description:
      'Every textile begins at family-owned pit looms in Varanasi, Chanderi, and Jaipur—preserving centuries-old kadhua and jamdani techniques.',
  },
  {
    number: '02',
    title: 'Architectural Restraint',
    description:
      'Inspired by international minimalism, our silhouettes pare back excess in favour of sculptural drape, clean necklines, and whisper-quiet luxury.',
  },
  {
    number: '03',
    title: 'Bespoke Provenance',
    description:
      'Each VASTRAA garment carries a numbered atelier woven label documenting the artisan guild, loom hours, and pure silk certification.',
  },
];

export const BOUTIQUES = [
  {
    city: 'Mumbai',
    address: 'Kala Ghoda Heritage Row, Fort, Mumbai 400001',
    hours: 'Mon – Sun · 11:00 AM – 8:00 PM',
    phone: '+91 22 4890 1200',
  },
  {
    city: 'New Delhi',
    address: 'Mehrauli Design District, One Style Mile, New Delhi 110030',
    hours: 'Mon – Sun · 11:00 AM – 8:00 PM',
    phone: '+91 11 4100 8400',
  },
  {
    city: 'London',
    address: 'Mount Street Salon (By Private Appointment), Mayfair W1K',
    hours: 'Tue – Sat · 10:30 AM – 6:30 PM',
    phone: '+44 20 7946 0821',
  },
];
