import { Sparkline } from "@/components/sparkline";
import { DEMO_SESSIONS } from "@/lib/demo-data";
import { chartData } from "@/lib/domain/chart-data";
import { personalRecords } from "@/lib/domain/personal-records";
import { isStalled } from "@/lib/domain/stalls";
import { liftSummaryText, sparklineLabel } from "@/lib/lift-view";

export function LiftCard({ lift }: { lift: string }) {
  const points = chartData(DEMO_SESSIONS, lift);
  const stalled = isStalled(DEMO_SESSIONS, lift);
  const records = personalRecords(DEMO_SESSIONS, lift);
  const text = liftSummaryText(points, records);
  return (
    <section className="card lift" aria-labelledby={`lift-${lift}`}>
      <div>
        <h3
          id={`lift-${lift}`}
          style={{ margin: 0, textTransform: "capitalize" }}
        >
          {lift}{" "}
          {stalled ? (
            <span className="badge warn">Stalled</span>
          ) : (
            <span className="badge ok">Progressing</span>
          )}
        </h3>
        <p className="sub" style={{ margin: "0.25rem 0" }}>
          {text.latest}
        </p>
        <p className="note" style={{ margin: 0 }}>
          {text.lastRecord}
        </p>
      </div>
      <Sparkline points={points} label={sparklineLabel(lift, points)} />
    </section>
  );
}
