import { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_PACKAGES,
  INITIAL_OFFERS,
  INITIAL_CAPTAINS,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
} from '../data/seedData';

const AppContext = createContext();

// Safe localStorage reader so bad browser data never crashes the app
function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  // Core domain state (maps 1-to-1 to Firebase Firestore collections later)
  const [packages, setPackages] = useState(() => loadStored('gtt_packages', INITIAL_PACKAGES));
  const [offers, setOffers] = useState(() => loadStored('gtt_offers', INITIAL_OFFERS));
  const [captains, setCaptains] = useState(() => loadStored('gtt_captains', INITIAL_CAPTAINS));
  const [bookings, setBookings] = useState(() => loadStored('gtt_bookings', INITIAL_BOOKINGS));
  const [notifications, setNotifications] = useState(() =>
    loadStored('gtt_notifications', INITIAL_NOTIFICATIONS)
  );

  // Active portal role for our live 3-in-1 prototype switcher
  const [activeRole, setActiveRole] = useState('customer'); // 'customer' | 'captain' | 'admin'
  const [activeCaptainId, setActiveCaptainId] = useState('cap-01');
  const [autoAssignEnabled, setAutoAssignEnabled] = useState(true);
  const [toast, setToast] = useState(null);

  // Sync changes to localStorage automatically
  useEffect(() => {
    localStorage.setItem('gtt_packages', JSON.stringify(packages));
    localStorage.setItem('gtt_offers', JSON.stringify(offers));
    localStorage.setItem('gtt_captains', JSON.stringify(captains));
    localStorage.setItem('gtt_bookings', JSON.stringify(bookings));
    localStorage.setItem('gtt_notifications', JSON.stringify(notifications));
  }, [packages, offers, captains, bookings, notifications]);

  // Helper: Show a brief popup toast on screen
  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 4000);
  };

  // Helper: Push automated notification(s) to Customer / Captain / Admin
  const pushNotifications = (newItems) => {
    const formatted = newItems.map((item, idx) => ({
      id: `notif-${Date.now()}-${idx}`,
      timestamp: new Date().toISOString(),
      read: false,
      ...item,
    }));
    setNotifications((prev) => [...formatted, ...prev]);
  };

  /**
   * AUTOMATION FLOW 1: Customer Creates a Booking
   * - Generates Booking ID (GTT-2026-XXXX)
   * - Triggers Customer "Booking Confirmed" notification
   * - If Auto-Assign is ON and a Captain is Available, assigns them immediately
   *   and fires BOTH Customer & Captain notifications!
   */
  const createBooking = (formData) => {
    const bookingId = `GTT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const availableCaptain = autoAssignEnabled
      ? captains.find((c) => c.status === 'Available')
      : null;

    const newBooking = {
      id: bookingId,
      ...formData,
      status: availableCaptain ? 'Captain Assigned' : 'Confirmed',
      captainId: availableCaptain ? availableCaptain.id : null,
      createdAt: new Date().toISOString(),
    };

    setBookings((prev) => [newBooking, ...prev]);

    const alertsToSend = [
      {
        recipientRole: 'customer',
        bookingId,
        type: 'Booking Confirmed',
        title: `Booking Confirmed — ${bookingId}`,
        message: `Your trip (${formData.packageTitle || formData.destination}) from ${formData.pickupLocation} to ${formData.destination} on ${formData.travelDate} at ${formData.pickupTime} is confirmed!`,
      },
    ];

    if (availableCaptain) {
      // Mark captain as On Trip
      setCaptains((prev) =>
        prev.map((c) => (c.id === availableCaptain.id ? { ...c, status: 'On Trip' } : c))
      );

      // Customer alert: Captain assigned
      alertsToSend.push({
        recipientRole: 'customer',
        bookingId,
        type: 'Captain Assigned',
        title: `Captain Assigned — ${bookingId}`,
        message: `${availableCaptain.name} (${availableCaptain.vehicleType}, ${availableCaptain.vehicleNumber}) will pick you up at ${formData.pickupLocation}. Contact: ${availableCaptain.phone}.`,
      });

      // Captain alert: Full trip & customer details
      alertsToSend.push({
        recipientRole: 'captain',
        captainId: availableCaptain.id,
        bookingId,
        type: 'New Ride Assignment',
        title: `New Ride Assigned — ${bookingId}`,
        message: `Customer: ${formData.customerName} (${formData.customerPhone}) | Pickup: ${formData.pickupLocation} → ${formData.destination} | ${formData.travelDate} at ${formData.pickupTime} | ${formData.passengers} Pax`,
      });

      setActiveCaptainId(availableCaptain.id);
      showToast(`Booking ${bookingId} confirmed & Captain ${availableCaptain.name} auto-assigned!`);
    } else {
      showToast(`Booking ${bookingId} confirmed! Waiting for Admin captain assignment.`);
    }

    pushNotifications(alertsToSend);
    return newBooking;
  };

  /**
   * AUTOMATION FLOW 2: Admin Manually Assigns / Reassigns a Ride Captain
   */
  const assignCaptain = (bookingId, captainId) => {
    const booking = bookings.find((b) => b.id === bookingId);
    const captain = captains.find((c) => c.id === captainId);
    if (!booking || !captain) return;

    const previousCaptainId = booking.captainId;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, captainId, status: 'Captain Assigned' } : b
      )
    );

    setCaptains((prev) =>
      prev.map((c) => {
        if (c.id === captainId) return { ...c, status: 'On Trip' };
        if (c.id === previousCaptainId) return { ...c, status: 'Available' };
        return c;
      })
    );

    pushNotifications([
      {
        recipientRole: 'customer',
        bookingId,
        type: 'Captain Assigned',
        title: `Captain Assigned — ${bookingId}`,
        message: `${captain.name} (${captain.vehicleType} • ${captain.vehicleNumber}) is assigned for ${booking.travelDate} at ${booking.pickupTime}. Phone: ${captain.phone}`,
      },
      {
        recipientRole: 'captain',
        captainId: captain.id,
        bookingId,
        type: 'New Ride Assignment',
        title: `New Trip Assigned — ${bookingId}`,
        message: `Customer: ${booking.customerName} (${booking.customerPhone}) | Pickup: ${booking.pickupLocation} → ${booking.destination} | ${booking.travelDate} ${booking.pickupTime} | ${booking.passengers} Pax`,
      },
    ]);

    setActiveCaptainId(captain.id);
    showToast(`Assigned ${captain.name} to ${bookingId} & notified both parties!`);
  };

  /**
   * AUTOMATION FLOW 3: Live Ride Status Updates (Captain or Admin)
   * Automatically notifies Customer & frees up Captain on Completed/Cancelled
   */
  const updateBookingStatus = (bookingId, newStatus) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
    );

    // Free up captain when ride finishes or cancels
    if ((newStatus === 'Completed' || newStatus === 'Cancelled') && booking.captainId) {
      setCaptains((prev) =>
        prev.map((c) =>
          c.id === booking.captainId
            ? {
                ...c,
                status: 'Available',
                completedRides:
                  newStatus === 'Completed' ? c.completedRides + 1 : c.completedRides,
              }
            : c
        )
      );
    }

    const statusMessages = {
      'En Route': `Your Ride Captain is on the way to ${booking.pickupLocation}!`,
      'Picked Up': `Trip started! Enjoy your journey to ${booking.destination} with Gaanyogi Tours.`,
      Completed: `Trip ${bookingId} completed! Thank you for traveling with Gaanyogi Tours & Travels.`,
      Cancelled: `Booking ${bookingId} (${booking.destination}) has been cancelled.`,
    };

    pushNotifications([
      {
        recipientRole: 'customer',
        bookingId,
        type: newStatus === 'Cancelled' ? 'Booking Cancelled' : 'Ride Status Update',
        title: `${newStatus} — ${bookingId}`,
        message:
          statusMessages[newStatus] ||
          `Booking ${bookingId} status updated to ${newStatus}.`,
      },
    ]);

    showToast(`Booking ${bookingId} marked as ${newStatus}`);
  };

  /**
   * AUTOMATION FLOW 4: Reschedule Ride / Send "Ride Approaching" Reminder
   */
  const rescheduleBooking = (bookingId, travelDate, pickupTime) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, travelDate, pickupTime, status: 'Rescheduled' } : b
      )
    );

    const alerts = [
      {
        recipientRole: 'customer',
        bookingId,
        type: 'Ride Rescheduled',
        title: `Timings Updated — ${bookingId}`,
        message: `Your trip to ${booking.destination} has been rescheduled to ${travelDate} at ${pickupTime}.`,
      },
    ];

    if (booking.captainId) {
      alerts.push({
        recipientRole: 'captain',
        captainId: booking.captainId,
        bookingId,
        type: 'Ride Rescheduled',
        title: `Schedule Updated — ${bookingId}`,
        message: `Updated pickup for ${booking.customerName}: ${travelDate} at ${pickupTime} (${booking.pickupLocation}).`,
      });
    }

    pushNotifications(alerts);
    showToast(`Rescheduled ${bookingId} & notified Customer/Captain!`);
  };

  const sendApproachingReminder = (bookingId) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;
    const captain = captains.find((c) => c.id === booking.captainId);

    pushNotifications([
      {
        recipientRole: 'customer',
        bookingId,
        type: 'Ride Approaching',
        title: `Ride Approaching Soon — ${bookingId}`,
        message: `Reminder: Your pickup at ${booking.pickupLocation} is at ${booking.pickupTime} on ${booking.travelDate}.${
          captain ? ` Captain ${captain.name} (${captain.vehicleNumber}) will arrive shortly.` : ''
        }`,
      },
    ]);
    showToast(`Sent "Ride Approaching" reminder for ${bookingId}!`);
  };

  // --- ADMIN CRUD ACTIONS ---
  const addPackage = (pkgData) => {
    const newPkg = {
      id: `pkg-${Date.now()}`,
      available: true,
      rating: 4.8,
      itinerary: ['Day 1: Pickup & Sightseeing', 'Day 2: Main Attractions & Drop'],
      ...pkgData,
    };
    setPackages((prev) => [newPkg, ...prev]);
    showToast(`Tour package "${newPkg.title}" added!`);
  };

  const togglePackageAvailability = (pkgId) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === pkgId ? { ...p, available: !p.available } : p))
    );
  };

  const deletePackage = (pkgId) => {
    setPackages((prev) => prev.filter((p) => p.id !== pkgId));
    showToast('Tour package removed', 'info');
  };

  const addOffer = (offerData) => {
    const newOffer = {
      id: `off-${Date.now()}`,
      active: true,
      appliesToRegions: ['All'],
      minPassengers: 1,
      ...offerData,
    };
    setOffers((prev) => [newOffer, ...prev]);
    showToast(`Promo offer "${newOffer.code}" created!`);
  };

  const toggleOfferActive = (offerId) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, active: !o.active } : o))
    );
  };

  const addCaptain = (captainData) => {
    const newCap = {
      id: `cap-${Date.now()}`,
      rating: 4.8,
      status: 'Available',
      completedRides: 0,
      ...captainData,
    };
    setCaptains((prev) => [...prev, newCap]);
    showToast(`Ride Captain ${newCap.name} added!`);
  };

  const markNotificationsRead = (role, captainId = null) => {
    setNotifications((prev) =>
      prev.map((n) => {
        if (n.recipientRole !== role) return n;
        if (role === 'captain' && captainId && n.captainId !== captainId) return n;
        return { ...n, read: true };
      })
    );
  };

  const resetDemoData = () => {
    localStorage.clear();
    setPackages(INITIAL_PACKAGES);
    setOffers(INITIAL_OFFERS);
    setCaptains(INITIAL_CAPTAINS);
    setBookings(INITIAL_BOOKINGS);
    setNotifications(INITIAL_NOTIFICATIONS);
    showToast('Demo data reset to fresh defaults!', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        packages,
        offers,
        captains,
        bookings,
        notifications,
        activeRole,
        setActiveRole,
        activeCaptainId,
        setActiveCaptainId,
        autoAssignEnabled,
        setAutoAssignEnabled,
        toast,
        createBooking,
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
        markNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);