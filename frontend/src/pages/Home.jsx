import { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { authFetch } from "../authFetch";
import { useAuth } from "../AuthContext";
import OnThisDay from "../components/OnThisDay";
import Reveal from "../ui/Reveal";
import { SituationIndex, ToolIndex } from "../ui/HomeIndex";
import LegalArcade from "../ui/LegalArcade";
import QuickToolModal from "../ui/QuickToolModal";
import { playSonar } from "../sound";
import { pulseCurrents, smoothScrollTo } from "../ui/motion";
import { API_URL, apiFetch, responseError, linkCitations, getLang } from "../api";
import LangToggle from "../components/LangToggle";
import SaveToFolder from "../ui/SaveToFolder";
import MicButton from "../ui/MicButton";
import SpeakButton from "../ui/SpeakButton";
import ShareTools from "../ui/ShareTools";
import { trackEvent } from "../ui/track";
import { PRO_ON, WHATSAPP_URL, WA_DAILY } from "../config";
import { oldLawRefs } from "../codeMap";
import { sectionPath } from "../lawCodes";
import { courtWeight } from "../ui/courtWeight";
import "../atlas/atlas.css";
import { useCalm } from "../atlas/useCalm";
import SpotlightHero from "../r7/SpotlightHero";
import ZoomLife from "../r7/ZoomLife";
import NyayaCity from "../r7/NyayaCity";
import { playFlood } from "../r7/flood";
import "../r7/r7.css";

const QUESTION_POOL = [
  "What did the court decide about specific performance of a contract?",
  "What did the court say about termination of a dealership agreement?",
  "What is the standard for judicial interference with an arbitral award?",
  "How does the court determine compensation in motor accident claims?",
  "What did the court say about adverse possession claims?",
  "What is the standard of proof required for a criminal conviction?",
  "How has the court interpreted the right to equality under Article 14?",
  "What factors does the court consider in child custody disputes?",
  "When is circumstantial evidence sufficient to convict someone?",
  "What constitutes wrongful termination of employment in India?",
  "What is the test for trademark infringement under Indian law?",
  "What remedies are available for deficiency in service under consumer law?",
];

const HERO_CHIPS = [
  { label: "Landlord locked me out", q: "My landlord changed the locks and won't let me back into my rented flat. What can I do?" },
  { label: "Police won’t file my FIR", q: "The police are refusing to register my FIR. What can I do?" },
  { label: "A cheque I got bounced", q: "A cheque someone gave me has bounced. What are my options and deadlines?" },
  { label: "Salary not paid", q: "My employer has not paid my salary for two months. What can I do?" },
  { label: "मेरी ज़मीन पर कब्ज़ा", q: "किसी ने मेरी ज़मीन पर कब्ज़ा कर लिया है। मैं क्या कर सकता हूँ?", hi: true },
];


const HISTORY_KEY = "nyaya-search-history";

// Split the first sentence (with any citations right after it) from the rest of the answer.
function splitLead(text, complete) {
  if (!text) return ["", ""];
  const m = text.match(/^[\s\S]{12,320}?[.!?](?:\s*\[Source \d+\])*(?=\s|$)/);
  if (m && (complete || text.length > m[0].length)) {
    const lead = m[0].trim();
    if (!/^[#*\-\d]/.test(lead) && !lead.includes("\n")) return [lead, text.slice(m[0].length).replace(/^\s+/, "")];
  }
  // No plain opening sentence (a heading or list first): show it all as the body.
  if (complete || text.length > 320 || text.includes("\n")) return ["", text];
  return ["", ""];
}
function relevance(sources) {
  const scores = sources.map((s) => (typeof s.score === "number" ? s.score : null));
  if (scores.some((v) => v === null)) {
    return sources.map((_, i) => 1 - (i / Math.max(1, sources.length)) * 0.75);
  }
  const hi = Math.max(...scores);
  const lo = Math.min(...scores);
  return scores.map((v) => (hi === lo ? 1 : 0.25 + ((v - lo) / (hi - lo)) * 0.75));
}

function readHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return raw.map((r) => (typeof r === "string" ? { q: r } : r)).filter((r) => r && r.q);
  } catch { return []; }
}

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [quickModal, setQuickModal] = useState(null);
  const [citePreview, setCitePreview] = useState(null);

  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [phase, setPhase] = useState("idle");
  const [, setStep] = useState(0);
  const [, setTimings] = useState({});
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [error, setError] = useState("");
  const [highlight, setHighlight] = useState(null);

  const [, setHistory] = useState(readHistory);
  const [favorited, setFavorited] = useState({});
  const [relatedOpen, setRelatedOpen] = useState({});
  const [relatedData, setRelatedData] = useState({});
  const [copyStatus, setCopyStatus] = useState("");
  const [citationCopied, setCitationCopied] = useState(null);
  const [feedbackGiven, setFeedbackGiven] = useState(null);
  const [feedbackReason, setFeedbackReason] = useState("");
  const [reasonSent, setReasonSent] = useState(false);
  const [emergency, setEmergency] = useState([]);

  const [filterYear, setFilterYear] = useState("");
  const [filterCourt, setFilterCourt] = useState("");
  const [filterDocType, setFilterDocType] = useState("");
  const [readingLevel, setReadingLevel] = useState("standard");
  const [askHint, setAskHint] = useState("");
  const [thread, setThread] = useState([]);
  const [check, setCheck] = useState(null);
  const [followUp, setFollowUp] = useState("");
  const [shareStatus, setShareStatus] = useState("");
  const [shareLink, setShareLink] = useState(null);
  const [upgradeHint, setUpgradeHint] = useState(false);

  const timers = useRef([]);
  const askRef = useRef(null);
  const calm = useCalm();
  const flooding = useRef(false);
  const resultRef = useRef(null);

  const busy = phase === "running" || phase === "writing";
  const widths = useMemo(() => relevance(sources), [sources]);
  const settingsCount = [filterYear, filterCourt, filterDocType].filter(Boolean).length;
  const pipeStatus = busy ? "running" : phase === "done" ? "answered" : phase === "error" ? "error" : "ready";
  

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const rerun = location.state && location.state.rerunQuestion;
    if (rerun) {
      runSearch(rerun);
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  function saveToHistory(q, ms) {
    setHistory((prev) => {
      const updated = [{ q, ms }, ...prev.filter((h) => h.q !== q)].slice(0, 6);
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(updated)); } catch { /* storage off */ }
      return updated;
    });
    if (user) {
      authFetch(`${API_URL}/history`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      }).catch(() => {});
    }
  }

  async function runSearch(raw, opts = {}) {
    const q = raw.trim();
    if (!q || busy) return;
    const t0 = performance.now();
    const turns = opts.followUp && asked && answer ? [...thread, { q: asked, a: answer }].slice(-3) : [];
    setThread(turns);
    setCheck(null);
    setFollowUp("");
    setShareStatus("");
    setShareLink(null);
    setUpgradeHint(false);
    setCitePreview(null);

    setQuestion(q);
    setAsked(q);
    setPhase("running");
    setError("");
    setAnswer("");
    setSources([]);
    setFeedbackGiven(null);
    setFeedbackReason("");
    setReasonSent(false);
    setEmergency([]);
    setCopyStatus("");
    setHighlight(null);
    setTimings({});
    setStep(0);
    pulseCurrents(1);
    if (!opts.followUp) {
      flooding.current = !calm;
      playFlood({
        from: opts.from || document.activeElement || askRef.current,
        question: q,
        calm,
        onCovered: (played) => {
          flooding.current = false;
          const el = resultRef.current;
          if (played && el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
        },
      });
    }

    timers.current.forEach(clearTimeout);
    timers.current = [
      setTimeout(() => setStep((s) => Math.max(s, 1)), 350),
      setTimeout(() => setStep((s) => Math.max(s, 2)), 1200),
    ];

    try {
      const demo = import.meta.env.DEV && new URLSearchParams(location.search).has("demo");
      const res = demo ? (await import("../atlas/demoStream")).demoAskResponse() : await apiFetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          year: filterYear ? parseInt(filterYear, 10) : null,
          court: filterCourt || null,
          doc_type: filterDocType || null,
          level: readingLevel,
          history: turns.map((t) => ({ question: t.q, answer: t.a })),
          lang: getLang(),
        }),
      });
      if (!res.ok) throw await responseError(res);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let pending = "";
      let flushTimer = null;
      let wrote = false;
      let finished = false;

      const flush = () => {
        if (pending) {
          const chunk = pending;
          pending = "";
          setAnswer((prev) => prev + chunk);
        }
        flushTimer = null;
      };

      const finish = () => {
        if (finished) return;
        finished = true;
        if (flushTimer) clearTimeout(flushTimer);
        flush();
        const total = performance.now() - t0;
        setTimings((prev) => ({ ...prev, total }));
        setPhase("done");
        window.dispatchEvent(new CustomEvent("nyaya:answered"));
        setStep(5);
        playSonar();
        pulseCurrents(0.6);
        saveToHistory(q, total);
      };

      const handle = (msg) => {
        if (msg.type === "emergency") {
          setEmergency(msg.lines || []);
        } else if (msg.type === "sources") {
          timers.current.forEach(clearTimeout);
          const seen = new Set();
          const unique = (msg.sources || []).filter((s) => !seen.has(s.case_id) && seen.add(s.case_id));
          setSources(unique);
          setTimings({ 3: performance.now() - t0 });
          setStep(4);
          if (!flooding.current && (calm || opts.followUp)) requestAnimationFrame(() => smoothScrollTo(resultRef.current));
        } else if (msg.type === "delta") {
          if (!wrote) {
            wrote = true;
            setPhase("writing");
            setStep(4);
          }
          pending += msg.text;
          if (!flushTimer) flushTimer = setTimeout(flush, 30);
        } else if (msg.type === "check") {
          setCheck(msg);
        } else if (msg.type === "error") {
          throw new Error(msg.detail || "stream error");
        } else if (msg.type === "done") {
          finish();
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();
        for (const line of lines) if (line.trim()) handle(JSON.parse(line));
      }
      if (buffer.trim()) handle(JSON.parse(buffer));
      finish();
    } catch (err) {
      timers.current.forEach(clearTimeout);
      setPhase("error");
      setUpgradeHint(!!err?.upgrade);
      setError(err?.userMessage || "We couldn't reach the index just now, so no answer came back. Check your connection and try again in a moment.");
      requestAnimationFrame(() => smoothScrollTo(resultRef.current));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const q = question.trim();
    if (!q) { setAskHint("Type a question first, for example: can my landlord keep my deposit?"); return; }
    if (q.length < 8) { setAskHint("Add a little more detail so Nyaya knows what to look for."); return; }
    if (q.length > 600) { setAskHint("Keep it under 600 characters. Ask the core question; you can follow up after."); return; }
    setAskHint("");
    runSearch(q, { from: document.querySelector(".atlas-go") });
  }

  function surprise() {
    runSearch(QUESTION_POOL[Math.floor(Math.random() * QUESTION_POOL.length)]);
  }

  async function toggleRelated(caseId) {
    setRelatedOpen((prev) => ({ ...prev, [caseId]: !prev[caseId] }));
    if (relatedData[caseId] !== undefined) return;
    setRelatedData((prev) => ({ ...prev, [caseId]: "loading" }));
    try {
      const res = await fetch(`${API_URL}/graph/${encodeURIComponent(caseId)}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setRelatedData((prev) => ({ ...prev, [caseId]: data }));
    } catch {
      setRelatedData((prev) => ({ ...prev, [caseId]: null }));
    }
  }

  async function toggleFavorite(s) {
    if (!user) { navigate("/account"); return; }
    const isFav = favorited[s.case_id];
    setFavorited((prev) => ({ ...prev, [s.case_id]: !isFav }));
    try {
      if (isFav) {
        await authFetch(`${API_URL}/favorites/${encodeURIComponent(s.case_id)}`, { method: "DELETE" });
      } else {
        await authFetch(`${API_URL}/favorites`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ case_id: s.case_id, title: s.title, citation: s.citation, source_url: s.source_url || "" }),
        });
      }
    } catch {
      setFavorited((prev) => ({ ...prev, [s.case_id]: isFav }));
    }
  }

  async function copyCitation(s, index) {
    try {
      await navigator.clipboard.writeText(`${s.title}, ${s.citation}.`);
      setCitationCopied(index);
      setTimeout(() => setCitationCopied(null), 1500);
    } catch { /* clipboard blocked */ }
  }

  async function ensureLink() {
    if (shareLink) return `${window.location.origin}/a/${shareLink.id}`;
    const res = await apiFetch(`${API_URL}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: asked, answer, sources }),
    });
    if (!res.ok) throw await responseError(res);
    const { id, token } = await res.json();
    setShareLink({ id, token, public: false });
    trackEvent("share_link");
    return `${window.location.origin}/a/${id}`;
  }

  async function shareAnswer() {
    setShareStatus("Making a link…");
    try {
      const url = await ensureLink();
      try {
        if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
          await navigator.share({ title: asked, url });
          setShareStatus("Shared");
          return;
        }
      } catch { /* fall back to copying */ }
      await navigator.clipboard.writeText(url);
      setShareStatus("Link copied");
    } catch (err) {
      setShareStatus(err?.userMessage ? "Try again later" : "Couldn't share");
    }
  }

  async function setSharePublic(makePublic) {
    if (!shareLink) return;
    const prev = shareLink;
    setShareLink({ ...prev, public: makePublic });
    try {
      const res = await apiFetch(`${API_URL}/share/${prev.id}/public`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: prev.token, public: makePublic }),
      });
      if (!res.ok) throw await responseError(res);
    } catch { setShareLink(prev); }
  }

  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText(`Q: ${asked}\n\n${answer}`);
      setCopyStatus("Copied");
    } catch { setCopyStatus("Couldn't copy"); }
    setTimeout(() => setCopyStatus(""), 2000);
  }

  async function exportWord() {
    const { exportToWord } = await import("../exportToWord");
    exportToWord({ title: asked, markdown: answer, sources });
  }

  async function sendFeedback(value, reason = "") {
    setFeedbackGiven(value);
    if (reason) setReasonSent(true);
    try {
      await fetch(`${API_URL}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: asked, helpful: value, reason, answer: answer.slice(0, 4000), route: "ask" }),
      });
    } catch { /* non-critical */ }
  }

  const oldRefs = useMemo(() => (phase === "done" ? oldLawRefs(answer) : []), [phase, answer]);

  function jumpToSource(n) {
    const el = document.getElementById(`src-${n}`);
    if (!el) return;
    setHighlight(n);
    smoothScrollTo(el, "center");
    setTimeout(() => setHighlight(null), 2200);
  }

  function openCitePreview(n) {
    if (sources[n - 1]) {
      setCitePreview((prev) => (prev === n ? null : n));
      setHighlight(n);
      setTimeout(() => setHighlight(null), 2000);
    } else {
      jumpToSource(n);
    }
  }

  const previewSource = citePreview ? sources[citePreview - 1] : null;

  // The first sentence becomes the headline; it appears whole once it is complete.
  const [lead, rest] = splitLead(answer, phase === "done");
  const cited = new Set([...answer.matchAll(/\[Source (\d+)\]/g)].map((m) => Number(m[1])));
  const unused = sources.map((s, i) => ({ s, i })).filter(({ i }) => !cited.has(i + 1));
  const renderCites = (text) => text.replace(/\*\*/g, "").split(/(\[Source \d+\])/).map((part, k) => {
    const m = part.match(/^\[Source (\d+)\]$/);
    if (!m) return part;
    const n = Number(m[1]);
    return (
      <button key={k} type="button" className={highlight === n ? "cite-chip cite-chip--lit" : "cite-chip"}
        aria-label={`Source ${n}: ${sources[n - 1]?.title || ""}`} onClick={() => openCitePreview(n)}
        onMouseEnter={() => setHighlight(n)} onMouseLeave={() => setHighlight(null)}
        onFocus={() => setHighlight(n)} onBlur={() => setHighlight(null)}>{n}</button>
    );
  });

  // The answer's first sentence rises in word by word (CSS, once, on mount).
  const renderLead = (text) => {
    let w = 0;
    return renderCites(text).flatMap((part, k) => (typeof part !== "string" ? part : part.split(/(\s+)/).map((t, j) => (
      !t || /^\s+$/.test(t) ? t : <span key={`w${k}-${j}`} className="r7-kw"><span style={{ "--i": w++ }}>{t}</span></span>
    ))));
  };
  const citeOk = phase === "done" && check && check.cited.length > 0 && !check.invalid.length && !check.unverified.length;

  const markdownComponents = {
    a({ href, children }) {
      if (href && href.startsWith("#src-")) {
        const n = Number(href.slice(5));
        return (
          <button
            type="button"
            className={highlight === n ? "cite-chip cite-chip--lit" : "cite-chip"}
            aria-expanded={citePreview === n}
            aria-label={`Source ${n}: ${sources[n - 1]?.title || String(children)}`}
            onClick={() => openCitePreview(n)}
            onMouseEnter={() => setHighlight(n)}
            onMouseLeave={() => setHighlight(null)}
            onFocus={() => setHighlight(n)}
            onBlur={() => setHighlight(null)}
          >
            {n}
          </button>
        );
      }
      return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
    },
  };

  const renderSource = (s, i) => (
    <li
      key={s.case_id}
      id={`src-${i + 1}`}
      className={highlight === i + 1 ? "source source--lit" : "source"}
      onMouseEnter={() => setHighlight(i + 1)}
      onMouseLeave={() => setHighlight(null)}
      onFocus={() => setHighlight(i + 1)}
      onBlur={() => setHighlight(null)}
      style={{ "--i": i, "--rel": widths[i] }}
    >
      <div className="source-top">
        <span className="source-n mono">{String(i + 1).padStart(2, "0")}</span>
        <span className="mono muted">
          {[s.doc_type === "statute" ? "Act" : s.court, s.year].filter(Boolean).join(" · ")}
        </span>
      </div>
      {courtWeight(s) && (
        <p className={`court-weight court-weight--${courtWeight(s).level}`} title={courtWeight(s).long}>
          {courtWeight(s).short}
        </p>
      )}
      {(s.cited_by_count > 0 || s.overruled_hint) && (
        <p className="source-graph mono">
          {s.cited_by_count > 0 && <span>cited by {s.cited_by_count} later {s.cited_by_count === 1 ? "judgment" : "judgments"}</span>}
          {s.overruled_hint && <span className="source-warn">check: later called overruled</span>}
        </p>
      )}
      <span className="r7-exhibit">Exhibit {i + 1} · {s.doc_type === "statute" ? "Act" : "Judgment"}</span>
      <h3 className="source-title">
        {s.source_url && s.source_url !== "nan" ? (
          <a href={s.source_url} target="_blank" rel="noreferrer">{s.title}</a>
        ) : s.title}
      </h3>
      <p className="source-cite mono">{s.citation}</p>
      <div className="meter" aria-hidden="true"><span /></div>
      <div className="source-actions">
        <button type="button" onClick={() => copyCitation(s, i)}>{citationCopied === i ? "Copied" : "Copy citation"}</button>
        <button type="button" aria-expanded={!!relatedOpen[s.case_id]} onClick={() => toggleRelated(s.case_id)}>Precedents</button>
        <button type="button" aria-pressed={!!favorited[s.case_id]} onClick={() => toggleFavorite(s)}>
          {favorited[s.case_id] ? "Saved" : "Save"}
        </button>
      </div>
      {relatedOpen[s.case_id] && (
        <div className="related">
          {relatedData[s.case_id] === "loading" ? (
            <p className="muted">Tracing citations…</p>
          ) : !relatedData[s.case_id] || (relatedData[s.case_id].cites_count === 0 && relatedData[s.case_id].cited_by_count === 0) ? (
            <p className="muted">No citations to or from this one in the index yet.</p>
          ) : (
            <>
              {relatedData[s.case_id].overruled_mentions?.length > 0 && (
                <div className="related-warn">
                  <p>Later judgments describe this as overruled near where they cite it. Read them before relying on it:</p>
                  {relatedData[s.case_id].overruled_mentions.slice(0, 3).map((r) => (
                    <p key={r.case_id} className="related-item"><span>{r.title}</span><span className="mono muted">{r.citation}</span></p>
                  ))}
                </div>
              )}
              {relatedData[s.case_id].cited_by_count > 0 && (
                <>
                  <p className="related-head mono">cited by {relatedData[s.case_id].cited_by_count} · newest first</p>
                  {relatedData[s.case_id].cited_by.slice(0, 5).map((r) => (
                    <p key={r.case_id} className="related-item"><span>{r.title}</span><span className="mono muted">{r.citation}</span></p>
                  ))}
                </>
              )}
              {relatedData[s.case_id].cites_count > 0 && (
                <>
                  <p className="related-head mono">relies on {relatedData[s.case_id].cites_count}</p>
                  {relatedData[s.case_id].cites.slice(0, 5).map((r) => (
                    <p key={r.case_id} className="related-item"><span>{r.title}</span><span className="mono muted">{r.citation}</span></p>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      )}
    </li>
  );

  return (
    <main id="main" className="home">
      {/* ==================== HERO: the dark records room, lit by the visitor ==================== */}
      <SpotlightHero onScrollCue={() => smoothScrollTo(document.getElementById("chapter-zoom"))}>
          <form className="atlas-ask" onSubmit={handleSubmit} role="search">
            <label className="atlas-ask-label" htmlFor="home-question">
              <b>Type what happened</b> <span>— in your own words, in any of 8 languages</span>
            </label>
            <div className="atlas-ask-box">
              <textarea
                id="home-question"
                ref={askRef}
                rows={1}
                value={question}
                onChange={(e) => { setQuestion(e.target.value); if (askHint) setAskHint(""); }}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
                aria-invalid={askHint ? true : undefined}
                aria-describedby={askHint ? "ask-hint" : undefined}
                maxLength={600}
                placeholder="My landlord changed the locks while I was at work"
                autoComplete="off"
              />
              <MicButton onText={(t) => { setQuestion(t); if (askHint) setAskHint(""); }} />
              <button type="submit" className="atlas-go" disabled={busy}>
                {busy ? "Finding…" : "Find the law"}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
              </button>
            </div>
            {askHint && <p id="ask-hint" className="ask-hint" role="alert">{askHint}</p>}

            <div className="atlas-chips" aria-label="Examples">
              {HERO_CHIPS.map((c) => (
                <button key={c.label} type="button" className={c.hi ? "atlas-chip atlas-chip--hi" : "atlas-chip"} lang={c.hi ? "hi" : undefined}
                  onClick={() => { setQuestion(c.q); runSearch(c.q); }} disabled={busy}>
                  {c.label}
                </button>
              ))}
            </div>

            <details className="atlas-more">
              <summary>Answer options{settingsCount > 0 ? ` · ${settingsCount} filter${settingsCount > 1 ? "s" : ""}` : ""}</summary>
              <div className="atlas-more-body">
                <div className="segmented" role="group" aria-label="Answer style">
                  <button type="button" aria-pressed={readingLevel === "standard"} onClick={() => setReadingLevel("standard")}>Standard</button>
                  <button type="button" aria-pressed={readingLevel === "simple"} onClick={() => setReadingLevel("simple")}>Explain simply</button>
                </div>
                <LangToggle />
                <button type="button" className="hero-console-link" onClick={surprise} disabled={busy}>Surprise me</button>
                <div id="ask-settings" className="settings">
                  <div className="field">
                    <label htmlFor="filter-year">Year</label>
                    <input id="filter-year" type="number" inputMode="numeric" placeholder="Any" value={filterYear} onChange={(e) => setFilterYear(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="filter-court">Court</label>
                    <select id="filter-court" value={filterCourt} onChange={(e) => setFilterCourt(e.target.value)}>
                      <option value="">All courts</option>
                      <option value="Supreme Court of India">Supreme Court of India</option>
                      <option value="Bombay High Court">Bombay High Court</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="filter-doctype">Search in</label>
                    <select id="filter-doctype" value={filterDocType} onChange={(e) => setFilterDocType(e.target.value)}>
                      <option value="">Judgments and Acts</option>
                      <option value="judgment">Judgments only</option>
                      <option value="statute">Acts only</option>
                    </select>
                  </div>
                </div>
              </div>
            </details>
          </form>
          <div className="r7-hero-meta">
            <span>Research help, not legal advice. Free, no sign-up, 8 Indian languages. <button type="button" onClick={() => setQuickModal("aid")}>Free legal aid: <b>15100</b></button></span>
            <span className="r7-links">
              <Link to="/notice">Got a notice?</Link>
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
              <a href={WA_DAILY} target="_blank" rel="noreferrer" onClick={() => trackEvent("wa_daily_join")}>Get 1 law a day</a>
            </span>
          </div>
      </SpotlightHero>

      {/* ==================== STREAMED RESULT ==================== */}
      <section ref={resultRef} className={phase === "idle" ? "result result--empty" : "result"} aria-busy={busy}>
        <p className="sr-only" role="status">
          {busy ? "Searching the law…" : phase === "done" ? `Answer ready, ${cited.size || sources.length} sources cited.` : phase === "error" ? "The search did not finish." : ""}
        </p>
        {phase !== "idle" && (
          <>
            <header className="result-head">
              {thread.length > 0 && (
                <ol className="thread" aria-label="Earlier in this conversation">
                  {thread.map((t, i) => (
                    <li key={i}>
                      <details>
                        <summary>{t.q}</summary>
                        <div className="thread-a">{t.a.slice(0, 900)}{t.a.length > 900 ? "…" : ""}</div>
                      </details>
                    </li>
                  ))}
                </ol>
              )}
              <p className="ax-asked"><span>{thread.length ? "And then you asked" : "You asked"}</span> <q className="r7-q">{asked}</q></p>
              {phase !== "error" && (
                <h2 className={lead && lead.length > 90 ? "ax-head ax-head--long" : "ax-head"} aria-live="off">
                  {lead ? renderLead(lead) : <span className="ax-head-wait" aria-hidden="true"><span /><span /></span>}
                  {!lead && <span className="sr-only">Finding the law that answers this</span>}
                </h2>
              )}
              <p className="ax-meta">Answers cite the judgments and Acts they rely on.</p>
              {citeOk && (
                <div className="r7-cited" role="img" aria-label={`Cited: all ${check.cited.length} references point to the sources listed`}>
                  <div>Every line<b>Cited</b>{sources.length} sources</div>
                </div>
              )}
            </header>

            {error && (
              <div className="alert" role="alert">
                {error}
                {upgradeHint && PRO_ON && <> <Link to="/pricing" className="alert-link">See Nyaya Pro</Link></>}
              </div>
            )}

            {phase !== "error" && (
              <div className="result-grid">
                <article className={`card answer ax-answer${phase === "done" ? " ax-answer--done" : ""}`}>
                  <div className="card-bar">
                    <span className="mono">answer</span>
                    <span className={`pipe-status pipe-status--${pipeStatus}`}><span className="dot" aria-hidden="true" />{phase === "done" ? "complete" : phase === "writing" ? "writing" : "searching"}</span>
                  </div>
                  {emergency.length > 0 && (
                    <div className="helplines" role="alert">
                      <p className="helplines-head">If you or someone else needs help right now</p>
                      <ul>
                        {emergency.map((e) => (
                          <li key={e.number}>
                            <a className="helpline-num" href={`tel:${e.number}`}>{e.number}</a>
                            <span><strong>{e.name}</strong> {e.note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {!answer && (
                    <div className="skeleton" aria-hidden="true"><span /><span /><span /><span /></div>
                  )}
                  {answer && (
                    <div className={phase === "writing" ? "prose ax-prose ax-prose--writing" : "prose ax-prose"}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                        {linkCitations(rest)}
                      </ReactMarkdown>
                    </div>
                  )}

                  {previewSource && (
                    <div className="cite-popover" role="region" aria-label={`Preview of Source ${citePreview}`}>
                      <div>
                        <p className="mono cite-popover-meta">
                          SOURCE {String(citePreview).padStart(2, "0")} · {[previewSource.doc_type === "statute" ? "Act" : previewSource.court, previewSource.year].filter(Boolean).join(" · ")}
                        </p>
                        <p className="cite-popover-title">{previewSource.title}</p>
                        <p className="mono cite-popover-cite">{previewSource.citation}</p>
                      </div>
                      <div className="cite-popover-actions">
                        <button type="button" className="btn btn--light btn--sm" onClick={() => copyCitation(previewSource, citePreview - 1)}>
                          {citationCopied === citePreview - 1 ? "Copied" : "Copy citation"}
                        </button>
                        <button type="button" className="btn btn--ghost-dark btn--sm" onClick={() => { jumpToSource(citePreview); setCitePreview(null); }}>
                          Jump to source ↓
                        </button>
                        <button type="button" className="btn btn--ghost-dark btn--sm" onClick={() => setCitePreview(null)} aria-label="Close citation preview">
                          Close
                        </button>
                      </div>
                    </div>
                  )}

                  {phase === "done" && answer && (
                    <div className="answer-actions">
                      <button type="button" className="btn btn--ghost btn--sm" onClick={copyAnswer}>{copyStatus || "Copy answer"}</button>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={exportWord}>Export to Word</button>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={shareAnswer}>{shareStatus || "Share link"}</button>
                      <ShareTools question={asked} answer={answer} sources={sources.length} getLink={ensureLink} />
                      <SaveToFolder question={asked} answer={answer} sources={sources} />
                      <SpeakButton text={answer} />
                      {shareLink && (
                        <label className="share-public">
                          <input type="checkbox" checked={shareLink.public} onChange={(e) => setSharePublic(e.target.checked)} />
                          <span>Let Google list this answer. Your question becomes public, so leave this off if it names anyone.</span>
                        </label>
                      )}
                      <div className="feedback" role="group" aria-label="Was this useful?">
                        <span className="mono muted">useful?</span>
                        <button type="button" aria-pressed={feedbackGiven === true} onClick={() => sendFeedback(true)}>Yes</button>
                        <button type="button" aria-pressed={feedbackGiven === false} onClick={() => sendFeedback(false)}>No</button>
                      </div>
                      {feedbackGiven === false && !reasonSent && (
                        <form
                          className="feedback-reason"
                          onSubmit={(e) => { e.preventDefault(); if (feedbackReason.trim()) sendFeedback(false, feedbackReason.trim()); }}
                        >
                          <label htmlFor="fb-reason" className="mono muted">what was wrong or missing? (optional)</label>
                          <textarea
                            id="fb-reason"
                            rows={2}
                            maxLength={1000}
                            value={feedbackReason}
                            onChange={(e) => setFeedbackReason(e.target.value)}
                            placeholder="Wrong section, outdated law, didn't answer my question..."
                          />
                          <button type="submit" className="btn btn--ghost btn--sm" disabled={!feedbackReason.trim()}>Send</button>
                        </form>
                      )}
                      {reasonSent && <p className="mono muted feedback-thanks" role="status">Thank you. We read every one of these.</p>}
                    </div>
                  )}
                  {oldRefs.length > 0 && (
                    <div className="oldlaw" role="note">
                      <p className="oldlaw-head">Criminal law changed on 1 July 2024. For offences from that date, these sections are now:</p>
                      <ul>
                        {oldRefs.map((r) => (
                          <li key={`${r.from}${r.num}`}>
                            <Link to={sectionPath(r.to, r.new)}>
                              <span className="oldlaw-old">{r.from === "iea" ? "Evidence Act" : r.from.toUpperCase().replace("CRPC", "CrPC")} {r.num}</span>
                              <span aria-hidden="true"> → </span>
                              <span className="sr-only"> is now </span>
                              <span className="oldlaw-new">{r.to.toUpperCase()} {r.new}</span>
                              {r.status === "close" && <span className="muted"> (closest match)</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {phase === "done" && check && (check.cited.length > 0 || check.invalid.length > 0 || check.unverified.length > 0) && (
                    <p className={check.invalid.length || check.unverified.length ? "cite-check cite-check--warn" : "cite-check"} role="status">
                      {check.invalid.length || check.unverified.length ? (
                        <>
                          Citation check: {check.cited.length} of the references match the sources.
                          {check.invalid.length > 0 && <> {check.invalid.map((n) => `[Source ${n}]`).join(", ")} doesn't exist.</>}
                          {check.unverified.length > 0 && <> Not among the sources, so verify before relying on it: {check.unverified.join("; ")}.</>}
                        </>
                      ) : (
                        <>Citation check: all {check.cited.length} references point to the sources listed.</>
                      )}
                    </p>
                  )}
                  {phase === "done" && answer && (
                    <form
                      className="follow"
                      onSubmit={(e) => { e.preventDefault(); if (followUp.trim().length >= 3) runSearch(followUp, { followUp: true }); }}
                    >
                      <label htmlFor="follow-q" className="mono muted">ask a follow-up</label>
                      <div className="follow-row">
                        <input
                          id="follow-q"
                          value={followUp}
                          onChange={(e) => setFollowUp(e.target.value)}
                          placeholder="What if the tenant had paid rent late?"
                          maxLength={600}
                          autoComplete="off"
                        />
                        <button type="submit" className="btn btn--lime btn--sm" disabled={followUp.trim().length < 3}>Ask</button>
                      </div>
                    </form>
                  )}
                </article>

                <aside className="card sources ax-sources" aria-label="Sources">
                  <div className="r7-casefile">
                    <svg width="34" height="30" viewBox="0 0 34 30" aria-hidden="true"><path d="M2 6a3 3 0 0 1 3-3h8l3 3h13a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill="#38A8FF" /><path d="M2 11h30v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill="#1E3A8A" /><rect x="6" y="14" width="12" height="3" rx="1.5" fill="#14B8A6" /></svg>
                    <div>
                      <h3>The case file</h3>
                      <p>{sources.length ? `${sources.length} found · tap a number in the answer to see its exhibit` : "Searching Supreme Court judgments, Bombay High Court judgments and central Acts"}</p>
                    </div>
                  </div>
                  {sources.length === 0 && (
                    <div className="skeleton skeleton--list" aria-hidden="true"><span /><span /><span /></div>
                  )}
                  <ol className="source-list">
                    {sources.map((s, i) => (phase === "done" && answer && !cited.has(i + 1) ? null : renderSource(s, i)))}
                  </ol>
                  {phase === "done" && answer && unused.length > 0 && (
                    <details className="ax-unused">
                      <summary>
                        <b>Checked, not used:</b> {unused.map(({ s }) => s.title).join("; ")}. They do not change this answer.
                      </summary>
                      <ol className="source-list">{unused.map(({ s, i }) => renderSource(s, i))}</ol>
                    </details>
                  )}
                </aside>
              </div>
            )}
            <p className="fine mono">
              Research help, not legal advice. Check the judgment before you rely on it. Free legal aid: <a href="tel:15100" className="text-link">15100 (NALSA / DLSA)</a>.
            </p>
          </>
        )}
      </section>

      <section id="chapter-zoom" aria-label="How the law reaches you">
        <ZoomLife onAsk={(q) => { setQuestion(q); runSearch(q); }} />
      </section>

      <NyayaCity onAsk={(q) => { setQuestion(q); runSearch(q); }} />

      <SituationIndex
        onPick={(q) => {
          setQuestion(q);
          smoothScrollTo(document.querySelector(".atlas-ask"), "center");
          setTimeout(() => document.getElementById("home-question")?.focus({ preventScroll: true }), 350);
        }}
      />

      <ToolIndex />

      <section className="block home-otd-block" aria-label="On this day">
        <OnThisDay />
      </section>

      {/* ==================== TABBED LEGAL ARCADE (GAMES) ==================== */}
      <section id="games" className="block" aria-labelledby="games-title">
        <Reveal className="block-head">
          <div>
            <h2 id="games-title" className="block-title">Learn the law in short bursts.</h2>
          </div>
          <p className="block-lede">Three quick interactive games. Sign in to keep a daily streak and get on the leaderboard.</p>
        </Reveal>
        <LegalArcade />
      </section>

      <QuickToolModal kind={quickModal} onClose={() => setQuickModal(null)} />
    </main>
  );
}
