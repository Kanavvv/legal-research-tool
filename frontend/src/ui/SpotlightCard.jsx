import { useRef } from "react";

// Pointer-tracking spotlight surface: tracks cursor coordinates into --mx/--my
// on fine-pointer desktop devices for a subtle judicial-indigo surface glow.
export default function SpotlightCard({ as = "div", className = "", children, ...props }) {
  const ref = useRef(null);
  const Tag = as;

  function onPointerMove(e) {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${Math.round(e.clientX - rect.left)}px`);
    ref.current.style.setProperty("--my", `${Math.round(e.clientY - rect.top)}px`);
  }

  return (
    <Tag
      ref={ref}
      className={`spot-card ${className}`.trim()}
      onPointerMove={onPointerMove}
      {...props}
    >
      {children}
    </Tag>
  );
}
