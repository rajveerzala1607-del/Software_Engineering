export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="aspect-[3/4] w-full shimmer border border-champagne-beige/60" />
      <div className="pt-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="h-2.5 w-20 shimmer" />
          <div className="flex gap-1">
            <span className="w-2.5 h-2.5 rounded-full shimmer" />
            <span className="w-2.5 h-2.5 rounded-full shimmer" />
          </div>
        </div>
        <div className="h-4 w-4/5 shimmer" />
        <div className="h-3 w-3/5 shimmer" />
        <div className="h-3.5 w-1/3 shimmer pt-0.5" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7 md:gap-y-12">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function CategoryBannerSkeleton() {
  return (
    <div className="w-full h-[260px] sm:h-[340px] shimmer border-b border-champagne-beige" />
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <div className="h-3 w-48 shimmer mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="aspect-[3/4] shimmer border border-champagne-beige/60" />
          <div className="aspect-[3/4] shimmer border border-champagne-beige/60 hidden sm:block" />
        </div>
        <div className="lg:col-span-5 space-y-6">
          <div className="h-3 w-28 shimmer" />
          <div className="h-9 w-3/4 shimmer" />
          <div className="h-5 w-1/3 shimmer" />
          <div className="h-24 w-full shimmer" />
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-11 shimmer" />
            ))}
          </div>
          <div className="h-12 w-full shimmer" />
        </div>
      </div>
    </div>
  );
}

export function PageLoader({ label = 'Curating the Atelier…' }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-20 bg-ivory">
      <div className="w-10 h-10 border border-antique-gold/40 border-t-royal-black rounded-full animate-spin mb-5" />
      <p className="text-[11px] tracking-[0.28em] uppercase text-royal-black/70">
        {label}
      </p>
    </div>
  );
}
