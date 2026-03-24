import { useRef, useState, ReactNode } from 'react';
import { motion } from 'motion/react';

interface MagneticButtonProps {
  children: ReactNode;
  strength?: number;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

export function MagneticButton({ children, strength = 0.35, className, style, onClick }: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [xy, setXY] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  // On mobile: just render children with no magnetic effect
  if (IS_MOBILE) {
    return (
      <div className={className} style={style} onClick={onClick}>
        {children}
      </div>
    );
  }

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setXY({ x: (e.clientX - cx) * strength, y: (e.clientY - cy) * strength });
  };

  const onLeave = () => { setXY({ x: 0, y: 0 }); setActive(false); };
  const onEnter = () => setActive(true);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      animate={{ x: xy.x, y: xy.y, scale: active ? 1.04 : 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22, mass: 0.5 }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onMouseEnter={onEnter}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
