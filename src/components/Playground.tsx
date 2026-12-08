
import { useState } from 'react'
import { MousePointer2, Circle, Square, Star } from 'lucide-react'

export default function Playground() {
  const [position, setPosition] = useState({ x: 50, y: 50 })
  const [clicks, setClicks] = useState(0)
  const [selected, setSelected] = useState('')

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()

    setPosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100
    })
  }

  const handleClick = (name: string) => {
    setClicks(prev => prev + 1)
    setSelected(name)
  }

  return (
    <section className="panel playground-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">INTERACTIVE WORKSPACE</span>
          <h2>Air Playground</h2>
        </div>
        <span className="demo-tag">Mouse Demo</span>
      </div>

      <div
        className="playground"
        onMouseMove={handleMove}
      >
        <div
          className="virtual-cursor"
          style={{
            left: `${position.x}%`,
            top: `${position.y}%`
          }}
        >
          <MousePointer2 size={27} />
        </div>

        <div className="playground-content">
          <h3>Welcome to AirPointer</h3>
          <p>Move your mouse here to test cursor tracking.</p>

          <div className="demo-objects">
            <button onClick={() => handleClick('Circle')}>
              <Circle size={25} />
              Circle
            </button>

            <button onClick={() => handleClick('Square')}>
              <Square size={25} />
              Square
            </button>

            <button onClick={() => handleClick('Star')}>
              <Star size={25} />
              Star
            </button>
          </div>

          {selected && (
            <p className="selection-message">
              You selected: {selected}
            </p>
          )}
        </div>
      </div>

      <div className="playground-footer">
        <span>Click events: {clicks}</span>
        <span>Move your cursor inside the workspace</span>
      </div>
    </section>
  )
}
