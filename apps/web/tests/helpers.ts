import { expect, type Page } from "@playwright/test";

export async function openDemo(page: Page, next = "/desk", name = "Ada Lovelace") {
  await page.goto(`/start?next=${encodeURIComponent(next)}`);
  const input = page.getByLabel("Your name");
  if (await input.count()) {
    await input.fill(name);
    await page.getByRole("button", { name: "Open the demo" }).click();
  }
  await expect(page).toHaveURL(new RegExp(escapeRegExp(next)));
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
