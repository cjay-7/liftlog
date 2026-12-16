import type { ChartPoint } from "@/lib/domain/chart-data";
import { sparklineCoords } from "@/lib/lift-view";

/** A small line chart of the top weight per session, with a text label for screen readers. */
export function Sparkline({
  points,
  label,
}: {
  points: readonly ChartPoint[];
  label: string;
}) {
  const width = 224;
  const height = 56;
  const coords = sparklineCoords(points, width, height);
  if (coords.length === 0) return <p className="note">No sessions yet.</p>;
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
    >
      <polyline
        points={coords
          .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
          .join(" ")}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
