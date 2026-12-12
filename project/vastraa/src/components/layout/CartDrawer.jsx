import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, Sparkles, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import SafeImage from '../common/SafeImage';

export default function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    updateItemVariant,
    removeItem,
    promoCode,
    applyPromoCode,
    removePromoCode,
    summary,
  } = useCart();
  const { format } = useCurrency();
  const [codeInput, setCodeInput] = useState('');
  const [promoMsg, setPromoMsg] = useState(null);

  if (!isCartOpen) return null;

  const progress = Math.min(
    100,
    Math.round((summary.subtotalINR / summary.freeShippingThresholdINR) * 100)
  );
  const remainingForFree = Math.max(0, summary.freeShippingThresholdINR - summary.subtotalINR);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const res = applyPromoCode(codeInput);
    setPromoMsg(res);
    if (res.ok) setCodeInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-royal-black/55 backdrop-blur-[2px]"
        onClick={closeCart}
      />

      <aside className="relative w-full max-w-md bg-ivory text-royal-black h-full flex flex-col shadow-2xl border-l border-champagne-beige">
        {/* Header */}
        <div className="px-6 py-5 border-b border-champagne-beige flex items-center justify-between bg-pure-white/60">
          <div>
            <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark">
              Atelier Selection
            </p>
            <h2 className="font-serif text-2xl font-normal text-royal-black">
              Shopping Bag ({summary.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="p-2 text-royal-black/70 hover:text-royal-black transition-colors"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Complimentary Shipping Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-champagne-beige/35 border-b border-champagne-beige">
            <p className="text-[11px] text-royal-black/80 tracking-wide mb-2">
              {remainingForFree === 0
                ? 'Complimentary insured white-glove courier unlocked.'
                : `Add ${format(remainingForFree)} more for complimentary white-glove courier.`}
            </p>
            <div className="h-[2px] w-full bg-champagne-beige overflow-hidden">
              <div
                className="h-full bg-antique-gold transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 border border-champagne-beige bg-pure-white flex items-center justify-center mb-5 text-antique-gold-dark">
                <ShoppingBag className="w-5 h-5 stroke-[1.4]" />
              </div>
              <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark mb-2">
                Your Bag Is Empty
              </p>
              <h3 className="font-serif text-2xl text-royal-black mb-2">
                Begin Your Atelier Wardrobe
              </h3>
              <p className="text-xs text-royal-black/65 max-w-xs leading-relaxed mb-7">
                Explore handloom Banarasi sarees, sculpted organza anarkalis, and zardozi keepsakes.
              </p>
              <Link
                to="/collections"
                onClick={closeCart}
                className="px-7 py-3 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
              >
                Explore Collections
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-5 border-b border-champagne-beige/80 last:border-b-0"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={closeCart}
                  className="w-20 h-28 shrink-0 bg-champagne-beige/30 overflow-hidden"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    department={item.department || item.category}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="font-serif text-base text-royal-black hover:text-antique-gold-dark transition-colors leading-snug"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-royal-black/40 hover:text-royal-black transition-colors p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      <select
                        value={item.size}
                        onChange={(e) => updateItemVariant(item.key, { size: e.target.value })}
                        aria-label={`Size for ${item.name}`}
                        className="bg-pure-white border border-champagne-beige px-1.5 py-0.5 text-[11px] text-royal-black focus:outline-none"
                      >
                        {(item.availableSizes?.length ? item.availableSizes : [item.size]).map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                      <select
                        value={item.color}
                        onChange={(e) => updateItemVariant(item.key, { color: e.target.value })}
                        aria-label={`Color for ${item.name}`}
                        className="bg-pure-white border border-champagne-beige px-1.5 py-0.5 text-[11px] text-royal-black focus:outline-none"
                      >
                        {(item.availableColors?.length
                          ? item.availableColors
                          : [{ name: item.color }]
                        ).map((clr) => {
                          const cname = typeof clr === 'string' ? clr : clr.name;
                          return (
                            <option key={cname} value={cname}>
                              {cname}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <p className="text-[10px] tracking-[0.14em] uppercase text-antique-gold-dark mt-0.5">
                      {item.leadTime}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-champagne-beige bg-pure-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-royal-black/70 hover:text-royal-black"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-royal-black/70 hover:text-royal-black"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-xs font-medium text-royal-black">
                      {format(item.priceINR * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="px-6 py-5 bg-pure-white border-t border-champagne-beige space-y-4">
            {/* Privilege Code */}
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Privilege code (try VASTRAA10)"
                className="flex-1 px-3 py-2 bg-ivory border border-champagne-beige text-xs placeholder:text-royal-black/40 focus:outline-none focus:border-royal-black"
              />
              <button
                type="submit"
                className="px-4 py-2 border border-royal-black text-[10px] tracking-[0.2em] uppercase hover:bg-royal-black hover:text-ivory transition-colors"
              >
                Apply
              </button>
            </form>

            {promoMsg && (
              <p
                className={`text-[11px] ${
                  promoMsg.ok ? 'text-antique-gold-dark' : 'text-red-700'
                }`}
              >
                {promoMsg.message}
              </p>
            )}

            {promoCode && (
              <div className="flex items-center justify-between text-xs text-antique-gold-dark bg-ivory px-3 py-1.5 border border-antique-gold/30">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {promoCode.code} ({promoCode.discountPercent}% off)
                </span>
                <button
                  type="button"
                  onClick={removePromoCode}
                  className="underline text-[10px] uppercase tracking-wider"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-royal-black/70">
                <span>Subtotal</span>
                <span>{format(summary.subtotalINR)}</span>
              </div>
              {summary.discountINR > 0 && (
                <div className="flex justify-between text-antique-gold-dark">
                  <span>Privilege Savings</span>
                  <span>−{format(summary.discountINR)}</span>
                </div>
              )}
              <div className="flex justify-between text-royal-black/70">
                <span>Insured White-Glove Courier</span>
                <span>{summary.shippingINR === 0 ? 'Complimentary' : format(summary.shippingINR)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-champagne-beige text-sm font-medium text-royal-black">
                <span>Estimated Total</span>
                <span>{format(summary.totalINR)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={closeCart}
                className="py-3 text-center border border-royal-black text-royal-black text-[10px] tracking-[0.2em] uppercase hover:bg-champagne-beige/40 transition-colors"
              >
                View Bag
              </Link>
              <Link
                to="/checkout"
                onClick={closeCart}
                className="py-3 inline-flex items-center justify-center gap-1.5 bg-royal-black text-ivory text-[10px] tracking-[0.2em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
              >
                Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
