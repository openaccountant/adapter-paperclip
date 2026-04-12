/**
 * Plugin manifest for the Wilson issue-trigger plugin.
 * Declares event subscriptions, configuration schema, and metadata.
 */

export const manifest = {
  name: "@openaccountant/adapter-paperclip/plugin",
  version: "0.1.0",
  description:
    "Triggers Wilson financial analysis when Paperclip issue status changes. " +
    "Posts results back to the issue as a comment.",

  events: ["issue.updated"],

  configSchema: {
    type: "object" as const,
    properties: {
      dashboardUrl: {
        type: "string" as const,
        default: "http://localhost:3141",
        description: "URL of the Wilson dashboard API",
      },
      apiToken: {
        type: "string" as const,
        description: "Bearer token for Wilson dashboard auth (optional if auth is disabled)",
      },
      timeout: {
        type: "number" as const,
        default: 120000,
        description: "Max time in ms to wait for Wilson response",
      },
      triggers: {
        type: "array" as const,
        description: "Status transitions that trigger Wilson",
        items: {
          type: "object" as const,
          properties: {
            to: {
              type: "string" as const,
              description: 'Target status (e.g., "In Progress", "Review")',
            },
            from: {
              type: "string" as const,
              description: "Source status (optional — matches any if omitted)",
            },
            promptTemplate: {
              type: "string" as const,
              description:
                "Prompt template with {{title}}, {{description}}, {{labels}} placeholders",
            },
          },
          required: ["to"],
        },
      },
    },
    required: ["triggers"],
  },
};
