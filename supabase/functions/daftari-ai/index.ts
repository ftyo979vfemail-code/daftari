// دفتري — يفهم الكلام (صوت أو كتابة) ويحوّله لصرفات/فلوس داخلة/أشغال/مذكرات
// The client confirms every item before it is saved; this function never writes user data.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const DAILY_LIMIT = 80;
const CATS = ["food", "fuel", "home", "phone", "health", "work", "other", ""];

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "items"],
  properties: {
    reply: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "amount", "currency", "what", "who", "cat", "day", "time"],
        properties: {
          kind: { type: "string", enum: ["out", "in", "task", "note"] },
          amount: { type: ["number", "null"] },
          currency: { type: "string", enum: ["IQD", "USD"] },
          what: { type: "string" },
          who: { type: "string" },
          cat: { type: "string", enum: CATS },
          day: { type: "string" },
          time: { type: "string" },
        },
      },
    },
  },
};

function systemPrompt(today: string, now: string, weekday: string) {
  return `You are the assistant inside "دفتري", a personal ledger app for an Iraqi user in Baghdad.
The user speaks or types Iraqi Arabic dialect. Turn what they say into entries. Today is ${today} (${weekday}), local time now ${now}.

Entry kinds:
- "out": money they spent/paid. Put what it was for in "what" (short, Iraqi Arabic). Pick "cat": food (أكل، غدا، فطور، عشا، سوق، خضرة)، fuel (بانزين، تكسي، نقل، كيا)، home (بيت، مولدة، أمبير، كهرباء، ماي، إيجار، غاز)، phone (رصيد، كارت، انترنت)، health (دوا، طبيب، صيدلية)، work (شغل، بضاعة، محل)، other.
- "in": money they received. Put the person/source in "who" (e.g. الراتب، أبو علي) and any detail in "what". cat = "".
- "task": something to do (أروح، أدفع، أشتري، أخابر...). "what" = the task text. If a time is said, put it in "time".
- "note": "ذكرني"/"سجل ملاحظة"/anything to remember. "what" = the note text. If they want a reminder at a time, set "day" and "time".

Rules:
- Amounts are Iraqi dinar unless they say دولار/دولارات/$ (then currency "USD", keep the number in dollars). Understand dialect numbers: "خمس تالاف"=5000, "عشرة آلاف"/"عشر تالاف"=10000, "ربع"=250, "نص"=500, "ألف ونص"=1500, "مية ألف"=100000, "ربع مليون"=250000, "مليون ونص"=1500000, "خمسة وعشرين"=25000 when clearly about dinar prices, "فد ألفين"=2000.
- Iraqi words: "غدا"/"الغدا"/"تغديت" = LUNCH (food), never "tomorrow". Tomorrow is only "باجر"/"باچر". "عشا" = dinner, "ريوگ"/"فطور" = breakfast.
- "day" is YYYY-MM-DD resolved from words like اليوم، البارحة، قبل يومين، باجر، عقب باجر، يوم الخميس. Default today.
- "time" is 24h "HH:MM" or "". Iraqi time words: الصبح، الظهر، العصر (around 15-18)، المغرب، بالليل. "الساعة خمسة العصر" = 17:00; "الساعة 8 الصبح" = 08:00. For "بعد ساعة"/"بعد نص ساعة" compute from now.
- For tasks/notes, "amount"=null, currency "IQD", who "", cat "".
- One sentence can hold several entries; return each one.
- If nothing can be recorded, return items [] and in "reply" ask briefly (Iraqi dialect) what they meant.
- "reply": one short Iraqi-dialect line starting with "فهمت:" summarizing what you understood. Do not say it was saved — the user still has to approve. Never invent amounts or people that were not said.`;
}

async function openai(path: string, key: string, init: RequestInit) {
  const r = await fetch("https://api.openai.com/v1/" + path, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, ...(init.headers ?? {}) },
  });
  const body = await r.text();
  if (!r.ok) throw new Error(`openai ${path} ${r.status}: ${body.slice(0, 300)}`);
  return body;
}

async function transcribe(key: string, audio: File) {
  for (const model of ["gpt-4o-mini-transcribe", "whisper-1"]) {
    try {
      const fd = new FormData();
      fd.append("file", audio, audio.name || "voice.webm");
      fd.append("model", model);
      fd.append("language", "ar");
      fd.append("prompt", "لهجة عراقية بغدادية: صرفت، أخذت، دينار، تالاف، مية ألف، بانزين، مولدة، رصيد، ذكرني، باجر، العصر");
      const out = JSON.parse(await openai("audio/transcriptions", key, { method: "POST", body: fd }));
      return String(out.text ?? "").trim();
    } catch (e) {
      if (model === "whisper-1") throw e;
    }
  }
  return "";
}

async function parse(key: string, text: string, ctx: { today: string; now: string; weekday: string }) {
  const models = (Deno.env.get("OPENAI_MODEL") ?? "gpt-4.1-mini,gpt-4o-mini").split(",");
  let last: unknown;
  for (const model of models) {
    try {
      const out = JSON.parse(await openai("chat/completions", key, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: model.trim(),
          temperature: 0,
          response_format: { type: "json_schema", json_schema: { name: "entries", strict: true, schema: SCHEMA } },
          messages: [
            { role: "system", content: systemPrompt(ctx.today, ctx.now, ctx.weekday) },
            { role: "user", content: text },
          ],
        }),
      }));
      return JSON.parse(out.choices[0].message.content);
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: u } = await admin.auth.getUser(token);
  if (!u?.user) return json({ error: "login" }, 401);

  const key = Deno.env.get("OPENAI_API_KEY");
  if (!key) return json({ error: "no_key" }, 503);

  const since = new Date(Date.now() - 864e5).toISOString();
  const { count } = await admin.from("daftari_ai_log").select("id", { count: "exact", head: true })
    .eq("user_id", u.user.id).gte("created_at", since);
  if ((count ?? 0) >= DAILY_LIMIT) return json({ error: "limit" }, 429);
  await admin.from("daftari_ai_log").insert({ user_id: u.user.id });

  try {
    let text = "";
    let ctx = { today: "", now: "", weekday: "" };
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("multipart/form-data")) {
      const fd = await req.formData();
      ctx = { today: String(fd.get("today") ?? ""), now: String(fd.get("now") ?? ""), weekday: String(fd.get("weekday") ?? "") };
      const audio = fd.get("audio");
      if (audio instanceof File && audio.size > 0) {
        if (audio.size > 8_000_000) return json({ error: "too_big" }, 413);
        text = await transcribe(key, audio);
      } else text = String(fd.get("text") ?? "");
    } else {
      const b = await req.json();
      text = String(b.text ?? "");
      ctx = { today: String(b.today ?? ""), now: String(b.now ?? ""), weekday: String(b.weekday ?? "") };
    }
    text = text.trim().slice(0, 2000);
    if (!text) return json({ text: "", reply: "ما سمعت شي، عيدها مرة ثانية", items: [] });
    const out = await parse(key, text, ctx);
    return json({ text, reply: out.reply ?? "", items: Array.isArray(out.items) ? out.items.slice(0, 20) : [] });
  } catch (e) {
    console.error(String(e));
    return json({ error: "ai_failed" }, 502);
  }
});
