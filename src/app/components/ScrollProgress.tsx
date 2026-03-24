import { useEffect, useRef } from "react";

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let rafId: number;
    const update = () => {
      const scrolled = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (scrolled / max) * 100 : 0;
      bar.style.width = `${pct}%`;
      rafId = requestAnimationFrame(update);
    };

    // Only run RAF when scrolling
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        rafId = requestAnimationFrame(() => {
          const scrolled = window.scrollY;
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const pct = max > 0 ? (scrolled / max) * 100 : 0;
          bar.style.width = `${pct}%`;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9999] h-[2px] pointer-events-none"
      style={{ background: "rgba(0,240,255,0.08)" }}
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full"
        style={{
          width: "0%",
          background: "linear-gradient(90deg, #00f0ff, #7000ff, #ff00ff)",
          boxShadow: "0 0 8px rgba(0,240,255,0.6)",
          transition: "width 0.05s linear",
        }}
      />
    </div>
  );
}
