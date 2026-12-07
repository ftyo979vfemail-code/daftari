// دفتري MCP — سيرفر MCP (streamable HTTP) حتى ChatGPT يسجل بدفتري ويقرا منه.
// URL: https://<project>.supabase.co/functions/v1/daftari-mcp/<dft_ personal token>
// Each tool forwards to the daftari-api function with the same personal token.

const API = `${Deno.env.get("SUPABASE_URL")}/functions/v1/daftari-api`;
import { createClient } from "npm:@supabase/supabase-js@2";
const BASE = `${Deno.env.get("SUPABASE_URL")}/functions/v1/daftari-mcp`;
const CONNECT_PAGE = "https://ftyo979vfemail-code.github.io/daftari/connect.html";
const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha256 = async (s: string) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const b64url = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const rand = (n = 24) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const jsonNoStore = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const AS_META = {
  issuer: BASE,
  authorization_endpoint: BASE + "/authorize",
  token_endpoint: BASE + "/token",
  registration_endpoint: BASE + "/register",
  response_types_supported: ["code"],
  grant_types_supported: ["authorization_code"],
  code_challenge_methods_supported: ["S256"],
  token_endpoint_auth_methods_supported: ["none"],
  scopes_supported: ["daftari"],
};
const RS_META = { resource: BASE, authorization_servers: [BASE], bearer_methods_supported: ["header"], scopes_supported: ["daftari"], resource_name: "دفتري" };

async function oauthRoute(req: Request, sub: string): Promise<Response | null> {
  if (req.method === "GET" && /\.well-known\/oauth-protected-resource/.test(sub)) return jsonNoStore(RS_META);
  if (req.method === "GET" && /\.well-known\/(oauth-authorization-server|openid-configuration)/.test(sub)) return jsonNoStore(AS_META);

  if (sub === "/register" && req.method === "POST") {
    const b = await req.json().catch(() => ({}));
    const uris: string[] = Array.isArray(b.redirect_uris) ? b.redirect_uris.map(String).filter((u: string) => /^https:\/\//.test(u)).slice(0, 10) : [];
    if (!uris.length) return jsonNoStore({ error: "invalid_redirect_uri" }, 400);
    const client_id = "dfc_" + rand(16);
    const { error } = await admin().from("daftari_oauth_clients").insert({ client_id, client_name: String(b.client_name ?? "").slice(0, 100), redirect_uris: uris });
    if (error) return jsonNoStore({ error: "server_error" }, 500);
    return jsonNoStore({ client_id, client_name: b.client_name ?? "", redirect_uris: uris, grant_types: ["authorization_code"], response_types: ["code"], token_endpoint_auth_method: "none", client_id_issued_at: Math.floor(Date.now() / 1000) }, 201);
  }

  if (sub === "/authorize" && req.method === "GET") {
    const q = new URL(req.url).searchParams;
    const to = new URL(CONNECT_PAGE);
    for (const k of ["client_id", "redirect_uri", "state", "code_challenge", "code_challenge_method", "scope", "response_type"]) {
      const v = q.get(k); if (v) to.searchParams.set(k, v);
    }
    return new Response(null, { status: 302, headers: { ...CORS, Location: to.toString() } });
  }

  if (sub === "/client" && req.method === "GET") {
    const q = new URL(req.url).searchParams;
    const { data } = await admin().from("daftari_oauth_clients").select("client_name,redirect_uris").eq("client_id", q.get("client_id") ?? "").maybeSingle();
    if (!data || !data.redirect_uris.includes(q.get("redirect_uri") ?? "")) return jsonNoStore({ ok: false }, 400);
    return jsonNoStore({ ok: true, client_name: data.client_name, redirect_host: new URL(q.get("redirect_uri")!).host });
  }

  if (sub === "/approve" && req.method === "POST") {
    const sb = admin();
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(jwt);
    if (!u?.user) return jsonNoStore({ error: "login" }, 401);
    const b = await req.json().catch(() => ({}));
    const { client_id, redirect_uri, code_challenge, code_challenge_method, state } = b as Record<string, string>;
    if ((code_challenge_method ?? "S256") !== "S256" || !code_challenge) return jsonNoStore({ error: "pkce_required" }, 400);
    const { data: c } = await sb.from("daftari_oauth_clients").select("redirect_uris").eq("client_id", client_id ?? "").maybeSingle();
    if (!c || !c.redirect_uris.includes(redirect_uri)) return jsonNoStore({ error: "invalid_client" }, 400);
    const code = rand(24);
    const { error } = await sb.from("daftari_oauth_codes").insert({ code_hash: await sha256(code), client_id, user_id: u.user.id, redirect_uri, code_challenge, expires_at: new Date(Date.now() + 5 * 60e3).toISOString() });
    if (error) return jsonNoStore({ error: "server_error" }, 500);
    const back = new URL(redirect_uri);
    back.searchParams.set("code", code);
    if (state) back.searchParams.set("state", state);
    return jsonNoStore({ redirect: back.toString() });
  }

  if (sub === "/token" && req.method === "POST") {
    const ct = req.headers.get("content-type") ?? "";
    const p: Record<string, string> = ct.includes("json") ? await req.json().catch(() => ({})) : Object.fromEntries(new URLSearchParams(await req.text()));
    if (p.grant_type !== "authorization_code") return jsonNoStore({ error: "unsupported_grant_type" }, 400);
    const sb = admin();
    const hash = await sha256(p.code ?? "");
    const { data: row } = await sb.from("daftari_oauth_codes").select("*").eq("code_hash", hash).maybeSingle();
    if (!row || row.used || Date.parse(row.expires_at) < Date.now() || row.redirect_uri !== p.redirect_uri || (p.client_id && p.client_id !== row.client_id))
      return jsonNoStore({ error: "invalid_grant" }, 400);
    const challenge = b64url(await crypto.subtle.digest("SHA-256", enc.encode(p.code_verifier ?? "")));
    if (challenge !== row.code_challenge) return jsonNoStore({ error: "invalid_grant", error_description: "pkce" }, 400);
    await sb.from("daftari_oauth_codes").update({ used: true }).eq("code_hash", hash);
    const token = "dft_" + rand(24);
    const { error } = await sb.from("daftari_tokens").insert({ token_hash: await sha256(token), user_id: row.user_id, label: "ChatGPT", client_id: row.client_id });
    if (error) return jsonNoStore({ error: "server_error" }, 500);
    return jsonNoStore({ access_token: token, token_type: "Bearer", scope: "daftari" });
  }
  return null;
}
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, mcp-session-id, mcp-protocol-version, accept",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Expose-Headers": "mcp-session-id, www-authenticate",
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
  const sub = new URL(req.url).pathname.replace(/^.*\/daftari-mcp/, "") || "/";
  const o = await oauthRoute(req, sub);
  if (o) return o;
  const seg = new URL(req.url).pathname.split("/").filter(Boolean);
  const fromPath = seg[seg.length - 1]?.startsWith("dft_") ? seg[seg.length - 1] : "";
  const token = fromPath || (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token.startsWith("dft_")) {
    return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...CORS, "Content-Type": "application/json",
      "WWW-Authenticate": `Bearer resource_metadata="${BASE}/.well-known/oauth-protected-resource", scope="daftari"` } });
  }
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
