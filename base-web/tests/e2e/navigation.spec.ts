import { expect, test } from "@playwright/test";

test.describe("for a Vietnamese browser", () => {
  test.use({ locale: "vi-VN" });

  test("redirects to /vi and switches language", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/\/vi$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Khởi đầu nhanh cho dự án mới",
    );

    await page.getByRole("button", { name: "Đổi ngôn ngữ" }).click();
    await page.getByRole("menuitemradio", { name: "English" }).click();

    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "A fast start for new projects",
    );
  });
});

test("toggles dark mode", async ({ page }) => {
  await page.goto("/en");

  await page.getByRole("button", { name: "Change theme" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();

  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("shows system status on the dashboard", async ({ page }) => {
  await page.route("**/health/ready", (route) =>
    route.fulfill({
      json: { data: { status: "ok", checks: [{ name: "database", status: "up", durationMs: 5 }] } },
    }),
  );

  await page.goto("/en");
  await page.getByRole("link", { name: "Go to dashboard" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Overview");
  await expect(page.getByText("Ready", { exact: true })).toBeVisible();
  await expect(page.getByText("database")).toBeVisible();
});
