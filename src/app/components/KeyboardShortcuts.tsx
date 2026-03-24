import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate, useLocation } from "react-router";

const SHORTCUTS = [
  { key: "G + H", description: "Go to Home" },
  { key: "G + E", description: "Go to Events" },
  { key: "G + S", description: "Go to Schedule" },
  { key: "G + R", description: "Go to Register" },
  { key: "↑ ↓ ←  →", description: "Navigate" },
  { key: "Escape", description: "Close / Go back" },
  { key: "?", description: "Toggle this panel" },
];

export function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let gPressed = false;
    let gTimer: ReturnType<typeof setTimeout>;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const isInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      // ? → toggle help panel (not in input)
      if (e.key === "?" && !isInput) {
        e.preventDefault();
        setOpen(o => !o);
        return;
      }

      // Escape → close panel or go back
      if (e.key === "Escape") {
        if (open) { setOpen(false); return; }
        return;
      }

      if (isInput) return;

      // G-chord navigation
      if (e.key.toLowerCase() === "g" && !e.ctrlKey && !e.metaKey) {
        gPressed = true;
        clearTimeout(gTimer);
        gTimer = setTimeout(() => { gPressed = false; }, 1500);
        return;
      }

      if (gPressed) {
        gPressed = false;
        clearTimeout(gTimer);
        switch (e.key.toLowerCase()) {
          case "h": navigate("/"); break;
          case "e": navigate("/events"); break;
          case "s": navigate("/schedule"); break;
          case "r": navigate("/register"); break;
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate, open, location]);

  return (
    <>
      {/* ? hint in corner — only on desktop */}
      <motion.button
        className="hidden md:flex fixed bottom-8 left-24 z-50 items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] text-gray-600 hover:text-[#00f0ff] transition-colors"
        style={{ fontFamily: "Orbitron, sans-serif", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)" }}
        onClick={() => setOpen(o => !o)}
        aria-label="Keyboard shortcuts"
        title="Keyboard shortcuts (?)"
      >
        <span className="text-[#00f0ff]/60 font-bold">?</span>
        <span>SHORTCUTS</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[998] bg-black/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="fixed inset-0 z-[999] flex items-center justify-center pointer-events-none"
            >
              <div
                className="pointer-events-auto w-full max-w-sm mx-4 rounded-2xl p-6"
                style={{ background: "rgba(10,10,20,0.97)", border: "1px solid rgba(0,240,255,0.2)", boxShadow: "0 0 60px rgba(0,240,255,0.1)" }}
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-sm font-black tracking-widest text-[#00f0ff]" style={{ fontFamily: "Orbitron, sans-serif" }}>
                    KEYBOARD SHORTCUTS
                  </h3>
                  <button
                    onClick={() => setOpen(false)}
                    className="text-gray-600 hover:text-white transition-colors text-lg leading-none"
                    aria-label="Close"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2">
                  {SHORTCUTS.map(({ key, description }) => (
                    <div key={key} className="flex items-center justify-between py-2 border-b border-white/5">
                      <span className="text-xs text-gray-400" style={{ fontFamily: "Rajdhani, sans-serif" }}>{description}</span>
                      <div className="flex items-center gap-1">
                        {key.split(" ").map((k, i) => (
                          <span
                            key={i}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${k === "+" ? "text-gray-600 bg-transparent border-0 px-1" : "text-[#00f0ff]"}`}
                            style={k !== "+" ? { fontFamily: "Share Tech Mono, monospace", background: "rgba(0,240,255,0.1)", border: "1px solid rgba(0,240,255,0.2)" } : {}}
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-[10px] text-gray-600 text-center" style={{ fontFamily: "Orbitron, sans-serif" }}>
                  PRESS <span className="text-[#00f0ff]">?</span> TO TOGGLE
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
