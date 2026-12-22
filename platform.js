/* MAYA platform layer: sign-in, cloud save, and the AI / voice / dictation services the app asks for. */
(function () {
  const SB_URL = 'https://fcubvbixpqrehbecdqlq.supabase.co';
  const SB_KEY = 'sb_publishable_5m7pbMEKGLHMFdCmQqdOzQ_V28e3ruo';
  const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, storageKey: 'maya-auth' } });
  window.MAYA_SB = sb;
  const $ = (id) => document.getElementById(id);
  const SYNC = { 'maya3d:src': 'src', 'maya3d:nb': 'nb', 'maya3d:stickers': 'stickers', 'maya3d:home': 'home' };
  let user = null;

  /* ---------- banner ---------- */
  function banner(msg, kind) {
    let b = $('mayaBanner');
    if (!b) { b = document.createElement('div'); b.id = 'mayaBanner'; document.body.appendChild(b); }
    b.className = kind || '';
    b.textContent = msg;
    b.style.display = msg ? 'block' : 'none';
    clearTimeout(b._t);
    if (msg && kind !== 'stay') b._t = setTimeout(() => { b.style.display = 'none'; }, 7000);
  }
  window.mayaBanner = banner;

  /* ---------- cloud save ---------- */
  const rawSet = Storage.prototype.setItem;
  const pending = {};
  let flushT = null;
  Storage.prototype.setItem = function (k, v) {
    rawSet.call(this, k, v);
    if (this === window.localStorage && SYNC[k] && user) { pending[SYNC[k]] = v; clearTimeout(flushT); flushT = setTimeout(flush, 1200); }
  };
  async function flush() {
    const rows = Object.entries(pending).map(([key, v]) => { let value; try { value = JSON.parse(v); } catch (e) { value = null; } return { user_id: user.id, key, value, updated_at: new Date().toISOString() }; }).filter((r) => r.value !== null);
    for (const k in pending) delete pending[k];
    if (!rows.length) return;
    const { error } = await sb.from('maya_state').upsert(rows);
    const s = $('mayaSync'); if (s) s.textContent = error ? 'ما انحفظ بالحساب' : 'محفوظ بحسابج ✓';
  }
  window.addEventListener('pagehide', () => { if (Object.keys(pending).length) flush(); });
  async function pull() {
    const { data, error } = await sb.from('maya_state').select('key,value,updated_at');
    if (error || !data) return;
    for (const r of data) { const lk = Object.keys(SYNC).find((k) => SYNC[k] === r.key); if (lk && r.value) rawSet.call(localStorage, lk, JSON.stringify(r.value)); }
  }

  /* ---------- AI ---------- */
  async function blobToImage(b) {
    const bmp = await createImageBitmap(b).catch(() => null);
    if (!bmp) return null;
    const max = 1568, sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', 0.85);
    return { media_type: 'image/jpeg', data: url.split(',')[1] };
  }
  async function sample(input, opts) {
    opts = opts || {};
    const { data } = await sb.auth.getSession();
    const sess = data && data.session;
    if (!sess) throw { code: 'not_granted', message: 'سجّلي دخول' };
    const images = opts.images && opts.images.length ? (await Promise.all(opts.images.map(blobToImage))).filter(Boolean) : undefined;
    let r;
    try {
      r = await fetch(SB_URL + '/functions/v1/maya-ai', {
        method: 'POST', signal: opts.signal,
        headers: { Authorization: 'Bearer ' + sess.access_token, apikey: SB_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, images, webSearch: !!opts.webSearch, modelTier: opts.modelTier || 'default' }),
      });
    } catch (e) { throw { code: 'network', message: 'ماكو اتصال' }; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (j.code === 'no_key') banner('ذكاء مايا ينتظر مفتاح Claude API. بعد ما ينضاف بإعدادات Supabase يشتغل كلشي.', 'stay');
      if (j.code === 'rate_limited') banner('وصلتي للحد اليومي لمايا. يرجع باچر.');
      throw { code: j.code || 'server', message: j.message || '' };
    }
    if (typeof j.limit === 'number') { const s = $('mayaUse'); if (s) s.textContent = j.used + ' / ' + j.limit + ' اليوم'; }
    if (opts.onText) try { opts.onText({ text: j.text, delta: j.text }); } catch (e) {}
    return { text: j.text || '', sources: j.sources || [], truncated: !!j.truncated };
  }
  sample.limits = async () => ({ images: true, webSearch: true });
  sample.json = async (input, opts) => { const r = await sample(input, opts); const t = r.text; try { return JSON.parse(t); } catch (e) { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } };

  /* MAYA is a girl: only Arabic voices known to be female may speak for her. No match = she stays silent. */
  const FEMALE = /laila|layla|mariam|maryam|hoda|zariyah|salma|rana|fatima|amina|sana|noura|iman|mouna|aysha|amal|amany|reem|female/i;
  window.mayaVoice = () => ('speechSynthesis' in window ? speechSynthesis.getVoices().find((v) => /^ar/i.test(v.lang) && FEMALE.test(v.name)) : null) || null;

  /* ---------- voice (two voices for the dialogue) ---------- */
  function makeTTS() {
    if (!('speechSynthesis' in window)) return null;
    let lineCb = null, stopped = false;
    const pick = () => {
      const vs = speechSynthesis.getVoices().filter((v) => /^ar/i.test(v.lang));
      const f = window.mayaVoice();
      return { a: f || vs[0] || null, b: vs.find((v) => v !== f) || f || null };
    };
    return {
      onLine(cb) { lineCb = cb; },
      stop() { stopped = true; speechSynthesis.cancel(); },
      async speak(lines) {
        stopped = false; speechSynthesis.cancel();
        const V = pick();
        for (const l of lines) {
          if (stopped) break;
          if (lineCb) try { lineCb({ id: l.id }); } catch (e) {}
          await new Promise((res) => {
            const u = new SpeechSynthesisUtterance(l.text);
            u.lang = 'ar-SA';
            const v = l.voice === 'rounded' ? V.b : V.a; if (v) u.voice = v;
            u.pitch = l.voice === 'rounded' ? 0.8 : 1.15; u.rate = 1;
            u.onend = u.onerror = () => res();
            speechSynthesis.speak(u);
          });
        }
      },
    };
  }

  /* ---------- dictation (Safari on iPad and Chrome) ---------- */
  function makeDictation() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    let rec = null, active = false, cbs = { p: null, f: null, s: null };
    const st = (state, reason) => { if (cbs.s) try { cbs.s({ state, reason }); } catch (e) {} };
    function boot() {
      rec = new SR(); rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true;
      rec.onstart = () => st('listening');
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) { if (cbs.f) cbs.f({ text: r[0].transcript.trim() }); } else interim += r[0].transcript;
        }
        if (cbs.p) cbs.p({ text: interim.trim() });
      };
      rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { active = false; st('idle', 'not_granted'); } };
      rec.onend = () => { if (active) { try { rec.start(); } catch (e) { active = false; st('idle', 'ended'); } } else st('idle', 'stopped'); };
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden && active) { active = false; try { rec.stop(); } catch (e) {} st('idle', 'hidden'); } });
    return {
      start() { if (!rec) boot(); active = true; try { rec.start(); } catch (e) {} return Promise.resolve(); },
      async stop() { active = false; try { rec && rec.stop(); } catch (e) {} },
      onPartial(cb) { cbs.p = cb; }, onFinal(cb) { cbs.f = cb; }, onState(cb) { cbs.s = cb; },
    };
  }

  /* ---------- speech-to-text for video audio ---------- */
  window.MAYA_STT = async (blob, offset, lang) => {
    const { data } = await sb.auth.getSession();
    const sess = data && data.session;
    if (!sess) throw { code: 'not_granted' };
    let r;
    try {
      r = await fetch(SB_URL + '/functions/v1/maya-stt?offset=' + encodeURIComponent(Math.round(offset || 0)) + (lang ? '&lang=' + lang : ''), {
        method: 'POST', headers: { Authorization: 'Bearer ' + sess.access_token, apikey: SB_KEY, 'Content-Type': blob.type || 'audio/wav' }, body: blob,
      });
    } catch (e) { throw { code: 'network' }; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { if (j.code === 'rate_limited') banner('وصلتي للحد اليومي لمايا. يرجع باچر.'); throw { code: j.code || 'server', message: j.message || '' }; }
    return j;
  };

  const services = { sample, tts: makeTTS(), dictation: makeDictation() };
  window.claude = { use: (name) => Promise.resolve(services[name] || null) };

  /* ---------- YouTube player time (for listening timestamps) ---------- */
  window.addEventListener('message', (e) => {
    if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
    try { const d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; if (d && d.info && typeof d.info.currentTime === 'number') window.__ytT = d.info.currentTime; } catch (err) {}
  });

  /* ---------- sign-in gate ---------- */
  let ready; window.mayaReady = new Promise((r) => { ready = r; });
  function gateUI(show, msg) {
    const g = $('gate'); if (!g) return;
    g.style.display = show ? 'grid' : 'none';
    if (msg != null) $('gMsg').textContent = msg;
  }
  /* Students sign in with a name. Supabase needs an address, so the name maps to a fixed internal one that never gets mail.
     Accounts made earlier with an email keep working: anything with @ is used as typed. */
  const cleanName = (s) => s.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  async function nameToLogin(s) {
    const k = cleanName(s).toLowerCase().replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('maya:' + k));
    return 'u' + [...new Uint8Array(h)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('') + '@users.maya-ai.app';
  }
  async function enter(u) {
    user = u;
    $('mayaWho') && ($('mayaWho').textContent = (u.user_metadata && u.user_metadata.name) || u.email || '');
    await pull();
    gateUI(false);
    window.mayaHome && window.mayaHome(true);
    ready();
  }
  document.addEventListener('DOMContentLoaded', async () => {
    const { data } = await sb.auth.getSession();
    if (data && data.session) return enter(data.session.user);
    gateUI(true);
    let mode = 'in';
    const setMode = (m) => { mode = m; $('gGo').textContent = m === 'in' ? 'دخول' : 'إنشاء حساب'; $('gSw').textContent = m === 'in' ? 'ما عندي حساب: سوّي حساب جديد' : 'عندي حساب: دخول'; $('gMsg').textContent = m === 'in' ? '' : 'اختاري اسم تتذكرينه، مثلاً: سارة علي. واحفظي كلمة السر.'; $('gP').autocomplete = m === 'in' ? 'current-password' : 'new-password'; };
    $('gSw').onclick = () => setMode(mode === 'in' ? 'up' : 'in');
    $('gForm').onsubmit = async (e) => {
      e.preventDefault();
      const who = cleanName($('gE').value), password = $('gP').value, isMail = who.includes('@');
      if (who.length < 2 || password.length < 6) { $('gMsg').textContent = 'اكتبي الاسم وكلمة سر 6 حروف أو أكثر.'; return; }
      if (mode === 'up' && isMail) { $('gMsg').textContent = 'اكتبي اسمج بدون إيميل، مثلاً: سارة علي.'; return; }
      const email = isMail ? who : await nameToLogin(who);
      $('gGo').disabled = true; $('gMsg').textContent = '…';
      const res = mode === 'in' ? await sb.auth.signInWithPassword({ email, password }) : await sb.auth.signUp({ email, password, options: { data: { name: who } } });
      $('gGo').disabled = false;
      if (res.error) { $('gMsg').textContent = /Invalid login/i.test(res.error.message) ? 'الاسم أو كلمة السر غلط. إذا حسابج قديم، ادخلي بالإيميل.' : /registered/i.test(res.error.message) ? 'هذا الاسم مأخوذ. إذا إلج ادخلي بيه، وإذا لا زيدي اسم الأب أو رقم.' : 'ما گدرت: ' + res.error.message; return; }
      if (!res.data.session) { $('gMsg').textContent = 'ما كمل إنشاء الحساب. جرّبي مرة ثانية بعد شوية.'; setMode('in'); return; }
      $('gP').value = '';
      enter(res.data.session.user);
    };
  });
  window.mayaSignOut = async () => { await flush(); await sb.auth.signOut(); for (const k of Object.keys(localStorage)) if (k.startsWith('maya3d:')) localStorage.removeItem(k); location.reload(); };
})();
