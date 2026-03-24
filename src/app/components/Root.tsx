import { useState } from "react";
import { Outlet, useLocation } from "react-router";
import { AnimatePresence } from "motion/react";
import { Sidebar } from "./Sidebar";
import { ParticleField } from "./ParticleField";
import { CustomCursor } from "./CustomCursor";
import { MatrixRain } from "./MatrixRain";
import { ScrollToTop } from "./ScrollToTop";
import { PageTransition } from "./PageTransition";
import { Preloader } from "./Preloader";
import { ScrollProgress } from "./ScrollProgress";
import { BackToTop } from "./BackToTop";
import { KeyboardShortcuts } from "./KeyboardShortcuts";
import { Toaster } from "sonner";
import { AvatarSelector } from "./AvatarSelector";
import { ScrollSectionIndicator } from "./ScrollSectionIndicator";

// Detect mobile once at module level
const IS_MOBILE =
  typeof window !== "undefined" &&
  (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768);

export function Root() {
  const location = useLocation();
  const [preloaderDone, setPreloaderDone] = useState(false);

  return (
    <>
      {/* Skip-to-content for keyboard / screen reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-1/2 focus:-translate-x-1/2 focus:z-[99999] focus:px-6 focus:py-3 focus:rounded-xl focus:text-black focus:font-bold focus:text-sm focus:outline-none"
        style={{ background: "#00f0ff", fontFamily: "Orbitron, sans-serif" }}
      >
        SKIP TO CONTENT
      </a>

      <AnimatePresence>
        {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}
      </AnimatePresence>

      {preloaderDone && (
        <div className="min-h-screen bg-[#0a0a0f] text-white relative">
          <ScrollProgress />

          {/* Desktop-only heavy effects */}
          {!IS_MOBILE && <CustomCursor />}
          {!IS_MOBILE && <KeyboardShortcuts />}
          {!IS_MOBILE && <ScrollSectionIndicator />}
          {/* Film grain — disable on mobile (GPU cost not worth it) */}
          {!IS_MOBILE && <div className="film-grain" aria-hidden="true" />}

          {/* Lightweight on both */}
          <ParticleField />
          <MatrixRain />
          <ScrollToTop />
          <Sidebar />
          <BackToTop />
          <AvatarSelector />

          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "rgba(26,26,46,0.95)",
                border: "1px solid rgba(0,240,255,0.3)",
                color: "#fff",
                fontFamily: "Orbitron, sans-serif",
                fontSize: "12px",
                letterSpacing: "0.05em",
                backdropFilter: "blur(20px)",
              },
            }}
          />
          <main id="main-content" className="md:ml-20 relative z-10 pb-20 md:pb-0">
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </main>
        </div>
      )}
    </>
  );
}
