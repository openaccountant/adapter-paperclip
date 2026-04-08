import type {
  AdapterExecutionContext,
  AdapterExecutionResult,
} from "@paperclipai/adapter-utils/server-utils";

import {
  runChildProcess,
  buildPaperclipEnv,
  renderTemplate,
  asString,
  asNumber,
} from "@paperclipai/adapter-utils/server-utils";

const DEFAULT_WILSON_PATH = "wilson";
const DEFAULT_TIMEOUT = 120_000;

/**
 * Build the prompt Wilson will execute in headless mode.
 * Paperclip passes task context (title, description, goal ancestry)
 * which we assemble into a natural-language instruction.
 */
function buildPrompt(context: Record<string, unknown>): string {
  const parts: string[] = [];

  const taskTitle = context.taskTitle as string | undefined;
  const taskDescription = context.taskDescription as string | undefined;
  const goalContext = context.goalContext as string | undefined;

  if (goalContext) {
    parts.push(`Company context: ${goalContext}`);
  }
  if (taskTitle) {
    parts.push(`Task: ${taskTitle}`);
  }
  if (taskDescription) {
    parts.push(taskDescription);
  }

  if (parts.length === 0) {
    parts.push("Generate a financial summary report.");
  }

  return parts.join("\n\n");
}

export async function execute(
  ctx: AdapterExecutionContext,
): Promise<AdapterExecutionResult> {
  const wilsonPath = asString(ctx.config.wilsonPath) ?? DEFAULT_WILSON_PATH;
  const dbPath = asString(ctx.config.dbPath);
  const timeout = asNumber(ctx.config.timeout) ?? DEFAULT_TIMEOUT;

  const prompt = buildPrompt(ctx.context);

  // Build environment: Paperclip vars + Wilson-specific config
  const env: Record<string, string> = {
    ...buildPaperclipEnv(ctx.agent),
    ...(dbPath ? { WILSON_DB_PATH: dbPath } : {}),
  };

  const args = ["--run", prompt];

  const startTime = Date.now();

  const result = await runChildProcess(wilsonPath, {
    args,
    env,
    timeout,
    gracePeriod: 5_000,
    onStdout: (chunk) => ctx.onLog("stdout", chunk),
    onStderr: (chunk) => ctx.onLog("stderr", chunk),
    onSpawn: ctx.onSpawn,
  });

  const elapsed = Date.now() - startTime;

  return {
    exitCode: result.exitCode,
    signal: result.signal ?? null,
    timedOut: result.timedOut ?? false,
    errorMessage: result.exitCode !== 0
      ? `Wilson exited with code ${result.exitCode}`
      : null,
    provider: "wilson",
    model: "wilson-default",
  };
}
