import { Link, useLocation } from "react-router";
import { motion } from "motion/react";
import { Home, Search, ArrowLeft } from "lucide-react";

export function NotFound() {
  const location = useLocation();

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden"
      style={{ background: "#00000f", fontFamily: "Share Tech Mono, monospace" }}
    >
      {/* Grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,240,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.03) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Corner brackets */}
      {[
        "top-4 left-4 border-t-2 border-l-2",
        "top-4 right-4 border-t-2 border-r-2",
        "bottom-4 left-4 border-b-2 border-l-2",
        "bottom-4 right-4 border-b-2 border-r-2",
      ].map((cls, i) => (
        <div key={i} className={`absolute w-14 h-14 border-[#00f0ff]/20 ${cls}`} />
      ))}

      {/* HUD label */}
      <div
        className="absolute top-6 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.4em] text-[#00f0ff]/30"
        style={{ fontFamily: "Share Tech Mono, monospace" }}
      >
        PARADIGM_404.ERR — ROUTE NOT FOUND
      </div>

      {/* Main content */}
      <motion.div
        className="relative z-10 text-center max-w-lg w-full"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* 404 number */}
        <motion.div
          className="text-[10rem] md:text-[14rem] font-black leading-none select-none mb-2"
          style={{
            fontFamily: "Orbitron, sans-serif",
            background: "linear-gradient(135deg, #00f0ff 0%, #7000ff 50%, #ff00ff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: "drop-shadow(0 0 40px rgba(0,240,255,0.3))",
          }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          404
        </motion.div>

        {/* Glitch scanline effect on 404 */}
        <motion.div
          className="w-full h-px mb-6"
          style={{ background: "linear-gradient(90deg, transparent, #00f0ff, #ff00ff, transparent)" }}
          animate={{ scaleX: [0, 1, 0], opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />

        <p
          className="text-2xl font-black tracking-widest mb-2 text-white"
          style={{ fontFamily: "Orbitron, sans-serif" }}
        >
          SECTOR NOT FOUND
        </p>
        <p className="text-sm text-gray-500 mb-2" style={{ fontFamily: "Rajdhani, sans-serif" }}>
          The route{" "}
          <code
            className="px-2 py-0.5 rounded text-[#00f0ff] text-xs"
            style={{ background: "rgba(0,240,255,0.1)", border: "1px solid rgba(0,240,255,0.2)" }}
          >
            {location.pathname}
          </code>{" "}
          does not exist in the paradigm.
        </p>
        <p className="text-xs text-gray-600 mb-10" style={{ fontFamily: "Share Tech Mono, monospace" }}>
          ERR_CODE: ROUTE_UNDEFINED // STATUS: 404
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <motion.div
              className="flex items-center gap-2 px-8 py-3 rounded-xl font-black text-sm text-black"
              style={{
                fontFamily: "Orbitron, sans-serif",
                background: "linear-gradient(90deg, #00f0ff, #7000ff)",
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              <Home size={16} />
              RETURN HOME
            </motion.div>
          </Link>
          <Link to="/events">
            <motion.div
              className="flex items-center gap-2 px-8 py-3 rounded-xl font-black text-sm cyber-btn"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              <Search size={16} />
              EXPLORE EVENTS
            </motion.div>
          </Link>
        </div>
      </motion.div>

      {/* Bottom HUD */}
      <div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[9px] text-[#00f0ff]/20 tracking-widest"
        style={{ fontFamily: "Share Tech Mono, monospace" }}
      >
        TCSC-IT // TECHFEST 2026 // NULL SECTOR
      </div>
    </div>
  );
}
