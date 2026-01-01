Problem Statement
Node.js request handlers must not execute long-running or CPU-bound tasks because they block the event loop and degrade server responsiveness.
In production systems, tasks such as:
sending emails
processing payments
generating reports
analytics jobs
AI workloads
must run outside the request lifecycle.
This project demonstrates how to design such a system correctly.

Key Learnings
Long-running synchronous work blocks the Node.js event loop.
Request lifecycle ≠ job (task) lifecycle.
API servers should enqueue work, not execute it.
In-memory queues do not work across multiple processes.
Shared state without coordination causes race conditions.
Locking is required to prevent duplicate execution.
Locking alone is insufficient — crash recovery is required.
At-least-once execution is preferred over exactly-once execution.
Idempotent job logic is required to guarantee correctness.

System Architecture
Client
  ↓
API Server (Producer)
  ↓
File-based Queue (Shared Storage)
  ↓
Worker Process (Consumer)

Responsibilities
API Server
Accepts client requests
Creates jobs
Enqueues jobs
Responds immediately
Queue
Stores jobs persistently
Maintains job state
Enables cross-process communication
Worker
Claims jobs
Executes work asynchronously
Handles retries and failures
Updates job state

Job Lifecycle
pending → processing → completed
                   ↘ failed

Jobs may be retried multiple times until:
they succeed, or
the maximum retry limit is reached
Execution Guarantees
At-Least-Once Execution
This system guarantees at-least-once execution:
A job may execute more than once
A job will never be silently lost
This tradeoff is intentional and mirrors real distributed systems.

Idempotency
Since jobs may run more than once, job logic must be idempotent.
Running the same job multiple times should produce the same final result as running it once.
Failure Handling & Recovery

Jobs track:
attempts
maximum attempts
last error
Workers acquire jobs using a lock with a timestamp.
If a worker crashes:
the lock expires
the job is reclaimed
the job is retried
Jobs exceeding retry limits are marked as failed.
This prevents:
stuck jobs
silent failures
infinite retry loops
Graceful Shutdown
Workers support graceful shutdown:
Stop accepting new jobs
Finish current job
Exit safely without abandoning work
This is critical for deployments and restarts.

Why File-Based Storage?
The queue is implemented using the filesystem to:
make process isolation explicit
demonstrate shared state problems
surface race conditions naturally
avoid hiding complexity behind libraries
This is an educational choice, not a production recommendation.

Limitations (Intentional)
File-based locking is slow
No atomic operations
Not horizontally scalable
These limitations exist to highlight why production systems use Redis, SQS, or message brokers.

Future Improvements
Replace filesystem with Redis or AWS SQS
Use atomic operations for job claiming
Support delayed and scheduled jobs
Add metrics, monitoring, and dashboards
Add job prioritization

Project Motivation
The goal of this project was not to build a perfect queue, but to understand the fundamentals:
why queues exist
why workers are separate processes
why retries are unavoidable
why idempotency matters
how failures shape system design