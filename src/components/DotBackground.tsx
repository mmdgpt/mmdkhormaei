import { useEffect, useRef } from 'react';

interface DotBackgroundProps {
  isDark: boolean;
}

export function DotBackground({ isDark }: DotBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const spacing = 35;
    const radius = 2;
    const minAlpha = isDark ? 0.1 : 0.16;
    const maxAlpha = isDark ? 0.42 : 0.48;
    const areaOfEffect = 68;
    const fadeRate = 0.018;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots: { x: number; y: number; alpha: number }[] = [];
    let rafId = 0;

    const rebuild = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      for (let x = spacing / 2; x < width; x += spacing) {
        for (let y = spacing / 2; y < height; y += spacing) {
          dots.push({ x, y, alpha: minAlpha });
        }
      }
    };

    const mouse = { x: -9999, y: -9999 };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dotRgb = isDark ? '180, 180, 180' : '90, 90, 90';

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        if (!prefersReduced) {
          const dist = Math.hypot(dot.x - mouse.x, dot.y - mouse.y);
          if (dist < areaOfEffect) {
            const target = maxAlpha - (dist / areaOfEffect) * (maxAlpha - minAlpha) * 0.45;
            if (target > dot.alpha) dot.alpha = target;
          } else if (dot.alpha > minAlpha) {
            dot.alpha = Math.max(minAlpha, dot.alpha - fadeRate);
          }
        }
        ctx.fillStyle = `rgba(${dotRgb}, ${dot.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rebuild();
    draw();

    window.addEventListener('resize', rebuild);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('resize', rebuild);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
