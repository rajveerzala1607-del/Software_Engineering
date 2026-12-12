import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Sparkles, Gift } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import EmptyState from '../components/common/EmptyState';
import SafeImage from '../components/common/SafeImage';

export default function CartPage() {
  const {
    items,
    updateQuantity,
    updateItemVariant,
    removeItem,
    promoCode,
    availablePromoCodes,
    applyPromoCode,
    removePromoCode,
    giftNote,
    setGiftNote,
    summary,
  } = useCart();
  const { format } = useCurrency();
  const [codeInput, setCodeInput] = useState('');
  const [promoMsg, setPromoMsg] = useState(null);

  const handlePromo = (e) => {
    e.preventDefault();
    const res = applyPromoCode(codeInput);
    setPromoMsg(res);
    if (res.ok) setCodeInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

      <div className="mt-6 pb-8 border-b border-champagne-beige flex items-end justify-between">
        <div>
          <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
            Atelier Selection
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-royal-black">
            Shopping Bag
          </h1>
        </div>
        {items.length > 0 && (
          <p className="text-xs tracking-[0.18em] uppercase text-royal-black/60">
            {summary.itemCount} {summary.itemCount === 1 ? 'Piece' : 'Pieces'}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          eyebrow="Shopping Bag"
          title="Your Shopping Bag Is Empty"
          description="Discover handwoven Banarasi sarees, sculptural organza anarkalis, and zardozi keepsakes curated in our current archive."
          actionLabel="Explore Collections"
          actionTo="/collections"
        />
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Items Column */}
          <div className="lg:col-span-8 space-y-6">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-col sm:flex-row gap-5 p-5 bg-pure-white/75 border border-champagne-beige"
              >
                <Link
                  to={`/product/${item.slug}`}
                  className="w-full sm:w-32 aspect-[3/4] shrink-0 bg-champagne-beige/30 overflow-hidden"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    department={item.department || item.category}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] tracking-[0.2em] uppercase text-antique-gold-dark">
                        {item.leadTime}
                      </p>
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-serif text-2xl text-royal-black hover:text-antique-gold-dark transition-colors block mt-1"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-royal-black/75">
                          <span className="uppercase tracking-[0.12em] text-royal-black/50">Size:</span>
                          <select
                            value={item.size}
                            onChange={(e) => updateItemVariant(item.key, { size: e.target.value })}
                            aria-label={`Select size for ${item.name}`}
                            className="bg-ivory border border-champagne-beige px-2 py-1 text-xs text-royal-black focus:outline-none focus:border-royal-black"
                          >
                            {(item.availableSizes?.length ? item.availableSizes : [item.size]).map((sz) => (
                              <option key={sz} value={sz}>
                                {sz}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="inline-flex items-center gap-1.5 text-[11px] text-royal-black/75">
                          <span className="uppercase tracking-[0.12em] text-royal-black/50">Color:</span>
                          <select
                            value={item.color}
                            onChange={(e) => updateItemVariant(item.key, { color: e.target.value })}
                            aria-label={`Select color for ${item.name}`}
                            className="bg-ivory border border-champagne-beige px-2 py-1 text-xs text-royal-black focus:outline-none focus:border-royal-black"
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
                        </label>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1.5 text-royal-black/45 hover:text-royal-black transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-champagne-beige/70">
                    <div className="inline-flex items-center border border-champagne-beige bg-ivory">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="w-9 h-9 flex items-center justify-center hover:bg-champagne-beige/40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="w-9 h-9 flex items-center justify-center hover:bg-champagne-beige/40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-medium text-royal-black">
                        {format(item.priceINR * item.quantity)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-royal-black/50">
                          {format(item.priceINR)} each
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Complimentary Gift Packaging Note */}
            <div className="p-5 bg-pure-white/75 border border-champagne-beige">
              <div className="flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-royal-black mb-2.5">
                <Gift className="w-4 h-4 text-antique-gold-dark" />
                <span>Complimentary Atelier Gift Card (Optional)</span>
              </div>
              <textarea
                rows={2}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Write a personal note to be calligraphed on ivory cotton card…"
                className="w-full p-3 bg-ivory border border-champagne-beige text-xs focus:outline-none focus:border-royal-black"
              />
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="p-6 sm:p-7 bg-pure-white border border-champagne-beige sticky top-28 space-y-5">
              <h2 className="font-serif text-2xl font-normal text-royal-black border-b border-champagne-beige pb-3">
                Order Summary
              </h2>

              <form onSubmit={handlePromo} className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Privilege code (VASTRAA10)"
                  className="flex-1 px-3 py-2 bg-ivory border border-champagne-beige text-xs focus:outline-none focus:border-royal-black"
                />
                <button
                  type="submit"
                  className="px-4 py-2 border border-royal-black text-[10px] tracking-[0.2em] uppercase hover:bg-royal-black hover:text-ivory transition-colors"
                >
                  Apply
                </button>
              </form>

              {promoMsg && (
                <p className={`text-xs ${promoMsg.ok ? 'text-antique-gold-dark' : 'text-red-700'}`}>
                  {promoMsg.message}
                </p>
              )}

              {!promoCode && availablePromoCodes?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {availablePromoCodes.slice(0, 3).map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        const res = applyPromoCode(c.code);
                        setPromoMsg(res);
                      }}
                      className="px-2 py-1 bg-ivory border border-champagne-beige text-[10px] tracking-[0.14em] uppercase text-royal-black/75 hover:border-antique-gold hover:text-royal-black transition-colors"
                    >
                      {c.code} ({c.discountPercent}% off)
                    </button>
                  ))}
                </div>
              )}

              {promoCode && (
                <div className="flex items-center justify-between text-xs text-antique-gold-dark bg-ivory px-3 py-2 border border-antique-gold/40">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    {promoCode.code} ({promoCode.discountPercent}% off)
                  </span>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="underline text-[10px] uppercase"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="space-y-2.5 text-xs pt-2">
                <div className="flex justify-between text-royal-black/75">
                  <span>Subtotal</span>
                  <span>{format(summary.subtotalINR)}</span>
                </div>
                {summary.discountINR > 0 && (
                  <div className="flex justify-between text-antique-gold-dark">
                    <span>Privilege Discount</span>
                    <span>−{format(summary.discountINR)}</span>
                  </div>
                )}
                <div className="flex justify-between text-royal-black/75">
                  <span>Insured White-Glove Courier</span>
                  <span>{summary.shippingINR === 0 ? 'Complimentary' : format(summary.shippingINR)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-champagne-beige text-base font-medium text-royal-black">
                  <span>Total</span>
                  <span>{format(summary.totalINR)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="w-full py-4 bg-royal-black text-ivory text-[11px] tracking-[0.24em] uppercase inline-flex items-center justify-center gap-2 hover:bg-antique-gold hover:text-royal-black transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                to="/collections"
                className="block text-center text-[10px] tracking-[0.2em] uppercase text-royal-black/60 hover:text-royal-black"
              >
                Continue Exploring Archive
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
