import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import type { ZodRawShape } from "zod";

/** Title and safety hints for every tool (shown to the user by MCP hosts before a call). */
const TOOLS: Record<string, { title: string } & ToolAnnotations> = {
  list_voices: { title: "List voices", readOnlyHint: true },
  list_models: { title: "List AI models", readOnlyHint: true },
  list_transcription_models: { title: "List speech-to-text models", readOnlyHint: true },
  list_tool_presets: { title: "List SDK tool presets", readOnlyHint: true },
  get_tool_preset_catalog: { title: "Get tool preset catalog (API)", readOnlyHint: true },
  list_agents: { title: "List agents", readOnlyHint: true },
  get_agent: { title: "Get agent", readOnlyHint: true },
  create_calling_agent: {
    title: "Create calling agent",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
  },
  update_agent: { title: "Update agent", readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  delete_agent: { title: "Delete agent", readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  duplicate_agent: { title: "Duplicate agent", readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  list_agent_parts: { title: "List agent prompt parts", readOnlyHint: true },
  upsert_agent_part: { title: "Upsert agent prompt part", readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  delete_agent_part: { title: "Delete agent prompt part", readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  list_client_tools: { title: "List account tools", readOnlyHint: true },
  list_agent_tools: { title: "List agent tools", readOnlyHint: true },
  attach_agent_tool: { title: "Attach tool to agent", readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  detach_agent_tool: { title: "Detach tool from agent", readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  create_tool_from_preset: { title: "Create tool from preset", readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  get_human_transfer_rules: { title: "Get human transfer rules", readOnlyHint: true },
  set_human_transfer_rules: { title: "Set human transfer rules", readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  list_tts_replacements: { title: "List TTS replacements", readOnlyHint: true },
  create_tts_replacement: { title: "Create TTS replacement", readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  delete_tts_replacement: { title: "Delete TTS replacement", readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  list_data_collection: { title: "List data collection fields", readOnlyHint: true },
  create_data_collection: { title: "Create data collection field", readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  delete_data_collection: { title: "Delete data collection field", readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  list_prompt_history: { title: "List prompt history", readOnlyHint: true },
  restore_prompt_history: { title: "Restore prompt history", readOnlyHint: false, destructiveHint: false, idempotentHint: false },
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
