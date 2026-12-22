// MAYA × YouTube (official API): a teacher connects their own channel once,
// then any student who adds one of that channel's videos gets its captions word by word.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const SB = Deno.env.get("SUPABASE_URL")!;
const FN = SB + "/functions/v1/maya-yt";
const CID = Deno.env.get("GOOGLE_CLIENT_ID") ?? "";
const CSECRET = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
const admin = createClient(SB, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ALLOWED_RETURN = /^https:\/\/(ftyo979vfemail-code\.github\.io\/[A-Za-z0-9_-]+\/?|(www\.)?maya-ai\.app\/?)/;

async function who(req: Request) {
  const c = createClient(SB, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data } = await c.auth.getUser();
  return data?.user ?? null;
}
async function accessToken(refresh: string) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CID, client_secret: CSECRET, refresh_token: refresh, grant_type: "refresh_token" }),
  });
  const j = await r.json().catch(() => ({}));
  return r.ok ? (j.access_token as string) : null;
}
const ts = (t: string) => { const p = t.trim().split(":").map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
function vttWords(vtt: string) {
  const words: { s: number; w: string }[] = [];
  for (const block of vtt.replace(/\r/g, "").split(/\n\n+/)) {
    const m = block.match(/(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3})\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3})/);
    if (!m) continue;
    const a = ts(m[1].replace(",", ".")), b = ts(m[2].replace(",", "."));
    const text = block.slice(block.indexOf(m[0]) + m[0].length).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (!text) continue;
    const ws = text.split(" ");
    ws.forEach((w, i) => words.push({ s: Math.round((a + ((b - a) * i) / ws.length) * 10) / 10, w }));
  }
  // drop duplicates that rolling auto-captions repeat
  const out: { s: number; w: string }[] = [];
  for (const w of words.sort((x, y) => x.s - y.s)) { const last = out[out.length - 1]; if (!(last && last.w === w.w && w.s - last.s < 1.5)) out.push(w); }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = new URL(req.url);
  const path = url.pathname.replace(/^.*\/maya-yt/, "") || "/";
  if (!CID || !CSECRET) return json({ code: "no_key", message: "Google OAuth is not configured" }, 503);

  // 1) teacher starts connecting: returns the Google consent URL
  if (path === "/start" && req.method === "POST") {
    const u = await who(req); if (!u) return json({ code: "not_granted" }, 401);
    const body = await req.json().catch(() => ({}));
    const ret = String(body.return_to ?? "");
    if (!ALLOWED_RETURN.test(ret)) return json({ code: "bad_request", message: "return_to" }, 400);
    const state = crypto.randomUUID() + crypto.randomUUID();
    await admin.from("maya_yt_states").insert({ state, user_id: u.id, return_to: ret });
    const g = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    g.search = new URLSearchParams({ client_id: CID, redirect_uri: FN + "/callback", response_type: "code", scope: "https://www.googleapis.com/auth/youtube.force-ssl", access_type: "offline", prompt: "consent", state }).toString();
    return json({ url: g.toString() });
  }

  // 2) Google sends the teacher back here
  if (path === "/callback") {
    const state = url.searchParams.get("state") ?? "", code = url.searchParams.get("code") ?? "";
    const { data: st } = await admin.from("maya_yt_states").select("*").eq("state", state).maybeSingle();
    if (!st) return new Response("Link expired. Go back to MAYA and try again.", { status: 400 });
    await admin.from("maya_yt_states").delete().eq("state", state);
    const back = (q: string) => Response.redirect(st.return_to.replace(/[?#].*$/, "") + "?yt=" + q + "#sources", 302);
    if (!code || Date.now() - new Date(st.created_at).getTime() > 15 * 60 * 1000) return back("expired");
    const r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: CID, client_secret: CSECRET, redirect_uri: FN + "/callback", grant_type: "authorization_code" }),
    });
    const tok = await r.json().catch(() => ({}));
    if (!r.ok || !tok.refresh_token) return back("denied");
    const ch = await fetch("https://youtube.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { Authorization: "Bearer " + tok.access_token } }).then((x) => x.json()).catch(() => ({}));
    const items = Array.isArray(ch.items) ? ch.items : [];
    if (!items.length) return back("nochannel");
    for (const it of items) await admin.from("maya_yt_channels").upsert({ channel_id: it.id, owner: st.user_id, title: it.snippet?.title ?? "", refresh_token: tok.refresh_token });
    return back("ok");
  }

  // 3) list the channels this teacher connected
  if (path === "/mine" && req.method === "POST") {
    const u = await who(req); if (!u) return json({ code: "not_granted" }, 401);
    const { data } = await admin.from("maya_yt_channels").select("channel_id,title,created_at").eq("owner", u.id);
    return json({ channels: data ?? [] });
  }

  // 4) a student asks for a video's words
  if (path === "/captions" && req.method === "POST") {
    const u = await who(req); if (!u) return json({ code: "not_granted" }, 401);
    const body = await req.json().catch(() => ({}));
    const vid = String(body.vid ?? "");
    if (!/^[A-Za-z0-9_-]{11}$/.test(vid)) return json({ code: "bad_request" }, 400);
    const { data: hit } = await admin.from("maya_yt_cache").select("words,lang").eq("video_id", vid).maybeSingle();
    if (hit) return json({ words: hit.words, lang: hit.lang, cached: true });
    const { data: chans } = await admin.from("maya_yt_channels").select("channel_id,refresh_token");
    if (!chans || !chans.length) return json({ code: "not_connected" }, 404);
    // which channel owns this video?
    let at = await accessToken(chans[0].refresh_token);
    if (!at) return json({ code: "server", message: "token" }, 502);
    const v = await fetch(`https://youtube.googleapis.com/youtube/v3/videos?part=snippet&id=${vid}`, { headers: { Authorization: "Bearer " + at } }).then((x) => x.json()).catch(() => ({}));
    const channelId = v?.items?.[0]?.snippet?.channelId;
    const owner = chans.find((c: any) => c.channel_id === channelId);
    if (!owner) return json({ code: "not_connected" }, 404);
    if (owner.refresh_token !== chans[0].refresh_token) { at = await accessToken(owner.refresh_token); if (!at) return json({ code: "server", message: "token" }, 502); }
    const list = await fetch(`https://youtube.googleapis.com/youtube/v3/captions?part=snippet&videoId=${vid}`, { headers: { Authorization: "Bearer " + at } }).then((x) => x.json()).catch(() => ({}));
    const tracks = Array.isArray(list.items) ? list.items : [];
    if (!tracks.length) return json({ code: "no_captions" }, 404);
    const score = (t: any) => (t.snippet?.language?.startsWith("ar") ? 2 : 0) + (t.snippet?.trackKind === "standard" ? 1 : 0);
    const best = tracks.sort((a: any, b: any) => score(b) - score(a))[0];
    const dl = await fetch(`https://youtube.googleapis.com/youtube/v3/captions/${best.id}?tfmt=vtt`, { headers: { Authorization: "Bearer " + at } });
    if (!dl.ok) return json({ code: "server", message: "download " + dl.status }, 502);
    const words = vttWords(await dl.text());
    if (!words.length) return json({ code: "no_captions" }, 404);
    await admin.from("maya_yt_cache").upsert({ video_id: vid, channel_id: channelId, lang: best.snippet?.language ?? "", words });
    return json({ words, lang: best.snippet?.language ?? "" });
  }
  return json({ code: "not_found" }, 404);
});
