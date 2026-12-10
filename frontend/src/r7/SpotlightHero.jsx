import { Fragment, useEffect, useRef } from "react";
import { useCalm } from "../atlas/useCalm";

// The home hero: a dark clay records room that the visitor lights with a beam.
// All motion runs in one rAF loop that writes CSS variables and opacity directly.
// React state never enters the loop.

const LINE1 = "Tell us what";
const LINE2 = "happened.";

function Letters({ text }) {
  return text.split(" ").map((w, wi, all) => (
    <Fragment key={wi}>
      <span className="r7-w">
        {[...w].map((c, ci) => (
          <span key={ci} className="r7-ch" aria-hidden="true">{c}<span className="r7-hi">{c}</span></span>
        ))}
      </span>
      {wi < all.length - 1 ? " " : null}
    </Fragment>
  ));
}

const IMG = (name) => ({
  src: `/r7/${name}-1600.webp`,
  srcSet: `/r7/${name}-960.webp 960w, /r7/${name}-1600.webp 1600w, /r7/${name}-2400.webp 2400w`,
  sizes: "106vw",
});

export default function SpotlightHero({ children, onScrollCue }) {
  const heroRef = useRef(null);
  const litRef = useRef(null);
  const glowRef = useRef(null);
  const h1Ref = useRef(null);
  const calm = useCalm();

  useEffect(() => {
    const hero = heroRef.current, lit = litRef.current, glow = glowRef.current, h1 = h1Ref.current;
    if (!hero || !lit || !glow || !h1) return;
    const his = [...h1.querySelectorAll(".r7-hi")];
    const n = his.length;
    const cx = new Float32Array(n), cy = new Float32Array(n), last = new Float32Array(n).fill(-1);
    let W = hero.clientWidth, H = hero.clientHeight, top = 0, left = 0;

    function measure() { // the only layout reads: on start, font load and resize
      const hr = hero.getBoundingClientRect();
      W = hr.width; H = hr.height; top = hr.top; left = hr.left;
      his.forEach((h, i) => {
        const r = h.parentNode.getBoundingClientRect();
        cx[i] = r.left - left + r.width / 2; cy[i] = r.top - top + r.height * 0.55;
      });
    }
    measure();

    const place = (x, y, ax, ay) => {
      const s = lit.style;
      s.setProperty("--x", x.toFixed(1) + "px"); s.setProperty("--y", y.toFixed(1) + "px");
      s.setProperty("--ax", ax.toFixed(1) + "px"); s.setProperty("--ay", ay.toFixed(1) + "px");
      glow.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    };

    if (calm) { // calm: the room is lit and still; same words, same ask
      lit.style.setProperty("--r", "min(70vw,980px)");
      place(W * 0.62, H * 0.4, W * 0.5, H * 0.5);
      his.forEach((h) => { h.style.opacity = "1"; });
      return undefined;
    }

    let tx = W * 0.62, ty = H * 0.4, x = tx, y = ty, ax = x, ay = y;
    let lastMove = -1e9, touching = false;
    const local = (e) => { tx = e.clientX - left; ty = e.clientY - top + (window.scrollY - scrollAtMeasure); };
    let scrollAtMeasure = window.scrollY;
    const onMove = (e) => { if (e.pointerType === "touch" && !touching) return; local(e); lastMove = performance.now(); };
    const onDown = (e) => { if (e.pointerType === "touch") { touching = true; local(e); lastMove = performance.now(); } };
    const onUp = () => { touching = false; };
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    const remeasure = () => { measure(); scrollAtMeasure = window.scrollY; };
    let rt;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(remeasure, 120); };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(remeasure);

    const SIG2 = 2 * 170 * 170;
    let visible = true, raf = 0, prev = performance.now();
    const t0 = prev;
    function tick(now) {
      raf = 0;
      const dt = Math.min(64, now - prev); prev = now;
      if (!touching && now - lastMove > 3000) { // idle: a slow figure-eight drift
        const t = (now - t0) / 1000;
        tx = W * (0.5 + 0.34 * Math.sin(t * 0.37));
        ty = H * (0.44 + 0.2 * Math.sin(t * 0.53 + 0.7));
      }
      const k = 1 - Math.pow(1 - 0.16, dt / 16.67), ka = 1 - Math.pow(1 - 0.045, dt / 16.67);
      x += (tx - x) * k; y += (ty - y) * k; ax += (x - ax) * ka; ay += (y - ay) * ka;
      place(x, y, ax, ay);
      for (let i = 0; i < n; i++) {
        const dx = cx[i] - x, dy = cy[i] - y;
        const b = Math.round(Math.exp(-(dx * dx + dy * dy) / SIG2) * 40) / 40; // quantised: skip no-op writes
        if (b !== last[i]) { last[i] = b; his[i].style.opacity = b; }
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(tick);
    }
    const wake = () => { if (visible && !document.hidden && !raf) { prev = performance.now(); raf = requestAnimationFrame(tick); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    io.observe(hero);
    document.addEventListener("visibilitychange", wake);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); clearTimeout(rt);
      hero.removeEventListener("pointermove", onMove); hero.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp); window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [calm]);

  return (
    <section ref={heroRef} className={`r7-hero${calm ? " r7-hero--calm" : ""}`} aria-labelledby="hero-title">
      <div className="r7-plate r7-plate--base" aria-hidden="true"><img alt="" {...IMG("room-dark")} fetchPriority="high" decoding="async" /></div>
      <div ref={litRef} className="r7-lit" aria-hidden="true">
        <div className="r7-plate"><img alt="" {...IMG("room-dark")} decoding="async" /></div>
        <div className="r7-plate r7-plate--boost"><img alt="" {...IMG("room-dark")} decoding="async" /></div>
        <div className="r7-secret r7-clayN"><img alt="" src="/r7/hero-n-night-cut-960.webp" srcSet="/r7/hero-n-night-cut-480.webp 480w, /r7/hero-n-night-cut-960.webp 960w" sizes="300px" decoding="async" /></div>
        <p className="r7-secret r7-act" style={{ left: "5vw", top: "17%" }}><b>Constitution of India · Art. 21</b>No person shall be deprived of his life or personal liberty except according to procedure established by law.</p>
        <p className="r7-secret r7-act" style={{ left: "39vw", top: "14%", maxWidth: "26ch" }}><b>Specific Relief Act, 1963 · s.6</b>If any person is dispossessed without his consent of immovable property otherwise than in due course of law, he… may, by suit, recover possession thereof…</p>
        <p className="r7-secret r7-act" style={{ right: "30vw", top: "47%", maxWidth: "21ch" }}><b>Transfer of Property Act · s.106</b>…a lease from month to month, terminable… by fifteen days’ notice.</p>
        <div className="r7-secret r7-stamp r7-stamp--round" style={{ left: "27vw", top: "44%", transform: "rotate(-14deg)" }}>Received<br />· Records ·<br />Nyaya</div>
        <div className="r7-secret r7-stamp" style={{ left: "55vw", top: "31%", transform: "rotate(7deg)" }}>Filed · Suit no. __ of 20__</div>
        <div className="r7-secret r7-stamp r7-stamp--teal" style={{ left: "11vw", top: "42%", transform: "rotate(-4deg)" }}>Cited</div>
        <svg className="r7-secret r7-ink" style={{ left: "58vw", top: "56%", width: "26vw", height: "16%" }} viewBox="0 0 400 140" preserveAspectRatio="none">
          <path d="M6 40c14-18 26-20 30-6s-10 26 2 22 18-30 30-28 0 26 12 24 14-22 24-20 4 22 16 20 18-24 30-22" />
          <path d="M10 82c20-6 46-14 70-8s30 16 54 10 40-20 66-14 36 12 60 6" />
          <path d="M16 116c10-10 22-12 28-4s-4 16 8 12 14-18 26-16 2 16 14 14 22-16 34-12" />
        </svg>
      </div>
      <div ref={glowRef} className="r7-glow" aria-hidden="true" />
      <div className="r7-scrim" aria-hidden="true" />

      <div className="r7-copy">
        <p className="r7-eyebrow r7-enter" style={{ "--d": 0 }}><i aria-hidden="true" />Free legal research for India</p>
        <h1 id="hero-title" ref={h1Ref} className="r7-h1" aria-label="Tell us what happened.">
          <span className="r7-line r7-enter" style={{ "--d": 1 }}><Letters text={LINE1} /></span>
          <span className="r7-line r7-line2 r7-enter" style={{ "--d": 2 }}>
            <span className="r7-hp"><Letters text={LINE2} /></span>
            <span className="r7-serif" aria-hidden="true">We’ll find the law that answers it.</span>
          </span>
        </h1>
        <p className="sr-only">We’ll find the law that answers it.</p>
        <div className="r7-enter" style={{ "--d": 3 }}>{children}</div>
        {onScrollCue && (
          <button type="button" className="r7-cue r7-enter" style={{ "--d": 4 }} onClick={onScrollCue}>
            <i aria-hidden="true" />Follow one word down
          </button>
        )}
      </div>
    </section>
  );
}
