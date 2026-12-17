/**
 * 1. SMART AI TOUR RECOMMENDATION ENGINE
 * Scores every available tour package against user preferences
 * and explains WHY each tour is recommended.
 */
export function getRecommendedTours(packages, prefs) {
  const {
    destination = '',
    budget = 0,
    travelers = 2,
    interests = [],
    familyOnly = false,
  } = prefs;

  return packages
    .filter((pkg) => pkg.available)
    .map((pkg) => {
      let score = 50; // Base score for every available package
      const reasons = [];

      // Match destination / region search text
      if (destination.trim()) {
        const query = destination.toLowerCase();
        if (
          pkg.destination.toLowerCase().includes(query) ||
          pkg.region.toLowerCase().includes(query) ||
          pkg.title.toLowerCase().includes(query)
        ) {
          score += 25;
          reasons.push(`Matches "${destination}"`);
        }
      }

      // Match per-person budget
      const numericBudget = Number(budget);
      if (numericBudget > 0) {
        if (pkg.pricePerPerson <= numericBudget) {
          score += 18;
          reasons.push(`Within your ₹${numericBudget.toLocaleString('en-IN')}/person budget`);
        } else if (pkg.pricePerPerson <= numericBudget * 1.2) {
          score += 6;
          reasons.push('Slightly above budget — eligible for promo discounts');
        } else {
          score -= 12;
        }
      }

      // Match traveler capacity
      if (Number(travelers) <= pkg.maxTravelers) {
        score += 5;
        if (Number(travelers) >= 4 && pkg.isFamilyFriendly) {
          score += 8;
          reasons.push(`Ideal for groups of ${travelers}`);
        }
      } else {
        score -= 15;
      }

      // Match selected interest tags
      if (interests.length > 0) {
        const matchedTags = pkg.interests.filter((tag) =>
          interests.includes(tag)
        );
        if (matchedTags.length > 0) {
          score += matchedTags.length * 10;
          reasons.push(`Matches ${matchedTags.join(' & ')}`);
        }
      }

      // Family preference & seasonal boost
      if (familyOnly && pkg.isFamilyFriendly) {
        score += 10;
        reasons.push('Family-friendly itinerary');
      }
      if (pkg.isSeasonal) {
        score += 4;
        reasons.push('Trending seasonal pick');
      }

      // Keep score cleanly between 42% and 99%
      const matchScore = Math.min(99, Math.max(42, Math.round(score)));

      return {
        ...pkg,
        matchScore,
        matchReasons: reasons.length > 0 ? reasons : ['Popular Gaanyogi Tours choice'],
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * 2. AUTOMATED RELATED PACKAGES & OFFERS ENGINE
 * Triggered whenever a customer views or selects a tour package.
 */
export function getRelatedAndOffers(selectedPkg, allPackages, allOffers, passengers = 2) {
  if (!selectedPkg) {
    return { similar: [], budgetAlternative: null, familyPick: null, offers: [] };
  }

  const others = allPackages.filter(
    (p) => p.available && p.id !== selectedPkg.id
  );

  // Similar destinations (same region or shared interests)
  const similar = others
    .filter(
      (p) =>
        p.region === selectedPkg.region ||
        p.interests.some((tag) => selectedPkg.interests.includes(tag))
    )
    .slice(0, 2);

  // Cheaper budget-friendly alternative
  const budgetAlternative =
    others
      .filter((p) => p.pricePerPerson < selectedPkg.pricePerPerson)
      .sort((a, b) => a.pricePerPerson - b.pricePerPerson)[0] || null;

  // Family-friendly recommendation
  const familyPick =
    others.find((p) => p.isFamilyFriendly && p.id !== budgetAlternative?.id) || null;

  // Applicable active offers for this package & group size
  const offers = allOffers.filter((offer) => {
    if (!offer.active) return false;
    const regionOk =
      offer.appliesToRegions.includes('All') ||
      offer.appliesToRegions.includes(selectedPkg.region);
    const paxOk = Number(passengers) >= offer.minPassengers;
    return regionOk && paxOk;
  });

  return { similar, budgetAlternative, familyPick, offers };
}

/**
 * 3. AUTOMATED FARE & DISCOUNT CALCULATOR
 */
const VEHICLE_SURCHARGE = {
  Sedan: 0,
  SUV: 1200,
  'Tempo Traveller': 2800,
};

export function calculateBookingFare({
  pricePerPerson = 3500,
  passengers = 2,
  vehicleType = 'Sedan',
  offer = null,
}) {
  const baseFare = Number(pricePerPerson) * Number(passengers);
  const vehicleFee = VEHICLE_SURCHARGE[vehicleType] ?? 0;
  const subtotal = baseFare + vehicleFee;

  let discountAmount = 0;
  if (offer && offer.active) {
    if (offer.discountType === 'percent') {
      discountAmount = Math.round((subtotal * offer.discountValue) / 100);
    } else {
      discountAmount = Math.min(subtotal, Number(offer.discountValue));
    }
  }

  return {
    baseFare,
    vehicleFee,
    subtotal,
    discountAmount,
    totalAmount: Math.max(0, subtotal - discountAmount),
  };
}

/**
 * 4. FREE GOOGLE MAPS NAVIGATION & WHATSAPP DISPATCH HELPERS
 */
export function buildGoogleMapsUrl(pickup, destination) {
  const origin = encodeURIComponent(pickup || 'Current Location');
  const dest = encodeURIComponent(destination || 'Goa');
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`;
}

export function buildWhatsAppUrl(phone, message) {
  const cleanPhone = (phone || '').replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}