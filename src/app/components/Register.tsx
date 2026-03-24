import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, UserPlus, Mail, Phone, Building, Users, AlertCircle, Upload, X, Plus, Trash2, BookOpen, GitBranch, Terminal, Zap } from "lucide-react";
import { GlitchText } from "./GlitchText";
import { usePageTitle } from "./usePageTitle";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TeamMember { name: string; email: string; }

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  category: string;
  yearOfStudy: string;
  branch: string;
  participationType: "solo" | "team";
  teamName: string;
  teamMembers: TeamMember[];
  profilePhoto: File | null;
  profilePhotoPreview: string;
  events: string[];
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  college?: string;
  category?: string;
  yearOfStudy?: string;
  teamName?: string;
}

function validate(data: FormData): FormErrors {
  const e: FormErrors = {};
  if (!data.fullName.trim() || data.fullName.trim().length < 2)
    e.fullName = "Name must be at least 2 characters";
  if (!data.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
    e.email = "Enter a valid email address";
  if (!data.phone.match(/^[+\d\s-]{7,15}$/))
    e.phone = "Enter a valid phone number";
  if (!data.college.trim())
    e.college = "Institution name is required";
  if (!data.category)
    e.category = "Please select a category";
  if (data.category === "student" && !data.yearOfStudy)
    e.yearOfStudy = "Please select your year of study";
  if (data.participationType === "team" && !data.teamName.trim())
    e.teamName = "Team name is required";
  return e;
}

const EVENT_OPTIONS = [
  // Programming
  "Code Rush", "AI Challenge", "Cyber Security CTF",
  // Robotics
  "RoboWars", "Line Follower", "Autonomous Navigation",
  // Innovation
  "Startup Pitch", "Product Design", "Social Impact",
  // Aerospace
  "Drone Racing", "Model Rocketry", "UAV Challenge",
  // Gaming
  "eSports Tournament", "VR Challenge", "Game Development",
  // Science
  "Chemistry Quiz", "Physics Olympiad", "Biology Challenge",
  // Engineering
  "Bridge Building", "Mechanical Design", "CAD Competition",
  // Electronics
  "Circuit Design", "IoT Challenge", "Hardware Hacking",
];

const BRANCHES = [
  "Computer Science & Engineering", "Information Technology",
  "Electronics & Communication", "Electrical Engineering",
  "Mechanical Engineering", "Civil Engineering",
  "Artificial Intelligence & ML", "Data Science",
  "Aerospace Engineering", "Biotechnology", "Other",
];

// ─── Photo Upload ─────────────────────────────────────────────────────────────

function PhotoUpload({
  preview, onFile, onClear,
}: { preview: string; onFile: (f: File, url: string) => void; onClear: () => void; }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) { toast.error("Please upload an image file"); return; }
    if (f.size > 5 * 1024 * 1024) { toast.error("Image must be under 5MB"); return; }
    const url = URL.createObjectURL(f);
    onFile(f, url);
  };

  return (
    <div>
      <label className="flex items-center gap-2 mb-2 text-sm tracking-wider text-gray-400" style={{ fontFamily: "Orbitron, sans-serif" }}>
        <Upload size={16} className="text-[#00f0ff]" /> PROFILE PHOTO (optional)
      </label>
      {preview ? (
        <div className="relative inline-block">
          <img src={preview} alt="Preview" className="w-20 h-20 rounded-full object-cover border-2 border-[#00f0ff]/40" style={{ boxShadow: "0 0 20px rgba(0,240,255,0.2)" }} />
          <button
            type="button"
            onClick={onClear}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#ff4040] flex items-center justify-center"
            aria-label="Remove photo"
          >
            <X size={10} className="text-white" />
          </button>
        </div>
      ) : (
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
          className="w-full py-8 rounded-xl border border-dashed border-[#00f0ff]/25 text-gray-500 text-xs flex flex-col items-center gap-2 hover:border-[#00f0ff]/50 hover:text-gray-400 transition-all"
          style={{ fontFamily: "Orbitron, sans-serif", background: "rgba(0,240,255,0.02)" }}
        >
          <Upload size={20} className="text-[#00f0ff]/40" />
          CLICK OR DRAG & DROP
          <span className="text-[10px] text-gray-600">JPG, PNG, WEBP — max 5MB</span>
        </motion.button>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
    </div>
  );
}

// ─── Team Members Editor ──────────────────────────────────────────────────────

function TeamMembersEditor({
  members, onChange,
}: { members: TeamMember[]; onChange: (m: TeamMember[]) => void; }) {
  const add = () => { if (members.length < 5) onChange([...members, { name: "", email: "" }]); };
  const remove = (i: number) => onChange(members.filter((_, idx) => idx !== i));
  const update = (i: number, field: keyof TeamMember, val: string) => {
    const updated = [...members];
    updated[i] = { ...updated[i], [field]: val };
    onChange(updated);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="flex items-center gap-2 text-sm tracking-wider text-gray-400" style={{ fontFamily: "Orbitron, sans-serif" }}>
          <Users size={16} className="text-[#00f0ff]" /> TEAM MEMBERS
        </label>
        <span className="text-[10px] text-gray-600" style={{ fontFamily: "Orbitron, sans-serif" }}>
          {members.length}/5 added
        </span>
      </div>

      <AnimatePresence>
        {members.map((m, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mb-3 p-4 rounded-xl border border-[#00f0ff]/15 bg-[#1a1a2e]/40"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-[#00f0ff]" style={{ fontFamily: "Orbitron, sans-serif" }}>MEMBER {i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-gray-600 hover:text-red-400 transition-colors">
                <Trash2 size={13} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text" placeholder="Full name" value={m.name}
                onChange={e => update(i, "name", e.target.value)}
                className="w-full px-3 py-2 bg-[#0e0e1a] border border-[#00f0ff]/15 rounded-lg text-white text-sm focus:outline-none focus:border-[#00f0ff]/50 transition-all"
                style={{ fontFamily: "Rajdhani, sans-serif" }}
              />
              <input
                type="email" placeholder="Email address" value={m.email}
                onChange={e => update(i, "email", e.target.value)}
                className="w-full px-3 py-2 bg-[#0e0e1a] border border-[#00f0ff]/15 rounded-lg text-white text-sm focus:outline-none focus:border-[#00f0ff]/50 transition-all"
                style={{ fontFamily: "Rajdhani, sans-serif" }}
              />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {members.length < 5 && (
        <motion.button
          type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={add}
          className="w-full py-3 rounded-xl border border-dashed border-[#00f0ff]/20 text-[#00f0ff]/60 text-xs flex items-center justify-center gap-2 hover:border-[#00f0ff]/40 hover:text-[#00f0ff]/80 transition-all"
          style={{ fontFamily: "Orbitron, sans-serif" }}
        >
          <Plus size={13} /> ADD MEMBER
        </motion.button>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

// Terminal boot lines for atmosphere
const BOOT_LINES = [
  "INITIALIZING TCSC-IT REGISTRATION SYSTEM...",
  "CONNECTING TO TECHFEST 2026 DATABASE...",
  "VERIFYING PARTICIPANT CREDENTIALS...",
  "ACCESS GRANTED — WELCOME, RECRUIT",
];

export function Register() {
  usePageTitle("Register — Join Free");
  const [searchParams] = useSearchParams();
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [bootLine, setBootLine] = useState(0);
  const [bootDone, setBootDone] = useState(false);

  // Restore from session storage for draft save
  const getSavedDraft = (): Partial<FormData> => {
    try {
      const raw = sessionStorage.getItem("tf26_reg_draft");
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  };

  const draft = getSavedDraft();

  const [formData, setFormData] = useState<FormData>({
    fullName: draft.fullName ?? "", email: draft.email ?? "", phone: draft.phone ?? "", college: draft.college ?? "",
    category: draft.category ?? "", yearOfStudy: draft.yearOfStudy ?? "", branch: draft.branch ?? "",
    participationType: draft.participationType ?? "solo", teamName: draft.teamName ?? "", teamMembers: draft.teamMembers ?? [],
    profilePhoto: null, profilePhotoPreview: "", events: draft.events ?? [],
  });

  // Pre-fill event from URL ?event=
  useEffect(() => {
    const preEvent = searchParams.get("event");
    if (preEvent && EVENT_OPTIONS.includes(preEvent)) {
      setFormData(prev => ({
        ...prev,
        events: prev.events.includes(preEvent) ? prev.events : [...prev.events, preEvent],
      }));
    }
  }, [searchParams]);

  // Session storage auto-save (except photo blobs)
  useEffect(() => {
    const { profilePhoto, profilePhotoPreview, ...saveable } = formData;
    try { sessionStorage.setItem("tf26_reg_draft", JSON.stringify(saveable)); } catch {}
  }, [formData]);

  // Terminal boot animation
  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setBootLine(i);
      if (i >= BOOT_LINES.length) { clearInterval(timer); setTimeout(() => setBootDone(true), 400); }
    }, 380);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const updated = { ...formData, [e.target.name]: e.target.value };
    setFormData(updated);
    if (touched[e.target.name]) {
      const newErrors = validate(updated);
      setErrors(prev => ({ ...prev, [e.target.name]: newErrors[e.target.name as keyof FormErrors] }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    setTouched(prev => ({ ...prev, [e.target.name]: true }));
    setErrors(prev => ({ ...prev, [e.target.name]: validate(formData)[e.target.name as keyof FormErrors] }));
  };

  const toggleEvent = (event: string) => {
    setFormData(prev => ({
      ...prev,
      events: prev.events.includes(event) ? prev.events.filter(e => e !== event) : [...prev.events, event],
    }));
  };

  const handleStep1 = () => {
    const allTouched: Record<string, boolean> = { fullName: true, email: true, phone: true, college: true, category: true, yearOfStudy: true, teamName: true };
    setTouched(allTouched);
    const newErrors = validate(formData);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await new Promise(r => setTimeout(r, 1500));
      toast.success(`Welcome, ${formData.fullName}! Registration confirmed.`, {
        description: `Confirmation sent to ${formData.email}`,
        duration: 5000,
      });
      setSubmitted(true);
    } catch {
      toast.error("Registration failed. Please try again.", { duration: 4000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false); setStep(1); setErrors({}); setTouched({});
    if (formData.profilePhotoPreview) URL.revokeObjectURL(formData.profilePhotoPreview);
    try { sessionStorage.removeItem("tf26_reg_draft"); } catch {}
    setFormData({ fullName: "", email: "", phone: "", college: "", category: "", yearOfStudy: "", branch: "", participationType: "solo", teamName: "", teamMembers: [], profilePhoto: null, profilePhotoPreview: "", events: [] });
  };

  // ── Success screen ──
  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
        <div className="absolute inset-0 grid-bg opacity-20" />
        <div className="absolute inset-0 scanlines opacity-10" />
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
          className="relative max-w-lg w-full rounded-2xl glass-strong neon-border p-12 text-center"
        >
          {[...Array(8)].map((_, i) => (
            <motion.div key={i} className="absolute w-2 h-2 rounded-full"
              style={{ backgroundColor: ["#00f0ff","#ff00ff","#7000ff","#00ff88"][i % 4], top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%` }}
              animate={{ y: [0, -60, 0], opacity: [0, 1, 0], scale: [0, 1, 0] }}
              transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }} />
          ))}
          <motion.div
            initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6"
            style={{ backgroundColor: "#00ff8820", boxShadow: "0 0 60px #00ff8880" }}
          >
            <CheckCircle2 size={48} className="text-[#00ff88]" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <h2 className="text-4xl font-black mb-4 glow-text" style={{ fontFamily: "Orbitron, sans-serif" }}>REGISTERED!</h2>
            <p className="text-gray-300 mb-2" style={{ fontFamily: "Rajdhani, sans-serif" }}>
              Welcome to TCSC Techfest 2026, <span className="text-[#00f0ff] font-bold">{formData.fullName}</span>!
            </p>
            {formData.participationType === "team" && formData.teamName && (
              <p className="text-gray-400 text-sm mb-2" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                Team: <span className="text-[#ff00ff] font-bold">{formData.teamName}</span>
              </p>
            )}
            <p className="text-gray-400 text-sm mb-6" style={{ fontFamily: "Rajdhani, sans-serif" }}>
              Confirmation sent to <span className="text-[#00f0ff]">{formData.email}</span>
            </p>
            {formData.events.length > 0 && (
              <div className="mb-6 p-4 rounded-xl bg-[#00f0ff]/5 border border-[#00f0ff]/20">
                <p className="text-xs text-gray-400 mb-2" style={{ fontFamily: "Orbitron, sans-serif" }}>REGISTERED EVENTS</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {formData.events.map(ev => (
                    <span key={ev} className="px-2 py-1 rounded text-xs text-[#00f0ff] bg-[#00f0ff]/10" style={{ fontFamily: "Orbitron, sans-serif" }}>{ev}</span>
                  ))}
                </div>
              </div>
            )}
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={resetForm} className="cyber-btn w-full py-4">
              REGISTER ANOTHER
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  const isTeam = formData.participationType === "team";

  const preFilledEvent = searchParams.get("event");

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Terminal boot overlay */}
      <AnimatePresence>
        {!bootDone && (
          <motion.div
            initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[500] flex items-center justify-center"
            style={{ background: "#0a0a0f", backdropFilter: "blur(10px)" }}>
            <div className="max-w-lg w-full mx-4 p-6 rounded-xl" style={{ border: "1px solid rgba(0,240,255,0.2)", background: "rgba(0,240,255,0.03)" }}>
              <div className="flex items-center gap-2 mb-4">
                <Terminal size={14} className="text-[#00f0ff]" />
                <span className="text-[10px] text-[#00f0ff]" style={{ fontFamily: "Orbitron, sans-serif" }}>TCSC-IT REGISTRATION TERMINAL v2.6</span>
              </div>
              <div className="space-y-2">
                {BOOT_LINES.slice(0, bootLine).map((line, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-2 text-xs" style={{ fontFamily: "monospace" }}>
                    <span className="text-[#00f0ff]/60 flex-shrink-0">{">"}</span>
                    <span style={{ color: i === BOOT_LINES.length - 1 ? "#00ff88" : "#00f0ff99" }}>{line}</span>
                    {i === bootLine - 1 && (
                      <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }}
                        className="text-[#00f0ff]">█</motion.span>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-20" />
        <div className="absolute inset-0 scanlines opacity-10" />
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 100%, rgba(255,0,255,0.06) 0%, transparent 70%)" }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="mb-6 inline-block">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-strong neon-border">
                <UserPlus className="text-[#00f0ff]" size={16} />
                <span className="text-sm tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>/// JOIN US</span>
              </div>
            </div>
            <GlitchText as="h1" className="text-6xl md:text-8xl font-black mb-6 glow-text-magenta">REGISTER</GlitchText>
            <div className="w-32 h-1 mx-auto neon-line mb-6" />
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto" style={{ fontFamily: "Rajdhani, sans-serif" }}>
              Join 50,000+ participants. Registration is completely free.
            </p>
            {/* Pre-filled event banner */}
            <AnimatePresence>
              {preFilledEvent && (
                <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full"
                  style={{ background: "rgba(0,255,136,0.08)", border: "1px solid rgba(0,255,136,0.3)" }}>
                  <Zap size={13} className="text-[#00ff88]" />
                  <span className="text-sm text-[#00ff88] font-bold" style={{ fontFamily: "Orbitron, sans-serif" }}>
                    PRE-SELECTED: {preFilledEvent}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Form */}
      <section className="relative py-16 bg-[#14141f]">
        <div className="absolute inset-0 grid-bg opacity-10" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-4 mb-12">
            {[1, 2].map(s => (
              <div key={s} className="flex items-center gap-4">
                <motion.div
                  className="relative w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                  style={{
                    backgroundColor: step >= s ? "#00f0ff20" : "transparent",
                    border: `2px solid ${step >= s ? "#00f0ff" : "#333"}`,
                    color: step >= s ? "#00f0ff" : "#555",
                    fontFamily: "Orbitron, sans-serif",
                  }}
                  animate={{ boxShadow: step === s ? "0 0 20px rgba(0,240,255,0.4)" : "none" }}
                >{s}</motion.div>
                <span className="text-xs text-gray-500" style={{ fontFamily: "Orbitron, sans-serif" }}>
                  {s === 1 ? "DETAILS" : "EVENTS"}
                </span>
                {s < 2 && <div className="w-16 h-px bg-gradient-to-r from-[#00f0ff]/40 to-[#333]" />}
              </div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="rounded-2xl glass-strong neon-border p-8 md:p-12"
          >
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div key="step1"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-3xl font-black mb-8 text-[#00f0ff]" style={{ fontFamily: "Orbitron, sans-serif" }}>
                    PARTICIPANT DATA
                  </h2>

                  <div className="space-y-6">
                    {/* Photo upload */}
                    <PhotoUpload
                      preview={formData.profilePhotoPreview}
                      onFile={(f, url) => setFormData(p => ({ ...p, profilePhoto: f, profilePhotoPreview: url }))}
                      onClear={() => {
                        if (formData.profilePhotoPreview) URL.revokeObjectURL(formData.profilePhotoPreview);
                        setFormData(p => ({ ...p, profilePhoto: null, profilePhotoPreview: "" }));
                      }}
                    />

                    {/* Solo / Team toggle */}
                    <div>
                      <label className="flex items-center gap-2 mb-3 text-sm tracking-wider text-gray-400" style={{ fontFamily: "Orbitron, sans-serif" }}>
                        <Users size={16} className="text-[#00f0ff]" /> PARTICIPATION TYPE
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(["solo", "team"] as const).map(type => (
                          <motion.button
                            key={type} type="button"
                            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            onClick={() => setFormData(p => ({ ...p, participationType: type, teamName: "", teamMembers: [] }))}
                            className="py-3 rounded-xl text-sm font-bold transition-all"
                            style={{
                              fontFamily: "Orbitron, sans-serif",
                              backgroundColor: formData.participationType === type ? "rgba(0,240,255,0.12)" : "rgba(26,26,46,0.6)",
                              border: `2px solid ${formData.participationType === type ? "#00f0ff" : "rgba(0,240,255,0.15)"}`,
                              color: formData.participationType === type ? "#00f0ff" : "#555",
                              boxShadow: formData.participationType === type ? "0 0 20px rgba(0,240,255,0.15)" : "none",
                            }}
                          >
                            {type === "solo" ? "👤 SOLO" : "👥 TEAM"}
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Team name field — shown only when team */}
                    <AnimatePresence>
                      {isTeam && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}
                          style={{ overflow: "hidden" }}
                        >
                          <FormField
                            id="teamName" name="teamName" type="text" label="TEAM NAME"
                            icon={<Users size={16} className="text-[#ff00ff]" />}
                            value={formData.teamName} onChange={handleChange} onBlur={handleBlur}
                            placeholder="Enter your team name" error={touched.teamName ? errors.teamName : undefined} required
                            glowColor="#ff00ff"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Full name */}
                    <FormField id="fullName" name="fullName" type="text" label="FULL NAME"
                      icon={<Users size={16} className="text-[#00f0ff]" />}
                      value={formData.fullName} onChange={handleChange} onBlur={handleBlur}
                      placeholder="Enter your full name" error={touched.fullName ? errors.fullName : undefined} required />

                    {/* Email */}
                    <FormField id="email" name="email" type="email" label="EMAIL ADDRESS"
                      icon={<Mail size={16} className="text-[#00f0ff]" />}
                      value={formData.email} onChange={handleChange} onBlur={handleBlur}
                      placeholder="your.email@example.com" error={touched.email ? errors.email : undefined} required />

                    {/* Phone */}
                    <FormField id="phone" name="phone" type="tel" label="PHONE NUMBER"
                      icon={<Phone size={16} className="text-[#00f0ff]" />}
                      value={formData.phone} onChange={handleChange} onBlur={handleBlur}
                      placeholder="+91 12345 67890" error={touched.phone ? errors.phone : undefined} required />

                    {/* College */}
                    <FormField id="college" name="college" type="text" label="INSTITUTION"
                      icon={<Building size={16} className="text-[#00f0ff]" />}
                      value={formData.college} onChange={handleChange} onBlur={handleBlur}
                      placeholder="Enter your institution name" error={touched.college ? errors.college : undefined} required />

                    {/* Category */}
                    <div>
                      <label htmlFor="category" className="flex items-center gap-2 mb-2 text-sm tracking-wider text-gray-400" style={{ fontFamily: "Orbitron, sans-serif" }}>
                        CATEGORY *
                      </label>
                      <select id="category" name="category" required value={formData.category} onChange={handleChange} onBlur={handleBlur}
                        className="w-full px-4 py-3 bg-[#1a1a2e] border rounded-lg text-white focus:outline-none transition-all"
                        style={{ fontFamily: "Rajdhani, sans-serif", borderColor: touched.category && errors.category ? "#ff4040" : formData.category ? "#00f0ff60" : "rgba(0,240,255,0.2)", boxShadow: formData.category ? "0 0 15px rgba(0,240,255,0.15)" : "none" }}>
                        <option value="" className="bg-[#1a1a2e]">Select category</option>
                        <option value="student" className="bg-[#1a1a2e]">Student</option>
                        <option value="professional" className="bg-[#1a1a2e]">Professional</option>
                        <option value="faculty" className="bg-[#1a1a2e]">Faculty/Teacher</option>
                        <option value="enthusiast" className="bg-[#1a1a2e]">Tech Enthusiast</option>
                      </select>
                      {touched.category && errors.category && (
                        <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle size={12} /> {errors.category}
                        </motion.p>
                      )}
                    </div>

                    {/* Year + Branch — shown only for students */}
                    <AnimatePresence>
                      {formData.category === "student" && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} style={{ overflow: "hidden" }}>
                          <div className="grid grid-cols-2 gap-4">
                            {/* Year of study */}
                            <div>
                              <label htmlFor="yearOfStudy" className="flex items-center gap-2 mb-2 text-sm tracking-wider text-gray-400" style={{ fontFamily: "Orbitron, sans-serif" }}>
                                <BookOpen size={15} className="text-[#7000ff]" /> YEAR *
                              </label>
                              <select id="yearOfStudy" name="yearOfStudy" value={formData.yearOfStudy} onChange={handleChange} onBlur={handleBlur}
                                className="w-full px-3 py-3 bg-[#1a1a2e] border rounded-lg text-white focus:outline-none transition-all"
                                style={{ fontFamily: "Rajdhani, sans-serif", borderColor: touched.yearOfStudy && errors.yearOfStudy ? "#ff4040" : formData.yearOfStudy ? "#7000ff60" : "rgba(112,0,255,0.2)", boxShadow: formData.yearOfStudy ? "0 0 12px rgba(112,0,255,0.15)" : "none" }}>
                                <option value="" className="bg-[#1a1a2e]">Select year</option>
                                <option value="1" className="bg-[#1a1a2e]">1st Year</option>
                                <option value="2" className="bg-[#1a1a2e]">2nd Year</option>
                                <option value="3" className="bg-[#1a1a2e]">3rd Year</option>
                                <option value="4" className="bg-[#1a1a2e]">4th Year</option>
                                <option value="5" className="bg-[#1a1a2e]">5th Year</option>
                                <option value="pg" className="bg-[#1a1a2e]">PG / Masters</option>
                                <option value="phd" className="bg-[#1a1a2e]">PhD</option>
                              </select>
                              {touched.yearOfStudy && errors.yearOfStudy && (
                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1 text-xs text-red-400 flex items-center gap-1">
                                  <AlertCircle size={12} /> {errors.yearOfStudy}
                                </motion.p>
                              )}
                            </div>

                            {/* Branch */}
                            <div>
                              <label htmlFor="branch" className="flex items-center gap-2 mb-2 text-sm tracking-wider text-gray-400" style={{ fontFamily: "Orbitron, sans-serif" }}>
                                <GitBranch size={15} className="text-[#7000ff]" /> BRANCH
                              </label>
                              <select id="branch" name="branch" value={formData.branch} onChange={handleChange}
                                className="w-full px-3 py-3 bg-[#1a1a2e] border rounded-lg text-white focus:outline-none transition-all"
                                style={{ fontFamily: "Rajdhani, sans-serif", borderColor: formData.branch ? "#7000ff60" : "rgba(112,0,255,0.2)", boxShadow: formData.branch ? "0 0 12px rgba(112,0,255,0.15)" : "none" }}>
                                <option value="" className="bg-[#1a1a2e]">Select branch</option>
                                {BRANCHES.map(b => <option key={b} value={b} className="bg-[#1a1a2e]">{b}</option>)}
                              </select>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Team members — shown only when team */}
                    <AnimatePresence>
                      {isTeam && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} style={{ overflow: "hidden" }}>
                          <TeamMembersEditor
                            members={formData.teamMembers}
                            onChange={m => setFormData(p => ({ ...p, teamMembers: m }))}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* What's included */}
                    <div className="p-6 rounded-xl bg-gradient-to-br from-[#00f0ff]/10 to-[#7000ff]/10 border border-[#00f0ff]/20">
                      <h3 className="text-lg font-bold mb-3 text-[#00f0ff]" style={{ fontFamily: "Orbitron, sans-serif" }}>INCLUDED:</h3>
                      <ul className="space-y-2 text-sm text-gray-300" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                        {[["#00f0ff","Access to all events & competitions"],["#ff00ff","Free workshops & masterclasses"],["#7000ff","Networking opportunities"],["#00ff88","Participant kit & certificate"],["#ffff00","Food & refreshments"]].map(([color, text]) => (
                          <li key={text} className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />{text}</li>
                        ))}
                      </ul>
                    </div>

                    <motion.button type="button" onClick={handleStep1} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className="w-full py-5 bg-gradient-to-r from-[#00f0ff] via-[#7000ff] to-[#ff00ff] rounded-lg font-black text-xl pulse-glow text-black"
                      style={{ fontFamily: "Orbitron, sans-serif" }}>
                      NEXT: SELECT EVENTS →
                    </motion.button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="step2"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.3 }} onSubmit={handleSubmit}>
                  <div className="flex items-center gap-4 mb-8">
                    <button type="button" onClick={() => setStep(1)}
                      className="text-gray-400 hover:text-[#00f0ff] transition-colors text-sm"
                      style={{ fontFamily: "Orbitron, sans-serif" }}>
                      ← BACK
                    </button>
                    <h2 className="text-3xl font-black text-[#00f0ff]" style={{ fontFamily: "Orbitron, sans-serif" }}>SELECT EVENTS</h2>
                  </div>

                  <p className="text-gray-400 mb-6" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                    Choose events to participate in (optional — add more on-site):
                  </p>

                  {/* Grouped event categories */}
                  {[
                    { label: "PROGRAMMING", color: "#00f0ff", events: ["Code Rush", "AI Challenge", "Cyber Security CTF"] },
                    { label: "ROBOTICS", color: "#ff00ff", events: ["RoboWars", "Line Follower", "Autonomous Navigation"] },
                    { label: "INNOVATION", color: "#ffff00", events: ["Startup Pitch", "Product Design", "Social Impact"] },
                    { label: "AEROSPACE", color: "#ff006a", events: ["Drone Racing", "Model Rocketry", "UAV Challenge"] },
                    { label: "GAMING", color: "#00ff88", events: ["eSports Tournament", "VR Challenge", "Game Development"] },
                    { label: "SCIENCE", color: "#7000ff", events: ["Chemistry Quiz", "Physics Olympiad", "Biology Challenge"] },
                    { label: "ENGINEERING", color: "#ff8800", events: ["Bridge Building", "Mechanical Design", "CAD Competition"] },
                    { label: "ELECTRONICS", color: "#ff00aa", events: ["Circuit Design", "IoT Challenge", "Hardware Hacking"] },
                  ].map(cat => (
                    <div key={cat.label} className="mb-5">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${cat.color}40, transparent)` }} />
                        <span className="text-[9px] font-black px-2" style={{ color: cat.color, fontFamily: "Orbitron, sans-serif" }}>{cat.label}</span>
                        <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${cat.color}40)` }} />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {cat.events.map(event => {
                          const selected = formData.events.includes(event);
                          return (
                            <motion.button key={event} type="button" onClick={() => toggleEvent(event)}
                              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}
                              className="p-2.5 rounded-lg text-left text-xs font-semibold transition-all"
                              style={{
                                fontFamily: "Rajdhani, sans-serif",
                                backgroundColor: selected ? `${cat.color}15` : "rgba(26,26,46,0.6)",
                                border: `1px solid ${selected ? cat.color : "rgba(255,255,255,0.07)"}`,
                                color: selected ? cat.color : "#777",
                                boxShadow: selected ? `0 0 12px ${cat.color}25` : "none",
                              }}>
                              <div className="flex items-center gap-1.5">
                                <div className="w-3.5 h-3.5 rounded flex-shrink-0 flex items-center justify-center"
                                  style={{ border: `1px solid ${selected ? cat.color : "#444"}`, background: selected ? `${cat.color}20` : "transparent" }}>
                                  {selected && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-1.5 h-1.5 rounded-sm" style={{ background: cat.color }} />}
                                </div>
                                <span className="leading-tight">{event}</span>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {formData.events.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                      className="mb-6 p-4 rounded-xl" style={{ background: "rgba(0,240,255,0.05)", border: "1px solid rgba(0,240,255,0.2)" }}>
                      <p className="text-xs text-gray-400 mb-2" style={{ fontFamily: "Orbitron, sans-serif" }}>
                        ✓ {formData.events.length} EVENT{formData.events.length !== 1 ? "S" : ""} SELECTED
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {formData.events.map(ev => (
                          <motion.button key={ev} type="button" onClick={() => toggleEvent(ev)}
                            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] text-[#00f0ff] bg-[#00f0ff]/10 hover:bg-red-500/20 hover:text-red-400 transition-all"
                            style={{ fontFamily: "Orbitron, sans-serif", border: "1px solid rgba(0,240,255,0.2)" }}>
                            {ev} <X size={9} />
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: isSubmitting ? 1 : 1.02 }} whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    className="w-full py-5 bg-gradient-to-r from-[#00f0ff] via-[#7000ff] to-[#ff00ff] rounded-lg font-black text-xl pulse-glow text-black disabled:opacity-70 disabled:cursor-not-allowed"
                    style={{ fontFamily: "Orbitron, sans-serif" }}>
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-3">
                        <motion.div className="w-5 h-5 border-2 border-black/50 border-t-black rounded-full"
                          animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
                        PROCESSING...
                      </span>
                    ) : "COMPLETE REGISTRATION"}
                  </motion.button>
                  <p className="text-xs text-center text-gray-500 mt-4" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                    By registering, you agree to our terms and conditions
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Info cards */}
          <div className="grid grid-cols-3 gap-4 mt-12">
            {[
              { label: "FREE", sublabel: "Registration", color: "#00f0ff" },
              { label: "$500K+", sublabel: "Prize Pool", color: "#ff00ff" },
              { label: "100+", sublabel: "Events", color: "#7000ff" },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="p-4 md:p-6 rounded-xl glass-strong text-center hover-glow cursor-pointer">
                <div className="text-2xl md:text-3xl font-black mb-1" style={{ fontFamily: "Orbitron, sans-serif", color: item.color }}>{item.label}</div>
                <div className="text-xs text-gray-400" style={{ fontFamily: "Rajdhani, sans-serif" }}>{item.sublabel}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── Reusable form field ──────────────────────────────────────────────────────

function FormField({
  id, name, type, label, icon, value, onChange, onBlur, placeholder, error, required, glowColor = "#00f0ff",
}: {
  id: string; name: string; type: string; label: string; icon?: React.ReactNode;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement | HTMLSelectElement>;
  onBlur: React.FocusEventHandler<HTMLInputElement | HTMLSelectElement>;
  placeholder: string; error?: string; required?: boolean; glowColor?: string;
}) {
  const hasError = !!error;
  const isValid = value && !hasError;

  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 mb-2 text-sm tracking-wider text-gray-400" style={{ fontFamily: "Orbitron, sans-serif" }}>
        {icon}{label} {required && "*"}
      </label>
      <div className="relative">
        <input id={id} name={name} type={type} required={required} value={value}
          onChange={onChange} onBlur={onBlur} placeholder={placeholder}
          className="w-full px-4 py-3 bg-[#1a1a2e] rounded-lg text-white focus:outline-none transition-all"
          style={{
            fontFamily: "Rajdhani, sans-serif",
            border: `1px solid ${hasError ? "#ff4040" : isValid ? `${glowColor}60` : "rgba(0,240,255,0.2)"}`,
            boxShadow: isValid ? `0 0 15px ${glowColor}25` : hasError ? "0 0 15px rgba(255,64,64,0.15)" : "none",
          }}
        />
        {isValid && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#00ff88]">
            <CheckCircle2 size={16} />
          </motion.div>
        )}
      </div>
      <AnimatePresence>
        {hasError && (
          <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
            className="mt-1 text-xs text-red-400 flex items-center gap-1">
            <AlertCircle size={12} /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
