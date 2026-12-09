import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PRO_ON, WHATSAPP_URL } from "../config";

const ITEMS = [
  // Everyday help
  { group: "Everyday help", title: "Ask Nyaya / What happened?", sub: "Plain-language answers cited to Indian judgments & Acts", to: "/", keys: "ask question home search triage story" },
  { group: "Everyday help", title: "Got a legal notice? (Notice Decoder)", sub: "Upload a photo of a notice, summons, FIR or order", to: "/notice", keys: "notice summons fir photo decode order" },
  { group: "Everyday help", title: "Something just happened?", sub: "Step-by-step guides for arrest, fraud, cheque bounce, eviction", to: "/now", keys: "now emergency arrest fraud fir accident" },
  { group: "Everyday help", title: "Know your rights (English & हिन्दी)", sub: "Arrest, bail, tenants, consumers, workplace & more", to: "/rights", keys: "rights hindi tenant police consumer bail" },
  { group: "Everyday help", title: "Free legal templates", sub: "RTI, police complaint, consumer complaint, rent agreement", to: "/templates", keys: "template rti rent notice cheque complaint word" },
  { group: "Everyday help", title: "Free lawyer? Legal aid checker (15100)", sub: "Check eligibility under s.12 Legal Services Authorities Act", to: "/legal-aid", keys: "free lawyer nalsa dlsa 15100 legal aid" },
  { group: "Everyday help", title: "Deadline calculator", sub: "Last day for cheque bounce, consumer, RTI & appeals", to: "/deadlines", keys: "deadline limitation days cheque rti" },
  { group: "Everyday help", title: "How long will my case take?", sub: "Statutory time limits and real court pendency", to: "/how-long", keys: "time duration court pendency divorce bail" },
  { group: "Everyday help", title: "Is this legal?", sub: "Quick straight answer from Indian law with citations", to: "/is-it-legal", keys: "legal illegal check situation" },
  { group: "Everyday help", title: "My cases & hearing reminders", sub: "Track hearing dates and decode court orders", to: "/cases", keys: "cases hearing reminder order" },
  { group: "Everyday help", title: "Find a lawyer", sub: "Advocate directory by city and area of practice", to: "/lawyers", keys: "advocate lawyer directory city" },

  // Research & codes
  { group: "Research & codes", title: "IPC ↔ BNS converter", sub: "IPC/BNS, CrPC/BNSS, Evidence Act/BSA side by side", to: "/convert", keys: "ipc bns crpc bnss iea bsa 420 318 convert" },
  { group: "Research & codes", title: "Compare two judgments", sub: "Side-by-side facts, holdings and where courts part ways", to: "/compare", keys: "compare cases judgments two" },
  { group: "Research & codes", title: "Argument Builder", sub: "Precedents for your side and what your opponent will raise", to: "/argument-builder", keys: "argument brief moot precedents" },
  { group: "Research & codes", title: "Statute Browser", sub: "Read indexed central Acts section by section", to: "/statutes", keys: "acts statutes sections india code" },
  { group: "Research & codes", title: "This week in the Supreme Court", sub: "Weekly digest of notable new SC judgments", to: "/digest", keys: "digest weekly supreme court news" },
  { group: "Research & codes", title: "What India is asking", sub: "Trending legal questions answered with sources", to: "/trending", keys: "trending popular questions" },
  { group: "Research & codes", title: "Questions people asked", sub: "Browse cited public legal Q&As", to: "/answers", keys: "answers library public" },
  { group: "Research & codes", title: "In the news, explained", sub: "What headline rulings and rules actually say", to: "/explained", keys: "news explained headlines" },

  // Students & account
  { group: "Students & desk", title: "Law student mode", sub: "Case briefs, moot court bench that pushes back, and quizzes", to: "/students", keys: "student moot brief quiz exam" },
  { group: "Students & desk", title: "Legal games (Trivia, Latin Match, Verdict)", sub: "Short bursts with daily streaks & leaderboard", to: "/#games", keys: "games trivia latin verdict streak" },
  { group: "Students & desk", title: "My desk / Sign in", sub: "Saved answers, folders and search history", to: "/account", keys: "account desk login favorites folders" },
  { group: "Students & desk", title: "All tools index", sub: "Every Nyaya tool on one page", to: "/tools", keys: "all tools index" },
  { group: "Students & desk", title: "Ask on WhatsApp (+91 91364 23655)", sub: "Chat with the Nyaya legal research bot on WhatsApp", href: WHATSAPP_URL, keys: "whatsapp bot phone chat" },
  { group: "Students & desk", title: "Call NALSA free legal aid (15100)", sub: "National Legal Services Authority helpline", href: "tel:15100", keys: "15100 nalsa helpline call emergency" },
].filter((item) => PRO_ON || (item.to !== "/documents" && item.to !== "/pricing"));

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITEMS;
    return ITEMS.filter((it) => `${it.title} ${it.sub} ${it.group} ${it.keys}`.toLowerCase().includes(q));
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group).push(item);
    }
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  function pick(item) {
    setQuery("");
    onClose();
    if (item.href) {
      window.open(item.href, item.href.startsWith("http") ? "_blank" : "_self", "noreferrer");
      return;
    }
    navigate(item.to);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet modal-sheet--cmd"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cmd-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div className="cmd-search-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <label className="sr-only" htmlFor="cmd-input">Search Nyaya tools</label>
            <input
              ref={inputRef}
              id="cmd-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to any tool (IPC 420, notice, RTI, moot, deadlines, 15100)…"
              autoComplete="off"
            />
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose} aria-label="Close quick launcher">Esc</button>
        </div>

        <h2 id="cmd-title" className="sr-only">Quick launch all Nyaya tools</h2>

        <div className="modal-body">
          {grouped.length === 0 ? (
            <p className="muted" style={{ padding: "16px 8px", margin: 0 }}>
              No tool matched “{query}”. Try searching “IPC”, “notice”, “rights”, “compare”, or “RTI”.
            </p>
          ) : (
            grouped.map(([group, list]) => (
              <div key={group} className="cmd-group">
                <p className="cmd-group-label mono">{group}</p>
                <ul className="cmd-list">
                  {list.map((item) => (
                    <li key={item.title}>
                      <button type="button" className="cmd-item" onClick={() => pick(item)}>
                        <span className="cmd-item-main">
                          <strong>{item.title}</strong>
                          <span>{item.sub}</span>
                        </span>
                        <span className="mono cmd-item-path">{item.to || "open ↗"}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="modal-foot mono">
          <span>Free · No sign-up · Research help, not legal advice</span>
          <a href="tel:15100">Free legal aid: 15100</a>
        </div>
      </div>
    </div>
  );
}
