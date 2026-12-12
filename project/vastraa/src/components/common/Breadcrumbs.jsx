import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-[11px] tracking-[0.16em] uppercase text-royal-black/55">
      <Link to="/" className="hover:text-royal-black transition-colors">
        Home
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <ChevronRight className="w-3 h-3 text-antique-gold" />
            {isLast || !item.to ? (
              <span className="text-royal-black">{item.label}</span>
            ) : (
              <Link to={item.to} className="hover:text-royal-black transition-colors">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
