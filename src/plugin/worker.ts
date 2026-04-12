/**
 * Paperclip plugin for issue-driven Wilson workflows.
 *
 * Subscribes to issue.updated events and triggers Wilson via the local
 * dashboard API when configured status transitions occur.
 */

import { sendChatMessage } from "../shared/wilson-client.js";

// ── Types ──────────────────────────────────────────────────────────────────
// Minimal type stubs for the Paperclip plugin SDK.
// Replace with imports from @paperclipai/plugins-sdk when available.

interface PluginContext {
  events: {
    on(
      event: string,
      handler: (event: PluginEvent) => Promise<void>,
    ): void;
  };
  issues: {
    addComment(issueId: string, body: string): Promise<void>;
  };
  state: {
    get<T>(key: string): Promise<T | undefined>;
    set<T>(key: string, value: T): Promise<void>;
  };
  config: Record<string, unknown>;
  log: {
    info(msg: string): void;
    error(msg: string): void;
  };
}

interface PluginEvent {
  type: string;
  payload: {
    issueId: string;
    projectId?: string;
    companyId?: string;
    changes?: {
      status?: { from: string; to: string };
      [key: string]: unknown;
    };
    issue?: {
      id: string;
      title: string;
      description?: string;
      status: string;
      labels?: string[];
    };
  };
}

// ── Configuration ──────────────────────────────────────────────────────────

export interface StatusTrigger {
  /** Status value that triggers Wilson (e.g., "In Progress", "Review"). */
  to: string;
  /** Optional: only trigger when transitioning from this status. */
  from?: string;
  /** Prompt template. Use {{title}} and {{description}} as placeholders. */
  promptTemplate?: string;
}

export interface PluginConfig {
  dashboardUrl?: string;
  apiToken?: string;
  timeout?: number;
  triggers: StatusTrigger[];
}

const DEFAULT_PROMPT_TEMPLATE =
  "Analyze and respond to the following task:\n\nTitle: {{title}}\n\n{{description}}";

// ── Plugin entry point ─────────────────────────────────────────────────────

export function setup(ctx: PluginContext): void {
  const config = ctx.config as unknown as PluginConfig;

  if (!config.triggers?.length) {
    ctx.log.info("No status triggers configured — plugin idle.");
    return;
  }

  ctx.events.on("issue.updated", async (event) => {
    const statusChange = event.payload.changes?.status;
    if (!statusChange) return;

    const trigger = config.triggers.find((t) => {
      if (t.to !== statusChange.to) return false;
      if (t.from && t.from !== statusChange.from) return false;
      return true;
    });

    if (!trigger) return;

    const issue = event.payload.issue;
    if (!issue) return;

    const prompt = buildPromptFromTemplate(
      trigger.promptTemplate ?? DEFAULT_PROMPT_TEMPLATE,
      issue,
    );

    ctx.log.info(
      `Trigger matched: "${statusChange.from}" → "${statusChange.to}" for issue ${issue.id}`,
    );

    try {
      const result = await sendChatMessage(
        {
          dashboardUrl: config.dashboardUrl,
          apiToken: config.apiToken,
          timeout: config.timeout,
        },
        { query: prompt },
      );

      await ctx.issues.addComment(
        event.payload.issueId,
        result.answer,
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : String(err);
      ctx.log.error(`Wilson request failed: ${message}`);

      await ctx.issues.addComment(
        event.payload.issueId,
        `⚠️ Wilson failed to process this issue: ${message}`,
      );
    }
  });
}

// ── Helpers ────────────────────────────────────────────────────────────────

function buildPromptFromTemplate(
  template: string,
  issue: { title: string; description?: string; labels?: string[] },
): string {
  return template
    .replace(/\{\{title\}\}/g, issue.title)
    .replace(/\{\{description\}\}/g, issue.description ?? "")
    .replace(/\{\{labels\}\}/g, (issue.labels ?? []).join(", "));
}
