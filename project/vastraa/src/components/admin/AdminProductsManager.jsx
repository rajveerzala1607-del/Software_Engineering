import { useState } from 'react';
import { Search, Edit3, Trash2, Plus, Star, Award } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { updateAdminProduct, deleteAdminProduct } from '../../services/adminService';
import ConfirmDialog from '../common/ConfirmDialog';
import SafeImage from '../common/SafeImage';

export default function AdminProductsManager({
  products = [],
  onProductsChange,
  onEditProduct,
  onAddNew,
}) {
  const { format } = useCurrency();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = products.filter((p) => {
    const matchDept = department === 'all' || p.department === department;
    const term = search.trim().toLowerCase();
    const matchTerm =
      !term ||
      p.name.toLowerCase().includes(term) ||
      (p.subcategoryLabel || '').toLowerCase().includes(term) ||
      (p.brand || '').toLowerCase().includes(term);
    return matchDept && matchTerm;
  });

  const handleToggleFlag = async (product, key) => {
    const nextVal = !product[key];
    try {
      await updateAdminProduct(product.id, { [key]: nextVal }, user?.idToken);
      onProductsChange((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, [key]: nextVal } : p))
      );
      showToast(`Updated “${product.name}”.`, 'success');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminProduct(deleteTarget.id, user?.idToken);
      onProductsChange((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast(`Deleted “${deleteTarget.name}” from catalog.`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
            Catalog Archive ({filtered.length})
          </p>
          <h2 className="font-serif text-3xl text-royal-black">Manage Products</h2>
        </div>

        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center gap-2 px-5 py-3 bg-royal-black text-ivory text-[10px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="p-4 bg-pure-white border border-champagne-beige flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-royal-black/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, subcategories, or brand…"
            className="w-full pl-9 pr-3 py-2 bg-ivory border border-champagne-beige text-xs"
          />
        </div>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="px-4 py-2 bg-ivory border border-champagne-beige text-xs uppercase tracking-wider"
        >
          <option value="all">All Departments</option>
          <option value="men">Men</option>
          <option value="women">Women</option>
          <option value="kids">Kids</option>
          <option value="footwear">Footwear</option>
          <option value="accessories">Accessories</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-pure-white border border-champagne-beige overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-champagne-beige bg-ivory/70 text-[10px] tracking-[0.18em] uppercase text-royal-black/60">
              <th className="py-3.5 px-4">Product</th>
              <th className="py-3.5 px-4">Department</th>
              <th className="py-3.5 px-4">Price</th>
              <th className="py-3.5 px-4">Stock</th>
              <th className="py-3.5 px-4">Highlights</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-champagne-beige/70">
            {filtered.map((product) => (
              <tr key={product.id} className="hover:bg-ivory/40">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <SafeImage
                      src={product.images?.[0]}
                      alt={product.name}
                      department={product.department || product.category}
                      subcategory={product.subcategory}
                      className="w-10 aspect-[3/4] object-cover bg-champagne-beige/30 shrink-0 border border-champagne-beige/60"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-royal-black truncate max-w-[200px]">
                        {product.name}
                      </p>
                      <p className="text-[10px] text-royal-black/55">
                        {product.brand || 'VASTRAA'}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 uppercase text-[10px] tracking-wider text-royal-black/75">
                  {product.department} · {product.subcategoryLabel || product.subcategory}
                </td>
                <td className="py-3.5 px-4">
                  <span className="font-medium text-royal-black">{format(product.priceINR)}</span>
                  {product.originalPriceINR && (
                    <span className="block text-[10px] text-royal-black/45 line-through">
                      {format(product.originalPriceINR)}
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border ${
                      !product.inStock || product.stockCount === 0
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : product.stockCount <= 5
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    {product.stockCount ?? 0}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleFlag(product, 'featured')}
                      title="Toggle Featured"
                      className={`p-1.5 border text-[10px] ${
                        product.featured
                          ? 'bg-royal-black text-antique-gold border-royal-black'
                          : 'bg-ivory text-royal-black/40 border-champagne-beige'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFlag(product, 'isBestseller')}
                      title="Toggle Best Seller"
                      className={`p-1.5 border text-[10px] ${
                        product.isBestseller
                          ? 'bg-antique-gold text-royal-black border-antique-gold'
                          : 'bg-ivory text-royal-black/40 border-champagne-beige'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEditProduct(product)}
                      aria-label={`Edit ${product.name}`}
                      className="p-1.5 border border-champagne-beige hover:border-royal-black text-royal-black"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      aria-label={`Delete ${product.name}`}
                      className="p-1.5 border border-red-200 hover:bg-red-50 text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to permanently remove “${deleteTarget?.name}” from the VASTRAA catalog?`}
        confirmLabel="Delete Product"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
