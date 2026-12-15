"use client";

import React, { useEffect, useRef, useState } from "react";
import { useCryptora } from "@/context/CryptoraContext";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  isGold: boolean;
  opacity: number;
  phase: number;
  speed: number;
}

/**
 * Interactive particle & constellation canvas paired with a top scroll-progress
 * indicator, matching the user's portfolio ambient architecture.
 */
export function MotionBackdrop() {
  const { reducedMotionActive, settings } = useCryptora();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotionActive) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLight = settings.theme === "light";
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let targetX = -9999;
    let targetY = -9999;

    const count =
      width < 480 ? 32 : width < 768 ? 50 : width < 1024 ? 72 : 95;

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      size: Math.random() * 1.6 + 0.4,
      isGold: Math.random() < 0.09,
      opacity: Math.random() * 0.45 + 0.14,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.008 + 0.003,
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const onMouseLeave = () => {
      targetX = -9999;
      targetY = -9999;
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    const draw = () => {
      mouseX += (targetX - mouseX) * 0.06;
      mouseY += (targetY - mouseY) * 0.06;
      ctx.clearRect(0, 0, width, height);

      if (targetX > 0) {
        const mg = ctx.createRadialGradient(
          mouseX,
          mouseY,
          0,
          mouseX,
          mouseY,
          300
        );
        mg.addColorStop(
          0,
          isLight ? "rgba(52, 120, 246, 0.045)" : "rgba(52, 120, 246, 0.055)"
        );
        mg.addColorStop(1, "rgba(52, 120, 246, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, 300, 0, Math.PI * 2);
        ctx.fill();
      }

      const now = Date.now() * 0.001;
      const maxDist = 110;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 115 && targetX > 0 && dist > 0.01) {
          const force = ((115 - dist) / 115) * 0.011;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
          const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
          if (spd > 1.1) {
            p.vx = (p.vx / spd) * 1.1;
            p.vy = (p.vy / spd) * 1.1;
          }
        } else {
          p.vx *= 0.998;
          p.vy *= 0.998;
        }

        const pulse = Math.sin(now * p.speed * 60 + p.phase) * 0.15 + 0.85;
        const finalOp = p.opacity * pulse * (isLight ? 0.55 : 1);

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const cx = p.x - q.x;
          const cy = p.y - q.y;
          const cd = Math.sqrt(cx * cx + cy * cy);
          if (cd < maxDist) {
            const lineOp = (1 - cd / maxDist) * (isLight ? 0.065 : 0.09);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(52, 120, 246, ${lineOp})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.isGold
          ? `rgba(198, 164, 91, ${finalOp})`
          : `rgba(100, 160, 255, ${finalOp})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [reducedMotionActive, settings.theme]);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 h-[2px] z-[60] pointer-events-none transition-[width] duration-100 ease-linear"
        style={{
          width: `${scrollPct}%`,
          background: "linear-gradient(90deg, var(--accent-blue), var(--accent-gold))",
          boxShadow: "0 0 8px rgba(52,120,246,0.45)",
        }}
      />
      {!reducedMotionActive && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 -z-10 pointer-events-none opacity-90"
        />
      )}
    </>
  );
}
