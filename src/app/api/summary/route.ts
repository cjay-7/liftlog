import { DEMO_SESSIONS } from "@/lib/demo-data";
import { volumeTrend } from "@/lib/domain/volume-trend";
import { weeklySummary } from "@/lib/domain/weekly-summary";

const BAD_WEEK =
  "The week parameter must be a Monday written as YYYY-MM-DD, for example 2026-12-07.";

/** Weekly totals and the volume trend for the demo lifter. */
export async function GET(request: Request): Promise<Response> {
  const week = new URL(request.url).searchParams.get("week");
  if (!week) {
    return Response.json(
      { error: "The week parameter is required. " + BAD_WEEK },
      { status: 400 },
    );
  }
  try {
    return Response.json({
      summary: weeklySummary(DEMO_SESSIONS, week),
      trend: volumeTrend(DEMO_SESSIONS, week),
    });
  } catch (error) {
    // Bad input is a RangeError from the domain code. The message never echoes the input.
    if (error instanceof RangeError) {
      return Response.json({ error: BAD_WEEK }, { status: 400 });
    }
    throw error;
  }
}
