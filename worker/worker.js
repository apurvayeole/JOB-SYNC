import { getNextJob, updateJob } from "../queue/queue.js";

let isShuttingDown = false;

process.on("SIGINT", () => {
  console.log("Worker shutting down gracefully...");
  isShuttingDown = true;
});

process.on("SIGTERM", () => {
  console.log("Worker shutting down gracefully...");
  isShuttingDown = true;
});


function processJob(job) {
  console.log(`Processing job ${job.id}`);

   // Simulate failure randomly
  if (Math.random() < 0.3) {
    throw new Error("Random failure");
  }

  for (let i = 0; i < 1e9; i++) {}

  console.log(`Completed job ${job.id}`);
}

function startWorker() {
  console.log("Worker started");

 setInterval(() => {
  if (isShuttingDown) return;

  const job = getNextJob();
  if (!job) return;

  try {
    processJob(job);
    job.status = "completed";
    job.lockedAt = null;
  } catch (err) {
    job.attempts += 1;
    job.lastError = err.message;

    if (job.attempts >= job.maxAttempts) {
      job.status = "failed";
      job.lockedAt = null;
    } else {
      job.status = "pending";
      job.lockedAt = null;
    }
  }

  updateJob(job);
}, 1000);

}

startWorker();
