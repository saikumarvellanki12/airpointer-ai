
import {
  Hand,
  MousePointer2,
  Fingerprint,
  Activity,
} from "lucide-react";

import type { TrackingStats } from "./HandTracker";

type Props = {
  tracking: TrackingStats;
};

export default function StatsPanel({ tracking }: Props) {
  const cursorPosition = tracking.cursor
    ? `${Math.round(tracking.cursor.x * 100)}%, ${Math.round(
        tracking.cursor.y * 100
      )}%`
    : "Inactive";

  const stats = [
    {
      label: "Detected Hands",
      value: String(tracking.hands),
      icon: Hand,
    },
    {
      label: "Cursor Position",
      value: cursorPosition,
      icon: MousePointer2,
    },
    {
      label: "Gesture",
      value: tracking.gesture,
      icon: Fingerprint,
    },
    {
      label: "Tracking FPS",
      value: `${tracking.fps} FPS`,
      icon: Activity,
    },
  ];

  return (
    <section className="stats-grid">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div className="stat-card" key={item.label}>
            <div className="stat-icon">
              <Icon size={20} />
            </div>

            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        );
      })}
    </section>
  );
}
