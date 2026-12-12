import { useState, useEffect } from 'react';
import { Upload, Plus, X, Image as ImageIcon, Save } from 'lucide-react';
import { DEPARTMENT_SUBCATEGORIES, BRANDS } from '../../data/catalog';
import {
  uploadProductImages,
  createAdminProduct,
  updateAdminProduct,
} from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '38', '40', '42', '44', 'Free Size', 'Bespoke'];
const PRESET_COLORS = [
  { name: 'Royal Black', hex: '#111111' },
  { name: 'Ivory', hex: '#F7F4EE' },
  { name: 'Antique Gold', hex: '#B89A61' },
  { name: 'Beige', hex: '#E8DFD0' },
  { name: 'Grey', hex: '#717982' },
  { name: 'Brown', hex: '#7A4928' },
  { name: 'Indigo', hex: '#1E3A5F' },
];

export default function AdminProductForm({
  editingProduct = null,
  onSaved,
  onCancel,
}) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    subtitle: '',
    brand: BRANDS[0],
    department: 'women',
    subcategory: DEPARTMENT_SUBCATEGORIES.women[0].slug,
    collection: 'Autumn / Winter ’26',
    originalPriceINR: '',
    priceINR: '',
    stockCount: 10,
    fabric: '',
    craftOrigin: 'New Delhi Atelier',
    leadTime: 'Ready to Dispatch (2–3 Days)',
    care: 'Dry clean only.',
    description: '',
    sizes: ['S', 'M', 'L'],
    colors: [{ name: 'Ivory', hex: '#F7F4EE' }],
    images: [],
    featured: false,
    isBestseller: false,
    isNew: true,
    isTrending: false,
  });

  const [customSize, setCustomSize] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingProduct) {
      const dept = editingProduct.department || 'women';
      setForm({
        name: editingProduct.name || '',
        subtitle: editingProduct.subtitle || '',
        brand: editingProduct.brand || BRANDS[0],
        department: dept,
        subcategory:
          editingProduct.subcategory ||
          DEPARTMENT_SUBCATEGORIES[dept]?.[0]?.slug ||
          '',
        collection: editingProduct.collection || 'Atelier Archive',
        originalPriceINR: editingProduct.originalPriceINR || '',
        priceINR: editingProduct.priceINR || '',
        stockCount: editingProduct.stockCount ?? 0,
        fabric: editingProduct.fabric || '',
        craftOrigin: editingProduct.craftOrigin || '',
        leadTime: editingProduct.leadTime || 'Ready to Dispatch (2–3 Days)',
        care: editingProduct.care || 'Dry clean only.',
        description: editingProduct.description || '',
        sizes: editingProduct.sizes || [],
        colors: editingProduct.colors || [],
        images: editingProduct.images || [],
        featured: Boolean(editingProduct.featured),
        isBestseller: Boolean(editingProduct.isBestseller),
        isNew: Boolean(editingProduct.isNew),
        isTrending: Boolean(editingProduct.isTrending),
      });
    }
  }, [editingProduct]);

  const subcategories = DEPARTMENT_SUBCATEGORIES[form.department] || [];

  const handleDepartmentChange = (dept) => {
    const firstSub = DEPARTMENT_SUBCATEGORIES[dept]?.[0]?.slug || '';
    setForm((prev) => ({
      ...prev,
      department: dept,
      subcategory: firstSub,
    }));
  };

  const toggleSize = (sz) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz)
        ? prev.sizes.filter((s) => s !== sz)
        : [...prev.sizes, sz],
    }));
  };

  const addCustomSize = () => {
    const trimmed = customSize.trim();
    if (!trimmed || form.sizes.includes(trimmed)) return;
    setForm((prev) => ({ ...prev, sizes: [...prev.sizes, trimmed] }));
    setCustomSize('');
  };

  const toggleColor = (c) => {
    setForm((prev) => {
      const exists = prev.colors.some((x) => x.name === c.name);
      return {
        ...prev,
        colors: exists
          ? prev.colors.filter((x) => x.name !== c.name)
          : [...prev.colors, c],
      };
    });
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setError('');
    setUploading(true);
    try {
      const urls = await uploadProductImages(files, form.name || 'vastraa-product');
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      showToast(`Uploaded ${urls.length} image(s) to Firebase Storage.`, 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setImageUrlInput('');
  };

  const removeImageAt = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.priceINR) {
      setError('Product name and selling price are required.');
      return;
    }
    if (form.images.length === 0) {
      setError('Please upload or add at least one product image.');
      return;
    }

    const subObj = subcategories.find((s) => s.slug === form.subcategory);
    const payload = {
      ...form,
      category: form.department,
      subcategoryLabel: subObj?.label || form.subcategory,
    };

    setSaving(true);
    try {
      const saved = editingProduct
        ? await updateAdminProduct(editingProduct.id, payload, user?.idToken)
        : await createAdminProduct(payload, user?.idToken);

      showToast(
        editingProduct
          ? `Updated “${payload.name}”.`
          : `Added “${payload.name}” to catalog.`,
        'success'
      );
      onSaved?.(saved, Boolean(editingProduct));
    } catch (err) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-pure-white border border-champagne-beige p-6 sm:p-8 space-y-6"
    >
      <div className="flex items-center justify-between border-b border-champagne-beige pb-4">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
            Catalog Management
          </p>
          <h2 className="font-serif text-3xl text-royal-black mt-0.5">
            {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Creation'}
          </h2>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs uppercase tracking-wider text-royal-black/60 hover:text-royal-black"
          >
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800">
          {error}
        </div>
      )}

      {/* Basic Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Product Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Chandni Banarasi Tissue Saree"
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          />
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Subtitle / Craft Headline
          </label>
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            placeholder="Handwoven Katan & Real Zari Border"
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          />
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Department (Men / Women / Kids / Footwear / Accessories) *
          </label>
          <select
            value={form.department}
            onChange={(e) => handleDepartmentChange(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm uppercase"
          >
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="kids">Kids</option>
            <option value="footwear">Footwear</option>
            <option value="accessories">Accessories</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Subcategory *
          </label>
          <select
            value={form.subcategory}
            onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          >
            {subcategories.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Brand / Atelier Line
          </label>
          <select
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          >
            {BRANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Collection Name
          </label>
          <input
            type="text"
            value={form.collection}
            onChange={(e) => setForm({ ...form, collection: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          />
        </div>
      </div>

      {/* Pricing & Inventory */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Original Price (INR ₹)
          </label>
          <input
            type="number"
            min="0"
            value={form.originalPriceINR}
            onChange={(e) => setForm({ ...form, originalPriceINR: e.target.value })}
            placeholder="e.g. 92000"
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          />
        </div>
        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Selling Price (INR ₹) *
          </label>
          <input
            type="number"
            min="0"
            required
            value={form.priceINR}
            onChange={(e) => setForm({ ...form, priceINR: e.target.value })}
            placeholder="e.g. 84500"
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          />
        </div>
        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Inventory Stock Count *
          </label>
          <input
            type="number"
            min="0"
            required
            value={form.stockCount}
            onChange={(e) => setForm({ ...form, stockCount: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          />
        </div>
      </div>

      {/* Fabric & Description */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Fabric / Material Information
          </label>
          <input
            type="text"
            value={form.fabric}
            onChange={(e) => setForm({ ...form, fabric: e.target.value })}
            placeholder="100% Pure Mulberry Silk & Tested Zari"
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          />
        </div>
        <div>
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Craft Origin
          </label>
          <input
            type="text"
            value={form.craftOrigin}
            onChange={(e) => setForm({ ...form, craftOrigin: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
            Product Description
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full p-3 bg-ivory border border-champagne-beige text-sm"
          />
        </div>
      </div>

      {/* Sizes */}
      <div>
        <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-2">
          Available Sizes
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          {PRESET_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => toggleSize(sz)}
              className={`px-3 py-1.5 text-[10px] uppercase tracking-wider border transition-colors ${
                form.sizes.includes(sz)
                  ? 'bg-royal-black text-ivory border-royal-black'
                  : 'bg-ivory text-royal-black/80 border-champagne-beige'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
        <div className="flex gap-2 max-w-xs">
          <input
            type="text"
            value={customSize}
            onChange={(e) => setCustomSize(e.target.value)}
            placeholder="Custom size (e.g. EU 40)"
            className="flex-1 px-3 py-1.5 bg-ivory border border-champagne-beige text-xs"
          />
          <button
            type="button"
            onClick={addCustomSize}
            className="px-3 py-1.5 border border-royal-black text-[10px] uppercase tracking-wider"
          >
            Add
          </button>
        </div>
      </div>

      {/* Colors */}
      <div>
        <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-2">
          Available Colors
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESET_COLORS.map((c) => {
            const active = form.colors.some((x) => x.name === c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => toggleColor(c)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-[10px] uppercase tracking-wider border ${
                  active
                    ? 'bg-royal-black text-ivory border-royal-black'
                    : 'bg-ivory text-royal-black border-champagne-beige'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-white/40"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Multiple Images Upload + URLs */}
      <div className="space-y-3 pt-2 border-t border-champagne-beige">
        <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/70">
          Product Images (Upload Multiple via Firebase Storage or Add Paths)
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-royal-black text-ivory text-[10px] tracking-[0.2em] uppercase cursor-pointer hover:bg-antique-gold hover:text-royal-black transition-colors">
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Uploading to Storage…' : 'Upload Images'}
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>

          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="/images/prod-saree-ivory.jpg or https://..."
              className="flex-1 px-3 py-2 bg-ivory border border-champagne-beige text-xs"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="inline-flex items-center gap-1 px-4 py-2 border border-royal-black text-[10px] uppercase tracking-wider"
            >
              <Plus className="w-3.5 h-3.5" />
              Add URL
            </button>
          </div>
        </div>

        {form.images.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 pt-2">
            {form.images.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="relative aspect-[3/4] bg-champagne-beige/30 border border-champagne-beige group"
              >
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImageAt(idx)}
                  aria-label="Remove image"
                  className="absolute top-1.5 right-1.5 w-6 h-6 bg-royal-black/85 text-ivory flex items-center justify-center hover:bg-red-700"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 border border-dashed border-champagne-beige text-center text-xs text-royal-black/50 flex flex-col items-center gap-2">
            <ImageIcon className="w-5 h-5 text-antique-gold-dark" />
            <span>No images added yet.</span>
          </div>
        )}
      </div>

      {/* Flags */}
      <div className="flex flex-wrap gap-6 pt-2 border-t border-champagne-beige text-xs">
        {[
          { key: 'featured', label: 'Mark as Featured' },
          { key: 'isBestseller', label: 'Mark as Best Seller' },
          { key: 'isNew', label: 'Mark as New Arrival' },
          { key: 'isTrending', label: 'Mark as Trending Now' },
        ].map((flag) => (
          <label key={flag.key} className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form[flag.key]}
              onChange={(e) => setForm({ ...form, [flag.key]: e.target.checked })}
              className="accent-royal-black"
            />
            <span>{flag.label}</span>
          </label>
        ))}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 px-8 py-4 bg-royal-black text-ivory text-[11px] tracking-[0.24em] uppercase font-medium hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving Creation…' : editingProduct ? 'Save Product Updates' : 'Publish Creation'}
        </button>
      </div>
    </form>
  );
}
