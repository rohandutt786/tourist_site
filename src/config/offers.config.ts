import { getActiveEvent } from "@/events/config";

/**
 * 🌟 Centralized Offers Bridge (Powered by the Isolated Events Engine)
 *
 * To manage, switch, or disable seasonal festivals & offers,
 * edit `src/events/config.ts` (`ACTIVE_EVENT_ID` & `EVENTS_CATALOG`).
 */
export interface OfferCampaign {
  id: string;
  isActive: boolean;
  festivalName: string;
  emoji: string;
  offerTitle: string;
  tagline: string;
  discountPercent: number;
  discountText: string;
  instantDiscountBadge: string;
  validTill: string;
  validTillDisplay: string;
  bannerMessage: string;
  cardBadgeText: string;
  modalBadgeText: string;
  enquiryNote: string;
  ctaText: string;
  ctaLink: string;
  dealSlug?: string;
}

export function getActiveOffer(): OfferCampaign | null {
  const activeEvent = getActiveEvent();
  if (!activeEvent) return null;

  return {
    id: activeEvent.id,
    isActive: activeEvent.enabled,
    festivalName: activeEvent.offer.festivalName,
    emoji: activeEvent.offer.emoji,
    offerTitle: activeEvent.offer.offerTitle,
    tagline: activeEvent.offer.tagline,
    discountPercent: activeEvent.offer.discountPercent,
    discountText: activeEvent.offer.discountText,
    instantDiscountBadge: activeEvent.offer.instantDiscountBadge,
    validTill: activeEvent.validTill,
    validTillDisplay: activeEvent.offer.validTillDisplay,
    bannerMessage: activeEvent.offer.bannerMessage,
    cardBadgeText: activeEvent.offer.cardBadgeText,
    modalBadgeText: activeEvent.offer.modalBadgeText,
    enquiryNote: activeEvent.offer.enquiryNote,
    ctaText: activeEvent.offer.ctaText,
    ctaLink: activeEvent.offer.ctaLink,
    dealSlug: activeEvent.offer.dealSlug,
  };
}
