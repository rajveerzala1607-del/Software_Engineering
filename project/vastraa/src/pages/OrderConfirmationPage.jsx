import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { Check, Sparkles, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { fetchOrderById } from '../services/orderService';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { PageLoader } from '../components/common/LoadingState';
import SafeImage from '../components/common/SafeImage';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { format } = useCurrency();

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order && orderId) {
      fetchOrderById(orderId, user?.uid)
        .then((res) => setOrder(res))
        .finally(() => setLoading(false));
    }
  }, [order, orderId, user?.uid]);

  if (loading) return <PageLoader label="Retrieving Atelier Receipt…" />;

  const displayOrderNumber = order?.orderNumber || orderId;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-pure-white border border-champagne-beige p-8 sm:p-12 text-center shadow-sm">
        <div className="w-14 h-14 mx-auto mb-6 flex items-center justify-center bg-royal-black text-antique-gold">
          <Check className="w-6 h-6 stroke-[1.6]" />
        </div>

        <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
          5. Order Confirmation &bull; VASTRAA Atelier
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-royal-black mb-3">
          Thank You{order?.customer?.fullName ? `, ${order.customer.fullName}` : ''}
        </h1>
        <p className="text-sm text-royal-black/65 max-w-md mx-auto leading-relaxed">
          Your order reference <strong className="text-royal-black font-medium">{displayOrderNumber}</strong> has been verified and confirmed with our atelier team.
        </p>

        {order && (
          <div className="mt-10 text-left border-t border-champagne-beige pt-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark mb-1.5">
                  Delivery Destination
                </p>
                <p className="text-royal-black font-medium">{order.customer?.fullName}</p>
                <p className="text-royal-black/70 mt-0.5">
                  {order.shippingAddress?.addressLine1}
                </p>
                <p className="text-royal-black/70">
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                  {order.shippingAddress?.postalCode}
                </p>
                <p className="text-royal-black/70">{order.shippingAddress?.country}</p>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark mb-1">
                    Atelier Status &amp; Tracking
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-royal-black font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-antique-gold-dark" />
                    {order.status}
                  </p>
                  {order.trackingNumber && (
                    <p className="text-royal-black/70 font-mono text-[11px] mt-0.5">
                      Tracking ID: {order.trackingNumber}
                    </p>
                  )}
                </div>

                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {order.paymentGateway || 'Razorpay'} &bull;{' '}
                    {order.verifiedOnServer ? 'Signature Verified' : order.paymentStatus || 'Paid'}
                  </p>
                  {order.razorpayPaymentId && (
                    <p className="text-[11px] font-mono text-royal-black/55 mt-1">
                      Payment Ref: {order.razorpayPaymentId}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-champagne-beige pt-5 space-y-3">
              {order.items?.map((item) => (
                <div key={item.key} className="flex justify-between items-center text-xs gap-4">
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
                  <span className="font-medium text-royal-black shrink-0">
                    {format(item.priceINR * item.quantity)}
                  </span>
                </div>
              ))}

              <div className="pt-3 border-t border-champagne-beige space-y-1.5 text-xs">
                {order.summary?.subtotalINR !== undefined && (
                  <div className="flex justify-between text-royal-black/70">
                    <span>Subtotal</span>
                    <span>{format(order.summary.subtotalINR)}</span>
                  </div>
                )}
                {Number(order.summary?.discountINR || 0) > 0 && (
                  <div className="flex justify-between text-antique-gold-dark">
                    <span>Privilege Discount</span>
                    <span>−{format(order.summary.discountINR)}</span>
                  </div>
                )}
                <div className="flex justify-between text-royal-black/70">
                  <span>Delivery</span>
                  <span>
                    {Number(order.summary?.shippingINR || 0) === 0
                      ? 'Complimentary'
                      : format(order.summary.shippingINR)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-champagne-beige text-sm font-medium text-royal-black">
                  <span>Total Settled</span>
                  <span>{format(order.summary?.totalINR || 0)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to={`/track-order/${displayOrderNumber}`}
            state={order ? { order } : undefined}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
          >
            <Truck className="w-3.5 h-3.5" />
            Track Order
          </Link>
          <Link
            to="/account?tab=orders"
            className="inline-flex items-center gap-2 px-7 py-3.5 border border-royal-black text-royal-black text-[11px] tracking-[0.22em] uppercase hover:bg-champagne-beige/40 transition-colors"
          >
            Order History
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
