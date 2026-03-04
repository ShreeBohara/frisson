import { expect, test } from "@playwright/test";

test("clean dock layout and analyze flow", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("brand-badge")).toBeVisible();

  const dock = page.getByTestId("clean-dock");
  await expect(dock).toBeVisible();

  const dockPosition = await dock.evaluate((element) => getComputedStyle(element).position);
  expect(dockPosition).toBe("fixed");

  const input = page.getByTestId("emotion-input");
  await input.fill("I got accepted into my dream role and I am thrilled!");
  await input.press("Enter");

  const statusMeta = page.getByTestId("status-meta");
  await expect(statusMeta).toBeVisible();
  await expect(statusMeta).toContainText("ms");

  await page.mouse.click(8, 8);
  await page.keyboard.press(".");
  await expect(page.getByTestId("advanced-drawer")).toBeVisible();
});

test.describe("mobile dock", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("dock stays bottom and history chips stay compact", async ({ page }) => {
    await page.goto("/");

    const dock = page.getByTestId("clean-dock");
    await expect(dock).toBeVisible();

    const input = page.getByTestId("emotion-input");
    for (let index = 0; index < 10; index += 1) {
      await input.fill(`mobile emotion sample ${index} wow`);
      await input.press("Enter");
    }

    const historyOverflow = await page.getByTestId("history-scroll").evaluate((element) => {
      const style = getComputedStyle(element);
      return style.overflowX === "auto" && element.scrollWidth >= element.clientWidth;
    });

    expect(historyOverflow).toBeTruthy();

    const dockBounds = await dock.boundingBox();
    expect(dockBounds).not.toBeNull();
    if (!dockBounds) {
      throw new Error("Dock bounds were not available.");
    }

    expect(dockBounds.y + dockBounds.height).toBeGreaterThan(760);
  });
});
