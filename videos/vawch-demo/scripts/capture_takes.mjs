import { createRequire } from "node:module";
const require = createRequire("/home/endy/projects/qday-aevum-challenge/apps/web/package.json");
const { chromium } = require("@playwright/test");
import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const RAW_DIR = "/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/capture/raw";
const EVENTS_PATH = "/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/capture/action-events.json";
fs.mkdirSync(RAW_DIR, { recursive: true });

const events = [];

function startRecorder(outFile) {
  if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
  const proc = spawn(
    "ffmpeg",
    [
      "-v", "error",
      "-y",
      "-f", "x11grab",
      "-framerate", "30",
      "-draw_mouse", "1",
      "-video_size", "1928x1171",
      "-i", ":78.0+0,0",
      "-vf", "crop=1920:1080:4:87",
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", "14",
      "-pix_fmt", "yuv420p",
      outFile,
    ],
    { stdio: ["pipe", "pipe", "pipe"] }
  );
  return proc;
}

async function stopRecorder(proc) {
  return new Promise((resolve) => {
    proc.on("exit", resolve);
    proc.stdin.write("q");
  });
}

async function glideTo(page, locator, take, label, t0) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error(`No boundingBox for ${label}`);
  const x = box.x + box.width * 0.5;
  const y = box.y + box.height * 0.5;
  await page.mouse.move(x, y, { steps: 22 });
  await page.waitForTimeout(180);
  events.push({ take, t: (Date.now() - t0) / 1000, action: "hover", label, x, y });
  return { x, y };
}

async function smoothClick(page, locator, take, label, t0) {
  const { x, y } = await glideTo(page, locator, take, label, t0);
  await page.mouse.click(x, y);
  events.push({ take, t: (Date.now() - t0) / 1000, action: "click", label, x, y });
}

async function smoothScroll(page, deltaY, steps = 16) {
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, deltaY / steps);
    await page.waitForTimeout(35);
  }
}

async function run() {
  const browser = await chromium.launch({
    headless: false,
    ignoreDefaultArgs: ["--enable-automation"],
    args: ["--window-size=1928,1171", "--window-position=0,0", "--no-sandbox"],
  });

  const context = await browser.newContext({ viewport: null });
  const page = await context.newPage();

  // ---------------- TAKE 1: /demo -> /start -> /desk ----------------
  await page.goto("https://tryvawch.vercel.app/demo", { waitUntil: "networkidle" });
  await page.mouse.move(620, 420);
  await page.waitForTimeout(600);

  let t0 = Date.now();
  let rec = startRecorder(path.join(RAW_DIR, "T1_desk.mp4"));
  await page.waitForTimeout(900);

  const nameInput = page.getByLabel("Your name");
  await smoothClick(page, nameInput, "T1_desk", "Your name input", t0);
  await page.keyboard.type("Ada", { delay: 95 });
  await page.waitForTimeout(350);

  const openBtn = page.getByRole("button", { name: "Open the demo" });
  await smoothClick(page, openBtn, "T1_desk", "Open the demo", t0);

  await page.waitForURL(/\/desk/, { timeout: 25000 });
  await page.getByRole("heading", { name: /Good (morning|afternoon|evening), Ada/i }).waitFor({ timeout: 20000 });
  await page.waitForTimeout(2200);

  await page.mouse.move(480, 310, { steps: 20 });
  await page.waitForTimeout(1000);
  await page.mouse.move(1480, 430, { steps: 25 });
  await page.waitForTimeout(1200);
  await smoothScroll(page, 260, 14);
  await page.waitForTimeout(2600);
  await smoothScroll(page, -260, 12);
  await page.waitForTimeout(1800);
  await stopRecorder(rec);
  console.log("T1_desk done:", ((Date.now() - t0) / 1000).toFixed(2), "s");

  // ---------------- TAKE 2: /demo/invoice + Why card ----------------
  await page.goto("https://tryvawch.vercel.app/demo/invoice", { waitUntil: "networkidle" });
  await page.mouse.move(420, 320);
  await page.waitForTimeout(900);

  t0 = Date.now();
  rec = startRecorder(path.join(RAW_DIR, "T2_invoice_why.mp4"));
  await page.waitForTimeout(2500);
  await page.mouse.move(450, 720, { steps: 22 }); // hover extraction receipt
  await page.waitForTimeout(3200);
  await page.mouse.move(1420, 290, { steps: 26 }); // hover WHY card
  await page.waitForTimeout(4000);
  await smoothScroll(page, 320, 16);
  await page.mouse.move(1440, 440, { steps: 20 }); // policy checks
  await page.waitForTimeout(4200);
  await page.mouse.move(1440, 730, { steps: 20 }); // payment route
  await page.waitForTimeout(4500);
  await stopRecorder(rec);
  console.log("T2_invoice_why done:", ((Date.now() - t0) / 1000).toFixed(2), "s");

  // ---------------- TAKE 3: /workspace (Review inbox + Chaser + Pause) ----------------
  await page.goto("https://tryvawch.vercel.app/workspace", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);

  t0 = Date.now();
  rec = startRecorder(path.join(RAW_DIR, "T3_workspace.mp4"));
  await page.waitForTimeout(1200);

  // 1) Click Review the inbox
  const reviewBtn = page.getByRole("button", { name: "Review the inbox" });
  await smoothClick(page, reviewBtn, "T3_workspace", "Review the inbox", t0);
  await page.locator(".workspace-message.agent").last().waitFor({ timeout: 25000 });
  await page.waitForTimeout(2800);

  // 2) Run duplicate INV-EMAIL-002 -> Chaser Loop 1
  const select = page.getByLabel("Invoice to run");
  const dupOpt = await select.locator("option", { hasText: "INV-EMAIL-002" }).first().getAttribute("value");
  await select.selectOption(dupOpt);
  await page.waitForTimeout(500);
  const runBtn = page.getByRole("button", { name: /Run the crew/i });
  await smoothClick(page, runBtn, "T3_workspace", "Run crew on duplicate", t0);
  await page.getByText("Loop 1").first().waitFor({ timeout: 25000 });
  await page.waitForTimeout(2600);

  // 3) Run INV-DEMO-CYCLE-MXHOLDH7 -> pauses at Human approval
  const cycleOpt = await select.locator("option", { hasText: "INV-DEMO-CYCLE-" }).first().getAttribute("value");
  await select.selectOption(cycleOpt);
  await page.waitForTimeout(500);
  await smoothClick(page, runBtn, "T3_workspace", "Run crew on demo cycle", t0);
  await page.getByText("The graph is paused.").waitFor({ timeout: 30000 });
  await page.waitForTimeout(2600);
  await glideTo(page, page.getByRole("link", { name: "Review and approve" }).first(), "T3_workspace", "Hover Review and approve", t0);
  await page.waitForTimeout(1600);
  await stopRecorder(rec);
  console.log("T3_workspace done:", ((Date.now() - t0) / 1000).toFixed(2), "s");

  // ---------------- TAKE 4: /approvals/... (2-of-2 real execution & recycle) ----------------
  const approveLink = page.getByRole("link", { name: "Review and approve" }).first();
  const href = await approveLink.getAttribute("href");
  await page.goto(`https://tryvawch.vercel.app${href}`, { waitUntil: "networkidle" });
  await page.mouse.move(500, 320);
  await page.waitForTimeout(800);

  t0 = Date.now();
  rec = startRecorder(path.join(RAW_DIR, "T4_approve.mp4"));
  await page.waitForTimeout(1600);
  await page.mouse.move(520, 620, { steps: 18 }); // Signatures 0 of 2
  await page.waitForTimeout(1200);
  const execBtn = page.getByRole("button", { name: /Approve payment/i });
  await smoothClick(page, execBtn, "T4_approve", "Approve payment", t0);

  await page.getByText("Payment complete").waitFor({ timeout: 90000 });
  await page.waitForTimeout(2200);
  await page.mouse.move(1400, 480, { steps: 20 }); // tx hash / explorer
  await page.waitForTimeout(3500);
  // Check if Run the demo again appears (recycle finished)
  try {
    await page.getByRole("button", { name: /Run the demo again/i }).waitFor({ timeout: 25000 });
    await glideTo(page, page.getByRole("button", { name: /Run the demo again/i }), "T4_approve", "Run the demo again", t0);
    await page.waitForTimeout(2400);
  } catch {
    await page.waitForTimeout(2000);
  }
  await stopRecorder(rec);
  console.log("T4_approve done:", ((Date.now() - t0) / 1000).toFixed(2), "s");

  // ---------------- TAKE 5: /close (Verify + Tamper) + /registry ----------------
  await page.goto("https://tryvawch.vercel.app/close", { waitUntil: "networkidle" });
  await page.mouse.move(1450, 360);
  await page.waitForTimeout(800);

  t0 = Date.now();
  rec = startRecorder(path.join(RAW_DIR, "T5_close_8004.mp4"));
  await page.waitForTimeout(2200);

  const verifyBtn = page.getByRole("button", { name: "Verify record" });
  await smoothClick(page, verifyBtn, "T5_close_8004", "Verify record", t0);
  await page.getByText("Local recompute").waitFor({ timeout: 20000 });
  await page.waitForTimeout(4200);

  const tamperBtn = page.getByRole("button", { name: "Tamper test" });
  await smoothClick(page, tamperBtn, "T5_close_8004", "Tamper test", t0);
  await page.getByText("Tampered root").waitFor({ timeout: 20000 });
  await page.waitForTimeout(4600);

  // Switch to /registry for ERC-8004 agent #1878
  await page.goto("https://tryvawch.vercel.app/registry", { waitUntil: "networkidle" });
  await page.getByText("AgentIdentity").waitFor({ timeout: 20000 });
  await page.mouse.move(480, 480, { steps: 20 });
  await page.waitForTimeout(6500);
  await stopRecorder(rec);
  console.log("T5_close_8004 done:", ((Date.now() - t0) / 1000).toFixed(2), "s");

  // Clean up: stage next demo cycle so live demo stays ready for judges!
  try {
    await page.goto(`https://tryvawch.vercel.app${href}`, { waitUntil: "networkidle" });
    const resetBtn = page.getByRole("button", { name: /Run the demo again/i });
    if (await resetBtn.isVisible({ timeout: 5000 })) {
      await resetBtn.click();
      await page.waitForTimeout(2000);
      console.log("Demo cycle restaged for judges.");
    }
  } catch (e) {
    console.log("Restage note:", e.message);
  }

  fs.writeFileSync(EVENTS_PATH, JSON.stringify(events, null, 2));
  await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
