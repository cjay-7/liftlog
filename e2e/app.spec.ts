import { expect, test } from "@playwright/test";

test.describe("lifter dashboard", () => {
  test("shows this week's totals and flags the stalled lift", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Your training" }),
    ).toBeVisible();
    await expect(page.getByText("Stalled lifts: bench.")).toBeVisible();
    await expect(page.getByRole("region", { name: /squat/i })).toContainText(
      "Progressing",
    );
    await expect(page.getByRole("region", { name: /bench/i })).toContainText(
      "Stalled",
    );
    await expect(
      page.getByRole("img", { name: /squat top weight/i }),
    ).toBeVisible();
  });

  test("the AI suggestion waits for approval and can be rejected", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Approve" })).toBeVisible();
    await page.getByRole("button", { name: "Reject" }).click();
    await expect(page.getByTestId("decision-s1")).toContainText("rejected");
    await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
  });

  test("approving does not change the program in the demo", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Approve" }).click();
    await expect(page.getByTestId("decision-s1")).toContainText(
      "was not changed",
    );
  });
});

test.describe("coach view", () => {
  test("is reachable from the navigation and shows the shared lifts", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Coach" }).click();
    await expect(page).toHaveURL(/\/coach$/);
    await expect(
      page.getByRole("heading", { name: "Coach view" }),
    ).toBeVisible();
    await expect(page.getByRole("region", { name: "squat" })).toContainText(
      /\d+ sessions?\./,
    );
    await expect(page.getByText("sees every lift")).toBeVisible();
  });

  test("a coach can add a note", async ({ page }) => {
    await page.goto("/coach");
    await page
      .getByLabel("Leave a note for the lifter")
      .fill("Nice squat progress.");
    await page.getByRole("button", { name: "Add note" }).click();
    await expect(page.getByRole("list", { name: "Notes" })).toContainText(
      "Nice squat progress.",
    );
  });
});

test.describe("api", () => {
  test("GET /api/summary returns totals and answers 400 for a bad week", async ({
    request,
  }) => {
    const ok = await request.get("/api/summary?week=2026-12-07");
    expect(ok.status()).toBe(200);
    expect((await ok.json()).summary.sessions).toBe(3);
    const bad = await request.get("/api/summary?week=2026-12-08");
    expect(bad.status()).toBe(400);
  });
});

test.describe("security headers", () => {
  test("every page sends basic protective headers", async ({ request }) => {
    const response = await request.get("/");
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(headers["x-powered-by"]).toBeUndefined();
  });
});
