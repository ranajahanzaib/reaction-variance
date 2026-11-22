import { expect, test } from "@playwright/test";

test("generate showcase screenshots", async ({ page }, info) => {
  if (info.project.name !== "desktop") return;

  await page.route("**/*", (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1"
      ? route.continue()
      : route.abort(),
  );

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "A shared chemical starting point" }),
  ).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(25);
  await expect(
    page.getByRole("img", { name: /Molecular structure/ }),
  ).toHaveCount(3);
  await expect(page.locator(".chart-summary")).not.toContainText("Loading");

  // 1. Overview screenshot (desktop)
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "../docs/screenshots/overview.png" });

  // 2. Condition analysis chart screenshot
  const charts = page.locator(".charts");
  await charts.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "../docs/screenshots/condition-analysis.png" });

  // 3. Comparison screenshot
  await page.locator(".candidate-panel").scrollIntoViewIfNeeded();
  await expect(page.locator(".candidates button").first()).toBeVisible();
  await page.locator(".candidates button").first().click();
  await expect(page.locator(".delta b")).toHaveText("single recorded factor");
  await expect(page.locator(".difference-matrix .differ")).toHaveCount(1);
  await page.locator("#comparison").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "../docs/screenshots/comparison.png" });

  // 4. Source record modal screenshot
  await page.locator(".record-link").first().scrollIntoViewIfNeeded();
  await page.locator(".record-link").first().click();
  await expect(page.locator("dialog.modal")).toBeVisible();
  await page.screenshot({
    path: "../docs/screenshots/source-record-modal.png",
  });
  await page.locator("dialog.modal .close").click();
  await expect(page.locator("dialog.modal")).not.toBeVisible();

  // 5. Methodology screenshot
  await page
    .getByRole("button", { name: "Data & methodology", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Transparent by construction." }),
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "../docs/screenshots/methodology.png" });
});

test("generate mobile screenshot", async ({ page }, info) => {
  if (info.project.name !== "mobile") return;

  await page.route("**/*", (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1"
      ? route.continue()
      : route.abort(),
  );

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "A shared chemical starting point" }),
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "../docs/screenshots/mobile-view.png" });
});
