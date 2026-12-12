import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LOOKBOOK_SPREADS } from '../data/editorial';
import Breadcrumbs from '../components/common/Breadcrumbs';

export default function LookbookPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Editorial Lookbook' }]} />

      <header className="mt-6 mb-14 pb-10 border-b border-champagne-beige max-w-3xl">
        <p className="text-[10px] tracking-[0.3em] uppercase text-antique-gold-dark mb-2">
          Autumn / Winter ’26 Campaign
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-normal text-royal-black leading-tight">
          Poetics of Sandstone &amp; Silk
        </h1>
        <p className="mt-4 text-sm sm:text-base text-royal-black/70 leading-relaxed">
          Photographed in natural daylight, our ’26 lookbook explores how handloom Banarasi tissue, gossamer organza, and zardozi hold space with architectural serenity.
        </p>
      </header>

      <div className="space-y-16 sm:space-y-24">
        {LOOKBOOK_SPREADS.map((spread, index) => {
          const reversed = index % 2 === 1;
          return (
            <article
              key={spread.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <div
                className={`lg:col-span-7 overflow-hidden bg-champagne-beige/30 border border-champagne-beige/70 ${
                  reversed ? 'lg:order-2' : ''
                }`}
              >
                <Link to={`/product/${spread.productSlug}`} className="block group aspect-[4/5] sm:aspect-[16/11] lg:aspect-[4/5]">
                  <img
                    src={spread.image}
                    alt={spread.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-luxury"
                  />
                </Link>
              </div>

              <div
                className={`lg:col-span-5 space-y-4 ${
                  reversed ? 'lg:order-1 lg:pr-8' : 'lg:pl-8'
                }`}
              >
                <div className="flex items-center gap-3 text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark">
                  <span>Look {spread.number}</span>
                  <span className="w-6 h-[1px] bg-antique-gold" />
                  <span>{spread.season}</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-royal-black">
                  {spread.title}
                </h2>
                <p className="text-sm text-royal-black/70 leading-relaxed">
                  {spread.caption}
                </p>
                <div className="pt-2">
                  <Link
                    to={`/product/${spread.productSlug}`}
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-royal-black text-ivory text-[10px] tracking-[0.24em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
                  >
                    Shop This Look
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
