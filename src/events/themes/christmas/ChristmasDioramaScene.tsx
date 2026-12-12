"use client";

/**
 * Custom 3D-shaded Winter Wonderland Diorama SVG inspired by cozy snowy villages,
 * frosted pine trees, warm cottage windows, snowmen, and festive ornaments.
 */
export default function ChristmasDioramaScene() {
  return (
    <div className="relative flex items-center justify-center select-none shrink-0 xmas-preserve-3d">
      {/* Ambient emerald/gold aura behind diorama */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-emerald-500/20 via-amber-400/15 to-red-500/15 blur-xl pointer-events-none" />

      <div
        className="relative w-[132px] h-[94px] sm:w-[164px] sm:h-[110px] xmas-preserve-3d"
        style={{ transform: "translateZ(24px)" }}
      >
        <svg
          viewBox="0 0 220 140"
          className="w-full h-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* 3D Pine Tree Gradient */}
            <linearGradient id="pineGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="55%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
            {/* Cottage Red Wall */}
            <linearGradient id="cottageWall" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
            {/* Snow Roof & Ground */}
            <linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
            {/* 3D Red Bauble */}
            <radialGradient id="baubleRed" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#fecaca" />
              <stop offset="45%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
            {/* 3D Gold Bauble */}
            <radialGradient id="baubleGold" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" />
            </radialGradient>
            {/* Snowman 3D Shading */}
            <radialGradient id="snowmanBody" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </radialGradient>
          </defs>

          {/* Twinkling Golden Stars */}
          <circle cx="24" cy="22" r="2.2" fill="#fde047" opacity="0.9" />
          <circle cx="66" cy="14" r="1.6" fill="#fef08a" opacity="0.8" />
          <circle cx="152" cy="18" r="2.4" fill="#fde047" opacity="0.95" />
          <circle cx="195" cy="28" r="1.8" fill="#bae6fd" opacity="0.85" />

          {/* Back Frosted Pine Trees */}
          <g>
            <polygon points="36,34 14,92 58,92" fill="url(#pineGrad)" />
            <polygon points="36,34 25,58 47,58" fill="url(#snowGrad)" />
            <polygon points="184,30 158,94 210,94" fill="url(#pineGrad)" />
            <polygon points="184,30 171,56 197,56" fill="url(#snowGrad)" />
          </g>

          {/* Cozy Snow-Capped Cottage (Screenshot 1 inspiration) */}
          <g>
            {/* Chimney */}
            <rect x="115" y="34" width="11" height="22" rx="2" fill="#991b1b" />
            <ellipse cx="120.5" cy="34" rx="7" ry="3" fill="#ffffff" />

            {/* Cottage Main Body */}
            <rect x="64" y="64" width="70" height="44" rx="4" fill="url(#cottageWall)" />
            {/* Side Wing */}
            <rect x="122" y="72" width="28" height="36" rx="3" fill="#991b1b" />

            {/* Warm Glowing Windows */}
            <g className="xmas-window-glow">
              <rect x="74" y="76" width="16" height="16" rx="3" fill="#fde047" stroke="#fef3c7" strokeWidth="1.5" />
              <line x1="82" y1="76" x2="82" y2="92" stroke="#92400e" strokeWidth="1.5" />
              <line x1="74" y1="84" x2="90" y2="84" stroke="#92400e" strokeWidth="1.5" />

              <rect x="100" y="76" width="16" height="26" rx="8" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.5" />
              <rect x="130" y="80" width="12" height="14" rx="2" fill="#fde047" stroke="#fef3c7" strokeWidth="1.2" />
            </g>

            {/* Thick Snow-Draped Roof */}
            <path
              d="M54 68 L99 34 L144 68"
              stroke="#7f1d1d"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M53 66 Q76 47 99 32 Q122 47 146 66 C140 72, 130 68, 123 72 C114 67, 106 72, 99 68 C90 72, 82 67, 74 72 C66 67, 58 72, 53 66 Z"
              fill="url(#snowGrad)"
            />
          </g>

          {/* Foreground Snowman (Screenshot 2 inspiration) */}
          <g className="xmas-float-3d">
            {/* Bottom & Head */}
            <circle cx="164" cy="94" r="14" fill="url(#snowmanBody)" />
            <circle cx="164" cy="74" r="10" fill="url(#snowmanBody)" />
            {/* Red Scarf */}
            <rect x="155" y="81" width="18" height="4.5" rx="2.2" fill="#dc2626" />
            <rect x="167" y="83" width="4" height="10" rx="1.5" fill="#b91c1c" />
            {/* Santa Hat */}
            <path d="M155 66 L165 53 L174 66 Z" fill="#dc2626" />
            <rect x="154" y="64" width="21" height="4" rx="2" fill="#ffffff" />
            <circle cx="165" cy="52" r="2.8" fill="#ffffff" />
            {/* Eyes & Carrot Nose */}
            <circle cx="161" cy="72" r="1.2" fill="#0f172a" />
            <circle cx="167" cy="72" r="1.2" fill="#0f172a" />
            <polygon points="164,74 171,75.5 164,77" fill="#f97316" />
          </g>

          {/* 3D Gift Boxes & Glossy Ornaments */}
          <g>
            {/* Red Gift */}
            <rect x="36" y="92" width="18" height="16" rx="2.5" fill="#dc2626" />
            <rect x="43" y="92" width="4" height="16" fill="#fde047" />
            <rect x="36" y="98" width="18" height="4" fill="#fde047" />

            {/* Emerald Gift */}
            <rect x="52" y="97" width="14" height="12" rx="2" fill="#059669" />
            <rect x="57.5" y="97" width="3" height="12" fill="#f87171" />

            {/* 3D Baubles */}
            <circle cx="24" cy="103" r="6.5" fill="url(#baubleRed)" />
            <circle cx="192" cy="102" r="7" fill="url(#baubleGold)" />
          </g>

          {/* Thick Snow-Covered Ledge (Screenshot 1 Diorama Base) */}
          <path
            d="M8 108 Q36 101 66 107 Q102 100 138 107 Q174 101 212 108 L212 121 C194 128, 178 118, 162 124 C144 129, 126 118, 108 124 C88 130, 70 119, 52 124 C34 128, 18 119, 8 122 Z"
            fill="url(#snowGrad)"
          />
        </svg>
      </div>
    </div>
  );
}
