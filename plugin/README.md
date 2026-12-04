# Vanira for Claude

Connect Claude to your [Vanira](https://vanira.io) voice AI account. Ask in plain words to create calling agents, place a test call to your own phone to hear one, and see how calls went: status, transcripts, outcomes, leads and campaign results.

## Setup

1. Sign in at [dashboard.vanira.io](https://dashboard.vanira.io) and create a **secret API key** (`sk_live_...`).
2. Install the plugin. Claude asks for the key once and keeps it in your system's secure credential store, never in a settings file.

## What you can ask

- "List my calling agents."
- "Create a Hindi real estate agent that qualifies buyers."
- "Call my phone, +91 98xxxxxxx, with the new agent so I can hear it."
- "How many leads in the Diwali campaign are still pending?" / "Pause the Diwali campaign."
- "How did yesterday's calls go?"

## Tools

| Tool | What it does |
|------|--------------|
| `list_voices`, `list_models`, `list_transcription_models` | See the voices and models you can use |
| `list_agents`, `get_agent`, `create_calling_agent` | View and create calling agents |
| `trigger_call` | Place **one test call** with one of your agents, to your own phone or to someone who agreed to a test call (20 per hour per account) |
| `list_calls`, `get_call` | Call history, transcripts and outcomes |
| `list_campaigns`, `get_campaign`, `list_campaign_leads` | Results of campaigns you set up in the Vanira dashboard |
| `pause_campaign` | Pause a campaign (resume it in the dashboard) |
| `list_leads`, `get_lead`, `list_lead_groups` | Leads and lead groups |

## What it runs and where data goes

- It connects to Vanira's hosted MCP server at `https://api.vanira.io/mcp`. Nothing is installed or run on your computer. The same tools are open source in [`@vanira/mcp`](https://github.com/Tejau/vanira-mcp) if you'd rather run them locally.
- It talks only to the Vanira API (`https://api.vanira.io`), sending your own key with each request. Nothing is sent anywhere else, and the plugin stores nothing itself.
- `trigger_call` places **one real test call** that uses your Vanira balance. It is marked destructive, so Claude asks before each call. Check the number before you approve.
- The plugin cannot create, start or schedule campaigns or call lists of numbers. Campaigns are set up and run in the Vanira dashboard; here you can only see their results and pause them.
- Lists (leads, campaigns, campaign leads) come back one page at a time, so Claude only sees what it asks for.
- What the API stores about your agents, calls and leads is covered by the [Vanira privacy policy](https://vanira.io/legal/privacy).

## Test calls: who can be called

- A test call goes only to **someone who has agreed to it and knows an AI agent is calling**: your own phone, or a colleague who said yes to a test call from your AI agent. Claude asks which one it is before calling (`recipient`: `me` or `agreed`).
- Never use it to call leads or customers.
- Test calls are recorded and transcribed like every Vanira call, so you can read them back with `get_call`. The person you call agreed to the test call and knows it is an AI agent.
- At most 20 test calls per hour per account.

## Support

Contact us through [vanira.io/contact](https://vanira.io/contact) or open an issue at [github.com/Tejau/vanira-mcp/issues](https://github.com/Tejau/vanira-mcp/issues).

## License

MIT
