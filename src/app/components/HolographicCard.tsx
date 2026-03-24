import { motion } from 'motion/react';
import { ReactNode, useRef, useState } from 'react';

interface HolographicCardProps {
  children: ReactNode;
  className?: string;
}

const IS_MOBILE =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

export function HolographicCard({ children, className = '' }: HolographicCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });

  // On mobile: skip all tilt/specular logic — just render children
  if (IS_MOBILE) {
    return <div className={className}>{children}</div>;
  }

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setMouse({ x: nx, y: ny });
    setTilt({ x: ((ny - 0.5) / 0.5) * -10, y: ((nx - 0.5) / 0.5) * 10 });
  };

  const onLeave = () => { setTilt({ x: 0, y: 0 }); setMouse({ x: 0.5, y: 0.5 }); };

  const specularAngle = Math.atan2(mouse.y - 0.5, mouse.x - 0.5) * (180 / Math.PI) + 90;
  const specularIntensity = Math.hypot(mouse.x - 0.5, mouse.y - 0.5) * 2;

  return (
    <div style={{ perspective: '900px' }} className={className}>
      <motion.div
        ref={cardRef}
        className="relative w-full h-full"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {children}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]"
          style={{
            background: `linear-gradient(${specularAngle}deg,
              transparent 20%,
              rgba(0,240,255,${0.05 + specularIntensity * 0.07}) 45%,
              rgba(255,0,255,${0.04 + specularIntensity * 0.06}) 55%,
              rgba(112,0,255,${0.05 + specularIntensity * 0.05}) 65%,
              transparent 80%)`,
            transition: 'background 0.08s linear',
            borderRadius: 'inherit',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none rounded-[inherit]"
          style={{
            boxShadow: `inset ${tilt.y * 0.5}px ${tilt.x * -0.5}px 20px rgba(0,240,255,${Math.abs(tilt.y) * 0.008})`,
            borderRadius: 'inherit',
          }}
        />
      </motion.div>
    </div>
  );
}
