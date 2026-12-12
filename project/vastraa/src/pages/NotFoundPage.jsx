import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-[10px] tracking-[0.3em] uppercase text-antique-gold-dark mb-3">
        Archive Error · 404
      </p>
      <h1 className="font-serif text-5xl sm:text-6xl font-normal text-royal-black mb-4">
        Page Not Found
      </h1>
      <p className="text-sm text-royal-black/65 max-w-md leading-relaxed mb-8">
        The atelier page you are looking for may have moved or is no longer part of the seasonal archive.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
        >
          Return Home
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          to="/collections"
          className="px-7 py-3.5 border border-royal-black text-royal-black text-[11px] tracking-[0.22em] uppercase hover:bg-champagne-beige/40 transition-colors"
        >
          View Collections
        </Link>
      </div>
    </div>
  );
}
