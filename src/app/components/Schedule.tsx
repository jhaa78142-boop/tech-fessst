import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, Clock, MapPin, Filter, Download, Share2, Zap, Users, ChevronDown } from "lucide-react";
import { GlitchText } from "./GlitchText";
import { usePageTitle } from "./usePageTitle";
import { toast } from "sonner";

// ─── Calendar / Share helpers ─────────────────────────────────────────────────

const DAY_DATES: Record<string, string> = {
  "DAY 1": "20261222", "DAY 2": "20261223",
  "DAY 3": "20261224", "DAY 4": "20261225",
};

function durationHours(dur: string) { return dur.endsWith("h") ? parseFloat(dur) : 1; }
const pad2 = (n: number) => String(n).padStart(2, "0");

function downloadICS(title: string, location: string, time: string, dur: string, day: string) {
  const date = DAY_DATES[day] || "20261222";
  const [h, m] = time.split(":").map(Number);
  const tot = h * 60 + m + Math.round(durationHours(dur) * 60);
  const dtS = `${date}T${pad2(h)}${pad2(m)}00`;
  const dtE = `${date}T${pad2(Math.floor(tot / 60))}${pad2(tot % 60)}00`;
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Techfest 2026//EN",
    "BEGIN:VEVENT",
    `DTSTART;TZID=Asia/Kolkata:${dtS}`,
    `DTEND;TZID=Asia/Kolkata:${dtE}`,
    `SUMMARY:${title} — Techfest 2026`,
    `LOCATION:${location}`,
    "DESCRIPTION:TCSC-IT Techfest 2026. Register free at tcscit.in",
    `UID:tf26-${title.replace(/\s/g,"-").toLowerCase()}@tcscit.in`,
    "END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })),
    download: `${title.replace(/\s+/g,"_")}_Techfest2026.ics`,
  });
  a.click(); URL.revokeObjectURL(a.href);
  toast.success("Calendar file downloaded!", { description: "Open the .ics to add to Apple/Outlook Calendar" });
}

function addToGoogle(title: string, location: string, time: string, dur: string, day: string) {
  const date = DAY_DATES[day] || "20261222";
  const [h, m] = time.split(":").map(Number);
  const tot = h * 60 + m + Math.round(durationHours(dur) * 60);
  const dates = `${date}T${pad2(h)}${pad2(m)}00/${date}T${pad2(Math.floor(tot/60))}${pad2(tot%60)}00`;
  window.open("https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action:"TEMPLATE", text:`${title} — Techfest 2026`,
    dates, location, ctz:"Asia/Kolkata",
    details:"TCSC-IT Techfest 2026. Register free at tcscit.in",
  }), "_blank", "noopener,noreferrer");
}

function shareEvent(title: string, day: string, time: string) {
  const text = `📅 "${title}" at Techfest 2026 — ${day}, ${time}. Join me!`;
  if (navigator.share) {
    navigator.share({ title:`Techfest 2026 — ${title}`, text, url: window.location.href }).catch(() => {});
  } else {
    navigator.clipboard.writeText(`${text} ${window.location.href}`)
      .then(() => toast.success("Copied to clipboard!"));
  }
}

const schedule = [
  {
    day: "DAY 1", date: "22nd December 2026",
    events: [
      { time: "09:00", title: "Opening Ceremony", location: "Main Arena", type: "ceremony", color: "#ff00ff", duration: "2h", capacity: "5000+", level: "All" },
      { time: "11:00", title: "Hackathon Begins", location: "Tech Lab 1", type: "competition", color: "#00f0ff", duration: "24h", capacity: "500 teams", level: "Open" },
      { time: "14:00", title: "AI Workshop", location: "Workshop Hall A", type: "workshop", color: "#7000ff", duration: "3h", capacity: "60 seats", level: "Intermediate" },
      { time: "16:00", title: "RoboWars Qualifying", location: "Arena", type: "competition", color: "#00f0ff", duration: "4h", capacity: "200 teams", level: "Expert" },
      { time: "18:00", title: "Tech Talk: Future of AI", location: "Main Auditorium", type: "talk", color: "#00ff88", duration: "1.5h", capacity: "2000 seats", level: "All" },
    ],
  },
  {
    day: "DAY 2", date: "23rd December 2026",
    events: [
      { time: "09:00", title: "Drone Racing Trials", location: "Outdoor Arena", type: "competition", color: "#00f0ff", duration: "3h", capacity: "100 pilots", level: "Hard" },
      { time: "11:00", title: "Blockchain Workshop", location: "Workshop Hall B", type: "workshop", color: "#7000ff", duration: "4h", capacity: "30 seats", level: "Advanced" },
      { time: "14:00", title: "Code Rush Finals", location: "Tech Lab 2", type: "competition", color: "#00f0ff", duration: "6h", capacity: "400 coders", level: "Hard" },
      { time: "16:00", title: "Startup Pitch Competition", location: "Innovation Hub", type: "competition", color: "#00f0ff", duration: "4h", capacity: "100 teams", level: "Open" },
      { time: "18:00", title: "Networking Session", location: "Convention Center", type: "networking", color: "#ffff00", duration: "2h", capacity: "Unlimited", level: "All" },
    ],
  },
  {
    day: "DAY 3", date: "24th December 2026",
    events: [
      { time: "09:00", title: "IoT Challenge", location: "Tech Lab 3", type: "competition", color: "#00f0ff", duration: "8h", capacity: "200 teams", level: "Expert" },
      { time: "11:00", title: "RoboWars Semi-Finals", location: "Arena", type: "competition", color: "#00f0ff", duration: "4h", capacity: "Top 32 teams", level: "Expert" },
      { time: "14:00", title: "VR Gaming Tournament", location: "Gaming Zone", type: "competition", color: "#00f0ff", duration: "3h", capacity: "500 players", level: "Open" },
      { time: "16:00", title: "Product Design Showcase", location: "Exhibition Hall", type: "showcase", color: "#ff006a", duration: "2h", capacity: "Unlimited", level: "All" },
      { time: "18:00", title: "Tech Talk: Quantum Computing", location: "Main Auditorium", type: "talk", color: "#00ff88", duration: "1.5h", capacity: "2000 seats", level: "All" },
    ],
  },
  {
    day: "DAY 4", date: "25th December 2026",
    events: [
      { time: "09:00", title: "Hackathon Presentations", location: "Tech Lab 1", type: "competition", color: "#00f0ff", duration: "4h", capacity: "Finalist teams", level: "Expert" },
      { time: "11:00", title: "Drone Racing Finals", location: "Outdoor Arena", type: "competition", color: "#00f0ff", duration: "3h", capacity: "Top 20 pilots", level: "Expert" },
      { time: "14:00", title: "RoboWars Grand Finale", location: "Arena", type: "competition", color: "#00f0ff", duration: "3h", capacity: "5000+ audience", level: "Expert" },
      { time: "16:00", title: "Award Ceremony", location: "Main Auditorium", type: "ceremony", color: "#ff00ff", duration: "2h", capacity: "5000+", level: "All" },
      { time: "18:00", title: "Closing Ceremony", location: "Convention Center", type: "ceremony", color: "#ff00ff", duration: "1.5h", capacity: "Unlimited", level: "All" },
    ],
  },
];

const EVENT_TYPES = ["all", "competition", "workshop", "talk", "ceremony", "networking", "showcase"];

const TYPE_COLORS: Record<string, string> = {
  competition: "#00f0ff",
  workshop: "#7000ff",
  talk: "#00ff88",
  ceremony: "#ff00ff",
  networking: "#ffff00",
  showcase: "#ff006a",
  all: "#ffffff",
};

export function Schedule() {
  usePageTitle("Schedule");
  const [activeDay, setActiveDay] = useState(0);
  const [filterType, setFilterType] = useState("all");
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  const filteredEvents = schedule[activeDay].events.filter(
    e => filterType === "all" || e.type === filterType
  );

  // Day accent colors for visual differentiation
  const DAY_ACCENTS = ["#00f0ff", "#ff00ff", "#7000ff", "#ff006a"];
  const dayAccent = DAY_ACCENTS[activeDay];

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Hero */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-20" />
        <div className="absolute inset-0 scanlines opacity-10" />
        {/* Animated day-accent atmosphere */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ background: `radial-gradient(ellipse 60% 40% at 50% 100%, ${dayAccent}08 0%, transparent 70%)` }}
          transition={{ duration: 0.8 }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="mb-6 inline-block">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-strong neon-border">
                <Calendar className="text-[#00f0ff]" size={16} />
                <span className="text-sm tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>/// TIMELINE</span>
              </div>
            </div>
            <GlitchText as="h1" className="text-6xl md:text-8xl font-black mb-6 glow-text">SCHEDULE</GlitchText>
            <div className="w-32 h-1 mx-auto neon-line mb-6" />
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto" style={{ fontFamily: "Rajdhani, sans-serif" }}>
              4 days of non-stop innovation, competition, and learning
            </p>
            {/* Stats row */}
            <motion.div className="flex justify-center gap-8 mt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              {[
                { value: "4", label: "DAYS", color: "#00f0ff" },
                { value: "20+", label: "SESSIONS", color: "#ff00ff" },
                { value: "7", label: "VENUES", color: "#7000ff" },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <div className="text-2xl font-black" style={{ color: s.color, fontFamily: "Orbitron, sans-serif" }}>{s.value}</div>
                  <div className="text-xs text-gray-500" style={{ fontFamily: "Orbitron, sans-serif" }}>{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Day Selector — full width color-coded cards */}
      <section className="sticky top-0 z-40 backdrop-blur-xl border-b py-3" style={{ background: "rgba(10,10,15,0.97)", borderColor: `${dayAccent}20` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Day tabs */}
          <div className="grid grid-cols-4 gap-2 mb-3">
            {schedule.map((day, i) => {
              const accent = DAY_ACCENTS[i];
              const isActive = activeDay === i;
              return (
                <motion.button key={i}
                  onClick={() => { setActiveDay(i); setExpandedEvent(null); }}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  className="relative rounded-xl py-3 px-2 font-bold text-center overflow-hidden transition-all"
                  style={{
                    fontFamily: "Orbitron, sans-serif",
                    backgroundColor: isActive ? `${accent}15` : "rgba(26,26,46,0.4)",
                    border: `1px solid ${isActive ? accent : "rgba(255,255,255,0.06)"}`,
                    boxShadow: isActive ? `0 0 24px ${accent}30, inset 0 1px 0 ${accent}20` : "none",
                  }}>
                  {/* Active background sweep */}
                  {isActive && (
                    <motion.div layoutId="dayActiveBg"
                      className="absolute inset-0 rounded-xl"
                      style={{ background: `linear-gradient(135deg, ${accent}10, transparent)` }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                  )}
                  <div className="relative">
                    <div className="text-xs font-black" style={{ color: isActive ? accent : "#555" }}>{day.day}</div>
                    <div className="text-[9px] text-gray-600 mt-0.5 hidden sm:block">{day.date.split(" ").slice(0, 2).join(" ")}</div>
                    <div className="text-[8px] mt-1" style={{ color: isActive ? `${accent}99` : "#444" }}>
                      {day.events.length} events
                    </div>
                  </div>
                  {/* Bottom accent line */}
                  {isActive && (
                    <motion.div layoutId="dayAccentLine"
                      className="absolute bottom-0 left-1/4 right-1/4 h-0.5 rounded-full"
                      style={{ backgroundColor: accent }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                  )}
                </motion.button>
              );
            })}
          </div>
          {/* Filter row */}
          <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-hide">
            <Filter size={13} className="text-gray-600 flex-shrink-0" />
            {EVENT_TYPES.map(t => {
              const isActive = filterType === t;
              const color = TYPE_COLORS[t];
              return (
                <motion.button key={t}
                  onClick={() => setFilterType(t)}
                  whileTap={{ scale: 0.95 }}
                  className="flex-shrink-0 px-3 py-1 rounded-full text-[10px] font-bold transition-all"
                  style={{
                    fontFamily: "Orbitron, sans-serif",
                    backgroundColor: isActive ? `${color}20` : "transparent",
                    border: `1px solid ${isActive ? color : "rgba(255,255,255,0.08)"}`,
                    color: isActive ? color : "#555",
                  }}>
                  {t.toUpperCase()}
                </motion.button>
              );
            })}
            <span className="ml-auto text-[10px] text-gray-600 flex-shrink-0" style={{ fontFamily: "Orbitron, sans-serif" }}>
              {filteredEvents.length} SHOWN
            </span>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="relative py-16 bg-[#14141f]">
        <div className="absolute inset-0 grid-bg opacity-10" />
        {/* Day ambient glow */}
        <motion.div
          className="absolute left-0 right-0 top-0 h-px"
          animate={{ background: `linear-gradient(90deg, transparent, ${dayAccent}60, transparent)` }}
          transition={{ duration: 0.6 }} />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div key={`${activeDay}-${filterType}`}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>

              {/* Day header — color coded per day */}
              <motion.div className="flex items-center gap-5 mb-10 p-5 rounded-2xl"
                style={{ background: `linear-gradient(135deg, ${dayAccent}10, transparent)`, border: `1px solid ${dayAccent}25` }}
                initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
                <div className="relative flex-shrink-0">
                  <div className="w-16 h-16 rounded-xl flex items-center justify-center font-black text-3xl"
                    style={{ background: `linear-gradient(135deg, ${dayAccent}30, ${dayAccent}10)`, border: `2px solid ${dayAccent}50`, color: dayAccent, fontFamily: "Orbitron, sans-serif", boxShadow: `0 0 30px ${dayAccent}30` }}>
                    {activeDay + 1}
                  </div>
                  <motion.div className="absolute -inset-1 rounded-xl blur-md opacity-40"
                    style={{ background: dayAccent }}
                    animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 2, repeat: Infinity }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-2xl font-black" style={{ fontFamily: "Orbitron, sans-serif", color: dayAccent }}>{schedule[activeDay].day}</div>
                  <div className="text-sm mt-0.5" style={{ color: dayAccent + "aa", fontFamily: "Rajdhani, sans-serif" }}>{schedule[activeDay].date}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-lg font-black" style={{ color: dayAccent, fontFamily: "Orbitron, sans-serif" }}>{filteredEvents.length}</div>
                  <div className="text-[10px] text-gray-500" style={{ fontFamily: "Orbitron, sans-serif" }}>SESSIONS</div>
                </div>
              </motion.div>

              {/* Timeline events */}
              {filteredEvents.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-center py-20 text-gray-600" style={{ fontFamily: "Orbitron, sans-serif" }}>
                  <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }}>
                    NO {filterType.toUpperCase()} SESSIONS THIS DAY
                  </motion.div>
                </motion.div>
              ) : (
                <div className="relative">
                  {/* Vertical timeline line */}
                  <motion.div
                    className="absolute left-[5.5rem] md:left-[7.5rem] top-4 bottom-4 w-px"
                    style={{ background: `linear-gradient(to bottom, ${dayAccent}80, ${dayAccent}20, transparent)` }}
                    initial={{ scaleY: 0, originY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8, delay: 0.2 }} />

                  <div className="space-y-3">
                    {filteredEvents.map((event, eventIndex) => {
                      const eventId = `${activeDay}-${eventIndex}`;
                      const isExpanded = expandedEvent === eventId;
                      const typeColor = TYPE_COLORS[event.type] || "#00f0ff";

                      return (
                        <motion.div key={eventIndex}
                          initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: eventIndex * 0.07, type: "spring", stiffness: 300, damping: 28 }}
                          className="flex gap-3 md:gap-5 items-start">

                          {/* Time column */}
                          <div className="flex-shrink-0 w-16 md:w-24 flex flex-col items-end pt-4">
                            <span className="text-xs md:text-sm font-black" style={{ color: dayAccent, fontFamily: "Orbitron, sans-serif" }}>
                              {event.time}
                            </span>
                            <span className="text-[8px] text-gray-600 mt-0.5 hidden md:block" style={{ fontFamily: "Orbitron, sans-serif" }}>
                              {event.duration}
                            </span>
                          </div>

                          {/* Node on timeline */}
                          <div className="relative flex-shrink-0 flex items-start pt-3.5">
                            <motion.div
                              className="w-5 h-5 rounded-full flex items-center justify-center z-10 relative"
                              style={{ backgroundColor: typeColor + "25", border: `2px solid ${typeColor}`, boxShadow: `0 0 12px ${typeColor}60` }}
                              animate={{ boxShadow: isExpanded ? `0 0 20px ${typeColor}` : `0 0 8px ${typeColor}60` }}>
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: typeColor }} />
                            </motion.div>
                          </div>

                          {/* Card */}
                          <motion.div
                            className="flex-1 group relative rounded-xl cursor-pointer overflow-hidden mb-1"
                            style={{ border: `1px solid ${isExpanded ? typeColor + "50" : "rgba(255,255,255,0.06)"}`, background: isExpanded ? `${typeColor}08` : "rgba(20,20,31,0.8)" }}
                            whileHover={{ borderColor: typeColor + "40", background: `${typeColor}06` }}
                            onClick={() => setExpandedEvent(isExpanded ? null : eventId)}>

                            {/* Card header */}
                            <div className="flex items-center justify-between px-4 py-3 gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <span className="px-2 py-0.5 rounded-full text-[9px] tracking-wider font-bold"
                                    style={{ backgroundColor: `${typeColor}15`, color: typeColor, border: `1px solid ${typeColor}25`, fontFamily: "Orbitron, sans-serif" }}>
                                    {event.type.toUpperCase()}
                                  </span>
                                  <span className="text-[9px] text-gray-600 md:hidden" style={{ fontFamily: "Orbitron, sans-serif" }}>{event.duration}</span>
                                </div>
                                <h3 className="text-base md:text-lg font-bold text-white truncate" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                                  {event.title}
                                </h3>
                                <div className="flex items-center gap-1 mt-1 text-gray-500 text-xs">
                                  <MapPin size={11} />
                                  <span style={{ fontFamily: "Rajdhani, sans-serif" }}>{event.location}</span>
                                </div>
                              </div>
                              <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}
                                className="flex-shrink-0 text-gray-600 group-hover:text-gray-400 transition-colors">
                                <ChevronDown size={16} />
                              </motion.div>
                            </div>

                            {/* Expandable details */}
                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}
                                  className="overflow-hidden">
                                  <div className="px-4 pb-4 pt-0" style={{ borderTop: `1px solid ${typeColor}15` }}>
                                    {/* Stats row */}
                                    <div className="grid grid-cols-3 gap-2 my-3">
                                      {[
                                        { icon: Clock, label: "DURATION", value: event.duration, color: typeColor },
                                        { icon: Users, label: "CAPACITY", value: event.capacity, color: typeColor },
                                        { icon: Zap, label: "LEVEL", value: event.level, color: typeColor },
                                      ].map(item => (
                                        <div key={item.label} className="rounded-lg p-2.5 text-center"
                                          style={{ background: `${item.color}0c`, border: `1px solid ${item.color}20` }}>
                                          <item.icon size={12} className="mx-auto mb-1" style={{ color: item.color }} />
                                          <div className="text-[8px] text-gray-600 mb-0.5" style={{ fontFamily: "Orbitron, sans-serif" }}>{item.label}</div>
                                          <div className="text-xs font-bold" style={{ color: item.color, fontFamily: "Rajdhani, sans-serif" }}>{item.value}</div>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Action buttons */}
                                    <div className="flex gap-2 mt-2">
                                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                        onClick={e => { e.stopPropagation(); downloadICS(event.title, event.location, event.time, event.duration, schedule[activeDay].day); toast.success("Calendar file downloaded!"); }}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[10px] font-bold"
                                        style={{ background: `${typeColor}12`, border: `1px solid ${typeColor}30`, color: typeColor, fontFamily: "Orbitron, sans-serif" }}>
                                        <Download size={10} /> .ICS
                                      </motion.button>
                                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                        onClick={e => { e.stopPropagation(); addToGoogle(event.title, event.location, event.time, event.duration, schedule[activeDay].day); }}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[10px] font-bold"
                                        style={{ background: "#4285F412", border: "1px solid #4285F430", color: "#4285F4", fontFamily: "Orbitron, sans-serif" }}>
                                        <Calendar size={10} /> GOOGLE
                                      </motion.button>
                                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                        onClick={e => { e.stopPropagation(); shareEvent(event.title, schedule[activeDay].day, event.time); }}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[10px] font-bold"
                                        style={{ background: "#25D36612", border: "1px solid #25D36630", color: "#25D366", fontFamily: "Orbitron, sans-serif" }}>
                                        <Share2 size={10} /> SHARE
                                      </motion.button>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Hover glow */}
                            <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                              style={{ boxShadow: `inset 0 0 20px ${typeColor}10` }} />
                          </motion.div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Info Cards */}
      <section className="relative py-20 bg-gradient-to-b from-[#14141f] to-[#0a0a0f]">
        <div className="absolute inset-0 grid-bg opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Calendar, title: "4 DAYS", subtitle: "Non-stop Action", color: "#00f0ff" },
              { icon: Clock, title: "100+", subtitle: "Activities", color: "#ff00ff" },
              { icon: MapPin, title: "Multiple", subtitle: "Venues", color: "#7000ff" },
            ].map((item, index) => (
              <motion.div key={index}
                initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }} transition={{ delay: index * 0.1 }}
                className="group relative p-8 rounded-xl glass-strong hover-glow cursor-pointer text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-xl mb-4"
                  style={{ backgroundColor: `${item.color}20`, boxShadow: `0 0 30px ${item.color}40` }}>
                  <item.icon size={40} style={{ color: item.color }} />
                </div>
                <h3 className="text-3xl font-black mb-2" style={{ fontFamily: "Orbitron, sans-serif", color: item.color }}>{item.title}</h3>
                <p className="text-gray-400" style={{ fontFamily: "Rajdhani, sans-serif" }}>{item.subtitle}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
