import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Truck,
  Check,
  XCircle,
  Eye,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
import {
  ORDER_TIMELINE_STEPS,
  isOrderCancellable,
  cancelUserOrder,
} from '../../services/orderService';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../common/EmptyState';
import { PageLoader } from '../common/LoadingState';
import SafeImage from '../common/SafeImage';

export default function OrdersSection({
  orders = [],
  loading = false,
  initialView = 'list', // 'list' | 'tracking'
  onOrdersChange,
}) {
  const { user } = useAuth();
  const { format } = useCurrency();
  const { showToast } = useToast();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [subView, setSubView] = useState(initialView); // 'list' | 'details' | 'tracking'
  const [cancellingId, setCancellingId] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  if (loading) {
    return <PageLoader label="Loading Your Order Archive…" />;
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        eyebrow="Order Archive"
        title="No Orders Placed Yet"
        description="Once you acquire a VASTRAA creation, your itemized receipt, courier tracking, and cancellation options will appear here."
        actionLabel="Explore Collections"
        actionTo="/collections"
      />
    );
  }

  const activeOrder =
    selectedOrder ||
    orders.find((o) => o.status !== 'Cancelled') ||
    orders[0];

  const handleOpenDetails = (order) => {
    setSelectedOrder(order);
    setSubView('details');
  };

  const handleOpenTracking = (order) => {
    setSelectedOrder(order);
    setSubView('tracking');
  };

  const handleCancelOrder = async (order) => {
    setCancellingId(order.orderNumber || order.id);
    try {
      const updated = await cancelUserOrder(order, user.uid);
      onOrdersChange?.((prev) =>
        prev.map((o) =>
          o.id === order.id || o.orderNumber === order.orderNumber ? updated : o
        )
      );
      if (selectedOrder && (selectedOrder.id === order.id || selectedOrder.orderNumber === order.orderNumber)) {
        setSelectedOrder(updated);
      }
      setConfirmCancelId('');
      showToast(`Order ${order.orderNumber} has been cancelled.`, 'info');
    } catch (err) {
      showToast(err.message);
    } finally {
      setCancellingId('');
    }
  };

  // Order Details View
  if (subView === 'details' && activeOrder) {
    const canCancel = isOrderCancellable(activeOrder);
    return (
      <div className="bg-pure-white border border-champagne-beige p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-champagne-beige pb-4">
          <button
            type="button"
            onClick={() => setSubView('list')}
            className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-royal-black/70 hover:text-royal-black"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to All Orders
          </button>
          <span className="px-3 py-1 bg-ivory border border-champagne-beige text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark font-medium">
            {activeOrder.status}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
              Order Details
            </p>
            <h2 className="font-serif text-3xl text-royal-black mt-1">
              {activeOrder.orderNumber}
            </h2>
            <p className="text-xs text-royal-black/60 mt-1">
              Placed on {new Date(activeOrder.createdAtISO).toLocaleDateString()} · Payment:{' '}
              <span className="uppercase">{activeOrder.paymentMethod || 'Card'}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => handleOpenTracking(activeOrder)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-royal-black text-ivory text-[10px] tracking-[0.2em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
            >
              <Truck className="w-3.5 h-3.5" />
              Track Order
            </button>
            {canCancel && (
              <button
                type="button"
                onClick={() => setConfirmCancelId(activeOrder.orderNumber)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-red-300 text-red-700 text-[10px] tracking-[0.2em] uppercase hover:bg-red-50 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {confirmCancelId === activeOrder.orderNumber && (
          <div className="p-4 bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-900">
            <span>
              Are you sure you want to cancel order <strong>{activeOrder.orderNumber}</strong>? This action cannot be undone.
            </span>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmCancelId('')}
                className="px-3 py-1.5 border border-red-300 bg-white uppercase text-[10px] tracking-wider"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancellingId === activeOrder.orderNumber}
                onClick={() => handleCancelOrder(activeOrder)}
                className="px-3 py-1.5 bg-red-700 text-white uppercase text-[10px] tracking-wider disabled:opacity-50"
              >
                {cancellingId === activeOrder.orderNumber ? 'Cancelling…' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        )}

        {/* Itemized List */}
        <div className="divide-y divide-champagne-beige border-t border-b border-champagne-beige">
          {activeOrder.items?.map((item) => (
            <div key={item.key} className="py-4 flex items-center gap-4">
              <Link
                to={`/product/${item.slug}`}
                className="w-16 h-20 bg-champagne-beige/30 shrink-0 overflow-hidden"
              >
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  department={item.department || item.category}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${item.slug}`}
                  className="font-serif text-lg text-royal-black hover:text-antique-gold-dark block truncate"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-royal-black/60">
                  Shade: {item.color} · Size: {item.size} · Qty: {item.quantity}
                </p>
              </div>
              <p className="text-sm font-medium text-royal-black">
                {format(item.priceINR * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        {/* Shipping & Price Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="p-4 bg-ivory border border-champagne-beige space-y-1">
            <p className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark mb-1.5 inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              Shipping Destination
            </p>
            <p className="font-medium text-royal-black">{activeOrder.customer?.fullName}</p>
            <p className="text-royal-black/75">{activeOrder.shippingAddress?.addressLine1}</p>
            {activeOrder.shippingAddress?.addressLine2 && (
              <p className="text-royal-black/75">{activeOrder.shippingAddress.addressLine2}</p>
            )}
            <p className="text-royal-black/75">
              {activeOrder.shippingAddress?.city}, {activeOrder.shippingAddress?.state}{' '}
              {activeOrder.shippingAddress?.postalCode}
            </p>
            <p className="text-royal-black/75">{activeOrder.shippingAddress?.country}</p>
            {activeOrder.giftNote && (
              <p className="pt-2 italic text-royal-black/70">
                Gift Note: “{activeOrder.giftNote}”
              </p>
            )}
          </div>

          <div className="p-4 bg-ivory border border-champagne-beige space-y-2">
            <p className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark mb-1.5">
              Payment Summary
            </p>
            <div className="flex justify-between text-royal-black/75">
              <span>Subtotal</span>
              <span>{format(activeOrder.summary?.subtotalINR || 0)}</span>
            </div>
            {activeOrder.summary?.discountINR > 0 && (
              <div className="flex justify-between text-antique-gold-dark">
                <span>Privilege Discount</span>
                <span>−{format(activeOrder.summary.discountINR)}</span>
              </div>
            )}
            <div className="flex justify-between text-royal-black/75">
              <span>White-Glove Courier</span>
              <span>
                {activeOrder.summary?.shippingINR === 0
                  ? 'Complimentary'
                  : format(activeOrder.summary?.shippingINR || 0)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-champagne-beige text-sm font-medium text-royal-black">
              <span>Total</span>
              <span>{format(activeOrder.summary?.totalINR || 0)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Order Tracking View
  if (subView === 'tracking' && activeOrder) {
    const isCancelled = activeOrder.status === 'Cancelled';
    const currentIdx = Math.max(
      0,
      ORDER_TIMELINE_STEPS.indexOf(activeOrder.status)
    );

    return (
      <div className="bg-pure-white border border-champagne-beige p-6 sm:p-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-champagne-beige pb-4">
          <button
            type="button"
            onClick={() => setSubView('list')}
            className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-royal-black/70 hover:text-royal-black"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to All Orders
          </button>

          {orders.length > 1 && (
            <select
              value={activeOrder.orderNumber}
              onChange={(e) => {
                const match = orders.find((o) => o.orderNumber === e.target.value);
                if (match) setSelectedOrder(match);
              }}
              className="px-3 py-1.5 bg-ivory border border-champagne-beige text-xs"
            >
              {orders.map((o) => (
                <option key={o.orderNumber} value={o.orderNumber}>
                  {o.orderNumber} ({o.status})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
              Live White-Glove Tracking
            </p>
            <h2 className="font-serif text-3xl text-royal-black mt-1">
              Order {activeOrder.orderNumber}
            </h2>
            <p className="text-xs text-royal-black/65 mt-1">
              Courier Waybill: <strong className="text-royal-black">{activeOrder.trackingNumber || 'WG-ATELIER'}</strong>
            </p>
          </div>
          {!isCancelled && activeOrder.estimatedDeliveryISO && (
            <div className="text-xs bg-ivory border border-champagne-beige px-4 py-2.5">
              <span className="text-royal-black/60">Estimated Delivery: </span>
              <strong className="text-royal-black">
                {new Date(activeOrder.estimatedDeliveryISO).toLocaleDateString()}
              </strong>
            </div>
          )}
        </div>

        {isCancelled ? (
          <div className="p-6 bg-red-50 border border-red-200 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="text-xs text-red-900 space-y-1">
              <p className="font-medium uppercase tracking-wider">Order Cancelled</p>
              <p>
                This order was cancelled
                {activeOrder.cancelledAtISO
                  ? ` on ${new Date(activeOrder.cancelledAtISO).toLocaleDateString()}`
                  : ''}
                . Any pre-authorized settlement is automatically released.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            {ORDER_TIMELINE_STEPS.map((step, idx) => {
              const completed = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <div key={step} className="flex items-start gap-4">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border ${
                      completed
                        ? 'bg-royal-black border-royal-black text-antique-gold'
                        : 'bg-ivory border-champagne-beige text-royal-black/35'
                    }`}
                  >
                    {completed ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <span className="text-[10px]">{idx + 1}</span>
                    )}
                  </div>
                  <div className="pb-4 border-b border-champagne-beige/60 flex-1">
                    <p
                      className={`text-xs uppercase tracking-[0.18em] ${
                        isCurrent
                          ? 'text-antique-gold-dark font-medium'
                          : completed
                          ? 'text-royal-black'
                          : 'text-royal-black/45'
                      }`}
                    >
                      {step}
                    </p>
                    <p className="text-[11px] text-royal-black/55 mt-0.5">
                      {isCurrent
                        ? 'Currently active stage at the VASTRAA Atelier.'
                        : completed
                        ? 'Completed'
                        : 'Pending'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleOpenDetails(activeOrder)}
            className="px-5 py-2.5 border border-royal-black text-[10px] tracking-[0.2em] uppercase hover:bg-royal-black hover:text-ivory transition-colors"
          >
            View Itemized Details
          </button>
          {isOrderCancellable(activeOrder) && (
            <button
              type="button"
              onClick={() => handleCancelOrder(activeOrder)}
              disabled={cancellingId === activeOrder.orderNumber}
              className="px-5 py-2.5 border border-red-300 text-red-700 text-[10px] tracking-[0.2em] uppercase hover:bg-red-50 transition-colors"
            >
              {cancellingId === activeOrder.orderNumber ? 'Cancelling…' : 'Cancel Eligible Order'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Orders List View
  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : statusFilter === 'cancelled'
      ? orders.filter((o) => o.status === 'Cancelled')
      : orders.filter((o) => o.status !== 'Cancelled');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
            Purchase History
          </p>
          <h2 className="font-serif text-3xl text-royal-black">My Orders</h2>
        </div>

        <div className="flex gap-2">
          {[
            { id: 'all', label: `All (${orders.length})` },
            { id: 'active', label: 'Active' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-2 text-[10px] tracking-[0.18em] uppercase border transition-colors ${
                statusFilter === tab.id
                  ? 'bg-royal-black text-ivory border-royal-black'
                  : 'bg-pure-white text-royal-black/75 border-champagne-beige hover:border-royal-black'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredOrders.map((ord) => {
          const canCancel = isOrderCancellable(ord);
          const isCancelled = ord.status === 'Cancelled';
          return (
            <div
              key={ord.orderNumber || ord.id}
              className="p-6 bg-pure-white border border-champagne-beige space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-champagne-beige/70 pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-0.5 text-[9px] tracking-[0.2em] uppercase border ${
                        isCancelled
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-ivory text-antique-gold-dark border-champagne-beige'
                      }`}
                    >
                      {ord.status}
                    </span>
                    <span className="text-xs text-royal-black/55">
                      {new Date(ord.createdAtISO).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-royal-black mt-1.5">
                    Order {ord.orderNumber}
                  </h3>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-royal-black/50">
                    Total Settled
                  </p>
                  <p className="text-base font-medium text-royal-black">
                    {format(ord.summary?.totalINR || 0)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {ord.items?.slice(0, 3).map((item) => (
                    <img
                      key={item.key}
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-14 object-cover bg-champagne-beige/30 border border-champagne-beige"
                    />
                  ))}
                  <span className="text-xs text-royal-black/70">
                    {ord.items?.length || 1} piece(s)
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenDetails(ord)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-royal-black text-[10px] tracking-[0.18em] uppercase hover:bg-royal-black hover:text-ivory transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Order Details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenTracking(ord)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-royal-black text-ivory text-[10px] tracking-[0.18em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Track
                  </button>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(ord.orderNumber)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-red-300 text-red-700 text-[10px] tracking-[0.18em] uppercase hover:bg-red-50 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {confirmCancelId === ord.orderNumber && (
                <div className="p-3.5 bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-900">
                  <span>Confirm cancellation for order {ord.orderNumber}?</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId('')}
                      className="px-3 py-1 bg-white border border-red-300 text-[10px] uppercase"
                    >
                      Keep
                    </button>
                    <button
                      type="button"
                      disabled={cancellingId === ord.orderNumber}
                      onClick={() => handleCancelOrder(ord)}
                      className="px-3 py-1 bg-red-700 text-white text-[10px] uppercase disabled:opacity-50"
                    >
                      {cancellingId === ord.orderNumber ? 'Cancelling…' : 'Confirm Cancel'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
