import { useState, useMemo } from 'react';
import { Boxes, Search, Plus, Minus, Check, AlertTriangle } from 'lucide-react';
import { updateAdminProduct } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';
import SafeImage from '../common/SafeImage';

export default function AdminInventorySection({ products = [], onProductsChange }) {
  const { user } = useAuth();
  const { format } = useCurrency();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'low' | 'out' | 'healthy'
  const [draftCounts, setDraftCounts] = useState({});
  const [savingId, setSavingId] = useState('');

  const lowStockCount = products.filter(
    (p) => p.inStock && Number(p.stockCount ?? 0) > 0 && Number(p.stockCount ?? 0) <= 5
  ).length;
  const outOfStockCount = products.filter(
    (p) => !p.inStock || Number(p.stockCount ?? 0) <= 0
  ).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (deptFilter !== 'all' && p.department !== deptFilter) return false;
      const qty = Number(p.stockCount ?? 0);
      if (stockFilter === 'low' && !(p.inStock && qty > 0 && qty <= 5)) return false;
      if (stockFilter === 'out' && (p.inStock && qty > 0)) return false;
      if (stockFilter === 'healthy' && !(p.inStock && qty > 5)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.id || '').toLowerCase().includes(q) ||
        (p.subcategoryLabel || '').toLowerCase().includes(q)
      );
    });
  }, [products, query, deptFilter, stockFilter]);

  const getEffectiveQty = (product) => {
    if (draftCounts[product.id] !== undefined) return draftCounts[product.id];
    return Number(product.stockCount ?? 0);
  };

  const setQtyDraft = (id, val) => {
    const next = Math.max(0, Number.isNaN(Number(val)) ? 0 : Math.floor(Number(val)));
    setDraftCounts((prev) => ({ ...prev, [id]: next }));
  };

  const handleSaveStock = async (product) => {
    const nextQty = getEffectiveQty(product);
    const updates = {
      stockCount: nextQty,
      inStock: nextQty > 0,
    };
    setSavingId(product.id);
    try {
      await updateAdminProduct(product.id, updates, user?.idToken || '');
      onProductsChange(
        products.map((p) => (p.id === product.id ? { ...p, ...updates } : p))
      );
      setDraftCounts((prev) => {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      });
      showToast(`Inventory updated: ${product.name} (${nextQty} units).`);
    } catch (err) {
      showToast(err?.message || 'Unable to update stock level.', 'error');
    } finally {
      setSavingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-champagne-beige pb-4">
        <div>
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
            Vault &amp; Stock Control
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1">
            Inventory Ledger ({products.length} SKUs)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-sans">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ivory border border-champagne-beige text-royal-black">
            <AlertTriangle className="w-3.5 h-3.5 text-antique-gold" />
            Low Stock (&le;5): <strong>{lowStockCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-200 text-red-700">
            Out of Stock: <strong>{outOfStockCount}</strong>
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-pure-white border border-champagne-beige p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-royal-black/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SKU ID, product name or subcategory..."
            className="w-full border border-champagne-beige pl-9 pr-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="border border-champagne-beige px-3 py-2 text-xs font-sans bg-ivory/40 focus:outline-none"
        >
          <option value="all">All Departments</option>
          <option value="women">Women</option>
          <option value="men">Men</option>
          <option value="kids">Kids</option>
          <option value="footwear">Footwear</option>
          <option value="accessories">Accessories</option>
        </select>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'low', label: 'Low Stock' },
            { id: 'out', label: 'Out of Stock' },
            { id: 'healthy', label: 'Healthy (>5)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStockFilter(tab.id)}
              className={`px-3 py-2 font-sans text-[10px] uppercase tracking-[0.15em] border transition-colors ${
                stockFilter === tab.id
                  ? 'bg-royal-black text-ivory border-royal-black'
                  : 'bg-ivory/40 text-royal-black border-champagne-beige hover:border-royal-black'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-pure-white border border-champagne-beige overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-champagne-beige bg-ivory/60 font-sans text-[10px] uppercase tracking-[0.18em] text-royal-black/60">
              <th className="py-3 px-4 font-medium">Creation</th>
              <th className="py-3 px-4 font-medium">Department</th>
              <th className="py-3 px-4 font-medium">Unit Price</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium">Stock Units</th>
              <th className="py-3 px-4 font-medium text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-champagne-beige/50 font-sans text-xs">
            {filtered.slice(0, 60).map((product) => {
              const currentQty = Number(product.stockCount ?? 0);
              const draftQty = getEffectiveQty(product);
              const isDirty = draftCounts[product.id] !== undefined && draftQty !== currentQty;
              const isOut = !product.inStock || currentQty <= 0;
              const isLow = product.inStock && currentQty > 0 && currentQty <= 5;

              return (
                <tr key={product.id} className="hover:bg-ivory/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 aspect-[3/4] bg-champagne-beige/30 shrink-0 overflow-hidden border border-champagne-beige/60">
                        <SafeImage
                          src={product.images?.[0]}
                          alt={product.name}
                          department={product.department || product.category}
                          subcategory={product.subcategory}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-royal-black truncate max-w-[240px]">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-royal-black/50 font-mono">
                          {product.id}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 capitalize text-royal-black/75">
                    {product.department} &bull; {product.subcategoryLabel || product.category}
                  </td>
                  <td className="py-3 px-4 font-medium text-royal-black">
                    {format(product.priceINR)}
                  </td>
                  <td className="py-3 px-4">
                    {isOut ? (
                      <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-red-50 border border-red-200 text-red-700">
                        Out of Stock
                      </span>
                    ) : isLow ? (
                      <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-amber-50 border border-amber-200 text-amber-800">
                        Low Stock
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-emerald-50 border border-emerald-200 text-emerald-800">
                        In Stock
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="inline-flex items-center border border-champagne-beige bg-ivory/40">
                      <button
                        type="button"
                        onClick={() => setQtyDraft(product.id, draftQty - 1)}
                        className="p-1.5 hover:bg-champagne-beige/50 text-royal-black"
                        aria-label={`Decrease stock for ${product.name}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={draftQty}
                        onChange={(e) => setQtyDraft(product.id, e.target.value)}
                        className="w-12 text-center bg-transparent py-1 text-xs font-medium text-royal-black focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setQtyDraft(product.id, draftQty + 1)}
                        className="p-1.5 hover:bg-champagne-beige/50 text-royal-black"
                        aria-label={`Increase stock for ${product.name}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      disabled={!isDirty || savingId === product.id}
                      onClick={() => handleSaveStock(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-royal-black text-ivory font-sans text-[10px] uppercase tracking-[0.15em] hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      <Check className="w-3 h-3" />
                      {savingId === product.id ? 'Saving...' : 'Save'}
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-royal-black/50">
                  <Boxes className="w-8 h-8 text-royal-black/25 mx-auto mb-2" />
                  No SKUs match the selected inventory filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
