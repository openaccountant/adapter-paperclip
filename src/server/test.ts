import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

import type {
  AdapterEnvironmentTestContext,
  AdapterEnvironmentTestResult,
  AdapterEnvironmentCheck,
} from "@paperclipai/adapter-utils/server-utils";

import { asString } from "@paperclipai/adapter-utils/server-utils";

export async function testEnvironment(
  ctx: AdapterEnvironmentTestContext,
): Promise<AdapterEnvironmentTestResult> {
  const checks: AdapterEnvironmentCheck[] = [];

  const wilsonPath = asString(ctx.config?.wilsonPath) ?? "wilson";
  const dbPath = asString(ctx.config?.dbPath);

  // Check 1: Wilson CLI is installed and reachable
  try {
    const version = execFileSync(wilsonPath, ["--version"], {
      timeout: 5_000,
      encoding: "utf-8",
    }).trim();

    checks.push({
      level: "info",
      message: `Wilson CLI detected: ${version}`,
      code: "wilson_detected",
    });
  } catch {
    checks.push({
      level: "error",
      message: `Wilson CLI not found at "${wilsonPath}"`,
      hint: "Install Wilson: bunx open-accountant or set wilsonPath in adapter config",
      code: "wilson_not_found",
    });
  }

  // Check 2: Bun runtime available (Wilson requires Bun)
  try {
    const bunVersion = execFileSync("bun", ["--version"], {
      timeout: 5_000,
      encoding: "utf-8",
    }).trim();

    checks.push({
      level: "info",
      message: `Bun runtime detected: ${bunVersion}`,
      code: "bun_detected",
    });
  } catch {
    checks.push({
      level: "error",
      message: "Bun runtime not found",
      hint: "Install Bun: curl -fsSL https://bun.sh/install | bash",
      code: "bun_not_found",
    });
  }

  // Check 3: SQLite database exists
  const resolvedDbPath = dbPath
    ? resolve(dbPath.replace(/^~/, process.env.HOME ?? ""))
    : resolve(process.env.HOME ?? "", ".openaccountant/data.db");

  if (existsSync(resolvedDbPath)) {
    checks.push({
      level: "info",
      message: `Database found at ${resolvedDbPath}`,
      code: "db_found",
    });
  } else {
    checks.push({
      level: "warn",
      message: `Database not found at ${resolvedDbPath}`,
      hint: "Wilson will create the database on first run. Import transactions to get started.",
      code: "db_not_found",
    });
  }

  const hasError = checks.some((c) => c.level === "error");
  const hasWarn = checks.some((c) => c.level === "warn");

  return {
    adapterType: ctx.adapterType,
    status: hasError ? "fail" : hasWarn ? "warn" : "pass",
    checks,
    testedAt: new Date().toISOString(),
  };
}
