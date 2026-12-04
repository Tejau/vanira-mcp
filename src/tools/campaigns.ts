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

  register(server,
    "list_campaign_leads",
    "List the leads (prospects) in one campaign with their call status (GET /campaigns/:id/prospects), 25 per page by default.",
    {
      campaign_id: z.string().uuid().describe("Campaign UUID."),
      status: z.string().optional().describe("Only leads with this status, e.g. pending, completed, failed."),
      limit: z.number().int().min(1).max(100).optional().describe("Page size, default 25."),
      offset: z.number().int().min(0).optional().describe("Rows to skip."),
    },
    async ({ campaign_id, status, limit, offset }) =>
      run(() => client.get(`/campaigns/${campaign_id}/prospects`, { status, limit: limit ?? 25, offset })),
  );

  register(server,
    "create_campaign",
    `Create an outbound calling campaign (POST /campaigns): one agent calls a list of leads (up to 50 here) inside a daily call window. It is created paused unless start_now is true or scheduled_start_time is set; then the agent starts calling, using paid minutes. ${RESPONSIBILITY} Confirm the agent, the leads and the timing with the user first.`,
    {
      name: z.string().min(1).describe("Campaign name."),
      agent_id: z.string().uuid().describe("Agent that makes the calls."),
      leads: z.array(lead).min(1).max(50).describe("People to call."),
      timezone: z.string().optional().describe("IANA timezone, default Asia/Kolkata."),
      call_hours_start: z.string().optional().describe("Daily window start, HH:MM (earliest 09:00). Default 09:00."),
      call_hours_end: z.string().optional().describe("Daily window end, HH:MM (latest 20:30). Default 20:30."),
      call_days: z.array(z.string()).optional().describe('Weekdays to call, e.g. ["Mon", "Tue"]. Default Mon to Fri.'),
      max_concurrent_calls: z.number().int().min(1).max(20).optional().describe("Calls at the same time, default 2."),
      retry_no_answer: z.boolean().optional().describe("Call again when nobody answers. Default false."),
      max_retries_no_answer: z.number().int().min(0).max(5).optional().describe("How many retries when nobody answers."),
      start_now: z.boolean().optional().describe("Start calling right away. Default false (created paused)."),
      scheduled_start_time: z.string().optional().describe("Start automatically at this time, ISO 8601, e.g. 2026-12-10T09:30:00+05:30."),
    },
    async (a) =>
      run(async () => {
        const body: Record<string, unknown> = {
          name: a.name,
          agent_id: a.agent_id,
          candidates: leadRows(a.leads).map((r) => ({
            name: r.name,
            phone: r.phone,
            prospect_data: Object.entries(r.details).map(([key, value]) => ({ key, value })),
          })),
          use_vanira_managed: true,
          start_campaign: Boolean(a.start_now),
        };
        for (const k of ["timezone", "call_hours_start", "call_hours_end", "call_days", "max_concurrent_calls", "scheduled_start_time"] as const) {
          const v = a[k];
          if (v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)) body[k] = v;
        }
        if (a.retry_no_answer) {
          body.retry_no_answer_calls = true;
          body.max_retries_no_answer = a.max_retries_no_answer || 1;
        }
        return client.post("/campaigns", body);
      }),
  );

  register(server,
    "add_campaign_leads",
    `Add leads to an existing campaign (POST /campaigns/:id/add-prospects), up to 50 per call. If the campaign is running, the agent will call them too. ${RESPONSIBILITY}`,
    {
      campaign_id: z.string().uuid().describe("Campaign UUID."),
      leads: z.array(lead).min(1).max(50).describe("People to add."),
    },
    async ({ campaign_id, leads }) =>
      run(() =>
        client.post(`/campaigns/${campaign_id}/add-prospects`, {
          prospects: leadRows(leads).map((r) => ({
            name: r.name,
            phone: r.phone,
            extra_details: Object.keys(r.details).length ? r.details : null,
          })),
        }),
      ),
  );

  const action = (name: string, path: string, description: string) =>
    register(server, name, description, { campaign_id: z.string().uuid().describe("Campaign UUID.") }, async ({ campaign_id }) =>
      run(() => client.post(`/campaigns/${campaign_id}/${path}`)),
    );
  action("start_campaign", "start", `Start a campaign now (POST /campaigns/:id/start): the agent begins calling its leads inside the call window, using paid minutes. ${RESPONSIBILITY} Confirm with the user first.`);
  action("pause_campaign", "pause", "Pause a running campaign (POST /campaigns/:id/pause): no new calls start until it is resumed. Calls already in progress finish.");
  action("resume_campaign", "resume", `Resume a paused campaign (POST /campaigns/:id/resume): the agent starts calling its remaining leads again. ${RESPONSIBILITY}`);

  register(server,
    "schedule_campaign_start",
    `Make a campaign start calling automatically at a set time (POST /campaigns/:id/schedule-start). ${RESPONSIBILITY} Confirm the time with the user first.`,
    {
      campaign_id: z.string().uuid().describe("Campaign UUID."),
      scheduled_start_time: z.string().describe("ISO 8601 time, e.g. 2026-12-10T09:30:00+05:30."),
    },
    async ({ campaign_id, scheduled_start_time }) =>
      run(() => client.post(`/campaigns/${campaign_id}/schedule-start`, { scheduled_start_time })),
  );
}

const RESPONSIBILITY =
  "The account owner is responsible for having the consent the law requires to call these numbers with an AI agent, and for any AI-disclosure and call-recording notices (set them in the agent's welcome message in Vanira).";

const E164 = /^\+[1-9]\d{6,14}$/;

const lead = z.object({
  name: z.string().min(1).describe("Lead name."),
  phone: z.string().describe("Phone number, E.164 (e.g. +919876543210)."),
  details: z.record(z.string(), z.unknown()).optional().describe('Optional extra fields the agent can use, e.g. {"city": "Pune"}.'),
});

function leadRows(leads: z.infer<typeof lead>[]) {
  return leads.map((l) => {
    const phone = l.phone.replace(/[\s\-()]/g, "");
    if (!E164.test(phone)) throw new Error(`${l.name}: phone must be E.164, e.g. +919876543210 (got ${l.phone}).`);
    return { name: l.name.trim(), phone, details: l.details ?? {} };
  });
}

async function run(fn: () => Promise<unknown>) {
  try {
    return jsonResult(await fn());
  } catch (err) {
    return errorResult(err);
  }
}
