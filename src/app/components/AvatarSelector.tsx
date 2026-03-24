import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, Check } from "lucide-react";

const AVATARS = [
  { id: 1, src: "/avatars/avatar1.avif", label: "Toxic" },
  { id: 2, src: "/avatars/avatar2.jpg", label: "Nebula" },
  { id: 3, src: "/avatars/avatar3.avif", label: "Phantom" },
  { id: 4, src: "/avatars/avatar4.jpg", label: "Nova" },
];

export function AvatarSelector() {
  const [selected, setSelected] = useState(AVATARS[0]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <div ref={ref} className="fixed top-3 right-3 z-[300] select-none">
      {/* Trigger button — circular avatar */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen(p => !p)}
        className="relative flex items-center gap-2 pl-1 pr-2 py-1 rounded-full"
        style={{
          background: "rgba(10,10,15,0.85)",
          border: "1.5px solid rgba(0,240,255,0.35)",
          boxShadow: open
            ? "0 0 20px rgba(0,240,255,0.35), 0 0 40px rgba(112,0,255,0.2)"
            : "0 0 10px rgba(0,240,255,0.15)",
          backdropFilter: "blur(16px)",
        }}
        aria-label="Select avatar"
        aria-expanded={open}
      >
        {/* Avatar image */}
        <div
          className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0"
          style={{
            border: "2px solid rgba(0,240,255,0.5)",
            boxShadow: "0 0 12px rgba(0,240,255,0.3)",
          }}
        >
          <img
            src={selected.src}
            alt={selected.label}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Name + chevron */}
        <span
          className="text-[10px] font-bold text-[#00f0ff] hidden sm:block"
          style={{ fontFamily: "Orbitron, sans-serif", letterSpacing: "0.1em" }}
        >
          {selected.label}
        </span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={12} className="text-[#00f0ff]" />
        </motion.div>

        {/* Pulse ring when open */}
        {open && (
          <motion.div
            className="absolute inset-0 rounded-full pointer-events-none"
            initial={{ opacity: 0.6, scale: 1 }}
            animate={{ opacity: 0, scale: 1.4 }}
            transition={{ duration: 0.6, repeat: Infinity }}
            style={{ border: "1px solid rgba(0,240,255,0.4)" }}
          />
        )}
      </motion.button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="absolute top-14 right-0 p-3 rounded-2xl"
            style={{
              background: "rgba(10,10,20,0.96)",
              border: "1px solid rgba(0,240,255,0.2)",
              boxShadow: "0 16px 48px rgba(0,0,0,0.6), 0 0 32px rgba(0,240,255,0.08)",
              backdropFilter: "blur(24px)",
              minWidth: "220px",
            }}
          >
            {/* Header */}
            <p
              className="text-[9px] text-gray-500 mb-3 px-1 tracking-[0.3em]"
              style={{ fontFamily: "Orbitron, sans-serif" }}
            >
              SELECT AVATAR
            </p>

            {/* Grid of avatars */}
            <div className="grid grid-cols-2 gap-2">
              {AVATARS.map((av) => {
                const isActive = selected.id === av.id;
                return (
                  <motion.button
                    key={av.id}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => { setSelected(av); setOpen(false); }}
                    className="relative flex flex-col items-center gap-2 p-2.5 rounded-xl transition-all"
                    style={{
                      background: isActive ? "rgba(0,240,255,0.1)" : "rgba(255,255,255,0.03)",
                      border: `1.5px solid ${isActive ? "rgba(0,240,255,0.5)" : "rgba(255,255,255,0.07)"}`,
                      boxShadow: isActive ? "0 0 16px rgba(0,240,255,0.2)" : "none",
                    }}
                    aria-label={`Select ${av.label} avatar`}
                    aria-pressed={isActive}
                  >
                    {/* Avatar image */}
                    <div
                      className="w-16 h-16 rounded-full overflow-hidden"
                      style={{
                        border: `2px solid ${isActive ? "rgba(0,240,255,0.6)" : "rgba(255,255,255,0.1)"}`,
                        boxShadow: isActive ? "0 0 20px rgba(0,240,255,0.35)" : "none",
                        transition: "border-color 0.25s, box-shadow 0.25s",
                      }}
                    >
                      <img
                        src={av.src}
                        alt={av.label}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    {/* Label */}
                    <span
                      className="text-[9px] font-bold tracking-widest"
                      style={{
                        fontFamily: "Orbitron, sans-serif",
                        color: isActive ? "#00f0ff" : "#666",
                      }}
                    >
                      {av.label}
                    </span>

                    {/* Active checkmark */}
                    {isActive && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ background: "#00f0ff", boxShadow: "0 0 8px rgba(0,240,255,0.6)" }}
                      >
                        <Check size={9} className="text-black" strokeWidth={3} />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Bottom divider line */}
            <div
              className="mt-3 h-px"
              style={{ background: "linear-gradient(to right, transparent, rgba(0,240,255,0.2), transparent)" }}
            />
            <p
              className="text-center text-[8px] text-gray-600 mt-2 tracking-widest"
              style={{ fontFamily: "Orbitron, sans-serif" }}
            >
              TCSC-IT TECHFEST 2026
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
