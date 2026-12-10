import { useEffect, useRef } from "react";
import { useCalm } from "../atlas/useCalm";

// Chapter: one word, all the way down. Article 21 → Specific Relief Act s.6 → a courtroom →
// a street → one person at a door. A sticky stage inside a 250vh section; scroll drives a
// zoomquilt-style transform per layer. No scroll-jacking: the page scrolls normally.

const CAPS = [
  <>Article 21 protects <em>life</em> and personal liberty.</>,
  <>Inside that word, an Act: <em>Specific Relief Act, s.6.</em></>,
  <>Inside the Act, a courtroom where <em>the suit</em> is heard.</>,
  <>Inside the courtroom, <em>a street like yours.</em></>,
  <>And on that street, <em>one person at one door.</em></>,
];
const STILL = ["Article 21", "Specific Relief Act, s.6", "The courtroom", "The street", "One person"];

function Doc21() {
  return (
    <div className="r7z-sheet">
      <div className="r7z-run"><span>The Constitution of India</span><span>Part III · Fundamental Rights</span></div>
      <div className="r7z-num">21.</div>
      <div className="r7z-ttl">Protection of <span className="r7z-portal" data-portal>life</span> and personal liberty.</div>
      <p className="r7z-body">No person shall be deprived of his life or personal liberty except according to procedure established by law.</p>
      <div className="r7z-foot">See also: K.S. Puttaswamy v. Union of India (2017) 10 SCC 1</div>
    </div>
  );
}
function DocSRA() {
  return (
    <div className="r7z-sheet r7z-act">
      <div className="r7z-run"><span>The Specific Relief Act, 1963</span><span>Chapter II · Recovering possession of property</span></div>
      <div className="r7z-num">6.</div>
      <div className="r7z-ttl"><span className="r7z-portal" data-portal>Suit</span> by person dispossessed of immovable property.</div>
      <p className="r7z-sub">(1) If any person is dispossessed without his consent of immovable property otherwise than in due course of law, he or any person claiming through him may, by suit, recover possession thereof, notwithstanding any other title that may be set up in such suit.</p>
      <p className="r7z-sub">(2) No suit under this section shall be brought— (a) <b>after the expiry of six months from the date of dispossession</b>; or (b) against the Government.</p>
    </div>
  );
}

export default function ZoomLife({ onAsk }) {
  const calm = useCalm();
  const secRef = useRef(null), stageRef = useRef(null), stepRef = useRef(null);

  useEffect(() => {
    if (calm) return undefined;
    const sec = secRef.current, stage = stageRef.current;
    if (!sec || !stage) return undefined;
    const layers = [...stage.querySelectorAll(".r7z-layer")], N = layers.length;
    const caps = [...stage.querySelectorAll(".r7z-lines p")], bars = [...stage.querySelectorAll(".r7z-bar i")];
    let W = stage.clientWidth, H = stage.clientHeight, P = [], LOG = [], ZT = 0, secTop = 0, secLen = 1;

    function placeImages() {
      layers.forEach((L) => L.querySelectorAll("img[data-fit='contain']").forEach((img) => {
        const side = Math.min(W * 0.98, H * 1.02);
        Object.assign(img.style, { width: side + "px", height: side + "px", left: (W - side) / 2 + "px", top: (H - side) / 2 + "px" });
      }));
    }
    function imgPoint(img, u, v) {
      if (img.dataset.fit === "cover") {
        const iw = 1600, ih = 900, sc = Math.max(W / iw, H / ih), dw = iw * sc, dh = ih * sc;
        return [(W - dw) / 2 + u * dw, (H - dh) / 2 + v * dh, dw];
      }
      const side = parseFloat(img.style.width);
      return [parseFloat(img.style.left) + u * side, parseFloat(img.style.top) + v * side, side];
    }
    function measure() {
      W = stage.clientWidth; H = stage.clientHeight;
      placeImages();
      const saved = layers.map((l) => l.style.transform);
      layers.forEach((l) => { l.style.transform = "none"; });
      P = []; LOG = []; ZT = 0;
      for (let k = 0; k < N - 1; k++) {
        const L = layers[k], word = L.querySelector("[data-portal]"), img = L.querySelector("[data-portal-at]");
        let cx, cy, pw;
        if (word) {
          const r = word.getBoundingClientRect(), lr = L.getBoundingClientRect();
          cx = r.left - lr.left + r.width / 2; cy = r.top - lr.top + r.height * 0.52; pw = r.width * 1.3;
        } else {
          const [u, v, f] = img.dataset.portalAt.split(",").map(Number);
          const [x, y, size] = imgPoint(img, u, v); cx = x; cy = y; pw = f * size;
        }
        const s = pw / W, ph = s * H;
        P.push({ px: cx - pw / 2, py: cy - ph / 2, s });
        if (word) {
          let fr = L.querySelector(".r7z-pframe");
          if (!fr) { fr = document.createElement("div"); fr.className = "r7z-pframe"; L.firstElementChild.prepend(fr); }
          Object.assign(fr.style, { left: cx - pw / 2 + "px", top: cy - ph / 2 + "px", width: pw + "px", height: ph + "px" });
        }
        LOG.push(Math.log(1 / s)); ZT += Math.log(1 / s);
      }
      layers.forEach((l, i) => { l.style.transform = saved[i]; });
      const r = sec.getBoundingClientRect();
      secTop = r.top + window.scrollY; secLen = Math.max(1, r.height - H);
    }
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    let lastCap = -1, cur = layers.map(() => true), raf = 0, lastBg = "";
    function frame() {
      raf = 0;
      const p = Math.min(1, Math.max(0, (window.scrollY - secTop) / secLen));
      const u = Math.min(1, Math.max(0, (p - 0.05) / 0.85));
      let z = u * ZT, n = 0;
      while (n < N - 2 && z > LOG[n]) { z -= LOG[n]; n++; }
      let f = Math.min(1, z / LOG[n]);
      if (n === N - 2 && f >= 1) { n = N - 1; f = 0; }
      const next = [];
      if (n < N - 1) {
        const { px, py, s } = P[n];
        const cx = px / (1 - s), cy = py / (1 - s), m = Math.pow(s, -f);
        const out = 1 - smooth(0.6, 0.78, f);
        if (out > 0.001) next[n] = [m, cx * (1 - m), cy * (1 - m), out];
        next[n + 1] = [s * m, cx + (px - cx) * m, cy + (py - cy) * m, smooth(0.03, 0.32, f)];
      } else next[n] = [1, 0, 0, 1];
      for (let i = 0; i < N; i++) {
        const L = layers[i], t = next[i];
        if (!t) { if (cur[i]) { L.classList.add("r7z-off"); cur[i] = null; } continue; }
        if (!cur[i]) L.classList.remove("r7z-off");
        L.style.transform = `translate3d(${t[1].toFixed(2)}px,${t[2].toFixed(2)}px,0) scale(${t[0].toFixed(5)})`;
        L.style.opacity = t[3].toFixed(3);
        L.style.zIndex = i;
        cur[i] = t;
      }
      const bg = layers[Math.min(N - 1, n + 1)].classList.contains("r7z-scene") ? "var(--r7z-clay)" : "var(--r7z-paper)";
      if (bg !== lastBg) { stage.style.background = bg; lastBg = bg; }
      const c = Math.min(N - 1, n + (f > 0.55 ? 1 : 0));
      if (c !== lastCap) {
        caps.forEach((e, i) => e.classList.toggle("on", i === c));
        bars.forEach((e, i) => e.classList.toggle("on", i <= c));
        if (stepRef.current) stepRef.current.textContent = `0${c + 1} / 0${N}`;
        lastCap = c;
      }
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const full = () => { measure(); frame(); };
    full();
    let active = false;
    const onScroll = () => { if (active) req(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("load", full);
    document.fonts?.ready.then(full);
    const imgs = [...stage.querySelectorAll("img")];
    imgs.forEach((i) => { if (!i.complete) i.addEventListener("load", full, { once: true }); });
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(full, 120); };
    window.addEventListener("resize", onResize);
    // The page above can change height (an answer streams in), so re-measure whenever the chapter nears view.
    let warmed = false;
    const io = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      stage.classList.toggle("r7z-live", active);
      if (!active) return;
      measure();
      if (!warmed) {
        warmed = true;
        layers.forEach((L) => { L.classList.remove("r7z-off"); L.style.transform = "translate3d(0,0,0) scale(1)"; L.style.opacity = "0.001"; });
        cur = layers.map(() => true);
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(frame)));
      } else req();
    }, { rootMargin: "60% 0px" });
    io.observe(sec);
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); clearTimeout(rt);
      window.removeEventListener("scroll", onScroll); window.removeEventListener("load", full); window.removeEventListener("resize", onResize);
    };
  }, [calm]);

  const ask = () => onAsk?.("My landlord changed the locks while I was away. Is that legal?");

  return (
    <div className={`r7z${calm ? " r7z--still" : ""}`}>
      <header className="r7z-intro">
        <p className="r7-kick"><i aria-hidden="true" />How the law reaches you</p>
        <h2 className="r7-h2">Every right leads to <em>a real life.</em></h2>
        <p className="r7-lede">{calm ? "One word, five steps, from the Constitution to a front door." : "Scroll, and follow one word all the way down."}</p>
      </header>
      <section ref={secRef} className="r7z-sec" aria-label="From Article 21 to one front door">
        <div ref={stageRef} className="r7z-stage">
          <div className="r7z-layer r7z-doc" data-n="0"><div className="r7z-inner r7z-grid"><Doc21 /></div></div>
          <div className="r7z-layer r7z-doc" data-n="1"><div className="r7z-inner r7z-grid"><DocSRA /></div></div>
          <div className="r7z-layer r7z-scene" data-n="2"><div className="r7z-inner">
            <img src="/r7/city-court-1600.webp" data-fit="contain" data-portal-at="0.655,0.395,0.05" alt="A clay courtroom with a judge, a lawyer and a citizen" loading="lazy" decoding="async" />
          </div></div>
          <div className="r7z-layer r7z-scene r7z-street" data-n="3"><div className="r7z-inner">
            <img src="/r7/city-day-1600.webp" data-fit="cover" data-portal-at="0.312,0.40,0.13" alt="A clay Indian street" loading="lazy" decoding="async" />
          </div></div>
          <div className="r7z-layer r7z-scene" data-n="4"><div className="r7z-inner">
            <img src="/r7/city-flat-1600.webp" data-fit="contain" alt="A clay building cut open; a tenant stands at a padlocked door" loading="lazy" decoding="async" />
          </div></div>
          {calm && STILL.map((t, i) => <p key={t} className="r7z-stillcap" style={{ gridColumn: i + 1 }}><span>0{i + 1} / 05</span>{t}</p>)}
          {!calm && (
            <div className="r7z-cap">
              <div className="r7z-step" aria-hidden="true"><span ref={stepRef}>01 / 05</span><span className="r7z-bar" aria-hidden="true">{CAPS.map((_, i) => <i key={i} className={i === 0 ? "on" : ""} />)}</span></div>
              <div className="r7z-lines">{CAPS.map((c, i) => <p key={i} className={i === 0 ? "on" : ""}>{c}</p>)}</div>
            </div>
          )}
        </div>
      </section>
      <div className="r7z-outro">
        <p className="r7-lede">Locked out by a landlord? You have <b>six months</b> to sue to get back in.</p>
        <button type="button" className="r7-btn" onClick={ask}>Ask about being locked out</button>
      </div>
    </div>
  );
}
