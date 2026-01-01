import fs from "fs";
import path from "path";

import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve path RELATIVE to this file
const queueFile = path.join(__dirname, "jobs.json");

const LOCK_TIMEOUT = 10_000; // 10 seconds

function readJobs() {
  const data = fs.readFileSync(queueFile, "utf-8");
  return JSON.parse(data);
}

function writeJobs(jobs) {
  fs.writeFileSync(queueFile, JSON.stringify(jobs, null, 2));
}

export function addJob(job) {
  const jobs = readJobs();
  jobs.push(job);
  writeJobs(jobs);
}

export function getNextJob() {
  const now = Date.now();
  const jobs = readJobs();

  const job = jobs.find(j => {
    if (j.status === "pending") return true;

    if (
      j.status === "processing" &&
      j.lockedAt &&
      now - j.lockedAt > LOCK_TIMEOUT
    ) {
      // Worker died, reclaim job
      j.status = "pending";
      j.lockedAt = null;
      return true;
    }

    return false;
  });

  if (!job) return null;

  job.status = "processing";
  job.lockedAt = now;

  writeJobs(jobs);
  return job;
}


export function updateJob(updatedJob) {
  const jobs = readJobs();
  const index = jobs.findIndex(j => j.id === updatedJob.id);

  if (index !== -1) {
    jobs[index] = updatedJob;
    writeJobs(jobs);
  }
}

export function getAllJobs() {
  return readJobs();
}
