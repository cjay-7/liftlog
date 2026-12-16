"use client";

import { useState } from "react";

type Decision = "pending" | "approved" | "rejected";

/** The AI only proposes. Nothing changes until the lifter decides. */
export function SuggestionQueue({ id, text }: { id: string; text: string }) {
  const [decision, setDecision] = useState<Decision>("pending");
  return (
    <section className="card" aria-labelledby="suggestion-heading">
      <h2 id="suggestion-heading" style={{ marginTop: 0 }}>
        Suggested change
      </h2>
      <p>{text}</p>
      <p className="note">
        Demo suggestion written by hand. The Claude Agent SDK call is not wired
        up yet. Decisions are not saved.
      </p>
      {decision === "pending" ? (
        <div className="row">
          <button type="button" onClick={() => setDecision("approved")}>
            Approve
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => setDecision("rejected")}
          >
            Reject
          </button>
        </div>
      ) : (
        <p role="status" data-testid={`decision-${id}`}>
          You {decision} this suggestion.{" "}
          {decision === "approved"
            ? "Your program was not changed in this demo."
            : "Nothing was changed."}
        </p>
      )}
    </section>
  );
}
