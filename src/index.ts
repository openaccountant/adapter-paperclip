/**
 * @openaccountant/adapter-paperclip
 *
 * Paperclip adapter for Open Accountant (Wilson CLI).
 * Makes "wilson" a selectable agent type in Paperclip's UI.
 */

export const type = "wilson";
export const label = "Open Accountant (Wilson)";

export const models = [
  { id: "wilson-default", label: "Wilson CLI (default provider)" },
];

export const agentConfigurationDoc = `# wilson adapter

**Use when:** You need a financial agent — P&L reports, budget tracking,
spending alerts, tax deduction management, savings rate analysis.

**Don't use when:** You need a coding agent or general-purpose assistant.

## Core fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| \`wilsonPath\` | string | \`"wilson"\` | Path to the Wilson CLI binary |
| \`dbPath\` | string | \`"~/.openaccountant/data.db"\` | Path to the SQLite database |
| \`timeout\` | number | \`120000\` | Max execution time in ms |

## Example adapterConfig

\`\`\`json
{
  "wilsonPath": "/usr/local/bin/wilson",
  "dbPath": "~/.openaccountant/data.db",
  "timeout": 120000
}
\`\`\`

## Plugin: Issue-driven workflows

This adapter also ships a plugin that triggers Wilson when Paperclip issue
status changes. The plugin calls Wilson's local dashboard API
(\`http://localhost:3141\`) instead of spawning a child process — no DB
credentials leave the server.

### Plugin config

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| \`dashboardUrl\` | string | \`"http://localhost:3141"\` | Wilson dashboard API URL |
| \`apiToken\` | string | — | Bearer token for dashboard auth |
| \`timeout\` | number | \`120000\` | Max wait for Wilson response |
| \`triggers\` | array | — | Status transitions that trigger Wilson |

### Trigger format

\`\`\`json
{
  "to": "In Progress",
  "from": "Backlog",
  "promptTemplate": "Analyze: {{title}}\\n\\n{{description}}"
}
\`\`\`

Template placeholders: \`{{title}}\`, \`{{description}}\`, \`{{labels}}\`.
`;

export { createServerAdapter } from "./server/index.js";
export { setup as createPlugin } from "./plugin/worker.js";
export { manifest as pluginManifest } from "./plugin/manifest.js";
