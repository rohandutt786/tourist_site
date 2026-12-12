"use client";

import "../events.css";
import { useEventTheme } from "../context/EventContext";
import { EventErrorBoundary } from "./EventErrorBoundary";
import Snowfall3DCanvas from "../themes/christmas/Snowfall3DCanvas";
import ChristmasGarland from "../themes/christmas/ChristmasGarland";
import ChristmasSleighFlyby from "../themes/christmas/ChristmasSleighFlyby";

/**
 * Isolated root layer for active seasonal events.
 * Mounted once in RootLayout. Renders nothing when no event is active or after expiry,
 * and wraps all visual FX in EventErrorBoundary so core site never breaks.
 */
export default function EventRoot() {
  const { activeEvent, mounted, effectsEnabled } = useEventTheme();

  if (!mounted || !activeEvent || !effectsEnabled) {
    return null;
  }

  const isChristmas = activeEvent.theme === "christmas";

  return (
    <EventErrorBoundary>
      {activeEvent.effects.particles === "snow-3d" && (
        <Snowfall3DCanvas density={activeEvent.effects.particleDensity} />
      )}

      {isChristmas && activeEvent.effects.topGarland && <ChristmasGarland />}

      {isChristmas && <ChristmasSleighFlyby />}
    </EventErrorBoundary>
  );
}
