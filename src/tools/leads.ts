import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VaniraClient } from "../client.js";
import { errorResult, jsonResult } from "../client.js";

export function registerLeadTools(server: McpServer, client: VaniraClient) {
  server.tool(
    "list_leads",
    "List CRM leads for the authenticated client (GET /leads). Scope: leads:read.",
    {
      limit: z.number().int().min(1).max(500).optional().describe("Optional page size if supported."),
      offset: z.number().int().min(0).optional().describe("Optional offset if supported."),
      search: z.string().optional().describe("Optional name/phone search if supported by API."),
    },
    async ({ limit, offset, search }) => {
      try {
        const data = await client.get("/leads", { limit, offset, search });
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "get_lead",
    "Get one lead by UUID (GET /leads/:id).",
    {
      lead_id: z.string().uuid().describe("Lead UUID."),
    },
    async ({ lead_id }) => {
      try {
        const data = await client.get(`/leads/${lead_id}`);
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.tool(
    "list_lead_groups",
    "List lead groups for the client (GET /leads/groups).",
    {},
    async () => {
      try {
        const data = await client.get("/leads/groups");
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}