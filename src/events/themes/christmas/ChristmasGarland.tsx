"use client";

const BULBS = [
  { color: "#fde047", glow: "rgba(253, 224, 71, 0.85)", delay: "0s" },
  { color: "#ef4444", glow: "rgba(239, 68, 68, 0.85)", delay: "0.4s" },
  { color: "#34d399", glow: "rgba(52, 211, 153, 0.85)", delay: "0.8s" },
  { color: "#60a5fa", glow: "rgba(96, 165, 250, 0.85)", delay: "1.2s" },
  { color: "#f59e0b", glow: "rgba(245, 158, 11, 0.85)", delay: "1.6s" },
];

export default function ChristmasGarland() {
  const lightCount = 20;

  return (
    <div
      aria-hidden="true"
      className="fixed top-[92px] sm:top-[94px] inset-x-0 z-40 pointer-events-none select-none overflow-hidden xmas-perspective"
    >
      <div className="relative w-full h-11 sm:h-12">
        <svg
          viewBox="0 0 1440 42"
          preserveAspectRatio="none"
          className="w-full h-6 sm:h-7 block"
        >
          <defs>
            <linearGradient id="xmasPineGarland" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="50%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L1440,0 L1440,8 Q1350,24 1260,8 Q1170,24 1080,8 Q990,24 900,8 Q810,24 720,8 Q630,24 540,8 Q450,24 360,8 Q270,24 180,8 Q90,24 0,8 Z"
            fill="url(#xmasPineGarland)"
            opacity="0.84"
          />
          <path
            d="M0,8 Q90,24 180,8 Q270,24 360,8 Q450,24 540,8 Q630,24 720,8 Q810,24 900,8 Q990,24 1080,8 Q1170,24 1260,8 Q1350,24 1440,8"
            fill="none"
            stroke="rgba(224, 242, 254, 0.7)"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        </svg>

        <div className="absolute top-1.5 sm:top-2 inset-x-2 sm:inset-x-6 flex items-start justify-between">
          {Array.from({ length: lightCount }).map((_, idx) => {
            const bulb = BULBS[idx % BULBS.length];
            const isHiddenOnMobile = idx % 2 === 1;
            const hasHangingOrnament =
              idx === 2 || idx === 7 || idx === 12 || idx === 17;
            const hasRotatingSnowflake = idx === 4 || idx === 10 || idx === 15;

            return (
              <div
                key={idx}
                className={`flex flex-col items-center ${isHiddenOnMobile ? "hidden sm:flex" : "flex"
                  }`}
                style={{
                  transform: `translateY(${idx % 2 === 0 ? "2px" : "6px"})`,
                }}
              >
                <span className="w-1.5 h-1.5 rounded-t-xs bg-slate-800 border border-slate-600/70" />
                <span
                  className="xmas-bulb relative w-2.5 h-3.5 sm:w-3 sm:h-4 rounded-full"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, #ffffff 0%, ${bulb.color} 45%, rgba(0,0,0,0.35) 100%)`,
                    boxShadow: `0 0 10px ${bulb.glow}, 0 0 18px ${bulb.glow}`,
                    animationDelay: bulb.delay,
                  }}
                />

                {hasHangingOrnament && (
                  <div
                    className="xmas-ornament-swing hidden md:flex flex-col items-center -mt-0.5"
                    style={{ animationDelay: `${idx * 0.3}s` }}
                  >
                    <span className="w-[1px] h-2.5 bg-amber-300/70" />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40 shadow-md"
                      style={{
                        background:
                          idx % 2 === 0
                            ? "radial-gradient(circle at 32% 30%, #fca5a5 0%, #dc2626 55%, #7f1d1d 100%)"
                            : "radial-gradient(circle at 32% 30%, #fef08a 0%, #d97706 55%, #78350f 100%)",
                      }}
                    />
                  </div>
                )}

                {hasRotatingSnowflake && (
                  <div className="hidden lg:flex flex-col items-center -mt-0.5">
                    <span className="w-[1px] h-2 bg-sky-200/70" />
                    <span
                      className="xmas-3d-spin text-sky-100 text-[13px] leading-none drop-shadow-[0_0_6px_rgba(125,211,252,0.95)]"
                      style={{ animationDelay: `${idx * 0.45}s` }}
                    >
                      ❄
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
