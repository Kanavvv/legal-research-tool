import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { PRO_ON, WHATSAPP_URL } from "../config";
import CommandPalette from "./CommandPalette";

const LINKS = [
  { to: "/", label: "Ask", end: true },
  { to: "/convert", label: "IPC → BNS" },
  { to: "/rights", label: "Your rights" },
  { to: "/students", label: "Students" },
  { to: "/documents", label: "Documents" },
  { to: "/pricing", label: "Pro" },
].filter((l) => PRO_ON || (l.to !== "/pricing" && l.to !== "/documents"));

const MEGA_GROUPS = [
  {
    title: "Everyday help",
    items: [
      { to: "/notice", name: "Notice Decoder", desc: "Upload a summons, FIR or order photo" },
      { to: "/now", name: "Something just happened?", desc: "Urgent step-by-step action checklists" },
      { to: "/templates", name: "Free templates", desc: "RTI, consumer complaint, cheque notice, rent" },
      { to: "/deadlines", name: "Deadline calculator", desc: "Limitation dates from the Act" },
      { to: "/legal-aid", name: "Free lawyer? (15100)", desc: "Check NALSA / DLSA eligibility" },
    ],
  },
  {
    title: "Research & codes",
    items: [
      { to: "/compare", name: "Compare cases", desc: "Two judgments side by side" },
      { to: "/argument-builder", name: "Argument Builder", desc: "Precedents for & against your side" },
      { to: "/statutes", name: "Statute Browser", desc: "Read central Acts section by section" },
      { to: "/convert", name: "IPC ↔ BNS converter", desc: "Old & new criminal codes side by side" },
      { to: "/digest", name: "Weekly SC digest", desc: "Notable Supreme Court rulings in plain words" },
    ],
  },
  {
    title: "Explore more",
    items: [
      { to: "/cases", name: "My cases", desc: "Hearing reminders & order summaries" },
      { to: "/is-it-legal", name: "Is this legal?", desc: "Quick cited answers on everyday situations" },
      { to: "/how-long", name: "How long will it take?", desc: "Statutory timelines vs court pendency" },
      { to: "/lawyers", name: "Find an advocate", desc: "Advocate directory by city & area" },
      { to: "/tools", name: "View all tools →", desc: "Complete Nyaya directory" },
    ],
  },
];

export function Mark({ size = 32 }) {
  return (
    <span className="mark-badge" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={Math.round(size * 0.66)} height={Math.round(size * 0.66)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v15M7.5 20h9M5 7.5h14" />
        <path d="M5 7.5 2.6 13a2.5 2.5 0 0 0 4.8 0zM19 7.5 16.6 13a2.5 2.5 0 0 0 4.8 0z" fill="currentColor" fillOpacity=".25" />
        <circle cx="12" cy="4" r="1.2" fill="#FF8A7C" stroke="none" />
      </svg>
    </span>
  );
}

export default function Nav() {
  const { user } = useAuth();
  const location = useLocation();
  const routeKey = location.pathname + location.hash;
  const [openAt, setOpenAt] = useState(null);
  const [megaAt, setMegaAt] = useState(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const open = openAt === routeKey;
  const megaOpen = megaAt === routeKey;
  const setOpen = (next) => setOpenAt(next ? routeKey : null);
  const setMega = (next) => setMegaAt(next ? routeKey : null);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(() => {
    try { return document.documentElement.dataset.theme === "dark" || localStorage.getItem("nyaya-theme") === "dark"; }
    catch { return false; }
  });
  const megaRef = useRef(null);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try { localStorage.setItem("nyaya-theme", next ? "dark" : "light"); } catch { /* storage off */ }
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMegaAt(null);
        setCmdOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setOpenAt(null);
        setMegaAt(null);
      }
    };
    const onClickOut = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) setMegaAt(null);
    };
    const onOpenCmd = () => {
      setMegaAt(null);
      setCmdOpen(true);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOut);
    window.addEventListener("nyaya:open-cmd", onOpenCmd);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOut);
      window.removeEventListener("nyaya:open-cmd", onOpenCmd);
    };
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <div className={`nav-island-wrap${scrolled ? " nav-island-wrap--stuck" : ""}`}>
        <header className={`nav nav--island${scrolled ? " nav--solid" : ""}${open ? " nav--open" : ""}`}>
          <div className="nav-inner">
            <Link to="/" className="brand" aria-label="Nyaya, home">
              <Mark />
              <span>Nyaya</span>
            </Link>

            <nav id="site-links" className="nav-links" aria-label="Main">
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) => (isActive && !(l.end && location.hash) ? "nav-link nav-link--on" : "nav-link")}
                >
                  {l.label}
                </NavLink>
              ))}

              {/* Mega Pop-up Menu Trigger (Desktop) */}
              <div className="mega-anchor" ref={megaRef}>
                <button
                  type="button"
                  className={`nav-link mega-trigger${megaOpen ? " nav-link--on" : ""}`}
                  aria-expanded={megaOpen}
                  aria-controls="mega-menu"
                  onClick={() => setMega(!megaOpen)}
                >
                  Explore tools
                  <svg className="mega-caret" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M2.5 4.5 6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {megaOpen && (
                  <div id="mega-menu" className="mega-pop" role="region" aria-label="All Nyaya tools">
                    <div className="mega-grid">
                      {MEGA_GROUPS.map((g) => (
                        <div key={g.title} className="mega-col">
                          <p className="mono mega-col-title">{g.title}</p>
                          <ul>
                            {g.items.map((it) => (
                              <li key={it.to}>
                                <Link to={it.to} className="mega-item" onClick={() => setMega(false)}>
                                  <strong>{it.name}</strong>
                                  <span>{it.desc}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="mega-foot">
                      <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="mega-foot-link">
                        Ask on WhatsApp (+91 91364 23655) ↗
                      </a>
                      <a href="tel:15100" className="mega-foot-link mega-foot-link--aid">
                        Free legal aid helpline: 15100 (NALSA)
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <Link to="/tools" className="nav-link nav-link--phone">All tools</Link>
              <Link to="/about" className="nav-link nav-link--phone">About</Link>
              <button
                type="button"
                className="nav-link nav-link--phone nav-link-btn"
                onClick={() => { setOpen(false); setCmdOpen(true); }}
              >
                Quick search tools…
              </button>
            </nav>

            <div className="nav-end">
              <button
                type="button"
                className="cmd-trigger"
                onClick={() => setCmdOpen(true)}
                aria-label="Quick search all Nyaya tools"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
                </svg>
                <span className="cmd-trigger-label">Search tools…</span>
                <span className="kbd" aria-hidden="true">⌘K</span>
              </button>

              <button
                type="button"
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                aria-pressed={dark}
                title={dark ? "Light mode" : "Dark mode"}
              >
                {dark ? (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>

              <Link to="/account" className="btn btn--lime btn--sm">{user ? "My desk" : "Sign in"}</Link>
              <button
                type="button"
                className="nav-menu"
                aria-expanded={open}
                aria-controls="site-links"
                onClick={() => setOpen(!open)}
              >
                <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
                <span className="nav-menu-bars" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}
