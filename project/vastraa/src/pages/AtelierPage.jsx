import { useState } from 'react';
import { MapPin, Clock, Phone, Calendar } from 'lucide-react';
import { ATELIER_PILLARS, BOUTIQUES } from '../data/editorial';
import { useToast } from '../context/ToastContext';
import Breadcrumbs from '../components/common/Breadcrumbs';

export default function AtelierPage() {
  const { showToast } = useToast();
  const [appointment, setAppointment] = useState({
    name: '',
    email: '',
    city: 'Mumbai',
    date: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleBook = (e) => {
    e.preventDefault();
    setSubmitted(true);
    showToast(`Private salon request received for ${appointment.city}.`, 'success');
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-royal-black text-ivory py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-[10px] tracking-[0.3em] uppercase text-antique-gold mb-3">
              The House of VASTRAA
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl font-normal text-ivory leading-tight">
              The Art of Indian Fashion, Preserved in Quiet Craft
            </h1>
            <p className="mt-5 text-sm sm:text-base text-ivory/75 leading-relaxed">
              Founded as a bridge between India’s centuries-old weaving ateliers and contemporary global luxury, VASTRAA collaborates directly with master weaver families across Varanasi, Chanderi, Jaipur, and Lucknow.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 space-y-20">
        <Breadcrumbs items={[{ label: 'The Atelier' }]} />

        {/* Three Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-champagne-beige pb-16">
          {ATELIER_PILLARS.map((pillar) => (
            <div key={pillar.number} className="p-7 bg-pure-white border border-champagne-beige">
              <span className="font-serif text-3xl text-antique-gold-dark block mb-4">
                {pillar.number}
              </span>
              <h2 className="font-serif text-2xl text-royal-black mb-2.5">
                {pillar.title}
              </h2>
              <p className="text-xs sm:text-sm text-royal-black/70 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </section>

        {/* Craft Image + Story */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 overflow-hidden bg-champagne-beige/30">
            <img
              src="/images/banner-craft.jpg"
              alt="Master Karigar working Banarasi Katan Silk"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-5 lg:pl-6">
            <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark">
              Karigar Guilds
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-royal-black">
              Single-Loom Provenance
            </h2>
            <p className="text-sm text-royal-black/75 leading-relaxed">
              Unlike industrial production, a single VASTRAA bridal drape or Banarasi tissue saree occupies one wooden pit loom for three to six weeks. Every piece undergoes hand-finishing, silk-mark authentication, and individual archival numbering.
            </p>
            <p className="text-sm text-royal-black/75 leading-relaxed">
              Our atelier sustains fair-wage patronage for over 140 master weavers, zari dyers, and zardozi embroiderers across Northern and Central India.
            </p>
          </div>
        </section>

        {/* Flagship Salons + Appointment Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-6 border-t border-champagne-beige">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[10px] tracking-[0.26em] uppercase text-antique-gold-dark mb-1.5">
                Private Consultations
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-royal-black">
                Flagship Salons
              </h2>
            </div>

            <div className="space-y-4">
              {BOUTIQUES.map((salon) => (
                <div
                  key={salon.city}
                  className="p-5 bg-pure-white border border-champagne-beige space-y-2"
                >
                  <h3 className="font-serif text-2xl text-royal-black">{salon.city}</h3>
                  <p className="text-xs text-royal-black/70 flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-antique-gold-dark mt-0.5 shrink-0" />
                    {salon.address}
                  </p>
                  <p className="text-xs text-royal-black/70 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-antique-gold-dark shrink-0" />
                    {salon.hours}
                  </p>
                  <p className="text-xs text-royal-black/70 flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-antique-gold-dark shrink-0" />
                    {salon.phone}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="p-7 sm:p-9 bg-pure-white border border-champagne-beige">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.24em] uppercase text-antique-gold-dark mb-2">
                <Calendar className="w-3.5 h-3.5" />
                By Appointment
              </div>
              <h3 className="font-serif text-3xl text-royal-black mb-2">
                Book a Bespoke Fitting
              </h3>
              <p className="text-xs text-royal-black/65 mb-6">
                Reserve a private styling suite in Mumbai, New Delhi, or London, or request a virtual couture consultation.
              </p>

              {submitted ? (
                <div className="p-6 bg-ivory border border-antique-gold/40 text-center space-y-3">
                  <p className="font-serif text-2xl text-royal-black">
                    Appointment Request Received
                  </p>
                  <p className="text-xs text-royal-black/70">
                    Our {appointment.city} salon director will confirm your suite timing shortly at {appointment.email}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 px-5 py-2.5 border border-royal-black text-[10px] tracking-[0.2em] uppercase"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBook} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={appointment.name}
                        onChange={(e) => setAppointment({ ...appointment, name: e.target.value })}
                        placeholder="Diya Singhania"
                        className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={appointment.email}
                        onChange={(e) => setAppointment({ ...appointment, email: e.target.value })}
                        placeholder="diya@domain.com"
                        className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                        Salon Location
                      </label>
                      <select
                        value={appointment.city}
                        onChange={(e) => setAppointment({ ...appointment, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
                      >
                        <option value="Mumbai">Mumbai · Kala Ghoda</option>
                        <option value="New Delhi">New Delhi · Mehrauli</option>
                        <option value="London">London · Mayfair</option>
                        <option value="Virtual">Virtual Video Atelier</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={appointment.date}
                        onChange={(e) => setAppointment({ ...appointment, date: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase text-royal-black/70 mb-1.5">
                      Occasion / Silhouette Notes
                    </label>
                    <textarea
                      rows={3}
                      value={appointment.notes}
                      onChange={(e) => setAppointment({ ...appointment, notes: e.target.value })}
                      placeholder="Bridal trousseau consultation, Banarasi saree draping…"
                      className="w-full p-3 bg-ivory border border-champagne-beige text-sm focus:outline-none focus:border-royal-black"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-royal-black text-ivory text-[11px] tracking-[0.24em] uppercase hover:bg-antique-gold hover:text-royal-black transition-colors"
                  >
                    Request Private Appointment
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
