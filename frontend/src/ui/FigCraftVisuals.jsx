import { useState } from "react";

/**
 * FigCraft-authored geometric balancing scales emblem.
 * Vector paths exported from nyaya-ui-system.figcraft via figcraft-cli,
 * bound to CSS theme tokens so it adapts seamlessly between Light & Dark Mode.
 */
export function FigCraftCrest({ size = 120, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      className={`fc-crest ${className}`}
      aria-hidden="true"
    >
      <circle cx="120" cy="120" r="99" stroke="var(--lime)" strokeWidth="1.2" opacity="0.2" />
      <circle
        cx="120"
        cy="120"
        r="76"
        stroke="var(--lime)"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.32"
      />
      <path d="M120 48V180" stroke="var(--lime)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M86 180H154" stroke="var(--lime)" strokeWidth="2.4" strokeLinecap="round" />
      <g className="fc-crest-beam">
        <path d="M54 78H186" stroke="var(--lime)" strokeWidth="2.4" strokeLinecap="round" />
        <path
          d="M60 78L42 124H78L60 78ZM42 124C54 134.6 66 134.6 78 124"
          stroke="var(--lime)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M180 78L162 124H198L180 78ZM162 124C174 134.6 186 134.6 198 124"
          stroke="var(--lime)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </g>
      <circle cx="120" cy="78" r="8" fill="var(--emerald)" />
    </svg>
  );
}

/**
 * Theme-native live interactive product frames for the Audience Workspace.
 * Zero opaque white-box images — inherits exact Light & Dark tokens.
 */
export function RolePreview({ role }) {
  const [step, setStep] = useState(0);

  if (role === "student") {
    const pairs = [
      { old: "IPC § 420", next: "BNS § 318", note: "Cheating & dishonestly inducing delivery of property" },
      { old: "CrPC § 438", next: "BNSS § 482", note: "Direction for grant of bail to person apprehending arrest" },
      { old: "IEA § 65B", next: "BSA § 63", note: "Admissibility of electronic records & certificate" },
    ];
    const active = pairs[step % pairs.length];
    return (
      <div className="rp-frame" aria-label="Interactive student code-map preview">
        <div className="rp-bar">
          <div className="rp-dots" aria-hidden="true"><i /><i /><i /></div>
          <span className="mono">Code Map &amp; Moot Bench</span>
          <span className="rp-live mono">live sync</span>
        </div>
        <div className="rp-body">
          <div className="rp-pair">
            <span className="rp-code mono">{active.old}</span>
            <span className="rp-arrow mono" aria-hidden="true">→</span>
            <span className="rp-code rp-code--new mono">{active.next}</span>
          </div>
          <p className="rp-note">{active.note}</p>
          <div className="rp-pills">
            {pairs.map((p, i) => (
              <button
                key={p.old}
                type="button"
                className={`rp-pill mono${step % pairs.length === i ? " rp-pill--on" : ""}`}
                onClick={() => setStep(i)}
              >
                {p.old}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (role === "lawyer") {
    return (
      <div className="rp-frame" aria-label="Precedent comparison preview">
        <div className="rp-bar">
          <div className="rp-dots" aria-hidden="true"><i /><i /><i /></div>
          <span className="mono">Precedent Authority Matrix</span>
          <span className="rp-live mono">binding</span>
        </div>
        <div className="rp-body">
          <div className="rp-row">
            <div>
              <strong className="rp-case">Rame Gowda v. M. Varadappa Naidu</strong>
              <span className="mono rp-sub">(2004) 1 SCC 769 · 3-Judge Bench</span>
            </div>
            <span className="rp-badge rp-badge--em mono">Supporting</span>
          </div>
          <div className="rp-row">
            <div>
              <strong className="rp-case">Transfer of Property Act, § 106</strong>
              <span className="mono rp-sub">Central Act · Statutory notice rule</span>
            </div>
            <span className="rp-badge mono">Statute</span>
          </div>
          <div className="rp-meter">
            <span className="mono">Citation check</span>
            <strong>All references verified against index</strong>
          </div>
        </div>
      </div>
    );
  }

  // Citizen: Notice Decoder live preview
  return (
    <div className="rp-frame" aria-label="Notice Decoder live preview">
      <div className="rp-bar">
        <div className="rp-dots" aria-hidden="true"><i /><i /><i /></div>
        <span className="mono">Notice Decoder · Plain English &amp; हिन्दी</span>
        <span className="rp-live mono">ready</span>
      </div>
      <div className="rp-body">
        <div className="rp-scan-box">
          <span className="scan-beam" aria-hidden="true" />
          <div className="rp-row rp-row--plain">
            <div>
              <strong className="rp-case">Cheque Return Demand Notice</strong>
              <span className="mono rp-sub">Section 138 · Negotiable Instruments Act</span>
            </div>
            <span className="rp-badge rp-badge--warn mono">15 days</span>
          </div>
        </div>
        <div className="rp-steps">
          <span><strong>1.</strong> Note the date you received it</span>
          <span><strong>2.</strong> Paying within 15 days of receiving it stops a case · Free aid: 15100</span>
        </div>
      </div>
    </div>
  );
}
