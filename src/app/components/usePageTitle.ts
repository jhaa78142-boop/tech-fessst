import { useEffect } from "react";

const BASE = "Techfest 2026 — TCSC-IT";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${BASE}` : BASE;
    return () => { document.title = BASE; };
  }, [title]);
}
