# @openaccountant/adapter-paperclip

Paperclip adapter for [Open Accountant (Wilson)](https://github.com/open-accountant/cli) — your AI company's accountant.

Makes `wilson` a selectable agent type in Paperclip, so any Paperclip company can hire a financial agent that runs P&L reports, tracks budgets, flags spending alerts, and manages tax deductions.

## Install

From your Paperclip instance:

```bash
curl -X POST http://localhost:3100/api/adapters \
  -H "Content-Type: application/json" \
  -d '{"packageName": "@openaccountant/adapter-paperclip"}'
```

Or for local development:

```bash
curl -X POST http://localhost:3100/api/adapters \
  -H "Content-Type: application/json" \
  -d '{"localPath": "/path/to/adapter-paperclip"}'
```

## Prerequisites

- [Bun](https://bun.sh) runtime installed
- [Wilson CLI](https://github.com/open-accountant/cli) installed and on PATH
- A Wilson SQLite database (created automatically on first run)

## Configuration

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `wilsonPath` | string | `"wilson"` | Path to the Wilson CLI binary |
| `dbPath` | string | `"~/.openaccountant/data.db"` | Path to the SQLite database |
| `timeout` | number | `120000` | Max execution time in ms |

## What Wilson does in a Paperclip company

Wilson responds to Paperclip tasks via headless mode (`wilson --run`). Typical tasks:

- "Generate a P&L report for last month"
- "What's our current burn rate?"
- "Flag any budget overages"
- "Categorize these new transactions"
- "Calculate our savings rate"
- "Identify tax-deductible expenses"

## Development

```bash
pnpm install
pnpm build
pnpm dev    # watch mode
```

## License

MIT
