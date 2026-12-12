import { useState, useEffect } from 'react';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import { Truck, Search, Check, ShieldCheck, Package, ArrowRight } from 'lucide-react';
import {
  ORDER_TIMELINE_STEPS,
  trackOrderByReference,
} from '../services/orderService';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SafeImage from '../components/common/SafeImage';

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { format } = useCurrency();

  const [queryInput, setQueryInput] = useState(orderId || '');
  const [order, setOrder] = useState(location.state?.order || null);
  const [searching, setSearching] = useState(Boolean(orderId && !location.state?.order));
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (orderId && !location.state?.order) {
      Promise.resolve().then(async () => {
        try {
          const found = await trackOrderByReference(orderId, user?.uid);
          if (!active) return;
          setOrder(found);
          if (!found) setError(`No order found matching "${orderId}".`);
        } catch (err) {
          if (active) setError(err?.message || 'Unable to track order.');
        } finally {
          if (active) setSearching(false);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [orderId, location.state?.order, user?.uid]);

  const handleLookup = async (e) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) return;
    setError('');
    setSearching(true);
    try {
      const found = await trackOrderByReference(trimmed, user?.uid);
      setOrder(found);
      if (!found) {
        setError(`No order found matching "${trimmed}".`);
      } else {
        navigate(`/track-order/${found.orderNumber || trimmed}`, {
          replace: true,
          state: { order: found },
        });
      }
    } catch (err) {
      setError(err?.message || 'Unable to locate order.');
    } finally {
      setSearching(false);
    }
  };

  const activeStepIndex = order
    ? Math.max(0, ORDER_TIMELINE_STEPS.indexOf(order.status))
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Track Order' }]} />

      <div className="mt-6 pb-6 border-b border-champagne-beige">
        <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-1.5">
          White-Glove Dispatch
        </p>
        <h1 className="font-serif text-4xl font-normal text-royal-black">
          Track Your VASTRAA Order
        </h1>
        <p className="text-sm text-royal-black/65 mt-2">
          Enter your VASTRAA Order Number (e.g. VST-2026-XXXXXX) or White-Glove Tracking ID (WG-XXXXXXXX).
        </p>
      </div>

      {/* Lookup Form */}
      <form onSubmit={handleLookup} className="mt-8 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-royal-black/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="VST-2026-123456 or WG-12345678"
            className="w-full pl-10 pr-4 py-3 bg-pure-white border border-champagne-beige text-sm font-mono focus:outline-none focus:border-royal-black"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="px-7 py-3 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors disabled:opacity-50"
        >
          {searching ? 'Locating…' : 'Track Order'}
        </button>
      </form>

      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 text-xs text-red-800">
          {error}
        </div>
      )}

      {order ? (
        <div className="mt-8 bg-pure-white border border-champagne-beige p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-champagne-beige pb-5">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark">
                Order Reference
              </p>
              <h2 className="font-serif text-3xl text-royal-black mt-0.5">
                {order.orderNumber}
              </h2>
              <p className="text-xs text-royal-black/60 mt-1 font-mono">
                Tracking ID: {order.trackingNumber || 'Pending Assignment'}
              </p>
            </div>
            <div className="flex flex-col sm:items-end gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-ivory border border-champagne-beige text-[10px] tracking-[0.2em] uppercase text-royal-black font-medium">
                <Truck className="w-3.5 h-3.5 text-antique-gold-dark" />
                {order.status}
              </span>
              {order.paymentStatus && (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-800">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {order.paymentGateway || 'Razorpay'} &bull; {order.paymentStatus}
                </span>
              )}
            </div>
          </div>

          {order.status === 'Cancelled' ? (
            <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-800">
              This order was cancelled
              {order.cancelledAtISO
                ? ` on ${new Date(order.cancelledAtISO).toLocaleDateString('en-IN')}`
                : ''}
              . Any eligible Razorpay refund will reflect on your original payment instrument within 5–7 business days.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-royal-black/65">
                <span>Destination: {order.shippingAddress?.city}, {order.shippingAddress?.country}</span>
                {order.estimatedDeliveryISO && (
                  <span>
                    Estimated Delivery:{' '}
                    <strong className="text-royal-black">
                      {new Date(order.estimatedDeliveryISO).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </strong>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
                {ORDER_TIMELINE_STEPS.map((step, idx) => {
                  const completed = idx <= activeStepIndex;
                  const isCurrent = idx === activeStepIndex;
                  return (
                    <div
                      key={step}
                      className={`p-3.5 border ${
                        completed
                          ? 'bg-ivory border-antique-gold'
                          : 'bg-pure-white border-champagne-beige/70 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-mono text-antique-gold-dark">
                          0{idx + 1}
                        </span>
                        {completed && (
                          <span className="w-5 h-5 flex items-center justify-center bg-royal-black text-antique-gold">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <p className={`text-xs font-medium ${isCurrent ? 'text-royal-black' : 'text-royal-black/80'}`}>
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="border-t border-champagne-beige pt-5 space-y-3">
            <p className="text-[10px] tracking-[0.2em] uppercase text-royal-black/55">
              Pieces in This Acquisition
            </p>
            {order.items?.map((item) => (
              <div key={item.key} className="flex items-center justify-between text-xs gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {item.image && (
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      department={item.department || item.category}
                      className="w-10 aspect-[3/4] object-cover bg-champagne-beige/30 shrink-0"
                    />
                  )}
                  <span className="text-royal-black truncate">
                    {item.name} ({item.color}, {item.size}) &times; {item.quantity}
                  </span>
                </div>
                <span className="font-medium text-royal-black">
                  {format(item.priceINR * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-3 border-t border-champagne-beige text-sm font-medium text-royal-black">
              <span>Total Settled</span>
              <span>{format(order.summary?.totalINR || 0)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-champagne-beige/60">
            <Link
              to="/account?tab=orders"
              className="text-[10px] tracking-[0.2em] uppercase text-royal-black/70 hover:text-royal-black inline-flex items-center gap-1"
            >
              Manage Orders in Account <ArrowRight className="w-3 h-3" />
            </Link>
            <Link
              to="/collections"
              className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark hover:text-royal-black"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        !searching &&
        !error && (
          <div className="mt-8 bg-pure-white border border-champagne-beige p-10 text-center space-y-3">
            <Package className="w-8 h-8 text-antique-gold-dark mx-auto" />
            <p className="font-serif text-2xl text-royal-black">Real-Time Atelier Tracking</p>
            <p className="text-xs text-royal-black/65 max-w-md mx-auto">
              Signed-in patrons can also view full order timelines and cancel eligible orders directly from{' '}
              <Link to="/account?tab=orders" className="underline text-royal-black">
                My Orders
              </Link>
              .
            </p>
          </div>
        )
      )}
    </div>
  );
}
