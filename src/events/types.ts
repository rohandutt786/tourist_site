export type EventThemeId = "christmas" | "diwali" | "new-year" | "default";

export type EventParticleEffect = "snow-3d" | "sparks" | "none";

export interface EventThemeTokens {
  /** Primary badge gradient (Tailwind classes) */
  badgeGradient: string;
  /** Primary badge text color */
  badgeText: string;
  /** Accent border color class */
  borderAccent: string;
  /** Modal / inline callout background gradient */
  calloutBg: string;
  /** Dark surface hero banner background */
  heroBannerBg: string;
  /** Accent highlight text color */
  accentText: string;
  /** CTA button gradient */
  ctaGradient: string;
  /** CTA button text color */
  ctaText: string;
  /** Subtle glow shadow */
  glowShadow: string;
}

export interface EventOfferDetails {
  festivalName: string;
  emoji: string;
  offerTitle: string;
  heroHeadline: string;
  heroSubline: string;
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
  dealSlug: string;
}

export interface EventEffectsConfig {
  particles: EventParticleEffect;
  particleDensity: "light" | "balanced" | "rich";
  topGarland: boolean;
  heroDiorama: boolean;
  allowUserToggle: boolean;
}

export interface EventConfig {
  id: string;
  theme: EventThemeId;
  enabled: boolean;
  /** Optional ISO start date; if omitted, event starts immediately when enabled */
  startDate?: string;
  /** ISO expiry date; event automatically stops after this timestamp */
  validTill: string;
  offer: EventOfferDetails;
  tokens: EventThemeTokens;
  effects: EventEffectsConfig;
}
