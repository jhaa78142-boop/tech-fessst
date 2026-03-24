import { useRouteError, isRouteErrorResponse, Link } from "react-router";

export function ErrorBoundary() {
  const error = useRouteError();

  let title = "Something went wrong";
  let message = "An unexpected error occurred. Please try again.";
  let status: number | null = null;

  if (isRouteErrorResponse(error)) {
    status = error.status;
    if (error.status === 404) {
      title = "Page not found";
      message = "The page you're looking for doesn't exist or has been moved.";
    } else if (error.status === 403) {
      title = "Access denied";
      message = "You don't have permission to view this page.";
    } else {
      message = error.data?.message ?? error.statusText ?? message;
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center px-6 overflow-hidden"
      style={{ background: "#00000f", fontFamily: "Share Tech Mono, monospace" }}
    >
      {/* Subtle matrix-style background grid */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,240,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.15) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Corner brackets */}
      {[
        "top-4 left-4 border-t-2 border-l-2",
        "top-4 right-4 border-t-2 border-r-2",
        "bottom-4 left-4 border-b-2 border-l-2",
        "bottom-4 right-4 border-b-2 border-r-2",
      ].map((cls, i) => (
        <div key={i} className={`absolute w-14 h-14 border-[#ff003c]/50 ${cls}`} />
      ))}

      {/* HUD top label */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.4em] text-[#ff003c]/50">
        PARADIGM_ERROR.LOG — FAULT DETECTED
      </div>

      {/* Main card */}
      <div
        className="relative z-10 w-full max-w-lg rounded-xl overflow-hidden"
        style={{ border: "1px solid rgba(255,0,60,0.25)", background: "rgba(0,0,20,0.95)" }}
      >
        {/* Title bar */}
        <div
          className="flex items-center gap-2 px-4 py-2.5 border-b border-[#ff003c]/15"
          style={{ background: "rgba(255,0,60,0.05)" }}
        >
          {["#ff5f56", "#ffbd2e", "#27c93f"].map((c, i) => (
            <div key={i} className="w-3 h-3 rounded-full" style={{ background: c, opacity: 0.8 }} />
          ))}
          <span className="ml-3 text-[10px] text-gray-600">root@tcsc-it: ~/paradigm_2026 — ERROR</span>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {status && (
            <div className="text-[11px] text-[#ff003c]/60 tracking-widest uppercase">
              HTTP {status}
            </div>
          )}

          <div className="flex items-start gap-3">
            <span className="text-[#ff003c] text-xl mt-0.5">✕</span>
            <div>
              <p className="text-[#ff003c] text-lg font-bold tracking-wide" style={{ fontFamily: "Orbitron, sans-serif" }}>
                {title}
              </p>
              <p className="text-gray-400 text-sm mt-1 leading-relaxed">{message}</p>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px w-full" style={{ background: "rgba(255,0,60,0.15)" }} />

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={() => window.location.reload()}
              className="flex-1 py-2 rounded-lg text-[11px] tracking-widest uppercase transition-all duration-200"
              style={{
                background: "rgba(255,0,60,0.1)",
                border: "1px solid rgba(255,0,60,0.3)",
                color: "#ff003c",
              }}
              onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,0,60,0.2)")}
              onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,0,60,0.1)")}
            >
              Retry
            </button>
            <Link
              to="/"
              className="flex-1 py-2 rounded-lg text-[11px] tracking-widest uppercase text-center transition-all duration-200"
              style={{
                background: "rgba(0,240,255,0.07)",
                border: "1px solid rgba(0,240,255,0.2)",
                color: "#00f0ff",
              }}
              onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,240,255,0.15)")}
              onMouseLeave={e => (e.currentTarget.style.background = "rgba(0,240,255,0.07)")}
            >
              Home
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom HUD label */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[9px] text-[#ff003c]/30 tracking-widest">
        TCSC-IT // TECHFEST 2026 // FAULT STATE
      </div>
    </div>
  );
}
