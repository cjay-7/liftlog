"use client";

import { useState } from "react";

/** A coach can leave a note. In this demo the note stays in the browser and is not saved. */
export function CoachNote() {
  const [draft, setDraft] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  return (
    <section className="card" aria-labelledby="notes-heading">
      <h2 id="notes-heading" style={{ marginTop: 0 }}>
        Coach notes
      </h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text) return;
          setNotes((current) => [...current, text]);
          setDraft("");
        }}
      >
        <label htmlFor="note">Leave a note for the lifter</label>
        <textarea
          id="note"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <div className="row">
          <button type="submit">Add note</button>
        </div>
      </form>
      <p className="note">Demo only: notes are not saved.</p>
      <ul className="plain" aria-label="Notes">
        {notes.map((note, index) => (
          <li key={index} className="card" style={{ marginTop: "0.5rem" }}>
            {note}
          </li>
        ))}
      </ul>
    </section>
  );
}
