import Scales from "./Scales";

// Full-width horizontal 5-stage live retrieval ribbon under the centered hero console.
// Idle: gently highlights stages left-to-right and offers clickable sample queries.
// Running: tracks the real stream stages and displays measured retrieval timings.

const STAGES = [
  { step: 0, n: "01", title: "Question", sub: "8 Indian languages" },
  { step: 1, n: "02", title: "Understand", sub: "Semantic meaning" },
  { step: 2, n: "03", title: "Judgments & Acts", sub: "SC, selected HCs, Acts" },
  { step: 3, n: "04", title: "Re-rank", sub: "Best passages first" },
  { step: 4, n: "05", title: "Cited answer", sub: "Linked to source" },
];

const SAMPLES = [
  "Can a landlord evict a tenant without notice?",
  "When is circumstantial evidence enough to convict?",
  "What is the test for trademark infringement?",
];

function fmt(ms) {
  if (ms == null) return null;
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}

export default function LiveRibbon({ step, status, question, timings = {}, log = [], onReplay }) {
  const demo = status === "ready";
  const stateOf = (s) => (demo ? "demo" : s < step ? "done" : s === step ? "on" : "off");
  const statusLabel = {
    ready: "ready · 5 stages",
    running: "searching judgments…",
    answered: timings.total ? `cited in ${fmt(timings.total)}` : "answered with sources",
    error: "line lost",
  }[status];

  const rows = (log.length ? log : SAMPLES.map((q) => ({ q }))).slice(0, 3);

  return (
    <figure className={`ribbon ribbon--${status}`} aria-label="How Nyaya reads the law">
      <div className="ribbon-head">
        <div className="ribbon-brand">
          <Scales status={status} size={28} />
          <span className="ribbon-q" title={question || undefined}>
            {question ? `Tracing: “${question}”` : "Live retrieval pipeline · Sources arrive before the answer"}
          </span>
        </div>
        <span className={`pipe-status pipe-status--${status}`}>
          <span className="dot" aria-hidden="true" />
          {statusLabel}
        </span>
      </div>

      <ol className="ribbon-track">
        {STAGES.map((st, idx) => {
          const state = stateOf(st.step);
          const t = fmt(timings[st.step]);
          return (
            <li key={st.n} className={`ribbon-step ribbon-step--${state}`} style={{ "--i": idx }}>
              <span className="ribbon-num mono">{st.n}</span>
              <div className="ribbon-step-copy">
                <strong>{st.title}</strong>
                <span>{t && state === "done" ? t : st.sub}</span>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="ribbon-samples">
        <span className="mono ribbon-samples-label">{log.length ? "recent" : "try one"}</span>
        <div className="ribbon-pills">
          {rows.map((r) => (
            <button
              key={r.q}
              type="button"
              className="ribbon-pill"
              onClick={() => onReplay(r.q)}
              disabled={status === "running"}
            >
              <span>{r.q}</span>
              {r.ms ? <span className="mono">{fmt(r.ms)}</span> : <span aria-hidden="true">→</span>}
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}
