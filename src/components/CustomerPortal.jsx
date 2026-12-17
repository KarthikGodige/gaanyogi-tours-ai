import { useState } from 'react';
import {
  Sparkles,
  MapPin,
  Calendar,
  Users,
  Star,
  Tag,
  Bell,
  Car,
  ChevronRight,
  SlidersHorizontal,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRecommendedTours, getRelatedAndOffers } from '../services/recommender';
import BookingModal from './BookingModal';

const INTEREST_OPTIONS = [
  'Beach',
  'Nature',
  'Heritage',
  'Family',
  'Adventure',
  'Budget',
  'Spiritual',
  'Relaxation',
];

export default function CustomerPortal() {
  const {
    packages,
    offers,
    bookings,
    captains,
    notifications,
    markNotificationsRead,
  } = useApp();

  // Sub-tabs inside Customer Portal
  const [tab, setTab] = useState('explore'); // 'explore' | 'trips' | 'alerts'

  // AI Preference State
  const [prefs, setPrefs] = useState({
    destination: '',
    budget: 10000,
    travelers: 2,
    interests: [],
    familyOnly: false,
  });

  const [inspectPackage, setInspectPackage] = useState(null);
  const [bookingPackage, setBookingPackage] = useState(undefined); // undefined = closed, null = custom ride, obj = tour

  const toggleInterest = (tag) => {
    setPrefs((prev) => ({
      ...prev,
      interests: prev.interests.includes(tag)
        ? prev.interests.filter((t) => t !== tag)
        : [...prev.interests, tag],
    }));
  };

  // Run our AI Recommendation Engine live whenever preferences change
  const recommended = getRecommendedTours(packages, prefs);
  const relatedData = inspectPackage
    ? getRelatedAndOffers(inspectPackage, packages, offers, prefs.travelers)
    : null;

  const customerAlerts = notifications.filter((n) => n.recipientRole === 'customer');
  const unreadCount = customerAlerts.filter((n) => !n.read).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 pb-24 md:pb-10 space-y-6">
      {/* SUB-NAVIGATION TABS + QUICK CUSTOM RIDE CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl shadow-xs border border-slate-200">
          <button
            onClick={() => setTab('explore')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              tab === 'explore' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            AI Tour Finder
          </button>
          <button
            onClick={() => setTab('trips')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              tab === 'trips' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            My Bookings ({bookings.length})
          </button>
          <button
            onClick={() => {
              setTab('alerts');
              markNotificationsRead('customer');
            }}
            className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              tab === 'alerts' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bell className="w-4 h-4" />
            Alerts
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-rose-500 text-white rounded-full">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        <button
          onClick={() => setBookingPackage(null)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold shadow cursor-pointer"
        >
          <Car className="w-4 h-4" />
          Book Custom Ride
        </button>
      </div>

      {/* TAB 1: AI EXPLORE & TOUR PACKAGES */}
      {tab === 'explore' && (
        <>
          {/* AI PREFERENCE FINDER CARD */}
          <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-5 sm:p-7 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-sky-500/20 text-sky-300 px-3 py-1 rounded-full mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> AI-Powered Tour Recommender
                </span>
                <h2 className="text-xl sm:text-2xl font-bold">
                  Find Your Perfect Package & Automated Ride
                </h2>
              </div>
              <div className="text-xs text-slate-300 flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-sky-400" />
                Live match scoring active
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white/10 rounded-2xl p-3">
                <label className="text-[11px] text-sky-200 font-medium block">
                  Destination or Region
                </label>
                <input
                  type="text"
                  placeholder="Goa, Coorg, Hampi, Coastal..."
                  value={prefs.destination}
                  onChange={(e) => setPrefs({ ...prefs, destination: e.target.value })}
                  className="mt-1 w-full bg-transparent text-white placeholder:text-slate-400 text-sm outline-none"
                />
              </div>

              <div className="bg-white/10 rounded-2xl p-3">
                <div className="flex justify-between text-[11px] text-sky-200 font-medium">
                  <span>Max Budget / Person</span>
                  <span className="font-bold text-white">
                    ₹{prefs.budget.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={3500}
                  max={12000}
                  step={500}
                  value={prefs.budget}
                  onChange={(e) => setPrefs({ ...prefs, budget: Number(e.target.value) })}
                  className="mt-2 w-full accent-sky-400"
                />
              </div>

              <div className="bg-white/10 rounded-2xl p-3 flex items-center justify-between gap-3">
                <div>
                  <label className="text-[11px] text-sky-200 font-medium block">
                    Travelers
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={prefs.travelers}
                    onChange={(e) => setPrefs({ ...prefs, travelers: Number(e.target.value) })}
                    className="mt-1 w-20 bg-white/10 rounded-lg px-2 py-1 text-sm text-white outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.familyOnly}
                    onChange={(e) => setPrefs({ ...prefs, familyOnly: e.target.checked })}
                    className="accent-sky-400 w-4 h-4"
                  />
                  Family Pick
                </label>
              </div>
            </div>

            {/* INTEREST TAG CHIPS */}
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((tag) => {
                const active = prefs.interests.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => toggleInterest(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-sky-400 text-slate-950 shadow'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {tag}
                  </button>
                );
              })}
            </div>
          </section>

          {/* ACTIVE PROMO OFFERS STRIP */}
          <div className="flex gap-3 overflow-x-auto pb-1">
            {offers
              .filter((o) => o.active)
              .map((offer) => (
                <div
                  key={offer.id}
                  className="min-w-[260px] flex-1 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-3"
                >
                  <div className="p-2 rounded-xl bg-amber-500 text-white">
                    <Tag className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                      {offer.tag} • Code: {offer.code}
                    </span>
                    <p className="font-bold text-sm text-slate-900">{offer.title}</p>
                    <p className="text-xs text-slate-600">{offer.description}</p>
                  </div>
                </div>
              ))}
          </div>

          {/* INSPECT PACKAGE + AUTOMATED RELATED RECOMMENDATIONS PANEL */}
          {inspectPackage && relatedData && (
            <section className="bg-white rounded-3xl border-2 border-sky-200 shadow-lg p-5 sm:p-6 space-y-5">
              <div className="flex flex-col md:flex-row gap-5">
                <img
                  src={inspectPackage.image}
                  alt={inspectPackage.title}
                  className="w-full md:w-72 h-48 object-cover rounded-2xl"
                />
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-sky-600 uppercase">
                        {inspectPackage.region} • {inspectPackage.duration}
                      </span>
                      <h3 className="text-xl font-bold text-slate-900">
                        {inspectPackage.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => setInspectPackage(null)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Close ✕
                    </button>
                  </div>
                  <p className="text-sm text-slate-600">{inspectPackage.description}</p>
                  <div className="bg-slate-50 rounded-xl p-3 space-y-1">
                    <p className="text-xs font-bold text-slate-700">Day-by-Day Itinerary:</p>
                    {inspectPackage.itinerary.map((step, i) => (
                      <p key={i} className="text-xs text-slate-600">
                        • {step}
                      </p>
                    ))}
                  </div>
                  <button
                    onClick={() => setBookingPackage(inspectPackage)}
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow cursor-pointer"
                  >
                    Book This Tour — ₹{inspectPackage.pricePerPerson.toLocaleString('en-IN')}/person
                  </button>
                </div>
              </div>

              {/* AUTOMATED CROSS-SELL & RELATED RECOMMENDATIONS */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  Smart Suggestions Because You Viewed {inspectPackage.destination}:
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {relatedData.budgetAlternative && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
                      <span className="text-[10px] font-bold uppercase text-emerald-700">
                        Budget-Friendly Alternative
                      </span>
                      <p className="font-bold text-sm text-slate-900 mt-0.5">
                        {relatedData.budgetAlternative.title}
                      </p>
                      <p className="text-xs text-emerald-700 font-semibold mt-1">
                        Save ₹
                        {(
                          inspectPackage.pricePerPerson -
                          relatedData.budgetAlternative.pricePerPerson
                        ).toLocaleString('en-IN')}
                        /person
                      </p>
                      <button
                        onClick={() => setInspectPackage(relatedData.budgetAlternative)}
                        className="mt-2 text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                      >
                        Compare Package →
                      </button>
                    </div>
                  )}

                  {relatedData.familyPick && (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5">
                      <span className="text-[10px] font-bold uppercase text-indigo-700">
                        Top Family Package
                      </span>
                      <p className="font-bold text-sm text-slate-900 mt-0.5">
                        {relatedData.familyPick.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        ₹{relatedData.familyPick.pricePerPerson.toLocaleString('en-IN')}/person •{' '}
                        {relatedData.familyPick.duration}
                      </p>
                      <button
                        onClick={() => setInspectPackage(relatedData.familyPick)}
                        className="mt-2 text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                      >
                        Explore Family Pick →
                      </button>
                    </div>
                  )}

                  {relatedData.offers[0] && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
                      <span className="text-[10px] font-bold uppercase text-amber-700">
                        Special Deal Available
                      </span>
                      <p className="font-bold text-sm text-slate-900 mt-0.5">
                        {relatedData.offers[0].title}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        Use code <strong>{relatedData.offers[0].code}</strong> at checkout!
                      </p>
                      <button
                        onClick={() => setBookingPackage(inspectPackage)}
                        className="mt-2 text-xs font-bold text-amber-800 hover:underline cursor-pointer"
                      >
                        Apply & Book Now →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* RECOMMENDED TOUR PACKAGES GRID */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recommended.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg transition overflow-hidden flex flex-col"
              >
                <div className="relative h-48">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-slate-900/85 text-sky-300 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> {pkg.matchScore}% AI Match
                  </span>
                  <span className="absolute top-3 right-3 bg-white/95 text-slate-900 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    {pkg.rating}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1 font-medium text-sky-700">
                        <MapPin className="w-3.5 h-3.5" /> {pkg.destination}
                      </span>
                      <span>{pkg.duration}</span>
                    </div>
                    <h3 className="font-bold text-base text-slate-900">{pkg.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{pkg.description}</p>

                    {/* Explainable AI Match Reasons */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {pkg.matchReasons.slice(0, 2).map((reason, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] bg-sky-50 text-sky-700 px-2.5 py-0.5 rounded-full font-medium"
                        >
                          ✓ {reason}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-lg font-extrabold text-slate-900">
                        ₹{pkg.pricePerPerson.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Next: {pkg.upcomingDate}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setInspectPackage(pkg)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => setBookingPackage(pkg)}
                        className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        Book <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </section>
        </>
      )}

      {/* TAB 2: MY BOOKINGS & LIVE STATUS TRACKER */}
      {tab === 'trips' && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Your Active & Past Bookings</h2>
          {bookings.map((b) => {
            const cap = captains.find((c) => c.id === b.captainId);
            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-sky-600">{b.id}</span>
                    <h3 className="font-bold text-slate-900">{b.packageTitle}</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {b.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-600" />
                    {b.pickupLocation} → {b.destination}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-sky-600" />
                    {b.travelDate} at {b.pickupTime}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-sky-600" />
                    {b.passengers} Passengers • ₹{b.totalAmount.toLocaleString('en-IN')}
                  </p>
                </div>

                {cap && (
                  <div className="bg-slate-50 rounded-xl p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800">
                      Captain: {cap.name} ({cap.vehicleType} • {cap.vehicleNumber})
                    </span>
                    <span className="text-sky-700 font-bold">{cap.phone}</span>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 3: CUSTOMER AUTOMATED NOTIFICATIONS */}
      {tab === 'alerts' && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Automated Customer Notifications</h2>
          {customerAlerts.map((n) => (
            <div
              key={n.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start gap-3 shadow-xs"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-sky-700">{n.type}</span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(n.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="font-bold text-sm text-slate-900 mt-0.5">{n.title}</p>
                <p className="text-xs text-slate-600 mt-1">{n.message}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* BOOKING MODAL */}
      {bookingPackage !== undefined && (
        <BookingModal
          selectedPackage={bookingPackage}
          onClose={() => setBookingPackage(undefined)}
        />
      )}
    </div>
  );
}