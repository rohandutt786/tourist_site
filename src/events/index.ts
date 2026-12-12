export { ACTIVE_EVENT_ID, EVENTS_CATALOG, getActiveEvent } from "./config";
export { EventProvider, useEventTheme } from "./context/EventContext";
export { default as EventRoot } from "./components/EventRoot";
export { EventErrorBoundary } from "./components/EventErrorBoundary";
export type {
  EventConfig,
  EventEffectsConfig,
  EventOfferDetails,
  EventParticleEffect,
  EventThemeId,
  EventThemeTokens,
} from "./types";
