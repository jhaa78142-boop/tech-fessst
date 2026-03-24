import { useState, useMemo, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Code, Cpu, Rocket, Lightbulb, Gamepad2, Microscope, Wrench, Radio, Sparkles, Search, X, Users, Clock, Trophy, ChevronRight, Share2, Twitter } from "lucide-react";
import { HolographicCard } from "./HolographicCard";
import { GlitchText } from "./GlitchText";
import { usePageTitle } from "./usePageTitle";
import { toast } from "sonner";

// ─── Data ────────────────────────────────────────────────────────────────────

interface EventItem {
  name: string;
  prize: string;
  participants: string;
  difficulty: "Medium" | "Hard" | "Expert";
  duration: string;
  teamSize: string;
  description: string;
  rules: string[];
}

interface Category {
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  gradient: string;
  glowColor: string;
  events: EventItem[];
}

const categories: Category[] = [
  {
    name: "PROGRAMMING", icon: Code,
    gradient: "from-[#00f0ff] to-[#0088ff]", glowColor: "#00f0ff",
    events: [
      { name: "Code Rush", prize: "$10,000", participants: "500+", difficulty: "Hard", duration: "6h", teamSize: "1–2", description: "A high-speed competitive programming contest across data structures, algorithms, and system design under strict time pressure.", rules: ["Solo or pairs allowed", "No internet access", "3 problems — 6 hours", "Top 3 teams win"] },
      { name: "AI Challenge", prize: "$15,000", participants: "300+", difficulty: "Expert", duration: "24h", teamSize: "2–4", description: "Build and deploy a working ML solution to a real-world problem statement released at the start. Models are judged on accuracy, efficiency, and presentation.", rules: ["Teams of 2–4", "Problem revealed at kickoff", "All frameworks allowed", "Live demo required"] },
      { name: "Cyber Security CTF", prize: "$12,000", participants: "400+", difficulty: "Hard", duration: "12h", teamSize: "1–3", description: "Capture The Flag — crack encrypted flags hidden across web, binary, forensics, and reverse engineering challenges.", rules: ["Max 3 per team", "Online scoreboard", "No DoS attacks", "Hints available at cost"] },
    ],
  },
  {
    name: "ROBOTICS", icon: Cpu,
    gradient: "from-[#ff00ff] to-[#ff0088]", glowColor: "#ff00ff",
    events: [
      { name: "RoboWars", prize: "$20,000", participants: "200+", difficulty: "Expert", duration: "4h", teamSize: "3–6", description: "Combat robotics arena. Build a robot to destroy opponents in a 4×4m arena. Weight classes: lightweight (< 5kg) and heavyweight (< 15kg).", rules: ["Bot weight limits enforced", "No projectiles/lasers", "2-min rounds", "Double elimination"] },
      { name: "Line Follower", prize: "$5,000", participants: "150+", difficulty: "Medium", duration: "2h", teamSize: "1–2", description: "Design an autonomous robot that follows a complex line track with sharp turns, intersections, and obstacles as fast as possible.", rules: ["Max size 30×30cm", "Autonomous only", "3 trial runs", "Fastest time wins"] },
      { name: "Autonomous Navigation", prize: "$8,000", participants: "100+", difficulty: "Hard", duration: "3h", teamSize: "2–4", description: "Navigate a robot through an unknown maze without human control. Robot must map and traverse the environment using onboard sensors.", rules: ["No prior map access", "ROS/Arduino allowed", "30-min time limit per run", "Penalty for wall hits"] },
    ],
  },
  {
    name: "INNOVATION", icon: Lightbulb,
    gradient: "from-[#ffff00] to-[#ff8800]", glowColor: "#ffff00",
    events: [
      { name: "Startup Pitch", prize: "$25,000", participants: "100+", difficulty: "Expert", duration: "10min", teamSize: "1–5", description: "Pitch your startup idea to a panel of VCs and industry leaders. Present problem, solution, market, and traction in 10 minutes.", rules: ["10-min pitch + 5-min QA", "Deck required (max 12 slides)", "Working prototype preferred", "Open to all domains"] },
      { name: "Product Design", prize: "$10,000", participants: "200+", difficulty: "Medium", duration: "8h", teamSize: "2–3", description: "Design a full UI/UX product (web or mobile) solving a given problem. Judged on user research, interaction design, and presentation.", rules: ["Figma/Adobe XD allowed", "8h to build", "Present to 3 judges", "Prototype must be interactive"] },
      { name: "Social Impact", prize: "$8,000", participants: "150+", difficulty: "Medium", duration: "6h", teamSize: "2–4", description: "Build a tech solution addressing a social or environmental challenge. Emphasis on feasibility, scalability, and real-world impact.", rules: ["Problem statement released at start", "Any tech stack", "5-min demo + 5-min QA", "Impact metrics required"] },
    ],
  },
  {
    name: "AEROSPACE", icon: Rocket,
    gradient: "from-[#ff006a] to-[#ff0000]", glowColor: "#ff006a",
    events: [
      { name: "Drone Racing", prize: "$15,000", participants: "100+", difficulty: "Hard", duration: "2h", teamSize: "1–2", description: "FPV drone racing through a 3D obstacle course. Trials + knockout format. Must use provided FPV controller or approved equivalent.", rules: ["Drone weight < 500g", "FPV only", "Qualifying + finals", "Crash = restart"] },
      { name: "Model Rocketry", prize: "$7,000", participants: "80+", difficulty: "Medium", duration: "4h", teamSize: "2–3", description: "Build and launch a model rocket that achieves the target altitude and returns safely via parachute deployment.", rules: ["Commercial motors only", "Max altitude 300m", "Recovery system mandatory", "Judged on accuracy & safety"] },
      { name: "UAV Challenge", prize: "$10,000", participants: "60+", difficulty: "Expert", duration: "3h", teamSize: "2–4", description: "Design and fly a custom UAV through a defined mission: payload drop, aerial mapping, or search and rescue simulation.", rules: ["Custom build required", "Autonomous flight bonus", "GPS must be functional", "Safety officer present"] },
    ],
  },
  {
    name: "GAMING", icon: Gamepad2,
    gradient: "from-[#00ff88] to-[#00ff00]", glowColor: "#00ff88",
    events: [
      { name: "eSports Tournament", prize: "$30,000", participants: "1000+", difficulty: "Expert", duration: "8h", teamSize: "5", description: "Official BGMI and Valorant tournament with bracket-format playoffs. Streamed live on the main stage.", rules: ["5v5 format", "Official accounts required", "No cheats/mods", "Team captain registers"] },
      { name: "VR Challenge", prize: "$8,000", participants: "200+", difficulty: "Medium", duration: "3h", teamSize: "1–2", description: "Compete in VR reaction, puzzle, and endurance games on the main stage. All equipment provided.", rules: ["Equipment provided", "3 game rounds", "Combined score wins", "Open registration"] },
      { name: "Game Development", prize: "$12,000", participants: "150+", difficulty: "Hard", duration: "24h", teamSize: "1–4", description: "Build a complete playable game in 24 hours around a secret theme revealed at kickoff. Any engine allowed.", rules: ["Theme revealed at start", "Any game engine", "Must be original", "5-min live demo"] },
    ],
  },
  {
    name: "SCIENCE", icon: Microscope,
    gradient: "from-[#7000ff] to-[#4400ff]", glowColor: "#7000ff",
    events: [
      { name: "Chemistry Quiz", prize: "$3,000", participants: "300+", difficulty: "Medium", duration: "2h", teamSize: "2", description: "MCQ + written rounds covering organic, inorganic, and physical chemistry at undergraduate level.", rules: ["Teams of 2", "No calculators in round 1", "Periodic table provided", "Tie-breaker round if needed"] },
      { name: "Physics Olympiad", prize: "$5,000", participants: "250+", difficulty: "Hard", duration: "3h", teamSize: "1", description: "Individual physics problem-solving competition. Mix of theoretical derivations and experimental design questions.", rules: ["Solo only", "Derivations must show working", "Graph paper provided", "Top 10 advance to final"] },
      { name: "Biology Challenge", prize: "$3,000", participants: "200+", difficulty: "Medium", duration: "2h", teamSize: "2", description: "Multiple rounds spanning cell biology, genetics, ecology, and applied life sciences.", rules: ["Teams of 2", "4 rounds total", "Microscope round included", "Lab coat recommended"] },
    ],
  },
  {
    name: "ENGINEERING", icon: Wrench,
    gradient: "from-[#ff8800] to-[#ff4400]", glowColor: "#ff8800",
    events: [
      { name: "Bridge Building", prize: "$6,000", participants: "100+", difficulty: "Hard", duration: "4h", teamSize: "2–3", description: "Build the strongest bridge using only provided balsa wood and adhesive. Judged on load-to-weight ratio.", rules: ["Only provided materials", "Max span 60cm", "Loading test is final", "Must support own weight"] },
      { name: "Mechanical Design", prize: "$8,000", participants: "120+", difficulty: "Expert", duration: "6h", teamSize: "2–3", description: "CAD + physical prototype challenge. Design a mechanism to solve a given engineering problem and present to judges.", rules: ["Fusion 360/SolidWorks", "Printed parts disqualified in round 1", "Working prototype required", "Cost estimate needed"] },
      { name: "CAD Competition", prize: "$5,000", participants: "150+", difficulty: "Medium", duration: "3h", teamSize: "1", description: "Reproduce a complex 3D model from engineering drawings as accurately as possible within the time limit.", rules: ["Solo competition", "SolidWorks provided", "Accuracy is scored", "Reverse engineering allowed"] },
    ],
  },
  {
    name: "ELECTRONICS", icon: Radio,
    gradient: "from-[#ff00aa] to-[#ff00ff]", glowColor: "#ff00aa",
    events: [
      { name: "Circuit Design", prize: "$7,000", participants: "180+", difficulty: "Hard", duration: "5h", teamSize: "1–2", description: "Design, simulate, and optionally build a circuit to solve the given problem. Judged on efficiency, correctness, and component count.", rules: ["LTSpice/Multisim", "Build bonus +20% marks", "Problem released at start", "Components provided if building"] },
      { name: "IoT Challenge", prize: "$10,000", participants: "200+", difficulty: "Expert", duration: "8h", teamSize: "2–4", description: "Build a connected IoT device that solves a real smart-city or industrial problem using microcontrollers and sensors.", rules: ["Arduino/ESP32/RPi allowed", "Cloud platform optional", "Must demo live", "Power constraints apply"] },
      { name: "Hardware Hacking", prize: "$8,000", participants: "150+", difficulty: "Hard", duration: "6h", teamSize: "1–3", description: "Reverse-engineer and exploit hardware systems to extract flags or unlock functionality — ethical hardware CTF.", rules: ["Physical devices provided", "No damage to equipment", "Flags must be documented", "Report required"] },
    ],
  },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  Medium: "#00ff88",
  Hard: "#ffaa00",
  Expert: "#ff4040",
};

// ─── Social share helpers ─────────────────────────────────────────────────────

function shareEvent(eventName: string, prize: string) {
  const text = `🔥 Just discovered "${eventName}" at Techfest 2026 — ${prize} prize pool! Register free at`;
  const url = window.location.href;
  if (navigator.share) {
    navigator.share({ title: `Techfest 2026 — ${eventName}`, text, url }).catch(() => {});
  } else {
    navigator.clipboard.writeText(`${text} ${url}`).then(() =>
      toast.success("Link copied!", { description: "Share it with your team" })
    );
  }
}

function shareOnTwitter(eventName: string, prize: string) {
  const text = encodeURIComponent(`🔥 Competing in "${eventName}" at Techfest 2026 — ${prize} prize pool! Join me 👇`);
  const url = encodeURIComponent(window.location.href);
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank", "noopener,noreferrer,width=550,height=420");
}

function shareOnWhatsApp(eventName: string, prize: string) {
  const text = encodeURIComponent(`🔥 Check out "${eventName}" at Techfest 2026 — ${prize} prize! Register free: ${window.location.href}`);
  window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
}

// ─── Event Detail Modal ───────────────────────────────────────────────────────

interface ModalEvent extends EventItem {
  categoryName: string;
  glowColor: string;
  gradient: string;
  CategoryIcon: React.ComponentType<{ size?: number; className?: string }>;
}

function EventModal({ event, onClose }: { event: ModalEvent; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 80, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 80, opacity: 0, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl"
        style={{ background: "#0e0e1a", border: `1px solid ${event.glowColor}40` }}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={event.name}
      >
        {/* Header gradient band */}
        <div className={`relative p-6 bg-gradient-to-br ${event.gradient} overflow-hidden`}>
          <div className="absolute inset-0 bg-black/60" />
          <motion.div className="absolute -right-6 -top-6 opacity-10" animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
            <event.CategoryIcon size={140} />
          </motion.div>
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] tracking-[0.3em] mb-1 opacity-70" style={{ fontFamily: "Orbitron, sans-serif" }}>{event.categoryName}</p>
              <h2 className="text-2xl font-black text-white" style={{ fontFamily: "Orbitron, sans-serif" }}>{event.name}</h2>
            </div>
            <button onClick={onClose} className="text-white/60 hover:text-white transition-colors p-1 shrink-0" aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick stats row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Trophy, label: "PRIZE", value: event.prize },
              { icon: Clock, label: "DURATION", value: event.duration },
              { icon: Users, label: "TEAM SIZE", value: event.teamSize },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="p-3 rounded-xl text-center" style={{ background: `${event.glowColor}10`, border: `1px solid ${event.glowColor}25` }}>
                <Icon size={14} className="mx-auto mb-1" style={{ color: event.glowColor }} />
                <p className="text-[8px] text-gray-500 mb-1" style={{ fontFamily: "Orbitron, sans-serif" }}>{label}</p>
                <p className="text-sm font-bold text-white" style={{ fontFamily: "Orbitron, sans-serif" }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Difficulty badge */}
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: `${DIFFICULTY_COLORS[event.difficulty]}20`, color: DIFFICULTY_COLORS[event.difficulty], border: `1px solid ${DIFFICULTY_COLORS[event.difficulty]}40`, fontFamily: "Orbitron, sans-serif" }}>
              {event.difficulty}
            </span>
            <span className="text-xs text-gray-500" style={{ fontFamily: "Orbitron, sans-serif" }}>{event.participants} EXPECTED</span>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs text-gray-500 mb-2 tracking-widest" style={{ fontFamily: "Orbitron, sans-serif" }}>ABOUT</h3>
            <p className="text-gray-300 text-sm leading-relaxed" style={{ fontFamily: "Rajdhani, sans-serif" }}>{event.description}</p>
          </div>

          {/* Rules */}
          <div>
            <h3 className="text-xs text-gray-500 mb-3 tracking-widest" style={{ fontFamily: "Orbitron, sans-serif" }}>KEY RULES</h3>
            <ul className="space-y-2">
              {event.rules.map((rule, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-2 text-sm text-gray-300" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                  <ChevronRight size={14} className="mt-0.5 shrink-0" style={{ color: event.glowColor }} />
                  {rule}
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Share buttons */}
          <div>
            <h3 className="text-xs text-gray-500 mb-3 tracking-widest" style={{ fontFamily: "Orbitron, sans-serif" }}>SHARE EVENT</h3>
            <div className="flex gap-2">
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => shareOnWhatsApp(event.name, event.prize)}
                className="flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2"
                style={{ background: "#25D36620", border: "1px solid #25D36640", color: "#25D366", fontFamily: "Orbitron, sans-serif" }}>
                <span>📱</span> WhatsApp
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => shareOnTwitter(event.name, event.prize)}
                className="flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2"
                style={{ background: "#1DA1F220", border: "1px solid #1DA1F240", color: "#1DA1F2", fontFamily: "Orbitron, sans-serif" }}>
                <Twitter size={12} /> Twitter/X
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => shareEvent(event.name, event.prize)}
                className="flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2"
                style={{ background: `${event.glowColor}15`, border: `1px solid ${event.glowColor}35`, color: event.glowColor, fontFamily: "Orbitron, sans-serif" }}>
                <Share2 size={12} /> Copy
              </motion.button>
            </div>
          </div>

          {/* CTA */}
          <Link to={`/register?event=${encodeURIComponent(event.name)}`} onClick={onClose}>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="w-full py-4 rounded-xl text-center font-black text-sm text-black"
              style={{ background: `linear-gradient(90deg, ${event.glowColor}, #7000ff)`, fontFamily: "Orbitron, sans-serif" }}>
              REGISTER FOR THIS EVENT →
            </motion.div>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function Events() {
  usePageTitle("Events & Competitions");
  const [searchParams, setSearchParams] = useSearchParams();
  const [modalEvent, setModalEvent] = useState<ModalEvent | null>(null);

  // All filter state is derived from URL — shareable & refresh-safe
  const search = searchParams.get("q") || "";
  const difficultyFilter = searchParams.get("level") || "all";
  const activeCategory = searchParams.get("cat") || null;

  const setSearch = useCallback((v: string) => {
    setSearchParams(p => { const n = new URLSearchParams(p); v ? n.set("q", v) : n.delete("q"); return n; }, { replace: true });
  }, [setSearchParams]);

  const setDifficultyFilter = useCallback((v: string) => {
    setSearchParams(p => { const n = new URLSearchParams(p); v !== "all" ? n.set("level", v) : n.delete("level"); return n; }, { replace: true });
  }, [setSearchParams]);

  const setActiveCategory = useCallback((v: string | null) => {
    setSearchParams(p => { const n = new URLSearchParams(p); v ? n.set("cat", v) : n.delete("cat"); return n; }, { replace: true });
  }, [setSearchParams]);

  const clearFilters = useCallback(() => setSearchParams({}), [setSearchParams]);

  const totalEvents = categories.reduce((acc, c) => acc + c.events.length, 0);
  const totalPrize = categories.reduce((acc, c) => acc + c.events.reduce((a, e) => a + parseInt(e.prize.replace(/[$,]/g, "")), 0), 0);

  const filteredCategories = useMemo(() => {
    const q = search.toLowerCase();
    return categories.map(cat => ({
      ...cat,
      events: cat.events.filter(ev => {
        const matchSearch = !q || ev.name.toLowerCase().includes(q);
        const matchDiff = difficultyFilter === "all" || ev.difficulty.toLowerCase() === difficultyFilter;
        return matchSearch && matchDiff;
      }),
    })).filter(cat => (activeCategory === null || cat.name === activeCategory) && cat.events.length > 0);
  }, [search, difficultyFilter, activeCategory]);

  const openModal = useCallback((ev: EventItem, cat: Category) => {
    setModalEvent({ ...ev, categoryName: cat.name, glowColor: cat.glowColor, gradient: cat.gradient, CategoryIcon: cat.icon });
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Modal */}
      <AnimatePresence>{modalEvent && <EventModal event={modalEvent} onClose={() => setModalEvent(null)} />}</AnimatePresence>

      {/* Hero */}
      <section className="relative py-40 overflow-hidden">
        <div className="absolute inset-0 hex-pattern opacity-20" />
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(10)].map((_, i) => (
            <motion.div key={i} className="absolute w-1 h-1 bg-[#00f0ff] rounded-full"
              style={{ left: `${(i * 10) + 5}%`, top: `${Math.sin(i) * 30 + 50}%` }}
              animate={{ scale: [0, 2, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.3 }} />
          ))}
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
            <motion.div className="mb-8 inline-block" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}>
              <div className="relative animated-border">
                <div className="animated-border-content px-6 py-3 flex items-center gap-3">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>
                    <Sparkles className="text-[#00f0ff]" size={20} />
                  </motion.div>
                  <span className="text-sm tracking-widest font-bold" style={{ fontFamily: "Orbitron, sans-serif" }}>/// EXPLORE</span>
                </div>
              </div>
            </motion.div>
            <GlitchText as="h1" className="text-7xl md:text-9xl font-black mb-8 glow-text">COMPETITIONS</GlitchText>
            <motion.div className="w-64 h-1 mx-auto bg-gradient-to-r from-transparent via-[#00f0ff] to-transparent mb-8"
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5, duration: 1 }} />
            <motion.p className="text-2xl md:text-3xl text-gray-300 max-w-4xl mx-auto" style={{ fontFamily: "Rajdhani, sans-serif" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
              {totalEvents} events across 8 domains. Choose your battlefield.
            </motion.p>
            <motion.div className="flex justify-center gap-8 mt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
              {[
                { value: `$${(totalPrize / 1000).toFixed(0)}K+`, label: "IN PRIZES", color: "#00ff88" },
                { value: `${totalEvents}`, label: "EVENTS", color: "#00f0ff" },
                { value: "8", label: "DOMAINS", color: "#ff00ff" },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <div className="text-2xl font-black" style={{ color: s.color, fontFamily: "Orbitron, sans-serif" }}>{s.value}</div>
                  <div className="text-xs text-gray-500" style={{ fontFamily: "Orbitron, sans-serif" }}>{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
        <div className="absolute top-10 left-10 w-20 h-20 border-t-2 border-l-2 border-[#00f0ff]/30" />
        <div className="absolute bottom-10 right-10 w-20 h-20 border-b-2 border-r-2 border-[#ff00ff]/30" />
      </section>

      {/* Sticky Filter Bar */}
      <section className="sticky top-0 z-40 bg-[#0a0a0f]/95 backdrop-blur-xl border-b border-[#00f0ff]/10 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="text" placeholder="Search events..." value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#1a1a2e] border border-[#00f0ff]/20 rounded-lg text-white text-sm focus:outline-none focus:border-[#00f0ff] transition-all"
                style={{ fontFamily: "Rajdhani, sans-serif" }} />
            </div>
            <select value={difficultyFilter} onChange={e => setDifficultyFilter(e.target.value)}
              className="bg-[#1a1a2e] border border-[#00f0ff]/20 rounded-lg px-4 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-[#00f0ff]"
              style={{ fontFamily: "Orbitron, sans-serif" }}>
              <option value="all">ALL LEVELS</option>
              <option value="medium">MEDIUM</option>
              <option value="hard">HARD</option>
              <option value="expert">EXPERT</option>
            </select>
            <div className="flex items-center text-xs text-gray-500 px-2 whitespace-nowrap" style={{ fontFamily: "Orbitron, sans-serif" }}>
              {filteredCategories.reduce((acc, c) => acc + c.events.length, 0)} FOUND
            </div>
          </div>
          {/* Category chips */}
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            {[{ name: "ALL", glowColor: "#00f0ff", count: totalEvents }, ...categories.map(c => ({ name: c.name, glowColor: c.glowColor, count: c.events.length }))].map(({ name, glowColor, count }) => {
              const isActive = name === "ALL" ? activeCategory === null : activeCategory === name;
              return (
                <motion.button key={name} onClick={() => setActiveCategory(name === "ALL" ? null : isActive ? null : name)}
                  whileTap={{ scale: 0.95 }}
                  className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all"
                  style={{ fontFamily: "Orbitron, sans-serif", backgroundColor: isActive ? `${glowColor}20` : "transparent", border: `1px solid ${isActive ? glowColor : "rgba(255,255,255,0.1)"}`, color: isActive ? glowColor : "#666" }}>
                  {name}
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: isActive ? `${glowColor}30` : "rgba(255,255,255,0.08)", color: isActive ? glowColor : "#444" }}>{count}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="relative py-20 bg-[#14141f]">
        <div className="absolute inset-0 hex-pattern opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {filteredCategories.length === 0 ? (
              <motion.div key="empty" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="text-center py-32 flex flex-col items-center" style={{ fontFamily: "Orbitron, sans-serif" }}>
                <div className="relative mb-8">
                  {[...Array(3)].map((_, i) => (
                    <motion.div key={i} className="absolute inset-0 rounded-full border border-[#00f0ff]/30"
                      animate={{ scale: [1, 2.5 + i * 0.5], opacity: [0.4, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.5, ease: "easeOut" }} />
                  ))}
                  <motion.div className="relative w-20 h-20 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(0,240,255,0.08)", border: "1px solid rgba(0,240,255,0.2)" }}
                    animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                    <Search size={32} className="text-[#00f0ff]/40" />
                  </motion.div>
                </div>
                <motion.div className="text-2xl font-black text-gray-600 mb-2"
                  animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity }}>
                  NO EVENTS FOUND
                </motion.div>
                <p className="text-sm text-gray-600 mb-6 max-w-xs" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                  No matches for your current filters. Try a different search or category.
                </p>
                <motion.button onClick={clearFilters} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="px-6 py-2.5 rounded-full text-xs font-bold text-[#00f0ff] transition-all"
                  style={{ border: "1px solid rgba(0,240,255,0.4)", background: "rgba(0,240,255,0.08)" }}>
                  ✕ CLEAR ALL FILTERS
                </motion.button>
              </motion.div>
            ) : (
              <motion.div key="grid" className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {filteredCategories.map((category, index) => (
                  <motion.div key={category.name}
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: index * 0.05, duration: 0.4 }}>
                    <HolographicCard>
                      <div className="group relative rounded-2xl overflow-hidden glass-strong hover-glow h-full">
                        <div className={`relative p-6 bg-gradient-to-br ${category.gradient} overflow-hidden`}>
                          <div className="absolute inset-0 bg-black/50" />
                          <motion.div className="absolute -right-4 -top-4 opacity-10" animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
                            <category.icon size={120} />
                          </motion.div>
                          <div className="relative flex items-center justify-between">
                            <h3 className="text-xl font-black tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>{category.name}</h3>
                            <motion.div whileHover={{ scale: 1.2, rotate: 10 }}>
                              <category.icon size={32} className="opacity-90" />
                            </motion.div>
                          </div>
                          <div className="relative mt-3 text-sm opacity-90 flex items-center gap-2">
                            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            {category.events.length} Events Live
                          </div>
                        </div>
                        {/* Event rows — click to open modal */}
                        <div className="p-4 space-y-2">
                          {category.events.map((event, ei) => (
                            <motion.button key={ei}
                              className="w-full group/item relative p-3 rounded-xl bg-[#1a1a2e]/50 border text-left transition-all beam-effect"
                              style={{ borderColor: `${category.glowColor}40` }}
                              whileHover={{ scale: 1.02, x: 4 }}
                              onClick={() => openModal(event, category)}
                              aria-label={`View details for ${event.name}`}>
                              <div className="flex justify-between items-center mb-1.5">
                                <h4 className="font-bold text-white text-sm group-hover/item:glow-text transition-all" style={{ fontFamily: "Rajdhani, sans-serif" }}>{event.name}</h4>
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold ml-1 shrink-0"
                                  style={{ backgroundColor: `${DIFFICULTY_COLORS[event.difficulty]}20`, color: DIFFICULTY_COLORS[event.difficulty], fontFamily: "Orbitron, sans-serif", border: `1px solid ${DIFFICULTY_COLORS[event.difficulty]}40` }}>
                                  {event.difficulty}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-xs">
                                <span className="px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: `${category.glowColor}20`, color: category.glowColor, fontFamily: "Orbitron, sans-serif" }}>
                                  {event.prize}
                                </span>
                                <span className="text-gray-600 text-[10px] flex items-center gap-1" style={{ fontFamily: "Orbitron, sans-serif" }}>
                                  ⏱ {event.duration} <ChevronRight size={10} style={{ color: category.glowColor }} />
                                </span>
                              </div>
                            </motion.button>
                          ))}
                        </div>
                        <motion.div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-2xl"
                          style={{ boxShadow: `inset 0 0 60px ${category.glowColor}20, 0 0 20px ${category.glowColor}30` }} />
                        <div className="absolute top-2 left-2 w-4 h-4 border-t border-l opacity-50" style={{ borderColor: category.glowColor }} />
                        <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r opacity-50" style={{ borderColor: category.glowColor }} />
                      </div>
                    </HolographicCard>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Workshops */}
      <section className="relative py-32 bg-gradient-to-b from-[#14141f] to-[#0a0a0f]">
        <div className="absolute inset-0 hex-pattern opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <GlitchText as="h2" className="text-6xl md:text-8xl font-black mb-6 glow-text-purple">WORKSHOPS</GlitchText>
            <motion.div className="w-64 h-1 mx-auto bg-gradient-to-r from-transparent via-[#7000ff] to-transparent mb-8"
              initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 1 }} />
            <p className="text-2xl text-gray-400" style={{ fontFamily: "Rajdhani, sans-serif" }}>Learn from industry experts and level up your skills</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: "Machine Learning Basics", level: "Intermediate", duration: "3h", color: "#00f0ff", seats: "50", registered: 38 },
              { name: "Blockchain Development", level: "Advanced", duration: "4h", color: "#ff00ff", seats: "30", registered: 24 },
              { name: "IoT & Smart Devices", level: "Beginner", duration: "2h", color: "#7000ff", seats: "60", registered: 12 },
              { name: "Mobile App Development", level: "Intermediate", duration: "3h", color: "#00ff88", seats: "40", registered: 30 },
              { name: "Cloud Computing", level: "Advanced", duration: "4h", color: "#ff006a", seats: "25", registered: 20 },
              { name: "Ethical Hacking", level: "Advanced", duration: "5h", color: "#ffff00", seats: "20", registered: 18 },
            ].map((w, i) => {
              const fill = (w.registered / parseInt(w.seats)) * 100;
              return (
                <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                  <HolographicCard>
                    <div className="group relative p-8 rounded-2xl glass-strong neon-border hover-glow h-full">
                      <div className="mb-6 flex items-center justify-between">
                        <div className="px-4 py-2 rounded-full text-xs tracking-widest font-bold"
                          style={{ backgroundColor: `${w.color}20`, color: w.color, fontFamily: "Orbitron, sans-serif", border: `1px solid ${w.color}40` }}>
                          {w.level}
                        </div>
                        <div className="flex items-center gap-2 text-sm" style={{ color: w.color }}>
                          <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: w.color }} />
                          <span style={{ fontFamily: "Orbitron, sans-serif" }}>{parseInt(w.seats) - w.registered} left</span>
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold text-white group-hover:glow-text transition-all mb-4" style={{ fontFamily: "Rajdhani, sans-serif" }}>{w.name}</h3>
                      <div className="space-y-2 text-sm text-gray-400 mb-6">
                        <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#00f0ff]" /> Duration: {w.duration}</div>
                        <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#ff00ff]" /> Hands-on Session</div>
                        <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#7000ff]" /> Certificate Provided</div>
                      </div>
                      <div className="mb-6">
                        <div className="flex justify-between text-xs text-gray-500 mb-1" style={{ fontFamily: "Orbitron, sans-serif" }}>
                          <span>SEATS FILLED</span><span>{w.registered}/{w.seats}</span>
                        </div>
                        <div className="h-1.5 bg-[#1a1a2e] rounded-full overflow-hidden">
                          <motion.div className="h-full rounded-full" style={{ backgroundColor: w.color }}
                            initial={{ width: 0 }} whileInView={{ width: `${fill}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.1 }} />
                        </div>
                      </div>
                      <motion.div whileHover={{ scale: 1.02 }}>
                        <Link to="/register">
                          <div className="w-full py-3 rounded-lg text-center font-bold text-sm cursor-pointer transition-all"
                            style={{ backgroundColor: `${w.color}20`, color: w.color, border: `2px solid ${w.color}60`, fontFamily: "Orbitron, sans-serif" }}>
                            REGISTER NOW →
                          </div>
                        </Link>
                      </motion.div>
                      <motion.div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 rounded-tr-2xl opacity-30"
                        style={{ borderColor: w.color }} animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 2, repeat: Infinity }} />
                    </div>
                  </HolographicCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
