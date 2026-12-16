import { Sparkline } from "@/components/sparkline";
import { DEMO_SESSIONS } from "@/lib/demo-data";
import { chartData } from "@/lib/domain/chart-data";
import { personalRecords } from "@/lib/domain/personal-records";
import { isStalled } from "@/lib/domain/stalls";

export function LiftCard({ lift }: { lift: string }) {
  const points = chartData(DEMO_SESSIONS, lift);
  const stalled = isStalled(DEMO_SESSIONS, lift);
  const records = personalRecords(DEMO_SESSIONS, lift);
  const best = points.at(-1);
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
          Latest top set: {best?.topWeightKg} kg for {best?.topReps} reps.{" "}
          {records.length} personal records so far.
        </p>
        <p className="note" style={{ margin: 0 }}>
          Last record: {records.at(-1)?.weightKg} kg on {records.at(-1)?.date}.
        </p>
      </div>
      <Sparkline
        points={points}
        label={`${lift} top weight over ${points.length} sessions, from ${points[0]?.topWeightKg} to ${best?.topWeightKg} kilograms`}
      />
    </section>
  );
}
