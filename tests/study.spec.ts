import { test, expect } from "@playwright/test";
test.use({ channel: "msedge" });
test("study workflow", async ({ page }) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const add = async (name: string, title: string) => {
    await button(name);
    await page.getByLabel("Title").fill(title);
    await button("Save");
    await expect(page.getByRole("dialog")).toBeHidden();
  };
  await page.goto(process.env.ORBEEZ_DEMO_URL || "http://localhost:5173/");
  await expect(page.getByText("Demo workspace").first()).toBeVisible();
  await page.getByRole("link", { name: "My courses" }).click();
  await add("New course", "Cloud foundations");
  await page.getByText("Open course").first().click();
  await add("Add module", "Fundamentals");
  await add("Add lesson", "Compute");
  await page.getByLabel("Compute", { exact: true }).check();
  await expect(page.getByText(/1\/1 lessons/)).toBeVisible();
  await add("Add objective", "Explain compute");
  await button("Log time");
  await button("Save");
  await expect(page.getByText(/25 minutes/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Compute", { exact: true })).toBeChecked();
  await page.setViewportSize({ width: 375, height: 812 });
  await button("Menu");
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page.getByText("Explain compute")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});
