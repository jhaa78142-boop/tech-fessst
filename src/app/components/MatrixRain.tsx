import { useEffect, useRef } from 'react';

const isMobile = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Skip MatrixRain entirely on mobile — it's invisible at 0.12 opacity
    // and costs ~4ms/frame of GPU time on low-end phones
    if (isMobile()) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number;
    const FONT_SIZE = 14;
    const CHARS = 'テクフェスト01アイウエオ0123456789ABCDEF▲◆';

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const columns = () => Math.floor(canvas.width / FONT_SIZE);
    let drops: number[] = Array.from({ length: columns() }, () => Math.random() * -(canvas.height / FONT_SIZE));

    let resizeTimer: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        drops = Array.from({ length: columns() }, () => Math.random() * -(canvas.height / FONT_SIZE));
      }, 200);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    let lastTime = 0;
    const FPS = 18; // slightly lower than before
    const INTERVAL = 1000 / FPS;

    const draw = (timestamp: number) => {
      rafId = requestAnimationFrame(draw);
      if (timestamp - lastTime < INTERVAL) return;
      lastTime = timestamp;

      ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${FONT_SIZE}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];
        const y = drops[i] * FONT_SIZE;
        const alpha = Math.random() * 0.4 + 0.1;

        if (drops[i] > 0) {
          ctx.fillStyle = `rgba(200, 255, 255, ${alpha * 1.4})`;
          ctx.fillText(char, i * FONT_SIZE, y);
        }
        ctx.fillStyle = `rgba(0, 240, 255, ${alpha * 0.5})`;
        ctx.fillText(char, i * FONT_SIZE, y - FONT_SIZE);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = -Math.floor(Math.random() * 20);
        }
        drops[i] += 0.5;
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.12 }}
      aria-hidden="true"
    />
  );
}
