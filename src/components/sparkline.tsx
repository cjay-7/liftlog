import type { ChartPoint } from "@/lib/domain/chart-data";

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
  if (points.length === 0) return <p className="note">No sessions yet.</p>;
  const weights = points.map((p) => p.topWeightKg);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const span = max - min || 1;
  const step = points.length > 1 ? width / (points.length - 1) : 0;
  const coords = points.map((p, i) => {
    const x = i * step;
    const y = height - 4 - ((p.topWeightKg - min) / span) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
    >
      <polyline
        points={coords.join(" ")}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
