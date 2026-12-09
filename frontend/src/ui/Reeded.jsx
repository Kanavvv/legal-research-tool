import { useEffect, useState } from "react";

// Seamless architectural canvas:
// Whisper-quiet top horizon light + razor-thin vertical container guide rails
// that unify the entire page from navbar to footer in both Light & Dark Mode.

export default function Reeded() {
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    let timer = null;
    const onPulse = () => {
      setPulsing(true);
      clearTimeout(timer);
      timer = setTimeout(() => setPulsing(false), 1200);
    };
    window.addEventListener("nyaya:pulse", onPulse);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("nyaya:pulse", onPulse);
    };
  }, []);

  return (
    <div className={`canvas-stage${pulsing ? " canvas-stage--pulse" : ""}`} aria-hidden="true">
      <div className="canvas-horizon" />
      <div className="canvas-rails" />
    </div>
  );
}
