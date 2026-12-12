"use client";

import { useEventTheme } from "@/events/context/EventContext";
import { EventErrorBoundary } from "@/events/components/EventErrorBoundary";
import ChristmasHeroDiorama from "@/events/themes/christmas/ChristmasHeroDiorama";
import DiwaliHeroBanner from "@/events/themes/diwali/DiwaliHeroBanner";

export default function HeroFestiveOverlayBanner() {
  const { activeEvent, mounted, bannerDismissed } = useEventTheme();

  if (
    !mounted ||
    !activeEvent ||
    bannerDismissed ||
    !activeEvent.effects.heroDiorama
  ) {
    return null;
  }

  return (
    <EventErrorBoundary>
      {activeEvent.theme === "christmas" ? (
        <ChristmasHeroDiorama event={activeEvent} />
      ) : (
        <DiwaliHeroBanner event={activeEvent} />
      )}
    </EventErrorBoundary>
  );
}
