import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthLayout({
  eyebrow = 'The Private Circle',
  title,
  subtitle,
  image = '/images/hero-editorial.jpg',
  dark = false,
  children,
}) {
  const { isFirebaseConfigured } = useAuth();

  return (
    <div
      className={`min-h-[calc(100vh-7rem)] grid grid-cols-1 lg:grid-cols-12 ${
        dark ? 'bg-royal-black text-ivory' : 'bg-ivory text-royal-black'
      }`}
    >
      {/* Left: Editorial Photography Panel */}
      <div className="hidden lg:block lg:col-span-6 relative overflow-hidden bg-royal-black">
        <img
          src={image}
          alt="VASTRAA Atelier"
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-royal-black/90 via-royal-black/35 to-royal-black/25" />
        <div className="relative z-10 h-full flex flex-col justify-between p-12 text-ivory">
          <Link to="/" className="inline-flex items-center gap-3 self-start">
            <span className="w-8 h-8 flex items-center justify-center border border-antique-gold text-antique-gold font-serif text-base">
              V
            </span>
            <span className="font-serif text-xl tracking-[0.3em] text-ivory">
              VASTRAA
            </span>
          </Link>

          <div className="max-w-md space-y-3">
            <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold">
              The Art of Indian Fashion
            </p>
            <p className="font-serif text-3xl leading-snug text-ivory">
              “Where Indian heritage handlooms meet quiet contemporary tailoring.”
            </p>
            <p className="text-xs text-ivory/70">
              Mumbai · New Delhi · London
            </p>
          </div>
        </div>
      </div>

      {/* Right: Auth Form Container */}
      <div className="lg:col-span-6 flex items-center justify-center px-5 sm:px-10 py-12 sm:py-16">
        <div className="w-full max-w-md space-y-6">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-antique-gold-dark mb-2">
              {eyebrow}
            </p>
            <h1
              className={`font-serif text-3xl sm:text-4xl font-normal ${
                dark ? 'text-ivory' : 'text-royal-black'
              }`}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className={`text-xs sm:text-sm mt-2 leading-relaxed ${
                  dark ? 'text-ivory/65' : 'text-royal-black/65'
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>

          {!isFirebaseConfigured && (
            <div className="p-4 border border-antique-gold/50 bg-antique-gold/10 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-antique-gold shrink-0 mt-0.5" />
              <div>
                <p className="font-medium uppercase tracking-wider text-[10px] text-antique-gold-dark">
                  Firebase Environment Required
                </p>
                <p className="mt-1 opacity-85 leading-relaxed">
                  Add your <code className="text-[11px]">VITE_FIREBASE_*</code> keys in <code className="text-[11px]">.env</code> (see <code className="text-[11px]">.env.example</code>) to activate live authentication.
                </p>
              </div>
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
