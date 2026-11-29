/* App: routing and views. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const md = U.md, esc = U.esc;
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const moduleOf = id => MODULES.find(m => m.id === id);
  const LANG_COLOR = { html: 'var(--c-html)', css: 'var(--c-css)', js: 'var(--c-js)', php: 'var(--c-php)', db: 'var(--c-db)', sec: 'var(--c-sec)', web: 'var(--c-web)', bonus: 'var(--c-bonus)' };
  const LANG_LABEL = l => l === 'js' ? 'JavaScript' : l.toUpperCase();
  /* chapter tags: taken from the module unless a lesson or question sets its own */
  LESSONS.forEach(l => { if (!l.chapter) l.chapter = (moduleOf(l.module) || {}).ch; });
  QUESTIONS.forEach((q, i) => { q.id = 'q' + i; if (!q.chapter) q.chapter = (moduleOf(q.m) || {}).ch; });

  /* ---------- study track (the scope itself lives in js/tracks.js) ---------- */
  const ALL = MODULES.flatMap(m => LESSONS.filter(l => l.module === m.id));   /* every lesson, in module order */
  /* the chosen track; with no choice saved, the default track is skipped while it still has no lessons */
  const track = () => {
    const T = TRACKS.current();
    return U.store.get('track', null) || ALL.some(l => TRACKS.hasLesson(T, l)) ? T : TRACKS.list.find(TRACKS.isFull) || T;
  };
  /* scope(): the lessons and modules of the current track. scope(true): the full course. */
  function scope(full) {
    const T = track(), lessons = full ? ALL : ALL.filter(l => TRACKS.hasLesson(T, l));
    return { T, lessons, of: mid => lessons.filter(l => l.module === mid), modules: MODULES.filter(m => lessons.some(l => l.module === m.id)) };
  }
  const lessonsOf = mid => scope().of(mid);
  const trackName = T => TRACKS.text(T.label);
  const PUZZLE_MODULE = 'css';   /* the specificity puzzles belong to this module */

  /* ---------- progress ---------- */
  const LAST_STEP = STEP_NAMES.length - 1;
  const OLD_STEP = STEP_PARTS.reduce((m, parts, i) => { parts.forEach(p => { m[p] = i; }); return m; }, []);   /* old step (= part) -> new step */
  const P = {
    done: () => U.store.get('done', {}),
    chal: () => U.store.get('chal', {}),
    markDone(id) { const d = P.done(); d[id] = true; U.store.set('done', d); REVIEW.touch(); },
    markChal(id) { const d = P.chal(); d[id] = true; U.store.set('chal', d); REVIEW.touch(); },
    /* the position in a lesson is saved in wdl:step5 / wdl:seen5:<id>. Positions saved when lessons had 8 steps (wdl:step,
       wdl:seen:<id>, values 0-7) are read through OLD_STEP and never written again, so the old keys stay as they were. */
    step(id, n) {
      const s = U.store.get('step5', {});
      if (n !== undefined) { s[id] = n; U.store.set('step5', s); U.store.set('last', id); return; }
      if (id in s) return s[id];
      const o = U.store.get('step', {})[id]; return o === undefined ? 0 : OLD_STEP[o] || 0;
    },
    seen(id, list) {
      if (list) { U.store.set('seen5:' + id, list); return; }
      return U.store.get('seen5:' + id, null) || [...new Set(U.store.get('seen:' + id, [0]).map(i => OLD_STEP[i] || 0))];
    },
    q(id, ok) { REVIEW.record(id, ok); }
  };
  const moduleProgress = mid => { const ls = lessonsOf(mid), d = P.done(); return ls.length ? ls.filter(l => d[l.id]).length / ls.length : 0; };

  /* ---------- theme & Arabic ---------- */
  const themeBtn = $('#themeBtn');
  const applyTheme = t => { if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); };
  applyTheme(U.store.get('theme', null));
  let turns = 0;
  themeBtn.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    const swap = () => { applyTheme(next); U.store.set('theme', next); };
    themeBtn.querySelector('svg').style.transform = 'rotate(' + (++turns * 180) + 'deg)';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
    /* the new theme spreads in a circle from the button; browsers without view transitions fade the colours */
    if (!document.startViewTransition) {
      const html = document.documentElement;
      html.classList.add('theme-fade'); swap();
      setTimeout(() => html.classList.remove('theme-fade'), 400);
      return;
    }
    const r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(swap).ready.then(() => {
      document.documentElement.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 550, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  });
  const t = I18N.t;
  const paintChrome = () => {
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === I18N.lang()));
    const T = track();
    $('#brandSub').innerHTML = esc(trackName(T)) + ' · <bdi>' + esc(TRACKS.semester) + '</bdi>';
    $('#foot').textContent = t('footer', TRACKS.text(T.chapters));
    progressTools($('#footTools'), false);
    const seg = $('#trackSeg');
    seg.setAttribute('aria-label', t('trackLabel'));
    seg.innerHTML = TRACKS.list.map(x => `<button type="button" data-track="${x.id}" aria-pressed="${x.id === T.id}">${esc(trackName(x))}</button>`).join('');
  };
  const setTrack = id => { if (id === track().id) return; TRACKS.pick(id); paintChrome(); route(); };
  $('#trackSeg').addEventListener('click', e => { const b = e.target.closest('[data-track]'); if (b) setTrack(b.dataset.track); });
  const menuBtn = $('#menuBtn'), topbar = $('.topbar');
  const setMenu = on => { topbar.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', String(on)); };
  menuBtn.addEventListener('click', () => setMenu(!topbar.classList.contains('open')));
  /* one line about the track's exam: a countdown before it, a plain note after it, nothing for a track with no exam */
  function examLine(T) {
    const ts = TRACKS.date(T); if (!ts) return '';
    const when = new Date(ts).toLocaleString(I18N.isAr() ? 'ar-BH-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bahrain' });
    if (ts < Date.now()) return `<div class="countdown past"><span class="cd-text muted small">${t('examWas', esc(trackName(T)), when)}</span></div>`;
    const days = Math.ceil((ts - Date.now()) / 86400000);
    return `<div class="countdown"><span class="cd-num">${days}</span><span class="cd-text"><strong>${t('daysTo', days, esc(trackName(T)))}</strong><br><span class="muted small">${when}</span></span></div>`;
  }
  function trackBar(S) {
    const d = P.done(), n = S.lessons.filter(l => d[l.id]).length, tot = S.lessons.length;
    return `<div class="track-progress"><span class="chip">${esc(trackName(S.T))}</span><div class="bar" aria-hidden="true"><span style="width:${tot ? Math.round(n / tot * 100) : 0}%"></span></div><span class="small muted">${t('lessonsDone', n, tot)}</span></div>`;
  }
  paintChrome();
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang === I18N.lang()) return;
    const go = () => { I18N.setLang(b.dataset.lang); paintChrome(); route(); };
    if (b.dataset.lang === 'ar' && !LOAD.ready('ar')) LOAD.need('ar').then(go, () => { app.innerHTML = `<div class="note">${t('loadFail')}</div>`; }); else go();
  }));
  const strip = x => md(x).replace(/^<p>|<\/p>$/g, '');

  /* ---------- shared widgets ---------- */
  /* Live lab: editors + preview + console */
  function lab(host, cfg, opts = {}) {
    const mode = cfg.mode || (cfg.php !== undefined ? 'php' : cfg.html !== undefined || cfg.css !== undefined ? 'web' : 'js');
    const isPhp = mode === 'php';
    const langs = isPhp ? ['php'] : opts.tabs || (mode === 'js' ? ['js'] : ['html', 'css', 'js'].filter(l => cfg[l] !== undefined && (l !== 'js' || cfg.js !== undefined)));
    if (!isPhp && !opts.tabs && mode !== 'js' && !langs.includes('html')) langs.unshift('html');
    const stacked = mode === 'js' || U.store.get('labStack', false);
    const wrap = h(`<div class="lab ${stacked ? 'stack' : ''}">
      <div class="panel"><div class="panel-head"><div class="tabs" role="tablist"></div><div class="row"><button class="btn small ghost" data-act="layout" type="button" title="${t('layoutTip')}" aria-label="${t('layoutTip')}">⇵</button><button class="btn small ghost" data-act="full" type="button" title="${t('fullTip')}" aria-label="${t('fullTip')}" aria-pressed="false">⛶</button><button class="btn small ghost" data-act="reset" type="button">${t('reset')}</button><button class="btn small primary" data-act="run" type="button">${t('run')}</button></div></div><div class="eds"></div></div>
      <div class="panel"><div class="panel-head"><span>${mode === 'js' ? t('console') : t('result')}</span></div>
        <div class="preview" ${mode === 'js' ? 'style="display:none"' : ''}><iframe title="Result preview" sandbox="allow-scripts allow-same-origin allow-forms allow-modals"></iframe></div>
        <div class="console" data-empty="${esc(t('consoleEmpty'))}" aria-live="polite" ${mode === 'js' ? 'style="max-height:none;min-height:200px"' : ''}></div></div>
    </div>`);
    host.appendChild(wrap);
    /* phones: one panel at a time, a Code / Result switch (CSS shows the switch and the chosen panel only at 720px and below) */
    const panels = [...wrap.children].filter(x => x.classList.contains('panel'));
    panels[0].dataset.p = 'code'; panels[1].dataset.p = 'result'; wrap.dataset.view = 'code';
    const sw = h(`<div class="lab-switch seg" role="group" aria-label="${esc(t('labView'))}"><button type="button" aria-pressed="true" data-v="code">${t('labCode')}</button><button type="button" aria-pressed="false" data-v="result">${mode === 'js' ? t('console') : t('result')}</button></div>`);
    const setView = v => { wrap.dataset.view = v; sw.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); };
    sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setView(b.dataset.v); });
    wrap.insertBefore(sw, wrap.firstChild);
    const tabs = $('.tabs', wrap), eds = $('.eds', wrap), editors = {};
    const initial = {};
    langs.forEach((l, i) => {
      initial[l] = cfg[l] || '';
      const b = h(`<button type="button" role="tab" aria-selected="${i === 0}" style="--tabc:${LANG_COLOR[l]}">${LANG_LABEL(l)}</button>`);
      tabs.appendChild(b);
      const box = h('<div style="height:100%;' + (i ? 'display:none' : '') + '"></div>'); eds.appendChild(box);
      const ed = h('<div style="min-height:' + (opts.height || 420) + 'px;height:100%"></div>'); box.appendChild(ed);
      editors[l] = U.editor(ed, l, initial[l], opts.onInput);
      b.addEventListener('click', () => {
        [...tabs.children].forEach(x => x.setAttribute('aria-selected', 'false')); b.setAttribute('aria-selected', 'true');
        [...eds.children].forEach(x => x.style.display = 'none'); box.style.display = '';
      });
    });
    const iframe = $('iframe', wrap), con = $('.console', wrap);
    const values = () => { const v = Object.assign({ html: '', css: '', js: '' }, opts.fixed || {}); langs.forEach(l => v[l] = editors[l].get()); return v; };
    let runIt = () => U.run(values(), iframe, con);
    if (isPhp) runIt = phpPanel(host, wrap, cfg, values);
    $('[data-act=run]', wrap).addEventListener('click', () => { runIt(); if (matchMedia('(max-width: 720px)').matches) setView('result'); });
    $('[data-act=layout]', wrap).addEventListener('click', () => {
      if (mode === 'js') return;
      const on = !wrap.classList.contains('stack');
      document.querySelectorAll('.lab').forEach(l => { if (!l.dataset.jsonly) l.classList.toggle('stack', on); });
      U.store.set('labStack', on);
    });
    if (mode === 'js') { wrap.dataset.jsonly = '1'; $('[data-act=layout]', wrap).hidden = true; }
    const fullBtn = $('[data-act=full]', wrap);
    const setFull = on => {
      wrap.classList.toggle('lab-full', on); document.body.classList.toggle('has-full', on);
      fullBtn.setAttribute('aria-pressed', String(on)); fullBtn.textContent = on ? '✕' : '⛶';
      fullBtn.title = on ? t('exitFull') : t('fullTip'); fullBtn.setAttribute('aria-label', fullBtn.title);
      const ta = wrap.querySelector('.eds > div:not([style*="display: none"]) textarea'); if (ta) ta.focus();
    };
    fullBtn.addEventListener('click', () => setFull(!wrap.classList.contains('lab-full')));
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape' && wrap.classList.contains('lab-full')) { e.stopPropagation(); setFull(false); fullBtn.focus(); } });
    wrap.addEventListener('run', () => runIt());
    $('[data-act=reset]', wrap).addEventListener('click', () => { langs.forEach(l => editors[l].set(initial[l])); runIt(true); });
    if (opts.autorun !== false) runIt();
    return { values, editors, run: () => runIt(), iframe, con, set: v => langs.forEach(l => v[l] !== undefined && editors[l].set(v[l])) };
  }

  /* PHP result panel: a fake request bar, the rendered page, the raw output and a log of what the "server" did.
     Returns run(fresh): send the request in the bar; fresh = start as a new visitor (no cookies, no session). */
  function phpPanel(host, wrap, cfg, values) {
    const iframe = $('iframe', wrap), con = $('.console', wrap), panel = iframe.closest('.panel');
    iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
    con.style.maxHeight = '190px';
    const r0 = Object.assign({ query: '', body: '', ip: '' }, cfg.req || {});
    r0.method = (r0.method || (r0.body ? 'POST' : 'GET')).toUpperCase();
    const bar = h(`<div class="reqbar" dir="ltr">
      <select data-f="method" aria-label="HTTP method"><option>GET</option><option>POST</option></select>
      <label class="grow"><span>index.php?</span><input data-f="query" spellcheck="false" autocapitalize="off" placeholder="name=Ali&amp;age=20"></label>
      <label class="grow" data-w="body"><span>POST</span><input data-f="body" spellcheck="false" autocapitalize="off" placeholder="email=a@b.com"></label>
      <label data-w="ip"><span>IP</span><input data-f="ip" spellcheck="false" size="13"></label>
      <button class="btn small ghost" data-act="visitor" type="button" title="${esc(t('phpNewVisitorTip'))}">${t('phpNewVisitor')}</button></div>`);
    panel.insertBefore(bar, $('.preview', wrap));
    const raw = h(`<details class="rawout"><summary>${t('phpRaw')}</summary><pre class="code" data-lang="html"><code></code></pre></details>`);
    panel.insertBefore(raw, con);
    const f = k => $('[data-f=' + k + ']', bar);
    const setBar = r => { f('method').value = r.method; f('query').value = r.query || ''; f('body').value = r.body || ''; f('ip').value = r.ip || ''; sync(); };
    const sync = () => { $('[data-w=body]', bar).hidden = f('method').value !== 'POST'; $('[data-w=ip]', bar).hidden = !r0.ip; };
    f('method').addEventListener('change', sync);
    bar.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); send(false); } });
    setBar(r0);
    if (cfg.db || cfg.files) {
      const info = h('<details class="model phpinfo"><summary>' + t('phpFiles') + '</summary></details>');
      Object.entries(cfg.files || {}).forEach(([n, c]) => info.insertAdjacentHTML('beforeend', '<p class="small muted" dir="ltr">' + esc(n) + '</p>' + U.codeBlock('php', c)));
      if (cfg.db) info.insertAdjacentHTML('beforeend', '<p class="small muted">' + t('phpDb', cfg.db.name, cfg.db.user || 'root', cfg.db.pass || '') + '</p>' + U.codeBlock('sql', cfg.db.sql.replace(/;\s*(?=\S)/g, ';\n')));
      host.appendChild(info);
    }
    let visitor = PHPRUN.visitor(), seq = 0;
    const line = (cls, msg) => { const d = document.createElement('div'); d.className = cls; d.textContent = (cls === 'error' ? '✖ ' : cls === 'warn' ? '⚠ ' : '› ') + msg; con.appendChild(d); };
    const onMsg = e => {
      if (!wrap.isConnected) { window.removeEventListener('message', onMsg); return; }
      const d = e.data; if (!d || !d.__php || e.source !== iframe.contentWindow) return;
      if (d.link) { line('log', t('phpLink', d.link)); return; }
      setBar({ method: d.method, query: d.query, body: d.body, ip: f('ip').value }); send(false, d.files);
    };
    window.addEventListener('message', onMsg);
    const DOC = '<!DOCTYPE html><style>body{font-family:system-ui,Segoe UI,sans-serif;margin:12px;color:#111}</style><script>(function(){function S(d){d.__php=1;parent.postMessage(d,"*")}' +
      'document.addEventListener("submit",function(e){e.preventDefault();var f=e.target,fd;try{fd=new FormData(f,e.submitter)}catch(x){fd=new FormData(f)}' +
      /* file inputs: sent as files only with method="post" and enctype="multipart/form-data", like a real browser */
      'var p=new URLSearchParams(),files={},wait=[],m=(f.getAttribute("method")||"get").toUpperCase()==="POST"?"POST":"GET",multi=m==="POST"&&(f.getAttribute("enctype")||"").toLowerCase()==="multipart/form-data";' +
      'fd.forEach(function(v,k){if(typeof v==="string"){p.append(k,v)}else if(multi){if(v.name){wait.push(new Promise(function(res){var r=new FileReader();r.onload=function(){files[k]={name:v.name,type:v.type||"application/octet-stream",size:v.size,data:String(r.result).split(",")[1]||""};res()};r.readAsDataURL(v)}))}else{files[k]={name:"",type:"",size:0,error:4}}}else{p.append(k,v.name||"")}});' +
      'Promise.all(wait).then(function(){var q=p.toString(),a=f.getAttribute("action")||"",i=a.indexOf("?");S({method:m,query:m==="GET"?q:(i>-1?a.slice(i+1):""),body:m==="POST"?q:"",files:multi?files:null})})},true);' +
      'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href")||"";if(/^#/.test(h))return;e.preventDefault();var i=h.indexOf("?");S(i>-1?{method:"GET",query:h.slice(i+1),body:""}:{link:h})});})();<\/script>';
    const when = ms => { const d = Math.round((ms - Date.now()) / 86400000); return d >= 1 ? t('phpDays', d) : t('phpSecs', Math.max(1, Math.round((ms - Date.now()) / 1000))); };
    async function send(reseed, files) {
      const my = ++seq;
      const req = { method: f('method').value, query: f('query').value.replace(/^\?/, ''), body: f('method').value === 'POST' ? f('body').value : '', ip: f('ip').value || undefined };
      if (req.method === 'POST') req.files = files || (reseed ? r0.files : undefined);
      if (!PHPRUN.loaded()) { con.innerHTML = ''; line('log', t('phpLoading')); }
      let r;
      try { r = await PHPRUN.send(values().php, req, visitor, { db: cfg.db, files: cfg.files, reseed }); }
      catch (e) { if (my === seq) { con.innerHTML = ''; line('error', t('phpLoadFail')); } return; }
      if (my !== seq || !wrap.isConnected) return;
      con.innerHTML = '';
      line('log', '#' + visitor.n + '  ' + req.method + ' index.php' + (req.query ? '?' + req.query : '') + (req.body ? '   [' + (() => { try { return decodeURIComponent(req.body.replace(/\+/g, ' ')); } catch (e) { return req.body; } })() + ']' : ''));
      Object.entries(req.files || {}).forEach(([k, x]) => line('log', '   file ' + k + ': ' + (x.error ? '(no file, error ' + x.error + ')' : x.name + ', ' + (x.type || '?') + ', ' + (x.size !== undefined ? x.size : (x.content || '').length) + ' bytes')));
      r.errors.forEach(x => line(/Fatal|Parse/.test(x.level) ? 'error' : 'warn', x.level + (x.line ? ' (line ' + x.line + ')' : x.file ? ' (' + x.file + ')' : '') + ': ' + x.msg.split('\n')[0].replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&')));
      if (r.died) line('alert', t('phpDied'));
      if (r.status !== 200) line('log', 'HTTP status: ' + r.status);
      if (r.redirect) line('alert', t('phpRedirect', r.redirect));
      r.setCookies.forEach(c => line('alert', 'Set-Cookie: ' + c.name + '=' + c.value + '  (' + (c.deleted ? t('phpCookieGone') : c.expires ? when(c.expires) : t('phpCookieSession')) + (c.httponly ? ', HttpOnly' : '') + (c.secure ? ', Secure' : '') + ')'));
      const jar = Object.entries(r.cookies);
      if (jar.length) line('log', t('phpJar') + ' ' + jar.map(([k, v]) => k + '=' + (k === 'PHPSESSID' ? v.slice(0, 8) + '…' : v)).join('; '));
      if (r.session) line('log', '$_SESSION: ' + JSON.stringify(r.session));
      if (!r.html.trim()) line('log', t('phpEmpty'));
      $('code', raw).innerHTML = U.hl('html', r.html);
      iframe.srcdoc = DOC + r.html;
    }
    $('[data-act=visitor]', bar).addEventListener('click', () => { visitor = PHPRUN.visitor(); send(true); });
    return fresh => { if (fresh) { visitor = PHPRUN.visitor(); setBar(r0); } return send(true); };
  }

  function quiz(host, qs, opts = {}) {
    let answered = 0, right = 0;
    const head = opts.score ? h('<div class="row" style="margin-bottom:10px"><span class="score-pill">0 / ' + qs.length + '</span></div>') : null;
    if (head) host.appendChild(head);
    qs.forEach((q, qi) => {
      const card = h(`<div class="q"><div class="prompt">${opts.number ? (qi + 1) + '. ' : ''}${md(q.q).replace(/^<p>|<\/p>$/g, '')}${q.src ? ' <span class="chip">' + esc(q.src) + '</span>' : ''}</div><div class="opts"></div></div>`);
      const opsEl = $('.opts', card);
      if (q.o.length > 2) {
        const hb = h(`<button class="btn small ghost mcq-hint" type="button">💡 ${t('mcqHint')}</button>`);
        hb.addEventListener('click', () => {
          const wrong = [...opsEl.children].filter((x, j) => j !== q.a && !x.disabled);
          if (wrong.length > 1) { const x = wrong[Math.floor(Math.random() * wrong.length)]; x.disabled = true; x.classList.add('struck'); }
          if ([...opsEl.children].filter((x, j) => j !== q.a && !x.disabled).length <= 1) hb.disabled = true;
        });
        card.insertBefore(hb, opsEl);
      }
      q.o.forEach((o, i) => {
        const b = h(`<button class="opt" type="button"><span class="k">${'ABCDE'[i]}</span><span>${md(o).replace(/^<p>|<\/p>$/g, '')}</span></button>`);
        b.addEventListener('click', () => {
          const ok = i === q.a;
          [...opsEl.children].forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); });
          const mh = card.querySelector('.mcq-hint'); if (mh) mh.disabled = true;
          if (!ok) b.classList.add('wrong');
          card.appendChild(h(`<div class="explain ${ok ? 'good' : 'bad'}"><strong>${ok ? t('correct') : t('notQuite')}</strong> ${md(q.why).replace(/^<p>|<\/p>$/g, '')}</div>`));
          answered++; if (ok) right++;
          if (q.id) P.q(q.id, ok);
          if (head) head.firstElementChild.textContent = right + ' / ' + qs.length;
          if (answered === qs.length && opts.onDone) opts.onDone(right, qs.length);
        });
        opsEl.appendChild(b);
      });
      host.appendChild(card);
    });
  }

  function renderChecks(host, items) {
    host.innerHTML = '';
    items.forEach(c => host.appendChild(h(`<div class="check ${c.ok ? 'ok' : 'no'}"><span class="ic">${c.ok ? '✓' : '✗'}</span><span>${md(c.d).replace(/^<p>|<\/p>$/g, '')}</span>${c.pts !== undefined ? '<span class="pts">' + (c.ok ? c.pts : 0) + ' / ' + c.pts + '</span>' : ''}</div>`)));
  }

  /* Help panel: progressive hints (what is missing, then the next line of the model answer) + show answer */
  function helpPanel(host, L, opts) {
    const box = h(`<div class="help"><div class="row">
        <button class="btn" data-h="hint" type="button">💡 ${t('hint')}</button>
        <button class="btn ghost" data-h="answer" type="button" aria-expanded="false">👁 ${t('showModel')}</button>
        <span class="small muted" data-h="count"></span></div>
      <div class="hint-out" aria-live="polite"></div><div class="answer-out"></div></div>`);
    host.appendChild(box);
    const out = $('.hint-out', box), ans = $('.answer-out', box), count = $('[data-h=count]', box);
    let used = 0, tipShown = false;
    const solLines = () => {
      const list = [];
      Object.entries(opts.solution()).forEach(([lang, code]) => code.split('\n').forEach(line => { if (line.trim() && !/^\s*(\/\/|\/\*|<!--|#\s)/.test(line)) list.push({ lang, line }); }));
      return list;
    };
    const nextLine = () => {
      const v = L.values();
      const have = {}; Object.keys(v).forEach(l => { have[l] = new Set((v[l] || '').split('\n').map(x => x.trim()).filter(Boolean)); });
      return solLines().find(x => !(have[x.lang] && have[x.lang].has(x.line.trim())));
    };
    $('[data-h=hint]', box).addEventListener('click', async () => {
      used++; count.textContent = t('hintsUsed', used); if (opts.onUse) opts.onUse(used);
      if (!tipShown && opts.tip) {
        tipShown = true;
        out.innerHTML = '<div class="hint-card"><span class="muted small">' + t('checking') + '</span></div>';
        const tip = await opts.tip();
        out.innerHTML = '<div class="hint-card">' + (tip ? '<strong>' + t('hintNext') + '</strong> ' + md(tip).replace(/^<p>|<\/p>$/g, '') : t('hintAllPass')) + '</div>';
        return;
      }
      const nx = nextLine();
      if (!nx) { out.innerHTML = '<div class="hint-card">' + t('hintNoMore') + '</div>'; return; }
      out.innerHTML = `<div class="hint-card"><div class="row" style="justify-content:space-between"><strong>${t('hintLine')}</strong><span class="chip ${nx.lang}">${nx.lang.toUpperCase()}</span></div>${U.codeBlock(nx.lang, nx.line.trim())}<button class="btn small" type="button" data-h="add">＋ ${t('addLine')}</button></div>`;
      $('[data-h=add]', out).addEventListener('click', () => {
        const ed = L.editors[nx.lang]; if (!ed) return;
        const ta = ed.el, cur = ta.value;
        let pos = ta.dataset.caret !== undefined ? Math.min(+ta.dataset.caret, cur.length) : -1;
        if (pos < 0) {
          /* not clicked yet: an indented line goes before the last closing brace, otherwise at the end */
          pos = cur.length;
          if (/^\s+/.test(nx.line)) { const m = cur.match(/\n?[ \t]*\}\)?;?[ \t]*\s*$/); if (m) pos = m.index; }
        }
        if (pos > 0 && pos < cur.length && cur[pos - 1] !== '\n') { const nl = cur.indexOf('\n', pos); pos = nl < 0 ? cur.length : nl; }
        const before = cur.slice(0, pos), after = cur.slice(pos);
        const indent = (nx.line.match(/^\s*/) || [''])[0];
        const ins = (before && !before.endsWith('\n') ? '\n' : '') + indent + nx.line.trim() + '\n';
        ed.set(before + ins + after); ta.dispatchEvent(new Event('input'));
        ta.focus(); ta.selectionStart = ta.selectionEnd = (before + ins).length; ta.dataset.caret = String((before + ins).length);
        const tabBtn = [...ta.closest('.lab').querySelectorAll('.tabs button')].find(b => b.textContent.toLowerCase().startsWith(nx.lang === 'js' ? 'javascript' : nx.lang));
        if (tabBtn) tabBtn.click();
        out.innerHTML = '<div class="hint-card small muted">' + t('lineAdded') + '</div>';
      });
    });
    $('[data-h=answer]', box).addEventListener('click', e => {
      const b = e.currentTarget, open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open)); b.textContent = '👁 ' + (open ? t('showModel') : t('hideModel'));
      ans.innerHTML = open ? '' : Object.entries(opts.solution()).map(([l, c]) => U.codeBlock(l, c)).join('');
    });
    return { used: () => used };
  }

  /* PHP challenge: a new visitor sends ch.requests in order; each check gets the list of results (html, text, doc, cookies, session, redirect…). */
  async function gradePhp(ch, code) {
    let rs = null;
    try { rs = await PHPRUN.play(code, ch.requests || [{}], { db: ch.db, files: ch.files }); rs.forEach(r => { r.doc = new DOMParser().parseFromString(r.html, 'text/html'); }); } catch (e) { rs = null; }
    return ch.checks.map(c => { let ok = false; try { ok = !!rs && !!c.t(rs, code); } catch (e) { ok = false; } return { d: c.d, ok }; });
  }

  /* Challenge (auto-checked exercise) */
  let gradeFrame = null;
  const frame = () => gradeFrame || (gradeFrame = U.hiddenFrame());
  function challenge(host, ch, lessonId) {
    const box = h(`<div><div class="task">${md(ch.task)}</div><div class="labhost"></div>
      <div class="row"><button class="btn primary" data-act="check" type="button">${t('check')}</button></div>
      <div class="checks" aria-live="polite"></div><div class="helphost"></div></div>`);
    host.appendChild(box);
    const tabs = ch.tabs || ['html'];
    const cfg = { mode: ch.mode };
    tabs.forEach(t => cfg[t] = (ch.starter || {})[t] || '');
    if (ch.mode === 'php') Object.assign(cfg, { req: ch.req || (ch.requests || [])[0], db: ch.db, files: ch.files });
    const fixed = {};
    ['html', 'css', 'js'].forEach(t => { if (!tabs.includes(t) && ch.starter && ch.starter[t] !== undefined) fixed[t] = ch.starter[t]; });
    const L = lab($('.labhost', box), cfg, { tabs: tabs.slice(), fixed });
    const checksEl = $('.checks', box);
    const runChecks = async () => {
      const v = L.values();
      if (ch.mode === 'php') return gradePhp(ch, v.php);
      const f = frame();
      const extra = ch.exports ? 'window.__exp={};' + ch.exports.map(n => 'try{window.__exp[' + JSON.stringify(n) + ']=' + n + '}catch(e){}').join(';') : 'window.__exp={};';
      await U.run(v, f, null, extra);
      let r = {};
      if (ch.test) { try { r = await ch.test(f.contentDocument, f.contentWindow) || {}; } catch (e) { r = { err: e.message }; } }
      return ch.checks.map(c => { let ok = false; try { ok = !!c.t(f.contentDocument, f.contentWindow, v, r); } catch (e) { ok = false; } return { d: c.d, ok }; });
    };
    helpPanel($('.helphost', box), L, { solution: () => ch.solution, tip: async () => { const it = await runChecks(); const miss = it.find(i => !i.ok); return miss ? miss.d : null; } });
    $('[data-act=check]', box).addEventListener('click', async () => {
      checksEl.innerHTML = '<div class="check"><span class="ic">…</span><span>' + t('checking') + '</span></div>';
      const items = await runChecks();
      renderChecks(checksEl, items);
      L.run();
      if (items.every(i => i.ok)) { P.markChal(lessonId); checksEl.appendChild(h('<div class="done-banner">' + t('allPassed') + '</div>')); }
    });
  }

  /* ---------- VIEWS ---------- */
  function viewHome() {
    const S = scope(), T = S.T, ls = S.lessons;
    const last = U.store.get('last', null), lastL0 = ls.find(l => l.id === last), lastL = lastL0 && I18N.lesson(lastL0);
    const hasExam = EXAMS.some(e => TRACKS.hasExam(T, e.id));
    const hasQ = QUESTIONS.filter(q => TRACKS.hasModule(T, q.m)).length;
    const server = S.modules.some(m => m.id === 'php');   /* the code sample follows the track: PHP once the server part is in scope */
    const sample = server ? U.hl('php', `<?php
$stmt = $db->prepare("SELECT * FROM users WHERE email = :email");
$stmt->bindParam(':email', $_POST['email']);
$stmt->execute();
$user = $stmt->fetch();
?>
<div class="welcome">Welcome <?= $user['username'] ?></div>`) : U.hl('js', `gradeForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const newRow = createGradeRow();
  gradeTbody.appendChild(newRow);
});`);
    app.innerHTML = `
    <section class="hero">
      <div>
        <span class="chip">ITCS333 · ${esc(trackName(T))}</span>
        <h1 style="margin-top:14px">${t('heroTitle')}</h1>
        <p class="lead">${ls.length ? t('heroLead', ls.length, esc(TRACKS.text(T.scopeNote)), hasExam) : t('trackEmpty')}</p>
        ${examLine(T)}
        <div class="row">
          ${ls.length ? `<a class="btn primary" href="#lesson-${lastL ? lastL.id : ls[0].id}">${lastL ? t('continue') + esc(lastL.title) : t('start1')}</a>` : ''}
          ${hasExam ? `<a class="btn" href="#exam">${t('takeMock')}</a>` : ''}
        </div>
        ${ls.length ? trackBar(S) : ''}
      </div>
      <div class="hero-code">${sample}</div>
    </section>
    <div id="todayHost">${todayCard()}</div>
    <div class="quick">
      <a href="#learn"><div class="card"><h3>${t('qLearnT')}</h3><p class="muted small">${t('qLearnD', S.modules.length, ls.length)}</p></div></a>
      <a href="#practice"><div class="card"><h3>${t('qPracT')}</h3><p class="muted small">${t('qPracD', hasQ)}</p></div></a>
      ${TRACKS.hasModule(T, PUZZLE_MODULE) ? `<a href="#practice-puzzles"><div class="card"><h3>${t('qPuzT')}</h3><p class="muted small">${t('qPuzD')}</p></div></a>` : ''}
      ${hasExam ? `<a href="#practice-exam"><div class="card"><h3>${t('qRandT')}</h3><p class="muted small">${t('qRandD')}</p></div></a>` : ''}
      <a href="#paper"><div class="card"><h3>${t('qPaperT')}</h3><p class="muted small">${t('qPaperD')}</p></div></a>
      <a href="#drills"><div class="card"><h3>${t('qDrillT')}</h3><p class="muted small">${t('qDrillD')}</p></div></a>
    </div>
    <div class="section-title"><h2>${t('thePath')}</h2><a href="#guide" class="small">${t('howStudy')}</a></div>
    <div class="path">${S.modules.map(m => `
      <a class="module-card" href="#lesson-${S.of(m.id)[0].id}" style="--mc:${LANG_COLOR[m.lang]}">
        <span class="num">${m.num}</span>
        <span class="row"><span class="chip ${m.lang}">${m.ch}</span><span class="small muted">${t('nLessons', S.of(m.id).length)}</span></span>
        <h3>${esc(I18N.modTitle(m))}</h3><p class="small muted" style="margin:0">${esc(I18N.modBlurb(m))}</p>
        <div class="bar" aria-label="progress"><span style="width:${Math.round(moduleProgress(m.id) * 100)}%"></span></div>
      </a>`).join('')}</div>`;
    /* the drill of the day needs the "exam" group: fetch it quietly for a student who has started, then redraw the card */
    if (!LOAD.ready('exam') && Object.keys(P.done()).length) LOAD.need('exam').then(() => { const th = $('#todayHost'); if (th) th.innerHTML = todayCard(); }, () => {});
  }

  /* ---------- Today: daily review, streak, export / import ---------- */
  function todayPlan() {
    const S = scope(), T = S.T, done = P.done();
    const qs = QUESTIONS.map((q, i) => I18N.question(q, i)).filter(q => TRACKS.hasModule(T, q.m));
    const dueQs = REVIEW.due(qs).slice(0, 8);
    const fin = new Set(S.modules.filter(m => { const ls = S.of(m.id); return ls.length && ls.every(l => done[l.id]); }).map(m => m.id));
    if (!fin.size) S.modules.forEach(m => { if (S.of(m.id).some(l => done[l.id])) fin.add(m.id); });
    const mixQs = REVIEW.mix(qs, fin, dueQs.length >= 8 ? 2 : 3, dueQs.map(q => q.id));
    const started = Object.keys(done).length > 0 || U.store.get('drills', []).length > 0;
    const drill = started && typeof DRILLS !== 'undefined' ? REVIEW.weakDrill(DRILLS.list.filter(dr => TRACKS.hasModule(T, dr.m)), U.store.get('drills', []), U.store.get('papers', [])) : null;
    const td = U.store.get('today', {});
    return { qs: dueQs.concat(mixQs), due: dueQs.length, mix: mixQs.length, setDone: td.day === REVIEW.dayKey() && !!td.set, drill };
  }
  /* for a student who has not done any lesson or drill yet: lesson 1 and a 3-minute drill ('' for everyone else) */
  function startHere() {
    const S = scope(), first = S.lessons[0];
    if (!first || Object.keys(P.done()).length || U.store.get('drills', []).length) return '';
    const drill = TRACKS.hasModule(S.T, 'forms') ? '#drill-controls' : '#drills';
    return `<section class="today-card start-here"><div><h2 style="margin:0 0 4px">${t('startHereH')}</h2><p class="muted" style="margin:0">${t('startHereLead', esc(I18N.lesson(first).title))}</p></div>
        <div class="row"><a class="btn primary" href="#lesson-${first.id}">${t('start1')}</a><a class="btn" href="${drill}">${t('startHereDrill')}</a></div></section>`;
  }
  function todayCard() {
    const pl = todayPlan(), st = REVIEW.streak();
    if (!(pl.due || (!pl.setDone && pl.mix) || pl.drill)) {
      /* a new student (no lesson done, no drill run): a "Start here" line instead of an empty card */
      return startHere();
    }
    return `<section class="today-card"><div><h2 style="margin:0 0 4px">${t('todayH')}</h2><p class="muted" style="margin:0">${t('todayCardLead', pl.due, pl.setDone ? 0 : pl.mix)}</p></div>
      <div class="row"><span class="chip ${st.n ? 'done' : ''}">${t('streakN', st.n)}</span><a class="btn primary" href="#today">${t('todayStart')}</a></div></section>`;
  }
  function viewToday() {
    const pl = todayPlan(), st = REVIEW.streak(), fresh = startHere();
    if (fresh && !pl.qs.length && !pl.drill) { app.innerHTML = `<h1>${t('todayH')}</h1><p class="muted" style="max-width:70ch">${t('todayLead')}</p>${fresh}`; return; }   /* a new student: nothing to review yet */
    app.innerHTML = `<h1>${t('todayH')}</h1><p class="muted" style="max-width:70ch">${t('todayLead')}</p>
      <div class="row" style="margin-bottom:14px"><span class="chip ${st.n ? 'done' : ''}">${t('streakN', st.n)}</span>${st.best > 1 ? `<span class="chip">${t('streakBest', st.best)}</span>` : ''}</div>
      <h2>${t('todayReview')}</h2><p class="muted small">${t('todayCounts', pl.due, pl.mix)}</p><div id="tqz"></div>
      <h2>${t('todayDrill')}</h2><div id="tdr"></div>`;
    const qh = $('#tqz');
    if (!pl.qs.length) qh.innerHTML = `<div class="note">${t('todayNothing')}</div>`;
    else {
      if (pl.setDone) qh.appendChild(h(`<div class="done-banner">${t('todaySetDone')}</div>`));
      const set = pl.qs.map(q => { const order = shuffle(q.o.map((o, i) => i)); return Object.assign({}, q, { o: order.map(i => q.o[i]), a: order.indexOf(q.a) }); });
      quiz(qh, set, { score: true, number: true, onDone: () => { U.store.set('today', { day: REVIEW.dayKey(), set: true }); qh.appendChild(h(`<div class="done-banner">${t('todaySetDone')}</div>`)); } });
    }
    const dh = $('#tdr'), dr = pl.drill && pl.drill.drill;
    dh.innerHTML = dr ? `<div class="lesson-list"><a class="lesson-link" href="#drill-${dr.id}"><span class="t">${dr.n}. ${esc(dr.title[I18N.isAr() ? 'ar' : 'en'])}<span class="muted small" style="display:block;font-weight:400">${esc(dr.blurb[I18N.isAr() ? 'ar' : 'en'])}</span></span><span class="row" style="gap:6px"><span class="chip">${dr.min} ${t('min')}</span><span class="chip">${t({ weak: 'whyWeak', new: 'whyNew', rotate: 'whyRotate' }[pl.drill.why])}</span></span></a></div>` : `<div class="note">${t('todayNothing')}</div>`;
  }
  /* export / import of the saved progress; host gets the buttons (and a heading when full is true) */
  function progressTools(host, full) {
    host.innerHTML = (full ? `<h2>${t('progH')}</h2><p class="muted small" style="max-width:70ch">${t('progLead')}</p>` : '') +
      `<div class="row" style="justify-content:center"><button class="btn small" data-x type="button">${t('exportBtn')}</button><button class="btn small" data-i type="button">${t('importBtn')}</button><input type="file" accept="application/json,.json" hidden><span class="muted small" role="status"></span></div>`;
    const file = $('input[type=file]', host), msg = $('[role=status]', host);
    $('[data-x]', host).addEventListener('click', () => {
      const a = document.createElement('a'), url = URL.createObjectURL(new Blob([REVIEW.exportData()], { type: 'application/json' }));
      a.href = url; a.download = 'itcs333-progress-' + REVIEW.dayKey() + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      msg.textContent = t('exportDone');
    });
    $('[data-i]', host).addEventListener('click', () => file.click());
    file.addEventListener('change', async () => {
      const f = file.files[0]; file.value = ''; if (!f) return;
      if (!confirm(t('importConfirm'))) return;
      try { const n = REVIEW.importData(await f.text()); msg.textContent = t('importDone', n); setTimeout(() => { paintChrome(); route(); }, 1500); } catch (e) { msg.textContent = t('importBad'); }
    });
  }

  function viewLearn() {
    const S = scope(), d = P.done(), c = P.chal();
    app.innerHTML = `<h1>${t('lessonsH')}</h1><p class="muted">${t('lessonsLead')}</p>${trackBar(S)}` + (S.lessons.length ? '' : `<div class="note">${t('trackEmpty')}</div>`) +
      S.modules.map(m => `<div class="module-block"><div class="module-head"><span class="chip ${m.lang}">${m.ch}</span><h2 style="margin:0">${m.num} · ${esc(I18N.modTitle(m))}</h2></div>
      <div class="lesson-list">${S.of(m.id).map((l, i) => `<a class="lesson-link" href="#lesson-${l.id}"><span class="t">${i + 1}. ${esc(I18N.lesson(l).title)}</span><span class="row">${d[l.id] ? '<span class="chip done">' + t('quizDone') + '</span>' : ''}${c[l.id] ? '<span class="chip done">' + t('chalDone') + '</span>' : ''}</span></a>`).join('')}</div></div>`).join('');
  }

  /* "← Previous lesson": the arrow always shows, the words only on wide screens (.lj-txt) */
  const jumpLabel = s => s.replace(/([^←→]+)/, m => m.trim() ? `<span class="lj-txt">${esc(m.trim())}</span>` : m);
  function viewLesson(id) {
    const L0 = LESSONS.find(l => l.id === id);
    if (!L0) return viewLearn();
    const L = I18N.lesson(L0);
    /* a lesson outside the current track stays reachable: it is shown inside the full course, with a banner */
    const T = track(), outside = !TRACKS.hasLesson(T, L0), owner = outside ? TRACKS.owner(L0) : null;
    const S = scope(outside), list = S.lessons;
    const hasExam = EXAMS.some(e => TRACKS.hasExam(T, e.id));
    const endHref = hasExam ? 'exam' : 'learn';
    const m = moduleOf(L.module), idx = list.indexOf(L0);
    let step = Math.min(P.step(id), LAST_STEP);
    const seen = new Set(P.seen(id));
    const prevL = list[idx - 1], nextL = list[idx + 1];
    const doneMap = P.done(), chalMap = P.chal();
    const courseMap = S.modules.map(mm => {
      const ls = S.of(mm.id), open = mm.id === m.id;
      return `<details class="cm-mod" ${open ? 'open' : ''} style="--mc:${LANG_COLOR[mm.lang]}"><summary><span class="cm-num">${mm.num}</span><span>${esc(I18N.modTitle(mm))}</span><span class="cm-ch">${mm.ch}</span></summary>
        <ol class="cm-list">${ls.map(l => `<li><a href="#lesson-${l.id}" ${l.id === id ? 'aria-current="page"' : ''}><span class="cm-dot ${doneMap[l.id] && chalMap[l.id] ? 'full' : doneMap[l.id] || chalMap[l.id] ? 'half' : ''}" aria-hidden="true"></span>${esc(I18N.lesson(l).title)}</a></li>`).join('')}</ol></details>`;
    }).join('');
    app.innerHTML = `<div class="lesson-top">
        <div class="crumbs"><a href="#learn">${t('lessonsH')}</a> / ${esc(m.num + ' ' + I18N.modTitle(m))} <span class="muted">· ${t('lessonOf', idx + 1, list.length)}</span></div>
        <div class="row lesson-jump">
          ${prevL ? `<a class="btn small" href="#lesson-${prevL.id}" title="${esc(I18N.lesson(prevL).title)}" aria-label="${esc(t('prevLesson').replace(/[←→]/g, '').trim())}">${jumpLabel(t('prevLesson'))}</a>` : ''}
          <label for="jump" class="sr-only">${t('jump')}</label>
          <select id="jump" aria-label="${t('jump')}">${S.modules.map(mm => `<optgroup label="${mm.num} · ${esc(I18N.modTitle(mm))} (${mm.ch})">${S.of(mm.id).map(l => `<option value="${l.id}" ${l.id === id ? 'selected' : ''}>${list.indexOf(l) + 1}. ${esc(I18N.lesson(l).title)}</option>`).join('')}</optgroup>`).join('')}</select>
          ${nextL ? `<a class="btn small" href="#lesson-${nextL.id}" title="${esc(I18N.lesson(nextL).title)}" aria-label="${esc(t('nextLessonBtn').replace(/[←→]/g, '').trim())}">${jumpLabel(t('nextLessonBtn'))}</a>` : ''}
        </div>
      </div>
      ${outside ? `<div class="note scope-note">${t('notInTrack', esc(trackName(T)), owner ? esc(trackName(owner)) : '')}${owner ? ` <button class="btn small" type="button" id="scopeSwitch">${t('switchTo', esc(trackName(owner)))}</button>` : ''}</div>` : ''}
      <h1 style="font-size:clamp(1.6rem,3.4vw,2.4rem)">${esc(L.title)}</h1>
      ${idx === 0 && S.modules.length && S.modules[0].id === m.id ? `<p class="small muted" style="margin:-6px 0 12px"><a href="#guide">${t('howStudy')}</a></p>` : ''}
      <div class="lesson-wrap ${U.store.get('sideHidden', false) ? 'side-hidden' : ''}" style="--side-w:${U.store.get('sideW', 228)}px"><button class="side-rail" id="sideOpen" type="button" title="${t('showMenu')}" aria-label="${t('showMenu')}" aria-controls="lessonSide"><span aria-hidden="true">☰</span><span class="rail-text">${t('menu')}</span></button><aside class="lesson-side" id="lessonSide"><div class="side-head"><span>☰ ${t('menu')}</span><button class="btn small" id="sideClose" type="button" title="${t('hideMenu')}" aria-label="${t('hideMenu')}" aria-controls="lessonSide">${I18N.isAr() ? '»' : '«'} ${t('hideShort')}</button></div><div class="side-resize" id="sideResize" role="separator" aria-orientation="vertical" aria-label="${t('resizeMenu')}" tabindex="0" title="${t('resizeMenu')}"></div><div class="side-label">${t('thisLesson')}</div><ol class="steps">${STEP_NAMES.map((n, i) => `<li><button type="button" data-step="${i}">${I18N.stepName(i)}</button></li>`).join('')}</ol>
        <div class="side-label" style="margin-top:18px">${t('allChapters')}</div><nav class="course-map" aria-label="${t('allChapters')}">${courseMap}</nav>
        <p class="small muted kbd-hint">${t('keysHint')}</p></aside>
      <section><div class="step-row" role="group" aria-label="${t('thisLesson')}">${STEP_NAMES.map((n, i) => `<button type="button" data-step="${i}" title="${esc(I18N.stepName(i))}" aria-label="${esc(t('stepOf', i + 1, I18N.stepName(i)))}">${i + 1}</button>`).join('')}</div><div class="progress-dots">${STEP_NAMES.map(() => '<span></span>').join('')}</div><div class="step-label"></div><div class="step-body"></div>
      <div class="step-nav"><button class="btn" data-go="-1" type="button">${t('back')}</button><button class="btn primary" data-go="1" type="button">${t('next')}</button></div></section></div>`;
    const body = $('.step-body'), label = $('.step-label');
    const render = () => {
      seen.add(step); P.seen(id, [...seen]); P.step(id, step);
      app.querySelectorAll('[data-step]').forEach(b => { const i = +b.dataset.step; b.setAttribute('aria-current', i === step); b.classList.toggle('seen', seen.has(i)); });
      app.querySelectorAll('.progress-dots span').forEach((s, i) => s.classList.toggle('on', i <= step));
      label.textContent = t('stepOf', step + 1, I18N.stepName(step));
      body.innerHTML = '';
      const add = html => body.insertAdjacentHTML('beforeend', html);
      const SN = i => I18N.partName(i), has = part => STEP_PARTS[step].includes(part);   /* each step shows its parts, each under its own heading */
      if (has(0)) { add('<h2>' + SN(0) + '</h2>' + md(L.big)); }
      if (has(1)) {
        add('<h2>' + SN(1) + '</h2>' + md(L.simple)); if (L.ar) add('<div class="ar" lang="ar">' + L.ar + '</div>');
        if (L.simpler) {   /* optional: hidden until asked for, remembered per lesson */
          const on = () => !!U.store.get('simpler', {})[id];
          add(`<div class="simpler"><button class="btn" type="button" aria-expanded="false" aria-controls="simplerBox"></button><div class="simpler-box" id="simplerBox" hidden><div class="s-title">${t('simplerTitle')}</div>${md(L.simpler)}</div></div>`);
          const btn = $('.simpler button', body), box = $('.simpler-box', body);
          const paint = () => { box.hidden = !on(); btn.setAttribute('aria-expanded', String(on())); btn.textContent = '💡 ' + t(on() ? 'simplerHide' : 'simplerShow'); };
          btn.addEventListener('click', () => { const m = U.store.get('simpler', {}); m[id] = !m[id]; U.store.set('simpler', m); paint(); });
          paint();
        }
      }
      if (has(2)) {
        add('<h2>' + SN(2) + '</h2>');
        L.deeper.forEach(part => {
          if (typeof part === 'string') add(md(part));
          else if (part.code) add(U.codeBlock(part.lang, part.code));
          else if (part.try) { if (part.try.task) add('<div class="task"><strong>' + t('tryIt') + '</strong> ' + md(part.try.task).replace(/^<p>|<\/p>$/g, '') + '</div>'); const host = document.createElement('div'); body.appendChild(host); lab(host, part.try); }
        });
      }
      if (has(3)) add('<h2>' + SN(3) + '</h2><ul>' + L.points.map(p => '<li>' + md(p).replace(/^<p>|<\/p>$/g, '') + '</li>').join('') + '</ul>');
      if (has(4)) add('<h2>' + SN(4) + '</h2><p class="muted">' + t('examFocusLead') + '</p><ul class="examfocus">' + L.exam.map(p => '<li>' + md(p).replace(/^<p>|<\/p>$/g, '') + '</li>').join('') + '</ul>');
      if (has(5)) { add('<h2>' + SN(5) + '</h2>'); L.mistakes.forEach(x => add(`<div class="mistake"><div class="w"><div class="lab">${t('wrong')}</div>${U.codeBlock(x.lang, x.wrong)}</div><div class="r"><div class="lab">${t('right')}</div>${U.codeBlock(x.lang, x.right)}</div><div class="why">${md(x.why).replace(/^<p>|<\/p>$/g, '')}</div></div>`)); }
      if (has(6)) add('<h2>' + SN(6) + '</h2><div class="summary-card"><ul>' + L.summary.map(p => '<li>' + md(p).replace(/^<p>|<\/p>$/g, '') + '</li>').join('') + '</ul></div>');
      if (has(7)) {
        add('<h2>' + SN(7) + '</h2><p class="muted">' + t('recallLead') + '</p>');
        const qh = document.createElement('div'); body.appendChild(qh);
        quiz(qh, L.recall, { score: true, number: true, onDone: () => P.markDone(id) });
        if (L.challenge) { add('<h3 style="margin-top:24px">' + t('codingChallenge') + '</h3>'); add(`<div class="paper-try"><a class="btn" href="#paper-lesson-${id}" data-paper-try>${t('paperTry')}</a><span class="muted small">${t('paperTryNote')}</span></div>`); body.querySelector('[data-paper-try]').addEventListener('click', () => P.step(id, LAST_STEP)); const ch = document.createElement('div'); body.appendChild(ch); challenge(ch, L.challenge, id); }
        const next = list[idx + 1];
        add(`<div class="done-banner"><span>${next ? t('nextLessonBanner', esc(I18N.lesson(next).title)) : t(hasExam ? 'lastLesson' : 'lastLessonNoExam')}</span><a class="btn" href="#${next ? 'lesson-' + next.id : endHref}">${next ? t('goNext') : t(hasExam ? 'startMock' : 'backToLessons')}</a></div>`);
      }
      $('[data-go="-1"]').disabled = step === 0 && idx === 0;
      $('[data-go="1"]').textContent = step === LAST_STEP ? (list[idx + 1] ? t('nextLessonBtn') : t(hasExam ? 'mockArrow' : 'backToLessons')) : t('next');
    };
    $('#jump').addEventListener('change', e => { location.hash = 'lesson-' + e.target.value; });
    if ($('#scopeSwitch')) $('#scopeSwitch').addEventListener('click', () => setTrack(owner.id));
    const wrapEl = $('.lesson-wrap');
    /* wide screens: the menu is a sidebar, hidden or shown as the student left it (saved). Under 960px it is a drawer above the
       lesson that starts closed every time (class m-open, not saved); the 5 steps are then a row of buttons at the top of the lesson */
    const narrow = () => matchMedia('(max-width: 960px)').matches;
    const expanded = () => narrow() ? wrapEl.classList.contains('m-open') : !wrapEl.classList.contains('side-hidden');
    const paintMenu = () => { $('#sideOpen').setAttribute('aria-expanded', String(expanded())); $('#sideClose').setAttribute('aria-expanded', String(expanded())); };
    const setHidden = hid => { if (narrow()) wrapEl.classList.toggle('m-open', !hid); else { wrapEl.classList.toggle('side-hidden', hid); U.store.set('sideHidden', hid); } paintMenu(); };
    $('#sideClose').addEventListener('click', () => { setHidden(true); $('#sideOpen').focus(); });
    $('#sideOpen').addEventListener('click', () => { setHidden(false); $('#sideClose').focus(); });
    paintMenu();
    /* drag (or arrow keys) to resize the menu */
    const handle = $('#sideResize');
    const setW = w => { w = Math.max(180, Math.min(460, Math.round(w))); wrapEl.style.setProperty('--side-w', w + 'px'); U.store.set('sideW', w); };
    handle.addEventListener('pointerdown', e => {
      e.preventDefault(); handle.setPointerCapture(e.pointerId);
      const startX = e.clientX, startW = $('#lessonSide').getBoundingClientRect().width, rtl = I18N.isAr();
      const move = ev => setW(startW + (rtl ? startX - ev.clientX : ev.clientX - startX));
      const up = () => { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); document.body.classList.remove('resizing'); };
      document.body.classList.add('resizing');
      handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up);
    });
    handle.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); e.stopPropagation();
      const grow = (e.key === 'ArrowRight') !== I18N.isAr();
      setW($('#lessonSide').getBoundingClientRect().width + (grow ? 20 : -20));
    });
    handle.addEventListener('dblclick', () => setW(228));
    lessonKeys = e => {
      if (!location.hash.startsWith('#lesson-')) return;
      const t = e.target; if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      let dir = e.key === 'ArrowRight' ? 1 : -1;
      if (I18N.isAr()) dir = -dir;
      if (e.shiftKey) { const L2 = list[idx + dir]; if (L2) { e.preventDefault(); location.hash = 'lesson-' + L2.id; } return; }
      const btn = app.querySelector('[data-go="' + dir + '"]'); if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
    };
    app.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { step = +b.dataset.step; render(); }));
    app.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
      const g = +b.dataset.go;
      if (g > 0 && step === LAST_STEP) { location.hash = list[idx + 1] ? 'lesson-' + list[idx + 1].id : endHref; return; }
      if (g < 0 && step === 0) { if (idx > 0) location.hash = 'lesson-' + list[idx - 1].id; return; }
      step += g; render(); window.scrollTo({ top: 0 });
    }));
    render();
  }

  /* ----- Practice ----- */
  const PTABS = [['practice', 'ptQuiz'], ['practice-short', 'ptShort'], ['practice-puzzles', 'ptPuz'], ['practice-exam', 'ptRand'], ['practice-challenges', 'ptChal'], ['paper', 'ptPaper'], ['drills', 'ptDrills'], ['practice-playground', 'ptPlay']];
  /* a practice tab is offered when the current track has what it needs (it still opens by direct link) */
  const PTAB_OK = { 'practice-short': T => SHORT.some(x => TRACKS.hasModule(T, x.m)), 'practice-puzzles': T => TRACKS.hasModule(T, PUZZLE_MODULE), 'practice-exam': T => EXAMS.some(e => e.random && TRACKS.hasExam(T, e.id)), paper: T => PAPER.QS.some(q => TRACKS.hasModule(T, q.m)), drills: T => DRILLS.list.some(dr => TRACKS.hasModule(T, dr.m)) };
  function practiceShell(active) {
    const T = track(), tabs = PTABS.filter(([k]) => k === active || !PTAB_OK[k] || PTAB_OK[k](T));
    app.innerHTML = `<h1>${t('practiceH')}</h1><div class="toolbar"><div class="seg" role="group" aria-label="Practice type">${tabs.map(([k, n]) => `<button type="button" aria-pressed="${k === active}" data-k="${k}">${t(n)}</button>`).join('')}</div></div><div id="pbody"></div>`;
    app.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => location.hash = b.dataset.k));
    return $('#pbody');
  }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function viewPractice() {
    const host = practiceShell('practice'), T = track();
    const stats = U.store.get('qstats', {});
    host.innerHTML = `<div class="toolbar"><label for="pm" class="small muted">${t('topic')}</label><select id="pm"><option value="all">${t('allTopics')}</option>${MODULES.filter(m => TRACKS.hasModule(T, m.id) && QUESTIONS.some(q => q.m === m.id)).map(m => `<option value="${m.id}">${m.num} · ${esc(I18N.modTitle(m))}</option>`).join('')}</select>
      <label for="pn" class="small muted">${t('questions')}</label><select id="pn"><option>10</option><option>20</option><option value="999">${t('all')}</option></select>
      <label class="switch"><input type="checkbox" id="pw"> ${t('onlyWrong')}</label>
      <button class="btn primary" id="pgo" type="button">${t('newSet')}</button></div><div id="qhost"></div>`;
    const go = () => {
      const mod = $('#pm').value, n = +$('#pn').value, wrongOnly = $('#pw').checked;
      let pool = QUESTIONS.map((q, i) => I18N.question(q, i)).filter(q => TRACKS.hasModule(T, q.m) && (mod === 'all' || q.m === mod));
      if (wrongOnly) pool = pool.filter(q => stats[q.id] && stats[q.id].w > 0);
      const qh = $('#qhost'); qh.innerHTML = '';
      if (!pool.length) { qh.innerHTML = '<div class="note">' + t(wrongOnly ? 'noQs' : 'noQsTrack') + '</div>'; return; }
      const set = shuffle(pool).slice(0, n).map(q => { const order = shuffle(q.o.map((o, i) => i)); return Object.assign({}, q, { o: order.map(i => q.o[i]), a: order.indexOf(q.a) }); });
      quiz(qh, set, { score: true, number: true, onDone: (r, tt) => qh.appendChild(h(`<div class="done-banner"><span>${t('scored', r, tt)}</span><button class="btn" type="button">${t('another')}</button></div>`)).querySelector('button').addEventListener('click', go) });
    };
    $('#pgo').addEventListener('click', go); go();
  }

  /* Short answers: write, then compare with the model answer and tick the key points covered */
  function viewShort() {
    const host = practiceShell('practice-short'), T = track();
    const items = SHORT.filter(x => TRACKS.hasModule(T, x.m));
    if (!items.length) { host.innerHTML = '<div class="note">' + t('noShort') + '</div>'; return; }
    const mods = MODULES.filter(m => items.some(x => x.m === m.id));
    host.innerHTML = `<p class="muted" style="max-width:75ch">${t('shortLead')}</p><div class="toolbar"><label for="sm" class="small muted">${t('topic')}</label><select id="sm"><option value="all">${t('allTopics')}</option>${mods.map(m => `<option value="${m.id}">${m.num} · ${esc(I18N.modTitle(m))}</option>`).join('')}</select></div><div id="shost"></div>`;
    const show = () => {
      const mod = $('#sm').value, sh = $('#shost'); sh.innerHTML = '';
      items.filter(x => mod === 'all' || x.m === mod).forEach((x0, i) => {
        const x = I18N.isAr() && x0.ar ? Object.assign({}, x0, x0.ar) : x0;
        const marks = U.store.get('short', {}), drafts = U.store.get('shortDraft', {});
        const card = h(`<div class="q sa"><div class="prompt">${i + 1}. ${strip(x.q)} <span class="chip ${(moduleOf(x.m) || {}).lang || ''}">${(moduleOf(x.m) || {}).ch || ''}</span></div>
          <textarea class="sa-input" rows="6" placeholder="${esc(t('shortPlaceholder'))}" aria-label="${esc(t('shortPlaceholder'))}"></textarea>
          <div class="row"><button class="btn primary" type="button" aria-expanded="false">${t('shortCompare')}</button><span class="score-pill" ${marks[x.id] === undefined ? 'hidden' : ''}>${marks[x.id] === undefined ? '' : t('shortScore', marks[x.id], x.points.length)}</span></div><div class="sa-out"></div></div>`);
        const ta = $('textarea', card), btn = $('button', card), out = $('.sa-out', card), pill = $('.score-pill', card);
        ta.value = drafts[x.id] || '';
        ta.addEventListener('input', () => { const d = U.store.get('shortDraft', {}); d[x.id] = ta.value; U.store.set('shortDraft', d); });
        btn.addEventListener('click', () => {
          const open = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', String(!open)); btn.textContent = t(open ? 'shortCompare' : 'shortHide');
          if (open) { out.innerHTML = ''; return; }
          const ticked = U.store.get('shortTicks', {})[x.id] || [];
          out.innerHTML = `<div class="sa-model"><div class="s-title">${t('shortModel')}</div>${md(x.model)}</div><div class="sa-points"><div class="s-title">${t('shortPoints')}</div>${x.points.map((p, j) => `<label class="switch"><input type="checkbox" data-j="${j}" ${ticked.includes(j) ? 'checked' : ''}> <span>${strip(p)}</span></label>`).join('')}</div>`;
          out.querySelectorAll('input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
            const js = [...out.querySelectorAll('input:checked')].map(c => +c.dataset.j);
            const tk = U.store.get('shortTicks', {}); tk[x.id] = js; U.store.set('shortTicks', tk);
            const mk = U.store.get('short', {}); mk[x.id] = js.length; U.store.set('short', mk);
            pill.hidden = false; pill.textContent = t('shortScore', js.length, x.points.length);
          }));
        });
        sh.appendChild(card);
      });
    };
    $('#sm').addEventListener('change', show); show();
  }

  /* Specificity: compute and explain */
  function specOf(sel) {
    let s = sel.replace(/:not\(([^)]*)\)/g, ' $1 ');
    const ids = (s.match(/#[\w-]+/g) || []).length; s = s.replace(/#[\w-]+/g, ' ');
    const cls = (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+(\([^)]*\))?/g) || []).length; s = s.replace(/\.[\w-]+|\[[^\]]+\]|::?[\w-]+(\([^)]*\))?/g, ' ');
    const el = (s.match(/[a-zA-Z][\w-]*/g) || []).length; return [ids, cls, el];
  }
  const kebab = p => p.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
  let puzzleQueue = Promise.resolve();
  function solvePuzzle(p) {
    const job = puzzleQueue.then(() => solveOne(p));
    puzzleQueue = job.catch(() => {});
    return job;
  }
  async function solveOne(p) {
    const f = frame();
    await U.run({ html: p.html, css: p.css }, f, null);
    const d = f.contentDocument, w = f.contentWindow;
    const rules = []; for (const sh of d.styleSheets) { try { for (const r of sh.cssRules) if (r.selectorText && !/^body$/.test(r.selectorText)) rules.push(r); } catch (e) { } }
    const prop = p.prop === 'borderTopWidth' ? 'border-top-width' : kebab(p.prop);
    return p.targets.map(t => {
      const el = d.querySelector(t.pick); const val = w.getComputedStyle(el)[p.prop];
      const norm = o => p.prop === 'color' ? U.normColor(d, o) : o;
      const answer = p.options.findIndex(o => norm(o) === val);
      const lines = rules.filter(r => r.style.getPropertyValue(prop)).map((r, i) => ({ sel: r.selectorText, match: el.matches(r.selectorText), spec: specOf(r.selectorText), val: r.style.getPropertyValue(prop), order: i }));
      if (el.getAttribute('style')) lines.push({ sel: 'style="…" (inline)', match: true, spec: ['inline', '', ''], val: el.style.getPropertyValue(prop), order: 99, inline: true });
      return { answer, lines };
    });
  }
  function viewPuzzles() {
    const host = practiceShell('practice-puzzles');
    host.insertAdjacentHTML('beforeend', `<div class="note">${t('puzMethod')}</div>`);
    PUZZLES.forEach((p, pi) => {
      const card = h(`<div class="q"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${t('puzzle', pi + 1)}</h3>${p.src ? '<span class="chip">' + esc(p.src) + '</span>' : ''}</div>
        <div class="puzzle-code" style="margin-top:10px"><div>${U.codeBlock('css', p.css)}</div><div>${U.codeBlock('html', p.html)}</div></div><div class="targets"></div></div>`);
      host.appendChild(card);
      const solved = solvePuzzle(p);
      p.targets.forEach((tg, ti) => {
        const sub = h(`<div style="margin-top:12px"><div class="prompt">${t('whatApplied', p.prop, esc(tg.label))}</div><div class="opts"></div></div>`);
        $('.targets', card).appendChild(sub);
        p.options.forEach((o, oi) => {
          const b = h(`<button type="button" class="opt"><span class="k">${'abcde'[oi]})</span><span><code>${esc(p.fmt ? p.fmt(o) : 'color: ' + o)}</code></span></button>`);
          b.addEventListener('click', async () => {
            const res = (await solved)[ti]; const ok = oi === res.answer;
            [...$('.opts', sub).children].forEach((x, j) => { x.disabled = true; if (j === res.answer) x.classList.add('right'); });
            if (!ok) b.classList.add('wrong');
            P.q(p.id + '-' + ti, ok);
            const rows = res.lines.map(l => `<li>${l.match ? '✓' : '✗'} <code>${esc(l.sel)}</code> ${l.match ? '<span class="muted">(' + (l.inline ? 'inline' : l.spec.join(',')) + ') → ' + esc(l.val) + '</span>' : '<span class="muted">' + t('noMatch') + '</span>'}</li>`).join('');
            sub.appendChild(h(`<div class="explain ${ok ? 'good' : 'bad'}"><strong>${ok ? t('correct') : t('notQuite')}</strong> ${t('rulesSet')}<ul style="margin:6px 0 0">${rows}</ul><div class="small muted" style="margin-top:6px">${t('puzFoot')}</div></div>`));
          });
          $('.opts', sub).appendChild(b);
        });
      });
    });
  }

  /* Exam part editor (used by random question and mock exam) */
  function partEditor(host, part, sc, value, onInput) {
    const cfg = {}; part.tabs.forEach(t => cfg[t] = value[t] || '');
    const fixed = part.id === 'q1' ? {} : { html: EXAM.PARTS[0].model(sc).html, css: EXAM.PARTS[0].model(sc).css };
    if (part.id !== 'q1') cfg.mode = 'web';
    return lab(host, cfg, { tabs: part.tabs.slice(), fixed, autorun: part.id === 'q1', height: 480, onInput });
  }
  function specPanel(part, sc) {
    let extra = '';
    if (part.id !== 'q1') extra = `<details class="model"><summary>${t('showHtml')}</summary>${U.codeBlock('html', EXAM.PARTS[0].model(sc).html)}</details>`;
    return `<div class="spec" dir="ltr" lang="en">${I18N.isAr() ? '<div class="note" dir="rtl" lang="ar">' + t('examEnglish') + '</div>' : ''}${md(part.spec(sc))}${extra}<p class="small muted" ${I18N.isAr() ? 'dir="rtl" lang="ar"' : ''}>${t('noAuto')}</p></div>`;
  }
  async function gradePart(part, sc, ans) { return part.grade(sc, ans, frame()); }
  function resultBlock(part, sc, items) {
    const got = items.reduce((a, c) => a + (c.ok ? c.pts : 0), 0);
    const el = h(`<div class="card" style="margin-bottom:18px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${part.title}</h3><span class="score-pill">${got} / ${part.marks}</span></div><div class="checks"></div><details class="model"><summary>${t('model')}</summary><div></div></details></div>`);
    renderChecks($('.checks', el), items);
    const m = part.model(sc), mh = $('details div', el);
    Object.entries(m).forEach(([l, c]) => mh.insertAdjacentHTML('beforeend', U.codeBlock(l, c)));
    return { el, got };
  }

  function viewRandomQ() {
    const host = practiceShell('practice-exam');
    const kinds = EXAMS.filter(e => e.random && TRACKS.hasExam(track(), e.id));
    if (!kinds.length) { host.innerHTML = '<div class="note">' + t('noExam') + '</div>'; return; }
    kinds[Math.floor(Math.random() * kinds.length)].random(host);
  }
  function randomMidterm(host) {
    const sc = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)], part = EXAM.PARTS[Math.floor(Math.random() * 3)];
    host.innerHTML = `<div class="toolbar"><span class="chip">${t('scenario')}: ${esc(sc.name)}</span><span class="chip">${part.title}</span><button class="btn" id="another" type="button">${t('anotherQ')}</button></div>
      <div class="exam-grid">${specPanel(part, sc)}<div><div id="ed"></div><div class="row"><button class="btn primary" id="grade" type="button">${t('mark')}</button></div><div id="helphost" style="margin-top:12px"></div><div id="res" style="margin-top:14px"></div></div></div>`;
    $('#another').addEventListener('click', viewRandomQ);
    const E = partEditor($('#ed'), part, sc, EXAM.starter[part.id]);
    helpPanel($('#helphost'), E, { solution: () => part.model(sc), tip: async () => { const it = await gradePart(part, sc, E.values()); const miss = it.find(i => !i.ok); return miss ? miss.d : null; } });
    $('#grade').addEventListener('click', async () => {
      $('#res').innerHTML = '<p class="muted">' + t('marking') + '</p>';
      const items = await gradePart(part, sc, E.values());
      $('#res').innerHTML = ''; $('#res').appendChild(resultBlock(part, sc, items).el);
      E.run();
    });
  }

  function viewPlayground() {
    const host = practiceShell('practice-playground');
    const saved = U.store.get('playground', null) || { html: `<h1>My playground</h1>
<form id="myForm">
  <input id="name" required>
  <button type="submit">Add</button>
</form>
<ul id="list"></ul>`, css: `h1 { color: #2346d8; }
#list li { padding: 4px 0; }`, js: `document.getElementById('myForm').addEventListener('submit', function (event) {
  event.preventDefault();
  const li = document.createElement('li');
  li.textContent = document.getElementById('name').value;
  document.getElementById('list').appendChild(li);
});` };
    host.insertAdjacentHTML('beforeend', '<p class="muted">' + t('playLead') + '</p><div id="pg"></div><div class="row"><button class="btn ghost small" id="pgClear" type="button">' + t('playClear') + '</button></div>');
    let L;
    const save = () => U.store.set('playground', L.values());
    L = lab($('#pg'), { html: saved.html, css: saved.css, js: saved.js }, { height: 460, onInput: () => save() });
    $('#pgClear').addEventListener('click', () => { L.set({ html: '', css: '', js: '' }); save(); L.run(); });
  }

  function viewChallenges() {
    const host = practiceShell('practice-challenges');
    const c = P.chal();
    const S = scope();
    host.innerHTML = '<p class="muted">' + t('chalLead') + '</p>' + (S.lessons.some(l => l.challenge) ? '' : '<div class="note">' + t('trackEmpty') + '</div>') + S.modules.filter(m => S.of(m.id).some(l => l.challenge)).map(m => `<h3 style="margin-top:18px">${m.num} · ${esc(I18N.modTitle(m))}</h3><div class="lesson-list">${S.of(m.id).filter(l => l.challenge).map(l => `<a class="lesson-link" href="#lesson-${l.id}" data-l="${l.id}"><span class="t">${esc(I18N.lesson(l).title)}</span>${c[l.id] ? '<span class="chip done">' + t('done') + '</span>' : '<span class="chip">' + t('todo') + '</span>'}</a>`).join('')}</div>`).join('');
    host.querySelectorAll('[data-l]').forEach(a => a.addEventListener('click', () => P.step(a.dataset.l, LAST_STEP)));
  }

  /* ----- Paper Mode (js/paper.js): write on paper, then self-grade with the rubric ----- */
  const skillName = s => s.replace(/-/g, ' ');
  /* a paper question: a PAPER.QS entry, or "lesson-<id>" = that lesson's coding challenge on paper (B3) */
  const paperQ = id => {
    if (id.startsWith('drill-')) { const dr = DRILLS.byId(id.slice(6)); return dr ? dr.make() : null; }
    if (id.startsWith('final-')) return PAPER.finalQ(id);
    if (!id.startsWith('lesson-')) return PAPER.QS.find(x => x.id === id);
    const L = LESSONS.find(l => l.id === id.slice(7));
    return L && L.challenge ? PAPER.fromLesson(L) : null;
  };
  const paperTitle = id => id.startsWith('lesson-') ? (LESSONS.find(l => l.id === id.slice(7)) || {}).title || id : PAPER.labelOf(id) || id;
  function paperHistory(rows) {
    if (!rows.length) return '';
    return `<h2 style="margin-top:30px">${t('paperHist')}</h2><table class="history"><thead><tr><th>${t('thDate')}</th><th>${t('paperQ')}</th><th>${t('thTotal')}</th><th>${t('paperLost')}</th></tr></thead><tbody>${rows.slice(-10).reverse().map(x => {
      return `<tr><td>${esc(new Date(x.date).toLocaleString())}</td><td>${esc(paperTitle(x.id))}</td><td><strong>${x.got}/${x.marks}</strong></td><td>${x.miss.length ? x.miss.map(s => `<span class="chip">${esc(skillName(s))}</span>`).join(' ') : '—'}</td></tr>`;
    }).join('')}</tbody></table>`;
  }
  function viewPaper() {
    const host = practiceShell('paper'), T = track(), hist = U.store.get('papers', []);
    const groups = PAPER.catalog(q => TRACKS.hasModule(T, q.m), TRACKS.hasExam(T, 'finalpaper')), num = x => Math.round(x * 10) / 10;
    host.innerHTML = `<p class="muted" style="max-width:70ch">${t('paperLead')}</p>` + (groups.length ? groups.map(g => `<h2 class="paper-group">${esc(g.label)}</h2><div class="lesson-list">${g.items.map(it => {
      const mine = hist.filter(x => x.id === it.id), best = mine.length ? Math.max(...mine.map(x => x.got)) : null;
      return `<a class="lesson-link" href="#paper-${it.id}"><span class="t">${esc(it.label)}</span><span class="row" style="gap:6px"><span class="chip">${t('paperMarks', it.marks)} · ${it.min} ${t('min')}</span>${best === null ? `<span class="chip">${t('paperNotTried')}</span>` : `<span class="chip done">${t('paperBest')} ${num(best)}/${it.marks}</span>`}</span></a>`;
    }).join('')}</div>`).join('') : `<div class="note">${t('paperNone')}</div>`) + paperHistory(hist);
  }
  function paperSheet(q, quiet) {
    const pic = q.picture ? `<figure class="paper-pic"><iframe title="Picture" tabindex="-1" inert sandbox="" style="height:${q.picture.height || 360}px" srcdoc="${esc('<!DOCTYPE html><html><head><meta charset="UTF-8"><style>' + (q.picture.css || '') + '</style></head><body>' + q.picture.html + '</body></html>')}"></iframe><figcaption>Picture</figcaption></figure>` : '';
    return `<article class="paper" dir="ltr" lang="en">
      ${I18N.isAr() && !quiet ? `<div class="note no-print" dir="rtl" lang="ar">${t('examEnglish')}</div>` : ''}
      <header class="paper-head"><span>ITCS333</span><strong>${esc(q.title)}</strong><span>[${q.marks} marks]</span></header>
      <div class="paper-text">${md(q.text)}</div>${pic}
      ${[].concat(q.given || []).length ? `<div class="paper-box"><div class="s-title">Given</div>${[].concat(q.given).map(g => U.codeBlock(g.lang, g.code)).join('')}</div>` : ''}
      ${q.ref && q.ref.length ? `<aside class="paper-box paper-ref"><div class="s-title">Reference</div><ul>${q.ref.map(r => `<li>${strip(r)}</li>`).join('')}</ul></aside>` : ''}
      <div class="write-space" style="--lines:${Math.max(12, q.marks * 3)}" aria-hidden="true"></div>
    </article>`;
  }
  function viewPaperQ(id) {
    const q = paperQ(id);
    if (!q) { location.hash = 'paper'; return; }
    const start = Date.now();
    app.innerHTML = `<div class="toolbar no-print" style="justify-content:space-between"><a class="btn ghost" href="${q.lesson ? '#lesson-' + q.lesson : q.drill ? '#drills' : '#paper'}">${q.lesson ? t('paperBackLesson') : q.drill ? t('drillBack') : t('paperBack')}</a>
      <div class="row"><label class="switch"><input type="checkbox" id="ptimed" checked> ${t('paperTimer', q.min)}</label><span class="timer" id="timer" aria-live="off"></span>
      <button class="btn" id="pprint" type="button">${t('paperPrint')}</button><button class="btn primary" id="pdone" type="button">${t('paperFinished')}</button></div></div>
      <p class="muted small no-print">${t('paperHowTo')}</p>
      <div class="note no-print" id="timeup" role="status" hidden>${t('paperTimeUp')}</div>
      ${paperSheet(q)}<div id="pmark" class="no-print"></div>`;
    const total = q.min * 60, timer = $('#timer');
    const tick = () => {
      const left = Math.max(0, total - Math.floor((Date.now() - start) / 1000));
      timer.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
      timer.classList.toggle('low', left < 120);
      if (left === 0) { clearInterval(timerId); $('#timeup').hidden = false; }
    };
    const startTimer = () => { clearInterval(timerId); timerId = setInterval(tick, 1000); tick(); };
    startTimer();
    $('#ptimed').addEventListener('change', e => { timer.hidden = !e.target.checked; if (e.target.checked) startTimer(); else clearInterval(timerId); });
    $('#pprint').addEventListener('click', () => window.print());
    $('#pdone').addEventListener('click', () => {
      clearInterval(timerId);
      const secs = Math.round((Date.now() - start) / 1000), timed = $('#ptimed').checked;
      $('#pdone').disabled = true; $('#ptimed').disabled = true;
      paperMark(q, $('#pmark'), { secs, timed });
      $('#pmark').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  /* the pieces of the marking page, shared by one question (#paper-<id>) and the real-format mock */
  const paperModel = q => {
    const ar = I18N.isAr(), view = q.modelView || q.tabs.filter(k => q.model[k]).map(k => ({ lang: k, code: q.model[k] }));
    return (q.modelNote ? `<div class="note">${md(ar ? q.modelNote.ar : q.modelNote.en)}</div>` : '') + `<div dir="ltr">${view.map(v => U.codeBlock(v.lang, v.code)).join('')}</div>`;
  };
  const paperRubric = q => {
    const ar = I18N.isAr();
    return `<ol class="rubric">${q.rubric.map((r, i) => `<li><label class="rubric-row"><input type="checkbox" data-i="${i}"><span class="pts">${r.pts}</span><span>${strip(ar ? r.ar : r.d)}</span></label>
      ${r.miss ? `<div class="rubric-miss"><strong>${t('paperMistake')}:</strong> ${strip(ar ? r.missAr : r.miss)}</div>` : ''}</li>`).join('')}</ol>`;
  };
  const ticks = box => [...box.querySelectorAll('.rubric input')];
  const rubricScore = (q, box) => ticks(box).reduce((a, b) => a + (b.checked ? q.rubric[+b.dataset.i].pts : 0), 0);
  const rubricMiss = (q, box) => ticks(box).filter(b => !b.checked).map(b => q.rubric[+b.dataset.i].skill);
  const skillChips = miss => miss.length ? `${t('paperLost')}: ${[...new Set(miss)].map(sk => `<span class="chip">${esc(skillName(sk))}</span>`).join(' ')}` : t('paperFull');
  /* "Type it to check": locked until the student has graded their own paper */
  function paperTyped(q) {
    if (q.noTyped) return { el: h('<div></div>'), unlock() {} };
    const ar = I18N.isAr();
    const el = h(`<div class="ptyped"><h3>${t('paperType')}</h3><p class="muted small" data-note>${t('paperTypeLocked')}</p><div class="row"><button class="btn" data-open type="button" disabled>${t('paperType')}</button></div><div data-out></div></div>`);
    const open = $('[data-open]', el), out = $('[data-out]', el);
    open.addEventListener('click', () => {
      open.disabled = true;
      out.innerHTML = `<div data-lab></div><div class="row"><button class="btn primary" data-check type="button">${t('paperCheck')}</button></div><div class="checks" aria-live="polite" data-res></div>`;
      const cfg = Object.assign({}, q.starter, q.labExtra), fixed = {};
      if (q.mode) cfg.mode = q.mode;
      q.tabs.forEach(k => { cfg[k] = q.starter[k] || ''; });
      Object.keys(q.starter).forEach(k => { if (!q.tabs.includes(k)) fixed[k] = q.starter[k]; });
      const L = lab($('[data-lab]', out), cfg, { tabs: q.tabs.slice(), fixed, height: 320 });
      $('[data-check]', out).addEventListener('click', async () => {
        const res = await PAPER.check(q, L.values(), frame()), box = $('[data-res]', out);
        const auto = q.rubric.map((r, i) => ({ r, ok: res[i] })).filter(x => x.ok !== null), manual = q.rubric.length - auto.length;
        renderChecks(box, auto.map(x => ({ d: ar ? x.r.ar : x.r.d, ok: x.ok })));
        box.insertBefore(h(`<p class="muted small">${t('paperAuto', auto.filter(x => x.ok).length, auto.length)}${manual ? ' ' + t('paperManual', manual) : ''}</p>`), box.firstChild);
      });
    });
    return { el, unlock() { open.disabled = false; $('[data-note]', el).textContent = t('paperTypeLead'); } };
  }
  function paperMark(q, host, info) {
    host.innerHTML = `<section class="paper-mark">
      <h2>${t('paperModel')}</h2>${paperModel(q)}
      <h2>${t('paperRubric')}</h2><p class="muted small">${t('paperRubricLead')}</p>${paperRubric(q)}
      <div class="row"><span class="score-pill" id="pscore">0 / ${q.marks}</span><button class="btn primary" id="psave" type="button">${t('paperSave')}</button><span class="muted small" id="psaved" role="status"></span></div>
      <p class="small" id="pskills" hidden></p><div id="ptypedhost"></div></section>`;
    const sec = $('.paper-mark', host), typed = paperTyped(q);
    $('#ptypedhost', sec).appendChild(typed.el);
    sec.addEventListener('change', e => { if (e.target.matches('.rubric input')) $('#pscore').textContent = rubricScore(q, sec) + ' / ' + q.marks; });
    $('#psave').addEventListener('click', () => {
      const miss = [...new Set(rubricMiss(q, sec))], key = q.drill ? 'drills' : 'papers', hist = U.store.get(key, []), got = rubricScore(q, sec);
      const row = { id: q.id, date: Date.now(), got, marks: q.marks, miss, secs: info.secs, timed: info.timed };
      if (q.drill) { row.drill = q.drill; row.clean = got === q.marks; }
      hist.push(row); U.store.set(key, hist);
      REVIEW.touch();
      ticks(sec).forEach(b => { b.disabled = true; });
      $('#psave').disabled = true;
      $('#psaved').textContent = t('paperSaved', Math.round(info.secs / 60));
      const sk = $('#pskills'); sk.innerHTML = skillChips(miss) + (q.drill ? drillNote(q, hist, row) : ''); sk.hidden = false;
      typed.unlock();
    });
  }

  /* ----- Drills (js/drills.js) ----- */
  const clock = secs => Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  const bestClean = (hist, id) => { const c = hist.filter(x => x.drill === id && x.clean); return c.length ? Math.min(...c.map(x => x.secs)) : null; };
  function drillNote(q, hist, row) {
    const best = bestClean(hist, q.drill);
    return `<div class="note" style="margin-top:10px">${row.clean ? (row.secs < q.min * 60 ? t('drillReached', q.min) : t('drillClean', clock(row.secs))) : t('drillMistakes')} ${best === null ? '' : t('drillBest') + ': <strong>' + clock(best) + '</strong>.'} <a href="#drill-${q.drill}">${t('drillAnother')}</a></div>`;
  }
  function viewDrills() {
    const host = practiceShell('drills'), hist = U.store.get('drills', []);
    const T = track(), mine0 = DRILLS.list.filter(dr => TRACKS.hasModule(T, dr.m));
    host.innerHTML = `<p class="muted" style="max-width:70ch">${t('drillsLead')}</p>${mine0.length ? '' : '<div class="note">' + t('trackEmpty') + '</div>'}<div class="lesson-list">${mine0.map(dr => {
      const mine = hist.filter(x => x.drill === dr.id), best = bestClean(hist, dr.id), tr = k => dr[k][I18N.isAr() ? 'ar' : 'en'];
      return `<a class="lesson-link" href="#drill-${dr.id}"><span class="t">${dr.n}. ${esc(tr('title'))}<span class="muted small" style="display:block;font-weight:400">${esc(tr('blurb'))}</span></span><span class="row" style="gap:6px"><span class="chip">${dr.min} ${t('min')}</span>${best === null ? `<span class="chip">${t('drillNone')}</span>` : `<span class="chip done">${t('drillBest')} ${clock(best)}</span>`}<span class="chip">${t('drillRuns', mine.length)}</span></span></a>`;
    }).join('')}</div>` + (hist.length ? `<h2 style="margin-top:30px">${t('attempts')}</h2><table class="history"><thead><tr><th>${t('thDate')}</th><th>${t('paperQ')}</th><th>${t('drillTime')}</th><th>${t('thTotal')}</th><th>${t('paperLost')}</th></tr></thead><tbody>${hist.slice(-10).reverse().map(x => `<tr><td>${esc(new Date(x.date).toLocaleString())}</td><td>${esc(DRILLS.byId(x.drill) ? DRILLS.byId(x.drill).title.en : x.drill)}</td><td>${clock(x.secs)}</td><td><strong>${x.got}/${x.marks}</strong>${x.clean ? ' ✓' : ''}</td><td>${x.miss.length ? x.miss.map(sk => `<span class="chip">${esc(skillName(sk))}</span>`).join(' ') : '—'}</td></tr>`).join('')}</tbody></table>` : '');
  }

  /* ----- Real-format mock (2026-27): Q1 form from a picture + Q2 CSS + Q3 JavaScript, 25 marks, 60 minutes ----- */
  const realHistory = rows => rows.length ? `<h2 style="margin-top:30px">${t('attempts')}</h2><table class="history"><thead><tr><th>${t('thDate')}</th>${rows[0].p.map((v, i) => `<th>Q${i + 1}</th>`).join('')}<th>${t('thTotal')}</th><th>${t('paperLost')}</th></tr></thead><tbody>${rows.slice(-10).reverse().map(x => `<tr><td>${esc(new Date(x.date).toLocaleString())}</td>${x.p.map((v, i) => `<td>${v}/${x.marks[i]}</td>`).join('')}<td><strong>${x.total}/${x.marks.reduce((a, b) => a + b, 0)}</strong></td><td>${x.miss.length ? x.miss.map(sk => `<span class="chip">${esc(skillName(sk))}</span>`).join(' ') : '—'}</td></tr>`).join('')}</tbody></table>` : '';
  /* Two paper-format mocks share one flow. cfg: title(), key (history in localStorage), secs (null = the sum of the questions' minutes), qs() */
  const slotQ = sl => { const pool = PAPER.QS.filter(q => q.slot === sl); return pool[Math.floor(Math.random() * pool.length)]; };
  const pickOf = a => a[Math.floor(Math.random() * a.length)];
  const PEXAM = {
    real: { title: () => t('realH'), lead: () => t('realLead'), timer: () => t('timer60'), key: 'realExams', secs: null, qs: () => ['q1', 'q2', 'q3'].map(slotQ) },
    finalpaper: {
      title: () => t('finalPaperH'), lead: () => t('finalPaperLead'), timer: () => t('timer120'), key: 'finalPapers', secs: 7200,
      /* Q1-Q3 as in the real-format mock, Q4-Q6 from the PHP parts of the typed mock final, Q7 two short answers */
      qs: () => [...['q1', 'q2', 'q3'].map(slotQ), ...FINAL.PARTS.filter(p => p.kind === 'php').map((p, i) => PAPER.fromFinal(p, pickOf(p.scenarios), 4 + i)),
        PAPER.fromShort(FINAL.shortIds(1 + Math.floor(Math.random() * 100000)), FINAL.PARTS.find(p => p.kind === 'short').marks, 7)]
    }
  };
  function viewPaperExam(kind, head) {
    const C = PEXAM[kind];
    app.innerHTML = `${head}<h1>${C.title()}</h1><p class="muted" style="max-width:70ch">${C.lead()}</p>
      <div class="card" style="max-width:720px"><div class="toolbar" style="margin:0">
        <label class="switch"><input type="checkbox" id="rtimed" checked> ${C.timer()}</label>
        <button class="btn primary" id="rstart" type="button">${t('startExam')}</button></div></div>
      ${realHistory(U.store.get(C.key, []))}`;
    $('#rstart').addEventListener('click', () => paperExamRun(kind, $('#rtimed').checked));
  }
  const viewReal = head => viewPaperExam('real', head);
  const viewFinalPaper = head => viewPaperExam('finalpaper', head);
  function paperExamRun(kind, timed) {
    const C = PEXAM[kind], qs = C.qs();
    const total = C.secs || qs.reduce((a, q) => a + q.min, 0) * 60, start = Date.now();
    app.innerHTML = `<div class="toolbar no-print" style="justify-content:space-between"><h2 style="margin:0">${C.title()}</h2>
      <div class="row">${timed ? '<span class="timer" id="timer" aria-live="off"></span>' : ''}<button class="btn" id="pprint" type="button">${t('paperPrint')}</button><button class="btn primary" id="pdone" type="button">${t('paperFinished')}</button></div></div>
      <p class="muted small no-print">${t('paperHowTo')}</p>
      <div class="note no-print" id="timeup" role="status" hidden>${t('paperTimeUp')}</div>
      ${I18N.isAr() ? `<div class="note no-print" dir="rtl" lang="ar">${t('examEnglish')}</div>` : ''}
      ${qs.map(q => paperSheet(q, true)).join('')}<div id="rmark" class="no-print"></div>`;
    if (timed) {
      const timer = $('#timer');
      const tick = () => {
        const left = Math.max(0, total - Math.floor((Date.now() - start) / 1000));
        timer.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
        timer.classList.toggle('low', left < total / 12);
        if (left === 0) { clearInterval(timerId); $('#timeup').hidden = false; }
      };
      clearInterval(timerId); timerId = setInterval(tick, 1000); tick();
    }
    $('#pprint').addEventListener('click', () => window.print());
    $('#pdone').addEventListener('click', () => {
      clearInterval(timerId); $('#pdone').disabled = true;
      realMark(qs, $('#rmark'), { secs: Math.round((Date.now() - start) / 1000), timed, kind });
      $('#rmark').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  function realMark(qs, host, info) {
    const C = PEXAM[info.kind], marks = qs.map(q => q.marks), all = marks.reduce((a, b) => a + b, 0);
    host.innerHTML = `<section class="paper-mark"><div class="result-head"><div class="big-score"><span id="rtotal">0</span><small> / ${all}</small></div><div><h2 style="margin:0">${C.title()}</h2><p class="muted" style="margin:0" id="rparts"></p></div></div>
      ${info.kind === 'finalpaper' ? `<div class="note">${t('finalEstimate')}</div>` : ''}<p class="muted small">${t('paperRubricLead')}</p>
      ${qs.map(q => `<div class="card rq" style="margin-bottom:18px"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(q.title)}</h2><span class="score-pill">0 / ${q.marks}</span></div>
        <h3>${t('paperModel')}</h3>${paperModel(q)}<h3>${t('paperRubric')}</h3>${paperRubric(q)}<div data-typed></div></div>`).join('')}
      <div class="row"><button class="btn primary" id="rsave" type="button">${t('paperSave')}</button><span class="muted small" id="rsaved" role="status"></span></div>
      <p class="small" id="rskills" hidden></p></section>`;
    const boxes = [...host.querySelectorAll('.rq')], typed = qs.map((q, i) => { const ty = paperTyped(q); $('[data-typed]', boxes[i]).appendChild(ty.el); return ty; });
    const paint = () => {
      const p = qs.map((q, i) => rubricScore(q, boxes[i]));
      boxes.forEach((b, i) => { $('.score-pill', b).textContent = p[i] + ' / ' + marks[i]; });
      $('#rtotal').textContent = p.reduce((a, c) => a + c, 0);
      $('#rparts').textContent = qs.map((q, i) => 'Q' + (i + 1) + ' ' + p[i] + '/' + marks[i]).join(' · ') + ' · ' + Math.round(info.secs / 60) + ' ' + t('min');
      return p;
    };
    host.addEventListener('change', e => { if (e.target.matches('.rubric input')) paint(); });
    paint();
    $('#rsave').addEventListener('click', () => {
      const p = paint(), miss = [...new Set(qs.flatMap((q, i) => rubricMiss(q, boxes[i])))], hist = U.store.get(C.key, []);
      hist.push({ date: Date.now(), ids: qs.map(q => q.id), p, marks, total: p.reduce((a, b) => a + b, 0), miss, secs: info.secs, timed: info.timed });
      U.store.set(C.key, hist);
      boxes.forEach(b => ticks(b).forEach(x => { x.disabled = true; }));
      $('#rsave').disabled = true; $('#rsaved').textContent = t('paperSaved', Math.round(info.secs / 60));
      const sk = $('#rskills'); sk.innerHTML = skillChips(miss); sk.hidden = false;
      typed.forEach(ty => ty.unlock());
    });
  }

  /* ----- Mock exam ----- */
  let timerId = null;
  /* Mock exams. id matches "exams" in js/tracks.js. view(head) draws the start page; random(host) draws one random question. */
  const EXAMS = [{ id: 'finalpaper', name: () => t('finalPaperName'), view: viewFinalPaper }, { id: 'final', name: () => t('finalTypedName'), view: viewFinal, random: randomFinal }, { id: 'real', name: () => t('realName'), view: viewReal }, { id: 'midterm', name: () => t('mockOldName'), view: viewMidterm, random: randomMidterm }];
  function viewExam() {
    clearInterval(timerId);
    const list = EXAMS.filter(e => TRACKS.hasExam(track(), e.id));
    if (!list.length) { app.innerHTML = `<h1>${t('navExam')}</h1><div class="note">${t('noExam')}</div>`; return; }
    const cur = list.find(e => e.id === U.store.get('examKind', null)) || list[0];
    cur.view(list.length > 1 ? `<div class="toolbar"><div class="seg" role="group" aria-label="${t('navExam')}">${list.map(e => `<button type="button" data-exam="${e.id}" aria-pressed="${e === cur}">${e.name()}</button>`).join('')}</div></div>` : '');
    app.querySelectorAll('[data-exam]').forEach(b => b.addEventListener('click', () => { U.store.set('examKind', b.dataset.exam); viewExam(); }));
  }
  function viewMidterm(head) {
    const draft = U.store.get('examDraft', null);
    const hist = U.store.get('exams', []);
    app.innerHTML = `${head}<h1>${t('mockH')}</h1>
      <p class="muted" style="max-width:70ch">${t('mockLead')}</p>
      <div class="card" style="max-width:720px"><div class="toolbar" style="margin:0">
        <label for="scSel" class="small muted">${t('scenario')}</label><select id="scSel"><option value="random">${t('random')}</option>${SCENARIOS.map(s => `<option value="${s.key}">${esc(s.name)}</option>`).join('')}</select>
        <label class="switch"><input type="checkbox" id="timed" checked> ${t('timer60')}</label>
        <button class="btn primary" id="start" type="button">${t('startExam')}</button>
        ${draft ? '<button class="btn" id="resume" type="button">' + t('resume') + '</button>' : ''}
      </div></div>
      ${hist.length ? `<h2 style="margin-top:30px">${t('attempts')}</h2><table class="history"><thead><tr><th>${t('thDate')}</th><th>${t('thScenario')}</th><th>Q1</th><th>Q2.A</th><th>Q2.B</th><th>${t('thTotal')}</th></tr></thead><tbody>${hist.slice(-10).reverse().map(x => `<tr><td>${esc(new Date(x.date).toLocaleString())}</td><td>${esc(x.sc)}</td><td>${x.p[0]}/21</td><td>${x.p[1]}/17</td><td>${x.p[2]}/17</td><td><strong>${x.total}/55</strong></td></tr>`).join('')}</tbody></table>` : ''}`;
    $('#start').addEventListener('click', () => {
      const v = $('#scSel').value; const sc = v === 'random' ? SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)] : SCENARIOS.find(s => s.key === v);
      const st = { sc: sc.key, timed: $('#timed').checked, start: Date.now(), part: 0, ans: JSON.parse(JSON.stringify(EXAM.starter)) };
      U.store.set('examDraft', st); examRun(st);
    });
    if (draft) $('#resume').addEventListener('click', () => examRun(draft));
  }
  function examRun(st) {
    const sc = SCENARIOS.find(s => s.key === st.sc);
    const save = () => U.store.set('examDraft', st);
    app.innerHTML = `<div class="toolbar" style="justify-content:space-between"><div class="row"><h2 style="margin:0">${t('mockTitle')} · ${esc(sc.name)}</h2></div>
      <div class="row">${st.timed ? '<span class="timer" id="timer" aria-live="off">60:00</span>' : ''}<button class="btn primary" id="submitExam" type="button">${t('submit')}</button></div></div>
      <div class="toolbar"><div class="seg" role="group" aria-label="Question">${EXAM.PARTS.map((p, i) => `<button type="button" data-p="${i}" aria-pressed="${i === st.part}">${p.title} · ${p.marks}</button>`).join('')}</div>
      <button class="btn ghost small" id="runAll" type="button">${t('runAll')}</button></div>
      <div id="ex"></div>`;
    const ex = $('#ex');
    const show = () => {
      app.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === st.part));
      const part = EXAM.PARTS[st.part];
      ex.innerHTML = `<div class="exam-grid">${specPanel(part, sc)}<div id="ed"></div></div>`;
      const E = partEditor($('#ed'), part, sc, st.ans[part.id], () => { part.tabs.forEach(t => st.ans[part.id][t] = E.values()[t]); save(); });
    };
    app.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { st.part = +b.dataset.p; save(); show(); }));
    $('#runAll').addEventListener('click', () => {
      ex.innerHTML = '<div class="note">' + t('runAllNote') + '</div><div id="all"></div>';
      lab($('#all'), { html: st.ans.q1.html, css: st.ans.q1.css, js: st.ans.q2a.js + '\n\n' + st.ans.q2b.js }, { height: 300 });
    });
    if (st.timed) {
      const tick = () => {
        const left = Math.max(0, 3600 - Math.floor((Date.now() - st.start) / 1000));
        const t = $('#timer'); if (!t) { clearInterval(timerId); return; }
        t.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
        t.classList.toggle('low', left < 300);
        if (left === 0) { clearInterval(timerId); finish(); }
      };
      clearInterval(timerId); timerId = setInterval(tick, 1000); tick();
    }
    let finishing = false;
    const finish = async () => {
      if (finishing) return; finishing = true; clearInterval(timerId);
      app.innerHTML = '<h2>' + t('markingExam') + '</h2><p class="muted">' + t('markingLead') + '</p>';
      const blocks = [], scores = [];
      for (const part of EXAM.PARTS) { const items = await gradePart(part, sc, st.ans[part.id]); const r = resultBlock(part, sc, items); blocks.push(r.el); scores.push(r.got); }
      const total = scores.reduce((a, b) => a + b, 0);
      const hist = U.store.get('exams', []); hist.push({ date: Date.now(), sc: sc.name, p: scores, total }); U.store.set('exams', hist);
      U.store.set('examDraft', null);
      const mins = Math.round((Date.now() - st.start) / 60000);
      app.innerHTML = `<div class="result-head"><div class="big-score">${total}<small> / 55</small></div><div><h2 style="margin:0">${t('mockTitle')} · ${esc(sc.name)}</h2><p class="muted" style="margin:0">Q1 ${scores[0]}/21 · Q2.A ${scores[1]}/17 · Q2.B ${scores[2]}/17 · ${mins} ${t('min')}</p></div>
        <div class="row" style="margin-inline-start:auto"><a class="btn primary" href="#exam">${t('newAttempt')}</a><a class="btn" href="#practice-exam">${t('practiseSingle')}</a></div></div>
        <div class="note">${t('reviewNote')}</div><div id="blocks"></div>`;
      blocks.forEach(b => $('#blocks').appendChild(b));
    };
    $('#submitExam').addEventListener('click', () => {
      const btn = $('#submitExam');
      if (btn.dataset.confirm) return finish();
      btn.dataset.confirm = '1'; btn.textContent = t('clickAgain');
      setTimeout(() => { if (btn.isConnected) { delete btn.dataset.confirm; btn.textContent = t('submit'); } }, 3000);
    });
    show();
  }

  /* ----- Mock final (js/exam-final.js) ----- */
  const finalScenario = (part, st) => part.scenarios[st.sc[part.id]];
  function finalSpec(part, s) {
    return `<div class="spec" dir="ltr" lang="en">${I18N.isAr() ? '<div class="note" dir="rtl" lang="ar">' + t('examEnglish') + '</div>' : ''}${md(part.spec(s).replace(/^(\d+)\. /gm, '- **$1.** '))}<p class="small muted" ${I18N.isAr() ? 'dir="rtl" lang="ar"' : ''}>${t('noAuto')}</p></div>`;
  }
  function finalLab(host, part, s, value, onInput) {
    return lab(host, { php: value, db: part.db ? part.db(s) : undefined, req: part.requests(s)[0] }, { height: 480, onInput });
  }
  const shortOf = id => { const x0 = SHORT.find(x => x.id === id); return I18N.isAr() && x0.ar ? Object.assign({}, x0, x0.ar) : x0; };
  const finalTotal = () => FINAL.PARTS.reduce((a, p) => a + p.marks, 0);
  function viewFinal(head) {
    const draft = U.store.get('finalDraft', null), hist = U.store.get('finalExams', []);
    const cols = FINAL.PARTS.map(p => p.id.toUpperCase());
    app.innerHTML = `${head}<h1>${t('mockFinalH')}</h1>
      <p class="muted" style="max-width:70ch">${t('mockFinalLead', finalTotal())}</p>
      <div class="card" style="max-width:720px"><div class="toolbar" style="margin:0">
        <label class="switch"><input type="checkbox" id="ftimed" checked> ${t('timer120')}</label>
        <button class="btn primary" id="fstart" type="button">${t('startExam')}</button>
        ${draft ? '<button class="btn" id="fresume" type="button">' + t('resume') + '</button>' : ''}
      </div></div>
      ${hist.length ? `<h2 style="margin-top:30px">${t('attempts')}</h2><table class="history"><thead><tr><th>${t('thDate')}</th>${cols.map(c => `<th>${c}</th>`).join('')}<th>${t('thTotal')}</th></tr></thead><tbody>${hist.slice(-10).reverse().map(x => `<tr><td>${esc(new Date(x.date).toLocaleString())}</td>${x.p.map((v, i) => `<td>${v}/${FINAL.PARTS[i].marks}</td>`).join('')}<td><strong>${x.p.reduce((a, b) => a + b, 0)}/${finalTotal()}</strong></td></tr>`).join('')}</tbody></table>` : ''}`;
    $('#fstart').addEventListener('click', () => {
      const seed = 1 + Math.floor(Math.random() * 100000), sc = {}, ans = {};
      FINAL.PARTS.forEach((p, i) => {
        if (p.kind === 'php') { sc[p.id] = (seed + i * 7) % p.scenarios.length; ans[p.id] = p.starter(p.scenarios[sc[p.id]]).php; }
        else { sc[p.id] = FINAL.shortIds(seed); ans[p.id] = {}; }
      });
      const st = { seed, sc, timed: $('#ftimed').checked, start: Date.now(), part: 0, ans };
      U.store.set('finalDraft', st); finalRun(st);
    });
    if (draft) $('#fresume').addEventListener('click', () => finalRun(draft));
  }
  function finalRun(st) {
    const save = () => U.store.set('finalDraft', st);
    app.innerHTML = `<div class="toolbar" style="justify-content:space-between"><h2 style="margin:0">${t('mockFinalH')}</h2>
      <div class="row">${st.timed ? '<span class="timer" id="timer" aria-live="off">120:00</span>' : ''}<button class="btn primary" id="submitExam" type="button">${t('submit')}</button></div></div>
      <div class="toolbar"><div class="seg" role="group" aria-label="Question">${FINAL.PARTS.map((p, i) => `<button type="button" data-p="${i}" aria-pressed="${i === st.part}">${p.title} · ${p.marks}</button>`).join('')}</div></div><div id="ex"></div>`;
    const ex = $('#ex');
    const show = () => {
      app.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === st.part));
      const part = FINAL.PARTS[st.part];
      if (part.kind === 'php') {
        const s = finalScenario(part, st);
        ex.innerHTML = `<div class="exam-grid">${finalSpec(part, s)}<div id="ed"></div></div>`;
        finalLab($('#ed'), part, s, st.ans[part.id], v => { st.ans[part.id] = v; save(); });
      } else {
        ex.innerHTML = `<div class="spec" style="position:static;max-height:none;margin-bottom:16px"><strong>${part.title}</strong> (${part.marks}) <p class="muted small" style="margin:6px 0 0">${t('q4Lead')}</p></div><div id="sas"></div>`;
        st.sc[part.id].forEach((id, i) => {
          const x = shortOf(id);
          const card = h(`<div class="q sa"><div class="prompt">${i + 1}. ${strip(x.q)} <span class="chip">${x.points.length}</span></div><textarea class="sa-input" rows="8" aria-label="${esc(t('shortPlaceholder'))}" placeholder="${esc(t('shortPlaceholder'))}"></textarea></div>`);
          const ta = $('textarea', card); ta.value = st.ans[part.id][id] || '';
          ta.addEventListener('input', () => { st.ans[part.id][id] = ta.value; save(); });
          $('#sas').appendChild(card);
        });
      }
    };
    app.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { st.part = +b.dataset.p; save(); show(); }));
    if (st.timed) {
      const tick = () => {
        const left = Math.max(0, 7200 - Math.floor((Date.now() - st.start) / 1000));
        const el = $('#timer'); if (!el) { clearInterval(timerId); return; }
        el.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
        el.classList.toggle('low', left < 600);
        if (left === 0) { clearInterval(timerId); finish(); }
      };
      clearInterval(timerId); timerId = setInterval(tick, 1000); tick();
    }
    let finishing = false;
    const finish = async () => {
      if (finishing) return; finishing = true; clearInterval(timerId);
      app.innerHTML = '<h2>' + t('markingExam') + '</h2><p class="muted">' + t('markingLead') + '</p>';
      const blocks = [], scores = [];
      for (const part of FINAL.PARTS) {
        if (part.kind !== 'php') { scores.push(0); continue; }
        const s = finalScenario(part, st), items = await FINAL.grade(part, s, st.ans[part.id]);
        const r = resultBlock(part, s, items); blocks.push(r.el); scores.push(r.got);
      }
      const hist = U.store.get('finalExams', []); hist.push({ date: Date.now(), p: scores }); U.store.set('finalExams', hist);
      const idx = hist.length - 1;
      U.store.set('finalDraft', null);
      const mins = Math.round((Date.now() - st.start) / 60000);
      app.innerHTML = `<div class="result-head"><div class="big-score"><span id="fscore"></span><small> / ${finalTotal()}</small></div><div><h2 style="margin:0">${t('mockFinalH')}</h2><p class="muted" style="margin:0" id="fparts"></p></div>
        <div class="row" style="margin-inline-start:auto"><a class="btn primary" href="#exam">${t('newAttempt')}</a><a class="btn" href="#practice-exam">${t('practiseSingle')}</a></div></div>
        <div class="note">${t('reviewNote')}</div><div id="blocks"></div>`;
      const paint = () => {
        $('#fscore').textContent = scores.reduce((a, b) => a + b, 0);
        $('#fparts').textContent = FINAL.PARTS.map((p, i) => p.id.toUpperCase() + ' ' + scores[i] + '/' + p.marks).join(' · ') + ' · ' + mins + ' ' + t('min');
        const hs = U.store.get('finalExams', []); if (hs[idx]) { hs[idx].p = scores.slice(); U.store.set('finalExams', hs); }
      };
      blocks.forEach(b => $('#blocks').appendChild(b));
      /* Q4: the student marks their own answers against the key points */
      const q4 = FINAL.PARTS.findIndex(p => p.kind === 'short'), part = FINAL.PARTS[q4];
      const box = h(`<div class="card" style="margin-bottom:18px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${part.title}</h3><span class="score-pill" id="q4pill">0 / ${part.marks}</span></div><p class="muted small">${t('q4Mark')}</p></div>`);
      const ticks = {};
      st.sc[part.id].forEach(id => {
        const x = shortOf(id); ticks[id] = 0;
        const per = part.marks / st.sc[part.id].length / x.points.length;
        const it = h(`<div class="q sa"><div class="prompt">${strip(x.q)}</div><div class="sa-model" style="background:var(--bg);border-color:var(--line)"><div class="s-title" style="color:var(--muted)">${t('yourAnswer')}</div><p style="white-space:pre-wrap">${esc(st.ans[part.id][id] || '—')}</p></div><div class="sa-out" style="margin-top:12px"><div class="sa-model"><div class="s-title">${t('shortModel')}</div>${md(x.model)}</div><div class="sa-points"><div class="s-title">${t('shortPoints')}</div>${x.points.map((p, j) => `<label class="switch"><input type="checkbox" data-j="${j}"> <span>${strip(p)}</span></label>`).join('')}</div></div></div>`);
        it.querySelectorAll('input').forEach(cb => cb.addEventListener('change', () => {
          ticks[id] = it.querySelectorAll('input:checked').length;
          const got = Object.entries(ticks).reduce((a, [k, n]) => a + n * (part.marks / st.sc[part.id].length / shortOf(k).points.length), 0);
          scores[q4] = Math.round(got * 2) / 2; $('#q4pill').textContent = scores[q4] + ' / ' + part.marks; paint();
        }));
        box.appendChild(it);
        void per;
      });
      $('#blocks').appendChild(box);
      paint();
    };
    $('#submitExam').addEventListener('click', () => {
      const btn = $('#submitExam');
      if (btn.dataset.confirm) return finish();
      btn.dataset.confirm = '1'; btn.textContent = t('clickAgain');
      setTimeout(() => { if (btn.isConnected) { delete btn.dataset.confirm; btn.textContent = t('submit'); } }, 3000);
    });
    show();
  }
  /* one random code question from the mock final, marked on demand */
  function randomFinal(host) {
    const parts = FINAL.PARTS.filter(p => p.kind === 'php');
    const part = parts[Math.floor(Math.random() * parts.length)], s = part.scenarios[Math.floor(Math.random() * part.scenarios.length)];
    host.innerHTML = `<div class="toolbar"><span class="chip">${t('mockFinalH')}</span><span class="chip">${part.title}</span><button class="btn" id="another" type="button">${t('anotherQ')}</button></div>
      <div class="exam-grid">${finalSpec(part, s)}<div><div id="ed"></div><div class="row"><button class="btn primary" id="grade" type="button">${t('mark')}</button></div><div id="helphost" style="margin-top:12px"></div><div id="res" style="margin-top:14px"></div></div></div>`;
    $('#another').addEventListener('click', viewRandomQ);
    const E = finalLab($('#ed'), part, s, part.starter(s).php);
    helpPanel($('#helphost'), E, { solution: () => part.model(s), tip: async () => { const it = await FINAL.grade(part, s, E.values().php); const miss = it.find(i => !i.ok); return miss ? miss.d : null; } });
    $('#grade').addEventListener('click', async () => {
      $('#res').innerHTML = '<p class="muted">' + t('marking') + '</p>';
      const items = await FINAL.grade(part, s, E.values().php);
      $('#res').innerHTML = ''; $('#res').appendChild(resultBlock(part, s, items).el);
    });
  }

  function viewGuide() {
    const T = track(), scopeLine = t('guideScope', esc(trackName(T)), esc(TRACKS.text(T.scopeNote)), esc(TRACKS.text(T.chapters)));
    const withTools = () => { const box = h('<section class="progress-box"></section>'); app.appendChild(box); progressTools(box, true); };
    if (I18N.isAr()) { app.innerHTML = GUIDE_AR.replace('{{scope}}', scopeLine); withTools(); return; }
    app.innerHTML = `<h1>How to use this site</h1>
    <p class="muted">Written for any ITCS333 student. ${scopeLine}</p>
    <ol class="guide-steps">
      <li><h3>Go through the lessons in order</h3><p>Each lesson has 5 steps: Explanation (the big picture and a simple explanation), Deeper Understanding (with a live editor), Key Points (important points and exam focus), Mistakes & Summary, and Recall & Challenge (a quick quiz and a coding challenge). Do not skip the editor: change the code and press Run.</p></li>
      <li><h3>Finish every coding challenge</h3><p>The last step of each lesson has a challenge that the site checks line by line. If you are stuck, write what you can, press Check, and read which lines fail before opening the model answer.</p></li>
      <li><h3>Drill the weak spots</h3><p>Use Practice: quick quizzes by topic (tick "only ones I got wrong" to repeat mistakes) and the specificity puzzles, which follow the 2024-25 exam style.</p></li>
      <li><h3>Take a mock midterm on paper first</h3><p>The real exam is handwritten. Write your answer on paper with the timer running, then type it into the mock exam and submit. The marking follows the 2025-26 paper: about one mark per line.</p></li>
      <li><h3>Review and repeat</h3><p>Compare every ✗ with the model answer, then redo that part in "Random exam question". Each mock uses a new scenario (grades, shopping cart, library…), so you practise the pattern, not the ids.</p></li>
    </ol>
    <h2 style="margin-top:30px">Good to know</h2>
    <ul>
      <li>Progress is saved in this browser only. Another device or a classmate starts fresh.</li>
      <li>Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> in an editor to run the code; <kbd>Tab</kbd> indents.</li>
      <li>The English / عربي switch at the top changes the language. In Arabic mode the technical terms and the exam questions stay in English.</li>
      <li>Source: Connolly &amp; Hoar, <em>Fundamentals of Web Development</em>, 3rd ed., and past ITCS333 papers.</li>
    </ul>
    <h2 style="margin-top:30px">Midterm, Final or Full course</h2>
    <p>The switch at the top chooses what you are studying for. It filters the lessons, the questions, the challenges and the mock exams, and it sets the countdown. Your progress is saved per lesson, so switching never loses anything. A lesson outside the chosen track still opens from a direct link, with a note saying which track it belongs to.</p>
    <h3>How to change the scope next semester</h3>
    <p>The split between the midterm and the final can change every semester. It is written in one file only: <code>js/tracks.js</code>. For each track, edit <code>modules</code> (which modules are in), <code>examDate</code>, <code>scopeNote</code> and <code>chapters</code>. To move a single lesson, add its id to <code>lessons</code> (or <code>'-id'</code> to take it out). If the final is cumulative, add the midterm modules to the final track. Nothing else in the site needs to change.</p>`;
    withTools();
  }

  /* Hidden test page for the PHP runner (#php-lab): not linked from the menus. */
  function viewPhpLab() {
    const db = { name: 'shop', user: 'root', pass: '', sql: "CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, username TEXT, password TEXT); INSERT INTO users (email, username, password) VALUES ('ali@uob.edu.bh', 'ali', 'x'), ('sara@uob.edu.bh', 'sara', 'y');" };
    const PRE = {
      'Hello + form (GET)': { php: `<h1>Hello</h1>
<form method="get">
  <input name="name" placeholder="Your name">
  <button type="submit">Send</button>
</form>
<?php
if (isset($_GET['name'])) {
  echo "<p>Welcome " . $_GET['name'] . "</p>";
}
?>`, req: { query: 'name=Nezar' } },
      'Checkbox array (POST)': { php: `<form method="post">
  <label><input type="checkbox" name="item[]" value="2.5#1"> Pen</label>
  <label><input type="checkbox" name="item[]" value="1.35#2"> Book</label>
  <button type="submit">Total</button>
</form>
<?php
extract($_POST);
if (isset($item)) {
  $total = 0;
  foreach ($item as $v) {
    $parts = explode('#', $v);
    $total += $parts[0];
  }
  echo "Total: $total";
} else {
  echo "Nothing selected";
}
?>`, req: { method: 'POST', body: 'item[]=2.5%231&item[]=1.35%232' } },
      'PDO prepared statement (mysql: DSN)': { php: `<?php
try {
  $db = new PDO("mysql:host=localhost;dbname=shop", "root", "");
  $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  $stmt = $db->prepare("SELECT * FROM users WHERE email = :email");
  $stmt->bindParam(':email', $_POST['email']);
  $stmt->execute();
  $user = $stmt->fetch();
} catch (PDOException $e) {
  die("Error: " . $e->getMessage());
}
?>
<div class="welcome">Welcome <?= $user['username'] ?></div>`, req: { method: 'POST', body: 'email=sara@uob.edu.bh' }, db },
      'Cookie + session (press Run again)': { php: `<?php
session_start();
if (!isset($_SESSION['visits'])) $_SESSION['visits'] = 0;
$_SESSION['visits']++;
if (isset($_COOKIE['lastvisit'])) echo "<p>Last visit: " . $_COOKIE['lastvisit'] . "</p>";
else echo "<p>First visit</p>";
setcookie('lastvisit', date('d/m/Y H:i:s'), time() + 3 * 7 * 24 * 60 * 60);
echo "<p>Visits in this session: " . $_SESSION['visits'] . "</p>";
?>` },
      'IP filter, header and die': { php: `<?php
$parts = explode('.', $_SERVER['REMOTE_ADDR']);
if ($parts[0] != '10') {
  header('Location: denied.php');
  die('Access denied');
}
echo "Welcome, local user " . $_SERVER['REMOTE_ADDR'];
?>`, req: { ip: '192.168.1.5' } }
    };
    const names = Object.keys(PRE);
    app.innerHTML = `<h1>PHP lab</h1><p class="muted">Test page for the in-browser PHP runner (PHP ${PHPRUN.PIN.php}, ${PHPRUN.PIN.core}, PDO SQLite). The first run downloads the runtime.</p>
      <div class="toolbar"><label for="plSel" class="small muted">Example</label><select id="plSel">${names.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('')}</select></div><div id="pl"></div>`;
    const show = i => { $('#pl').innerHTML = ''; lab($('#pl'), PRE[names[i]], { height: 380 }); };
    $('#plSel').addEventListener('change', e => show(+e.target.value));
    show(0);
  }

  /* ---------- router ---------- */
  /* the routes that use the mock exams, Paper Mode, drills or short answers wait for the "exam" script group */
  const needsExam = h => /^(practice|paper|drill|exam|today)/.test(h);
  function route() {
    const want = (location.hash || '#home').slice(1);
    if (needsExam(want) && !LOAD.ready('exam')) {
      app.innerHTML = `<p class="muted" role="status">${t('loadingPage')}</p>`;
      LOAD.need('exam').then(() => { if ((location.hash || '#home').slice(1) === want) route(); }, () => { app.innerHTML = `<div class="note">${t('loadFail')}</div>`; });
      return;
    }
    clearInterval(timerId);
    document.body.classList.remove('has-full');
    setMenu(false);
    const hsh = (location.hash || '#home').slice(1);
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', hsh.startsWith(a.dataset.nav) || (a.dataset.nav === 'learn' && hsh.startsWith('lesson-')) || (a.dataset.nav === 'practice' && (hsh.startsWith('paper') || hsh.startsWith('drill')))));
    if (hsh.startsWith('lesson-')) viewLesson(hsh.slice(7));
    else if (hsh === 'learn') viewLearn();
    else if (hsh === 'practice') viewPractice();
    else if (hsh === 'practice-puzzles') viewPuzzles();
    else if (hsh === 'practice-short') viewShort();
    else if (hsh === 'practice-exam') viewRandomQ();
    else if (hsh === 'practice-challenges') viewChallenges();
    else if (hsh === 'practice-playground') viewPlayground();
    else if (hsh === 'paper') viewPaper();
    else if (hsh.startsWith('paper-')) viewPaperQ(hsh.slice(6));
    else if (hsh === 'drills') viewDrills();
    else if (hsh.startsWith('drill-')) viewPaperQ(hsh);
    else if (hsh === 'exam') viewExam();
    else if (hsh === 'today') viewToday();
    else if (hsh === 'guide') viewGuide();
    else if (hsh === 'php-lab') viewPhpLab();
    else viewHome();
    if (!hsh.startsWith('lesson-')) window.scrollTo({ top: 0 });
    app.focus({ preventScroll: true });
  }
  let lessonKeys = null;
  document.addEventListener('keydown', e => { if (lessonKeys) lessonKeys(e); });
  window.addEventListener('hashchange', route);
  /* a link to the page you are on (e.g. "New attempt" on the exam result page) re-renders it */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === (location.hash || '#home') && !e.defaultPrevented) { e.preventDefault(); route(); }
  });
  route();
})();
