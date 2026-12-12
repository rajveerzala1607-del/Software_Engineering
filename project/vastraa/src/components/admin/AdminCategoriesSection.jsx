import { Layers, ArrowUpRight, PlusSquare } from 'lucide-react';
import { CATEGORIES, DEPARTMENT_SUBCATEGORIES } from '../../data/catalog';

const DEPARTMENTS = [
  { key: 'women', title: 'Women’s Atelier' },
  { key: 'men', title: 'Men’s Atelier' },
  { key: 'kids', title: 'Kids’ Atelier' },
  { key: 'footwear', title: 'Footwear Salon' },
  { key: 'accessories', title: 'Accessories & Objects' },
];

export default function AdminCategoriesSection({
  products = [],
  onFilterByDepartment,
  onAddNewInDepartment,
}) {
  const totalSubcategories = Object.values(DEPARTMENT_SUBCATEGORIES).reduce(
    (sum, list) => sum + list.length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-champagne-beige pb-4">
        <div>
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
            Taxonomy &amp; Merchandising
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1">
            Categories &amp; Subcategories ({totalSubcategories})
          </h2>
        </div>
        <div className="font-sans text-xs text-royal-black/60">
          5 Luxury Departments &bull; {products.length} Total Creations
        </div>
      </div>

      <div className="space-y-6">
        {DEPARTMENTS.map((dept) => {
          const catMeta = CATEGORIES.find((c) => c.slug === dept.key);
          const subcats = DEPARTMENT_SUBCATEGORIES[dept.key] || [];
          const deptProducts = products.filter((p) => p.department === dept.key);
          const inStockCount = deptProducts.filter(
            (p) => p.inStock && Number(p.stockCount ?? 0) > 0
          ).length;

          return (
            <div
              key={dept.key}
              className="bg-pure-white border border-champagne-beige p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-champagne-beige/60 pb-4 mb-5">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-ivory border border-champagne-beige text-antique-gold">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-serif text-xl text-royal-black">{dept.title}</h3>
                      <span className="font-sans text-[10px] uppercase tracking-[0.15em] px-2 py-0.5 bg-ivory border border-champagne-beige text-royal-black/70">
                        {deptProducts.length} SKUs ({inStockCount} in stock)
                      </span>
                    </div>
                    {catMeta?.description && (
                      <p className="font-sans text-xs text-royal-black/60 mt-1">
                        {catMeta.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onFilterByDepartment && onFilterByDepartment(dept.key)}
                    className="inline-flex items-center gap-1.5 border border-champagne-beige px-3 py-2 font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black hover:border-royal-black transition-colors"
                  >
                    Manage SKUs <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddNewInDepartment && onAddNewInDepartment(dept.key)}
                    className="inline-flex items-center gap-1.5 bg-royal-black text-ivory px-3 py-2 font-sans text-[10px] uppercase tracking-[0.16em] hover:bg-antique-gold hover:text-royal-black transition-colors"
                  >
                    <PlusSquare className="w-3.5 h-3.5" /> Add SKU
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {subcats.map((sub) => {
                  const subCount = deptProducts.filter(
                    (p) => p.subcategory === sub.slug || p.category === sub.slug
                  ).length;
                  return (
                    <button
                      key={sub.slug}
                      type="button"
                      onClick={() => onFilterByDepartment && onFilterByDepartment(dept.key)}
                      className="text-left p-3 bg-ivory/60 border border-champagne-beige/80 hover:border-antique-gold transition-colors group"
                    >
                      <p className="font-sans text-xs font-medium text-royal-black group-hover:text-antique-gold transition-colors truncate">
                        {sub.label}
                      </p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="font-mono text-[10px] text-royal-black/45 truncate">
                          {sub.slug}
                        </span>
                        <span className="font-sans text-[10px] font-medium text-royal-black/70">
                          {subCount}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
