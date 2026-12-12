import { useState, useMemo } from 'react';
import { Users, Search, Mail, Phone, MapPin, ShoppingBag } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function AdminCustomersSection({ customers = [], orders = [] }) {
  const { format } = useCurrency();
  const [query, setQuery] = useState('');

  // Merge Firestore `users` docs with order patronage data so every ordering patron also appears
  const directory = useMemo(() => {
    const byKey = new Map();

    customers.forEach((c) => {
      const key = (c.email || c.uid || c.id || '').toLowerCase();
      if (!key) return;
      byKey.set(key, {
        id: c.id || c.uid || key,
        fullName: c.fullName || c.displayName || 'VASTRAA Patron',
        email: c.email || '—',
        phone: c.phone || c.phoneNumber || '—',
        city: c.city || '—',
        role: c.role || 'customer',
        ordersCount: 0,
        totalSpendINR: 0,
        lastOrderISO: null,
      });
    });

    orders.forEach((o) => {
      const cust = o.customer || o.shipping || {};
      const addr = o.shippingAddress || o.shipping || {};
      const emailKey = (cust.email || o.customerEmail || o.userId || '').toLowerCase();
      if (!emailKey) return;
      const existing = byKey.get(emailKey) || {
        id: o.userId || emailKey,
        fullName: cust.fullName || 'Guest Patron',
        email: cust.email || o.customerEmail || '—',
        phone: cust.phone || '—',
        city: addr.city ? `${addr.city}, ${addr.state || ''}` : '—',
        role: 'customer',
        ordersCount: 0,
        totalSpendINR: 0,
        lastOrderISO: null,
      };
      const isActive = o.status !== 'Cancelled' && o.paymentStatus !== 'Refunded';
      existing.ordersCount += 1;
      if (isActive) {
        existing.totalSpendINR += Number(o.summary?.totalINR || 0);
      }
      if (!existing.phone || existing.phone === '—') {
        existing.phone = cust.phone || '—';
      }
      if ((!existing.city || existing.city === '—') && addr.city) {
        existing.city = `${addr.city}, ${addr.state || ''}`;
      }
      if (
        o.createdAtISO &&
        (!existing.lastOrderISO || new Date(o.createdAtISO) > new Date(existing.lastOrderISO))
      ) {
        existing.lastOrderISO = o.createdAtISO;
      }
      byKey.set(emailKey, existing);
    });

    return Array.from(byKey.values()).sort((a, b) => b.totalSpendINR - a.totalSpendINR);
  }, [customers, orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return directory;
    return directory.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        (p.city || '').toLowerCase().includes(q)
    );
  }, [directory, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-champagne-beige pb-4">
        <div>
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-antique-gold">
            Patronage Directory
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mt-1">
            Customers ({directory.length})
          </h2>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-royal-black/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patron name, email or city..."
            className="w-full border border-champagne-beige bg-pure-white pl-9 pr-3 py-2 text-xs font-sans focus:outline-none focus:border-royal-black"
          />
        </div>
      </div>

      <div className="bg-pure-white border border-champagne-beige overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="border-b border-champagne-beige bg-ivory/60 font-sans text-[10px] uppercase tracking-[0.18em] text-royal-black/60">
              <th className="py-3 px-4 font-medium">Patron</th>
              <th className="py-3 px-4 font-medium">Contact</th>
              <th className="py-3 px-4 font-medium">Location</th>
              <th className="py-3 px-4 font-medium">Orders</th>
              <th className="py-3 px-4 font-medium">Lifetime Spend</th>
              <th className="py-3 px-4 font-medium text-right">Last Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-champagne-beige/50 font-sans text-xs">
            {filtered.map((patron) => (
              <tr key={patron.id} className="hover:bg-ivory/30 transition-colors">
                <td className="py-3.5 px-4">
                  <p className="font-medium text-royal-black">{patron.fullName}</p>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-antique-gold mt-0.5">
                    {patron.role === 'admin' ? 'Administrator' : 'Private Patron'}
                  </p>
                </td>
                <td className="py-3.5 px-4 text-royal-black/75 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-royal-black/40" />
                    <span>{patron.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-royal-black/55">
                    <Phone className="w-3 h-3 text-royal-black/40" />
                    <span>{patron.phone}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-royal-black/70">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-royal-black/35" />
                    {patron.city}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span className="inline-flex items-center gap-1.5 font-medium text-royal-black">
                    <ShoppingBag className="w-3.5 h-3.5 text-antique-gold" />
                    {patron.ordersCount}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-medium text-royal-black">
                  {format(patron.totalSpendINR)}
                </td>
                <td className="py-3.5 px-4 text-right text-royal-black/60">
                  {patron.lastOrderISO
                    ? new Date(patron.lastOrderISO).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '—'}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-royal-black/50">
                  <Users className="w-8 h-8 text-royal-black/25 mx-auto mb-2" />
                  No registered patrons or order clients recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
