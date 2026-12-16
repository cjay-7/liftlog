import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/summary/route";
import { DEMO_WEEK } from "@/lib/demo-data";

function call(query: string): Request {
  return new Request(`http://localhost/api/summary${query}`);
}

describe("GET /api/summary", () => {
  it("returns the weekly summary and the volume trend for a Monday", async () => {
    const response = await GET(call(`?week=${DEMO_WEEK}`));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.summary).toMatchObject({ weekStart: DEMO_WEEK, sessions: 3 });
    expect(body.summary.totalVolumeKg).toBeGreaterThan(0);
    expect(body.trend.thisWeekKg).toBe(body.summary.totalVolumeKg);
    expect(typeof body.trend.lastWeekKg).toBe("number");
  });

  it("answers 400 when the week is missing", async () => {
    const response = await GET(call(""));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/week/i);
  });

  it("answers 400 for a date that is not a real Monday", async () => {
    for (const week of ["2026-12-08", "2026-02-30", "12/07/2026", "abc"]) {
      const response = await GET(call(`?week=${week}`));
      expect(response.status, week).toBe(400);
    }
  });

  it("does not echo the raw input in the error message", async () => {
    const response = await GET(call("?week=%3Cscript%3E"));
    expect(response.status).toBe(400);
    expect(JSON.stringify(await response.json())).not.toContain("script");
  });
});
