import { claimJob, completeJob, failJob } from "./services/jobs.js";
import { executeIntent } from "./services/payments.js";
import { recycleDemoPayment } from "./services/treasury.js";

async function tick() {
  const job = await claimJob();
  if (!job) return;

  try {
    if (job.type === "AUTOPILOT_EXECUTE") {
      const payload = job.payload as { intentId?: string };
      if (!payload.intentId) throw new Error("AUTOPILOT_EXECUTE job is missing intentId.");
      await executeIntent(payload.intentId);
    } else if (job.type === "DEMO_RECYCLE") {
      const payload = job.payload as { paymentId?: string };
      if (!payload.paymentId) throw new Error("DEMO_RECYCLE job is missing paymentId.");
      await recycleDemoPayment(payload.paymentId);
    } else {
      throw new Error(`Unknown job type: ${job.type}`);
    }
    await completeJob(job.id);
  } catch (error) {
    await failJob(job.id, error instanceof Error ? error.message : String(error));
  }
}

async function loop() {
  try {
    await tick();
  } catch (error) {
    console.error("worker tick failed", error);
  }
  setTimeout(loop, 2000);
}

console.log("Vawch worker started");
void loop();
