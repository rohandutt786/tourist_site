"use client";

/**
 * Grand golden Santa Sleigh + 3-Reindeer team soaring on a sweeping 3D arc
 * across the upper sky with trailing stardust sparkles.
 * Purely pointer-events-none so it never blocks clicks or scrolling.
 */
export default function ChristmasSleighFlyby() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[32] pointer-events-none select-none overflow-hidden"
    >
      <div className="xmas-sleigh-flight flex items-center w-max opacity-0">
        {/* Shimmering Golden Stardust Wake */}
        <div className="flex items-center gap-2 mr-1.5">
          <span className="w-1 h-1 rounded-full bg-amber-200/40" />
          <span className="w-1.5 h-1.5 rounded-full bg-amber-300/60" />
          <span className="w-2 h-2 rounded-full bg-yellow-200/80 animate-pulse" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-300/90 shadow-[0_0_10px_rgba(253,224,71,0.9)]" />
        </div>

        {/* Detailed Santa Sleigh + 3 Galloping Reindeer SVG */}
        <svg
          viewBox="0 0 360 96"
          className="w-64 sm:w-80 md:w-[360px] h-auto drop-shadow-[0_6px_16px_rgba(251,191,36,0.45)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="sleighGoldRich" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="45%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#fef9c3" />
            </linearGradient>
            <linearGradient id="sleighRedRich" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="60%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>

          {/* Twinkling Trail Stars Behind Sleigh */}
          <circle cx="8" cy="64" r="2" fill="#fde047" opacity="0.7" />
          <circle cx="20" cy="54" r="1.5" fill="#fef9c3" opacity="0.85" />
          <circle cx="14" cy="72" r="1.4" fill="#fbbf24" opacity="0.6" />

          {/* Ornate Sleigh Runners */}
          <path
            d="M26 78 Q56 84 94 78 Q106 76 110 66"
            stroke="url(#sleighGoldRich)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line x1="44" y1="68" x2="40" y2="79" stroke="#fbbf24" strokeWidth="2.5" />
          <line x1="78" y1="68" x2="76" y2="79" stroke="#fbbf24" strokeWidth="2.5" />

          {/* Gift Sack Overflowing in Back */}
          <path
            d="M32 54 C28 40, 44 34, 54 44 L58 58 Z"
            fill="#991b1b"
            stroke="#fde047"
            strokeWidth="1.2"
          />
          <rect x="38" y="37" width="8" height="7" rx="1.2" fill="#10b981" transform="rotate(-14 38 37)" />
          <rect x="46" y="36" width="7" height="7" rx="1.2" fill="#f59e0b" transform="rotate(10 46 36)" />

          {/* Sleigh Body */}
          <path
            d="M30 68 L36 46 C48 50 58 56 70 56 L96 56 C100 56 102 64 94 69 Z"
            fill="url(#sleighRedRich)"
            stroke="url(#sleighGoldRich)"
            strokeWidth="2"
          />
          {/* Gold Trim Scroll on Sleigh */}
          <path
            d="M38 56 Q62 63 92 60"
            stroke="#fde047"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Santa Claus Sitting & Waving */}
          <circle cx="67" cy="46" r="8.5" fill="#dc2626" />
          {/* Santa Beard & Face */}
          <circle cx="69" cy="36" r="5.2" fill="#fed7aa" />
          <path d="M64 37 Q69 44 74 37 Z" fill="#ffffff" />
          {/* Santa Hat */}
          <path d="M63 34 L69 22 L75 34 Z" fill="#ef4444" />
          <rect x="63" y="32" width="12" height="3" rx="1.5" fill="#ffffff" />
          <circle cx="69" cy="21.5" r="2.2" fill="#ffffff" />
          {/* Waving Arm */}
          <path
            d="M73 43 L83 34"
            stroke="#dc2626"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="84" cy="33" r="2.1" fill="#ffffff" />

          {/* Golden Harness Reins */}
          <path
            d="M96 57 Q175 62 318 39"
            stroke="#fde047"
            strokeWidth="1.2"
            strokeDasharray="4 2.5"
            opacity="0.78"
          />

          {/* Reindeer 1 (Back) */}
          <g transform="translate(142, 34)">
            <ellipse cx="22" cy="25" rx="14" ry="7.5" fill="url(#sleighGoldRich)" />
            <path d="M31 20 L38 8 L44 10 L38 22 Z" fill="url(#sleighGoldRich)" />
            <path d="M38 8 L35 1 M38 8 L42 2 M36 4 L32 3" stroke="#fef9c3" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M12 31 L6 43 M18 31 L16 42 M28 31 L36 41 M32 30 L42 37" stroke="url(#sleighGoldRich)" strokeWidth="2.3" strokeLinecap="round" />
          </g>

          {/* Reindeer 2 (Middle) */}
          <g transform="translate(208, 25)">
            <ellipse cx="23" cy="25" rx="14.5" ry="7.8" fill="url(#sleighGoldRich)" />
            <path d="M32 20 L39 8 L45 10 L39 22 Z" fill="url(#sleighGoldRich)" />
            <path d="M39 8 L36 1 M39 8 L43 2 M37 4 L33 3" stroke="#fef9c3" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M13 31 L5 41 M19 31 L15 43 M29 31 L38 39 M33 30 L44 35" stroke="url(#sleighGoldRich)" strokeWidth="2.3" strokeLinecap="round" />
          </g>

          {/* Reindeer 3 (Lead Rudolph with glowing red nose!) */}
          <g transform="translate(278, 16)">
            <ellipse cx="24" cy="26" rx="15.5" ry="8.2" fill="url(#sleighGoldRich)" />
            <path d="M34 21 L42 8 L49 10.5 L42 23 Z" fill="url(#sleighGoldRich)" />
            {/* Majestic Antlers */}
            <path d="M42 8 L38 0 M42 8 L47 1 M40 4 L35 2.5 M45 4.5 L49 3.5" stroke="#fef9c3" strokeWidth="1.7" strokeLinecap="round" />
            {/* Glowing Red Nose */}
            <circle cx="50.5" cy="10.5" r="4.5" fill="rgba(239,68,68,0.35)" />
            <circle cx="50.5" cy="10.5" r="2.7" fill="#ef4444" />
            {/* Galloping Legs */}
            <path d="M13 32 L5 44 M20 32 L17 45 M31 32 L40 41 M35 31 L47 36" stroke="url(#sleighGoldRich)" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}
