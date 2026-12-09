import { useState } from "react";
import { Link } from "react-router-dom";
import TriviaGame from "../games/TriviaGame";
import LatinMatchGame from "../games/LatinMatchGame";
import VerdictGame from "../games/VerdictGame";
import { FigCraftCrest } from "./FigCraftVisuals";

const TABS = [
  { id: "trivia", name: "Landmark Trivia", sub: "Constitutional & statutory quiz" },
  { id: "latin", name: "Latin Maxim Match", sub: "Pair legal maxims with meanings" },
  { id: "verdict", name: "Call the Verdict", sub: "Spot the remedy in real scenarios" },
];

export default function LegalArcade() {
  const [active, setActive] = useState("trivia");

  return (
    <div className="arcade">
      <div className="arcade-tabs" role="tablist" aria-label="Choose a legal game">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active === t.id}
            className={`arcade-tab${active === t.id ? " arcade-tab--on" : ""}`}
            onClick={() => setActive(t.id)}
          >
            <span className="arcade-tab-copy">
              <strong>{t.name}</strong>
              <span>{t.sub}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="arcade-stage">
        <aside className="arcade-aside">
          <div className="arcade-crest-stage">
            <FigCraftCrest size={136} />
          </div>
          <div className="arcade-aside-copy">
            <h3>Sharpen your legal instincts in two minutes.</h3>
            <p className="muted">
              Sign in to save your daily streak and climb the leaderboard, or head into Student Mode for case briefs and a moot bench that pushes back.
            </p>
            <div className="arcade-aside-actions">
              <Link to="/students" className="btn btn--lime btn--sm">Open Student Mode</Link>
              <Link to="/account" className="btn btn--ghost btn--sm">Save streak</Link>
            </div>
          </div>
        </aside>

        <div className="arcade-play" key={active}>
          {active === "trivia" && <TriviaGame />}
          {active === "latin" && <LatinMatchGame />}
          {active === "verdict" && <VerdictGame />}
        </div>
      </div>
    </div>
  );
}
