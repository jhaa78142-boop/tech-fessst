import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";

interface PreloaderProps { onComplete: () => void; }

// ═══════════════════════════════════════════════════════════════════
//  CINEMATIC OPENING — BEATS IIT BOMBAY
//
//  ACT 1 · WORMHOLE    — Particle vortex tunnel rushes toward camera
//  ACT 2 · GRID        — Infinite 3D perspective grid materializes
//  ACT 3 · TERMINAL    — System boot lines with typewriter precision
//  ACT 4 · FORGE       — Letters slam in like hot metal
//  ACT 5 · PULSE       — Everything breathes — energy ripple outward
//  ACT 6 · BREACH      — Screen SHATTERS into the site
// ═══════════════════════════════════════════════════════════════════

type Act = "wormhole" | "grid" | "terminal" | "forge" | "pulse" | "breach" | "done";

const BOOT_LINES = [
  { t: "TCSC-IT PARADIGM KERNEL v2.026.......", c: "#00f0ff", ms: 0 },
  { t: "NEURAL MATRIX.................. [OK]", c: "#00ff88", ms: 300 },
  { t: "QUANTUM EVENT MANIFOLD......... [OK]", c: "#00ff88", ms: 560 },
  { t: "HOLOGRAPHIC RENDERER........... [OK]", c: "#00ff88", ms: 800 },
  { t: "PARTICIPANTS ONLINE: 50,000+", c: "#aaaacc", ms: 1030 },
  { t: "PRIZE POOL: ₹15,00,000 CONFIRMED", c: "#ff00ff", ms: 1240 },
  { t: "▶  ALL SYSTEMS NOMINAL. ENTERING.", c: "#ffffff", ms: 1440 },
];

// ── Wormhole canvas — pure maths, no libraries ────────────────────
function WormholeCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d")!;
    let raf: number, t = 0;
    const resize = () => { c.width = innerWidth; c.height = innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    // 2000 particles in a tunnel — each has a Z depth
    const N = 2000;
    const pts = Array.from({ length: N }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      r: Math.random() * 0.4 + 0.05,        // normalized radius
      z: Math.random(),                       // depth 0..1
      speed: Math.random() * 0.006 + 0.003,
      color: Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? 1 : 2,
    }));

    const COLORS = ["0,240,255", "112,0,255", "255,0,255"];

    const draw = () => {
      raf = requestAnimationFrame(draw);
      t += 0.016;

      // Cinematic fade — slower near start gives motion blur feel
      ctx.fillStyle = "rgba(0,0,6,0.25)";
      ctx.fillRect(0, 0, c.width, c.height);

      const cx = c.width / 2, cy = c.height / 2;
      const maxR = Math.min(c.width, c.height) * 0.48;

      for (const p of pts) {
        // Move toward camera
        p.z -= p.speed;
        if (p.z <= 0) { p.z = 1; p.angle = Math.random() * Math.PI * 2; p.r = Math.random() * 0.4 + 0.05; }

        // Project: closer = bigger, faster, brighter
        const invZ = 1 - p.z;
        const screenR = p.r * maxR * invZ * invZ; // perspective: shrinks with depth
        const x = cx + Math.cos(p.angle + t * 0.3) * screenR;
        const y = cy + Math.sin(p.angle + t * 0.3) * screenR;
        const size = (1 - p.z) * 2.5;
        const alpha = Math.pow(1 - p.z, 2) * 0.8 + 0.05;

        ctx.beginPath();
        ctx.arc(x, y, Math.max(size, 0.3), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${COLORS[p.color]},${alpha})`;
        ctx.fill();
      }

      // Central vortex glow
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.3);
      grad.addColorStop(0, `rgba(0,240,255,${0.04 + 0.03 * Math.sin(t * 2)})`);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, c.width, c.height);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" />;
}

// ── Grid canvas — 3D perspective grid materializing ───────────────
function GridCanvas({ progress }: { progress: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const progRef = useRef(progress);
  progRef.current = progress;

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d")!;
    let raf: number, t = 0;
    const resize = () => { c.width = innerWidth; c.height = innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      raf = requestAnimationFrame(draw);
      t += 0.012;
      ctx.clearRect(0, 0, c.width, c.height);

      const p = progRef.current;
      const cx = c.width / 2, cy = c.height * 0.72;
      const COLS = 24, ROWS = 18;
      const SPREAD = c.width * 0.9;
      const DEPTH = c.height * 1.2;

      // Horizon fog gradient
      const fog = ctx.createLinearGradient(0, cy - 80, 0, c.height);
      fog.addColorStop(0, "rgba(0,0,8,0)");
      fog.addColorStop(1, "rgba(0,0,8,0.7)");

      ctx.save();
      for (let col = 0; col <= COLS; col++) {
        const xNorm = col / COLS - 0.5;
        // Each line appears with a stagger based on distance from center
        const lineDelay = 1 - Math.abs(xNorm) * 2;
        const lineP = Math.max(0, Math.min(1, (p - (1 - lineDelay) * 0.4) * 3));
        if (lineP <= 0) continue;

        ctx.beginPath();
        ctx.moveTo(cx + xNorm * SPREAD, cy);
        ctx.lineTo(cx + xNorm * SPREAD * 8, cy + DEPTH);
        ctx.strokeStyle = `rgba(0,240,255,${lineP * 0.12})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      for (let row = 1; row <= ROWS; row++) {
        const rowP = Math.max(0, Math.min(1, (p - row / ROWS * 0.6) * 4));
        if (rowP <= 0) continue;
        const ry = cy + (row / ROWS) * DEPTH;
        const rx = (row / ROWS) * SPREAD * 4;
        ctx.beginPath();
        ctx.moveTo(cx - rx, ry);
        ctx.lineTo(cx + rx, ry);
        ctx.strokeStyle = `rgba(0,240,255,${rowP * 0.09})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Animated scan line traveling through grid
      const scanY = cy + ((t * 0.4) % 1) * DEPTH;
      const scanRow = (scanY - cy) / DEPTH;
      const scanX = scanRow * SPREAD * 4;
      ctx.beginPath();
      ctx.moveTo(cx - scanX, scanY);
      ctx.lineTo(cx + scanX, scanY);
      ctx.strokeStyle = `rgba(0,240,255,${p * 0.5})`;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.restore();

      // Top vignette
      const topFog = ctx.createLinearGradient(0, 0, 0, cy);
      topFog.addColorStop(0, "rgba(0,0,8,1)");
      topFog.addColorStop(1, "rgba(0,0,8,0)");
      ctx.fillStyle = topFog;
      ctx.fillRect(0, 0, c.width, cy);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" />;
}

// ── Background star-field (persists through all acts) ─────────────
function StarField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d")!;
    let raf: number, t = 0;
    const resize = () => { c.width = innerWidth; c.height = innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const STARS = Array.from({ length: 300 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.3 + 0.1,
      a: Math.random() * 0.7 + 0.05,
      ph: Math.random() * Math.PI * 2,
      spd: Math.random() * 0.018 + 0.006,
    }));
    const draw = () => {
      raf = requestAnimationFrame(draw);
      t += 0.01;
      ctx.clearRect(0, 0, c.width, c.height);
      for (const s of STARS) {
        const tw = 0.5 + 0.5 * Math.sin(t * s.spd * 70 + s.ph);
        ctx.beginPath();
        ctx.arc(s.x * c.width, s.y * c.height, s.r * (0.6 + 0.4 * tw), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,220,255,${s.a * tw})`;
        ctx.fill();
      }
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full opacity-60" />;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [act, setAct] = useState<Act>("wormhole");
  const [progress, setProgress] = useState(0);
  const [gridProgress, setGridProgress] = useState(0);
  const [lines, setLines] = useState<number[]>([]);
  const [pct, setPct] = useState(0);
  const [forgeLetters, setForgeLetters] = useState<number[]>([]);
  const [pulseRings, setPulseRings] = useState(false);
  const [shatter, setShatter] = useState(false);
  const [flashCount, setFlashCount] = useState(0);

  const wait = useCallback((ms: number) => new Promise<void>(r => setTimeout(r, ms)), []);

  // ── Grid progress animator ─────────────────────────────────────
  useEffect(() => {
    if (act !== "grid") return;
    let p = 0;
    const iv = setInterval(() => {
      p = Math.min(p + 0.012, 1);
      setGridProgress(p);
      if (p >= 1) clearInterval(iv);
    }, 16);
    return () => clearInterval(iv);
  }, [act]);

  // ── Master sequence ────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      // ACT 1: WORMHOLE — 2.2s
      await wait(2200);

      // ACT 2: GRID — 1.8s
      setAct("grid");
      await wait(1800);

      // ACT 3: TERMINAL — staggered boot lines
      setAct("terminal");
      let p = 0;
      for (let i = 0; i < BOOT_LINES.length; i++) {
        const delay = i === 0 ? 0 : BOOT_LINES[i].ms - BOOT_LINES[i - 1].ms;
        await wait(delay);
        setLines(prev => [...prev, i]);
        const tgt = Math.round(((i + 1) / BOOT_LINES.length) * 100);
        while (p < tgt) { await wait(6); p++; setPct(p); }
      }
      await wait(350);

      // ACT 4: FORGE — letters appear one by one, fast
      setAct("forge");
      for (let i = 0; i < 8; i++) {
        await wait(70 + i * 15);
        setForgeLetters(prev => [...prev, i]);
      }
      await wait(600);

      // ACT 5: PULSE
      setAct("pulse");
      setPulseRings(true);
      await wait(1000);

      // ACT 6: BREACH — 3 flash frames then shatter
      for (let f = 0; f < 3; f++) {
        setFlashCount(f + 1);
        await wait(55);
        setFlashCount(0);
        await wait(45);
      }
      setShatter(true);
      await wait(180);
      setAct("breach");
      await wait(750);
      setAct("done");
      onComplete();
    })();
  }, [wait, onComplete]);

  const LETTERS = "TECHFEST".split("");
  const LETTER_COLORS = ["#00f0ff","#00e8f0","#ffffff","#ffffff","#ffffff","#ffffff","#00e8f0","#00f0ff"];

  return (
    <AnimatePresence>
      {act !== "done" && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[99999] overflow-hidden select-none cursor-none"
          style={{ background: "#00000a" }}
          exit={{ opacity: 0, filter: "brightness(4) blur(4px)" }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* ── Persistent star field ── */}
          <StarField />

          {/* ── Radial edge vignette ── */}
          <div className="absolute inset-0 pointer-events-none z-10"
            style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 30%, rgba(0,0,6,0.82) 100%)" }} />

          {/* ── HUD frame (after wormhole) ── */}
          <AnimatePresence>
            {act !== "wormhole" && (
              <motion.div key="hud" className="absolute inset-0 z-20 pointer-events-none"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                {/* Corner brackets */}
                {[
                  { style: { top: 20, left: 20 }, cls: "border-t-2 border-l-2" },
                  { style: { top: 20, right: 20 }, cls: "border-t-2 border-r-2" },
                  { style: { bottom: 20, left: 20 }, cls: "border-b-2 border-l-2" },
                  { style: { bottom: 20, right: 20 }, cls: "border-b-2 border-r-2" },
                ].map((b, i) => (
                  <motion.div key={i} className={`absolute border-[#00f0ff]/55 ${b.cls}`}
                    style={{ ...b.style, width: 44, height: 44 }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.06, duration: 0.35, ease: [0.22,1,0.36,1] }} />
                ))}
                {/* Top label */}
                <motion.div className="absolute top-7 left-1/2 -translate-x-1/2 whitespace-nowrap"
                  style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.35em", color: "rgba(0,240,255,0.35)" }}
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  PARADIGM_INIT · TCSC-IT · v2.026
                </motion.div>
                {/* Bottom label */}
                <motion.div className="absolute bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap"
                  style={{ fontFamily: "monospace", fontSize: 9, letterSpacing: "0.28em", color: "rgba(0,240,255,0.2)" }}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  DEC 22–25 · 2026 · SECURE CHANNEL
                </motion.div>
                {/* Side data */}
                <motion.div className="absolute top-1/2 left-6 -translate-y-1/2 hidden sm:flex flex-col gap-1"
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                  {["◈ ONLINE", "◈ SECURE", "◈ SYNCED"].map((t, i) => (
                    <div key={i} style={{ fontFamily: "monospace", fontSize: 9, color: "rgba(0,240,255,0.28)", letterSpacing: "0.12em" }}>{t}</div>
                  ))}
                </motion.div>
                <motion.div className="absolute top-1/2 right-6 -translate-y-1/2 hidden sm:flex flex-col gap-1 items-end"
                  initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                  {["NODES: 2048 ◈", "UPTIME: 99.97% ◈", "LATENCY: 2ms ◈"].map((t, i) => (
                    <div key={i} style={{ fontFamily: "monospace", fontSize: 9, color: "rgba(0,240,255,0.28)", letterSpacing: "0.12em" }}>{t}</div>
                  ))}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ══════════ ACT 1: WORMHOLE ══════════ */}
          <AnimatePresence>
            {act === "wormhole" && (
              <motion.div key="wormhole" className="absolute inset-0 z-0"
                exit={{ opacity: 0, scale: 1.08 }}
                transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}>
                <WormholeCanvas />
                {/* Central lens flare */}
                <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  animate={{ opacity: [0, 0.6, 0.2, 0.7, 0.1, 0.5] }}
                  transition={{ duration: 2, times: [0, 0.2, 0.4, 0.6, 0.8, 1] }}>
                  <div className="w-4 h-4 rounded-full"
                    style={{ background: "#fff", boxShadow: "0 0 20px 10px rgba(0,240,255,0.8), 0 0 80px 40px rgba(0,240,255,0.4), 0 0 160px 80px rgba(112,0,255,0.2)" }} />
                </motion.div>
                {/* Opening title card — faint */}
                <motion.div className="absolute bottom-16 left-1/2 -translate-x-1/2 text-center"
                  initial={{ opacity: 0 }} animate={{ opacity: [0,0.6,0.6,0] }}
                  transition={{ duration: 1.8, times: [0,0.2,0.8,1], delay: 0.3 }}>
                  <div style={{ fontFamily: "Orbitron, sans-serif", fontSize: "clamp(0.55rem, 1.5vw, 0.75rem)", letterSpacing: "0.6em", color: "rgba(0,240,255,0.5)" }}>
                    INITIATING SEQUENCE
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ══════════ ACT 2: GRID ══════════ */}
          <AnimatePresence>
            {act === "grid" && (
              <motion.div key="grid" className="absolute inset-0 z-0"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                <GridCanvas progress={gridProgress} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* ══════════ ACT 3 + 4 + 5: TERMINAL + FORGE + PULSE ══════════ */}
          <AnimatePresence>
            {(act === "terminal" || act === "forge" || act === "pulse") && (
              <motion.div key="main-content"
                className="absolute inset-0 z-30 flex flex-col items-center justify-center px-4"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -30, scale: 0.97 }}
                transition={{ duration: 0.35 }}>

                {/* Background grid persists */}
                <GridCanvas progress={1} />

                {/* ── TERMINAL (fades out during forge) ── */}
                <AnimatePresence>
                  {act === "terminal" && (
                    <motion.div key="terminal"
                      className="absolute inset-0 flex flex-col items-center justify-center px-4"
                      exit={{ opacity: 0, y: -50, filter: "blur(8px)" }}
                      transition={{ duration: 0.5 }}>
                      {/* Terminal window */}
                      <motion.div
                        className="relative w-full max-w-[500px] rounded-2xl overflow-hidden z-10"
                        style={{
                          background: "rgba(0,1,14,0.97)",
                          border: "1px solid rgba(0,240,255,0.22)",
                          boxShadow: "0 0 0 1px rgba(0,240,255,0.06), 0 50px 100px rgba(0,0,0,0.9), inset 0 1px 0 rgba(0,240,255,0.14)",
                        }}
                        initial={{ y: 50, opacity: 0, scale: 0.94 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        transition={{ delay: 0.05, type: "spring", stiffness: 240, damping: 26 }}>
                        {/* Title bar */}
                        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.04]"
                          style={{ background: "rgba(0,240,255,0.03)" }}>
                          <div className="flex gap-1.5">
                            {["#ff5f57","#ffbd2e","#28c840"].map((c,i)=>(
                              <div key={i} className="w-3 h-3 rounded-full" style={{background:c,opacity:0.9}} />
                            ))}
                          </div>
                          <span className="ml-3" style={{fontFamily:"monospace",fontSize:10,color:"rgba(255,255,255,0.18)"}}>
                            root@tcsc-it — paradigm_boot.sh
                          </span>
                          <div className="ml-auto flex gap-1 items-end pb-0.5">
                            {[5,8,11].map((h,i)=>(
                              <motion.div key={i} style={{width:3,height:h,background:"#00f0ff",borderRadius:2,opacity:0.7}}
                                animate={{scaleY:[0.3,1,0.3]}}
                                transition={{duration:0.75,repeat:Infinity,delay:i*0.18,ease:"easeInOut"}} />
                            ))}
                          </div>
                        </div>
                        {/* Body */}
                        <div className="p-5 min-h-[210px] space-y-1.5" style={{fontFamily:"monospace",fontSize:12}}>
                          <p className="mb-3" style={{color:"rgba(255,255,255,0.18)",fontSize:11}}>
                            $ sudo ./boot_paradigm.sh --mode=full --year=2026
                          </p>
                          {BOOT_LINES.map((line,i)=>(
                            <AnimatePresence key={i}>
                              {lines.includes(i) && (
                                <motion.div className="flex items-center gap-2"
                                  initial={{opacity:0,x:-14}} animate={{opacity:1,x:0}} transition={{duration:0.16}}>
                                  <span style={{color:line.c==="00ff88"?"#00ff88":line.c==="ff00ff"?"#ff00ff":line.c==="#ffffff"?"#fff":line.c}}>›</span>
                                  <span style={{color:line.c}}>{line.t}</span>
                                  {i===lines[lines.length-1] && (
                                    <motion.span className="inline-block w-[7px] h-[13px]"
                                      style={{background:line.c,verticalAlign:"middle"}}
                                      animate={{opacity:[1,0,1]}} transition={{duration:0.5,repeat:Infinity}} />
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          ))}
                        </div>
                      </motion.div>

                      {/* Progress bar */}
                      <motion.div className="relative z-10 w-full max-w-[500px] mt-5"
                        initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.3}}>
                        <div className="flex justify-between mb-2" style={{fontFamily:"monospace",fontSize:10,letterSpacing:"0.18em"}}>
                          <span style={{color:"rgba(255,255,255,0.22)"}}>LOADING PARADIGM</span>
                          <span style={{color:pct===100?"#00ff88":"#00f0ff"}}>{pct}%</span>
                        </div>
                        <div className="relative h-[2px] w-full rounded-full overflow-hidden" style={{background:"rgba(255,255,255,0.05)"}}>
                          <motion.div className="absolute inset-y-0 left-0 rounded-full overflow-hidden"
                            style={{width:`${pct}%`,background:"linear-gradient(90deg,#00f0ff,#7000ff,#ff00ff)"}}>
                            <motion.div className="absolute inset-0"
                              style={{background:"linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)",backgroundSize:"50px 100%"}}
                              animate={{backgroundPosition:["-50px 0","200px 0"]}}
                              transition={{duration:0.85,repeat:Infinity,ease:"linear"}} />
                          </motion.div>
                        </div>
                        <div className="flex mt-2" style={{justifyContent:"space-between"}}>
                          {[0,25,50,75,100].map(t=>(
                            <div key={t} className="w-px h-2 transition-colors duration-200"
                              style={{background:pct>=t?"rgba(0,240,255,0.55)":"rgba(255,255,255,0.06)"}} />
                          ))}
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* ── FORGE + PULSE ── */}
                <AnimatePresence>
                  {(act === "forge" || act === "pulse") && (
                    <motion.div key="forge"
                      className="absolute inset-0 flex flex-col items-center justify-center"
                      initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.25}}>

                      {/* Energy rings — expand on pulse */}
                      {[130,230,340,470,620].map((d,i)=>(
                        <motion.div key={i}
                          className="absolute rounded-full pointer-events-none"
                          style={{
                            width:d, height:d,
                            border:`1px solid rgba(${i%2===0?"0,240,255":"112,0,255"},${0.22-i*0.032})`,
                          }}
                          initial={{scale:0,opacity:0,rotate:0}}
                          animate={{
                            scale: act==="pulse" ? [1,1.08,1] : 1,
                            opacity:1,
                            rotate:i%2===0?360:-360,
                          }}
                          transition={{
                            scale:{duration:1.2,repeat:Infinity,ease:"easeInOut"},
                            opacity:{delay:i*0.06,duration:0.5},
                            rotate:{duration:9+i*3,repeat:Infinity,ease:"linear"},
                          }} />
                      ))}

                      {/* Central glow bloom */}
                      <motion.div className="absolute rounded-full blur-3xl pointer-events-none"
                        style={{width:400,height:400,background:"radial-gradient(circle,rgba(0,240,255,0.16) 0%,rgba(112,0,255,0.1) 45%,transparent 70%)"}}
                        initial={{scale:0}} animate={{scale:1}} transition={{duration:0.6,ease:"easeOut"}} />

                      {/* Radial burst lines */}
                      {Array.from({length:16},(_, i)=>(
                        <motion.div key={i}
                          className="absolute pointer-events-none"
                          style={{
                            width:1, height:60+((i%4)*18),
                            background:`linear-gradient(to top,rgba(${i%2===0?"0,240,255":"112,0,255"},0.55),transparent)`,
                            transformOrigin:"bottom center",
                            left:"calc(50% - 0.5px)", bottom:"50%",
                            transform:`rotate(${i*22.5}deg)`,
                          }}
                          initial={{scaleY:0,opacity:0}}
                          animate={{scaleY:1,opacity:[0,0.8,0]}}
                          transition={{delay:i*0.02,duration:0.6,ease:"easeOut"}} />
                      ))}

                      {/* ── THE LOGO LETTERS ── */}
                      <div className="relative z-10" style={{perspective:"900px",perspectiveOrigin:"50% 60%"}}>
                        <div className="flex items-center" style={{gap:"clamp(1px,0.6vw,9px)"}}>
                          {LETTERS.map((letter,i)=>(
                            <AnimatePresence key={i}>
                              {forgeLetters.includes(i) && (
                                <motion.span
                                  style={{
                                    fontFamily:"Orbitron, sans-serif",
                                    fontSize:"clamp(2.6rem,10.5vw,9.5rem)",
                                    fontWeight:900,
                                    lineHeight:1,
                                    color:LETTER_COLORS[i],
                                    textShadow:[
                                      `0 0 25px rgba(0,240,255,0.95)`,
                                      `0 0 55px rgba(0,240,255,0.5)`,
                                      `0 0 110px rgba(0,240,255,0.2)`,
                                    ].join(","),
                                    display:"inline-block",
                                    willChange:"transform",
                                  }}
                                  initial={{
                                    y:-80, opacity:0, rotateX:-90,
                                    filter:"blur(22px) brightness(3)",
                                    textShadow:"0 0 80px rgba(0,240,255,2)",
                                  }}
                                  animate={{
                                    y:0, opacity:1, rotateX:0,
                                    filter:"blur(0px) brightness(1)",
                                    textShadow:[
                                      "0 0 25px rgba(0,240,255,0.95),0 0 55px rgba(0,240,255,0.5)",
                                      "0 0 40px rgba(0,240,255,1),0 0 80px rgba(0,240,255,0.7)",
                                      "0 0 25px rgba(0,240,255,0.95),0 0 55px rgba(0,240,255,0.5)",
                                    ],
                                  }}
                                  transition={{
                                    y:{type:"spring",stiffness:320,damping:20},
                                    opacity:{duration:0.18},
                                    rotateX:{type:"spring",stiffness:280,damping:18},
                                    filter:{duration:0.3},
                                    textShadow:{duration:2,repeat:Infinity,ease:"easeInOut",delay:i*0.1},
                                  }}>
                                  {letter}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          ))}
                        </div>

                        {/* Underline — sweeps in after all letters */}
                        <AnimatePresence>
                          {forgeLetters.length === 8 && (
                            <motion.div className="mt-1 mx-auto"
                              style={{height:"1.5px"}}
                              initial={{scaleX:0,opacity:0}} animate={{scaleX:1,opacity:1}}
                              transition={{duration:0.7,ease:[0.22,1,0.36,1]}}>
                              <div style={{height:"100%",background:"linear-gradient(90deg,transparent,#00f0ff 20%,#7000ff 50%,#ff00ff 80%,transparent)"}} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* TCSC-IT subtitle */}
                      <AnimatePresence>
                        {forgeLetters.length === 8 && (
                          <motion.div className="relative z-10 mt-5"
                            style={{fontFamily:"Orbitron, sans-serif",fontSize:"clamp(0.5rem,1.8vw,0.85rem)",
                              letterSpacing:"0.7em",color:"rgba(0,240,255,0.6)",fontWeight:500}}
                            initial={{opacity:0,letterSpacing:"0.2em"}}
                            animate={{opacity:1,letterSpacing:"0.7em"}}
                            transition={{delay:0.2,duration:0.9}}>
                            T C S C — I T
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Theme pill */}
                      <AnimatePresence>
                        {forgeLetters.length === 8 && (
                          <motion.div className="relative z-10 mt-5 px-5 py-2 rounded-full"
                            style={{
                              fontFamily:"Orbitron, sans-serif",
                              fontSize:"clamp(0.58rem,1.4vw,0.72rem)",
                              letterSpacing:"0.28em",
                              color:"#ff00ff",
                              border:"1px solid rgba(255,0,255,0.42)",
                              background:"rgba(255,0,255,0.07)",
                              boxShadow:"0 0 25px rgba(255,0,255,0.1),inset 0 1px 0 rgba(255,255,255,0.07)",
                            }}
                            initial={{opacity:0,y:14,scale:0.88}}
                            animate={{opacity:1,y:0,scale:1}}
                            transition={{delay:0.5,type:"spring",stiffness:210}}>
                            A SIMULATED PARADIGM · DEC 22–25
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Pulsing enter text */}
                      <AnimatePresence>
                        {act === "pulse" && (
                          <motion.div className="relative z-10 mt-9 flex items-center gap-5"
                            initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.2}}>
                            <div style={{width:55,height:1,background:"linear-gradient(90deg,transparent,rgba(0,240,255,0.45))"}} />
                            <motion.span style={{fontFamily:"monospace",fontSize:"clamp(8px,1.2vw,10px)",
                              letterSpacing:"0.5em",color:"rgba(255,255,255,0.28)"}}
                              animate={{opacity:[0.25,1,0.25]}} transition={{duration:1.5,repeat:Infinity}}>
                              ENTERING PARADIGM
                            </motion.span>
                            <div style={{width:55,height:1,background:"linear-gradient(90deg,rgba(255,0,255,0.45),transparent)"}} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ══════════ FLASH FRAMES ══════════ */}
          <AnimatePresence>
            {flashCount > 0 && (
              <motion.div key={`flash-${flashCount}`}
                className="absolute inset-0 z-[9996] pointer-events-none"
                style={{background:`rgba(${flashCount===2?"255,255,255":"0,240,255"},${flashCount===2?0.7:0.4})`}}
                initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                transition={{duration:0.03}} />
            )}
          </AnimatePresence>

          {/* ══════════ SHATTER / BREACH ══════════ */}
          {shatter && (
            <>
              {/* Top curtain tears up */}
              <motion.div className="absolute top-0 left-0 right-0 z-[9997]"
                style={{height:"50%",background:"#00000a",transformOrigin:"top"}}
                animate={{scaleY:0}} transition={{duration:0.52,ease:[0.76,0,0.24,1]}} />
              {/* Bottom curtain tears down */}
              <motion.div className="absolute bottom-0 left-0 right-0 z-[9997]"
                style={{height:"50%",background:"#00000a",transformOrigin:"bottom"}}
                animate={{scaleY:0}} transition={{duration:0.52,ease:[0.76,0,0.24,1]}} />
              {/* Center glow burst */}
              <motion.div className="absolute inset-0 z-[9996] flex items-center justify-center pointer-events-none"
                initial={{opacity:1}} animate={{opacity:0}} transition={{duration:0.5,delay:0.1}}>
                <div style={{width:2,height:2,borderRadius:"50%",
                  boxShadow:"0 0 0 0 rgba(0,240,255,1),0 0 60px 30px rgba(0,240,255,0.8),0 0 200px 100px rgba(0,240,255,0.3)"}} />
              </motion.div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
