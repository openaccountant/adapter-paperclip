/**
 * UI parser for Wilson adapter.
 * Converts Wilson stdout into transcript entries for Paperclip's run viewer.
 *
 * This module runs in the browser sandbox — no Node.js imports allowed.
 */

interface TranscriptEntry {
  type: "text" | "tool_call" | "tool_result" | "thinking" | "system";
  content: string;
  timestamp?: string;
}

export function parseStdout(stdout: string): TranscriptEntry[] {
  const lines = stdout.split("\n");
  const entries: TranscriptEntry[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Wilson report headers (e.g., "=== P&L Report ===")
    if (trimmed.startsWith("===") && trimmed.endsWith("===")) {
      entries.push({ type: "system", content: trimmed });
      continue;
    }

    // Tool call markers from Wilson's agent loop
    if (trimmed.startsWith("[tool]")) {
      entries.push({
        type: "tool_call",
        content: trimmed.replace("[tool] ", ""),
      });
      continue;
    }

    if (trimmed.startsWith("[result]")) {
      entries.push({
        type: "tool_result",
        content: trimmed.replace("[result] ", ""),
      });
      continue;
    }

    // Everything else is regular output
    entries.push({ type: "text", content: trimmed });
  }

  return entries;
}
