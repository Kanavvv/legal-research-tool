import { useState } from "react";

// Interactive "Receipts First" Verification Stage:
// Lives seamlessly inside the unified Light or Dark world (zero abrupt dark-blue slab).
// Hover or click any citation chip or authority card to trace the live SVG beam.

const AUTHORITIES = [
  {
    id: 0,
    chip: "[Source 1 · SC 2004]",
    tag: "Supreme Court · Binding",
    title: "Rame Gowda v. M. Varadappa Naidu",
    cite: "(2004) 1 SCC 769",
    note: "Held that a person in settled possession cannot be dispossessed by force except in accordance with due process of law.",
    beam: "M 0 58 C 72 58, 68 48, 140 48",
    sampleQ: "Can a landlord evict a tenant without notice?",
  },
  {
    id: 1,
    chip: "[Source 2 · TPA § 106]",
    tag: "Central Act · Statute",
    title: "Transfer of Property Act, 1882 — Section 106",
    cite: "Duration of leases & notice to quit",
    note: "A month-to-month tenancy ends with 15 days' written notice, unless the agreement, a local law or a state Rent Control Act says otherwise.",
    beam: "M 0 135 C 72 135, 68 140, 140 140",
    sampleQ: "What notice is required under Section 106 of the Transfer of Property Act?",
  },
  {
    id: 2,
    chip: "[Source 3 · BNS 318]",
    tag: "Criminal Code · 1 Jul 2024",
    title: "Bharatiya Nyaya Sanhita — Section 318",
    cite: "Replaced IPC Section 420 (Cheating)",
    note: "For offences on or after 1 July 2024 the new codes apply. When an answer mentions an old IPC, CrPC or Evidence Act section, Nyaya also shows its new BNS, BNSS or BSA section.",
    beam: "M 0 212 C 72 212, 68 232, 140 232",
    sampleQ: "What replaced IPC 420 under the Bharatiya Nyaya Sanhita?",
  },
];

export default function VerifyShowcase({ onTryQuestion }) {
  const [active, setActive] = useState(0);
  const current = AUTHORITIES[active];

  return (
    <section className="block verify-section" aria-labelledby="verify-title">
      <div className="block-head">
        <div>
          <h2 id="verify-title" className="block-title">
            Every line traced to its <em>exact authority</em>.
          </h2>
        </div>
        <p className="block-lede">
          Sources stream in first from Supreme Court and High Court judgments and central Acts. Here is an example answer: tap a citation to see the source behind it.
        </p>
      </div>

      <div className="verify-window">
        <div className="verify-chrome">
          <div className="rp-dots" aria-hidden="true"><i /><i /><i /></div>
          <span className="mono verify-chrome-title">Example answer · how receipts work</span>
          <span className="verify-pill mono">3 sources</span>
        </div>

        <div className="verify-stage">
          {/* Left: Structured Answer Specimen */}
          <div className="verify-answer">
            <p className="verify-prose">
              Under Indian law, a landlord cannot forcibly dispossess a tenant in settled possession without following due
              legal process{" "}
              <button
                type="button"
                className={`v-chip${active === 0 ? " v-chip--on" : ""}`}
                onMouseEnter={() => setActive(0)}
                onFocus={() => setActive(0)}
                onClick={() => setActive(0)}
              >
                {AUTHORITIES[0].chip}
              </button>
              . Where no state Rent Control statute overrides the tenancy, written notice is governed by{" "}
              <button
                type="button"
                className={`v-chip${active === 1 ? " v-chip--on" : ""}`}
                onMouseEnter={() => setActive(1)}
                onFocus={() => setActive(1)}
                onClick={() => setActive(1)}
              >
                {AUTHORITIES[1].chip}
              </button>
              . If an old IPC section comes up, its new section is shown too, for example IPC 420 is now{" "}
              <button
                type="button"
                className={`v-chip${active === 2 ? " v-chip--on" : ""}`}
                onMouseEnter={() => setActive(2)}
                onFocus={() => setActive(2)}
                onClick={() => setActive(2)}
              >
                {AUTHORITIES[2].chip}
              </button>
              .
            </p>

            <div className="verify-detail">
              <span className="mono verify-detail-tag">{current.tag}</span>
              <p className="verify-detail-note">{current.note}</p>
            </div>

            <div className="verify-foot">
              <button
                type="button"
                className="btn btn--lime btn--sm"
                onClick={() => onTryQuestion(current.sampleQ)}
              >
                Ask this for real
              </button>
              <span className="mono verify-fine">
                Research help, not legal advice · Free legal aid: <a href="tel:15100">15100</a>
              </span>
            </div>
          </div>

          {/* Center: Precision SVG Citation Connector Beams */}
          <svg className="verify-beams" viewBox="0 0 140 280" preserveAspectRatio="none" aria-hidden="true">
            {AUTHORITIES.map((a) => (
              <path
                key={a.id}
                d={a.beam}
                className={`v-beam${active === a.id ? " v-beam--on" : ""}`}
              />
            ))}
          </svg>

          {/* Right: Authority Cards */}
          <div className="verify-sources" role="list" aria-label="Linked legal authorities">
            {AUTHORITIES.map((a) => (
              <button
                key={a.id}
                type="button"
                className={`v-source${active === a.id ? " v-source--on" : ""}`}
                onMouseEnter={() => setActive(a.id)}
                onFocus={() => setActive(a.id)}
                onClick={() => setActive(a.id)}
              >
                <span className="mono v-source-tag">{a.tag}</span>
                <strong className="v-source-title">{a.title}</strong>
                <span className="mono v-source-cite">{a.cite}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
