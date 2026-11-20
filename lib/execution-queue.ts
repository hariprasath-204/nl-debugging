import { executeCodeOnProvider } from "./onlinecompiler";
import { ExecutionResult } from "@/types";

export interface QueueJob {
  id: string;
  teamId: string;
  language: "cpp" | "java";
  sourceCode: string;
  stdin: string;
  isPriority: boolean; // Final submissions are priority
  queuedAt: number;
  startedAt?: number;
  completedAt?: number;
  timeoutMs: number;
  resolve: (res: ExecutionResult) => void;
  reject: (err: any) => void;
  retries: number;
}

export interface QueueMetrics {
  totalRequests: number;
  queuedRequests: number;
  activeExecutions: number;
  completedExecutions: number;
  failedExecutions: number;
  timedOutExecutions: number;
  avgQueueWaitMs: number;
  avgExecutionTimeMs: number;
  providerStatus: "online" | "rate_limited" | "offline";
  rateLimitWarnings: number;
}

class ExecutionQueueService {
  private queue: QueueJob[] = [];
  private activeCount: number = 0;
  private readonly maxConcurrency: number = 12;
  private lastExecutionTimes: number[] = [];
  private lastQueueWaitTimes: number[] = [];
  private teamLastJobTimestamp: Map<string, number> = new Map();

  private metrics: QueueMetrics = {
    totalRequests: 0,
    queuedRequests: 0,
    activeExecutions: 0,
    completedExecutions: 0,
    failedExecutions: 0,
    timedOutExecutions: 0,
    avgQueueWaitMs: 0,
    avgExecutionTimeMs: 0,
    providerStatus: "online",
    rateLimitWarnings: 0,
  };

  public getMetrics(): QueueMetrics {
    return {
      ...this.metrics,
      queuedRequests: this.queue.length,
      activeExecutions: this.activeCount,
    };
  }

  public async enqueue(
    teamId: string,
    language: "cpp" | "java",
    sourceCode: string,
    stdin: string = "",
    isPriority: boolean = false,
    timeoutMs: number = 8000
  ): Promise<ExecutionResult> {
    // Per-team rate limit check for non-priority runs (1 run per 1.5 seconds per team)
    const now = Date.now();
    const lastRun = this.teamLastJobTimestamp.get(teamId) || 0;
    if (!isPriority && now - lastRun < 1500) {
      return {
        stdout: "",
        stderr: "Rate limit: Please wait 1.5 seconds between code executions.",
        exitCode: 429,
        status: "runtime_error",
        error: "Rate limited. Slow down.",
      };
    }

    // High concurrency queue overflow protection (>100 jobs queued)
    if (!isPriority && this.queue.length >= 100) {
      return {
        stdout: "",
        stderr: "Execution queue is currently under high tournament traffic (>100 requests). Please wait a few moments and run again.",
        exitCode: 503,
        status: "provider_unavailable",
        error: "Queue capacity reached.",
      };
    }

    this.teamLastJobTimestamp.set(teamId, now);
    this.metrics.totalRequests++;

    return new Promise<ExecutionResult>((resolve, reject) => {
      const job: QueueJob = {
        id: `job-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        teamId,
        language,
        sourceCode,
        stdin,
        isPriority,
        queuedAt: now,
        timeoutMs,
        resolve,
        reject,
        retries: 0,
      };

      if (isPriority) {
        // Priority jobs jump to the head of the pending queue
        const insertIdx = this.queue.findIndex((j) => !j.isPriority);
        if (insertIdx === -1) {
          this.queue.push(job);
        } else {
          this.queue.splice(insertIdx, 0, job);
        }
      } else {
        this.queue.push(job);
      }

      this.processQueue();
    });
  }

  private processQueue() {
    // Dispatch jobs concurrently across all available worker slots
    while (this.activeCount < this.maxConcurrency && this.queue.length > 0) {
      const job = this.queue.shift();
      if (!job) break;

      // Handle queue wait timeout (if job sat waiting in queue for over 25 seconds)
      if (Date.now() - job.queuedAt > 25000) {
        this.metrics.timedOutExecutions++;
        job.resolve({
          stdout: "",
          stderr: "Queue timeout: Execution queue is busy handling large volume. Please re-run your solution.",
          exitCode: 504,
          status: "timed_out",
          error: "Queue wait timeout",
        });
        continue;
      }

      this.activeCount++;
      this.executeJob(job);
    }
  }

  private async executeJob(job: QueueJob) {
    job.startedAt = Date.now();
    const waitTime = job.startedAt - job.queuedAt;
    this.lastQueueWaitTimes.push(waitTime);
    if (this.lastQueueWaitTimes.length > 50) this.lastQueueWaitTimes.shift();
    this.metrics.avgQueueWaitMs = Math.round(
      this.lastQueueWaitTimes.reduce((a, b) => a + b, 0) / this.lastQueueWaitTimes.length
    );

    try {
      const result = await executeCodeOnProvider(
        job.language,
        job.sourceCode,
        job.stdin,
        job.timeoutMs
      );

      job.completedAt = Date.now();
      const execTime = job.completedAt - job.startedAt;
      this.lastExecutionTimes.push(execTime);
      if (this.lastExecutionTimes.length > 50) this.lastExecutionTimes.shift();
      this.metrics.avgExecutionTimeMs = Math.round(
        this.lastExecutionTimes.reduce((a, b) => a + b, 0) / this.lastExecutionTimes.length
      );

      if (result.status === "timed_out") {
        this.metrics.timedOutExecutions++;
      } else if (result.status === "provider_unavailable") {
        this.metrics.failedExecutions++;
        this.metrics.providerStatus = "offline";
        if (result.exitCode === 429) {
          this.metrics.rateLimitWarnings++;
          this.metrics.providerStatus = "rate_limited";
        }
      } else {
        this.metrics.completedExecutions++;
        this.metrics.providerStatus = "online";
      }

      job.resolve(result);
    } catch (err: any) {
      this.metrics.failedExecutions++;
      job.resolve({
        stdout: "",
        stderr: err?.message || "Execution failed unexpectedly",
        exitCode: 500,
        status: "provider_unavailable",
        error: err?.message,
      });
    } finally {
      this.activeCount--;
      this.processQueue();
    }
  }
}

// Global singleton instance
const globalForQueue = globalThis as unknown as { executionQueue: ExecutionQueueService };
export const executionQueue = globalForQueue.executionQueue || new ExecutionQueueService();
if (process.env.NODE_ENV !== "production") globalForQueue.executionQueue = executionQueue;
