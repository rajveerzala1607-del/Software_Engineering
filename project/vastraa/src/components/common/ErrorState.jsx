import { AlertCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ErrorState({
  title = 'Unable to Load Atelier Archive',
  message = 'We encountered an unexpected interruption while retrieving these pieces. Please try again.',
  onRetry,
  homeLink = false,
}) {
  return (
    <div className="max-w-lg mx-auto my-14 px-6 py-12 text-center border border-champagne-beige bg-pure-white/70">
      <div className="w-11 h-11 mx-auto mb-5 flex items-center justify-center border border-antique-gold/50 text-antique-gold-dark">
        <AlertCircle className="w-5 h-5 stroke-[1.5]" />
      </div>
      <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark mb-2">
        Atelier Notice
      </p>
      <h2 className="font-serif text-2xl sm:text-3xl text-royal-black mb-3 font-normal">
        {title}
      </h2>
      <p className="text-sm text-royal-black/65 leading-relaxed mb-7">
        {message}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-6 py-3 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors duration-300"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        )}
        {homeLink && (
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 border border-royal-black text-royal-black text-[11px] tracking-[0.22em] uppercase hover:bg-royal-black hover:text-ivory transition-colors duration-300"
          >
            Return Home
          </Link>
        )}
      </div>
    </div>
  );
}
