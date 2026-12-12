import { useState, useEffect } from 'react';

const MESSAGES = [
  'THE ART OF INDIAN FASHION · AUTUMN / WINTER ARCHIVE',
  'COMPLIMENTARY INSURED WHITE-GLOVE COURIER ON ORDERS ABOVE ₹25,000',
  'PRIVATE ATELIER CONSULTATIONS · MUMBAI · NEW DELHI · LONDON',
];

export default function AnnouncementBar() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-royal-black text-ivory border-b border-antique-gold/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-9 flex items-center justify-between text-[10px] tracking-[0.22em] uppercase">
        <span className="hidden md:inline-block text-antique-gold/90">
          Est. India · Couture Atelier
        </span>

        <p className="flex-1 text-center truncate px-2 text-ivory/90 transition-opacity duration-500">
          {MESSAGES[msgIndex]}
        </p>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-antique-gold/90">
          India · INR (₹)
        </span>
      </div>
    </div>
  );
}
