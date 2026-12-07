import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VaniraClient } from "../client.js";
import { errorResult, jsonResult } from "../client.js";
import { register } from "./register.js";

const providerModel = z.object({
  provider: z.string(),
  model: z.string(),
});

const providerVoice = z.object({
  provider: z.string(),
  name: z.string(),
});

export function registerAgentConfigTools(server: McpServer, client: VaniraClient) {
  register(server,
    "update_agent",
    "Patch an agent: name, prompts, welcome, language, voice, model, STT, temperature, active, etc. (PATCH /assistant/:id).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      name: z.string().optional().describe("Display name."),
      welcome_message: z.string().optional().describe("First sentence when the call connects."),
      agent_prompt: z.string().optional().describe("Main system prompt."),
      inbound_prompt: z.string().optional().describe("Optional inbound-only prompt."),
      language: z.string().optional().describe("Language code, e.g. en, hi, te."),
      duty: z.enum(["sales", "support"]).optional().describe("sales or support."),
      purpose: z.string().optional().describe("Short purpose label."),
      active: z.boolean().optional().describe("Whether the agent is active."),
      voice: providerVoice.optional().describe("TTS voice { provider, name } from list_voices."),
      model: providerModel.optional().describe("LLM config."),
      transcription: providerModel.optional().describe("STT config, e.g. { provider: SARVAM, model: saaras:v4 }."),
      temperature: z.number().min(0).max(2).optional().describe("LLM temperature."),
      max_tokens: z.number().int().min(1).max(128000).optional().describe("LLM max tokens."),
      stt_mode: z.enum(["translit", "transcribe", "codemix"]).optional().describe("Sarvam STT output mode."),
      ambient_noise_type: z.enum(["none", "quiet_office", "call_center", "traffic"]).optional(),
      ambient_noise_volume: z.number().min(0).max(1).optional(),
      enable_smart_turn: z.boolean().optional(),
    },
    async (args) => {
      try {
        const body: Record<string, unknown> = {};
        for (const k of [
          "name", "welcome_message", "agent_prompt", "inbound_prompt", "language", "purpose",
          "active", "voice", "model", "transcription", "temperature", "max_tokens", "stt_mode",
          "ambient_noise_type", "ambient_noise_volume", "enable_smart_turn",
        ] as const) {
          if (args[k] !== undefined && args[k] !== "") body[k] = args[k];
        }
        if (args.duty) body.duty = args.duty.toUpperCase();
        if (!Object.keys(body).length) return errorResult(new Error("Provide at least one field to update."));
        return jsonResult(await client.patch(`/assistant/${args.agent_id}`, body));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "delete_agent",
    "Permanently delete an agent (DELETE /assistant/:id). Confirm with the user first.",
    { agent_id: z.string().uuid().describe("Agent UUID.") },
    async ({ agent_id }) => {
      try {
        return jsonResult(await client.delete(`/assistant/${agent_id}`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "duplicate_agent",
    "Copy an agent you own (or a public agent) into this account (POST /assistant/duplicate-agent).",
    {
      agent_id: z.string().uuid().describe("Source agent UUID."),
      name: z.string().optional().describe("Optional name for the copy."),
    },
    async ({ agent_id, name }) => {
      try {
        const body: Record<string, unknown> = { agent_id };
        if (name) body.name = name;
        return jsonResult(await client.post("/assistant/duplicate-agent", body));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_agent_parts",
    "List named prompt sections for an agent (GET /assistant/:id/parts).",
    { agent_id: z.string().uuid().describe("Agent UUID.") },
    async ({ agent_id }) => {
      try {
        return jsonResult(await client.get(`/assistant/${agent_id}/parts`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "upsert_agent_part",
    "Create or replace one prompt part by key (POST /assistant/:id/parts).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      key: z.string().min(1).describe("Part key, e.g. identity, goal, call_flow."),
      value: z.string().min(1).describe("Part body."),
    },
    async ({ agent_id, key, value }) => {
      try {
        return jsonResult(await client.post(`/assistant/${agent_id}/parts`, { key, value }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "delete_agent_part",
    "Remove one prompt part by key (DELETE /assistant/:id/parts/:key).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      key: z.string().min(1).describe("Part key to delete."),
    },
    async ({ agent_id, key }) => {
      try {
        await client.delete(`/assistant/${agent_id}/parts/${encodeURIComponent(key)}`);
        return jsonResult({ ok: true, deleted_key: key });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_client_tools",
    "List tools (actions) on this account (GET /tools).",
    {},
    async () => {
      try {
        return jsonResult(await client.get("/tools"));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_agent_tools",
    "List tools attached to an agent (GET /assistant/:id/tools).",
    { agent_id: z.string().uuid().describe("Agent UUID.") },
    async ({ agent_id }) => {
      try {
        return jsonResult(await client.get(`/assistant/${agent_id}/tools`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "attach_agent_tool",
    "Attach an existing account tool to an agent (POST /assistant/:id/tools).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      tool_id: z.string().uuid().describe("Tool UUID from list_client_tools or create_tool_from_preset."),
    },
    async ({ agent_id, tool_id }) => {
      try {
        return jsonResult(await client.post(`/assistant/${agent_id}/tools`, { tool_id }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "detach_agent_tool",
    "Detach a tool from an agent using the agent_action id from list_agent_tools (DELETE /assistant/:id/tools/:agent_action_id).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      agent_action_id: z.string().min(1).describe("agent_actions id from list_agent_tools (field id)."),
    },
    async ({ agent_id, agent_action_id }) => {
      try {
        await client.delete(`/assistant/${agent_id}/tools/${agent_action_id}`);
        return jsonResult({ ok: true, detached: agent_action_id });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "create_tool_from_preset",
    "Create a client tool from an SDK preset (POST /tools via catalog defaults). Optionally attach to an agent.",
    {
      preset_id: z.string().min(1).describe("Preset id from list_tool_presets / get_tool_preset_catalog."),
      preset_config: z.record(z.string(), z.unknown()).optional().describe("Optional static preset config and tool_name / tool_description / execution_mode."),
      name: z.string().optional().describe("Optional tool name override."),
      description: z.string().optional().describe("Optional tool description override."),
      agent_id: z.string().uuid().optional().describe("If set, attach the new tool to this agent."),
    },
    async (args) => {
      try {
        // Build via discovery catalog + POST /tools using the hosted helper path:
        // client_fields.preset_id is what the SDK reads; mirror create_tool_from_preset on the API MCP.
        const catalog = await client.get<{ presets?: { preset_id: string; default_tool_name?: string; default_tool_description?: string; default_execution_mode?: string; config_fields?: { key: string; default?: unknown; required?: boolean }[]; llm_parameters?: { name: string; type?: string; description?: string; required?: boolean }[] }[] }>(
          "/discovery/tool-presets",
          { search: args.preset_id },
        );
        const preset = (catalog.presets || []).find((p) => p.preset_id === args.preset_id);
        if (!preset) return errorResult(new Error(`Unknown preset_id '${args.preset_id}'. Use get_tool_preset_catalog.`));

        const config = { ...(args.preset_config || {}) } as Record<string, unknown>;
        if (args.name) config.tool_name = args.name;
        if (args.description) config.tool_description = args.description;

        const llmNames = new Set((preset.llm_parameters || []).map((p) => p.name));
        const client_fields: Record<string, unknown> = { preset_id: args.preset_id };
        for (const field of preset.config_fields || []) {
          if (llmNames.has(field.key)) continue;
          if (config[field.key] != null) client_fields[field.key] = config[field.key];
          else if (field.default != null && field.default !== "") client_fields[field.key] = field.default;
          else if (field.required) client_fields[field.key] = "";
        }

        const name = String(config.tool_name || preset.default_tool_name || args.preset_id).trim();
        const description = String(config.tool_description || preset.default_tool_description || name).trim();
        let execution_mode = String(config.execution_mode || preset.default_execution_mode || "fire_and_forget");
        if (execution_mode !== "blocking" && execution_mode !== "fire_and_forget") {
          execution_mode = preset.default_execution_mode || "fire_and_forget";
        }

        const body = {
          name,
          description,
          type: "client",
          execution_mode,
          channels: ["voice_web", "voice_telephony"],
          parameters: (preset.llm_parameters || []).map((p) => ({
            name: p.name,
            type: p.type || "string",
            description: p.description || "",
            required: Boolean(p.required),
          })),
          client_fields,
        };

        const created = await client.post<Record<string, unknown>>("/tools", body);
        if (args.agent_id && created && typeof created.id === "string") {
          const attached = await client.post(`/assistant/${args.agent_id}/tools`, { tool_id: created.id });
          return jsonResult({ ...created, attached, agent_id: args.agent_id });
        }
        return jsonResult(created);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "get_human_transfer_rules",
    "Get human-transfer settings for an agent (GET /assistant/:id/human-transfer-rules).",
    { agent_id: z.string().uuid().describe("Agent UUID.") },
    async ({ agent_id }) => {
      try {
        return jsonResult(await client.get(`/assistant/${agent_id}/human-transfer-rules`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "set_human_transfer_rules",
    "Enable/disable warm transfer to a phone number (PUT /assistant/:id/human-transfer-rules).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      enabled: z.boolean().describe("Turn human transfer on or off."),
      to_number: z.string().optional().describe("Destination phone. Required when enabled."),
      description: z.string().optional().describe("When the agent should transfer."),
      notify_whatsapp: z.boolean().optional(),
      whatsapp_message_template: z.string().optional(),
    },
    async (args) => {
      try {
        const body: Record<string, unknown> = { enabled: args.enabled };
        if (args.to_number) body.to_number = args.to_number;
        if (args.description) body.description = args.description;
        if (args.notify_whatsapp !== undefined) body.notify_whatsapp = args.notify_whatsapp;
        if (args.whatsapp_message_template) body.whatsapp_message_template = args.whatsapp_message_template;
        return jsonResult(await client.put(`/assistant/${args.agent_id}/human-transfer-rules`, body));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_tts_replacements",
    "List TTS pronunciation replacements (GET /assistant/:id/tts-replacement-dictionary).",
    { agent_id: z.string().uuid().describe("Agent UUID.") },
    async ({ agent_id }) => {
      try {
        return jsonResult(await client.get(`/assistant/${agent_id}/tts-replacement-dictionary`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "create_tts_replacement",
    "Add a TTS pronunciation replacement (POST /assistant/:id/tts-replacement-dictionary).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      match_text: z.string().min(1).describe("Substring to find in TTS input."),
      replacement: z.string().min(1).describe("Spoken form sent to TTS instead."),
    },
    async ({ agent_id, match_text, replacement }) => {
      try {
        return jsonResult(await client.post(`/assistant/${agent_id}/tts-replacement-dictionary`, { match_text, replacement }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "delete_tts_replacement",
    "Delete a TTS replacement entry (DELETE /assistant/tts-replacement-dictionary/:entry_id).",
    { entry_id: z.string().uuid().describe("TTS replacement entry UUID.") },
    async ({ entry_id }) => {
      try {
        await client.delete(`/assistant/tts-replacement-dictionary/${entry_id}`);
        return jsonResult({ ok: true, deleted: entry_id });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_data_collection",
    "List post-call data extraction fields (GET /assistant/:id/data-collection).",
    { agent_id: z.string().uuid().describe("Agent UUID.") },
    async ({ agent_id }) => {
      try {
        return jsonResult(await client.get(`/assistant/${agent_id}/data-collection`));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "create_data_collection",
    "Add a post-call extraction field (POST /assistant/:id/data-collection).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      key: z.string().min(1).describe("Storage key, e.g. budget."),
      prompt: z.string().min(1).describe("Extraction prompt."),
      data_type: z.enum(["string", "boolean", "number", "enum"]).optional(),
      store_to_prospect: z.boolean().optional(),
      is_active: z.boolean().optional(),
    },
    async (args) => {
      try {
        const body: Record<string, unknown> = {
          key: args.key,
          prompt: args.prompt,
          data_type: args.data_type || "string",
        };
        if (args.store_to_prospect !== undefined) body.store_to_prospect = args.store_to_prospect;
        if (args.is_active !== undefined) body.is_active = args.is_active;
        return jsonResult(await client.post(`/assistant/${args.agent_id}/data-collection`, body));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "delete_data_collection",
    "Delete a data-collection field (DELETE /assistant/data-collection/:collection_id).",
    { collection_id: z.string().uuid().describe("Data collection UUID.") },
    async ({ collection_id }) => {
      try {
        await client.delete(`/assistant/data-collection/${collection_id}`);
        return jsonResult({ ok: true, deleted: collection_id });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_prompt_history",
    "List saved prompt versions (GET /assistant/:id/prompt-history).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      field: z.enum(["agent_prompt", "inbound_prompt"]).describe("Which prompt field."),
      limit: z.number().int().min(1).max(50).optional(),
    },
    async ({ agent_id, field, limit }) => {
      try {
        return jsonResult(await client.get(`/assistant/${agent_id}/prompt-history`, { field, limit: limit ?? 50 }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "restore_prompt_history",
    "Restore a prior prompt version (POST /assistant/:id/prompt-history/:edit_id/restore).",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
      edit_id: z.string().uuid().describe("History entry UUID."),
      field: z.enum(["agent_prompt", "inbound_prompt"]).describe("Which prompt field to restore."),
      version_name: z.string().optional().describe("Optional label for the restore save."),
    },
    async ({ agent_id, edit_id, field, version_name }) => {
      try {
        const body: Record<string, unknown> = { field };
        if (version_name) body.version_name = version_name;
        return jsonResult(await client.post(`/assistant/${agent_id}/prompt-history/${edit_id}/restore`, body));
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}
