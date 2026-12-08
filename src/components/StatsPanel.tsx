
import {
  Hand,
  MousePointer2,
  Fingerprint,
  Activity
} from 'lucide-react'

const stats = [
  { label: 'Detected Hands', value: '0', icon: Hand },
  { label: 'Cursor Position', value: 'Inactive', icon: MousePointer2 },
  { label: 'Gesture', value: 'Waiting', icon: Fingerprint },
  { label: 'Tracking FPS', value: '0 FPS', icon: Activity }
]

export default function StatsPanel() {
  return (
    <section className="stats-grid">
      {stats.map((item) => {
        const Icon = item.icon

        return (
          <div className="stat-card" key={item.label}>
            <div className="stat-icon">
              <Icon size={20} />
            </div>

            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        )
      })}
    </section>
  )
}
