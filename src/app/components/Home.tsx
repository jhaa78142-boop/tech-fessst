import { Link } from "react-router";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { Calendar, Users, Trophy, Zap, ArrowRight, Sparkles, Cpu, Code, Rocket, ChevronDown, Star, Globe, Play, Wifi, Shield, Target } from "lucide-react";
import { HolographicCard } from "./HolographicCard";
import { GlitchText } from "./GlitchText";
import { CountdownTimer } from "./CountdownTimer";
import { usePageTitle } from "./usePageTitle";
import { SplitText } from "./SplitText";
import { MagneticButton } from "./MagneticButton";

// Mobile detection — used to skip heavy animations
const IS_MOBILE =
  typeof window !== "undefined" &&
  (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768);

// ── Animated counter ──
function useCounter(target: number, duration = 1600, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let s: number;
    const step = (ts: number) => {
      if (!s) s = ts;
      const p = Math.min((ts - s) / duration, 1);
      setCount(Math.floor(p * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

function StatCard({ icon: Icon, label, value, numVal, color, suffix = "+", delay }: any) {
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const count = useCounter(numVal, 1800, inView);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold: 0.5 });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay, duration: 0.7 }}>
      <HolographicCard className="h-full">
        <div className="relative p-8 rounded-2xl glass-strong neon-border h-full text-center group overflow-hidden">
          {/* bg glow */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
            style={{ background: `radial-gradient(ellipse at center, ${color}10 0%, transparent 70%)` }} />
          <motion.div className="inline-flex items-center justify-center w-16 h-16 mb-5 rounded-xl"
            style={{ background: `${color}15`, border: `1px solid ${color}40` }}
            whileHover={{ scale: 1.15, rotate: 8 }}>
            <Icon size={32} style={{ color }} />
          </motion.div>
          <div className="text-5xl font-black mb-2 energy-pulse" style={{ fontFamily: "Orbitron, sans-serif", color }}>
            {inView ? `${count}${suffix}` : value}
          </div>
          <div className="text-xs text-gray-500 tracking-[0.25em]" style={{ fontFamily: "Orbitron, sans-serif" }}>{label}</div>
          <div className="absolute top-0 left-0 w-7 h-7 border-t border-l opacity-40 rounded-tl-2xl" style={{ borderColor: color }} />
          <div className="absolute bottom-0 right-0 w-7 h-7 border-b border-r opacity-40 rounded-br-2xl" style={{ borderColor: color }} />
        </div>
      </HolographicCard>
    </motion.div>
  );
}

const MARQUEE = ["HACKATHON 2026","ROBOWARS","AI CHALLENGE","DRONE RACING","ESPORTS ARENA","QUANTUM COMPUTING","BLOCKCHAIN SUMMIT","AUTONOMOUS VEHICLES","STARTUP PITCH","IOT HACKATHON","CYBER SECURITY","OPEN SOURCE"];
const SPONSORS = ["MICROSOFT","GOOGLE","AMAZON","NVIDIA","CISCO","TATA","INFOSYS","ORACLE"];
const TESTIMONIALS = [
  { name: "Arjun Sharma", role: "B.Tech CSE — Hackathon Winner", quote: "The most electrifying tech experience of my life. TCSC-IT Techfest completely changed my career trajectory.", rating: 5, avatar: "/avatars/avatar1.avif" },
  { name: "Priya Mehta", role: "B.Tech IT — Robotics Finalist", quote: "World-class organization, cutting-edge competitions. The RoboWars arena was absolutely insane!", rating: 5, avatar: "/avatars/avatar2.jpg" },
  { name: "Rahul Verma", role: "MCA — AI Challenge Winner", quote: "Competing here opened doors to top tech companies. This festival is unmissable for every tech student.", rating: 5, avatar: "/avatars/avatar3.avif" },
];

export function Home() {
  usePageTitle();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 700], [0, 100]);
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0]);
  const [tIdx, setTIdx] = useState(0);
  const [tPaused, setTPaused] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const mousePending = useRef<{ x: number; y: number } | null>(null);
  const mouseRaf = useRef<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      if (!tPaused) setTIdx(p => (p + 1) % TESTIMONIALS.length);
    }, 4500);
    return () => clearInterval(t);
  }, [tPaused]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mousePending.current = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
    if (mouseRaf.current !== null) return;
    mouseRaf.current = requestAnimationFrame(() => {
      mouseRaf.current = null;
      if (mousePending.current) setMousePos(mousePending.current);
    });
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (mouseRaf.current !== null) cancelAnimationFrame(mouseRaf.current);
    };
  }, [handleMouseMove]);

  return (
    <div className="relative overflow-hidden">

      {/* ══ HERO ══ */}
      <section id="hero" className="relative h-screen flex items-center justify-center overflow-hidden">

        {/* ── Layer 1: Parallax BG photo ── */}
        <motion.div className="absolute inset-0" style={{ y: heroY }}>
          <div className="absolute inset-0 bg-cover bg-center scale-110"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1462536943532-57a629f6cc60?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920')" }} />
          {/* Deep cinematic grade — makes any photo look like a sci-fi film */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,12,0.7) 0%, rgba(0,5,25,0.55) 40%, rgba(0,0,12,0.82) 100%)" }} />
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 100% 70% at 50% 60%, rgba(0,240,255,0.04) 0%, transparent 60%)" }} />
        </motion.div>

        {/* ── Layer 2: Animated perspective grid ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ perspective: "600px", perspectiveOrigin: "50% 100%" }}>
          <motion.div
            className="absolute inset-x-0"
            style={{ bottom: 0, height: "70%", transformStyle: "preserve-3d", rotateX: "60deg", transformOrigin: "bottom center" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 1.5 }}
          >
            {/* Horizontal lines of the perspective grid */}
            {Array.from({ length: 14 }, (_, i) => (
              <motion.div key={`gh${i}`}
                className="absolute left-0 right-0 h-px"
                style={{ top: `${(i / 13) * 100}%`, background: `rgba(0,240,255,${0.06 - i * 0.003})` }}
                initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
                transition={{ delay: 0.5 + i * 0.04, duration: 1.2, ease: "easeOut" }}
              />
            ))}
            {/* Vertical lines */}
            {Array.from({ length: 13 }, (_, i) => (
              <motion.div key={`gv${i}`}
                className="absolute top-0 bottom-0 w-px"
                style={{ left: `${(i / 12) * 100}%`, background: "rgba(0,240,255,0.04)" }}
                initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                transition={{ delay: 0.6 + i * 0.03, duration: 1.0, ease: "easeOut" }}
              />
            ))}
          </motion.div>
        </div>

        {/* ── Layer 3: Drifting nebula orbs (mouse-tracked) ── */}
        {[
          { rgb: "0,240,255",  lx: "8%",  ty: "15%", sz: 600, fx: 0.035, fy: 0.025 },
          { rgb: "255,0,255",  lx: "72%", ty: "10%", sz: 500, fx: -0.03, fy: 0.02 },
          { rgb: "112,0,255",  lx: "45%", ty: "55%", sz: 700, fx: 0.02,  fy: -0.02 },
        ].map((orb, i) => (
          <motion.div key={i}
            className="absolute rounded-full blur-3xl pointer-events-none"
            style={{
              width: orb.sz, height: orb.sz,
              left: orb.lx, top: orb.ty,
              background: `radial-gradient(circle, rgba(${orb.rgb},0.12) 0%, transparent 68%)`,
              x: (mousePos.x - 0.5) * orb.sz * orb.fx,
              y: (mousePos.y - 0.5) * orb.sz * orb.fy,
            }}
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 9 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        {/* ── Layer 4: HUD corner targeting reticles ── */}
        <div className="absolute inset-0 pointer-events-none">
          {[
            { st: { top: "6%", left: "4%" }, tl: true, tr: false, bl: false, br: false },
            { st: { top: "6%", right: "4%" }, tl: false, tr: true, bl: false, br: false },
            { st: { bottom: "10%", left: "4%" }, tl: false, tr: false, bl: true, br: false },
            { st: { bottom: "10%", right: "4%" }, tl: false, tr: false, bl: false, br: true },
          ].map((r, i) => (
            <motion.div key={i} className="absolute" style={{ ...r.st, width: 36, height: 36 }}
              initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.08, duration: 0.5, ease: [0.22,1,0.36,1] }}>
              {r.tl && <><div className="absolute top-0 left-0 w-3 h-px bg-[#00f0ff]/70"/><div className="absolute top-0 left-0 h-3 w-px bg-[#00f0ff]/70"/></>}
              {r.tr && <><div className="absolute top-0 right-0 w-3 h-px bg-[#00f0ff]/70"/><div className="absolute top-0 right-0 h-3 w-px bg-[#00f0ff]/70"/></>}
              {r.bl && <><div className="absolute bottom-0 left-0 w-3 h-px bg-[#00f0ff]/70"/><div className="absolute bottom-0 left-0 h-3 w-px bg-[#00f0ff]/70"/></>}
              {r.br && <><div className="absolute bottom-0 right-0 w-3 h-px bg-[#00f0ff]/70"/><div className="absolute bottom-0 right-0 h-3 w-px bg-[#00f0ff]/70"/></>}
            </motion.div>
          ))}

          {/* Side HUD readouts */}
          <motion.div className="absolute left-5 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-1.5"
            initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.4, duration: 0.8 }}>
            {["◈ ONLINE","◈ SECURE","◈ ACTIVE"].map((t,i) => (
              <div key={i} className="text-[9px] tracking-[0.2em]"
                style={{ fontFamily: "monospace", color: "rgba(0,240,255,0.3)" }}>{t}</div>
            ))}
          </motion.div>
          <motion.div className="absolute right-5 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-1.5 text-right"
            initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.4, duration: 0.8 }}>
            {["NODES: 2048 ◈","SYNC: 99.97% ◈","UPTIME: LIVE ◈"].map((t,i) => (
              <div key={i} className="text-[9px] tracking-[0.2em]"
                style={{ fontFamily: "monospace", color: "rgba(0,240,255,0.3)" }}>{t}</div>
            ))}
          </motion.div>
        </div>

        {/* ── Layer 5: Sweeping horizontal energy beams ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[
            { delay: 0, dur: 7, alpha: 0.5 },
            { delay: 3, dur: 9, alpha: 0.3 },
            { delay: 5.5, dur: 11, alpha: 0.4 },
          ].map((b, i) => (
            <motion.div key={i}
              className="absolute left-0 right-0 h-px"
              style={{ background: `linear-gradient(90deg, transparent 0%, transparent 10%, rgba(0,240,255,${b.alpha}) 50%, transparent 90%, transparent 100%)` }}
              animate={{ top: ["-1%", "101%"] }}
              transition={{ duration: b.dur, repeat: Infinity, delay: b.delay, ease: "linear" }}
            />
          ))}
        </div>

        {/* ── Layer 6: CRT scanlines ── */}
        <div className="absolute inset-0 pointer-events-none scanlines-hero opacity-20" />

        {/* ══════════ HERO CONTENT ══════════ */}
        <motion.div
          className="relative z-10 text-center px-4 w-full max-w-7xl mx-auto"
          style={{ opacity: heroOpacity }}
        >
          {/* Edition badge */}
          <motion.div className="flex flex-wrap items-center justify-center gap-3 mb-10"
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }}>
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full"
              style={{ border: "1px solid rgba(112,0,255,0.45)", background: "rgba(112,0,255,0.08)" }}>
              <Globe size={11} className="text-[#7000ff]" />
              <span style={{ fontFamily: "Orbitron, sans-serif", fontSize: 9, letterSpacing: "0.3em", color: "#7000ff" }}>TCSC-IT</span>
            </div>
            <div className="animated-border rounded-full">
              <div className="animated-border-content flex items-center gap-2 px-5 py-1.5 rounded-full">
                <motion.div animate={{ rotate: IS_MOBILE ? 0 : 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>
                  <Sparkles size={11} className="text-[#00f0ff]" />
                </motion.div>
                <span style={{ fontFamily: "Orbitron, sans-serif", fontSize: 9, letterSpacing: "0.25em", fontWeight: 700 }}>29TH EDITION · PARADIGM 2026</span>
              </div>
            </div>
          </motion.div>

          {/* ── GIANT TITLE — letter-by-letter slam ── */}
          <div className="relative mb-3" style={{ perspective: "1000px" }}>
            {/* Glow bloom behind text */}
            <motion.div
              className="absolute inset-0 blur-3xl pointer-events-none"
              style={{ background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,240,255,0.18) 0%, rgba(112,0,255,0.1) 60%, transparent 100%)" }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 1.4 }}
            />

            <div className="relative flex items-center justify-center" style={{ gap: "clamp(0px, 0.5vw, 8px)" }}>
              {"TECHFEST".split("").map((ch, i) => (
                <motion.span key={i}
                  className="select-none block"
                  style={{
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "clamp(3.2rem, 13.5vw, 11.5rem)",
                    fontWeight: 900,
                    lineHeight: 0.92,
                    color: "#ffffff",
                    textShadow: [
                      "0 0 20px rgba(0,240,255,0.9)",
                      "0 0 50px rgba(0,240,255,0.45)",
                      "0 0 100px rgba(0,240,255,0.2)",
                      "0 4px 30px rgba(0,0,0,0.8)",
                    ].join(", "),
                    willChange: "transform, opacity",
                  }}
                  initial={{ y: -100, opacity: 0, rotateX: -80, filter: "blur(25px)" }}
                  animate={{ y: 0, opacity: 1, rotateX: 0, filter: "blur(0px)" }}
                  transition={{
                    delay: 0.3 + i * 0.065,
                    type: "spring",
                    stiffness: 240,
                    damping: 17,
                    filter: { delay: 0.3 + i * 0.065, duration: 0.5, ease: "easeOut" },
                  }}
                >
                  {ch}
                </motion.span>
              ))}
            </div>

            {/* Full-width underline that sweeps in */}
            <motion.div
              className="relative mx-auto mt-1"
              style={{ height: "1.5px", maxWidth: "80%" }}
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
              transition={{ delay: 0.88, duration: 0.9, ease: [0.22,1,0.36,1] }}
            >
              <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, transparent 0%, #00f0ff 25%, #7000ff 50%, #ff00ff 75%, transparent 100%)" }} />
              {/* Moving shimmer on the underline */}
              <motion.div className="absolute inset-0"
                style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)", backgroundSize: "40% 100%" }}
                animate={{ backgroundPosition: ["-40% 0", "140% 0"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "linear", delay: 1 }}
              />
            </motion.div>
          </div>

          {/* Date */}
          <motion.div className="flex items-center justify-center gap-4 mb-3"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95 }}>
            <motion.div className="h-px flex-1 max-w-[5rem]" style={{ background: "linear-gradient(90deg, transparent, rgba(255,0,255,0.6))" }}
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.05, duration: 0.6 }} />
            <span className="font-black" style={{ fontFamily: "Orbitron, sans-serif", fontSize: "clamp(1.1rem, 4vw, 2.2rem)" }}>
              <span style={{ color: "#ff00ff" }}>22–25</span>
              <span className="text-gray-500 mx-2" style={{ fontSize: "0.55em" }}>DEC</span>
              <span style={{ color: "#00f0ff" }}>2026</span>
            </span>
            <motion.div className="h-px flex-1 max-w-[5rem]" style={{ background: "linear-gradient(90deg, rgba(0,240,255,0.6), transparent)" }}
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.05, duration: 0.6 }} />
          </motion.div>

          {/* Tagline */}
          <motion.p className="text-base sm:text-xl mb-1.5 text-gray-300" style={{ fontFamily: "Rajdhani, sans-serif", fontWeight: 500 }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
            TCSC-IT's Flagship Science &amp; Technology Festival
          </motion.p>
          <motion.p className="font-bold mb-9"
            style={{ fontFamily: "Orbitron, sans-serif", fontSize: "clamp(0.6rem, 1.5vw, 0.75rem)", letterSpacing: "0.4em", color: "#ff00ff", textShadow: "0 0 18px rgba(255,0,255,0.7)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
            A SIMULATED PARADIGM
          </motion.p>

          {/* CTA buttons */}
          <motion.div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
            initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.35, type: "spring", stiffness: 200 }}>

            {/* Primary — glowing gradient button */}
            <Link to="/register">
              <MagneticButton strength={0.4}>
                <div className="relative group cursor-pointer">
                  <div className="absolute -inset-1 rounded-2xl blur-lg opacity-60 group-hover:opacity-90 transition-opacity duration-300"
                    style={{ background: "linear-gradient(90deg, #00f0ff, #7000ff, #ff00ff)" }} />
                  <button className="relative flex items-center gap-2.5 px-9 py-4 rounded-xl font-black text-sm text-black beam-effect"
                    style={{ fontFamily: "Orbitron, sans-serif", background: "linear-gradient(90deg, #00f0ff 0%, #7000ff 100%)", letterSpacing: "0.05em" }}>
                    REGISTER FREE
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-200" />
                  </button>
                </div>
              </MagneticButton>
            </Link>

            {/* Secondary — glass outline */}
            <Link to="/events">
              <MagneticButton strength={0.3}>
                <button className="cyber-btn text-sm px-9 py-4" style={{ fontFamily: "Orbitron, sans-serif" }}>
                  EXPLORE EVENTS
                </button>
              </MagneticButton>
            </Link>

            {/* Tertiary — text with play icon */}
            <motion.button
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => window.open("https://www.youtube.com/@tcscit", "_blank", "noopener,noreferrer")}
              className="flex items-center gap-3 text-gray-500 hover:text-white transition-colors duration-200"
              aria-label="Watch highlights">
              <div className="w-10 h-10 rounded-full border border-gray-700 hover:border-[#00f0ff]/60 flex items-center justify-center transition-colors">
                <Play size={11} className="ml-0.5" />
              </div>
              <span style={{ fontFamily: "Orbitron, sans-serif", fontSize: 10, letterSpacing: "0.2em" }}>WATCH HIGHLIGHTS</span>
            </motion.button>
          </motion.div>

          <CountdownTimer />
        </motion.div>

        {/* Scroll indicator */}
        <motion.div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-gray-600"
          animate={{ y: [0, 8, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}>
          <span style={{ fontFamily: "Orbitron, sans-serif", fontSize: 8, letterSpacing: "0.45em" }}>SCROLL</span>
          <ChevronDown size={12} />
        </motion.div>
      </section>

      {/* ══ MARQUEE ══ */}
      <div className="relative py-3 border-y border-[#00f0ff]/12 overflow-hidden" style={{ background: "rgba(0,240,255,0.03)" }}>
        <motion.div className="flex gap-10 whitespace-nowrap"
          animate={IS_MOBILE ? {} : { x: ["0%", "-50%"] }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }}>
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span key={i} className="flex items-center gap-3 text-[10px] font-bold tracking-widest text-gray-500" style={{ fontFamily: "Orbitron, sans-serif" }}>
              <span className="text-[#00f0ff]">◆</span>{item}
            </span>
          ))}
        </motion.div>
      </div>

      {/* ══ STATS ══ */}
      <section id="stats" className="relative py-24 bg-gradient-to-b from-[#0a0a0f] via-[#14141f] to-[#0a0a0f]">
        <div className="absolute inset-0 hex-pattern opacity-[0.06]" />
        {/* Top accent line */}
        <motion.div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(0,240,255,0.5), rgba(255,0,255,0.5), transparent)" }}
          initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.2 }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section label */}
          <motion.div className="text-center mb-10"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-[10px] tracking-[0.5em] text-[#00f0ff]/50" style={{ fontFamily: "Orbitron, sans-serif" }}>
              // MISSION PARAMETERS
            </span>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Users, label: "PARTICIPANTS", value: "10K+", numVal: 10, suffix: "K+", color: "#00f0ff", delay: 0, desc: "Registered yearly" },
              { icon: Trophy, label: "COMPETITIONS", value: "100+", numVal: 100, suffix: "+", color: "#ff00ff", delay: 0.1, desc: "Across 8 domains" },
              { icon: Calendar, label: "DAYS", value: "4", numVal: 4, suffix: "", color: "#7000ff", delay: 0.2, desc: "Non-stop action" },
              { icon: Zap, label: "PRIZE POOL", value: "₹15L+", numVal: 15, suffix: "L+", color: "#00ff88", delay: 0.3, desc: "Total winnings" },
            ].map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: s.delay, type: "spring", stiffness: 200, damping: 20 }}>
                <StatCard icon={s.icon} label={s.label} value={s.value} numVal={s.numVal} suffix={s.suffix} color={s.color} delay={s.delay} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom accent line */}
        <motion.div className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(112,0,255,0.4), transparent)" }}
          initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.3 }} />
      </section>

      {/* ══ FEATURED EVENTS ══ */}
      <section id="featured" className="relative py-24 bg-[#14141f]">
        <div className="absolute inset-0 hex-pattern opacity-[0.08]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <GlitchText as="h2" className="text-5xl md:text-7xl font-black mb-4 glow-text-purple">FEATURED EVENTS</GlitchText>
            <motion.div className="w-40 h-px mx-auto mb-5 bg-gradient-to-r from-transparent via-[#7000ff] to-transparent"
              initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 1 }} />
            <p className="text-lg text-gray-400" style={{ fontFamily: "Rajdhani, sans-serif" }}>Compete in the most anticipated challenges of 2026</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-7">
            {[
              { title: "ROBOWARS", sub: "Build. Battle. Dominate.", img: "https://images.unsplash.com/photo-1563968743333-044cef800494?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", color: "#00f0ff", icon: Cpu, prize: "₹5,00,000", teams: "200+", tag: "MOST POPULAR" },
              { title: "HACKATHON", sub: "Code the Future.", img: "https://images.unsplash.com/photo-1675495666589-94cdafbcfcc8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", color: "#ff00ff", icon: Code, prize: "₹6,00,000", teams: "500+", tag: "TOP PRIZE" },
              { title: "AI CHALLENGE", sub: "Intelligence Redefined.", img: "https://images.unsplash.com/photo-1689443111130-6e9c7dfd8f9e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080", color: "#7000ff", icon: Rocket, prize: "₹4,00,000", teams: "300+", tag: "NEW 2026" },
            ].map((ev, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}>
                <HolographicCard>
                  <div className="group relative rounded-2xl overflow-hidden h-[460px] rotating-border">
                    <div className="absolute inset-0">
                      <img src={ev.img} alt={ev.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/65 to-transparent" />
                    </div>
                    <div className="absolute inset-0 p-6 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col gap-2">
                          <motion.span className="px-3 py-0.5 rounded-full text-[9px] font-black tracking-widest inline-block"
                            style={{ background: `${ev.color}20`, color: ev.color, border: `1px solid ${ev.color}40`, fontFamily: "Orbitron, sans-serif" }}
                            animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 2, repeat: Infinity }}>
                            {ev.tag}
                          </motion.span>
                          <span className="px-3 py-1 rounded-full glass-strong text-[10px] font-bold" style={{ fontFamily: "Orbitron, sans-serif", color: ev.color, border: `1px solid ${ev.color}30` }}>
                            PRIZE: {ev.prize}
                          </span>
                        </div>
                        <motion.div className="w-10 h-10 rounded-full glass-strong flex items-center justify-center"
                          style={{ border: `1px solid ${ev.color}40` }}
                          whileHover={{ rotate: 360, scale: 1.1 }} transition={{ duration: 0.5 }}>
                          <ev.icon size={18} style={{ color: ev.color }} />
                        </motion.div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1" style={{ fontFamily: "Rajdhani, sans-serif" }}>{ev.sub}</p>
                        <h3 className="text-2xl font-black mb-2" style={{ fontFamily: "Orbitron, sans-serif" }}>{ev.title}</h3>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">{ev.teams} Teams</span>
                          <Link to="/events">
                            <motion.div className="flex items-center gap-1.5 text-xs" style={{ color: ev.color }} whileHover={{ x: 5 }}>
                              <span style={{ fontFamily: "Orbitron, sans-serif", fontSize: "10px" }}>LEARN MORE</span>
                              <ArrowRight size={12} />
                            </motion.div>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </HolographicCard>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/events">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} className="cyber-btn px-10 py-4">VIEW ALL 100+ EVENTS</motion.button>
            </Link>
          </div>
        </div>
      </section>

      {/* ══ WHY TECHFEST ══ */}
      <section id="why" className="relative py-24 bg-[#0a0a0f]">
        <div className="absolute inset-0 hex-pattern opacity-[0.06]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <GlitchText as="h2" className="text-5xl md:text-7xl font-black mb-4 glow-text">WHY TECHFEST?</GlitchText>
            <motion.div className="w-40 h-px mx-auto bg-gradient-to-r from-transparent via-[#00f0ff] to-transparent"
              initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 1 }} />
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Shield, color: "#00f0ff", title: "INDUSTRY EXPOSURE", desc: "Network with 50+ companies, get internship offers and pre-placement opportunities directly at the venue." },
              { icon: Target, color: "#ff00ff", title: "WORLD-CLASS CHALLENGES", desc: "Compete in internationally benchmarked competitions designed by faculty, alumni, and industry experts." },
              { icon: Wifi, color: "#7000ff", title: "LIVE WORKSHOPS", desc: "Hands-on workshops by domain leaders in AI, Robotics, Blockchain, Cybersecurity, and more." },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}>
                <div className="group relative p-8 rounded-2xl glass-strong neon-border hover-glow h-full overflow-hidden transition-all duration-300">
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
                    style={{ background: `radial-gradient(ellipse at 30% 30%, ${item.color}08 0%, transparent 60%)` }} />
                  <motion.div className="w-14 h-14 rounded-xl mb-5 flex items-center justify-center"
                    style={{ background: `${item.color}15`, border: `1px solid ${item.color}40` }}
                    whileHover={{ scale: 1.12, rotate: 5 }}>
                    <item.icon size={26} style={{ color: item.color }} />
                  </motion.div>
                  <h3 className="text-lg font-black mb-3 tracking-wide" style={{ fontFamily: "Orbitron, sans-serif", color: item.color }}>{item.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed" style={{ fontFamily: "Rajdhani, sans-serif" }}>{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ SPEAKERS ══ */}
      <section id="speakers" className="relative py-24 bg-[#14141f]">
        <div className="absolute inset-0 hex-pattern opacity-[0.08]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <GlitchText as="h2" className="text-5xl md:text-7xl font-black mb-4 glow-text-magenta">GUEST LECTURES</GlitchText>
            <motion.div className="w-40 h-px mx-auto mb-5 bg-gradient-to-r from-transparent via-[#ff00ff] to-transparent"
              initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 1 }} />
            <p className="text-lg text-gray-400" style={{ fontFamily: "Rajdhani, sans-serif" }}>World-class minds. Real-world impact.</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { initials: "JA", name: "Jeet Adani", role: "Director, Adani Group", domain: "FUTURE OF TECH", color: "#00f0ff" },
              { initials: "SA", name: "Dr. S. Arora", role: "Head of Research, Google India", domain: "ARTIFICIAL INTELLIGENCE", color: "#ff00ff" },
              { initials: "RK", name: "Rohan Kapoor", role: "CTO, Zepto", domain: "DEEP TECH", color: "#7000ff" },
              { initials: "NP", name: "Neha Prasad", role: "VP Engineering, Razorpay", domain: "FINTECH", color: "#00ff88" },
            ].map((spk, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <HolographicCard>
                  <div className="group p-6 rounded-2xl glass-strong neon-border text-center hover-glow relative overflow-hidden">
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
                      style={{ background: `radial-gradient(circle at 50% 30%, ${spk.color}08, transparent 70%)` }} />
                    <div className="relative">
                      <div className="relative mx-auto w-16 h-16 mb-4">
                        <div className="w-full h-full rounded-full flex items-center justify-center text-lg font-black"
                          style={{ background: `${spk.color}15`, border: `2px solid ${spk.color}50`, fontFamily: "Orbitron, sans-serif", color: spk.color }}>
                          {spk.initials}
                        </div>
                        <motion.div className="absolute inset-0 rounded-full"
                          style={{ border: `1px solid ${spk.color}30` }}
                          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }} />
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#00ff88] border-2 border-[#14141f]" />
                      </div>
                      <span className="text-[8px] px-2 py-0.5 rounded-full inline-block mb-2" style={{ background: `${spk.color}12`, color: spk.color, border: `1px solid ${spk.color}25`, fontFamily: "Orbitron, sans-serif" }}>{spk.domain}</span>
                      <h3 className="font-bold text-white text-sm mb-1 group-hover:text-[#00f0ff] transition-colors" style={{ fontFamily: "Rajdhani, sans-serif", fontSize: "15px" }}>{spk.name}</h3>
                      <p className="text-xs text-gray-500 leading-tight" style={{ fontFamily: "Rajdhani, sans-serif" }}>{spk.role}</p>
                    </div>
                  </div>
                </HolographicCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ SPONSORS ══ */}
      <section id="sponsors" className="relative py-14 border-y border-white/[0.04]" style={{ background: "#0d0d18" }}>
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-center text-[9px] text-gray-700 mb-8 tracking-[0.4em]" style={{ fontFamily: "Orbitron, sans-serif" }}>SUPPORTED BY</p>
          <div className="relative overflow-hidden">
            <motion.div className="flex gap-16 items-center whitespace-nowrap"
              animate={IS_MOBILE ? {} : { x: ["0%", "-50%"] }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }}>
              {[...SPONSORS, ...SPONSORS].map((s, i) => (
                <span key={i} className="text-base font-black text-gray-700 hover:text-gray-500 transition-colors tracking-widest flex-shrink-0"
                  style={{ fontFamily: "Orbitron, sans-serif" }}>{s}</span>
              ))}
            </motion.div>
            <div className="absolute inset-y-0 left-0 w-16 pointer-events-none" style={{ background: "linear-gradient(to right, #0d0d18, transparent)" }} />
            <div className="absolute inset-y-0 right-0 w-16 pointer-events-none" style={{ background: "linear-gradient(to left, #0d0d18, transparent)" }} />
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ══ */}
      <section id="voices" className="relative py-24 bg-[#0a0a0f]">
        <div className="absolute inset-0 hex-pattern opacity-[0.06]" />
        <div className="relative max-w-3xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <GlitchText as="h2" className="text-5xl md:text-6xl font-black mb-4 glow-text-magenta">VOICES</GlitchText>
            <p className="text-gray-500 text-sm" style={{ fontFamily: "Rajdhani, sans-serif" }}>What participants say about Techfest</p>
          </motion.div>
          <AnimatePresence mode="wait">
            <motion.div key={tIdx}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="relative p-10 rounded-2xl glass-strong neon-border text-center overflow-hidden"
              onMouseEnter={() => setTPaused(true)}
              onMouseLeave={() => setTPaused(false)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") setTIdx(p => (p + 1) % TESTIMONIALS.length);
                if (e.key === "ArrowLeft") setTIdx(p => (p - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
              }}
              tabIndex={0}
              role="region"
              aria-label={`Testimonial ${tIdx + 1} of ${TESTIMONIALS.length}. Use arrow keys to navigate.`}
            >
              <div className="absolute inset-0 opacity-20 rounded-2xl"
                style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(255,0,255,0.12), transparent 60%)" }} />

              {/* Avatar */}
              <div className="flex justify-center mb-5">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full overflow-hidden"
                    style={{ border: "2px solid rgba(0,240,255,0.4)", boxShadow: "0 0 20px rgba(0,240,255,0.25), 0 0 40px rgba(112,0,255,0.15)" }}>
                    <img
                      src={TESTIMONIALS[tIdx].avatar}
                      alt={TESTIMONIALS[tIdx].name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  {/* Online indicator */}
                  <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-[#00ff88] border-2 border-[#0a0a0f]"
                    style={{ boxShadow: "0 0 8px rgba(0,255,136,0.6)" }} />
                </div>
              </div>

              <div className="flex justify-center mb-4 gap-1" aria-label={`${TESTIMONIALS[tIdx].rating} stars`}>
                {[...Array(TESTIMONIALS[tIdx].rating)].map((_, i) => (
                  <Star key={i} size={14} className="fill-[#ffaa00] text-[#ffaa00]" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="text-lg text-gray-200 mb-6 italic leading-relaxed" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                "{TESTIMONIALS[tIdx].quote}"
              </blockquote>
              <p className="font-black text-[#00f0ff] text-xs tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>{TESTIMONIALS[tIdx].name}</p>
              <p className="text-xs text-gray-600 mt-1" style={{ fontFamily: "Rajdhani, sans-serif" }}>{TESTIMONIALS[tIdx].role}</p>
              <div className="flex justify-center gap-3 mt-6" role="tablist" aria-label="Testimonial navigation">
                {TESTIMONIALS.map((t, i) => (
                  <button
                    key={i}
                    onClick={() => setTIdx(i)}
                    role="tab"
                    aria-selected={i === tIdx}
                    aria-label={`Testimonial ${i + 1} — ${t.name}`}
                    className="relative transition-all duration-300"
                    style={{ transform: i === tIdx ? "scale(1.15)" : "scale(0.85)", opacity: i === tIdx ? 1 : 0.4 }}
                  >
                    <div className="w-8 h-8 rounded-full overflow-hidden"
                      style={{ border: `2px solid ${i === tIdx ? "#00f0ff" : "rgba(255,255,255,0.15)"}`, transition: "border-color 0.3s" }}>
                      <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" loading="lazy" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ══ FAQ ══ */}
      <FaqSection />

      {/* ══ CTA ══ */}
      <section id="cta" className="relative py-36 bg-[#0a0a0f] overflow-hidden">
        <div className="absolute inset-0 hex-pattern opacity-[0.08]" />
        {/* Orbit rings */}
        {[200, 350, 500, 650].map((size, i) => (
          <motion.div key={i}
            className="absolute rounded-full"
            style={{ width: size, height: size, top: "50%", left: "50%", marginTop: -size / 2, marginLeft: -size / 2, border: `1px solid rgba(${i % 2 === 0 ? "0,240,255" : "255,0,255"},${0.08 - i * 0.015})` }}
            animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
            transition={{ duration: 20 + i * 5, repeat: Infinity, ease: "linear" }}
          />
        ))}
        {/* Glow blob */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl opacity-15 pointer-events-none"
          style={{ background: "radial-gradient(circle, #7000ff, #00f0ff)" }} />

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <GlitchText as="h2" className="text-5xl md:text-8xl font-black mb-5 glow-text">READY TO COMPETE?</GlitchText>
            <p className="text-lg md:text-xl mb-10 text-gray-400" style={{ fontFamily: "Rajdhani, sans-serif" }}>
              Join 10,000+ participants at TCSC-IT's most prestigious tech festival. Registration is completely FREE.
            </p>
            <Link to="/register">
              <MagneticButton strength={0.45}>
                <div className="relative group">
                  <div className="absolute inset-0 rounded-2xl blur-2xl opacity-70 animate-pulse"
                    style={{ background: "linear-gradient(90deg, #00f0ff, #7000ff, #ff00ff)" }} />
                  <button className="relative px-14 py-6 rounded-2xl font-black text-xl beam-effect text-black"
                    style={{ fontFamily: "Orbitron, sans-serif", background: "linear-gradient(90deg, #00f0ff, #7000ff, #ff00ff)" }}>
                    REGISTER NOW — IT'S FREE
                  </button>
                </div>
              </MagneticButton>
            </Link>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none" style={{ background: "linear-gradient(to top, #0a0a0f, transparent)" }} />
      </section>
    </div>
  );
}

// ─── FAQ Section ──────────────────────────────────────────────────────────────

const FAQS = [
  {
    q: "Is registration really free?",
    a: "Yes — 100% free. There are no registration fees, no hidden charges. Just sign up, show up, and compete.",
    color: "#00f0ff",
  },
  {
    q: "Who can participate?",
    a: "Techfest is open to students from any college, professionals, and tech enthusiasts. Some events have specific eligibility (e.g., college ID required for student category).",
    color: "#ff00ff",
  },
  {
    q: "Can I participate solo or do I need a team?",
    a: "Both! Many competitions like Code Rush, Physics Olympiad, and CAD allow solo entry. Team events like Hackathon (2–4) and RoboWars (3–6) require a team. You can form teams on-site too.",
    color: "#7000ff",
  },
  {
    q: "What should I bring to the event?",
    a: "A valid college/institute ID, a printed or digital copy of your registration confirmation, your laptop (for coding events), and any required hardware for robotics events. Full checklist sent by email after registration.",
    color: "#00ff88",
  },
  {
    q: "Will certificates be provided?",
    a: "Yes. All registered participants receive a digital participation certificate. Winners and top finishers receive physical certificates plus prizes.",
    color: "#ffaa00",
  },
  {
    q: "Are food and accommodation provided?",
    a: "Meals and refreshments are included for all registered participants on all 4 days. Accommodation is not provided by the organizers, but we have tie-ups with nearby hostels — details in the confirmation email.",
    color: "#ff006a",
  },
  {
    q: "How are prizes distributed?",
    a: "Prizes are awarded at the closing ceremony on Day 4. Cash prizes are transferred via bank transfer within 7 working days. Trophies and certificates are given on the spot.",
    color: "#00f0ff",
  },
  {
    q: "Can I register for multiple events?",
    a: "Yes — you can register for as many events as you like during sign-up, and add more on-site. If two events clash on schedule, you'll need to choose one.",
    color: "#ff00ff",
  },
];

function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="relative py-28 bg-[#0d0d18]" id="faq">
      <div className="absolute inset-0 grid-bg opacity-[0.03]" />

      <div className="relative max-w-3xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <GlitchText as="h2" className="text-5xl md:text-6xl font-black mb-4 glow-text-purple">
            FAQ
          </GlitchText>
          <p className="text-gray-500 text-sm" style={{ fontFamily: "Rajdhani, sans-serif" }}>
            Everything you need to know before you register
          </p>
        </motion.div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
              >
                <div
                  className="rounded-xl overflow-hidden"
                  style={{
                    border: `1px solid ${isOpen ? faq.color + "40" : "rgba(255,255,255,0.06)"}`,
                    background: isOpen ? `${faq.color}08` : "rgba(20,20,31,0.6)",
                    transition: "border-color 0.3s, background 0.3s",
                    boxShadow: isOpen ? `0 0 24px ${faq.color}18` : "none",
                  }}
                >
                  <button
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                  >
                    <span
                      className="text-base font-bold text-white"
                      style={{ fontFamily: "Rajdhani, sans-serif" }}
                    >
                      {faq.q}
                    </span>
                    <motion.div
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.25 }}
                      className="shrink-0"
                      style={{ color: isOpen ? faq.color : "#555" }}
                    >
                      <ChevronDown size={18} />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: "easeInOut" }}
                        style={{ overflow: "hidden" }}
                      >
                        <div className="px-6 pb-5">
                          <div
                            className="w-8 h-px mb-3"
                            style={{ background: `linear-gradient(to right, ${faq.color}, transparent)` }}
                          />
                          <p
                            className="text-gray-400 text-sm leading-relaxed"
                            style={{ fontFamily: "Rajdhani, sans-serif" }}
                          >
                            {faq.a}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Still have questions CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center mt-12"
        >
          <p className="text-gray-600 text-sm" style={{ fontFamily: "Rajdhani, sans-serif" }}>
            Still have questions?{" "}
            <a
              href="mailto:techfest@tcscit.in"
              className="text-[#00f0ff] hover:underline transition-colors"
            >
              Email us at techfest@tcscit.in
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
