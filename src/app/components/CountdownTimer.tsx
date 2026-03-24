import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calculateTimeLeft(): TimeLeft {
  const target = new Date("2026-12-22T09:00:00").getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

function FlipDigit({ value, label, color }: { value: number; label: string; color: string }) {
  const [prev, setPrev] = useState(value);
  const [flipping, setFlipping] = useState(false);
  const display = String(value).padStart(2, "0");

  useEffect(() => {
    if (value !== prev) {
      setFlipping(true);
      const t = setTimeout(() => { setPrev(value); setFlipping(false); }, 300);
      return () => clearTimeout(t);
    }
  }, [value, prev]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative w-16 h-16 md:w-20 md:h-20 rounded-xl flex items-center justify-center overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${color}20, ${color}10)`,
          border: `1px solid ${color}40`,
          boxShadow: `0 0 20px ${color}20`,
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-1/2 flex items-end justify-center pb-0.5"
          style={{ background: `linear-gradient(180deg, ${color}15, ${color}05)` }}
        >
          <AnimatePresence mode="popLayout">
            <motion.span
              key={display}
              initial={{ y: flipping ? -20 : 0, opacity: flipping ? 0 : 1 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="text-2xl md:text-3xl font-black"
              style={{ fontFamily: "Orbitron, sans-serif", color }}
            >
              {display}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="absolute inset-x-0 h-px" style={{ top: "50%", background: `${color}60` }} />

        <div
          className="absolute inset-x-0 bottom-0 h-1/2 flex items-start justify-center pt-0.5 overflow-hidden"
          style={{ background: `linear-gradient(0deg, ${color}15, ${color}05)` }}
        >
          <span
            className="text-2xl md:text-3xl font-black"
            style={{ fontFamily: "Orbitron, sans-serif", color, opacity: 0.7 }}
          >
            {display}
          </span>
        </div>

        <div className="absolute top-1 left-1 w-2 h-2 border-t border-l" style={{ borderColor: color }} />
        <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r" style={{ borderColor: color }} />
      </div>
      <span className="text-[9px] tracking-[0.2em] text-gray-400" style={{ fontFamily: "Orbitron, sans-serif" }}>
        {label}
      </span>
    </div>
  );
}

export function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    if (timeLeft.expired) return;
    const id = setInterval(() => {
      const t = calculateTimeLeft();
      setTimeLeft(t);
      if (t.expired) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [timeLeft.expired]);

  const units = [
    { value: timeLeft.days, label: "DAYS", color: "#00f0ff" },
    { value: timeLeft.hours, label: "HOURS", color: "#ff00ff" },
    { value: timeLeft.minutes, label: "MINUTES", color: "#7000ff" },
    { value: timeLeft.seconds, label: "SECONDS", color: "#00ff88" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.8 }}
      className="flex flex-col items-center gap-4"
      aria-live="polite"
      aria-label="Countdown to Techfest 2026"
    >
      {timeLeft.expired ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <p className="text-2xl font-black tracking-widest" style={{ fontFamily: "Orbitron, sans-serif", color: "#00ff88", textShadow: "0 0 20px rgba(0,255,136,0.8)" }}>
            🎉 TECHFEST IS LIVE!
          </p>
          <p className="text-xs text-gray-400 mt-2" style={{ fontFamily: "Orbitron, sans-serif" }}>
            THE PARADIGM HAS BEGUN
          </p>
        </motion.div>
      ) : (
        <>
          <p className="text-xs tracking-[0.4em] text-gray-500 uppercase" style={{ fontFamily: "Orbitron, sans-serif" }}>
            FESTIVAL BEGINS IN
          </p>
          <div className="flex items-center gap-3 md:gap-6">
            {units.map((unit, i) => (
              <div key={i} className="flex items-center gap-3 md:gap-6">
                <FlipDigit {...unit} />
                {i < units.length - 1 && (
                  <motion.div
                    className="text-2xl font-black text-gray-600 -mt-6"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    style={{ fontFamily: "Orbitron, sans-serif" }}
                    aria-hidden="true"
                  >
                    :
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}
