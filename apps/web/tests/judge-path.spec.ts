import { test, expect } from "@playwright/test";

test("judge path works without a wallet", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Small crew/i })).toBeVisible();

  await page.getByRole("link", { name: "Open the demo" }).first().click();
  await expect(page).toHaveURL(/\/desk/);
  await expect(page.getByRole("heading", { name: /Good evening/i })).toBeVisible();

  await page.getByRole("link", { name: "INV-EMAIL-002" }).first().click();
  await expect(page.getByRole("heading", { name: "INV-EMAIL-002" })).toBeVisible();
  await expect(page.getByText("Extraction receipt", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Policy checks", { exact: true }).first()).toBeVisible();

  await page.goto("/approvals/cmxgjpcyn000zeaazr2ehvlpu");
  await expect(page.getByText("2 of 2")).toBeVisible();
  await expect(page.getByText("Payment complete")).toBeVisible();

  await page.goto("/mission-control/cmxghhead0001eafiz12kqqr3");
  await expect(page.getByRole("heading", { name: "Mission Control" })).toBeVisible();
  await expect(page.getByText("Event log")).toBeVisible();
  await expect(page.getByText("Run output")).toBeVisible();

  await page.goto("/close");
  await expect(page.getByRole("heading", { name: "Proof of Close" })).toBeVisible();
  await page.getByRole("button", { name: "Verify record" }).click();
  await expect(page.getByText("Local recompute")).toBeVisible();
  await page.getByRole("button", { name: "Tamper test" }).click();
  await expect(page.getByText("Tampered root")).toBeVisible();
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("dock and approval fit a phone", async ({ page }) => {
    await page.goto("/demo?next=/desk");
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
    await page.goto("/approvals/cmxgjpcyn000zeaazr2ehvlpu");
    await expect(page.getByRole("heading", { name: "Approval" })).toBeVisible();
    await expect(page.getByText("Payment complete")).toBeVisible();
  });

  test("workspace tabs switch between chat and agents", async ({ page }) => {
    await page.goto("/demo?next=/workspace");
    await expect(page.getByRole("tab", { name: "Ask Vawch" })).toBeVisible();
    await page.getByRole("tab", { name: "Mission Control" }).click();
    await expect(page.getByText("Human approval")).toBeVisible();
  });
});

test("workspace splits chat and agent graph", async ({ page }) => {
  await page.goto("/demo?next=/workspace");
  await expect(page.getByRole("heading", { name: "Workspace" })).toBeVisible();
  await expect(page.locator(".workspace-pane-title").first()).toHaveText("Ask Vawch");
  await expect(page.locator(".workspace-pane-title").nth(1)).toHaveText("Mission Control");
  await expect(page.getByText("Human approval")).toBeVisible();
  await expect(page.getByText("Orchestrator")).toBeVisible();
  await expect(page.getByRole("button", { name: /Run the crew/i })).toBeVisible();
});
