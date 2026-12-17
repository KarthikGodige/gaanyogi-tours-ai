import { useState } from 'react';
import {
  TrendingUp,
  Package,
  Tag,
  Car,
  Bell,
  Plus,
  Trash2,
  Clock,
  XCircle,
  CheckCircle2,
  Users,
  IndianRupee,
  Zap,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AdminDashboard() {
  const {
    packages,
    offers,
    captains,
    bookings,
    notifications,
    autoAssignEnabled,
    setAutoAssignEnabled,
    assignCaptain,
    updateBookingStatus,
    rescheduleBooking,
    sendApproachingReminder,
    addPackage,
    togglePackageAvailability,
    deletePackage,
    addOffer,
    toggleOfferActive,
    addCaptain,
  } = useApp();

  const [tab, setTab] = useState('bookings'); // 'bookings' | 'packages' | 'offers' | 'captains' | 'analytics'

  // Reschedule inline state
  const [rescheduleId, setRescheduleId] = useState(null);
  const [newDate, setNewDate] = useState('2026-12-25');
  const [newTime, setNewTime] = useState('09:30');

  // New Package form state
  const [pkgForm, setPkgForm] = useState({
    title: '',
    destination: '',
    region: 'Coastal',
    pricePerPerson: 4500,
    duration: '2 Days / 1 Night',
    upcomingDate: '2026-12-30',
    isFamilyFriendly: true,
    isSeasonal: true,
  });

  // New Offer form state
  const [offerForm, setOfferForm] = useState({
    code: '',
    title: '',
    description: '',
    discountType: 'percent',
    discountValue: 10,
    minPassengers: 1,
    tag: 'Special Deal',
  });

  // New Captain form state
  const [capForm, setCapForm] = useState({
    name: '',
    phone: '',
    vehicleType: 'SUV (Innova)',
    vehicleNumber: '',
  });

  // LIVE ANALYTICS CALCULATIONS
  const nonCancelled = bookings.filter((b) => b.status !== 'Cancelled');
  const totalRevenue = nonCancelled.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const availableCaptains = captains.filter((c) => c.status === 'Available').length;
  const activePackagesCount = packages.filter((p) => p.available).length;

  // Group revenue by destination for visual analytics bar chart
  const revenueByDestination = nonCancelled.reduce((acc, b) => {
    acc[b.destination] = (acc[b.destination] || 0) + (b.totalAmount || 0);
    return acc;
  }, {});
  const maxDestRevenue = Math.max(...Object.values(revenueByDestination), 1);

  const handleAddPackage = (e) => {
    e.preventDefault();
    addPackage({
      ...pkgForm,
      pricePerPerson: Number(pkgForm.pricePerPerson),
      maxTravelers: 8,
      interests: [pkgForm.region === 'Coastal' ? 'Beach' : 'Nature', 'Family'],
      image:
        'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80',
      description: `Curated Gaanyogi Tours package for ${pkgForm.destination} with private cab & sightseeing.`,
    });
    setPkgForm({
      title: '',
      destination: '',
      region: 'Coastal',
      pricePerPerson: 4500,
      duration: '2 Days / 1 Night',
      upcomingDate: '2026-12-30',
      isFamilyFriendly: true,
      isSeasonal: true,
    });
  };

  const handleAddOffer = (e) => {
    e.preventDefault();
    addOffer({
      ...offerForm,
      code: offerForm.code.toUpperCase().trim(),
      discountValue: Number(offerForm.discountValue),
      minPassengers: Number(offerForm.minPassengers),
    });
    setOfferForm({
      code: '',
      title: '',
      description: '',
      discountType: 'percent',
      discountValue: 10,
      minPassengers: 1,
      tag: 'Special Deal',
    });
  };

  const handleAddCaptain = (e) => {
    e.preventDefault();
    addCaptain(capForm);
    setCapForm({
      name: '',
      phone: '',
      vehicleType: 'SUV (Innova)',
      vehicleNumber: '',
    });
  };

  const tabs = [
    { id: 'bookings', label: `Bookings (${bookings.length})`, icon: Users },
    { id: 'packages', label: `Packages (${packages.length})`, icon: Package },
    { id: 'offers', label: `Offers (${offers.length})`, icon: Tag },
    { id: 'captains', label: `Captains (${captains.length})`, icon: Car },
    { id: 'analytics', label: 'Analytics & Logs', icon: TrendingUp },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 pb-24 md:pb-10 space-y-6">
      {/* HEADER & AUTO-ASSIGN TOGGLE */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Gaanyogi Tours & Travels • Operations Control
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Admin Dashboard & Automation Center
          </h2>
        </div>

        <label className="flex items-center gap-2.5 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-xs cursor-pointer">
          <Zap
            className={`w-4 h-4 ${
              autoAssignEnabled ? 'text-amber-500' : 'text-slate-400'
            }`}
          />
          <span className="text-xs font-bold text-slate-700">
            Auto-Assign Captain: {autoAssignEnabled ? 'ON' : 'OFF'}
          </span>
          <input
            type="checkbox"
            checked={autoAssignEnabled}
            onChange={(e) => setAutoAssignEnabled(e.target.checked)}
            className="accent-sky-600 w-4 h-4"
          />
        </label>
      </div>

      {/* KPI ANALYTICS CARDS */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-600" /> Total Revenue
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-0.5">
            {nonCancelled.length} active/completed bookings
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Car className="w-3.5 h-3.5 text-sky-600" /> Fleet Availability
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            {availableCaptains} / {captains.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Captains ready for dispatch</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Package className="w-3.5 h-3.5 text-indigo-600" /> Active Packages
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            {activePackagesCount} / {packages.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {offers.filter((o) => o.active).length} active promo offers
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Bell className="w-3.5 h-3.5 text-amber-600" /> Alerts Dispatched
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            {notifications.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Automated customer & captain alerts</p>
        </div>
      </section>

      {/* ADMIN SECTION TABS */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border transition cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white border-slate-900 shadow'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: BOOKINGS, CAPTAIN ASSIGNMENT & AUTOMATED REMINDERS */}
      {tab === 'bookings' && (
        <section className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-sky-600">{b.id}</span>
                  <h3 className="font-bold text-base text-slate-900">
                    {b.customerName} — {b.packageTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    📞 {b.customerPhone} • {b.pickupLocation} → {b.destination} •{' '}
                    {b.travelDate} at {b.pickupTime} • {b.passengers} Pax
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {b.status}
                  </span>
                  <p className="font-extrabold text-sm text-slate-900 mt-1">
                    ₹{b.totalAmount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* ASSIGN CAPTAIN + NOTIFICATION AUTOMATION CONTROLS */}
              <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
                <select
                  value={b.captainId || ''}
                  onChange={(e) => {
                    if (e.target.value) assignCaptain(b.id, e.target.value);
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                >
                  <option value="">-- Assign Ride Captain --</option>
                  {captains.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.vehicleType} • {c.status})
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => sendApproachingReminder(b.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Approaching Alert
                </button>

                <button
                  onClick={() => {
                    setRescheduleId(rescheduleId === b.id ? null : b.id);
                    setNewDate(b.travelDate);
                    setNewTime(b.pickupTime);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Reschedule
                </button>

                {b.status !== 'Cancelled' && b.status !== 'Completed' && (
                  <button
                    onClick={() => updateBookingStatus(b.id, 'Cancelled')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}
              </div>

              {/* INLINE RESCHEDULE BAR */}
              {rescheduleId === b.id && (
                <div className="bg-slate-50 rounded-2xl p-3 flex flex-wrap items-center gap-2.5 text-xs">
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                  />
                  <input
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                  />
                  <button
                    onClick={() => {
                      rescheduleBooking(b.id, newDate, newTime);
                      setRescheduleId(null);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-sky-600 text-white font-bold cursor-pointer"
                  >
                    Save & Notify Both
                  </button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* TAB 2: TOUR PACKAGES MANAGEMENT */}
      {tab === 'packages' && (
        <section className="space-y-5">
          <form
            onSubmit={handleAddPackage}
            className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3"
          >
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-sky-600" /> Add New Tour Package
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Package Title (e.g. Chikmagalur Hills)"
                value={pkgForm.title}
                onChange={(e) => setPkgForm({ ...pkgForm, title: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-sky-500"
              />
              <input
                required
                placeholder="Destination (e.g. Chikmagalur)"
                value={pkgForm.destination}
                onChange={(e) => setPkgForm({ ...pkgForm, destination: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-sky-500"
              />
              <input
                required
                type="number"
                placeholder="Price / Person (₹)"
                value={pkgForm.pricePerPerson}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, pricePerPerson: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-sky-500"
              />
              <input
                required
                placeholder="Duration (e.g. 2 Days / 1 Night)"
                value={pkgForm.duration}
                onChange={(e) => setPkgForm({ ...pkgForm, duration: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-sky-500"
              />
              <select
                value={pkgForm.region}
                onChange={(e) => setPkgForm({ ...pkgForm, region: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="Coastal">Coastal</option>
                <option value="Hill Station">Hill Station</option>
                <option value="Heritage">Heritage</option>
                <option value="Nature">Nature</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold py-2 px-4 cursor-pointer"
              >
                + Publish Package
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {packages.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{p.title}</h4>
                  <p className="text-xs text-slate-500">
                    {p.destination} • {p.duration} • ₹
                    {p.pricePerPerson.toLocaleString('en-IN')}/person
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePackageAvailability(p.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      p.available
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    {p.available ? 'Available' : 'Paused'}
                  </button>
                  <button
                    onClick={() => deletePackage(p.id)}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 cursor-pointer"
                    title="Delete package"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: OFFERS & PROMOTIONS MANAGER */}
      {tab === 'offers' && (
        <section className="space-y-5">
          <form
            onSubmit={handleAddOffer}
            className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3"
          >
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-amber-600" /> Create Travel Offer / Promo Code
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Promo Code (e.g. NEWYEAR20)"
                value={offerForm.code}
                onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs uppercase"
              />
              <input
                required
                placeholder="Offer Title (e.g. New Year 20% OFF)"
                value={offerForm.title}
                onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Short Description"
                value={offerForm.description}
                onChange={(e) =>
                  setOfferForm({ ...offerForm, description: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={offerForm.discountType}
                onChange={(e) =>
                  setOfferForm({ ...offerForm, discountType: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
              <input
                required
                type="number"
                placeholder="Discount Value"
                value={offerForm.discountValue}
                onChange={(e) =>
                  setOfferForm({ ...offerForm, discountValue: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 px-4 cursor-pointer"
              >
                + Launch Offer
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map((o) => (
              <div
                key={o.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                    {o.code}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 mt-1">{o.title}</h4>
                  <p className="text-xs text-slate-500">{o.description}</p>
                </div>
                <button
                  onClick={() => toggleOfferActive(o.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    o.active
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {o.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: RIDE CAPTAINS FLEET MANAGER */}
      {tab === 'captains' && (
        <section className="space-y-5">
          <form
            onSubmit={handleAddCaptain}
            className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3"
          >
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-sky-600" /> Add Ride Captain
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                required
                placeholder="Captain Full Name"
                value={capForm.name}
                onChange={(e) => setCapForm({ ...capForm, name: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Phone (+91 ...)"
                value={capForm.phone}
                onChange={(e) => setCapForm({ ...capForm, phone: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Vehicle No (e.g. KA-25-XY-1234)"
                value={capForm.vehicleNumber}
                onChange={(e) =>
                  setCapForm({ ...capForm, vehicleNumber: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs uppercase"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-4 cursor-pointer"
              >
                + Add Captain
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {captains.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900">{c.name}</h4>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      c.status === 'Available'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{c.phone}</p>
                <p className="text-xs text-slate-500">
                  {c.vehicleType} • {c.vehicleNumber}
                </p>
                <p className="text-[11px] text-sky-700 font-semibold">
                  ★ {c.rating} • {c.completedRides} completed rides
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: SALES ANALYTICS & NOTIFICATION AUDIT LOG */}
      {tab === 'analytics' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Revenue by Destination Visual Bars */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              Revenue by Destination
            </h3>
            {Object.keys(revenueByDestination).length === 0 ? (
              <p className="text-xs text-slate-500">No bookings recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(revenueByDestination).map(([dest, amt]) => {
                  const pct = Math.round((amt / maxDestRevenue) * 100);
                  return (
                    <div key={dest} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-700">{dest}</span>
                        <span className="text-slate-900">
                          ₹{amt.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Automated Notification Audit Log */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-600" />
              System Notification Log ({notifications.length})
            </h3>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold uppercase text-[10px] text-indigo-700">
                      To {n.recipientRole} • {n.type}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(n.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900 mt-0.5">{n.title}</p>
                  <p className="text-slate-600 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}