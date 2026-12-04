# @vanira/mcp

Official [Model Context Protocol](https://modelcontextprotocol.io) server for the **Vanira** voice AI API.

Use it from **Cursor**, **Claude Desktop**, or any MCP host to list voices/models, manage agents, trigger phone calls, and inspect campaigns and leads — against your live Vanira account.

```text
Cursor / Claude  →  @vanira/mcp  →  https://api.vanira.io
                                      (X-API-Key: sk_live_*)
```

## Tools (v0.1.1)

Every tool has a title and MCP annotations: the list/get tools are read-only, `create_calling_agent` writes, and `trigger_call` is marked destructive (it places a real, billed phone call), so hosts like Claude ask before running it. `list_leads` and `list_campaigns` return 50 rows per page (`limit`, `offset`, `search`).

| Tool | API |
|------|-----|
| `list_voices` | `GET /discovery/voices` |
| `list_models` | `GET /discovery/models` |
| `list_transcription_models` | `GET /discovery/transcription-models` |
| `list_agents` | `GET /assistant` |
| `get_agent` | `GET /assistant/:id` |
| `create_calling_agent` | `POST /assistant` |
| `trigger_call` | `POST /calls/create` |
| `list_calls` | `GET /calls` |
| `get_call` | `GET /calls/:id` |
| `list_campaigns` | `GET /campaigns` |
| `get_campaign` | `GET /campaigns/:id` |
| `list_leads` | `GET /leads` |
| `get_lead` | `GET /leads/:id` |
| `list_lead_groups` | `GET /leads/groups` |

## Setup

1. In [dashboard.vanira.io](https://dashboard.vanira.io) create a **secret API key** (`sk_live_*`).
2. Add the MCP server to your client (examples below).
3. Ask the agent things like: “List my calling agents” or “Call +91… with agent \<uuid\>”.

### Claude Code plugin (hosted, nothing to install)

```bash
claude plugin marketplace add Tejau/vanira-mcp
claude plugin install vanira@vanira-plugins
```

Claude asks for your API key once and keeps it in your system's secure credential store. The plugin connects to Vanira's hosted MCP server at `https://api.vanira.io/mcp` (this package's tools plus campaign management), so nothing runs on your computer. It lives in [`plugin/`](plugin/).

Any MCP client that supports Streamable HTTP can use the hosted server too: URL `https://api.vanira.io/mcp`, header `Authorization: Bearer sk_live_...`.

### Cursor (`~/.cursor/mcp.json` or project `.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "vanira": {
      "command": "npx",
      "args": ["-y", "@vanira/mcp@0.1.1"],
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
- Do not commit API keys. Keep them in MCP env config (the Claude plugin keeps it in your system's credential store).
- `trigger_call` places real phone calls when `type` is `sip`. The hosted plugin treats it as a test call (20 per hour per account) and adds campaign tools for calling leads.
- Calls are recorded and transcribed. The agent's welcome message is what people hear first: put your AI-disclosure and recording notice there where the law requires it. You are responsible for consent to call each number.
- Privacy policy: [vanira.io/legal/privacy](https://vanira.io/legal/privacy). Issues: [github.com/Tejau/vanira-mcp/issues](https://github.com/Tejau/vanira-mcp/issues).

## Test

```bash
npm run smoke   # builds, lists tools over stdio, checks annotations and a bad-key 401
```

## License

MIT
