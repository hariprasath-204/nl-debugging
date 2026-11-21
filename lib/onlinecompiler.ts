import { ExecutionResult } from "@/types";

const API_KEY = process.env.ONLINECOMPILER_API_KEY || "a6ed2c1539a350079a242c2c2deecc36";
const API_URL = process.env.ONLINECOMPILER_API_URL || "https://api.onlinecompiler.io/api/v2/piston/execute";

export async function executeCodeOnProvider(
  language: "cpp" | "java",
  sourceCode: string,
  stdin: string = "",
  timeoutMs: number = 8000
): Promise<ExecutionResult> {
  const isJava = language === "java";
  let fileName = "main.cpp";
  if (isJava) {
    const classMatch = sourceCode.match(/public\s+class\s+([A-Za-z0-9_]+)/);
    fileName = classMatch ? `${classMatch[1]}.java` : "Main.java";
  }
  const langKey = isJava ? "java" : "cpp";

  const payload = {
    language: langKey,
    version: "*",
    files: [
      {
        name: fileName,
        content: sourceCode,
      },
    ],
    stdin: stdin || "",
    compile_timeout: 10000,
    run_timeout: Math.max(3000, timeoutMs),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs + 4000);

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: API_KEY,
        "x-api-key": API_KEY,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!res.ok) {
      if (res.status === 429) {
        return {
          stdout: "",
          stderr: "Compiler provider rate limit reached. Retrying or queued.",
          exitCode: 429,
          status: "provider_unavailable",
          error: "Rate limit reached on compiler service. Please try again shortly.",
        };
      }
      return {
        stdout: "",
        stderr: `Compiler service returned HTTP ${res.status}: ${res.statusText}`,
        exitCode: res.status,
        status: "provider_unavailable",
        error: `Provider error: ${res.statusText}`,
      };
    }

    const data = await res.json();

    // Check for compilation failure
    if (data.compile && data.compile.code !== 0) {
      return {
        stdout: data.compile.stdout || "",
        stderr: data.compile.stderr || data.compile.output || "Compilation error",
        compileOutput: data.compile.output || data.compile.stderr,
        exitCode: data.compile.code || 1,
        status: "compilation_error",
        executionTimeMs: data.compile.wall_time || 0,
      };
    }

    // Check run result
    const run = data.run || {};
    const stdout = run.stdout || "";
    const stderr = run.stderr || "";
    const exitCode = run.code !== undefined ? run.code : 0;
    const executionTimeMs = run.wall_time || run.cpu_time || 0;

    let status: ExecutionResult["status"] = "success";
    if (run.signal === "SIGKILL" || run.signal === "SIGXCPU" || exitCode === 137) {
      status = "timed_out";
    } else if (exitCode !== 0 || (stderr && !stdout)) {
      status = "runtime_error";
    }

    return {
      stdout,
      stderr,
      exitCode,
      status,
      executionTimeMs,
    };
  } catch (err: any) {
    clearTimeout(timer);
    if (err.name === "AbortError") {
      return {
        stdout: "",
        stderr: `Execution timed out after ${timeoutMs}ms limit.`,
        exitCode: 124,
        status: "timed_out",
        error: "Execution timed out.",
      };
    }
    return {
      stdout: "",
      stderr: err.message || "Failed to reach compiler provider",
      exitCode: 500,
      status: "provider_unavailable",
      error: err.message,
    };
  }
}
