import { motion } from "motion/react";
import { ReactNode } from "react";

const IS_MOBILE =
  typeof window !== "undefined" &&
  (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768);

export function PageTransition({ children }: { children: ReactNode }) {
  if (IS_MOBILE) {
    // Mobile: simple, fast fade — no blur, no scale, no clip-path
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.02, filter: "blur(8px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.99, filter: "blur(4px)" }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Iris warp — desktop only */}
      <motion.div
        className="fixed inset-0 z-[9990] pointer-events-none"
        initial={{ clipPath: "inset(50% 50% 50% 50% round 4px)", opacity: 1 }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)", opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
        style={{
          background:
            "linear-gradient(135deg, rgba(0,240,255,0.06) 0%, rgba(112,0,255,0.08) 50%, rgba(255,0,255,0.06) 100%)",
        }}
      />
      {children}
    </motion.div>
  );
}
