import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import type { ZodRawShape } from "zod";

/** Title and safety hints for every tool (shown to the user by MCP hosts before a call). */
const TOOLS: Record<string, { title: string } & ToolAnnotations> = {
  list_voices: { title: "List voices", readOnlyHint: true },
  list_models: { title: "List AI models", readOnlyHint: true },
  list_transcription_models: { title: "List speech-to-text models", readOnlyHint: true },
  list_agents: { title: "List agents", readOnlyHint: true },
  get_agent: { title: "Get agent", readOnlyHint: true },
  create_calling_agent: {
    title: "Create calling agent",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
  },
  trigger_call: {
    title: "Place a phone call",
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: true,
  },
  list_calls: { title: "List calls", readOnlyHint: true },
  get_call: { title: "Get call", readOnlyHint: true },
  list_campaigns: { title: "List campaigns", readOnlyHint: true },
  get_campaign: { title: "Get campaign", readOnlyHint: true },
  list_campaign_leads: { title: "List campaign leads", readOnlyHint: true },
  create_campaign: { title: "Create campaign", readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true },
  add_campaign_leads: { title: "Add leads to campaign", readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true },
  start_campaign: { title: "Start campaign", readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true },
  schedule_campaign_start: { title: "Schedule campaign start", readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true },
  pause_campaign: { title: "Pause campaign", readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  resume_campaign: { title: "Resume campaign", readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
  list_leads: { title: "List leads", readOnlyHint: true },
  get_lead: { title: "Get lead", readOnlyHint: true },
  list_lead_groups: { title: "List lead groups", readOnlyHint: true },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Handler = (args: any) => Promise<any>;

/** server.registerTool with the title and annotations from TOOLS. */
export function register(
  server: McpServer,
  name: string,
  description: string,
  inputSchema: ZodRawShape,
  handler: Handler,
) {
  const meta = TOOLS[name];
  if (!meta) throw new Error(`Add ${name} to TOOLS in register.ts`);
  const { title, ...hints } = meta;
  const annotations: ToolAnnotations = { title, openWorldHint: false, ...hints };
  server.registerTool(name, { title, description, inputSchema, annotations }, handler);
}

export const TOOL_NAMES = Object.keys(TOOLS);
