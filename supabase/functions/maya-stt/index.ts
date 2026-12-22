// MAYA speech-to-text: turns a short audio chunk of a lesson video into timed text.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const DAILY_LIMIT = Number(Deno.env.get("MAYA_DAILY_LIMIT") ?? "150");
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ code: "bad_method" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: u } = await userClient.auth.getUser();
  if (!u?.user) return json({ code: "not_granted" }, 401);
  const key = Deno.env.get("OPENAI_API_KEY");
  if (!key) return json({ code: "no_key", message: "stt key missing" }, 503);

  const buf = new Uint8Array(await req.arrayBuffer());
  if (buf.byteLength < 1000) return json({ code: "bad_request", message: "empty audio" }, 400);
  if (buf.byteLength > 24 * 1024 * 1024) return json({ code: "too_big" }, 413);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: n, error: qe } = await admin.rpc("maya_take_call", { p_user: u.user.id, p_limit: DAILY_LIMIT });
  if (qe) return json({ code: "server" }, 500);
  if (n === -1) return json({ code: "rate_limited" }, 429);

  const q = new URL(req.url).searchParams;
  const ct = (req.headers.get("Content-Type") ?? "audio/wav").split(";")[0];
  const ext = ct.includes("webm") ? "webm" : ct.includes("mp4") || ct.includes("m4a") ? "m4a" : ct.includes("mpeg") ? "mp3" : ct.includes("ogg") ? "ogg" : "wav";
  const form = new FormData();
  form.append("file", new Blob([buf], { type: ct }), "chunk." + ext);
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");
  form.append("timestamp_granularities[]", "segment");
  const lang = q.get("lang");
  if (lang && /^[a-z]{2}$/.test(lang)) form.append("language", lang);
  const r = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + key }, body: form });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) return json({ code: r.status === 429 ? "rate_limited" : "server", message: out?.error?.message ?? "stt error" }, r.status === 429 ? 429 : 502);
  const off = Number(q.get("offset") ?? "0") || 0;
  const segments = (Array.isArray(out.segments) ? out.segments : []).map((s: any) => ({ start: off + Number(s.start || 0), end: off + Number(s.end || 0), text: String(s.text || "").trim() })).filter((s: any) => s.text);
  const words = (Array.isArray(out.words) ? out.words : []).map((w: any) => ({ s: Math.round((off + Number(w.start || 0)) * 10) / 10, w: String(w.word || "").trim() })).filter((w: any) => w.w);
  return json({ text: String(out.text || ""), segments, words, used: n, limit: DAILY_LIMIT });
});

