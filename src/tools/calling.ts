import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VaniraClient } from "../client.js";
import { errorResult, jsonResult } from "../client.js";
import { register } from "./register.js";

export function registerCallingTools(server: McpServer, client: VaniraClient) {
  register(server,
    "trigger_call",
    "Place a REAL outbound phone call (type sip) or start a browser WebRTC session (type web) with an agent (POST /calls/create). The agent speaks exactly as configured in Vanira. A sip call uses paid call minutes. The account owner is responsible for having the consent the law requires to call the number with an AI agent, and for any AI-disclosure and call-recording notices (set them in the agent's welcome message). Confirm the number and agent with the user first. Numbers must be E.164, e.g. +919876543210.",
    {
      agent_id: z.string().uuid().describe("Agent UUID that will handle the call."),
      type: z.enum(["sip", "web"]).describe("sip = outbound phone call; web = browser WebRTC session."),
      to: z
        .string()
        .optional()
        .describe("E.164 destination number. Required when type=sip."),
      name: z.string().optional().describe("Callee display name for prospect / logging."),
      from_number: z
        .string()
        .optional()
        .describe("Optional provisioned DID (E.164). If omitted, Vanira picks a managed number."),
      prospect_id: z.string().uuid().optional().describe("Optional existing prospect UUID."),
    },
    async ({ agent_id, type, to, name, from_number, prospect_id }) => {
      try {
        if (type === "sip" && !to) {
          return errorResult(new Error("to is required when type is sip (E.164 phone number)."));
        }
        const body: Record<string, unknown> = {
          agent_id,
          type,
        };
        if (prospect_id) body.prospect_id = prospect_id;
        if (type === "sip") {
          body.sip_data = {
            to,
            name: name || "Unknown",
            ...(from_number ? { from_number } : {}),
          };
        }
        const data = await client.post("/calls/create", body);
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_calls",
    "List recent calls for the authenticated client (GET /calls). Requires secret key, not publishable key.",
    {
      agent_id: z.string().uuid().optional().describe("Filter by agent UUID."),
      status: z
        .enum(["triggered", "in-progress", "completed", "failed"])
        .optional()
        .describe("Filter by call status."),
      limit: z.number().int().min(1).max(500).optional().describe("Page size. Default API 100, max 500."),
      offset: z.number().int().min(0).optional().describe("Pagination offset."),
    },
    async ({ agent_id, status, limit, offset }) => {
      try {
        const data = await client.get("/calls", { agent_id, status, limit, offset });
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "get_call",
    "Get one call by UUID (GET /calls/:id), including status and related metadata.",
    {
      call_id: z.string().uuid().describe("Call UUID returned by trigger_call / POST /calls/create."),
    },
    async ({ call_id }) => {
      try {
        const data = await client.get(`/calls/${call_id}`);
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}