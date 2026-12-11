import { createRequire } from "node:module";
const require = createRequire("/home/endy/projects/qday-aevum-challenge/apps/web/package.json");
const { chromium } = require("@playwright/test");
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const RAW_DIR = "/home/endy/projects/qday-aevum-challenge/videos/vawch-demo/demohacked/capture/raw";
const SETTLED_INTENT = "cmxhoikrv0017eaftuz8gqlhz";

function startRecorder(outFile) {
  if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
  return spawn(
    "ffmpeg",
    [
      "-v", "error", "-y",
      "-f", "x11grab", "-framerate", "30", "-draw_mouse", "1",
      "-video_size", "1928x1171", "-i", ":78.0+0,0",
      "-vf", "crop=1920:1080:4:87",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p",
      outFile,
    ],
    { stdio: ["pipe", "pipe", "pipe"] }
  );
}

async function stopRecorder(proc) {
  return new Promise((resolve) => {
    proc.on("exit", resolve);
    proc.stdin.write("q");
  });
}

async function glideTo(page, locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("No boundingBox");
  const x = box.x + box.width * 0.5;
  const y = box.y + box.height * 0.5;
  await page.mouse.move(x, y, { steps: 22 });
  await page.waitForTimeout(180);
  return { x, y };
}

async function smoothClick(page, locator) {
  const { x, y } = await glideTo(page, locator);
  await page.mouse.click(x, y);
}

async function run() {
  const browser = await chromium.launch({
    headless: false,
    ignoreDefaultArgs: ["--enable-automation"],
    args: ["--window-size=1928,1171", "--window-position=0,0", "--no-sandbox"],
  });
  const context = await browser.newContext({ viewport: null });
  const page = await context.newPage();

  await page.goto("https://tryvawch.vercel.app/demo", { waitUntil: "networkidle" });
  await page.getByLabel("Your name").fill("Ada");
  await page.getByRole("button", { name: "Open the demo" }).click();
  await page.waitForURL(/\/desk/, { timeout: 25000 });

  // Capture T5: /close (Verify + Tamper) + /registry (#1878)
  await page.goto("https://tryvawch.vercel.app/close", { waitUntil: "networkidle" });
  await page.mouse.move(1450, 360);
  await page.waitForTimeout(900);

  let t0 = Date.now();
  let rec = startRecorder(path.join(RAW_DIR, "T5_close_8004.mp4"));
  await page.waitForTimeout(2400);

  await smoothClick(page, page.getByRole("button", { name: "Verify record" }));
  await page.getByText("Local recompute").waitFor({ timeout: 20000 });
  await page.waitForTimeout(4800);

  await smoothClick(page, page.getByRole("button", { name: "Tamper test" }));
  await page.getByText("Tampered root").waitFor({ timeout: 20000 });
  await page.waitForTimeout(5400);

  await page.goto("https://tryvawch.vercel.app/registry", { waitUntil: "networkidle" });
  await page.getByText("AgentIdentity").waitFor({ timeout: 20000 });
  await page.mouse.move(480, 480, { steps: 20 });
  await page.waitForTimeout(7600);
  await stopRecorder(rec);
  console.log("T5_close_8004 done:", ((Date.now() - t0) / 1000).toFixed(2), "s");

  // Capture T4 settled proof view (in case QDay RPC block producer stays paused at 5383440)
  await page.goto(`https://tryvawch.vercel.app/approvals/${SETTLED_INTENT}`, { waitUntil: "networkidle" });
  await page.mouse.move(500, 300);
  await page.waitForTimeout(900);

  t0 = Date.now();
  rec = startRecorder(path.join(RAW_DIR, "T4_settled.mp4"));
  await page.waitForTimeout(2600);
  await page.mouse.move(520, 620, { steps: 22 }); // 2 of 2 signatures
  await page.waitForTimeout(3600);
  await page.mouse.move(1420, 430, { steps: 22 }); // txHash + explorer
  await page.waitForTimeout(4200);
  const resetBtn = page.getByRole("button", { name: /Run the demo again/i });
  if (await resetBtn.isVisible({ timeout: 4000 }).catch(() => false)) {
    await glideTo(page, resetBtn);
    await page.waitForTimeout(3800);
  } else {
    await page.waitForTimeout(3800);
  }
  await page.mouse.move(520, 320, { steps: 18 });
  await page.waitForTimeout(3600);
  await stopRecorder(rec);
  console.log("T4_settled done:", ((Date.now() - t0) / 1000).toFixed(2), "s");

  await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
