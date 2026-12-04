/** Runtime config from environment (set in Cursor / Claude Desktop MCP config). */

export type VaniraMcpConfig = {
  apiBase: string;
  apiKey: string;
};

export function loadConfig(): VaniraMcpConfig {
  const apiKey = (process.env.VANIRA_API_KEY || process.env.VANIRA_SECRET_KEY || "").trim();
  const apiBase = (
    process.env.VANIRA_API_BASE ||
    process.env.VANIRA_API_URL ||
    "https://api.vanira.io"
  )
    .trim()
    .replace(/\/+$/, "");

  if (!apiKey) {
    throw new Error(
      "VANIRA_API_KEY is required. Create a secret key (sk_live_*) in the Vanira dashboard and set it in your MCP server env.",
    );
  }

  if (apiKey.startsWith("pk_")) {
    throw new Error(
      "VANIRA_API_KEY is a publishable key (pk_*). Use a secret key (sk_live_*) from the Vanira dashboard: publishable keys can't place calls or read calls, leads or campaigns.",
    );
  }

  return { apiBase, apiKey };
}