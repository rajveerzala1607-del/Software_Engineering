import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon,
  eyebrow = 'Curated Selection',
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="max-w-xl mx-auto my-10 px-6 py-16 text-center border border-champagne-beige bg-pure-white/60">
      {Icon && (
        <div className="w-12 h-12 mx-auto mb-5 flex items-center justify-center border border-champagne-beige text-antique-gold-dark bg-ivory">
          <Icon className="w-5 h-5 stroke-[1.3]" />
        </div>
      )}
      <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark mb-2">
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl text-royal-black mb-3 font-normal">
        {title}
      </h2>
      <p className="text-sm text-royal-black/65 max-w-md mx-auto leading-relaxed mb-8">
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-block px-8 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors duration-300"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-block px-8 py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.22em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors duration-300"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
