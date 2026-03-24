import { useEffect, useRef } from 'react';

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  radius: number;
  color: string;
  alpha: number;
}

interface Ripple {
  x: number; y: number;
  r: number; maxR: number;
  alpha: number; color: string;
}

const isMobile = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId: number;
    const mobile = isMobile();

    // Mobile: far fewer particles, no connections, lower fps
    const COUNT = mobile ? 25 : 80;
    const CONN_DIST = mobile ? 0 : 130; // skip all connections on mobile
    const TARGET_FPS = mobile ? 30 : 60;
    const INTERVAL = 1000 / TARGET_FPS;
    let lastTime = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const colors = ['#00f0ff', '#ff00ff', '#7000ff', '#00ff88'];
    const mouse = { x: -9999, y: -9999 };
    const ripples: Ripple[] = [];

    const particles: Particle[] = Array.from({ length: COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * (mobile ? 0.25 : 0.4),
      vy: (Math.random() - 0.5) * (mobile ? 0.25 : 0.4),
      radius: Math.random() * 1.2 + 0.6,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.35 + 0.12,
    }));

    const onMove = (e: MouseEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };

    const onClick = (e: MouseEvent) => {
      if (mobile) return; // skip ripples on mobile
      const color = colors[Math.floor(Math.random() * colors.length)];
      ripples.push({ x: e.clientX, y: e.clientY, r: 0, maxR: 100, alpha: 0.5, color });
      for (const p of particles) {
        const dx = p.x - e.clientX, dy = p.y - e.clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 && dist > 0) {
          const force = (120 - dist) / 120;
          p.vx += (dx / dist) * force * 2.5;
          p.vy += (dy / dist) * force * 2.5;
        }
      }
    };

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 200); };

    if (!mobile) window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const animate = (timestamp: number) => {
      rafId = requestAnimationFrame(animate);

      // FPS throttle on mobile
      if (mobile && timestamp - lastTime < INTERVAL) return;
      lastTime = timestamp;

      ctx.fillStyle = 'rgba(10,10,15,0.13)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Ripples (desktop only)
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 3; rp.alpha -= 0.016;
        if (rp.alpha <= 0 || rp.r > rp.maxR) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Mouse repulsion (desktop only)
        if (!mobile) {
          const mdx = mouse.x - p.x, mdy = mouse.y - p.y;
          const md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 100 && md > 0) {
            const f = (100 - md) / 100;
            p.vx -= (mdx / md) * f * 0.06;
            p.vy -= (mdy / md) * f * 0.06;
          }
        }

        p.vx *= 0.99; p.vy *= 0.99;
        const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        const maxSpd = mobile ? 2 : 4;
        if (spd > maxSpd) { p.vx = (p.vx / spd) * maxSpd; p.vy = (p.vy / spd) * maxSpd; }

        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();

        // Connections — desktop only, capped at 4 per particle
        if (!mobile && CONN_DIST > 0) {
          let conns = 0;
          for (let j = i + 1; j < particles.length && conns < 4; j++) {
            const o = particles[j];
            const dx = p.x - o.x, dy = p.y - o.y;
            if (Math.abs(dx) > CONN_DIST || Math.abs(dy) > CONN_DIST) continue;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < CONN_DIST) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y); ctx.lineTo(o.x, o.y);
              ctx.strokeStyle = p.color;
              ctx.globalAlpha = (1 - dist / CONN_DIST) * 0.15;
              ctx.lineWidth = 0.5;
              ctx.stroke();
              conns++;
            }
          }
        }
      }

      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      if (!mobile) window.removeEventListener('mousemove', onMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.4 }}
      aria-hidden="true"
    />
  );
}
