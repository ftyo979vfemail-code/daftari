// دفتري MCP — سيرفر MCP (streamable HTTP) حتى ChatGPT يسجل بدفتري ويقرا منه.
// URL: https://<project>.supabase.co/functions/v1/daftari-mcp/<dft_ personal token>
// Each tool forwards to the daftari-api function with the same personal token.

const API = `${Deno.env.get("SUPABASE_URL")}/functions/v1/daftari-api`;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, mcp-session-id, mcp-protocol-version, accept",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Expose-Headers": "mcp-session-id",
};
const reply = (body: unknown, status = 200) =>
  new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { ...CORS, ...(body === null ? {} : { "Content-Type": "application/json; charset=utf-8" }) },
  });

const INSTRUCTIONS = `دفتري: دفتر المستخدم الشخصي (بغداد، الدينار العراقي) للمصروف والفلوس الداخلة والأشغال والمذكرات بمنبه.
Speak Iraqi Arabic dialect, short.
Before calling add_entries or delete_entries ALWAYS show the user a short list of what you understood (kind, amount in dinar, details, day/time) and ask "أسجلها؟". Call the tool only after a clear yes.
Iraqi words: غدا/الغدا = lunch (not tomorrow); باجر = tomorrow; خمس تالاف = 5000; مية ألف = 100000; ربع مليون = 250000; العصر ≈ 15:00-18:00.
If the user says dollars, ask for the dinar amount. Never invent amounts or names.
Call get_summary to know today's date in Baghdad, the balance, and ids of recent entries (needed to delete/correct).`;

const ENTRY = {
  type: "object",
  required: ["kind"],
  properties: {
    kind: { type: "string", enum: ["out", "in", "task", "note"], description: "out = money spent, in = money received, task = something to do, note = something to remember (optionally with reminder time)" },
    amount: { type: "number", description: "Iraqi dinar, for out/in only" },
    what: { type: "string", description: "out: what it was for; in: optional note; task/note: the text" },
    who: { type: "string", description: "in: who gave the money (e.g. الراتب، أبو علي)" },
    cat: { type: "string", enum: ["food", "fuel", "home", "phone", "health", "work", "other"], description: "out only. food=أكل، fuel=بانزين ونقل، home=بيت ومولدة وإيجار، phone=رصيد وانترنت، health=صحة ودوا، work=شغل وبضاعة، other=غيرها" },
    day: { type: "string", description: "YYYY-MM-DD Baghdad date; empty = today" },
    time: { type: "string", description: "HH:MM 24h Baghdad time; for task/note it sets a phone reminder" },
  },
};

const TOOLS = [
  {
    name: "get_summary",
    title: "ملخص دفتري",
    description: "Read the user's ledger: today's date in Baghdad, current balance, this month's totals by category, recent entries with ids, open tasks and upcoming reminders.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "add_entries",
    title: "سجّل بدفتري",
    description: "Save confirmed entries (money spent, money received, tasks, notes/reminders) to the user's ledger. Only call after the user approved the list.",
    inputSchema: { type: "object", required: ["entries"], properties: { entries: { type: "array", items: ENTRY } } },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "delete_entries",
    title: "امسح من دفتري",
    description: "Delete entries by id (ids from get_summary or add_entries). Only after the user confirms.",
    inputSchema: { type: "object", required: ["ids"], properties: { ids: { type: "array", items: { type: "string" } } } },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
  },
];

async function callApi(token: string, path: string, body?: unknown) {
  const r = await fetch(API + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  return { ok: r.ok, status: r.status, text };
}

async function handle(msg: { id?: unknown; method?: string; params?: Record<string, unknown> }, token: string) {
  const { id, method, params = {} } = msg;
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  const err = (code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (id === undefined || id === null) return null; // notification

  switch (method) {
    case "initialize":
      return ok({
        protocolVersion: (params.protocolVersion as string) || "2025-06-18",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "daftari", title: "دفتري", version: "1.0.0" },
        instructions: INSTRUCTIONS,
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call": {
      const name = params.name as string;
      const args = (params.arguments ?? {}) as Record<string, unknown>;
      let res;
      if (name === "get_summary") res = await callApi(token, "/summary");
      else if (name === "add_entries") res = await callApi(token, "/entries", { entries: args.entries ?? [] });
      else if (name === "delete_entries") res = await callApi(token, "/delete", { ids: args.ids ?? [] });
      else return err(-32602, "unknown tool");
      let structured: unknown;
      try { structured = JSON.parse(res.text); } catch { structured = { raw: res.text }; }
      return ok({
        content: [{ type: "text", text: res.text }],
        structuredContent: structured,
        isError: !res.ok,
      });
    }
    case "resources/list":
      return ok({ resources: [] });
    case "prompts/list":
      return ok({ prompts: [] });
    default:
      return err(-32601, "method not found");
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const seg = new URL(req.url).pathname.split("/").filter(Boolean);
  const fromPath = seg[seg.length - 1]?.startsWith("dft_") ? seg[seg.length - 1] : "";
  const token = fromPath || (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token.startsWith("dft_")) return reply({ error: "add your دفتري link with the token at the end" }, 401);
  if (req.method === "GET" || req.method === "DELETE") return reply({ error: "use POST" }, 405);
  if (req.method !== "POST") return reply({ error: "method" }, 405);

  let body: unknown;
  try { body = await req.json(); } catch { return reply({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } }, 400); }
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.map((m) => handle(m, token)))).filter(Boolean);
    return out.length ? reply(out) : reply(null, 202);
  }
  const out = await handle(body as never, token);
  return out ? reply(out) : reply(null, 202);
});
