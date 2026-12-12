import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  Clock,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function AdminOverview({
  products = [],
  orders = [],
  customers = [],
  onNavigateTab,
}) {
  const { format } = useCurrency();

  const activeOrders = orders.filter(
    (o) => o.status !== 'Cancelled' && o.paymentStatus !== 'Refunded'
  );
  const totalRevenue = activeOrders.reduce(
    (sum, o) => sum + Number(o.summary?.totalINR || 0),
    0
  );
  const pendingOrders = orders.filter((o) =>
    ['Atelier Confirmed', 'Artisan Crafting', 'Quality Inspection', 'Order Placed'].includes(
      o.status
    )
  );
  const lowStockProducts = products.filter(
    (p) => !p.inStock || Number(p.stockCount ?? 0) <= 5
  );

  // Compute Department Catalog & Sales Breakdown
  const departments = ['women', 'men', 'kids', 'footwear', 'accessories'];
  const deptStats = departments.map((dept) => {
    const deptProducts = products.filter((p) => p.department === dept);
    const estCatalogValue = deptProducts.reduce((s, p) => s + Number(p.priceINR || 0), 0);
    const deptOrderRev = activeOrders.reduce((s, o) => {
      const itemsMatch = (o.items || []).filter((it) => {
        const prod = products.find((p) => p.id === it.id);
        return prod?.department === dept;
      });
      return (
        s +
        itemsMatch.reduce((acc, it) => acc + Number(it.priceINR || 0) * Number(it.quantity || 1), 0)
      );
    }, 0);
    return {
      dept,
      count: deptProducts.length,
      metric: totalRevenue > 0 ? deptOrderRev : estCatalogValue,
    };
  });

  const maxMetric = Math.max(1, ...deptStats.map((d) => d.metric));

  const kpis = [
    {
      label: 'Total Revenue',
      value: format(totalRevenue),
      icon: IndianRupee,
      sub: `${activeOrders.length} settled orders`,
    },
    {
      label: 'Total Orders',
      value: orders.length,
      icon: ShoppingBag,
      sub: 'All-time atelier orders',
    },
    {
      label: 'Total Products',
      value: products.length,
      icon: Package,
      sub: 'Across 5 departments',
    },
    {
      label: 'Total Customers',
      value: Math.max(customers.length, new Set(orders.map((o) => o.customer?.email).filter(Boolean)).size),
      icon: Users,
      sub: 'Registered patrons',
    },
    {
      label: 'Pending Orders',
      value: pendingOrders.length,
      icon: Clock,
      sub: 'Awaiting dispatch',
    },
    {
      label: 'Low Stock Products',
      value: lowStockProducts.length,
      icon: AlertTriangle,
      sub: 'Stock ≤ 5 or sold out',
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="p-6 bg-pure-white border border-champagne-beige flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark">
                  {kpi.label}
                </p>
                <p className="font-serif text-3xl sm:text-4xl text-royal-black mt-1.5">
                  {kpi.value}
                </p>
                <p className="text-[11px] text-royal-black/55 mt-1">{kpi.sub}</p>
              </div>
              <div className="w-10 h-10 bg-ivory border border-champagne-beige flex items-center justify-center text-antique-gold-dark shrink-0">
                <Icon className="w-4 h-4 stroke-[1.6]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Sales Analytics + Low Stock Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Analytics */}
        <div className="lg:col-span-7 bg-pure-white border border-champagne-beige p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-champagne-beige pb-4">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark inline-flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                Sales Analytics
              </p>
              <h2 className="font-serif text-2xl text-royal-black mt-0.5">
                {totalRevenue > 0 ? 'Revenue by Department' : 'Catalog Value by Department'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="text-[10px] tracking-[0.2em] uppercase text-royal-black hover:text-antique-gold-dark inline-flex items-center gap-1"
            >
              Full Reports <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-4">
            {deptStats.map((row) => {
              const pct = Math.max(8, Math.round((row.metric / maxMetric) * 100));
              return (
                <div key={row.dept} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-[0.18em] text-[10px] font-medium text-royal-black">
                      {row.dept} ({row.count} SKUs)
                    </span>
                    <span className="font-medium text-royal-black">
                      {format(row.metric)}
                    </span>
                  </div>
                  <div className="h-2.5 bg-ivory border border-champagne-beige overflow-hidden">
                    <div
                      className="h-full bg-royal-black transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alert Panel */}
        <div className="lg:col-span-5 bg-pure-white border border-champagne-beige p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-champagne-beige pb-4">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark">
                Inventory Watchlist
              </p>
              <h2 className="font-serif text-2xl text-royal-black mt-0.5">
                Low Stock Alerts
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('inventory')}
              className="text-[10px] tracking-[0.2em] uppercase text-royal-black hover:text-antique-gold-dark inline-flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-champagne-beige/70 max-h-64 overflow-y-auto">
            {lowStockProducts.slice(0, 6).map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-royal-black truncate">{item.name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-royal-black/55">
                    {item.department} · {item.subcategoryLabel}
                  </p>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 text-[10px] uppercase tracking-wider border ${
                    !item.inStock || item.stockCount === 0
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {!item.inStock || item.stockCount === 0 ? 'Out' : `${item.stockCount} left`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-pure-white border border-champagne-beige p-6 sm:p-7">
        <div className="flex items-center justify-between border-b border-champagne-beige pb-4 mb-5">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark">
              Live Feed
            </p>
            <h2 className="font-serif text-2xl text-royal-black mt-0.5">
              Recent Orders
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="text-[10px] tracking-[0.2em] uppercase text-royal-black hover:text-antique-gold-dark inline-flex items-center gap-1"
          >
            All Orders <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {orders.length === 0 ? (
          <p className="py-8 text-center text-xs text-royal-black/60">
            No orders recorded yet. Orders placed at checkout will appear here in real time.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-champagne-beige text-[10px] tracking-[0.18em] uppercase text-royal-black/55">
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-beige/60">
                {orders.slice(0, 6).map((ord) => (
                  <tr key={ord.orderNumber || ord.id}>
                    <td className="py-3 pr-4 font-medium text-royal-black">
                      {ord.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-royal-black/80">
                      {ord.customer?.fullName || ord.customer?.email || 'Patron'}
                    </td>
                    <td className="py-3 pr-4 text-royal-black/60">
                      {new Date(ord.createdAtISO).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="px-2.5 py-0.5 bg-ivory border border-champagne-beige text-[10px] uppercase tracking-wider">
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-medium text-royal-black">
                      {format(ord.summary?.totalINR || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
