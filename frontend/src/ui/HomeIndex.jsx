import { Link } from "react-router-dom";

// "Start from what happened": big numbered rows. Tapping one writes the question into
// the ask box for the visitor to check and send; it never sends on its own.
const SITUATIONS = [
  { label: "Home & rent", hint: "My landlord won't return my deposit.", q: "My landlord won't return my security deposit. What can I do?" },
  { label: "Cheque bounced", hint: "A cheque someone gave me bounced.", q: "A cheque someone gave me has bounced. What can I do?" },
  { label: "Online fraud", hint: "Money was taken from my account by a scam.", q: "I lost money in an online fraud. What should I do first?" },
  { label: "Police & FIR", hint: "The police won't register my complaint.", q: "The police refused to register my FIR. What can I do?" },
  { label: "Faulty product", hint: "The shop won't replace a faulty phone.", q: "A shop sold me a faulty product and refuses a refund. What are my options?" },
  { label: "Salary not paid", hint: "My employer hasn't paid me for two months.", q: "My employer has not paid my salary. What can I do?" },
  { label: "Marriage & family", hint: "I want to know my rights in a divorce.", q: "What are my rights in a divorce in India, and how does the process work?" },
];

function Arrow() {
  return (
    <span className="ix-go" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 9h11M9.5 4.5 14 9l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
}

export function SituationIndex({ onPick }) {
  return (
    <section className="ix" aria-labelledby="ix-title">
      <div className="ix-head">
        <h2 id="ix-title" className="ix-title">Start from what happened.</h2>
        <p className="ix-lede">Tap one. We write the question, you press Ask.</p>
      </div>
      <ol className="ix-list">
        {SITUATIONS.map((s, i) => (
          <li key={s.label}>
            <button type="button" className="ix-row" onClick={() => onPick(s.q)}>
              <span className="ix-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span className="ix-name">{s.label}</span>
              <span className="ix-hint">{s.hint}</span>
              <Arrow />
            </button>
          </li>
        ))}
        <li>
          <Link to="/notice" className="ix-row">
            <span className="ix-num" aria-hidden="true">08</span>
            <span className="ix-name">Got a legal notice</span>
            <span className="ix-hint">Photograph it and see what it means.</span>
            <Arrow />
          </Link>
        </li>
      </ol>
    </section>
  );
}

const TOOLS = [
  ["For everyone", [
    ["/notice", "Notice decoder", "Read a legal notice"],
    ["/legal-aid", "Free lawyer check", "See if you qualify · 15100"],
    ["/rights", "Your rights", "Arrest, work, home, consumer · हिन्दी"],
    ["/templates", "Templates", "RTI, consumer complaint, rent"],
    ["/deadlines", "Deadlines", "Estimate your last day to file"],
    ["/now", "Something just happened", "Step-by-step action guides"],
  ]],
  ["For students and lawyers", [
    ["/convert", "IPC → BNS", "Old section to new"],
    ["/students", "Moot practice", "Argue before a bench that pushes back"],
    ["/compare", "Compare cases", "Two judgments side by side"],
    ["/statutes", "Acts", "Read section by section"],
    ["/argument-builder", "Argument builder", "Both sides of a case"],
    ["/cases", "My cases", "Hearing dates and reminders"],
  ]],
];

export function ToolIndex() {
  return (
    <section className="tx" aria-labelledby="tx-title">
      <div className="tx-inner">
        <div className="tx-head">
          <h2 id="tx-title" className="tx-title">More tools.</h2>
          <Link to="/tools" className="tx-all">All 25 tools <span aria-hidden="true">→</span></Link>
        </div>
        <div className="tx-cols">
          {TOOLS.map(([group, items]) => (
            <div key={group} className="tx-col">
              <h3 className="tx-group">{group}</h3>
              <ul>
                {items.map(([to, name, sub]) => (
                  <li key={to}>
                    <Link to={to} className="tx-row">
                      <span className="tx-name">{name}</span>
                      <span className="tx-sub">{sub}</span>
                      <Arrow />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
