import { useState } from 'react';
import { X, Tag, CheckCircle2, MessageCircle, Car, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateBookingFare,
  getRelatedAndOffers,
  buildWhatsAppUrl,
} from '../services/recommender';

export default function BookingModal({ selectedPackage, onClose }) {
  const { packages, offers, captains, createBooking, setActiveRole } = useApp();

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    pickupLocation: '',
    destination: selectedPackage ? selectedPackage.destination : '',
    travelDate: selectedPackage?.upcomingDate || '2026-12-24',
    pickupTime: '08:00',
    passengers: 2,
    vehicleType: 'Sedan',
    notes: '',
  });

  const [selectedOfferId, setSelectedOfferId] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Automatically suggest matching offers based on package & passenger count
  const { offers: matchingOffers } = selectedPackage
    ? getRelatedAndOffers(selectedPackage, packages, offers, form.passengers)
    : {
        offers: offers.filter(
          (o) => o.active && Number(form.passengers) >= o.minPassengers
        ),
      };

  const activeOffer = matchingOffers.find((o) => o.id === selectedOfferId) || null;

  // Live fare calculation
  const fare = calculateBookingFare({
    pricePerPerson: selectedPackage ? selectedPackage.pricePerPerson : 1800,
    passengers: form.passengers,
    vehicleType: form.vehicleType,
    offer: activeOffer,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const booking = createBooking({
      ...form,
      passengers: Number(form.passengers),
      packageId: selectedPackage?.id || 'custom-ride',
      packageTitle: selectedPackage?.title || `Custom Ride to ${form.destination}`,
      offerCode: activeOffer?.code || null,
      discountAmount: fare.discountAmount,
      totalAmount: fare.totalAmount,
    });
    setConfirmedBooking(booking);
  };

  const assignedCaptain = confirmedBooking?.captainId
    ? captains.find((c) => c.id === confirmedBooking.captainId)
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="font-bold text-lg text-slate-900">
              {confirmedBooking
                ? 'Booking Confirmed!'
                : selectedPackage
                ? `Book: ${selectedPackage.title}`
                : 'Book an Automated Ride'}
            </h2>
            <p className="text-xs text-slate-500">
              Instant confirmation • Automated captain & notification dispatch
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONFIRMATION RECEIPT SCREEN */}
        {confirmedBooking ? (
          <div className="p-6 space-y-5">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Booking ID
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {confirmedBooking.id}
              </p>
              <p className="text-sm text-slate-600 mt-1">
                {confirmedBooking.pickupLocation} → {confirmedBooking.destination} •{' '}
                {confirmedBooking.travelDate} at {confirmedBooking.pickupTime}
              </p>
            </div>

            {assignedCaptain && (
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-sky-600 text-white flex items-center justify-center">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-sky-700">
                      Auto-Assigned Ride Captain
                    </p>
                    <p className="font-bold text-slate-900">{assignedCaptain.name}</p>
                    <p className="text-xs text-slate-600">
                      {assignedCaptain.vehicleType} • {assignedCaptain.vehicleNumber} •{' '}
                      {assignedCaptain.phone}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-slate-50 rounded-xl p-4 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-600">Total Payable</span>
                <span className="font-bold text-slate-900">
                  ₹{confirmedBooking.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
              {confirmedBooking.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 text-xs">
                  <span>Promo Applied ({confirmedBooking.offerCode})</span>
                  <span>-₹{confirmedBooking.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={buildWhatsAppUrl(
                  confirmedBooking.customerPhone,
                  `Gaanyogi Tours Booking Confirmed! ID: ${confirmedBooking.id} | ${confirmedBooking.pickupLocation} to ${confirmedBooking.destination} on ${confirmedBooking.travelDate} at ${confirmedBooking.pickupTime}. Total: ₹${confirmedBooking.totalAmount}`
                )}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
              >
                <MessageCircle className="w-4 h-4" />
                Send WhatsApp Copy
              </a>
              <button
                onClick={() => {
                  onClose();
                  setActiveRole('captain');
                }}
                className="py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
              >
                See Captain Notification →
              </button>
            </div>
          </div>
        ) : (
          /* BOOKING FORM */
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Karthik Godige"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Phone Number *</label>
                <input
                  required
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Pickup Location *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Hubballi Airport / Bus Stand"
                  value={form.pickupLocation}
                  onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Destination *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Goa / Coorg"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Travel Date *</label>
                <input
                  required
                  type="date"
                  value={form.travelDate}
                  onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Pickup Time *</label>
                <input
                  required
                  type="time"
                  value={form.pickupTime}
                  onChange={(e) => setForm({ ...form, pickupTime: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Passengers</label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={form.passengers}
                  onChange={(e) => setForm({ ...form, passengers: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Vehicle Preference</label>
                <select
                  value={form.vehicleType}
                  onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                >
                  <option value="Sedan">Sedan (Standard — ₹0 extra)</option>
                  <option value="SUV">SUV Innova (+₹1,200)</option>
                  <option value="Tempo Traveller">Tempo Traveller (+₹2,800)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">
                Additional Requirements (Optional)
              </label>
              <input
                type="text"
                placeholder="Child seat, luggage carrier, airport pickup board..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            {/* AUTOMATED SMART OFFERS AT CHECKOUT */}
            {matchingOffers.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
                <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Recommended Offers for Your Trip (Tap to Apply):
                </p>
                <div className="flex flex-wrap gap-2">
                  {matchingOffers.map((offer) => {
                    const selected = selectedOfferId === offer.id;
                    return (
                      <button
                        type="button"
                        key={offer.id}
                        onClick={() =>
                          setSelectedOfferId(selected ? '' : offer.id)
                        }
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                          selected
                            ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                            : 'bg-white text-amber-900 border-amber-300 hover:bg-amber-100'
                        }`}
                      >
                        <Tag className="w-3.5 h-3.5" />
                        {offer.code} ({offer.discountType === 'percent' ? `${offer.discountValue}%` : `₹${offer.discountValue}`} OFF)
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* LIVE FARE SUMMARY */}
            <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-300 text-xs">
                <span>Base Fare ({form.passengers} travelers)</span>
                <span>₹{fare.baseFare.toLocaleString('en-IN')}</span>
              </div>
              {fare.vehicleFee > 0 && (
                <div className="flex justify-between text-slate-300 text-xs">
                  <span>{form.vehicleType} Upgrade</span>
                  <span>+₹{fare.vehicleFee.toLocaleString('en-IN')}</span>
                </div>
              )}
              {fare.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 text-xs font-medium">
                  <span>Promo Savings ({activeOffer?.code})</span>
                  <span>-₹{fare.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="border-t border-slate-700 pt-2 flex justify-between items-center font-bold text-base">
                <span>Estimated Total</span>
                <span className="text-sky-400">
                  ₹{fare.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-lg transition cursor-pointer"
            >
              Confirm Booking & Trigger Automation
            </button>
          </form>
        )}
      </div>
    </div>
  );
}