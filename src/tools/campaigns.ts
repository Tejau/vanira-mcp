import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VaniraClient } from "../client.js";
import { errorResult, jsonResult, page } from "../client.js";
import { register } from "./register.js";

export function registerCampaignTools(server: McpServer, client: VaniraClient) {
  register(server,
    "list_campaigns",
    "List outbound calling campaigns with lead and call counts (GET /campaigns), 50 per page by default.",
    {
      limit: z.number().int().min(1).max(200).optional().describe("Page size, default 50."),
      offset: z.number().int().min(0).optional().describe("Rows to skip."),
      status: z.string().optional().describe("Only campaigns with this status, e.g. active, paused, completed."),
    },
    async ({ limit, offset, status }) => {
      try {
        const data = await client.get<{ data?: unknown[] }>("/campaigns");
        return jsonResult(page(data?.data, { limit, offset, status, statusKey: "status" }, "campaigns"));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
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