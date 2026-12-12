import { Link } from 'react-router-dom';
import { Globe, Mail, Phone } from 'lucide-react';
import { BOUTIQUES } from '../../data/editorial';

const CURRENT_YEAR = new Date().getFullYear();

function InstagramIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-royal-black text-ivory border-t border-antique-gold/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        {/* Main Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14">
          {/* Brand Ethos & Social Media */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <span className="w-8 h-8 flex items-center justify-center border border-antique-gold text-antique-gold font-serif text-base">
                V
              </span>
              <div>
                <span className="font-serif text-2xl tracking-[0.3em] text-antique-gold block leading-none">
                  VASTRAA
                </span>
                <span className="block text-[8.5px] tracking-[0.26em] uppercase text-ivory/75 mt-1">
                  The Art of Indian Fashion
                </span>
              </div>
            </Link>

            <p className="text-xs text-ivory/65 leading-relaxed max-w-sm">
              Where Indian heritage meets modern fashion. Handcrafted across Varanasi, Chanderi, Jaipur, and Lucknow for contemporary global wardrobes.
            </p>

            {/* Social Media */}
            <div className="pt-1">
              <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold mb-3">
                Follow the House
              </p>
              <div className="flex items-center gap-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="VASTRAA on Instagram"
                  className="w-9 h-9 flex items-center justify-center border border-ivory/20 text-ivory/80 hover:border-antique-gold hover:text-antique-gold transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="VASTRAA on YouTube"
                  className="w-9 h-9 flex items-center justify-center border border-ivory/20 text-ivory/80 hover:border-antique-gold hover:text-antique-gold transition-colors"
                >
                  <YoutubeIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://pinterest.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="VASTRAA Global Editorial"
                  className="w-9 h-9 flex items-center justify-center border border-ivory/20 text-ivory/80 hover:border-antique-gold hover:text-antique-gold transition-colors"
                >
                  <Globe className="w-4 h-4 stroke-[1.5]" />
                </a>
              </div>
            </div>
          </div>

          {/* Departments */}
          <div className="lg:col-span-2 space-y-3">
            <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold">
              Collections
            </p>
            <ul className="space-y-2.5 text-xs text-ivory/75">
              <li><Link to="/collections/new-arrivals" className="hover:text-ivory transition-colors">New Arrivals</Link></li>
              <li><Link to="/collections/men" className="hover:text-ivory transition-colors">Men</Link></li>
              <li><Link to="/collections/women" className="hover:text-ivory transition-colors">Women</Link></li>
              <li><Link to="/collections/kids" className="hover:text-ivory transition-colors">Kids</Link></li>
              <li><Link to="/collections/footwear" className="hover:text-ivory transition-colors">Footwear</Link></li>
              <li><Link to="/collections/accessories" className="hover:text-ivory transition-colors">Accessories</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="lg:col-span-3 space-y-3">
            <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold">
              Customer Support
            </p>
            <ul className="space-y-2.5 text-xs text-ivory/75">
              <li><Link to="/atelier" className="hover:text-ivory transition-colors">Bespoke Sizing &amp; Appointments</Link></li>
              <li><Link to="/track-order" className="hover:text-ivory transition-colors">Track Your Order</Link></li>
              <li><Link to="/cart" className="hover:text-ivory transition-colors">White-Glove Shipping</Link></li>
              <li><Link to="/wishlist" className="hover:text-ivory transition-colors">Saved Wardrobe</Link></li>
            </ul>
            <div className="pt-2 space-y-1.5 text-xs text-ivory/65">
              <p className="inline-flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-antique-gold" />
                concierge@vastraa.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-antique-gold" />
                +91 22 4890 1200
              </p>
            </div>
          </div>

          {/* Policies & Flagship Salons */}
          <div className="lg:col-span-3 space-y-4">
            <div className="space-y-2.5">
              <p className="text-[10px] tracking-[0.24em] uppercase text-antique-gold">
                House Policies
              </p>
              <ul className="space-y-2 text-xs text-ivory/75">
                <li><Link to="/atelier" className="hover:text-ivory transition-colors">Silk Mark &amp; Craft Authenticity</Link></li>
                <li><Link to="/atelier" className="hover:text-ivory transition-colors">Returns, Exchanges &amp; Alterations</Link></li>
                <li><Link to="/atelier" className="hover:text-ivory transition-colors">Privacy Policy</Link></li>
                <li><Link to="/atelier" className="hover:text-ivory transition-colors">Terms &amp; Conditions</Link></li>
              </ul>
            </div>

            <div className="pt-2 border-t border-ivory/10 space-y-2 text-[11px] text-ivory/60">
              <p className="text-[10px] tracking-[0.2em] uppercase text-antique-gold">
                Salons
              </p>
              <p>{BOUTIQUES.map((b) => b.city).join(' · ')}</p>
            </div>
          </div>
        </div>

        {/* Bottom Legal */}
        <div className="pt-8 border-t border-ivory/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] tracking-[0.2em] uppercase text-ivory/45">
          <p>© {CURRENT_YEAR} VASTRAA ATELIER PVT. LTD. ALL RIGHTS RESERVED.</p>
          <p className="text-antique-gold/80">HANDCRAFTED IN INDIA · SHIPPED WORLDWIDE</p>
        </div>
      </div>
    </footer>
  );
}
