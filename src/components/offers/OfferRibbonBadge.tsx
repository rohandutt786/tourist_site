"use client";

import { useEventTheme } from "@/events/context/EventContext";

type OfferRibbonBadgeProps = {
  className?: string;
  size?: "sm" | "md";
};

export default function OfferRibbonBadge({
  className = "",
  size = "md",
}: OfferRibbonBadgeProps) {
  const { activeEvent } = useEventTheme();

  if (!activeEvent) return null;

  const { offer, tokens } = activeEvent;
  const isSmall = size === "sm";

  return (
    <div
      className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full font-black shadow-lg backdrop-blur-md transition-all duration-300 shrink-0 whitespace-nowrap ${isSmall
          ? "px-2 sm:px-2.5 py-1 text-[10px]"
          : "px-3 sm:px-3.5 py-1.5 text-xs"
        } bg-gradient-to-r ${tokens.badgeGradient} ${tokens.badgeText} border border-white/60 ${className}`}
    >
      <span
        className="text-xs leading-none animate-bounce"
        style={{ animationDuration: "2s" }}
      >
        {offer.emoji}
      </span>
      <span className="tracking-wider uppercase font-black">
        <span className="hidden sm:inline">{offer.cardBadgeText}</span>
        <span className="sm:hidden inline">{offer.discountText}</span>
      </span>
      <span className="bg-slate-950 text-amber-300 text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-tighter">
        Special
      </span>
    </div>
  );
}
