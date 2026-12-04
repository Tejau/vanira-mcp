# Vanira for Claude

Connect Claude to your [Vanira](https://vanira.io) voice AI account. Ask in plain words to list your calling agents, create a new one, place a phone call with an agent, or look up calls, campaigns and leads.

## Setup

1. Sign in at [dashboard.vanira.io](https://dashboard.vanira.io) and create a **secret API key** (`sk_live_...`).
2. Install the plugin. Claude asks for the key once and keeps it in your system's secure credential store, never in a settings file.

## What you can ask

- "List my calling agents."
- "Create a Hindi real estate agent that qualifies buyers."
- "Call +91 98xxxxxxx with agent <id>."
- "How did yesterday's calls go?"
- "Show the leads in my latest campaign."

## Tools

| Tool | What it does |
|------|--------------|
| `list_voices`, `list_models`, `list_transcription_models` | See the voices and models you can use |
| `list_agents`, `get_agent`, `create_calling_agent` | View and create calling agents |
| `trigger_call` | Place a phone call with one of your agents |
| `list_calls`, `get_call` | Call history, transcripts and outcomes |
| `list_campaigns`, `get_campaign` | Calling campaigns |
| `list_leads`, `get_lead`, `list_lead_groups` | Leads and lead groups |

## What it runs and where data goes

- It connects to Vanira's hosted MCP server at `https://api.vanira.io/mcp`. Nothing is installed or run on your computer. The same tools are open source in [`@vanira/mcp`](https://github.com/Tejau/vanira-mcp) if you'd rather run them locally.
- It talks only to the Vanira API (`https://api.vanira.io`), sending your own key with each request. Nothing is sent anywhere else, and the plugin stores nothing itself.
- `trigger_call` places **real phone calls** that use your Vanira balance. It is marked as a destructive tool, so Claude asks before each call. Check the number and agent before you approve.
- Lists (leads, campaigns) come back 50 rows at a time, so Claude only sees what it asks for.
- What the API stores about your agents, calls and leads is covered by the [Vanira privacy policy](https://vanira.io/legal/privacy).

## Support

Contact us through [vanira.io/contact](https://vanira.io/contact) or open an issue at [github.com/Tejau/vanira-mcp/issues](https://github.com/Tejau/vanira-mcp/issues).

## License

MIT
