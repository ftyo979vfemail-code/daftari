/* MAYA platform layer: sign-in, cloud save, and the AI / voice / dictation services the app asks for. */
(function () {
  const SB_URL = 'https://fcubvbixpqrehbecdqlq.supabase.co';
  const SB_KEY = 'sb_publishable_5m7pbMEKGLHMFdCmQqdOzQ_V28e3ruo';
  const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, storageKey: 'maya-auth' } });
  window.MAYA_SB = sb;
  const $ = (id) => document.getElementById(id);
  const SYNC = { 'maya3d:src': 'src', 'maya3d:nb': 'nb', 'maya3d:stickers': 'stickers' };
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

  /* ---------- voice (two voices for the dialogue) ---------- */
  function makeTTS() {
    if (!('speechSynthesis' in window)) return null;
    let lineCb = null, stopped = false;
    const pick = () => {
      const vs = speechSynthesis.getVoices().filter((v) => /^ar/i.test(v.lang));
      return { a: vs[0] || null, b: vs[1] || vs[0] || null };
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

  /* ---------- YouTube (official API, teacher-connected channels) ---------- */
  async function ytCall(path, body) {
    const { data } = await sb.auth.getSession();
    const sess = data && data.session;
    if (!sess) throw { code: 'not_granted' };
    const r = await fetch(SB_URL + '/functions/v1/maya-yt' + path, { method: 'POST', headers: { Authorization: 'Bearer ' + sess.access_token, apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: j.code || 'server', message: j.message || '' };
    return j;
  }
  window.MAYA_YT = {
    captions: (vid) => ytCall('/captions', { vid }),
    mine: () => ytCall('/mine'),
    async connect() { const j = await ytCall('/start', { return_to: location.origin + location.pathname }); location.href = j.url; },
  };
  try {
    const q = new URLSearchParams(location.search).get('yt');
    if (q) {
      const M = { ok: 'انربطت قناتك ✓ هسه أي فيديو منها تضيفه طالبة، كلامه يطلع كلمة كلمة تلقائياً.', denied: 'ما انربطت القناة. لازم توافقين على كل الصلاحيات.', nochannel: 'هذا الحساب ما بيه قناة يوتيوب.', expired: 'الرابط انتهى. جرّبي مرة ثانية.' };
      document.addEventListener('DOMContentLoaded', () => banner(M[q] || '', q === 'ok' ? '' : 'stay'));
      history.replaceState(null, '', location.pathname + location.hash);
    }
  } catch (e) {}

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
  async function enter(u) {
    user = u;
    $('mayaWho') && ($('mayaWho').textContent = u.email || '');
    await pull();
    gateUI(false);
    ready();
  }
  document.addEventListener('DOMContentLoaded', async () => {
    const { data } = await sb.auth.getSession();
    if (data && data.session) return enter(data.session.user);
    gateUI(true);
    let mode = 'in';
    const setMode = (m) => { mode = m; $('gGo').textContent = m === 'in' ? 'دخول' : 'إنشاء حساب'; $('gSw').textContent = m === 'in' ? 'ما عندي حساب: سوّي حساب جديد' : 'عندي حساب: دخول'; $('gMsg').textContent = ''; };
    $('gSw').onclick = () => setMode(mode === 'in' ? 'up' : 'in');
    $('gForm').onsubmit = async (e) => {
      e.preventDefault();
      const email = $('gE').value.trim(), password = $('gP').value;
      if (!email || password.length < 6) { $('gMsg').textContent = 'اكتبي الإيميل وكلمة سر 6 حروف أو أكثر.'; return; }
      $('gGo').disabled = true; $('gMsg').textContent = '…';
      const res = mode === 'in' ? await sb.auth.signInWithPassword({ email, password }) : await sb.auth.signUp({ email, password });
      $('gGo').disabled = false;
      if (res.error) { $('gMsg').textContent = /Invalid login/i.test(res.error.message) ? 'الإيميل أو كلمة السر غلط.' : /registered/i.test(res.error.message) ? 'هذا الإيميل عنده حساب. سجّلي دخول.' : 'ما گدرت: ' + res.error.message; return; }
      if (!res.data.session) { $('gMsg').textContent = 'وصلج إيميل تأكيد. أكدي الحساب وبعدين سجّلي دخول.'; setMode('in'); return; }
      $('gP').value = '';
      enter(res.data.session.user);
    };
  });
  window.mayaSignOut = async () => { await flush(); await sb.auth.signOut(); for (const k of Object.keys(localStorage)) if (k.startsWith('maya3d:')) localStorage.removeItem(k); location.reload(); };
})();
