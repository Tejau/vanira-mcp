import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VaniraClient } from "../client.js";
import { errorResult, jsonResult } from "../client.js";
import { register } from "./register.js";

export function registerDiscoveryTools(server: McpServer, client: VaniraClient) {
  register(server,
    "list_voices",
    "List active TTS voices from Vanira discovery. Use when picking a voice for an agent. Inactive TTS providers are excluded by the API.",
    {
      provider: z
        .string()
        .optional()
        .describe("Optional filter, e.g. SARVAM, CARTESIA, ELEVENLABS (case-insensitive substring on tts_provider)."),
      language: z
        .string()
        .optional()
        .describe("Optional language filter, e.g. te, hi, en (matches language / primary language loosely)."),
      limit: z.number().int().min(1).max(200).optional().describe("Max voices to return after filtering. Default 50."),
    },
    async ({ provider, language, limit }) => {
      try {
        const data = await client.get<{ voices?: unknown[] }>("/discovery/voices");
        let voices = Array.isArray(data?.voices) ? data.voices : [];
        if (provider) {
          const p = provider.toLowerCase();
          voices = voices.filter((v) => {
            const row = v as { tts_provider?: string };
            return String(row.tts_provider || "")
              .toLowerCase()
              .includes(p);
          });
        }
        if (language) {
          const lang = language.toLowerCase();
          voices = voices.filter((v) => {
            const row = v as {
              language?: string;
              previews?: { language?: string }[];
            };
            const primary = String(row.language || "").toLowerCase();
            if (primary.includes(lang)) return true;
            return (row.previews || []).some((pr) =>
              String(pr.language || "")
                .toLowerCase()
                .includes(lang),
            );
          });
        }
        const max = limit ?? 50;
        return jsonResult({
          count: voices.length,
          voices: voices.slice(0, max).map((v) => {
            const row = v as Record<string, unknown>;
            return {
              id: row.id,
              name: row.name,
              tts_provider: row.tts_provider,
              language: row.language,
              status: row.status,
              previews: row.previews,
            };
          }),
        });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_models",
    "List active LLM / AI models available for Vanira agents (GET /discovery/models).",
    {
      provider: z
        .string()
        .optional()
        .describe("Optional filter, e.g. AZURE, OPENAI (substring on ai_provider)."),
    },
    async ({ provider }) => {
      try {
        const data = await client.get<{ models?: unknown[] }>("/discovery/models");
        let models = Array.isArray(data?.models) ? data.models : [];
        if (provider) {
          const p = provider.toLowerCase();
          models = models.filter((m) =>
            String((m as { ai_provider?: string }).ai_provider || "")
              .toLowerCase()
              .includes(p),
          );
        }
        return jsonResult({ count: models.length, models });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_transcription_models",
    "List active speech-to-text (STT) models (GET /discovery/transcription-models). Prefer saaras:v4 (SARVAM) for phone agents.",
    {
      provider: z.string().optional().describe("Optional filter, e.g. SARVAM, DEEPGRAM."),
    },
    async ({ provider }) => {
      try {
        const data = await client.get<{ models?: unknown[] }>("/discovery/transcription-models");
        let models = Array.isArray(data?.models) ? data.models : [];
        if (provider) {
          const p = provider.toLowerCase();
          models = models.filter((m) =>
            String((m as { provider?: string }).provider || "")
              .toLowerCase()
              .includes(p),
          );
        }
        return jsonResult({ count: models.length, models });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "list_tool_presets",
    "List Vanira SDK UI presets (GET /discovery/tool-presets). Pass a preset_id to create_tool_from_preset.",
    {
      search: z.string().optional().describe("Optional filter on preset id or name."),
    },
    async ({ search }) => {
      try {
        return jsonResult(await client.get("/discovery/tool-presets", { search }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  register(server,
    "get_tool_preset_catalog",
    "Fetch the SDK tool preset catalog via GET /discovery/tool-presets (same as list_tool_presets). Use a returned preset_id with create_tool_from_preset.",
    {
      search: z.string().optional().describe("Optional filter on preset id or name."),
    },
    async ({ search }) => {
      try {
        return jsonResult(await client.get("/discovery/tool-presets", { search }));
      } catch (err) {
        return errorResult(err);
      }
    },
  );
}