import { test, expect, type Page } from "@playwright/test";
import { openDemo } from "./helpers";

async function selectInvoice(page: Page, invoiceNumber: string) {
  const select = page.getByLabel("Invoice to run");
  const option = select.locator("option", { hasText: invoiceNumber }).first();
  const value = await option.getAttribute("value");
  if (!value) throw new Error(`No option found for ${invoiceNumber}`);
  await select.selectOption(value);
  await expect(select).toHaveValue(value);
}

async function selectDemoInvoice(page: Page) {
  const select = page.getByLabel("Invoice to run");
  const options = select.locator("option");
  const count = await options.count();
  for (let index = 0; index < count; index += 1) {
    const option = options.nth(index);
    const text = await option.textContent();
    if (text?.includes("INV-DEMO-")) {
      const value = await option.getAttribute("value");
      if (value) {
        await select.selectOption(value);
        await expect(select).toHaveValue(value);
        return;
      }
    }
  }
  throw new Error("No demo invoice found");
}

async function runCrew(page: Page) {
  await page.getByRole("button", { name: /Run the crew/i }).click();
}

test("workspace runs the crew, pauses, loops, scrolls and chats", async ({ page }) => {
  await openDemo(page, "/workspace", "Ada");
  await expect(page.getByRole("heading", { name: "Workspace" })).toBeVisible();
  await expect(page.locator(".demo-path")).toBeVisible();
  await expect(page.locator(".workspace-pane-title").first()).toHaveText("Ask Vawch");
  await expect(page.locator(".workspace-pane-title").nth(1)).toHaveText("Mission Control");

  const runButton = page.getByRole("button", { name: /Run the crew/i });
  await expect(runButton).toBeVisible();
  expect(await runButton.evaluate((el) => getComputedStyle(el).minWidth)).toBe("124px");
  expect(
    await page
      .getByRole("button", { name: "Send" })
      .evaluate((el) => getComputedStyle(el).minWidth),
  ).toBe("84px");

  // Start a run that pauses at the human approval node.
  await selectDemoInvoice(page);
  await runCrew(page);
  await expect(page.getByText("The graph is paused.")).toBeVisible({ timeout: 20_000 });
  const approve = page.getByRole("link", { name: "Review and approve" }).first();
  await expect(approve).toBeVisible();
  await expect(approve).toHaveAttribute("href", /\/approvals\//);
  await expect(page.getByText("Human approval")).toBeVisible();
  expect(
    await page
      .locator(".agent-card .pill")
      .first()
      .evaluate((el) => getComputedStyle(el).minWidth),
  ).toBe("64px");

  // The stop button keeps its size and cancels the run.
  const stop = page.getByRole("button", { name: /^Stop$/ });
  await expect(stop).toBeVisible();
  expect(await stop.evaluate((el) => getComputedStyle(el).minWidth)).toBe("112px");
  await stop.click();
  await expect(page.getByText(/cancelled/i).first()).toBeVisible({ timeout: 15_000 });

  // Restore a waiting run for the demo.
  await selectDemoInvoice(page);
  await runCrew(page);
  await expect(page.getByText("The graph is paused.")).toBeVisible({ timeout: 20_000 });

  // A duplicate loops to the Chaser.
  await selectInvoice(page, "INV-EMAIL-002");
  await runCrew(page);
  await expect(page.getByText("Chaser", { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Loop 1")).toBeVisible();

  // The Mission Control pane scrolls on its own.
  const timeline = page.locator(".agent-timeline");
  await expect(timeline).toBeVisible();
  const canScroll = await timeline.evaluate((el) => el.scrollHeight > el.clientHeight);
  expect(canScroll).toBe(true);
  await timeline.hover();
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(400);
  expect(await timeline.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

  // Chat starts an explanation and returns a reply.
  const agentCount = await page.locator(".workspace-message.agent").count();
  await page.getByRole("button", { name: "Explain INV-EMAIL-002" }).click();
  await expect(
    page.locator(".workspace-message.user", { hasText: "Explain INV-EMAIL-002" }),
  ).toBeVisible();
  await expect(page.locator(".workspace-message.agent")).toHaveCount(agentCount + 1, {
    timeout: 20_000,
  });

  // Leave the demo on a waiting approval run.
  await selectDemoInvoice(page);
  await runCrew(page);
  await expect(page.getByText("The graph is paused.")).toBeVisible({ timeout: 20_000 });
});

test.describe("workspace mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("tabs switch panes and the chat input avoids iOS zoom", async ({ page }) => {
    await openDemo(page, "/workspace", "Ada");
    await expect(page.getByRole("tab", { name: "Ask Vawch" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Mission Control" })).toBeVisible();
    expect(
      await page
        .getByRole("textbox", { name: "Ask Vawch" })
        .evaluate((el) => getComputedStyle(el).fontSize),
    ).toBe("16px");
    await page.getByRole("tab", { name: "Mission Control" }).click();
    await expect(page.locator(".agent-timeline")).toBeVisible();
    await expect(page.getByText("Human approval")).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  });
});

test("goods receipt from chat lands in Mission Control", async ({ page }) => {
  await openDemo(page, "/workspace", "Ada");
  await page.getByRole("button", { name: "Record a goods receipt for PO-1043" }).click();
  await expect(page.locator(".workspace-message.agent").last()).toContainText(
    /Recording a goods receipt/i,
    { timeout: 15_000 },
  );
  await expect(page.getByText(/receipt 1\.50/i).first()).toBeVisible({ timeout: 20_000 });
});
