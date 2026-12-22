// MAYA AI proxy: keeps the Claude API key on the server and limits each student per day.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const MODELS: Record<string, string> = {
  quick: "claude-haiku-5-5",
  default: "claude-sonnet-5-5",
  complex: "claude-opus-5-5",
};
const DAILY_LIMIT = Number(Deno.env.get("MAYA_DAILY_LIMIT") ?? "150");
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ code: "bad_method" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const auth = req.headers.get("Authorization") ?? "";
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: u } = await userClient.auth.getUser();
  if (!u?.user) return json({ code: "not_granted", message: "سجّلي دخول أول" }, 401);

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ code: "no_key", message: "مفتاح الذكاء ما انضاف بعد" }, 503);

  let body: any;
  try { body = await req.json(); } catch { return json({ code: "bad_request" }, 400); }

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: n, error: qe } = await admin.rpc("maya_take_call", { p_user: u.user.id, p_limit: DAILY_LIMIT });
  if (qe) return json({ code: "server", message: "quota" }, 500);
  if (n === -1) return json({ code: "rate_limited", message: "وصلتي للحد اليومي" }, 429);

  // Build the messages
  let messages: any[] = [];
  if (Array.isArray(body.input)) {
    messages = body.input
      .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-30)
      .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 200000) }));
  } else {
    messages = [{ role: "user", content: String(body.input ?? "").slice(0, 400000) }];
  }
  if (!messages.length || messages[messages.length - 1].role !== "user") return json({ code: "bad_request" }, 400);
  const imgs = Array.isArray(body.images) ? body.images.slice(0, 12) : [];
  if (imgs.length) {
    const last = messages[messages.length - 1];
    last.content = [
      ...imgs
        .filter((i: any) => /^image\/(jpeg|png|webp|gif)$/.test(i?.media_type) && typeof i?.data === "string")
        .map((i: any) => ({ type: "image", source: { type: "base64", media_type: i.media_type, data: i.data } })),
      { type: "text", text: last.content },
    ];
  }

  const payload: any = {
    model: MODELS[body.modelTier] ?? MODELS.default,
    max_tokens: Math.min(Number(body.maxTokens) || 8000, 16000),
    system: "You are MAYA, a warm study assistant for Arabic-speaking students (Iraq). Follow the user's format instructions exactly.",
    messages,
  };
  if (body.webSearch) payload.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }];

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) {
    const code = r.status === 429 || r.status === 529 ? "rate_limited" : "server";
    return json({ code, message: out?.error?.message ?? "error" }, r.status === 429 ? 429 : 502);
  }
  const blocks = Array.isArray(out.content) ? out.content : [];
  const text = blocks.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
  const seen = new Set<string>();
  const sources: { url: string; title: string }[] = [];
  for (const b of blocks) {
    const list = b.type === "web_search_tool_result" && Array.isArray(b.content) ? b.content : [];
    for (const s of list) if (s?.url && !seen.has(s.url) && /^https:\/\//.test(s.url)) { seen.add(s.url); sources.push({ url: s.url, title: s.title ?? s.url }); }
    for (const c of b.citations ?? []) if (c?.url && !seen.has(c.url) && /^https:\/\//.test(c.url)) { seen.add(c.url); sources.push({ url: c.url, title: c.title ?? c.url }); }
  }
  return json({ text, sources: sources.slice(0, 10), truncated: out.stop_reason === "max_tokens", used: n, limit: DAILY_LIMIT });
});
