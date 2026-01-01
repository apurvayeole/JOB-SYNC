import express from "express";
import { addJob, getAllJobs } from "../queue/queue.js";

const app = express();
const PORT = 3000;

app.use(express.json());

app.post("/heavy-job", (req, res) => {
  const job = {
    id: Date.now(),
    type: "HEAVY_JOB",
    status: "pending",
    attempts: 0,
    maxAttempts: 3
  };

  addJob(job);

  res.status(202).json({
    message: "Job queued",
    jobId: job.id
  });
});

app.get("/jobs", (req, res) => {
  res.json(getAllJobs());
});

app.get("/", (req, res) => {
  res.send("Server is alive");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
