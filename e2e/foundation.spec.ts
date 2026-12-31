import { expect, test } from "@playwright/test";

test("application shell responds on the configured development origin", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#root")).toBeAttached();
});
