import { useState } from 'react';
import {
  Car,
  Bell,
  Navigation,
  Phone,
  MessageCircle,
  MapPin,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  Star,
  Package,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildGoogleMapsUrl, buildWhatsAppUrl } from '../services/recommender';

// Defines the exact next status button for each stage of a ride
const NEXT_STATUS_ACTION = {
  'Captain Assigned': {
    next: 'En Route',
    label: 'Start Heading to Pickup (En Route)',
    color: 'bg-sky-600 hover:bg-sky-700',
  },
  Rescheduled: {
    next: 'En Route',
    label: 'Start Heading to Pickup (En Route)',
    color: 'bg-sky-600 hover:bg-sky-700',
  },
  'En Route': {
    next: 'Picked Up',
    label: 'Confirm Customer Picked Up',
    color: 'bg-amber-600 hover:bg-amber-700',
  },
  'Picked Up': {
    next: 'Completed',
    label: 'Complete Trip & Notify Customer',
    color: 'bg-emerald-600 hover:bg-emerald-700',
  },
};

export default function CaptainDashboard() {
  const {
    captains,
    bookings,
    notifications,
    activeCaptainId,
    setActiveCaptainId,
    updateBookingStatus,
    markNotificationsRead,
    setActiveRole,
  } = useApp();

  const [openMapBookingId, setOpenMapBookingId] = useState(null);

  const currentCaptain =
    captains.find((c) => c.id === activeCaptainId) || captains[0];

  // Filter rides & notifications belonging ONLY to this captain
  const captainBookings = bookings.filter((b) => b.captainId === currentCaptain?.id);
  const activeRides = captainBookings.filter(
    (b) => b.status !== 'Completed' && b.status !== 'Cancelled'
  );
  const pastRides = captainBookings.filter(
    (b) => b.status === 'Completed' || b.status === 'Cancelled'
  );

  const captainAlerts = notifications.filter(
    (n) => n.recipientRole === 'captain' && n.captainId === currentCaptain?.id
  );
  const unreadAlerts = captainAlerts.filter((n) => !n.read).length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 pb-24 md:pb-10 space-y-6">
      {/* CAPTAIN SWITCHER BAR (So the client can test any driver in 1 click) */}
      <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
              Ride Captain Portal
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Switch Driver Account (Live Demo)
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {captains.map((cap) => {
              const isSelected = cap.id === currentCaptain?.id;
              const capUnread = notifications.filter(
                (n) => n.recipientRole === 'captain' && n.captainId === cap.id && !n.read
              ).length;
              return (
                <button
                  key={cap.id}
                  onClick={() => setActiveCaptainId(cap.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Car className="w-3.5 h-3.5" />
                  {cap.name}
                  {capUnread > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] bg-rose-500 text-white rounded-full">
                      {capUnread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* CURRENT CAPTAIN PROFILE & STATS */}
        {currentCaptain && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
            <div className="bg-slate-50 rounded-2xl p-3">
              <p className="text-[11px] text-slate-500">Status</p>
              <p
                className={`font-bold text-sm mt-0.5 ${
                  currentCaptain.status === 'Available'
                    ? 'text-emerald-600'
                    : 'text-amber-600'
                }`}
              >
                ● {currentCaptain.status}
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3">
              <p className="text-[11px] text-slate-500">Vehicle</p>
              <p className="font-bold text-xs sm:text-sm text-slate-900 mt-0.5">
                {currentCaptain.vehicleType}
              </p>
              <p className="text-[11px] text-slate-500">{currentCaptain.vehicleNumber}</p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3">
              <p className="text-[11px] text-slate-500">Rating</p>
              <p className="font-bold text-sm text-slate-900 mt-0.5 flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                {currentCaptain.rating} / 5.0
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3">
              <p className="text-[11px] text-slate-500">Completed Rides</p>
              <p className="font-bold text-sm text-slate-900 mt-0.5">
                {currentCaptain.completedRides} Trips
              </p>
            </div>
          </div>
        )}
      </section>

      {/* INSTANT CAPTAIN NOTIFICATIONS FEED */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-sky-600" />
            Automated Assignment Alerts ({captainAlerts.length})
          </h3>
          {unreadAlerts > 0 && (
            <button
              onClick={() => markNotificationsRead('captain', currentCaptain.id)}
              className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
            >
              Mark all read ({unreadAlerts})
            </button>
          )}
        </div>

        {captainAlerts.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            No ride assignment alerts for {currentCaptain?.name} yet.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {captainAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`rounded-2xl p-3.5 border text-xs transition ${
                  alert.read
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-sky-50 border-sky-200 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sky-800 uppercase text-[10px]">
                    {alert.type} {!alert.read && '• NEW'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(alert.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="font-bold text-slate-900 mt-0.5">{alert.title}</p>
                <p className="text-slate-600 mt-1 leading-relaxed">{alert.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ACTIVE ASSIGNED RIDES WITH NAVIGATION & LIVE STATUS CONTROLS */}
      <section className="space-y-4">
        <h3 className="font-bold text-base sm:text-lg text-slate-900">
          Assigned Active Rides ({activeRides.length})
        </h3>

        {activeRides.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center space-y-3">
            <Car className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">
              No active trips assigned to {currentCaptain?.name} right now.
            </p>
            <p className="text-xs text-slate-500">
              Switch to another captain above (like Mahesh Naik) or book a new ride as a Customer!
            </p>
            <button
              onClick={() => setActiveRole('customer')}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
            >
              Go to Customer Portal →
            </button>
          </div>
        ) : (
          activeRides.map((ride) => {
            const action = NEXT_STATUS_ACTION[ride.status];
            const isMapOpen = openMapBookingId === ride.id;

            return (
              <div
                key={ride.id}
                className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-5 space-y-4"
              >
                {/* Top Header: Booking ID + Live Status Badge */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-sky-600">{ride.id}</span>
                    <h4 className="font-bold text-base sm:text-lg text-slate-900 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-indigo-600" />
                      {ride.packageTitle}
                    </h4>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    {ride.status}
                  </span>
                </div>

                {/* Customer Info & 1-Click Call/WhatsApp */}
                <div className="bg-slate-50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Customer Details
                    </p>
                    <p className="font-bold text-slate-900">{ride.customerName}</p>
                    <p className="text-xs text-slate-600">{ride.customerPhone}</p>
                    {ride.notes && (
                      <p className="text-xs text-amber-700 mt-1">
                        Note: “{ride.notes}”
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`tel:${ride.customerPhone}`}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <a
                      href={buildWhatsAppUrl(
                        ride.customerPhone,
                        `Hello ${ride.customerName}, I am ${currentCaptain.name}, your Gaanyogi Tours Ride Captain for Booking ${ride.id}. Vehicle: ${currentCaptain.vehicleNumber}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                {/* Pickup, Destination, Date, Time, Passengers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="border border-slate-200 rounded-2xl p-3 space-y-1">
                    <p className="text-slate-400 font-semibold uppercase text-[10px]">
                      Pickup Location
                    </p>
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                      {ride.pickupLocation}
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-3 space-y-1">
                    <p className="text-slate-400 font-semibold uppercase text-[10px]">
                      Destination
                    </p>
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
                      {ride.destination}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-600 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-sky-600" />
                    {ride.travelDate}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-sky-600" />
                    {ride.pickupTime}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-sky-600" />
                    {ride.passengers} Passengers ({ride.vehicleType})
                  </span>
                </div>

                {/* GOOGLE MAPS NAVIGATION + FREE EMBEDDED MAP PREVIEW */}
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href={buildGoogleMapsUrl(ride.pickupLocation, ride.destination)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition"
                    >
                      <Navigation className="w-4 h-4" />
                      Open Google Maps Navigation
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() =>
                        setOpenMapBookingId(isMapOpen ? null : ride.id)
                      }
                      className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
                    >
                      {isMapOpen ? 'Hide Map Preview ▲' : 'Show Live Map Preview ▼'}
                    </button>
                  </div>

                  {isMapOpen && (
                    <div className="rounded-2xl overflow-hidden border border-slate-200 h-56 bg-slate-100">
                      <iframe
                        title={`Map for ${ride.id}`}
                        width="100%"
                        height="100%"
                        loading="lazy"
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(
                          ride.pickupLocation + ' to ' + ride.destination
                        )}&t=&z=8&ie=UTF8&iwloc=&output=embed`}
                      />
                    </div>
                  )}
                </div>

                {/* LIVE RIDE STATUS UPDATE BUTTON */}
                {action && (
                  <button
                    onClick={() => updateBookingStatus(ride.id, action.next)}
                    className={`w-full py-3.5 rounded-2xl text-white font-bold text-sm shadow-md transition cursor-pointer ${action.color}`}
                  >
                    {action.label}
                  </button>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* COMPLETED TRIPS HISTORY */}
      {pastRides.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-bold text-sm text-slate-500 uppercase tracking-wider">
            Completed / Past Rides ({pastRides.length})
          </h3>
          {pastRides.map((ride) => (
            <div
              key={ride.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <p className="font-bold text-slate-900">
                  {ride.id} • {ride.customerName}
                </p>
                <p className="text-slate-500">
                  {ride.pickupLocation} → {ride.destination} ({ride.travelDate})
                </p>
              </div>
              <span className="flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {ride.status}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}