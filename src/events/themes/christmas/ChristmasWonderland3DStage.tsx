"use client";

import { useEffect, useRef } from "react";

interface ChristmasWonderland3DStageProps {
  /** Normalized cursor offset [-1, 1] from parent card for synced 3D camera orbit */
  orbitX?: number;
  orbitY?: number;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Projected {
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface RenderItem {
  z: number;
  draw: () => void;
}

function rotatePoint(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = p.y * cosP - z1 * sinP;
  const z2 = p.y * sinP + z1 * cosP;

  return { x: x1, y: y2, z: z2 };
}

function projectPoint(
  p: Vec3,
  cx: number,
  cy: number,
  fov: number,
  camDist: number
): Projected {
  const depth = camDist + p.z;
  const scale = fov / Math.max(40, depth);
  return {
    x: cx + p.x * scale,
    y: cy + p.y * scale,
    z: p.z,
    scale,
  };
}

export default function ChristmasWonderland3DStage({
  orbitX = 0,
  orbitY = 0,
}: ChristmasWonderland3DStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbitRef = useRef({ x: orbitX, y: orbitY });

  useEffect(() => {
    orbitRef.current = { x: orbitX, y: orbitY };
  }, [orbitX, orbitY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let width = canvas.clientWidth || 240;
    let height = canvas.clientHeight || 156;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let paused = document.visibilityState === "hidden";

    const resize = () => {
      width = canvas.clientWidth || 240;
      height = canvas.clientHeight || 156;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Local snow & chimney smoke particles inside the 3D village
    const localSnow = Array.from({ length: 34 }, () => ({
      x: (Math.random() - 0.5) * 180,
      y: -70 + Math.random() * 110,
      z: (Math.random() - 0.5) * 140,
      speed: 0.25 + Math.random() * 0.4,
      r: 1.2 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    }));

    const smokePuffs = Array.from({ length: 6 }, (_, i) => ({
      t: i / 6,
    }));

    let currentYaw = 0.18;
    let currentPitch = 0.2;
    let time = 0;

    const handleVisibility = () => {
      paused = document.visibilityState === "hidden";
      if (!paused) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    const render = () => {
      if (paused) return;
      time += 0.025;

      ctx.clearRect(0, 0, width, height);

      // Smoothly follow cursor orbit + gentle idle breathing sway
      const targetYaw = orbitRef.current.x * 0.45 + Math.sin(time * 0.38) * 0.16;
      const targetPitch = 0.18 + orbitRef.current.y * 0.14;
      currentYaw += (targetYaw - currentYaw) * 0.08;
      currentPitch += (targetPitch - currentPitch) * 0.08;

      const cx = width * 0.5;
      const cy = height * 0.57;
      const fov = Math.min(width, height) * 1.75;
      const camDist = 235;

      const toScreen = (v: Vec3): Projected => {
        const r = rotatePoint(v, currentYaw, currentPitch);
        return projectPoint(r, cx, cy, fov, camDist);
      };

      const queue: RenderItem[] = [];

      const pushPolygon = (
        pts: Vec3[],
        fill: string,
        stroke?: string,
        lineWidth = 0.8
      ) => {
        const proj = pts.map(toScreen);
        const avgZ = proj.reduce((sum, p) => sum + p.z, 0) / proj.length;
        queue.push({
          z: avgZ,
          draw: () => {
            ctx.beginPath();
            ctx.moveTo(proj[0].x, proj[0].y);
            for (let i = 1; i < proj.length; i++) {
              ctx.lineTo(proj[i].x, proj[i].y);
            }
            ctx.closePath();
            ctx.fillStyle = fill;
            ctx.fill();
            if (stroke) {
              ctx.strokeStyle = stroke;
              ctx.lineWidth = lineWidth;
              ctx.stroke();
            }
          },
        });
      };

      const pushSphere = (
        center: Vec3,
        radius: number,
        highlightColor: string,
        midColor: string,
        shadowColor: string,
        glow?: string
      ) => {
        const p = toScreen(center);
        const r = radius * p.scale;
        if (r < 0.4) return;
        queue.push({
          z: p.z,
          draw: () => {
            if (glow) {
              ctx.save();
              ctx.shadowColor = glow;
              ctx.shadowBlur = r * 1.4;
            }
            const g = ctx.createRadialGradient(
              p.x - r * 0.3,
              p.y - r * 0.32,
              r * 0.08,
              p.x,
              p.y,
              r
            );
            g.addColorStop(0, highlightColor);
            g.addColorStop(0.55, midColor);
            g.addColorStop(1, shadowColor);
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
            if (glow) ctx.restore();
          },
        });
      };

      const pushBox3D = (
        origin: Vec3,
        w: number,
        h: number,
        d: number,
        colors: {
          front: string;
          back: string;
          left: string;
          right: string;
          top: string;
        },
        ribbonColor?: string
      ) => {
        const hw = w * 0.5;
        const hd = d * 0.5;
        const v = [
          { x: origin.x - hw, y: origin.y, z: origin.z + hd }, // 0 FLB
          { x: origin.x + hw, y: origin.y, z: origin.z + hd }, // 1 FRB
          { x: origin.x + hw, y: origin.y - h, z: origin.z + hd }, // 2 FRT
          { x: origin.x - hw, y: origin.y - h, z: origin.z + hd }, // 3 FLT
          { x: origin.x - hw, y: origin.y, z: origin.z - hd }, // 4 BLB
          { x: origin.x + hw, y: origin.y, z: origin.z - hd }, // 5 BRB
          { x: origin.x + hw, y: origin.y - h, z: origin.z - hd }, // 6 BRT
          { x: origin.x - hw, y: origin.y - h, z: origin.z - hd }, // 7 BLT
        ];

        const faces: { idx: [number, number, number, number]; color: string; isRibbon?: boolean }[] = [
          { idx: [0, 1, 2, 3], color: colors.front },
          { idx: [5, 4, 7, 6], color: colors.back },
          { idx: [4, 0, 3, 7], color: colors.left },
          { idx: [1, 5, 6, 2], color: colors.right },
          { idx: [3, 2, 6, 7], color: colors.top },
        ];

        for (const f of faces) {
          const pts = f.idx.map((i) => v[i]);
          const p0 = toScreen(pts[0]);
          const p1 = toScreen(pts[1]);
          const p2 = toScreen(pts[2]);
          // Backface culling in screen space
          const cross =
            (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
          if (cross < 0) {
            pushPolygon(pts, f.color, "rgba(255,255,255,0.12)", 0.6);
            if (ribbonColor) {
              // Vertical ribbon stripe down the middle of the visible face
              const midA = {
                x: (pts[0].x + pts[1].x) * 0.5,
                y: (pts[0].y + pts[1].y) * 0.5,
                z: (pts[0].z + pts[1].z) * 0.5,
              };
              const midB = {
                x: (pts[2].x + pts[3].x) * 0.5,
                y: (pts[2].y + pts[3].y) * 0.5,
                z: (pts[2].z + pts[3].z) * 0.5,
              };
              const pA = toScreen(midA);
              const pB = toScreen(midB);
              queue.push({
                z: (pA.z + pB.z) * 0.5 - 0.5,
                draw: () => {
                  ctx.beginPath();
                  ctx.moveTo(pA.x, pA.y);
                  ctx.lineTo(pB.x, pB.y);
                  ctx.strokeStyle = ribbonColor;
                  ctx.lineWidth = Math.max(1.5, w * 0.14 * pA.scale);
                  ctx.stroke();
                },
              });
            }
          }
        }
      };

      const pushPineTree3D = (base: Vec3, scaleTree: number, hasOrnaments: boolean) => {
        // Trunk
        pushBox3D(
          base,
          6 * scaleTree,
          10 * scaleTree,
          6 * scaleTree,
          {
            front: "#78350f",
            back: "#451a03",
            left: "#5c280a",
            right: "#92400e",
            top: "#78350f",
          }
        );

        const tiers = [
          { y: -9 * scaleTree, r: 21 * scaleTree, h: 20 * scaleTree },
          { y: -21 * scaleTree, r: 16 * scaleTree, h: 18 * scaleTree },
          { y: -32 * scaleTree, r: 11 * scaleTree, h: 16 * scaleTree },
        ];

        const sides = 7;
        for (let tIdx = 0; tIdx < tiers.length; tIdx++) {
          const tier = tiers[tIdx];
          const apex: Vec3 = {
            x: base.x,
            y: base.y + tier.y - tier.h,
            z: base.z,
          };
          for (let s = 0; s < sides; s++) {
            const a1 = (s / sides) * Math.PI * 2;
            const a2 = ((s + 1) / sides) * Math.PI * 2;
            const b1: Vec3 = {
              x: base.x + Math.cos(a1) * tier.r,
              y: base.y + tier.y,
              z: base.z + Math.sin(a1) * tier.r,
            };
            const b2: Vec3 = {
              x: base.x + Math.cos(a2) * tier.r,
              y: base.y + tier.y,
              z: base.z + Math.sin(a2) * tier.r,
            };

            const pApex = toScreen(apex);
            const pB1 = toScreen(b1);
            const pB2 = toScreen(b2);
            const cross =
              (pB1.x - pApex.x) * (pB2.y - pApex.y) -
              (pB1.y - pApex.y) * (pB2.x - pApex.x);
            if (cross < 0) {
              const shade = Math.cos(a1 - currentYaw) > 0 ? "#10b981" : "#047857";
              pushPolygon([apex, b1, b2], shade, "rgba(6,78,59,0.45)", 0.5);

              // Snow cap on top half of triangle
              const snow1: Vec3 = {
                x: apex.x + (b1.x - apex.x) * 0.45,
                y: apex.y + (b1.y - apex.y) * 0.45,
                z: apex.z + (b1.z - apex.z) * 0.45,
              };
              const snow2: Vec3 = {
                x: apex.x + (b2.x - apex.x) * 0.45,
                y: apex.y + (b2.y - apex.y) * 0.45,
                z: apex.z + (b2.z - apex.z) * 0.45,
              };
              pushPolygon([apex, snow1, snow2], "#f0f9ff");
            }
          }

          // Miniature glowing 3D ornaments on outer ring
          if (hasOrnaments && tIdx < 2) {
            for (let o = 0; o < 3; o++) {
              const oa = (o / 3) * Math.PI * 2 + tIdx * 1.1;
              const ox = base.x + Math.cos(oa) * (tier.r * 0.88);
              const oz = base.z + Math.sin(oa) * (tier.r * 0.88);
              const oy = base.y + tier.y - 2 * scaleTree;
              const isRed = (o + tIdx) % 2 === 0;
              pushSphere(
                { x: ox, y: oy, z: oz },
                2.2 * scaleTree,
                "#ffffff",
                isRed ? "#ef4444" : "#fbbf24",
                isRed ? "#7f1d1d" : "#92400e",
                isRed ? "rgba(239,68,68,0.65)" : "rgba(251,191,36,0.7)"
              );
            }
          }
        }

        // Golden topper star on decorated tree
        if (hasOrnaments) {
          pushSphere(
            { x: base.x, y: base.y - 51 * scaleTree, z: base.z },
            3.3 * scaleTree,
            "#fef9c3",
            "#fde047",
            "#d97706",
            "rgba(253,224,71,0.9)"
          );
        }
      };

      // 1. 3D Snow Ground Island Base
      const groundPts: Vec3[] = [];
      const groundSegs = 20;
      for (let i = 0; i < groundSegs; i++) {
        const a = (i / groundSegs) * Math.PI * 2;
        groundPts.push({
          x: Math.cos(a) * 86,
          y: 26,
          z: Math.sin(a) * 58,
        });
      }
      pushPolygon(groundPts, "#e0f2fe", "rgba(255,255,255,0.8)", 1.5);

      // Warm golden light pool on snow in front of cottage
      const glowCenter = toScreen({ x: -12, y: 25, z: 22 });
      queue.push({
        z: glowCenter.z + 2,
        draw: () => {
          const r = 34 * glowCenter.scale;
          const grad = ctx.createRadialGradient(
            glowCenter.x,
            glowCenter.y,
            0,
            glowCenter.x,
            glowCenter.y,
            r
          );
          grad.addColorStop(0, "rgba(253, 224, 71, 0.45)");
          grad.addColorStop(1, "rgba(253, 224, 71, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(glowCenter.x, glowCenter.y, r, r * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        },
      });

      // 2. Cozy 3D Snow-Capped Cottage (Left-Center)
      const cottageBase = { x: -12, y: 25, z: 0 };
      pushBox3D(cottageBase, 46, 30, 36, {
        front: "#dc2626",
        back: "#7f1d1d",
        left: "#991b1b",
        right: "#b91c1c",
        top: "#991b1b",
      });

      // Cottage Warm Glowing Windows & Door on Front Face (z = +18.3)
      const doorFace: Vec3[] = [
        { x: -6, y: 25, z: 18.4 },
        { x: 6, y: 25, z: 18.4 },
        { x: 6, y: 9, z: 18.4 },
        { x: -6, y: 9, z: 18.4 },
      ];
      const winLeft: Vec3[] = [
        { x: -29, y: 17, z: 18.4 },
        { x: -19, y: 17, z: 18.4 },
        { x: -19, y: 7, z: 18.4 },
        { x: -29, y: 7, z: 18.4 },
      ];
      const winFlicker = 0.88 + Math.sin(time * 2.4) * 0.12;
      const winColor = `rgba(253, 224, 71, ${winFlicker})`;
      const pFrontCheck0 = toScreen(doorFace[0]);
      const pFrontCheck1 = toScreen(doorFace[1]);
      const pFrontCheck2 = toScreen(doorFace[2]);
      const frontVisible =
        (pFrontCheck1.x - pFrontCheck0.x) * (pFrontCheck2.y - pFrontCheck0.y) -
          (pFrontCheck1.y - pFrontCheck0.y) * (pFrontCheck2.x - pFrontCheck0.x) <
        0;
      if (frontVisible) {
        pushPolygon(doorFace, "#fbbf24", "#fef3c7", 1.1);
        pushPolygon(winLeft, winColor, "#fef3c7", 1);
      }

      // Cottage Snow Pitched Roof
      const roofPeakF: Vec3 = { x: -12, y: -27, z: 21 };
      const roofPeakB: Vec3 = { x: -12, y: -27, z: -21 };
      const roofFL: Vec3 = { x: -39, y: -3, z: 21 };
      const roofFR: Vec3 = { x: 15, y: -3, z: 21 };
      const roofBL: Vec3 = { x: -39, y: -3, z: -21 };
      const roofBR: Vec3 = { x: 15, y: -3, z: -21 };

      pushPolygon([roofPeakF, roofFL, roofFR], "#7f1d1d", "rgba(255,255,255,0.4)");
      pushPolygon([roofPeakB, roofBR, roofBL], "#450a0a");
      pushPolygon([roofPeakF, roofPeakB, roofBL, roofFL], "#e0f2fe", "#ffffff", 1);
      pushPolygon([roofPeakF, roofFR, roofBR, roofPeakB], "#f8fafc", "#bae6fd", 1);

      // Chimney + Rising 3D Smoke Puffs
      pushBox3D(
        { x: 2, y: -15, z: -4 },
        8,
        14,
        8,
        {
          front: "#991b1b",
          back: "#450a0a",
          left: "#7f1d1d",
          right: "#b91c1c",
          top: "#ffffff",
        }
      );

      for (const puff of smokePuffs) {
        const life = (puff.t + time * 0.14) % 1;
        const py = -31 - life * 28;
        const px = 2 + Math.sin(life * 5 + time) * 4;
        const alpha = (1 - life) * 0.45;
        pushSphere(
          { x: px, y: py, z: -4 },
          2.2 + life * 3.5,
          `rgba(255,255,255,${alpha})`,
          `rgba(226,232,240,${alpha * 0.8})`,
          `rgba(148,163,184,0)`
        );
      }

      // 3. 3D Frosted Pine Trees
      pushPineTree3D({ x: -56, y: 24, z: -10 }, 0.85, false);
      pushPineTree3D({ x: 34, y: 25, z: -12 }, 1.15, true);
      pushPineTree3D({ x: 60, y: 23, z: 6 }, 0.72, false);

      // 4. Cute 3D Bobbing Snowman (Right Front)
      const bob = Math.sin(time * 2.1) * 1.4;
      const smX = 24;
      const smZ = 22;
      pushSphere(
        { x: smX, y: 17 + bob * 0.4, z: smZ },
        9.5,
        "#ffffff",
        "#e2e8f0",
        "#94a3b8"
      );
      pushSphere(
        { x: smX, y: 4 + bob * 0.8, z: smZ },
        6.8,
        "#ffffff",
        "#f1f5f9",
        "#94a3b8"
      );
      // Red scarf & Santa hat
      pushBox3D(
        { x: smX, y: 11 + bob * 0.6, z: smZ },
        11,
        3,
        11,
        {
          front: "#ef4444",
          back: "#991b1b",
          left: "#dc2626",
          right: "#dc2626",
          top: "#ef4444",
        }
      );
      pushBox3D(
        { x: smX, y: -2 + bob, z: smZ },
        9,
        6,
        9,
        {
          front: "#dc2626",
          back: "#7f1d1d",
          left: "#b91c1c",
          right: "#ef4444",
          top: "#ffffff",
        }
      );

      // 5. 3D Wrapped Gift Boxes with Gold Ribbons
      pushBox3D(
        { x: -35, y: 25, z: 24 },
        11,
        10,
        11,
        {
          front: "#ef4444",
          back: "#991b1b",
          left: "#b91c1c",
          right: "#dc2626",
          top: "#f87171",
        },
        "#fde047"
      );
      pushBox3D(
        { x: 48, y: 25, z: 20 },
        9,
        8,
        9,
        {
          front: "#10b981",
          back: "#064e3b",
          left: "#047857",
          right: "#059669",
          top: "#34d399",
        },
        "#fde047"
      );

      // 6. Local 3D Swirling Snow inside the diorama
      for (const s of localSnow) {
        s.y += s.speed;
        s.phase += 0.03;
        if (s.y > 26) {
          s.y = -72;
          s.x = (Math.random() - 0.5) * 180;
          s.z = (Math.random() - 0.5) * 140;
        }
        pushSphere(
          { x: s.x + Math.sin(s.phase) * 4, y: s.y, z: s.z },
          s.r,
          "rgba(255,255,255,0.95)",
          "rgba(224,242,254,0.75)",
          "rgba(125,211,252,0)"
        );
      }

      // Painter's algorithm sort: farthest Z first, nearest Z last
      queue.sort((a, b) => b.z - a.z);
      for (let i = 0; i < queue.length; i++) {
        queue[i].draw();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div className="relative w-[210px] h-[138px] sm:w-[248px] sm:h-[156px] shrink-0 select-none">
      {/* Warm ambient glow behind the 3D winter village */}
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-2xl bg-gradient-to-tr from-emerald-500/25 via-amber-400/20 to-sky-400/20 blur-xl pointer-events-none"
      />
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D Christmas Winter Village"
        className="relative w-full h-full block"
      />
    </div>
  );
}
