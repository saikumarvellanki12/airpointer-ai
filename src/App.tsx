
import { useCallback, useState } from "react";
import { Hand, Sparkles } from "lucide-react";

import CameraPanel from "./components/CameraPanel";
import Playground from "./components/Playground";
import StatsPanel from "./components/StatsPanel";
import type { TrackingStats } from "./components/HandTracker";

import "./App.css";

const INITIAL_STATS: TrackingStats = {
  hands: 0,
  fps: 0,
  gesture: "Waiting",
  cursor: null,
  pinch: false,
};

function App() {
  const [tracking, setTracking] = useState(INITIAL_STATS);

  const handleTrackingUpdate = useCallback(
    (stats: TrackingStats) => {
      setTracking(stats);
    },
    []
  );

  return (
    <div className="app-container">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Hand size={25} />
          </div>

          <div>
            <h1>
              AirPointer<span> AI</span>
            </h1>
            <p>Touchless interaction platform</p>
          </div>
        </div>

        <div className="topbar-right">
          <span className="development-tag">
            <Sparkles size={14} />
            DEVELOPMENT MODE
          </span>

          <a
            href="https://github.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            Github
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <span className="eyebrow">
            HUMAN COMPUTER INTERACTION
          </span>

          <h2>
            Control your world{" "}
            <span>without touching it.</span>
          </h2>

          <p>
            Move, click and interact using nothing but your hand
            and the power of computer vision.
          </p>
        </section>

        <StatsPanel tracking={tracking} />

        <div className="workspace-grid">
          <CameraPanel onTrackingUpdate={handleTrackingUpdate} />

          <Playground tracking={tracking} />
        </div>

        <footer className="app-footer">
          <span>AirPointer AI · Version 0.3.0</span>
          <span>
            Built with React, TypeScript & Computer Vision
          </span>
        </footer>
      </main>
    </div>
  );
}

export default App;
