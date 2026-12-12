import type { EventConfig } from "./types";

/**
 * ============================================================================
 * CENTRALIZED SEASONAL EVENTS & FESTIVAL ENGINE CONFIGURATION
 * ============================================================================
 *
 * HOW TO SWITCH OR DISABLE EVENTS WITHOUT TOUCHING ANY OTHER FILE:
 * 1. To turn ALL seasonal themes & animations OFF completely:
 *    Set `ACTIVE_EVENT_ID = null`
 * 2. To switch to another festival (e.g., Diwali, New Year, Christmas):
 *    Set `ACTIVE_EVENT_ID = "christmas-2026"` (or add a new entry to `EVENTS_CATALOG`)
 * 3. Each event respects `enabled` + `startDate` + `validTill` automatically.
 *
 * Core site components NEVER import festival-specific code directly;
 * everything goes through `getActiveEvent()` and `EventProvider`.
 */
export const ACTIVE_EVENT_ID: string | null = "christmas-2026";

export const EVENTS_CATALOG: Record<string, EventConfig> = {
  "christmas-2026": {
    id: "christmas-2026",
    theme: "christmas",
    enabled: true,
    startDate: "2026-12-01T00:00:00+05:30",
    validTill: "2026-12-31T23:59:59+05:30",
    offer: {
      festivalName: "Christmas & Winter Wonderland",
      emoji: "🎄",
      offerTitle: "Christmas Winter Special",
      heroHeadline:
        "Celebrate Christmas with 10% Festive Savings on Snow & Holiday Packages!",
      heroSubline: "all our winter & holiday packages",
      tagline: "Flat 10% Christmas Discount on All Holiday Packages",
      discountPercent: 10,
      discountText: "Flat 10% OFF",
      instantDiscountBadge: "10% Christmas Discount Applied",
      validTill: "2026-12-31T23:59:59+05:30",
      validTillDisplay: "31 December, 2026",
      bannerMessage:
        "Christmas Wonderland Offer: Get Flat 10% Discount on all holiday & snowfall packages till 31 Dec 2026.",
      cardBadgeText: "Christmas Special • Flat 10% OFF",
      modalBadgeText:
        "Christmas Winter Special: Flat 10% Discount Automatically Applied!",
      enquiryNote:
        "Christmas 10% Festive Discount will be automatically included in your personalized itinerary quote.",
      ctaText: "Explore Winter Packages",
      ctaLink: "/packages",
      dealSlug: "christmas10",
    },
    tokens: {
      badgeGradient:
        "from-emerald-700 via-teal-700 to-red-700",
      badgeText: "text-white",
      borderAccent: "border-emerald-400/70",
      calloutBg:
        "from-emerald-50 via-teal-50/70 to-red-50/40",
      heroBannerBg:
        "from-[#092224]/95 via-[#0b1f29]/95 to-[#162724]/95",
      accentText: "text-emerald-300",
      ctaGradient:
        "from-[#d4af37] via-[#f3cb65] to-[#b8860b]",
      ctaText: "text-[#001733]",
      glowShadow:
        "shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_40px_rgba(16,185,129,0.22)]",
    },
    effects: {
      particles: "snow-3d",
      particleDensity: "balanced",
      topGarland: true,
      heroDiorama: true,
      allowUserToggle: false,
    },
  },

  "diwali-2026": {
    id: "diwali-2026",
    theme: "diwali",
    enabled: false,
    startDate: "2026-10-15T00:00:00+05:30",
    validTill: "2026-11-10T23:59:59+05:30",
    offer: {
      festivalName: "Diwali Festival",
      emoji: "🪔",
      offerTitle: "Diwali Festive Offer",
      heroHeadline:
        "Celebrate Diwali with 10% Festive Savings on All Holiday Packages!",
      heroSubline: "all our holiday packages",
      tagline: "Flat 10% Festive Discount on All Holiday Packages",
      discountPercent: 10,
      discountText: "Flat 10% OFF",
      instantDiscountBadge: "10% Festive Discount Applied",
      validTill: "2026-11-10T23:59:59+05:30",
      validTillDisplay: "10 November, 2026",
      bannerMessage:
        "Diwali Festive Offer: Get Flat 10% Discount on all holiday packages till 10 Nov 2026.",
      cardBadgeText: "Diwali Special • Flat 10% OFF",
      modalBadgeText:
        "Diwali Festive Special: Flat 10% Discount Automatically Applied!",
      enquiryNote:
        "Diwali 10% Festive Discount will be automatically included in your personalized itinerary quote.",
      ctaText: "Explore Holiday Packages",
      ctaLink: "/packages",
      dealSlug: "festive10",
    },
    tokens: {
      badgeGradient: "from-amber-500 via-yellow-400 to-amber-500",
      badgeText: "text-slate-950",
      borderAccent: "border-amber-400/80",
      calloutBg: "from-amber-50 via-yellow-50/70 to-orange-50/50",
      heroBannerBg: "from-[#001633]/97 via-[#001b3d]/97 to-[#001633]/97",
      accentText: "text-amber-300",
      ctaGradient: "from-[#d4af37] via-[#f3cb65] to-[#b8860b]",
      ctaText: "text-[#001733]",
      glowShadow:
        "shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_35px_rgba(212,175,55,0.3)]",
    },
    effects: {
      particles: "none",
      particleDensity: "light",
      topGarland: false,
      heroDiorama: true,
      allowUserToggle: false,
    },
  },
};

/**
 * Resolves the currently active, non-expired event configuration.
 * Safe against invalid dates or disabled states; returns `null` when inactive.
 */
export function getActiveEvent(referenceDate: Date = new Date()): EventConfig | null {
  if (!ACTIVE_EVENT_ID) return null;

  const event = EVENTS_CATALOG[ACTIVE_EVENT_ID];
  if (!event || !event.enabled) return null;

  try {
    if (event.startDate) {
      const start = new Date(event.startDate);
      if (!Number.isNaN(start.getTime()) && referenceDate < start) {
        return null;
      }
    }

    const expiry = new Date(event.validTill);
    if (!Number.isNaN(expiry.getTime()) && referenceDate > expiry) {
      return null;
    }
  } catch {
    return event;
  }

  return event;
}
