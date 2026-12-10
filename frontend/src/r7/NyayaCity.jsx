import { useEffect, useMemo, useRef, useState } from "react";
import { useCalm, useTheme } from "../atlas/useCalm";

// Nyaya City: a clay Indian street. Hover a building and it lifts; click it for the
// questions people ask there. Geometry is computed once (on mount and resize); hover is
// a class toggle that animates transform and opacity only.

const B = [
  { id: "flat", label: "Rented flat", title: ["Trouble with", "your home"], img: "city-flat",
    poly: [[338,212],[455,155],[532,205],[530,330],[500,352],[452,372],[410,402],[338,385]],
    qs: ["My landlord changed the locks while I was away. Is that legal?", "How much notice must my landlord give to end a monthly tenancy?", "My landlord won’t return my security deposit. What can I do?"] },
  { id: "police", label: "Police station", title: ["Dealing with", "the police"], img: "city-police",
    poly: [[525,283],[638,232],[700,268],[700,360],[610,418],[588,408],[525,372]],
    qs: ["The police refused to register my FIR. What can I do?", "What are my rights if I am arrested?", "Can I file a complaint with the police online?"] },
  { id: "office", label: "Office", title: ["Problems at", "work"], img: null,
    poly: [[672,88],[735,55],[790,72],[850,118],[852,290],[772,338],[700,318],[672,300]],
    qs: ["My employer hasn’t paid my salary. What can I do?", "Can I be dismissed without notice?", "How do I complain about sexual harassment at work?"] },
  { id: "shop", label: "Shop", title: ["Something you", "bought"], img: "city-shop",
    poly: [[435,410],[503,362],[588,408],[590,470],[515,512],[435,470]],
    qs: ["The phone I bought is faulty and the shop won’t replace it. What can I do?", "Where do I file a consumer complaint?", "Can a shop refuse a refund with a “no exchange” sign?"] },
  { id: "court", label: "Court", title: ["Going to", "court"], img: "city-court",
    poly: [[922,292],[1008,255],[1135,328],[1135,438],[1040,478],[922,412]],
    qs: ["How do I get a free lawyer from legal aid?", "What happens at the first hearing of a case?", "How do I find a judgment from its citation?"] },
  { id: "home", label: "Family home", title: ["Family and", "property"], img: null,
    poly: [[655,470],[722,440],[800,480],[800,575],[738,615],[655,570]],
    qs: ["Do daughters have an equal share in ancestral property?", "How do I get a protection order against domestic violence?", "How do I make a valid will?"] },
  { id: "bank", label: "Bank & ATM", title: ["Money and", "banks"], img: null,
    poly: [[760,428],[830,388],[910,432],[922,522],[855,560],[800,545],[760,505]],
    qs: ["Money left my account in a fraud I didn’t authorise. Will the bank refund it?", "A cheque someone gave me bounced. What can I do?", "The ATM debited my account but gave me no cash."] },
];
const RW = 1400, RH = 787;
const CROP_WIDE = { x: 0.12, w: 0.76, y: 0.03, h: 0.94 };
const CROP_PHONE = { x: 0.216, w: 0.568, y: 0.053, h: 0.893 };
const srcs = (name) => ({
  src: `/r7/${name}-1600.webp`,
  srcSet: `/r7/${name}-960.webp 960w, /r7/${name}-1600.webp 1600w, /r7/${name}-2400.webp 2400w`,
  sizes: "(max-width: 760px) 180vw, 132vw",
});

function geometry(b, c) {
  const pts = b.poly.map(([x, y]) => [((x / RW - c.x) / c.w) * 100, ((y / RH - c.y) / c.h) * 100]);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const bw = x1 - x0, bh = y1 - y0, pw = 100 / c.w, ph = 100 / c.h;
  return {
    points: pts.map((q) => q.join(",")).join(" "),
    box: { left: x0 + "%", top: y0 + "%", width: bw + "%", height: bh + "%" },
    clip: `polygon(${pts.map(([x, y]) => `${(((x - x0) / bw) * 100).toFixed(2)}% ${(((y - y0) / bh) * 100).toFixed(2)}%`).join(",")})`,
    img: { width: (pw / bw) * 100 + "%", height: (ph / bh) * 100 + "%", left: ((-c.x * pw - x0) / bw) * 100 + "%", top: ((-c.y * ph - y0) / bh) * 100 + "%" },
  };
}

export default function NyayaCity({ onAsk }) {
  const calm = useCalm();
  const theme = useTheme();
  const [nightPick, setNightPick] = useState(null);
  const night = nightPick ?? theme === "dark";
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width:760px)").matches);
  const [hover, setHover] = useState(null);
  const [open, setOpen] = useState(null);
  const [own, setOwn] = useState("");
  const lastFocus = useRef(null);
  const closeRef = useRef(null);
  const panelImg = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width:760px)");
    const on = () => setPhone(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  // Decode the close-ups while idle, so opening a panel never waits on an image decode.
  useEffect(() => {
    const go = () => B.filter((b) => b.img).forEach((b) => { const i = new Image(); i.src = `/r7/${b.img}-960.webp`; i.decode?.().catch(() => {}); });
    const id = setTimeout(() => (window.requestIdleCallback ? window.requestIdleCallback(go) : go()), 2500);
    return () => clearTimeout(id);
  }, []);

  const crop = phone ? CROP_PHONE : CROP_WIDE;
  const geo = useMemo(() => B.map((b) => geometry(b, crop)), [crop]);
  const plateStyle = phone ? { left: (-crop.x / crop.w) * 100 + "%", width: 100 / crop.w + "%", top: (-crop.y / crop.h) * 100 + "%", height: 100 / crop.h + "%" } : undefined;

  function openPanel(i, el) { lastFocus.current = el; setOpen(i); setOwn(""); }
  function close() { setOpen(null); lastFocus.current?.focus({ preventScroll: true }); }
  function ask(q) { setOpen(null); onAsk?.(q); }

  const b = open != null ? B[open] : null;
  useEffect(() => {
    if (!b) return undefined;
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    const onKey = (e) => {
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      const panel = closeRef.current?.closest(".r7c-panel");
      const f = panel ? [...panel.querySelectorAll("button:not([disabled]), input")] : [];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    if (!calm && panelImg.current?.animate) {
      panelImg.current.animate([{ opacity: 0, transform: "translateY(26px) scale(.86)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 140, easing: "cubic-bezier(.34,1.56,.64,1)", fill: "backwards" });
    }
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // A building without its own close-up shows a zoomed crop of the street.
  let cropImg = null;
  if (b && !b.img) {
    const xs = b.poly.map((q) => q[0]), ys = b.poly.map((q) => q[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2 / RW, cy = (Math.min(...ys) + Math.max(...ys)) / 2 / RH, bw = (Math.max(...xs) - Math.min(...xs)) / RW;
    const k = 0.62 / bw;
    cropImg = { width: k * 100 + "%", left: 50 - cx * k * 100 + "%", top: 50 - cy * k * 100 * (RH / RW) * 1.18 + "%" };
  }

  return (
    <section className={`r7c${night ? " r7c--night" : ""}${open != null ? " r7c--open" : ""}`} aria-labelledby="city-title">
      <div className="r7c-bg" aria-hidden="true" />
      <div className="r7c-wrap">
        <header className="r7c-head">
          <div>
            <p className="r7-kick"><i aria-hidden="true" />Nyaya City</p>
            <h2 id="city-title" className="r7-h2">Where did it <em>happen?</em></h2>
          </div>
          <button type="button" className="r7c-toggle" aria-pressed={night} onClick={() => setNightPick(!night)}>
            <span className="sr-only">Night view: </span><span aria-hidden="true">Day</span><span aria-hidden="true">Night</span>
          </button>
        </header>

        <div className={`r7c-stage${hover != null ? " r7c-stage--hover" : ""}`}>
          <div className="r7c-view">
            <img className="r7c-plate r7c-plate--d" style={plateStyle} alt="A clay Indian street with a rented flat, a police station, an office, a shop, a court, a family home and a bank" loading="lazy" decoding="async" {...srcs("city-day")} />
            <img className="r7c-plate r7c-plate--n" style={plateStyle} alt="" loading="lazy" decoding="async" {...srcs("city-night")} />
            <div className="r7c-dim" />
          </div>
          {B.map((bd, i) => (
            <button key={bd.id} type="button" className={`r7c-bld${hover === i ? " on" : ""}`} style={geo[i].box}
              aria-label={`${bd.label}: see common questions`}
              onFocus={() => setHover(i)} onBlur={() => setHover((h) => (h === i ? null : h))}
              onClick={(e) => openPanel(i, e.currentTarget)}>
              <span className="r7c-shadow" />
              <span className="r7c-lift" style={{ clipPath: geo[i].clip }}>
                <img className="d" alt="" src="/r7/city-day-1600.webp" style={geo[i].img} loading="lazy" decoding="async" />
                <img className="n" alt="" src="/r7/city-night-1600.webp" style={geo[i].img} loading="lazy" decoding="async" />
                <span className="r7c-shine" />
              </span>
              <span className="r7c-tag">{bd.label}</span>
            </button>
          ))}
          <svg className="r7c-hits" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {B.map((bd, i) => (
              <polygon key={bd.id} points={geo[i].points}
                onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover((h) => (h === i ? null : h))}
                onClick={(e) => openPanel(i, e.currentTarget.ownerSVGElement.parentNode.querySelectorAll(".r7c-bld")[i])} />
            ))}
          </svg>
        </div>
        <p className="r7c-hint">{phone ? "Tap a building to see the questions people ask there." : "Hover a building. Click it to see the questions people ask there."}</p>
      </div>

      <div className="r7c-scrim" onClick={close} aria-hidden="true" />
      <aside className="r7c-panel" role="dialog" aria-modal="true" aria-labelledby="city-ptitle" aria-hidden={b ? "false" : "true"} inert={!b}>
        {b && <>
          <figure>
            <button ref={closeRef} type="button" className="r7c-close" onClick={close} aria-label="Close">×</button>
            {b.img
              ? <img ref={panelImg} alt={`Roof-off clay close-up: ${b.label}`} src={`/r7/${b.img}-960.webp`} srcSet={`/r7/${b.img}-960.webp 960w, /r7/${b.img}-1600.webp 1600w`} sizes="560px" />
              : <img ref={panelImg} className="crop" alt={b.label} src={`/r7/city-${night ? "night" : "day"}-1600.webp`} style={cropImg} />}
          </figure>
          <div className="r7c-body">
            <p className="r7-kick"><i aria-hidden="true" />{b.label}</p>
            <h3 id="city-ptitle" className="r7c-ptitle">{b.title[0]} <em>{b.title[1]}</em></h3>
            <ul className="r7c-qs">
              {b.qs.map((q, i) => <li key={q} style={{ "--i": i }}><button type="button" onClick={() => ask(q)}>{q}<i aria-hidden="true">→</i></button></li>)}
            </ul>
            <form className="r7c-own" onSubmit={(e) => { e.preventDefault(); if (own.trim().length >= 8) ask(own.trim()); }}>
              <input value={own} onChange={(e) => setOwn(e.target.value)} placeholder="Or tell us what happened here…" aria-label="Your question" maxLength={600} />
              <button type="submit" disabled={own.trim().length < 8}>Find the law</button>
            </form>
            <p className="r7c-note">Research help, not legal advice · Free legal aid <b>15100</b></p>
          </div>
        </>}
      </aside>
    </section>
  );
}
