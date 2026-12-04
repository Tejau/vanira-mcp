# Vanira for Claude

Connect Claude to your [Vanira](https://vanira.io) voice AI account. Ask in plain words to create calling agents, place a test call to hear one, run calling campaigns for your leads, and see how calls went: status, transcripts and outcomes.

## Setup

1. Sign in at [dashboard.vanira.io](https://dashboard.vanira.io) and create a **secret API key** (`sk_live_...`).
2. Install the plugin. Claude asks for the key once and keeps it in your system's secure credential store, never in a settings file.

## What you can ask

- "List my calling agents."
- "Create a Hindi real estate agent that qualifies buyers."
- "Call my phone, +91 98xxxxxxx, with the new agent so I can hear it."
- "Create a campaign with these 20 leads for the Pune agent, weekdays 10 to 6, and start it Monday 10 am."
- "Pause the Diwali campaign." / "How many leads in it are still pending?"
- "How did yesterday's calls go?"

## Tools

| Tool | What it does |
|------|--------------|
| `list_voices`, `list_models`, `list_transcription_models` | See the voices and models you can use |
| `list_agents`, `get_agent`, `create_calling_agent` | View and create calling agents |
| `trigger_call` | Place a **test call** with one of your agents, e.g. to your own phone (20 per hour per account) |
| `list_calls`, `get_call` | Call history, transcripts and outcomes |
| `list_campaigns`, `get_campaign`, `list_campaign_leads` | Campaigns, their stats and each lead's call status |
| `create_campaign`, `add_campaign_leads` | Create a campaign (up to 50 leads at a time; created paused unless you start or schedule it) and add leads |
| `start_campaign`, `schedule_campaign_start`, `pause_campaign`, `resume_campaign` | Run, schedule, pause and resume campaigns |
| `list_leads`, `get_lead`, `list_lead_groups` | Leads and lead groups |

## What it runs and where data goes

- It connects to Vanira's hosted MCP server at `https://api.vanira.io/mcp`. Nothing is installed or run on your computer. The same tools are open source in [`@vanira/mcp`](https://github.com/Tejau/vanira-mcp) if you'd rather run them locally.
- It talks only to the Vanira API (`https://api.vanira.io`), sending your own key with each request. Nothing is sent anywhere else, and the plugin stores nothing itself.
- `trigger_call` and the campaign tools that start calling (`create_campaign` with a start, `start_campaign`, `schedule_campaign_start`, `resume_campaign`, `add_campaign_leads` on a running campaign) place **real phone calls** that use your Vanira balance. They are marked destructive, so Claude asks before each one. Check the numbers, agent and timing before you approve. `trigger_call` is meant for test calls and is limited to 20 per hour per account; call your leads with a campaign.

## Calling people: your responsibilities

- Calls are made by the AI agent you configured in Vanira and are **recorded and transcribed** (you can read them back with `get_call`).
- Claude never changes what your agent says. Your agent's welcome message is the first thing people hear, so put your AI disclosure and call-recording notice there, in your own words and language, wherever the law requires it (for example: "Hi, I'm Priya, Acme's AI assistant. This call is recorded.").
- You are responsible for having the consent the law requires to call each number with an AI agent, for honouring do-not-call lists, and for calling only at permitted hours (Vanira campaigns only call between 09:00 and 20:30 in the campaign's timezone).
- Lists (leads, campaigns, campaign leads) come back one page at a time, so Claude only sees what it asks for.
- What the API stores about your agents, calls and leads is covered by the [Vanira privacy policy](https://vanira.io/legal/privacy).

## Support

Contact us through [vanira.io/contact](https://vanira.io/contact) or open an issue at [github.com/Tejau/vanira-mcp/issues](https://github.com/Tejau/vanira-mcp/issues).

## License

MIT
