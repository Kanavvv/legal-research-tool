// The flood: light bursts out of the Ask button, the room fills with light, turns to paper,
// the question rises in, then the paper lifts to show the answer page. Under 1.4s, one easing.
// Built imperatively with the Web Animations API so React never re-renders during it.

const EASE = "cubic-bezier(.7,0,.2,1)";
let running = false;

export function playFlood({ from, question, onCovered, calm }) {
  if (calm || running || !from || typeof document === "undefined" || !document.body.animate) {
    onCovered?.(false);
    return;
  }
  running = true;
  const r = from.getBoundingClientRect();
  const W = window.innerWidth, H = window.innerHeight;
  const bx = r.left + r.width / 2, by = r.top + r.height / 2;
  const R = Math.hypot(Math.max(bx, W - bx), Math.max(by, H - by)) + 40;

  const root = document.createElement("div");
  root.className = "r7-flood";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `
    <div class="r7-flood-light"><img alt="" src="/r7/room-flood-1600.webp" srcset="/r7/room-flood-960.webp 960w, /r7/room-flood-1600.webp 1600w, /r7/room-flood-2400.webp 2400w" sizes="106vw"></div>
    <div class="r7-flood-paper"><div class="r7-flood-inner"><p class="r7-flood-kick"><i></i>You asked</p><h2 class="r7-flood-q"></h2><p class="r7-flood-status"><span></span>Reading the judgments and Acts <em>for you…</em></p></div></div>`;
  const qEl = root.querySelector(".r7-flood-q");
  const words = (question || "").trim().split(/\s+/).slice(0, 28);
  words.forEach((w, i) => {
    const o = document.createElement("span"); o.className = "r7-wd";
    const n = document.createElement("span"); n.textContent = w; o.appendChild(n); qEl.appendChild(o);
    if (i < words.length - 1) qEl.appendChild(document.createTextNode(" "));
  });
  document.body.appendChild(root);

  const light = root.querySelector(".r7-flood-light"), paper = root.querySelector(".r7-flood-paper");
  const c0 = `circle(0px at ${bx}px ${by}px)`, c1 = `circle(${R}px at ${bx}px ${by}px)`;
  light.animate([{ clipPath: c0 }, { clipPath: c1 }], { duration: 480, easing: EASE, fill: "forwards" });
  light.firstElementChild.animate([{ transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 760, easing: EASE, fill: "forwards" });
  paper.animate([{ clipPath: c0 }, { clipPath: c1 }], { duration: 460, delay: 380, easing: EASE, fill: "both" });
  qEl.querySelectorAll(".r7-wd > span").forEach((w, i) => w.animate(
    [{ transform: "translateY(105%)" }, { transform: "none" }],
    { duration: 380, delay: 500 + i * 22, easing: EASE, fill: "backwards" }));
  root.querySelectorAll(".r7-flood-kick, .r7-flood-status").forEach((el, i) => el.animate(
    [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
    { duration: 340, delay: 560 + i * 80, easing: EASE, fill: "backwards" }));

  // Under full cover: move the page to the answer, then lift the paper away.
  setTimeout(() => {
    try { onCovered?.(true); } catch { /* never block the reveal */ }
    const out = root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 380, easing: EASE, fill: "forwards" });
    const done = () => { root.remove(); running = false; };
    out.finished.then(done, done);
  }, 900 + Math.min(words.length, 28) * 22);
}
