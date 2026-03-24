import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const SECTIONS = [
  { id: 'hero',      label: 'HOME' },
  { id: 'stats',     label: 'STATS' },
  { id: 'featured',  label: 'EVENTS' },
  { id: 'why',       label: 'WHY US' },
  { id: 'speakers',  label: 'SPEAKERS' },
  { id: 'sponsors',  label: 'SPONSORS' },
  { id: 'voices',    label: 'VOICES' },
  { id: 'faq',       label: 'FAQ' },
  { id: 'cta',       label: 'REGISTER' },
];

export function ScrollSectionIndicator() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const obs = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    obs.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = SECTIONS.findIndex(s => s.id === entry.target.id);
            if (idx !== -1) setActive(idx);
          }
        }
      },
      { threshold: 0.35, rootMargin: '-10% 0px -10% 0px' }
    );

    SECTIONS.forEach(s => {
      const el = document.getElementById(s.id);
      if (el) obs.current?.observe(el);
    });

    return () => obs.current?.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="fixed right-4 top-1/2 -translate-y-1/2 z-[200] hidden lg:flex flex-col gap-3 items-end"
      role="navigation"
      aria-label="Section navigation"
    >
      {SECTIONS.map((s, i) => (
        <div key={s.id} className="flex items-center gap-2 group"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}>

          {/* Label — slides in on hover */}
          <AnimatePresence>
            {hovered === i && (
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.18 }}
                className="text-[9px] font-bold tracking-[0.25em] text-gray-400"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                {s.label}
              </motion.span>
            )}
          </AnimatePresence>

          {/* Dot */}
          <motion.button
            onClick={() => scrollTo(s.id)}
            aria-label={`Jump to ${s.label}`}
            className="relative flex items-center justify-center"
            animate={{ scale: active === i ? 1 : 0.75 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            <motion.div
              className="rounded-full"
              animate={{
                width: active === i ? 10 : 6,
                height: active === i ? 10 : 6,
                background: active === i ? '#00f0ff' : 'rgba(255,255,255,0.2)',
                boxShadow: active === i ? '0 0 8px #00f0ff, 0 0 16px rgba(0,240,255,0.4)' : 'none',
              }}
              transition={{ duration: 0.25 }}
            />
            {active === i && (
              <motion.div
                className="absolute rounded-full"
                initial={{ scale: 1, opacity: 0.6 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{ width: 10, height: 10, border: '1px solid rgba(0,240,255,0.5)' }}
              />
            )}
          </motion.button>
        </div>
      ))}
    </div>
  );
}
