// The CLAUDE.md checks, in one command (run from the repo root):
//   node tools/check.js [--no-php] [--only=align,chal,exam,routes]
// align: every lesson and question has its Arabic twin, item by item.
// chal: every challenge model solution passes all its checks; no starter passes them all;
//   and every challenge also passes through the Paper Mode path ("Try it on paper").
// exam: mock midterm model = full marks and empty = 0; FINAL.selfTest; PAPER.selfTest;
//   and the 2-hour paper-format final (every PHP scenario through the paper path, the short-answer rubric);
//   and every drill made from every part (model = full marks, blank = 0).
// routes: every route and every lesson step in English and Arabic, with no console errors,
//   and positions saved when lessons had 8 steps open the right one of the 5 steps.
// It serves the site itself on a free port. Needs Playwright with Chromium.
// If cdn.jsdelivr.net is blocked (some sandboxes), the pinned php-wasm packages are installed
// from npm into tools/.phpw (git-ignored) and served to the browser in place of the CDN.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http'), { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const NOPHP = args.includes('--no-php');
const only = (args.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = k => !only.length || only.includes(k);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm' };

(async () => {
  const server = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  if (!NOPHP && (want('chal') || want('exam'))) {
    const pin = fs.readFileSync(path.join(ROOT, 'js/php-runner.js'), 'utf8');
    const pkgs = [...new Set([...pin.matchAll(/(php-wasm[\w-]*)@([\d.]+)/g)].map(m => m[1] + '@' + m[2]))];
    let cdnOk = true;
    try { execSync('curl -sSf -o /dev/null --max-time 10 https://cdn.jsdelivr.net/npm/' + pkgs[0] + '/package.json', { stdio: 'ignore' }); } catch (e) { cdnOk = false; }
    if (!cdnOk) {
      const NM = path.join(__dirname, '.phpw', 'node_modules');
      if (!pkgs.every(p => fs.existsSync(path.join(NM, p.split('@')[0])))) {
        console.log('jsdelivr unreachable: installing ' + pkgs.join(' ') + ' from npm into tools/.phpw');
        execSync('npm install --silent --ignore-scripts --no-save --prefix "' + path.join(__dirname, '.phpw') + '" ' + pkgs.join(' '), { stdio: 'inherit' });
      }
      await ctx.route('https://cdn.jsdelivr.net/npm/**', route => {
        const m = route.request().url().match(/\/npm\/((?:@[^/]+\/)?[^@/]+)@[^/]+\/(.*)$/);
        const f = m && path.join(NM, m[1], m[2].split('?')[0]);
        if (!f || !fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
        route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'text/javascript', 'access-control-allow-origin': '*' } });
      });
    }
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(BASE + '#home');
  await page.waitForFunction(() => typeof LESSONS !== 'undefined');
  await page.evaluate(() => LOAD.all());   /* the lazy groups: the checks need every global */
  let fails = 0;
  const fail = m => { fails++; console.log('FAIL', m); };

  if (want('align')) {
    const r = await page.evaluate(() => {
      const out = [];
      if (QUESTIONS.length !== QUESTIONS_AR.length) out.push('QUESTIONS ' + QUESTIONS.length + ' vs AR ' + QUESTIONS_AR.length);
      for (const L of LESSONS) {
        const A = LESSONS_AR[L.id];
        if (!A) { out.push('no AR for ' + L.id); continue; }
        for (const k of ['deeper', 'points', 'exam', 'mistakes', 'summary', 'recall']) {
          if (L[k] && A[k] && L[k].length !== A[k].length) out.push(L.id + '.' + k + ' ' + L[k].length + ' vs ' + A[k].length);
          if (L[k] && !A[k]) out.push(L.id + '.' + k + ' missing in AR');
        }
        (L.recall || []).forEach((q, i) => { const a = A.recall && A.recall[i]; if (a && a.o && a.o.length !== q.o.length) out.push(L.id + ' recall ' + i + ' options'); });
      }
      return out;
    });
    r.forEach(fail);
    console.log('align done');
  }

  if (want('chal')) {
    const r = await page.evaluate(async (NOPHP) => {
      const out = []; let n = 0;
      const f = U.hiddenFrame();
      for (const L of LESSONS) {
        const ch = L.challenge; if (!ch) continue;
        for (const which of ['solution', 'starter']) {
          let items;
          if (ch.mode === 'php') {
            if (NOPHP) continue;
            const code = (ch[which] || {}).php || '';
            let rs = null;
            try { rs = await PHPRUN.play(code, ch.requests || [{}], { db: ch.db, files: ch.files }); rs.forEach(x => { x.doc = new DOMParser().parseFromString(x.html, 'text/html'); }); } catch (e) { rs = null; }
            items = ch.checks.map(c => { let ok = false; try { ok = !!rs && !!c.t(rs, code); } catch (e) {} return { d: c.d, ok }; });
          } else {
            const tabs = ch.tabs || ['html'];
            const v = {};
            ['html', 'css', 'js'].forEach(t => { v[t] = (tabs.includes(t) ? (ch[which] || {})[t] : undefined); if (v[t] === undefined) v[t] = (ch.starter || {})[t] || ''; });
            const extra = ch.exports ? 'window.__exp={};' + ch.exports.map(n => 'try{window.__exp[' + JSON.stringify(n) + ']=' + n + '}catch(e){}').join(';') : 'window.__exp={};';
            await U.run(v, f, null, extra);
            let rr = {};
            if (ch.test) { try { rr = await ch.test(f.contentDocument, f.contentWindow) || {}; } catch (e) { rr = { err: e.message }; } }
            items = ch.checks.map(c => { let ok = false; try { ok = !!c.t(f.contentDocument, f.contentWindow, v, rr); } catch (e) {} return { d: c.d, ok }; });
          }
          if (which === 'solution') { n++; const bad = items.filter(i => !i.ok); if (bad.length) out.push(L.id + ' solution fails: ' + bad.map(b => b.d).join(' | ')); }
          else if (items.every(i => i.ok)) out.push(L.id + ' STARTER passes all checks');
        }
      }
      return { out, n };
    }, NOPHP);
    r.out.forEach(fail);
    console.log('challenges checked:', r.n);
    const pl = await page.evaluate(async (NOPHP) => { const o = []; await PAPER.lessonSelfTest(o, NOPHP); return o; }, NOPHP);
    pl.forEach(fail);
    console.log('lesson challenges through Paper Mode checked');
  }

  if (want('exam')) {
    const r = await page.evaluate(async (NOPHP) => {
      const out = [];
      const f = U.hiddenFrame();
      const sum = items => items.reduce((a, c) => a + (c.ok ? c.pts : 0), 0);
      for (const part of EXAM.PARTS) {
        for (const s of EXAM.SCENARIOS) {
          const m = await part.grade(s, part.model(s), f);
          if (sum(m) !== part.marks) out.push('exam ' + part.id + ' ' + (s.key || s.id) + ' model ' + sum(m) + '/' + part.marks + ': ' + m.filter(c => !c.ok).map(c => c.d).join(' | '));
          const e = await part.grade(s, EXAM.starter[part.id], f);
          if (sum(e) !== 0) out.push('exam ' + part.id + ' ' + (s.key || s.id) + ' empty scores ' + sum(e) + ': ' + e.filter(c => c.ok).map(c => c.d).join(' | '));
        }
      }
      if (!NOPHP) await FINAL.selfTest(out);
      if (typeof PAPER !== 'undefined') await PAPER.selfTest(out);
      if (typeof PAPER !== 'undefined') await PAPER.finalSelfTest(out, NOPHP);
      if (typeof PAPER !== 'undefined') PAPER.catalogSelfTest(out);
      if (typeof DRILLS !== 'undefined') await DRILLS.selfTest(out, NOPHP);
      if (typeof REVIEW !== 'undefined') REVIEW.selfTest(out);
      return out;
    }, NOPHP);
    r.forEach(fail);
    console.log('exams checked');
  }

  if (want('routes')) {
    const ids = await page.evaluate(() => LESSONS.map(l => l.id));
    const routes = ['home', 'learn', 'practice', 'practice-puzzles', 'practice-short', 'practice-exam', 'practice-challenges', 'practice-playground', 'exam', 'guide', 'today', 'drills', 'php-lab', 'paper', ...(await page.evaluate(() => PAPER.catalog(() => true, true).flatMap(g => g.items).map(it => 'paper-' + it.id))), ...ids.map(i => 'lesson-' + i)];
    for (const lang of ['en', 'ar']) {
      await page.evaluate(l => { localStorage.setItem('wdl:lang', JSON.stringify(l)); }, lang);
      await page.goto(BASE + '#home'); await page.reload(); await page.waitForFunction(() => typeof LESSONS !== 'undefined'); await page.evaluate(() => LOAD.all()); await page.waitForTimeout(150);
      const dir = await page.evaluate(() => document.documentElement.dir);
      if (dir !== (lang === 'ar' ? 'rtl' : 'ltr')) fail('language ' + lang + ' not applied (dir=' + dir + ')');
      for (const r of routes) {
        errors.length = 0;
        await page.evaluate(h => { location.hash = h; }, r);
        await page.waitForTimeout(r.startsWith('lesson-') ? 60 : 150);
        // also visit every lesson step
        if (r.startsWith('lesson-')) {
          for (let s = 0; s < 8; s++) {
            const ok = await page.evaluate(i => { const b = document.querySelector('[data-step="' + i + '"]'); if (b) { b.click(); return true; } return false; }, s);
            if (!ok) break;
            await page.waitForTimeout(20);
          }
        }
        const empty = await page.evaluate(() => (document.getElementById('app') || document.body).innerText.trim().length < 20);
        if (empty) fail(lang + ' #' + r + ' renders empty');
        errors.filter(e => !/favicon/.test(e)).forEach(e => fail(lang + ' #' + r + ' ' + e));
      }
    }
    console.log('routes checked:', routes.length, 'x2');

    /* saved progress from the 8-step lessons (wdl:step, values 0-7) must open the step that now holds that part */
    const id = ids[0];
    const STEP_COUNT = await page.evaluate(() => STEP_NAMES.length);
    for (let old = 0; old < 8; old++) {
      await page.evaluate(([id, old]) => { localStorage.removeItem('wdl:step5'); localStorage.setItem('wdl:step', JSON.stringify({ [id]: old })); location.hash = 'home'; }, [id, old]);
      await page.waitForTimeout(60);
      await page.evaluate(id => { location.hash = 'lesson-' + id; }, id); await page.waitForTimeout(120);
      const r = await page.evaluate(old => { const b = document.querySelector('[data-step][aria-current="true"]'), want = STEP_PARTS.findIndex(p => p.includes(old)); return [b ? +b.dataset.step : -1, want]; }, old);
      if (r[0] !== r[1]) fail('old saved step ' + old + ' opens step ' + r[0] + ', not ' + r[1]);
    }
    if (await page.evaluate(() => STEP_PARTS.flat().sort().join() !== '0,1,2,3,4,5,6,7' || STEP_PARTS.length !== STEP_NAMES.length)) fail('STEP_PARTS must show each of the 8 parts once, one entry per step name');
    console.log('old saved steps checked');

    /* a lesson on a phone: menu closed, the 5 steps as a row, the lesson on the first screen, answer options clear of the Back/Next bar */
    const ph = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (const lang of ['en', 'ar']) {
      await ph.goto(BASE + '#home'); await ph.evaluate(l => { localStorage.clear(); localStorage.setItem('wdl:lang', JSON.stringify(l)); }, lang); await ph.reload();
      await ph.waitForFunction(() => typeof LESSONS !== 'undefined');
      await ph.evaluate(id => { location.hash = 'lesson-' + id; }, id); await ph.waitForTimeout(300);
      const r = await ph.evaluate(() => ({
        menu: document.querySelector('#lessonSide').getClientRects().length, row: [...document.querySelectorAll('.step-row [data-step]')].filter(b => b.getClientRects().length).length,
        top: document.querySelector('.step-body').getBoundingClientRect().top / innerHeight, wide: document.documentElement.scrollWidth > innerWidth }));
      if (r.menu) fail(lang + ' phone lesson: the menu is open at the start');
      if (r.row !== STEP_COUNT) fail(lang + ' phone lesson: ' + r.row + ' step buttons in the row');
      if (r.top > 0.6) fail(lang + ' phone lesson: the lesson starts at ' + Math.round(r.top * 100) + '% of the screen');
      if (r.wide) fail(lang + ' phone lesson: sideways scroll');
      await ph.evaluate(n => document.querySelector('.step-row [data-step="' + (n - 1) + '"]').click(), STEP_COUNT); await ph.waitForTimeout(200);
      const hidden = await ph.evaluate(() => [...document.querySelectorAll('.step-body .opt')].filter(o => { o.focus(); const a = o.getBoundingClientRect(), b = document.querySelector('.step-nav').getBoundingClientRect(); return a.bottom > b.top + 1 && a.top < b.bottom; }).length);
      if (hidden) fail(lang + ' phone lesson: ' + hidden + ' focused answer options under the Back/Next bar');
    }
    await ph.close();
    console.log('phone lesson layout checked');
  }

  console.log(fails ? fails + ' FAILURES' : 'ALL OK');
  await browser.close(); server.close();
  process.exit(fails ? 1 : 0);
})();
