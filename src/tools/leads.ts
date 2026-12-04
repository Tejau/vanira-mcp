import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VaniraClient } from "../client.js";
import { errorResult, jsonResult, page } from "../client.js";
import { register } from "./register.js";

export function registerLeadTools(server: McpServer, client: VaniraClient) {
  register(server,
    "list_leads",
    "List CRM leads (GET /leads), 50 per page by default. search matches any field (name, phone, email).",
    {
      limit: z.number().int().min(1).max(200).optional().describe("Page size, default 50."),
      offset: z.number().int().min(0).optional().describe("Rows to skip."),
      search: z.string().optional().describe("Case-insensitive text to match."),
    },
    async ({ limit, offset, search }) => {
      try {
        const data = await client.get<{ leads?: unknown[] }>("/leads");
        return jsonResult(page(data?.leads, { limit, offset, search }, "leads"));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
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

  register(server,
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