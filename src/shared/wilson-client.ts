/**
 * HTTP client for Wilson's local dashboard API.
 * Used by the plugin to send chat messages without spawning a child process.
 */

const DEFAULT_DASHBOARD_URL = "http://localhost:3141";
const DEFAULT_TIMEOUT = 120_000;

export interface WilsonChatRequest {
  query: string;
  sessionId?: string;
}

export interface WilsonChatResponse {
  answer: string;
  sessionId: string | null;
}

export interface WilsonClientConfig {
  dashboardUrl?: string;
  apiToken?: string;
  timeout?: number;
}

export async function sendChatMessage(
  config: WilsonClientConfig,
  request: WilsonChatRequest,
): Promise<WilsonChatResponse> {
  const url = `${config.dashboardUrl ?? DEFAULT_DASHBOARD_URL}/api/chat`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (config.apiToken) {
    headers["Authorization"] = `Bearer ${config.apiToken}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    config.timeout ?? DEFAULT_TIMEOUT,
  );

  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Wilson API responded ${res.status}: ${body}`);
    }

    return (await res.json()) as WilsonChatResponse;
  } finally {
    clearTimeout(timeoutId);
  }
}
