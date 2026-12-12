"use client";

import { useEffect, useRef } from "react";

interface Snowfall3DCanvasProps {
  density?: "light" | "balanced" | "rich";
}

interface Snowflake3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  vRotX: number;
  vRotY: number;
  vRotZ: number;
  swayPhase: number;
  swaySpeed: number;
  kind: "crystal" | "bokeh" | "stardust";
  alpha: number;
}

const FOCAL_LENGTH = 360;

function createFlake(
  width: number,
  height: number,
  randomY: boolean
): Snowflake3D {
  const isMobile = width < 768;
  const z = isMobile
    ? 40 + Math.random() * 340
    : 40 + Math.random() * 480;
  const roll = Math.random();
  const kind: Snowflake3D["kind"] =
    roll < 0.3 ? "crystal" : roll < 0.42 ? "stardust" : "bokeh";

  return {
    x: (Math.random() - 0.5) * width * 1.4,
    y: randomY
      ? (Math.random() - 0.5) * height * 1.3
      : -height * 0.65 - Math.random() * 120,
    z,
    vx: (Math.random() - 0.5) * 0.25,
    vy: 0.65 + Math.random() * 1.15,
    vz: (Math.random() - 0.5) * 0.18,
    radius:
      kind === "crystal"
        ? 4.6 + Math.random() * 3.8
        : kind === "stardust"
          ? 2.9 + Math.random() * 2.4
          : 2.5 + Math.random() * 3.4,
    rotX: Math.random() * Math.PI * 2,
    rotY: Math.random() * Math.PI * 2,
    rotZ: Math.random() * Math.PI * 2,
    vRotX: (Math.random() - 0.5) * 0.025,
    vRotY: (Math.random() - 0.5) * 0.03,
    vRotZ: (Math.random() - 0.5) * 0.02,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.008 + Math.random() * 0.015,
    kind,
    alpha:
      kind === "stardust"
        ? 0.72 + Math.random() * 0.28
        : 0.55 + Math.random() * 0.4,
  };
}

function drawCrystalArms(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size);
    ctx.moveTo(0, -size * 0.55);
    ctx.lineTo(-size * 0.28, -size * 0.78);
    ctx.moveTo(0, -size * 0.55);
    ctx.lineTo(size * 0.28, -size * 0.78);
  }
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  size: number,
  tiltX: number,
  tiltY: number,
  rotZ: number,
  opacity: number
) {
  const scaleX = Math.max(0.24, Math.abs(Math.cos(tiltY)));
  const scaleY = Math.max(0.24, Math.abs(Math.cos(tiltX)));

  ctx.save();
  ctx.rotate(rotZ);
  ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = opacity;
  ctx.lineCap = "round";

  // Fast dual-pass outline (no expensive shadowBlur) so crystals stay visible on both dark & white sections
  drawCrystalArms(ctx, size);
  ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
  ctx.lineWidth = Math.max(1.8, size * 0.26);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
  ctx.lineWidth = Math.max(1, size * 0.14);
  ctx.stroke();

  ctx.restore();
}

function drawGoldSparkle(
  ctx: CanvasRenderingContext2D,
  size: number,
  rotZ: number,
  opacity: number
) {
  ctx.save();
  ctx.rotate(rotZ);
  ctx.globalAlpha = opacity;

  // Soft golden aura
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.9);
  halo.addColorStop(0, "rgba(253, 224, 71, 0.55)");
  halo.addColorStop(1, "rgba(251, 191, 36, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const outerX = Math.cos(angle) * size * 1.45;
    const outerY = Math.sin(angle) * size * 1.45;
    const innerX = Math.cos(angle + Math.PI / 4) * size * 0.35;
    const innerY = Math.sin(angle + Math.PI / 4) * size * 0.35;
    if (i === 0) ctx.moveTo(outerX, outerY);
    else ctx.lineTo(outerX, outerY);
    ctx.lineTo(innerX, innerY);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export default function Snowfall3DCanvas({
  density = "balanced",
}: Snowfall3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let targetWind = 0;
    let currentWind = 0;
    let paused = document.visibilityState === "hidden";

    const getFlakeCount = () => {
      const isMobile = window.innerWidth < 768;
      const base =
        density === "light" ? 42 : density === "rich" ? 105 : 76;
      return isMobile ? Math.round(base * 0.65) : base;
    };

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const speedFactor = reducedMotion ? 0.6 : 1;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const flakes: Snowflake3D[] = Array.from({ length: getFlakeCount() }, () =>
      createFlake(width, height, true)
    );

    const handlePointerMove = (e: PointerEvent) => {
      const normX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetWind = normX * 0.75;
    };

    const handleVisibilityChange = () => {
      paused = document.visibilityState === "hidden";
      if (!paused) {
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const render = () => {
      if (paused) return;

      ctx.clearRect(0, 0, width, height);
      currentWind += (targetWind - currentWind) * 0.03;

      const halfW = width * 0.5;
      const halfH = height * 0.5;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swayPhase += f.swaySpeed * speedFactor;
        f.x +=
          (f.vx + Math.sin(f.swayPhase) * 0.45 + currentWind * (320 / f.z)) *
          speedFactor;
        f.y += f.vy * (0.7 + 180 / f.z) * speedFactor;
        f.z += f.vz * speedFactor;
        f.rotX += f.vRotX * speedFactor;
        f.rotY += f.vRotY * speedFactor;
        f.rotZ += f.vRotZ * speedFactor;

        if (f.z < 35) f.z = 500;
        if (f.z > 520) f.z = 45;

        const perspective = FOCAL_LENGTH / (FOCAL_LENGTH + f.z);
        const screenX = halfW + f.x * perspective;
        const screenY = halfH + f.y * perspective;
        const projectedRadius = f.radius * perspective * 1.45;

        if (
          screenY > height + 30 ||
          screenX < -60 ||
          screenX > width + 60
        ) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }

        if (screenY < -40) continue;

        const depthFade = Math.min(1, Math.max(0.22, 1.15 - f.z / 540));
        const opacity = f.alpha * depthFade;

        if (f.kind === "stardust" && projectedRadius > 1.8) {
          ctx.save();
          ctx.translate(screenX, screenY);
          drawGoldSparkle(
            ctx,
            projectedRadius,
            f.rotZ,
            opacity * (0.65 + 0.35 * Math.sin(f.swayPhase * 2))
          );
          ctx.restore();
        } else if (f.kind === "crystal" && projectedRadius > 2.4) {
          ctx.save();
          ctx.translate(screenX, screenY);
          drawCrystal(
            ctx,
            projectedRadius * 1.4,
            f.rotX,
            f.rotY,
            f.rotZ,
            opacity
          );
          ctx.restore();
        } else {
          const grad = ctx.createRadialGradient(
            screenX - projectedRadius * 0.25,
            screenY - projectedRadius * 0.25,
            0,
            screenX,
            screenY,
            projectedRadius
          );
          grad.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
          grad.addColorStop(0.65, `rgba(224, 242, 254, ${opacity * 0.88})`);
          grad.addColorStop(1, `rgba(125, 211, 252, 0)`);

          ctx.beginPath();
          ctx.arc(screenX, screenY, projectedRadius, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none select-none"
    />
  );
}
