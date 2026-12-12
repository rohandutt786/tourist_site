"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { getActiveEvent } from "../config";
import type { EventConfig } from "../types";

interface EventContextValue {
  activeEvent: EventConfig | null;
  mounted: boolean;
  effectsEnabled: boolean;
  toggleEffects: () => void;
  bannerDismissed: boolean;
  dismissBanner: () => void;
  reopenBanner: () => void;
}

const EventContext = createContext<EventContextValue | null>(null);

const STORAGE_FX_PREFIX = "namoh_event_fx_";
const emptySubscribe = () => () => { };

function getEffectsStoreKey(eventId: string | undefined): string {
  return `${STORAGE_FX_PREFIX}${eventId ?? "none"}`;
}

function readEffectsSnapshot(event: EventConfig | null): boolean {
  if (!event) return false;
  if (typeof window === "undefined") return true;

  // If no user-facing toggle is enabled, always keep festive effects active
  // (prevents stale localStorage or MIUI/Android Battery Saver from hiding snow).
  if (!event.effects.allowUserToggle) {
    return true;
  }

  try {
    const savedPref = window.localStorage.getItem(getEffectsStoreKey(event.id));
    if (savedPref === "off") return false;
    if (savedPref === "on") return true;
  } catch {
    // Ignore storage restrictions
  }

  return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

const fxListeners = new Set<() => void>();

function subscribeEffectsStore(callback: () => void): () => void {
  fxListeners.add(callback);

  const handleStorage = () => callback();
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    fxListeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export function EventProvider({ children }: { children: React.ReactNode }) {
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const activeEvent = useMemo(() => getActiveEvent(), []);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const effectsEnabled = useSyncExternalStore(
    subscribeEffectsStore,
    () => readEffectsSnapshot(activeEvent),
    () => true
  );

  const toggleEffects = useCallback(() => {
    if (!activeEvent || typeof window === "undefined") return;
    const current = readEffectsSnapshot(activeEvent);
    const next = !current;
    try {
      window.localStorage.setItem(
        getEffectsStoreKey(activeEvent.id),
        next ? "on" : "off"
      );
    } catch {
      // Ignore storage restrictions
    }
    fxListeners.forEach((listener) => listener());
  }, [activeEvent]);

  const dismissBanner = useCallback(() => {
    setBannerDismissed(true);
  }, []);

  const reopenBanner = useCallback(() => {
    setBannerDismissed(false);
  }, []);

  const value = useMemo<EventContextValue>(
    () => ({
      activeEvent,
      mounted,
      effectsEnabled,
      toggleEffects,
      bannerDismissed,
      dismissBanner,
      reopenBanner,
    }),
    [
      activeEvent,
      mounted,
      effectsEnabled,
      toggleEffects,
      bannerDismissed,
      dismissBanner,
      reopenBanner,
    ]
  );

  return (
    <EventContext.Provider value={value}>{children}</EventContext.Provider>
  );
}

/**
 * Safe hook for consuming the active event context.
 * Returns null-safe defaults even if accidentally called outside EventProvider.
 */
export function useEventTheme(): EventContextValue {
  const ctx = useContext(EventContext);
  if (!ctx) {
    return {
      activeEvent: getActiveEvent(),
      mounted: false,
      effectsEnabled: true,
      toggleEffects: () => { },
      bannerDismissed: false,
      dismissBanner: () => { },
      reopenBanner: () => { },
    };
  }
  return ctx;
}
