
import { Hand, Sparkles } from 'lucide-react'
import CameraPanel from './components/CameraPanel'
import Playground from './components/Playground'
import StatsPanel from './components/StatsPanel'
import './App.css'

function App() {
  return (
    <div className="app-container">

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Hand size={25} />
          </div>

          <div>
            <h1>AirPointer<span> AI</span></h1>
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
          <span className="eyebrow">HUMAN COMPUTER INTERACTION</span>
          <h2>Control your world <span>without touching it.</span></h2>
          <p>
            Move, click and interact using nothing but your hand
            and the power of computer vision.
          </p>
        </section>

        <StatsPanel />

        <div className="workspace-grid">
          <CameraPanel />
          <Playground />
        </div>

        <footer className="app-footer">
          <span>AirPointer AI · Version 0.1.0</span>
          <span>Built with React, TypeScript & Computer Vision</span>
        </footer>
      </main>
    </div>
  )
}

export default App
