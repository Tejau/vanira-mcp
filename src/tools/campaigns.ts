import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VaniraClient } from "../client.js";
import { errorResult, jsonResult } from "../client.js";

export function registerCampaignTools(server: McpServer, client: VaniraClient) {
  server.tool(
    "list_campaigns",
    "List outbound calling campaigns for the authenticated client (GET /campaigns).",
    {
      limit: z.number().int().min(1).max(200).optional().describe("Optional page size if supported by API."),
      offset: z.number().int().min(0).optional().describe("Optional offset if supported by API."),
      status: z.string().optional().describe("Optional status filter if supported (e.g. active, paused)."),
    },
    async ({ limit, offset, status }) => {
      try {
        const data = await client.get("/campaigns", { limit, offset, status });
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "get_campaign",
    "Get one campaign by UUID including prospect / call stats (GET /campaigns/:id).",
    {
      campaign_id: z.string().uuid().describe("Campaign UUID."),
    },
    async ({ campaign_id }) => {
      try {
        const data = await client.get(`/campaigns/${campaign_id}`);
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}