// دفتري API — يستعمله GPT خاص بالمستخدم داخل ChatGPT حتى يسجل ويقرا من دفتره.
// Auth: "Authorization: Bearer dft_..." personal token, stored hashed in daftari_tokens.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });

const TZ = 3 * 3600e3; // Baghdad UTC+3
const CATS: Record<string, string> = {
  food: "أكل وشرب", fuel: "بانزين ونقل", home: "بيت ومولدة", phone: "رصيد وانترنت",
  health: "صحة ودوا", work: "شغل", other: "غيرها",
};
const todayBg = () => new Date(Date.now() + TZ).toISOString().slice(0, 10);
const nowBg = () => new Date(Date.now() + TZ).toISOString().slice(11, 16);
const toMs = (day: string, time: string) => new Date(`${day}T${time}:00+03:00`).getTime();
const bgDay = (ms: number) => new Date(ms + TZ).toISOString().slice(0, 10);
const bgTime = (ms: number) => new Date(ms + TZ).toISOString().slice(11, 16);
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const newId = () => "g" + crypto.randomUUID().replace(/-/g, "").slice(0, 14);

async function sha256(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

type Entry = { kind?: string; amount?: number | null; currency?: string; what?: string; who?: string; cat?: string; day?: string; time?: string };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token.startsWith("dft_")) return json({ error: "missing or wrong token" }, 401);
  const { data: tok } = await sb.from("daftari_tokens").select("user_id").eq("token_hash", await sha256(token)).maybeSingle();
  if (!tok) return json({ error: "token not recognised — create a new one from the دفتري app" }, 401);
  const uid = tok.user_id as string;
  sb.from("daftari_tokens").update({ last_used: new Date().toISOString() }).eq("token_hash", await sha256(token)).then(() => {});

  const path = new URL(req.url).pathname.replace(/^.*\/daftari-api/, "") || "/";

  async function summary() {
    const today = todayBg();
    const month = today.slice(0, 7);
    const [tx, tasks, notes] = await Promise.all([
      sb.from("daftari_tx").select("id,type,amt,what,who,cat,t").eq("user_id", uid).order("t", { ascending: false }).limit(5000),
      sb.from("daftari_tasks").select("id,text,day,at,done").eq("user_id", uid).eq("done", false).order("day").limit(50),
      sb.from("daftari_notes").select("id,text,at,fired").eq("user_id", uid).not("at", "is", null).gte("at", Date.now()).order("at").limit(20),
    ]);
    const all = (tx.data ?? []).map((x) => ({ ...x, amt: Number(x.amt) }));
    const sum = (a: typeof all, ty: string) => a.filter((x) => x.type === ty).reduce((s, x) => s + x.amt, 0);
    const mon = all.filter((x) => bgDay(x.t).startsWith(month));
    const byCat: Record<string, number> = {};
    mon.filter((x) => x.type === "out").forEach((x) => (byCat[CATS[x.cat] ?? "غيرها"] = (byCat[CATS[x.cat] ?? "غيرها"] ?? 0) + x.amt));
    const balance = sum(all, "in") - sum(all, "out");
    return {
      today, now_baghdad: nowBg(),
      balance_iqd: balance, balance_text: fmt(balance) + " دينار",
      all_time: { received_iqd: sum(all, "in"), spent_iqd: sum(all, "out") },
      this_month: { month, received_iqd: sum(mon, "in"), spent_iqd: sum(mon, "out"), spent_by_category: byCat },
      recent: all.slice(0, 15).map((x) => ({
        id: x.id, kind: x.type, amount_iqd: x.amt, what: x.what, who: x.who,
        category: x.type === "out" ? CATS[x.cat] ?? "غيرها" : "", day: bgDay(x.t), time: bgTime(x.t),
      })),
      open_tasks: (tasks.data ?? []).filter((t) => t.day <= today).map((t) => ({ id: t.id, text: t.text, day: t.day, time: t.at ? bgTime(t.at) : "" })),
      upcoming_tasks: (tasks.data ?? []).filter((t) => t.day > today).slice(0, 10).map((t) => ({ id: t.id, text: t.text, day: t.day, time: t.at ? bgTime(t.at) : "" })),
      upcoming_reminders: (notes.data ?? []).map((n) => ({ id: n.id, text: n.text, day: bgDay(n.at), time: bgTime(n.at) })),
    };
  }

  try {
    if (req.method === "GET" && (path === "/summary" || path === "/")) return json(await summary());

    if (req.method === "POST" && path === "/entries") {
      const body = await req.json().catch(() => ({}));
      const list: Entry[] = Array.isArray(body.entries) ? body.entries.slice(0, 30) : [];
      if (!list.length) return json({ error: "entries is empty" }, 400);
      const today = todayBg();
      const saved: unknown[] = [];
      const rejected: unknown[] = [];
      const tx: unknown[] = [], tasks: unknown[] = [], notes: unknown[] = [];
      for (const e of list) {
        const kind = String(e.kind ?? "");
        const day = /^\d{4}-\d\d-\d\d$/.test(e.day ?? "") ? e.day! : today;
        const time = /^\d\d:\d\d$/.test(e.time ?? "") ? e.time! : "";
        const what = String(e.what ?? "").trim().slice(0, 300);
        const id = newId();
        if (kind === "out" || kind === "in") {
          const amt = Number(e.amount);
          if (!(amt > 0)) { rejected.push({ entry: e, reason: "amount must be a positive number in Iraqi dinar" }); continue; }
          if ((e.currency ?? "IQD").toUpperCase() !== "IQD") { rejected.push({ entry: e, reason: "amount is not in dinar — ask the user for the dinar amount" }); continue; }
          const t = time ? toMs(day, time) : day === today ? Date.now() : toMs(day, "12:00");
          const cat = kind === "out" ? (CATS[e.cat ?? ""] ? e.cat! : "other") : "";
          const who = kind === "in" ? String(e.who ?? "").trim().slice(0, 120) : "";
          tx.push({ id, user_id: uid, type: kind, amt, what, who, cat, t });
          saved.push({ id, kind, amount_iqd: amt, what, who, category: cat ? CATS[cat] : "", day });
        } else if (kind === "task") {
          if (!what) { rejected.push({ entry: e, reason: "task text is empty" }); continue; }
          const at = time ? toMs(day, time) : null;
          tasks.push({ id, user_id: uid, text: what, day, at, done: false, fired: !!(at && at < Date.now()) });
          saved.push({ id, kind, text: what, day, time });
        } else if (kind === "note") {
          if (!what) { rejected.push({ entry: e, reason: "note text is empty" }); continue; }
          const at = time ? toMs(day, time) : null;
          notes.push({ id, user_id: uid, text: what, t: Date.now(), at: at && at > Date.now() ? at : null, fired: false });
          saved.push({ id, kind, text: what, reminder: at && at > Date.now() ? `${day} ${time}` : "" });
        } else rejected.push({ entry: e, reason: "kind must be out, in, task or note" });
      }
      const errs = (await Promise.all([
        tx.length ? sb.from("daftari_tx").insert(tx) : null,
        tasks.length ? sb.from("daftari_tasks").insert(tasks) : null,
        notes.length ? sb.from("daftari_notes").insert(notes) : null,
      ])).filter((r) => r?.error);
      if (errs.length) return json({ error: "could not save, try again" }, 500);
      const s = await summary();
      return json({ saved, rejected, balance_iqd: s.balance_iqd, balance_text: s.balance_text, today });
    }

    if (req.method === "POST" && path === "/delete") {
      const body = await req.json().catch(() => ({}));
      const ids: string[] = Array.isArray(body.ids) ? body.ids.map(String).slice(0, 30) : [];
      if (!ids.length) return json({ error: "ids is empty" }, 400);
      await Promise.all(["daftari_tx", "daftari_tasks", "daftari_notes"].map((t) => sb.from(t).delete().eq("user_id", uid).in("id", ids)));
      const s = await summary();
      return json({ deleted: ids, balance_iqd: s.balance_iqd, balance_text: s.balance_text });
    }

    return json({ error: "not found" }, 404);
  } catch (e) {
    console.error(String(e));
    return json({ error: "server error" }, 500);
  }
});
