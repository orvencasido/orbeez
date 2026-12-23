import { test, expect } from "@playwright/test";
test.use({ channel: "msedge" });
test("local account persists a private course", async ({ page }) => {
  const email = "study" + Date.now() + "@example.com",
    password = crypto.randomUUID();
  await page.goto("http://localhost:5174/");
  async function login(action: string) {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: action, exact: true }).click();
  }
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/sign-up$/);
  await login("Sign up");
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
