import { LiftCard } from "@/components/lift-card";
import { SuggestionQueue } from "@/components/suggestion-queue";
import {
  DEMO_LIFTS,
  DEMO_SESSIONS,
  DEMO_SUGGESTION,
  DEMO_WEEK,
} from "@/lib/demo-data";
import { isStalled } from "@/lib/domain/stalls";
import { volumeTrend } from "@/lib/domain/volume-trend";
import { weeklySummary } from "@/lib/domain/weekly-summary";

export default function LifterPage() {
  const summary = weeklySummary(DEMO_SESSIONS, DEMO_WEEK);
  const trend = volumeTrend(DEMO_SESSIONS, DEMO_WEEK);
  const stalled = DEMO_LIFTS.filter((lift) => isStalled(DEMO_SESSIONS, lift));
  const change =
    trend.percentChange === null
      ? "No data last week"
      : `${trend.percentChange > 0 ? "+" : ""}${trend.percentChange}% vs last week`;
  return (
    <>
      <h1>Your training</h1>
      <p className="sub">Demo lifter, week of {DEMO_WEEK}. Demo data only.</p>

      <h2>This week</h2>
      <div className="grid">
        <div className="card">
          <div className="label">Sessions</div>
          <div className="value">{summary.sessions}</div>
        </div>
        <div className="card">
          <div className="label">Sets</div>
          <div className="value">{summary.totalSets}</div>
        </div>
        <div className="card">
          <div className="label">Volume</div>
          <div className="value">
            {summary.totalVolumeKg.toLocaleString("en-US")} kg
          </div>
          <div className="note">{change}</div>
        </div>
      </div>

      <h2>Attention</h2>
      <p role="status">
        {stalled.length > 0
          ? `Stalled lifts: ${stalled.join(", ")}.`
          : "No stalled lifts."}
      </p>

      <h2>Lifts</h2>
      <div className="grid" style={{ gridTemplateColumns: "1fr" }}>
        {DEMO_LIFTS.map((lift) => (
          <LiftCard key={lift} lift={lift} />
        ))}
      </div>

      <h2>AI coach</h2>
      <SuggestionQueue id={DEMO_SUGGESTION.id} text={DEMO_SUGGESTION.text} />
    </>
  );
}
