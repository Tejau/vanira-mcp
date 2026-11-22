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

  if (!apiKey.startsWith("sk_") && !apiKey.startsWith("pk_")) {
    // Allow JWT-looking tokens for local dashboard testing, but warn via message shape.
    // Publishable keys cannot create SIP calls or read call history.
  }

  return { apiBase, apiKey };
}