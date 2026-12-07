# @vanira/mcp

Official [Model Context Protocol](https://modelcontextprotocol.io) server for the **Vanira** voice AI API.

Use it from **Cursor**, **Claude Desktop**, or any MCP host to list voices/models, manage agents, trigger phone calls, and inspect campaigns and leads — against your live Vanira account.

```text
Cursor / Claude  →  @vanira/mcp  →  https://api.vanira.io
                                      (X-API-Key: sk_live_*)
```

## Tools (v0.6)

Every tool has a title and MCP annotations: list/get tools are read-only; call-placing tools are marked destructive. Agent configure tools (update, parts, presets/tools, human transfer, TTS, data collection, prompt history) match the hosted `POST /mcp` server.

| Tool | API |
|------|-----|
| `list_voices` | `GET /discovery/voices` |
| `list_models` | `GET /discovery/models` |
| `list_transcription_models` | `GET /discovery/transcription-models` |
| `list_tool_presets` / `get_tool_preset_catalog` | `GET /discovery/tool-presets` |
| `list_agents` / `get_agent` | `GET /assistant` · `GET /assistant/:id` |
| `create_calling_agent` / `update_agent` / `delete_agent` / `duplicate_agent` | `POST/PATCH/DELETE /assistant` · `POST /assistant/duplicate-agent` |
| `list_agent_parts` / `upsert_agent_part` / `delete_agent_part` | `/assistant/:id/parts` |
| `list_client_tools` / `list_agent_tools` / `attach_agent_tool` / `detach_agent_tool` | `/tools` · `/assistant/:id/tools` |
| `create_tool_from_preset` | `POST /tools` (+ optional attach) |
| `get_human_transfer_rules` / `set_human_transfer_rules` | `/assistant/:id/human-transfer-rules` |
| `list_tts_replacements` / `create_tts_replacement` / `delete_tts_replacement` | TTS dictionary |
| `list_data_collection` / `create_data_collection` / `delete_data_collection` | data-collection |
| `list_prompt_history` / `restore_prompt_history` | prompt-history |
| `trigger_call` | `POST /calls/create` |
| `list_calls` / `get_call` | `GET /calls` |
| `list_campaigns` / `get_campaign` / `list_campaign_leads` | campaigns |
| `create_campaign` / `add_campaign_leads` / `start_campaign` / `schedule_campaign_start` / `pause_campaign` / `resume_campaign` | campaigns |
| `list_leads` / `get_lead` / `list_lead_groups` | leads |

## Setup

1. In [dashboard.vanira.io](https://dashboard.vanira.io) create a **secret API key** (`sk_live_*`).
2. Add the MCP server to your client (examples below).
3. Ask the agent things like: “List my calling agents” or “Call +91… with agent \<uuid\>”.

### Claude plugin

For Claude's plugin directory there is a separate, restricted plugin (test calls and results only): [github.com/Tejau/vanira-claude-plugin](https://github.com/Tejau/vanira-claude-plugin). It connects to `https://api.vanira.io/mcp/claude`.

### Hosted MCP server (every tool, nothing to install)

Any MCP client that supports Streamable HTTP (Cursor, Claude Code, your own agents) can use Vanira's main hosted server, which has every tool, including calls to any number and creating, starting, scheduling, pausing and resuming campaigns:

- URL: `https://api.vanira.io/mcp`
- Header: `Authorization: Bearer sk_live_...`

```bash
claude mcp add --transport http vanira https://api.vanira.io/mcp --header "Authorization: Bearer sk_live_YOUR_KEY"
```

You are responsible for having the consent the law requires to call each number with an AI agent, and for any AI-disclosure and call-recording notices (set them in your agent's welcome message).

### Cursor (`~/.cursor/mcp.json` or project `.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "vanira": {
      "command": "npx",
      "args": ["-y", "@vanira/mcp@0.6.0"],
      "env": {
        "VANIRA_API_KEY": "sk_live_YOUR_KEY",
        "VANIRA_API_BASE": "https://api.vanira.io"
      }
    }
  }
}
```

### Local development (this repo, before npm publish)

```json
{
  "mcpServers": {
    "vanira": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/vanira-mcp/dist/index.js"],
      "env": {
        "VANIRA_API_KEY": "sk_live_YOUR_KEY",
        "VANIRA_API_BASE": "http://127.0.0.1:8001"
      }
    }
  }
}
```

Build first: `npm install && npm run build`.

### Claude Desktop

Add the same `mcpServers.vanira` block under Claude’s MCP settings (`claude_desktop_config.json`).

## Environment

| Variable | Required | Default | Notes |
|----------|----------|---------|--------|
| `VANIRA_API_KEY` | yes | — | Prefer `sk_live_*`. Publishable keys cannot create SIP calls or read call history. |
| `VANIRA_API_BASE` | no | `https://api.vanira.io` | Use `http://127.0.0.1:8001` against local uvicorn. |

## Develop

```bash
cd vanira-mcp
npm install
npm run build
npm run dev   # stdio server via tsx
```

Inspect tools:

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

## Publish

```bash
npm run build
npm publish --access public
```

## Data and safety

- This package **only** calls the Vanira HTTP API (`VANIRA_API_BASE`, default `https://api.vanira.io`) with **your** key. It sends nothing anywhere else, keeps no data on disk and has no telemetry.
- Requests time out after 30 seconds.
- Publishable keys (`pk_*`) are refused at start: use a secret key (`sk_live_*`).
- Do not commit API keys. Keep them in MCP env config .
- `trigger_call` and the campaign tools that start calling place real phone calls that use your Vanira balance. You are responsible for having the consent the law requires to call each number with an AI agent, and for any AI-disclosure and call-recording notices (set them in your agent's welcome message).
- Privacy policy: [vanira.io/legal/privacy](https://vanira.io/legal/privacy). Issues: [github.com/Tejau/vanira-mcp/issues](https://github.com/Tejau/vanira-mcp/issues).

## Test

```bash
npm run smoke   # builds, lists tools over stdio, checks annotations and a bad-key 401
```

## License

MIT
