import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

interface GlitchTextProps {
  children: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

export function GlitchText({ children, className = '', as = 'span' }: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const glitchRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // On mobile: glitch far less often (every 8-12s instead of 3-5s)
    // saves CPU from running animation frames
    const MIN_DELAY = IS_MOBILE ? 8000 : 3000;
    const EXTRA = IS_MOBILE ? 4000 : 2500;

    const schedule = () => {
      timerRef.current = setTimeout(() => {
        setIsGlitching(true);
        glitchRef.current = setTimeout(() => {
          setIsGlitching(false);
          schedule();
        }, IS_MOBILE ? 120 : 180);
      }, MIN_DELAY + Math.random() * EXTRA);
    };

    schedule();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (glitchRef.current) clearTimeout(glitchRef.current);
    };
  }, []);

  const Component = motion[as] as any;

  return (
    <Component
      className={`relative inline-block ${className}`}
      style={{ fontFamily: 'Orbitron, sans-serif' }}
    >
      <span className="relative z-10">{children}</span>

      {isGlitching && (
        <>
          <motion.span
            className="absolute inset-0 text-[#00f0ff] pointer-events-none"
            animate={{ x: [0, -3, 2, -2, 1, 0], opacity: [0, 1, 0.8, 1, 0] }}
            transition={{ duration: 0.18 }}
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 45%)', fontFamily: 'Orbitron, sans-serif' }}
            aria-hidden="true"
          >
            {children}
          </motion.span>
          <motion.span
            className="absolute inset-0 text-[#ff00ff] pointer-events-none"
            animate={{ x: [0, 3, -2, 2, -1, 0], opacity: [0, 1, 0.8, 1, 0] }}
            transition={{ duration: 0.18 }}
            style={{ clipPath: 'polygon(0 55%, 100% 55%, 100% 100%, 0 100%)', fontFamily: 'Orbitron, sans-serif' }}
            aria-hidden="true"
          >
            {children}
          </motion.span>
        </>
      )}
    </Component>
  );
}
