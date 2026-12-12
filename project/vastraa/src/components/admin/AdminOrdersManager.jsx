import { useState } from 'react';
import { Eye, RotateCcw, X } from 'lucide-react';
import { ORDER_TIMELINE_STEPS } from '../../services/orderService';
import { updateAdminOrderStatus, processAdminRefund } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../common/ConfirmDialog';

export default function AdminOrdersManager({ orders = [], onOrdersChange }) {
  const { user } = useAuth();
  const { format } = useCurrency();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [inspectOrder, setInspectOrder] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundReason] = useState('Client requested cancellation & full refund');
  const [processingRefund, setProcessingRefund] = useState(false);

  const filtered =
    statusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const handleStatusChange = async (order, nextStatus) => {
    try {
      await updateAdminOrderStatus(order, nextStatus, user?.idToken);
      onOrdersChange((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o))
      );
      if (inspectOrder?.id === order.id) {
        setInspectOrder((prev) => ({ ...prev, status: nextStatus }));
      }
      showToast(`Order ${order.orderNumber} updated to ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleConfirmRefund = async () => {
    if (!refundTarget) return;
    setProcessingRefund(true);
    try {
      const updated = await processAdminRefund(
        refundTarget,
        {
          refundAmountINR: refundTarget.summary?.totalINR || 0,
          reason: refundReason,
        },
        user?.idToken
      );
      onOrdersChange((prev) =>
        prev.map((o) => (o.id === refundTarget.id ? { ...o, ...updated } : o))
      );
      showToast(`Cancellation & refund processed for ${refundTarget.orderNumber}.`, 'success');
      setRefundTarget(null);
    } catch (err) {
      showToast(err.message);
    } finally {
      setProcessingRefund(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark">
            Fulfillment &amp; Refunds
          </p>
          <h2 className="font-serif text-3xl text-royal-black">Order Management</h2>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-pure-white border border-champagne-beige text-xs uppercase tracking-wider self-start sm:self-auto"
        >
          <option value="all">All Statuses ({orders.length})</option>
          {[...ORDER_TIMELINE_STEPS, 'Cancelled'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 bg-pure-white border border-champagne-beige text-center text-xs text-royal-black/60">
          No orders match the selected filter.
        </div>
      ) : (
        <div className="bg-pure-white border border-champagne-beige overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-champagne-beige bg-ivory/70 text-[10px] tracking-[0.18em] uppercase text-royal-black/60">
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Patron</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Order Status</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne-beige/70">
              {filtered.map((order) => {
                const payStatus =
                  order.paymentStatus ||
                  (order.status === 'Cancelled' ? 'Refunded' : 'Paid');
                return (
                  <tr key={order.id || order.orderNumber} className="hover:bg-ivory/40">
                    <td className="py-3.5 px-4 font-medium text-royal-black">
                      {order.orderNumber}
                      <span className="block text-[10px] text-royal-black/50 font-normal">
                        {new Date(order.createdAtISO).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-royal-black">{order.customer?.fullName}</p>
                      <p className="text-[10px] text-royal-black/55">{order.customer?.email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border ${
                          payStatus === 'Refunded'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {payStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        disabled={order.status === 'Cancelled'}
                        value={order.status}
                        onChange={(e) => handleStatusChange(order, e.target.value)}
                        className="px-2.5 py-1.5 bg-ivory border border-champagne-beige text-[11px] disabled:opacity-60"
                      >
                        {[...ORDER_TIMELINE_STEPS, 'Cancelled'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-royal-black">
                      {format(order.summary?.totalINR || 0)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setInspectOrder(order)}
                          className="p-1.5 border border-champagne-beige hover:border-royal-black"
                          title="Inspect Order"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {order.paymentStatus !== 'Refunded' && (
                          <button
                            type="button"
                            onClick={() => setRefundTarget(order)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-red-200 text-red-700 hover:bg-red-50 text-[10px] uppercase tracking-wider"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Inspect Order Modal */}
      {inspectOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-royal-black/65"
            onClick={() => setInspectOrder(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-ivory border border-champagne-beige p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-champagne-beige pb-3">
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark">
                  Order Inspection
                </p>
                <h3 className="font-serif text-2xl text-royal-black">
                  {inspectOrder.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectOrder(null)}
                className="p-1.5 text-royal-black/60 hover:text-royal-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-pure-white border border-champagne-beige space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-antique-gold-dark">
                  Customer &amp; Shipping
                </p>
                <p className="font-medium text-royal-black">{inspectOrder.customer?.fullName}</p>
                <p>{inspectOrder.customer?.email} · {inspectOrder.customer?.phone}</p>
                <p className="pt-1 text-royal-black/75">
                  {inspectOrder.shippingAddress?.addressLine1}, {inspectOrder.shippingAddress?.city},{' '}
                  {inspectOrder.shippingAddress?.postalCode}
                </p>
              </div>
              <div className="p-4 bg-pure-white border border-champagne-beige space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-antique-gold-dark">
                  Payment &amp; Status
                </p>
                <p>Status: <strong>{inspectOrder.status}</strong></p>
                <p>Payment: <strong>{inspectOrder.paymentStatus || 'Paid'}</strong> ({inspectOrder.paymentMethod})</p>
                {inspectOrder.refundReference && (
                  <p className="text-red-700">
                    Refund Ref: {inspectOrder.refundReference} ({format(inspectOrder.refundAmountINR || 0)})
                  </p>
                )}
              </div>
            </div>

            <div className="divide-y divide-champagne-beige bg-pure-white border border-champagne-beige px-4">
              {inspectOrder.items?.map((item) => (
                <div key={item.key} className="py-3 flex justify-between text-xs">
                  <span>
                    {item.name} ({item.size}, {item.color}) × {item.quantity}
                  </span>
                  <span className="font-medium">{format(item.priceINR * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cancellation & Refund Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(refundTarget)}
        title="Process Cancellation & Refund"
        message={
          refundTarget
            ? `Authorize full cancellation and refund of ${format(
                refundTarget.summary?.totalINR || 0
              )} for order ${refundTarget.orderNumber} (${refundTarget.customer?.fullName})? Reason: "${refundReason}"`
            : ''
        }
        confirmLabel="Process Refund"
        loading={processingRefund}
        onCancel={() => setRefundTarget(null)}
        onConfirm={handleConfirmRefund}
      />
    </div>
  );
}
