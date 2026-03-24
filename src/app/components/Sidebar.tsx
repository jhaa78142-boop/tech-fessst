import { Link, useLocation } from "react-router";
import { Home, Calendar, Trophy, UserPlus, Users, ShoppingBag, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";

export function Sidebar() {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const menuItems = [
    { to: "/", icon: Home, label: "HOME" },
    { to: "/events", icon: Calendar, label: "EVENTS" },
    { to: "/register", icon: UserPlus, label: "REGISTER" },
    { to: "/schedule", icon: Trophy, label: "SCHEDULE" },
  ];

  const socialItems = [
    { icon: Users, label: "ABOUT US", href: "https://tcscit.in", external: true },
    { icon: ShoppingBag, label: "STORE", href: "https://tcscit.in/store", external: true },
    { icon: Globe, label: "SPONSORS", href: "https://tcscit.in/sponsors", external: true },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-20 bg-[#0a0a0f]/95 border-r border-[#00f0ff]/15 flex-col items-center py-8 z-50 backdrop-blur-xl hidden md:flex" role="navigation" aria-label="Main navigation">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#00f0ff]/50 to-transparent" />

        {/* Logo */}
        <Link to="/" className="mb-12 group" aria-label="Techfest Home">
          <motion.div
            className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-[#00f0ff] to-[#7000ff] flex items-center justify-center"
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-2xl font-black text-white z-10" style={{ fontFamily: "Orbitron, sans-serif" }}>T</span>
            <motion.div
              className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#00f0ff] to-[#7000ff] blur-md"
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ zIndex: -1 }}
            />
          </motion.div>
        </Link>

        {/* Main Nav */}
        <nav className="flex-1 flex flex-col space-y-2 w-full px-2">
          {menuItems.map((item) => (
            <div key={item.to} className="relative flex justify-center">
              <Link
                to={item.to}
                onMouseEnter={() => setHoveredItem(item.label)}
                onMouseLeave={() => setHoveredItem(null)}
                aria-label={item.label}
                aria-current={isActive(item.to) ? "page" : undefined}
              >
                <motion.div
                  className={`relative flex flex-col items-center p-3 rounded-xl transition-all duration-300 ${
                    isActive(item.to) ? "text-[#00f0ff]" : "text-gray-500 hover:text-[#00f0ff]"
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isActive(item.to) && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute inset-0 rounded-xl bg-[#00f0ff]/10"
                      style={{ boxShadow: "0 0 20px rgba(0,240,255,0.2)" }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <item.icon size={20} className="relative z-10" />
                  <span className="text-[8px] mt-1 font-bold tracking-wider relative z-10" style={{ fontFamily: "Orbitron, sans-serif" }}>
                    {item.label}
                  </span>
                </motion.div>

                <AnimatePresence>
                  {isActive(item.to) && (
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      exit={{ scaleY: 0 }}
                      className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-transparent via-[#00f0ff] to-transparent rounded-full"
                    />
                  )}
                </AnimatePresence>
              </Link>

              <AnimatePresence>
                {hoveredItem === item.label && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg bg-[#1a1a2e] border border-[#00f0ff]/30 text-[#00f0ff] text-xs font-bold whitespace-nowrap pointer-events-none z-50"
                    style={{ fontFamily: "Orbitron, sans-serif" }}
                  >
                    {item.label}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        {/* Social */}
        <div className="flex flex-col space-y-2 mt-auto w-full px-2">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-[#00f0ff]/20 to-transparent mb-2" />
          {socialItems.map((item, index) => (
            <div key={index} className="relative flex justify-center">
              <motion.a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                onMouseEnter={() => setHoveredItem(`s-${item.label}`)}
                onMouseLeave={() => setHoveredItem(null)}
                className="flex flex-col items-center p-2 rounded-xl text-gray-600 hover:text-[#ff00ff] transition-all"
                whileHover={{ scale: 1.05 }}
                aria-label={item.label}
              >
                <item.icon size={16} />
                <span className="text-[7px] mt-1 font-bold tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>{item.label}</span>
              </motion.a>
              <AnimatePresence>
                {hoveredItem === `s-${item.label}` && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg bg-[#1a1a2e] border border-[#ff00ff]/30 text-[#ff00ff] text-xs font-bold whitespace-nowrap pointer-events-none z-50"
                    style={{ fontFamily: "Orbitron, sans-serif" }}
                  >
                    {item.label}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#7000ff]/50 to-transparent" />
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#0a0a0f]/95 border-t border-[#00f0ff]/20 backdrop-blur-xl" aria-label="Mobile navigation" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <div className="flex items-center justify-around px-2 py-3">
          {menuItems.map((item) => (
            <Link key={item.to} to={item.to} aria-label={item.label} aria-current={isActive(item.to) ? "page" : undefined}>
              <motion.div
                className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-all ${
                  isActive(item.to) ? "text-[#00f0ff]" : "text-gray-500"
                }`}
                whileTap={{ scale: 0.9 }}
              >
                {isActive(item.to) && (
                  <motion.div
                    layoutId="mobileActiveNav"
                    className="absolute inset-0 bg-[#00f0ff]/10 rounded-lg"
                    style={{ boxShadow: "0 0 16px rgba(0,240,255,0.25)" }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                {isActive(item.to) && (
                  <motion.div
                    className="absolute -top-0.5 left-1/4 right-1/4 h-0.5 rounded-full bg-[#00f0ff]"
                    layoutId="mobileTopBar"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <motion.div
                  animate={isActive(item.to) ? { filter: "drop-shadow(0 0 6px #00f0ff)" } : { filter: "none" }}
                  transition={{ duration: 0.3 }}>
                  <item.icon size={20} className="relative z-10" />
                </motion.div>
                <span className={`text-[8px] font-bold tracking-wider relative z-10 ${isActive(item.to) ? "text-[#00f0ff]" : ""}`}
                  style={{ fontFamily: "Orbitron, sans-serif" }}>{item.label}</span>
              </motion.div>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
