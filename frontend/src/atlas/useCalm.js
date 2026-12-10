import { useEffect, useState } from "react";

// Calm mode = the header switch (stored) OR the system "reduce motion" setting.
const KEY = "nyaya-calm";

export function readCalmPref() {
  try { return localStorage.getItem(KEY) === "on"; } catch { return false; }
}

export function setCalmPref(on) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* storage off */ }
  document.documentElement.dataset.calm = on ? "on" : "off";
  window.dispatchEvent(new CustomEvent("nyaya:calm", { detail: on }));
}

function systemReduced() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function useCalm() {
  const [calm, setCalm] = useState(() => readCalmPref() || systemReduced());
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => setCalm(readCalmPref() || systemReduced());
    window.addEventListener("nyaya:calm", update);
    mq?.addEventListener?.("change", update);
    return () => { window.removeEventListener("nyaya:calm", update); mq?.removeEventListener?.("change", update); };
  }, []);
  return calm;
}

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");
  useEffect(() => {
    const mo = new MutationObserver(() => setTheme(document.documentElement.dataset.theme || "light"));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return theme;
}
