import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VaniraClient } from "../client.js";
import { errorResult, jsonResult } from "../client.js";
import { register } from "./register.js";

export function registerAgentTools(server: McpServer, client: VaniraClient) {
  register(server,
    "list_agents",
    "List Vanira agents for the authenticated client. Filter with kind=calling_agent or digital_human (digital avatar).",
    {
      kind: z
        .enum(["calling_agent", "digital_human"])
        .optional()
        .describe("Only return this agent kind."),
      search: z.string().optional().describe("Case-insensitive name search."),
      limit: z.number().int().min(1).max(100).optional().describe("Page size (1–100)."),
      offset: z.number().int().min(0).optional().describe("Rows to skip."),
    },
    async ({ kind, search, limit, offset }) => {
      try {
        const data = await client.get("/assistant", { kind, search, limit, offset });
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "get_agent",
    "Get one Vanira agent by UUID (GET /assistant/:id), including prompt, voice, model, and transcription.",
    {
      agent_id: z.string().uuid().describe("Agent UUID."),
    },
    async ({ agent_id }) => {
      try {
        const data = await client.get(`/assistant/${agent_id}`);
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "create_calling_agent",
    "Create a phone / telephony voice agent (POST /assistant). Defaults to AZURE gpt-4.1-mini and Sarvam telephony STT when model/transcription omitted.",
    {
      name: z.string().min(1).describe("Display name for the agent."),
      agent_prompt: z.string().min(1).describe("System prompt / instructions for the agent."),
      welcome_message: z
        .string()
        .min(1)
        .describe("First sentence spoken when the call connects. Prefer Hello over Hi for phone."),
      purpose: z.string().optional().describe("Short purpose label."),
      language: z.string().optional().describe("Language code, e.g. en, hi, te, or en-US."),
      duty: z
        .enum(["sales", "support"])
        .optional()
        .describe("sales for outbound-style, support for inbound-style. Default sales."),
      voice_id: z.string().uuid().optional().describe("tts_voices UUID. Prefer Cartesia Ramya for te/hi, Sarvam shubh for English."),
      voice: z
        .object({
          provider: z.string(),
          name: z.string(),
        })
        .optional()
        .describe("Alternative to voice_id: { provider, name } from list_voices."),
      model: z
        .object({
          provider: z.string(),
          model: z.string(),
        })
        .optional()
        .describe("LLM config, e.g. { provider: AZURE, model: gpt-4.1-mini }."),
      transcription: z
        .object({
          provider: z.string(),
          model: z.string(),
        })
        .optional()
        .describe("STT config. Recommended: { provider: SARVAM, model: sarvam-saaras-realtime-v4-telephony }."),
    },
    async (args) => {
      try {
        const body: Record<string, unknown> = {
          name: args.name,
          agent_prompt: args.agent_prompt,
          welcome_message: args.welcome_message,
          purpose: args.purpose || args.name,
          language: args.language || "en",
          duty: (args.duty || "sales").toUpperCase(),
          type: "voice",
          model: args.model || { provider: "AZURE", model: "gpt-4.1-mini" },
          transcription: args.transcription || {
            provider: "SARVAM",
            model: "sarvam-saaras-realtime-v4-telephony",
          },
        };
        if (args.voice_id) body.voice_id = args.voice_id;
        if (args.voice) body.voice = args.voice;
        const data = await client.post("/assistant", body);
        return jsonResult(data);
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}