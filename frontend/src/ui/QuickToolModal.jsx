import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { forward, backward } from "../codeMap";
import { sectionPath } from "../lawCodes";
import { CATEGORIES } from "../data/legalAid";

const EXAMPLES = [
  { code: "ipc", num: "420", label: "IPC 420 (Cheating)" },
  { code: "ipc", num: "302", label: "IPC 302 (Murder)" },
  { code: "ipc", num: "498A", label: "IPC 498A (Cruelty)" },
  { code: "crpc", num: "154", label: "CrPC 154 (FIR)" },
  { code: "iea", num: "65B", label: "Evidence Act 65B" },
];

export default function QuickToolModal({ kind, onClose }) {
  const [code, setCode] = useState("ipc");
  const [num, setNum] = useState("420");
  const [pickedAid, setPickedAid] = useState({});

  useEffect(() => {
    if (!kind) return;
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [kind, onClose]);

  if (!kind) return null;

  const cleanNum = num.trim().toUpperCase();
  const isNew = code === "bns" || code === "bnss" || code === "bsa";
  const fwd = !isNew && cleanNum ? forward(code, cleanNum) : null;
  const rev = isNew && cleanNum ? backward(code, cleanNum) : [];
  const qualifies = Object.values(pickedAid).some(Boolean);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <strong id="quick-modal-title">
            {kind === "ipc" ? "Quick IPC ↔ BNS Converter" : "Can I get a free lawyer? (s.12 LSA Act)"}
          </strong>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>Close</button>
        </div>

        <div className="modal-body">
          {kind === "ipc" ? (
            <div className="quick-ipc">
              <p className="muted" style={{ margin: 0 }}>
                Criminal laws changed on 1 July 2024. Pick a code and section number to see its counterpart immediately.
              </p>

              <div className="quick-ipc-row">
                <label className="sr-only" htmlFor="q-code">Code</label>
                <select id="q-code" className="field-input" value={code} onChange={(e) => setCode(e.target.value)}>
                  <option value="ipc">IPC → BNS</option>
                  <option value="crpc">CrPC → BNSS</option>
                  <option value="iea">Evidence Act → BSA</option>
                  <option value="bns">BNS → IPC</option>
                  <option value="bnss">BNSS → CrPC</option>
                  <option value="bsa">BSA → Evidence Act</option>
                </select>
                <label className="sr-only" htmlFor="q-sec">Section number</label>
                <input
                  id="q-sec"
                  className="field-input"
                  value={num}
                  onChange={(e) => setNum(e.target.value)}
                  placeholder="e.g. 420"
                  autoComplete="off"
                />
              </div>

              <div className="quick-chips-row">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    className="quick-chip-btn"
                    onClick={() => { setCode(ex.code); setNum(ex.num); }}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>

              {!isNew && fwd && fwd.status !== "none" && (
                <div className="quick-result">
                  <div className="quick-result-top">
                    <span className="mono">{code.toUpperCase()} {cleanNum}</span>
                    <span className="quick-arrow" aria-hidden="true">→</span>
                    <strong className="quick-target">{fwd.to.toUpperCase()} {fwd.new}</strong>
                  </div>
                  {fwd.heading && <p style={{ margin: "6px 0 10px" }}>{fwd.heading}</p>}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Link to={sectionPath(fwd.to, fwd.new)} className="btn btn--lime btn--sm" onClick={onClose}>
                      Read {fwd.to.toUpperCase()} {fwd.new}
                    </Link>
                    <Link to={`/convert?code=${code}&s=${encodeURIComponent(cleanNum)}`} className="btn btn--ghost btn--sm" onClick={onClose}>
                      Compare texts side by side
                    </Link>
                  </div>
                </div>
              )}

              {isNew && rev.length > 0 && (
                <div className="quick-result">
                  <p className="mono" style={{ margin: "0 0 8px" }}>{code.toUpperCase()} {cleanNum} corresponds to:</p>
                  <ul className="quick-rev-list">
                    {rev.slice(0, 4).map((r) => (
                      <li key={`${r.code}-${r.num}`}>
                        <Link to={sectionPath(r.code, r.num)} onClick={onClose}>
                          <strong>{r.code.toUpperCase()} {r.num}</strong>
                          {r.heading ? ` — ${r.heading}` : ""}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {((!isNew && (!fwd || fwd.status === "none")) || (isNew && rev.length === 0)) && cleanNum && (
                <p className="muted" style={{ margin: 0 }}>
                  No direct match found for {code.toUpperCase()} {cleanNum}. Try the full <Link to="/convert" className="text-link" onClick={onClose}>IPC ↔ BNS converter</Link>.
                </p>
              )}
            </div>
          ) : (
            <div className="quick-aid">
              <p className="muted" style={{ margin: 0 }}>
                Tick anything that applies to you — these categories qualify for a free State lawyer regardless of income (Section 12, Legal Services Authorities Act, 1987).
              </p>
              <ul className="quick-aid-list">
                {CATEGORIES.slice(0, 6).map((c) => (
                  <li key={c.id}>
                    <label className={`quick-aid-item${pickedAid[c.id] ? " is-on" : ""}`}>
                      <input
                        type="checkbox"
                        checked={!!pickedAid[c.id]}
                        onChange={() => setPickedAid((prev) => ({ ...prev, [c.id]: !prev[c.id] }))}
                      />
                      <span>{c.en} <span className="mono muted">({c.law})</span></span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className={`quick-result${qualifies ? " quick-result--yes" : ""}`}>
                <p style={{ margin: "0 0 10px" }}>
                  {qualifies
                    ? "You qualify for a free lawyer, paid court fees, and drafting help through your District Legal Services Authority (DLSA)."
                    : "Even if none of the boxes above apply, you still qualify if your family income is below your state's limit (s.12(h))."}
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <a href="tel:15100" className="btn btn--lime btn--sm">Call NALSA 15100</a>
                  <Link to="/legal-aid" className="btn btn--ghost btn--sm" onClick={onClose}>Full checker &amp; how to apply</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
