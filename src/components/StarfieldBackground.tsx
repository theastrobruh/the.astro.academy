import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vx: number;
  vy: number;
  tint: string;
}

export function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const pointer = { x: width * 0.5, y: height * 0.35 };
    const tints = ['255, 255, 255', '0, 240, 255', '255, 0, 122', '167, 139, 250'];

    const starCount = Math.min(95, Math.floor((width * height) / 16000));
    const stars: Star[] = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.35 + 0.35,
      alpha: Math.random() * 0.55 + 0.15,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.14,
      tint: i % 9 === 0 ? tints[1] : i % 13 === 0 ? tints[2] : i % 7 === 0 ? tints[3] : tints[0],
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handlePointerMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handlePointerMove, { passive: true });

    let rafId = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric radial nebula wash following pointer gently
      const grad = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        Math.max(width, height) * 0.45
      );
      grad.addColorStop(0, 'rgba(0, 240, 255, 0.045)');
      grad.addColorStop(0.45, 'rgba(255, 0, 122, 0.025)');
      grad.addColorStop(1, 'rgba(5, 5, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (const s of stars) {
        if (!prefersReduced) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
          if (s.y < 0) s.y = height;
          if (s.y > height) s.y = 0;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.tint}, ${s.alpha})`;
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handlePointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div
        className="absolute -top-40 left-1/4 w-[620px] h-[620px] rounded-full opacity-25 blur-[130px]"
        style={{ background: 'radial-gradient(circle, rgba(255,0,122,0.35) 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/3 -right-28 w-[560px] h-[560px] rounded-full opacity-25 blur-[130px]"
        style={{ background: 'radial-gradient(circle, rgba(0,240,255,0.3) 0%, transparent 70%)' }}
      />
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
