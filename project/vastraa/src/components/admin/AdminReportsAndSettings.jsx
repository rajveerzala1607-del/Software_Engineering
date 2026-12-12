import { useState } from 'react';
import { BarChart3, Download, Settings, Save } from 'lucide-react';
import { saveAdminSettings } from '../../services/adminService';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';

function downloadCsv(filename, rows) {
  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ==========================================
// 1. REPORTS & ANALYTICS
// ==========================================
export function AdminReportsSection({ products = [], orders = [] }) {
  const { format } = useCurrency();
  const { showToast } = useToast();

  const activeOrders = orders.filter(
    (o) => o.status !== 'Cancelled' && o.paymentStatus !== 'Refunded'
  );
  const refundedOrders = orders.filter((o) => o.paymentStatus === 'Refunded');

  const grossRevenue = activeOrders.reduce(
    (sum, o) => sum + Number(o.summary?.totalINR || 0),
    0
  );
  const refundedTotal = refundedOrders.reduce(
    (sum, o) => sum + Number(o.refundAmountINR || o.summary?.totalINR || 0),
    0
  );
  const avgOrderValue = activeOrders.length ? Math.round(grossRevenue / activeOrders.length) : 0;

  const departments = ['women', 'men', 'kids', 'footwear', 'accessories'];
  const deptBreakdown = departments.map((dept) => {
    const items = products.filter((p) => p.department === dept);
    const catalogValue = items.reduce((s, p) => s + Number(p.priceINR || 0), 0);
    const stockUnits = items.reduce((s, p) => s + Number(p.stockCount ?? 0), 0);
    return { dept, skus: items.length, stockUnits, catalogValue };
  });

  const handleExportOrdersCsv = () => {
    const header = ['Order Number', 'Patron Name', 'Email', 'Status', 'Payment', 'Total INR', 'Date'];
    const body = orders.map((o) => [
      o.orderNumber || o.id,
      o.customer?.fullName || o.shipping?.fullName || 'Guest',
      o.customer?.email || o.shipping?.email || '',
      o.status || '',
      o.paymentStatus || 'Paid',
      o.summary?.totalINR || 0,
      o.createdAtISO || '',
    ]);
    downloadCsv(`vastraa-orders-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...body]);
    showToast('Orders report downloaded as CSV.');
  };

  const handleExportCatalogCsv = () => {
    const header = ['SKU ID', 'Name', 'Department', 'Subcategory', 'Brand', 'Price INR', 'Stock', 'In Stock'];
    const body = products.map((p) => [
      p.id,
      p.name,
      p.department,
      p.subcategoryLabel || p.subcategory,
      p.brand || 'VASTRAA',
      p.priceINR,
      p.stockCount ?? 0,
      p.inStock ? 'Yes' : 'No',
    ]);
    downloadCsv(`vastraa-catalog-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...body]);
    showToast('Catalog inventory downloaded as CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-champagne-beige pb-4">
        <div>
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
            Executive Intelligence
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1">
            Reports &amp; Exports
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportOrdersCsv}
            className="inline-flex items-center gap-2 border border-royal-black px-4 py-2 font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black hover:bg-royal-black hover:text-ivory transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Orders CSV
          </button>
          <button
            type="button"
            onClick={handleExportCatalogCsv}
            className="inline-flex items-center gap-2 bg-royal-black text-ivory px-4 py-2 font-sans text-[10px] uppercase tracking-[0.16em] hover:bg-antique-gold hover:text-royal-black transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export Catalog CSV
          </button>
        </div>
      </div>

      {/* Revenue Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-pure-white border border-champagne-beige p-5">
          <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-royal-black/55">
            Net Active Revenue
          </p>
          <p className="font-serif text-2xl text-royal-black mt-2">{format(grossRevenue)}</p>
        </div>
        <div className="bg-pure-white border border-champagne-beige p-5">
          <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-royal-black/55">
            Average Order Value
          </p>
          <p className="font-serif text-2xl text-royal-black mt-2">{format(avgOrderValue)}</p>
        </div>
        <div className="bg-pure-white border border-champagne-beige p-5">
          <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-royal-black/55">
            Refunds Issued ({refundedOrders.length})
          </p>
          <p className="font-serif text-2xl text-red-700 mt-2">{format(refundedTotal)}</p>
        </div>
      </div>

      {/* Department Valuation Table */}
      <div className="bg-pure-white border border-champagne-beige p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-antique-gold" />
          <h3 className="font-serif text-xl text-royal-black">Department Valuation &amp; Units</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-champagne-beige font-sans text-[10px] uppercase tracking-[0.18em] text-royal-black/60">
                <th className="py-3 pr-4">Department</th>
                <th className="py-3 px-4">Active SKUs</th>
                <th className="py-3 px-4">Total Stock Units</th>
                <th className="py-3 pl-4 text-right">Catalog Valuation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne-beige/50 font-sans text-xs">
              {deptBreakdown.map((row) => (
                <tr key={row.dept}>
                  <td className="py-3 pr-4 capitalize font-medium text-royal-black">{row.dept}</td>
                  <td className="py-3 px-4 text-royal-black/75">{row.skus}</td>
                  <td className="py-3 px-4 text-royal-black/75">{row.stockUnits}</td>
                  <td className="py-3 pl-4 text-right font-medium text-royal-black">
                    {format(row.catalogValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 2. ATELIER SETTINGS
// ==========================================
export function AdminSettingsSection({ settings, onSettingsChange }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(
    settings || {
      brandName: 'VASTRAA',
      tagline: 'THE ART OF INDIAN FASHION',
      freeShippingThresholdINR: 25000,
      conciergeEmail: 'concierge@vastraa.com',
      conciergePhone: '+91 22 4890 1200',
      maintenanceMode: false,
      privatePreviewAccess: true,
    }
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await saveAdminSettings({
        ...form,
        freeShippingThresholdINR: Number(form.freeShippingThresholdINR || 0),
      });
      onSettingsChange(saved);
      showToast('Atelier storefront settings saved.');
    } catch (err) {
      showToast(err?.message || 'Unable to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div className="border-b border-champagne-beige pb-4">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
          Maison Configuration
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1">
          Atelier Settings
        </h2>
      </div>

      <div className="bg-pure-white border border-champagne-beige p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
              Maison Name
            </label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
            />
          </div>
          <div>
            <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
              Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
            />
          </div>
          <div>
            <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
              Concierge Email
            </label>
            <input
              type="email"
              value={form.conciergeEmail}
              onChange={(e) => setForm({ ...form, conciergeEmail: e.target.value })}
              className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
            />
          </div>
          <div>
            <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
              Concierge Telephone
            </label>
            <input
              type="text"
              value={form.conciergePhone}
              onChange={(e) => setForm({ ...form, conciergePhone: e.target.value })}
              className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
            />
          </div>
          <div>
            <label className="block font-sans text-[10px] uppercase tracking-[0.16em] text-royal-black/65 mb-1.5">
              Complimentary Shipping Threshold (INR)
            </label>
            <input
              type="number"
              min={0}
              value={form.freeShippingThresholdINR}
              onChange={(e) => setForm({ ...form, freeShippingThresholdINR: e.target.value })}
              className="w-full border border-champagne-beige px-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-champagne-beige/60 space-y-3">
          <label className="flex items-center justify-between p-3 bg-ivory/60 border border-champagne-beige/80 cursor-pointer">
            <div>
              <p className="font-sans text-xs font-medium text-royal-black">
                Private Preview Access
              </p>
              <p className="font-sans text-[11px] text-royal-black/60">
                Allow registered members early access to Couture &amp; Bridal releases.
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(form.privatePreviewAccess)}
              onChange={(e) => setForm({ ...form, privatePreviewAccess: e.target.checked })}
              className="w-4 h-4 accent-royal-black"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-ivory/60 border border-champagne-beige/80 cursor-pointer">
            <div>
              <p className="font-sans text-xs font-medium text-royal-black">
                Storefront Maintenance Mode
              </p>
              <p className="font-sans text-[11px] text-royal-black/60">
                Display private salon notice to visitors during catalog updates.
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(form.maintenanceMode)}
              onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
              className="w-4 h-4 accent-royal-black"
            />
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-royal-black text-ivory px-6 py-3 font-sans text-xs uppercase tracking-[0.2em] hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] font-sans text-royal-black/50">
        <Settings className="w-3.5 h-3.5 text-antique-gold" />
        Settings persist securely in Firestore under `admin/settings`.
      </div>
    </form>
  );
}
