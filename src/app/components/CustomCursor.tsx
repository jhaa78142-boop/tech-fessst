import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Spark { id: number; x: number; y: number; angle: number; speed: number; }

export function CustomCursor() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);
  const [onInput, setOnInput] = useState(false);
  const [clicking, setClicking] = useState(false);
  const [trail, setTrail] = useState<{ x: number; y: number; id: number }[]>([]);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const trailId = useRef(0);
  const sparkId = useRef(0);
  const raf = useRef<number | null>(null);
  const pending = useRef<{ x: number; y: number } | null>(null);
  const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  useEffect(() => {
    if (isTouch) return;

    const onMove = (e: MouseEvent) => {
      pending.current = { x: e.clientX, y: e.clientY };
      if (raf.current) return;
      raf.current = requestAnimationFrame(() => {
        raf.current = null;
        if (!pending.current) return;
        const { x, y } = pending.current;
        setPos({ x, y });
        trailId.current = (trailId.current + 1) % 10000;
        setTrail(p => [...p.slice(-10), { x, y, id: trailId.current }]);
      });
    };

    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      setHovering(!!(t.closest('button') || t.closest('a') || t.closest('[role="button"]')));
      setOnInput(!!(t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT'));
    };

    const onDown = (e: MouseEvent) => {
      setClicking(true);
      // Spark burst
      const burst: Spark[] = Array.from({ length: 10 }, (_, i) => ({
        id: sparkId.current++,
        x: e.clientX, y: e.clientY,
        angle: (i / 10) * Math.PI * 2,
        speed: 2.5 + Math.random() * 3.5,
      }));
      setSparks(p => [...p, ...burst]);
      setTimeout(() => setSparks(p => p.filter(s => !burst.some(b => b.id === s.id))), 550);
    };

    const onUp = () => setClicking(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isTouch]);

  if (isTouch) return null;

  const color = onInput ? '#00ff88' : hovering ? '#ff00ff' : '#00f0ff';

  return (
    <>
      {/* Comet trail */}
      {trail.map((pt, i) => (
        <div key={pt.id} className="fixed pointer-events-none rounded-full"
          style={{
            left: pt.x, top: pt.y,
            width: 2 + (i / trail.length) * 4,
            height: 2 + (i / trail.length) * 4,
            background: color,
            opacity: (i / trail.length) * 0.28,
            transform: 'translate(-50%,-50%)',
            zIndex: 9993,
            transition: 'background 0.2s',
          }} />
      ))}

      {/* Click sparks */}
      <AnimatePresence>
        {sparks.map(s => (
          <motion.div key={s.id}
            className="fixed pointer-events-none rounded-full"
            style={{ zIndex: 9995, width: 5, height: 5, background: color, boxShadow: `0 0 8px ${color}` }}
            initial={{ x: s.x - 2.5, y: s.y - 2.5, opacity: 1, scale: 1 }}
            animate={{ x: s.x + Math.cos(s.angle) * s.speed * 28 - 2.5, y: s.y + Math.sin(s.angle) * s.speed * 28 - 2.5, opacity: 0, scale: 0 }}
            transition={{ duration: 0.52, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>

      {/* Outer ring — morphs to square on hover */}
      <motion.div className="fixed pointer-events-none z-[9997]"
        animate={{
          x: pos.x - 20, y: pos.y - 20,
          scale: hovering ? 2 : clicking ? 0.6 : onInput ? 0.4 : 1,
          rotate: hovering ? 45 : 0,
        }}
        transition={{ type: 'spring', stiffness: 130, damping: 18, mass: 0.25 }}>
        <div className="w-10 h-10 transition-all duration-200"
          style={{
            border: `1.5px solid ${color}`,
            boxShadow: `0 0 14px ${color}55`,
            borderRadius: hovering ? '3px' : '50%',
          }} />
      </motion.div>

      {/* Inner dot */}
      <motion.div className="fixed pointer-events-none z-[9998]"
        animate={{ x: pos.x - 4, y: pos.y - 4, scale: clicking ? 2.2 : onInput ? 0.2 : 1 }}
        transition={{ type: 'spring', stiffness: 650, damping: 28, mass: 0.06 }}>
        <div className="w-2 h-2 rounded-full transition-all duration-150"
          style={{ background: color, boxShadow: `0 0 10px ${color}, 0 0 20px ${color}66` }} />
      </motion.div>

      {/* Text-beam blink for input focus */}
      {onInput && (
        <motion.div className="fixed pointer-events-none z-[9997] rounded-full"
          style={{ left: pos.x - 1, top: pos.y - 10, width: 2, height: 20, background: '#00ff88', boxShadow: '0 0 8px #00ff88' }}
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.85, repeat: Infinity }}
        />
      )}
    </>
  );
}
