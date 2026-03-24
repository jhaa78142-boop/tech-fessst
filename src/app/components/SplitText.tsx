import { motion } from 'motion/react';
import { useRef, useState, useEffect } from 'react';

interface SplitTextProps {
  children: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  staggerDelay?: number;   // delay between each word (default 0.06s)
  once?: boolean;
}

/**
 * Splits text into words and reveals each one with a staggered
 * slide-up + fade animation when the element enters the viewport.
 * Works as a drop-in replacement for plain text headings.
 */
export function SplitText({
  children,
  className = '',
  as = 'h2',
  staggerDelay = 0.06,
  once = true,
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const words = children.split(' ');
  const Tag = as as any;

  return (
    <Tag ref={ref} className={`${className} overflow-visible`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em]">
          <motion.span
            className="inline-block"
            initial={{ y: '100%', opacity: 0 }}
            animate={visible ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
            transition={{
              delay: i * staggerDelay,
              duration: 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
