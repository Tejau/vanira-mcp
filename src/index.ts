#!/usr/bin/env node
/**
 * @vanira/mcp — MCP server for the Vanira voice AI API.
 *
 * Env:
 *   VANIRA_API_KEY   secret key sk_live_* (required)
 *   VANIRA_API_BASE  default https://api.vanira.io (use http://127.0.0.1:8001 for local)
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./config.js";
import { VaniraClient } from "./client.js";
import { registerDiscoveryTools } from "./tools/discovery.js";
import { registerAgentTools } from "./tools/agents.js";
import { registerAgentConfigTools } from "./tools/agentConfig.js";
import { registerCallingTools } from "./tools/calling.js";
import { registerCampaignTools } from "./tools/campaigns.js";
import { registerLeadTools } from "./tools/leads.js";
import { createRequire } from "node:module";

const { version } = createRequire(import.meta.url)("../package.json") as { version: string };

async function main() {
  const config = loadConfig();
  const client = new VaniraClient(config);

  const server = new McpServer({
    name: "vanira",
    version,
  });

  registerDiscoveryTools(server, client);
  registerAgentTools(server, client);
  registerAgentConfigTools(server, client);
  registerCallingTools(server, client);
  registerCampaignTools(server, client);
  registerLeadTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  // MCP uses stdout for protocol — log errors to stderr only.
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});