// Smoke test: start the built server over stdio, list its tools, and call one with a bad key.
// Expects a 401 tool error (isError), not a crash. Needs a reachable VANIRA_API_BASE
// (default https://api.vanira.io). Usage: npm run smoke
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";

const expected = [
  "list_voices", "list_models", "list_transcription_models", "list_agents", "get_agent",
  "create_calling_agent", "trigger_call", "list_calls", "get_call", "list_campaigns",
  "get_campaign", "list_leads", "get_lead", "list_lead_groups",
  "list_campaign_leads", "create_campaign", "add_campaign_leads", "start_campaign",
  "schedule_campaign_start", "pause_campaign", "resume_campaign",
];
const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));

const child = spawn(process.execPath, ["dist/index.js"], {
  env: { ...process.env, VANIRA_API_KEY: "sk_live_smoke_test_invalid" },
  stdio: ["pipe", "pipe", "inherit"],
});
const send = (m) => child.stdin.write(JSON.stringify(m) + "\n");
const waiting = new Map();
let buf = "";
child.stdout.on("data", (d) => {
  buf += d;
  let i;
  while ((i = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, i);
    buf = buf.slice(i + 1);
    if (!line.trim()) continue;
    const msg = JSON.parse(line);
    waiting.get(msg.id)?.(msg);
  }
});
const call = (id, method, params) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${method} timed out`)), 40_000);
    waiting.set(id, (m) => (clearTimeout(t), resolve(m)));
    send({ jsonrpc: "2.0", id, method, params });
  });
const fail = (why) => {
  console.error("FAIL:", why);
  child.kill();
  process.exit(1);
};

const init = await call(1, "initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "smoke", version: "0" },
});
if (init.result?.serverInfo?.version !== version) fail(`server version ${init.result?.serverInfo?.version} != ${version}`);
send({ jsonrpc: "2.0", method: "notifications/initialized" });

const { result } = await call(2, "tools/list", {});
const names = result.tools.map((t) => t.name);
const missing = expected.filter((n) => !names.includes(n));
if (missing.length || names.length !== expected.length) fail(`tools: ${names.join(", ")}`);
for (const t of result.tools) {
  const a = t.annotations || {};
  if (!t.title || typeof a.readOnlyHint !== "boolean") fail(`${t.name} needs a title and readOnlyHint`);
  if (!a.readOnlyHint && typeof a.destructiveHint !== "boolean") fail(`${t.name} needs destructiveHint`);
}
if (!result.tools.find((t) => t.name === "trigger_call").annotations.destructiveHint) fail("trigger_call must be destructive");

const bad = await call(3, "tools/call", { name: "list_agents", arguments: { limit: 1 } });
const text = bad.result?.content?.[0]?.text || "";
if (!bad.result?.isError || !/401|invalid/i.test(text)) fail(`expected a 401 tool error, got: ${text.slice(0, 200)}`);

console.log(`OK: ${names.length} tools with titles and annotations, version ${version}, bad key -> 401 tool error`);
child.kill();
