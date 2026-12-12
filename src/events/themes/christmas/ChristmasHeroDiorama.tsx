"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, Sparkles, X } from "lucide-react";
import type { EventConfig } from "@/events/types";
import { useEventTheme } from "@/events/context/EventContext";
import { useCountdown } from "@/hooks/useCountdown";
import ChristmasWonderland3DStage from "./ChristmasWonderland3DStage";

interface ChristmasHeroDioramaProps {
  event: EventConfig;
}

export default function ChristmasHeroDiorama({
  event,
}: ChristmasHeroDioramaProps) {
  const { dismissBanner } = useEventTheme();
  const timeLeft = useCountdown(event.validTill);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, normX: 0, normY: 0 });

  if (timeLeft.isExpired) return null;

  const padZero = (n: number) => n.toString().padStart(2, "0");

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rotateX: Number((-normY * 4.5).toFixed(2)),
      rotateY: Number((normX * 5.5).toFixed(2)),
      normX,
      normY,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, normX: 0, normY: 0 });
  };

  const handleClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dismissBanner();
  };

  return (
    <div className="absolute top-4 sm:top-6 inset-x-3 sm:inset-x-6 md:inset-x-8 z-40 max-w-5xl mx-auto xmas-perspective animate-in fade-in slide-in-from-top-4 duration-300">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${event.tokens.heroBannerBg} backdrop-blur-2xl border-2 border-emerald-300/45 ${event.tokens.glowShadow} text-white p-3.5 sm:p-5 xmas-preserve-3d`}
      >
        {/* Frosted snow-capped top trim */}
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-sky-100/80 via-white/95 to-sky-100/80 opacity-85 pointer-events-none"
        />

        {/* Subtle winter shimmer sweep */}
        <div
          aria-hidden="true"
          className="xmas-shimmer-sweep absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-emerald-300/10 to-transparent pointer-events-none"
        />

        {/* Top-Right Close Button */}
        <button
          onClick={handleClose}
          title="Close ad and continue to normal site view"
          aria-label="Close ad"
          className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 inline-flex items-center gap-1 bg-black/55 hover:bg-black/80 border border-white/25 hover:border-emerald-300 text-slate-200 hover:text-white px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold transition-all duration-200 cursor-pointer shadow-md group active:scale-95 z-30"
        >
          <span>Close Ad</span>
          <X
            size={12}
            className="group-hover:rotate-90 transition-transform duration-200"
          />
        </button>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-5 relative z-10 xmas-preserve-3d">
          {/* Left: Real-time 3D Projected Winter Village + Offer Details */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left justify-center md:justify-start flex-1 min-w-0 pr-0 md:pr-2">
            <ChristmasWonderland3DStage
              orbitX={tilt.normX}
              orbitY={tilt.normY}
            />

            <div className="flex-1 min-w-0" style={{ transform: "translateZ(16px)" }}>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-emerald-500/30 via-teal-400/25 to-red-500/30 border border-emerald-300/60 text-[10px] sm:text-[11px] font-black text-emerald-200 mb-1 uppercase tracking-wider shadow-xs">
                <span className="animate-pulse">{event.offer.emoji}</span>
                <span>{event.offer.offerTitle}</span>
                <span className="text-white/40">•</span>
                <span className="text-amber-300 font-extrabold">
                  {event.offer.discountText} Instant Discount
                </span>
              </div>

              <h3 className="text-sm sm:text-lg md:text-xl font-black text-white tracking-tight leading-snug drop-shadow-sm">
                {event.offer.heroHeadline}
              </h3>

              <p className="text-[11px] sm:text-xs text-slate-200 font-normal mt-1 flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 flex-wrap">
                <span>
                  Flat {event.offer.discountPercent}% Off on{" "}
                  <strong className="text-white font-bold">
                    {event.offer.heroSubline}
                  </strong>{" "}
                  &amp;{" "}
                  <strong className="text-amber-300 font-bold underline decoration-amber-400/60 underline-offset-2">
                    custom snowfall trips
                  </strong>
                  !
                </span>
                <span className="text-white/30 hidden sm:inline">•</span>
                <span className="text-emerald-300 font-semibold inline-flex items-center gap-1">
                  <ShieldCheck size={12} className="text-emerald-400" />
                  <span>Auto-Applied on Booking</span>
                </span>
              </p>
            </div>
          </div>

          {/* Right: Live Countdown + CTA */}
          <div
            className="flex items-center justify-center gap-2.5 sm:gap-3 shrink-0 w-full md:w-auto flex-wrap sm:flex-nowrap md:pr-14 lg:pr-0"
            style={{ transform: "translateZ(20px)" }}
          >
            {/* Countdown Box */}
            <div className="bg-black/45 border border-emerald-300/35 rounded-xl px-2.5 py-1.5 sm:px-3 sm:py-2 text-center shadow-inner">
              <div className="flex items-center justify-center gap-1 text-[9px] sm:text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-0.5">
                <Clock size={10} className="text-amber-300 animate-pulse" />
                <span>Offer Ends In</span>
              </div>

              <div
                suppressHydrationWarning
                className="flex items-center justify-center gap-1 font-mono font-black text-[11px] sm:text-xs text-white"
              >
                <span className="bg-white/10 px-1.5 py-0.5 rounded text-emerald-200">
                  {padZero(timeLeft.days)}d
                </span>
                <span className="text-emerald-400/70">:</span>
                <span className="bg-white/10 px-1.5 py-0.5 rounded text-emerald-200">
                  {padZero(timeLeft.hours)}h
                </span>
                <span className="text-emerald-400/70">:</span>
                <span className="bg-white/10 px-1.5 py-0.5 rounded text-emerald-200">
                  {padZero(timeLeft.minutes)}m
                </span>
                <span className="text-emerald-400/70">:</span>
                <span className="bg-gradient-to-b from-red-500 to-red-700 text-white px-1.5 py-0.5 rounded font-black animate-pulse shadow-xs">
                  {padZero(timeLeft.seconds)}s
                </span>
              </div>
            </div>

            {/* Primary CTA */}
            <Link
              href={event.offer.ctaLink}
              className={`inline-flex items-center gap-1.5 bg-gradient-to-r ${event.tokens.ctaGradient} ${event.tokens.ctaText} font-black text-xs px-3.5 sm:px-4 py-2.5 rounded-xl shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shrink-0`}
            >
              <Sparkles size={13} className="shrink-0" />
              <span>{event.offer.ctaText}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
