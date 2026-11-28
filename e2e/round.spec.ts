import { expect, test, type Page } from "@playwright/test";

const ANSWER = "Answer: Ad hominem";

const status = (page: Page) => page.getByRole("status");

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await expect(page.getByTestId("argument")).toBeVisible();
});

test("shows the argument, the countdown bar and the legend", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Fallacy Hunter" }),
  ).toBeVisible();
  await expect(
    page.getByRole("progressbar", { name: "Time remaining" }),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Fallacies" }).getByRole("listitem"),
  ).toHaveCount(9);
  await expect(status(page)).toBeEmpty();
});

test("pressing the correct digit shows Correct", async ({ page }) => {
  await page.clock.runFor(500);
  await page.keyboard.press("1");
  await page.clock.runFor(100);

  await expect(status(page)).toContainText("Correct");
  await expect(status(page)).toContainText(ANSWER);
});

test("a numpad digit works like the number row", async ({ page }) => {
  await page.clock.runFor(500);
  // Playwright's Numpad1 is NumLock-off ("End"), so send the NumLock-on shape.
  const numLockOn = { key: "1", code: "Numpad1", location: 3, bubbles: true };
  await page.locator("body").dispatchEvent("keydown", numLockOn);
  await page.locator("body").dispatchEvent("keyup", numLockOn);
  await page.clock.runFor(100);

  await expect(status(page)).toContainText("Correct");
});

test("the round times out after 8 seconds and ignores later presses", async ({
  page,
}) => {
  await page.clock.runFor(8000);
  await page.clock.runFor(100);

  await expect(status(page)).toContainText("Time's up");
  await expect(status(page)).toContainText(ANSWER);

  await page.keyboard.press("1");
  await page.clock.runFor(100);

  await expect(status(page)).toContainText("Time's up");
  await expect(status(page)).not.toContainText("Correct");
});
