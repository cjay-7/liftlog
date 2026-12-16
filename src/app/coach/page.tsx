import { CoachNote } from "@/components/coach-note";
import { DEMO_LIFTS, DEMO_SESSIONS } from "@/lib/demo-data";
import { chartData } from "@/lib/domain/chart-data";
import { isStalled } from "@/lib/domain/stalls";

export default function CoachPage() {
  return (
    <>
      <h1>Coach view</h1>
      <p className="sub">
        Demo data. In this version the coach sees every lift. Choosing what to
        share comes with sign in.
      </p>
      <h2>Shared lifts</h2>
      <div className="grid">
        {DEMO_LIFTS.map((lift) => {
          const points = chartData(DEMO_SESSIONS, lift);
          const latest = points.at(-1);
          return (
            <section className="card" key={lift} aria-label={lift}>
              <div className="label" style={{ textTransform: "capitalize" }}>
                {lift}
              </div>
              <div className="value">
                {latest ? `${latest.topWeightKg} kg` : "No sessions yet"}
              </div>
              <div className="note">
                {points.length === 1
                  ? "1 session."
                  : `${points.length} sessions.`}{" "}
                {isStalled(DEMO_SESSIONS, lift) ? "Stalled." : "Progressing."}
              </div>
            </section>
          );
        })}
      </div>
      <h2>Feedback</h2>
      <CoachNote />
    </>
  );
}
