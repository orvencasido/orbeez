import { test, expect } from "@playwright/test";
test.use({ channel: "msedge" });
test("local account persists a private course", async ({ page }) => {
  const email = "study" + Date.now() + "@example.com",
    password = crypto.randomUUID();
  await page.goto(
    process.env.TEST_REMINDERS
      ? "http://localhost:5175/"
      : "http://localhost:5174/",
  );
  async function login(action: string) {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: action, exact: true }).click();
  }
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/sign-up$/);
  await page.getByLabel("Name", { exact: true }).fill("Alex Green");
  await login("Sign up");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByLabel("Email")).toHaveValue("");
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("");
  await login("Sign in");
  await expect(page.getByLabel("Display name")).toHaveValue("Alex Green");
  await page.getByText("Continue", { exact: true }).click();
  await page.getByLabel("Learning focus").fill("Learn React");
  await page.getByText("Continue", { exact: true }).click();
  await page.getByLabel("Daily goal").fill("45");
  await page.getByLabel("Session length").fill("15");
  await page.getByText("Go to dashboard").click();
  await expect(page.getByText("Hello, Alex Green")).toBeVisible();
  await expect(page.getByText("Learn React")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 812 });
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/rest/v1/courses?*",
    async (route) => {
      await gate;
      await route.continue();
    },
    { times: 1 },
  );
  await page.reload();
  const loading = page.getByRole("status", { name: "Loading workspace" });
  try {
    await expect(loading.locator(".dashboard .skeleton").first()).toBeVisible();
    await expect(loading.locator(".dashboard .skeleton").first()).toHaveCSS(
      "animation-name",
      "none",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  } finally {
    release();
  }
  await expect(loading).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page.getByLabel("Daily goal")).toHaveValue("45");
  if (process.env.TEST_REMINDERS) {
    const toggle = page.getByRole("switch", { name: "Daily study email" });
    await expect(toggle).not.toBeChecked();
    await toggle.check();
    await page.getByLabel("Reminder time").selectOption("14");
    await page.getByLabel("Time zone").selectOption("Asia/Singapore");
    await page.getByText("Save changes").click();
    await expect(page.getByText("Settings saved.")).toBeVisible();
    await page.reload();
    await expect(toggle).toBeChecked();
    await expect(page.getByLabel("Reminder time")).toHaveValue("14");
    await expect(page.getByLabel("Time zone")).toHaveValue("Asia/Singapore");
    await toggle.uncheck();
    await page.getByText("Save changes").click();
    await expect(page.getByText("Settings saved.")).toBeVisible();
    await page.reload();
    await expect(toggle).not.toBeChecked();
  }
  await page.getByLabel("Display name").fill("Alex");
  await page.getByText("Save changes").click();
  await expect(page.getByText("Settings saved.")).toBeVisible();
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page.getByText("Hello, Alex", { exact: true })).toBeVisible();
  await page.getByText("Log time", { exact: true }).click();
  await expect(page.getByLabel("Minutes")).toHaveValue("15");
  await page.getByText("Cancel").click();
  await page
    .getByRole("link", { name: "My courses", exact: true })
    .click({ timeout: 8000 });
  await page.getByRole("button", { name: "New course" }).click();
  await page.getByLabel("Title").fill("Test course");
  await page
    .getByLabel("Course URL")
    .fill("https://www.youtube.com/watch?v=example");
  await page.getByLabel("Course notes").fill("Chapter 1");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Test course")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await login("Sign in");
  await expect(
    page.getByRole("link", { name: "Open youtube.com" }),
  ).toHaveAttribute("href", "https://www.youtube.com/watch?v=example");
  await page.getByRole("button", { name: "View notes" }).click();
  await expect(page.getByLabel("Course notes")).toHaveValue("Chapter 1");
  await page.getByLabel("Course notes").fill("Chapter 2");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await page.getByRole("button", { name: "View notes" }).click();
  await expect(page.getByLabel("Course notes")).toHaveValue("Chapter 2");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("Test course")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
});
