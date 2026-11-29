/* Daily review (Phase D): spaced repetition of missed questions, a daily drill picked from the weakest pattern, a mix of older topics,
   a streak counter, and export / import of the saved progress.  Nothing here knows about the screen; js/app.js draws the "Today" card.
   Stored (all under the wdl: prefix, through U.store):
     qstats[id] = { c, w, box?, due? }   box 0/1/2 = next review after 1 / 3 / 7 days; box and due are missing for a question that was never missed
     streak = { last: 'YYYY-MM-DD', n, best }
     today = { day, set: true }          the review set was finished today
   A wrong answer puts a question in box 0 (due tomorrow). A right answer on a scheduled question moves it to the next box;
   after the 7-day step it graduates (no more reviews). A question missed before this feature existed (w > 0, no box) counts as due now. */
const REVIEW = (() => {
  const DAY = 86400000, STEPS = [1, 3, 7];
  const dayKey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------- streak: one count per day with any activity ---------- */
  function touch(now = Date.now()) {
    const s = U.store.get('streak', { last: '', n: 0, best: 0 }), today = dayKey(now);
    if (s.last === today) return s;
    s.n = s.last === dayKey(now - DAY) ? s.n + 1 : 1; s.best = Math.max(s.best || 0, s.n); s.last = today;
    U.store.set('streak', s); return s;
  }
  /* the streak as shown: it is alive today or yesterday, otherwise it is over */
  function streak(now = Date.now()) {
    const s = U.store.get('streak', { last: '', n: 0, best: 0 });
    return { n: s.last === dayKey(now) || s.last === dayKey(now - DAY) ? s.n : 0, today: s.last === dayKey(now), best: s.best || 0 };
  }

  /* ---------- a question was answered ---------- */
  function record(id, ok, now = Date.now()) {
    const s = U.store.get('qstats', {}), r = s[id] || { c: 0, w: 0 };
    const b = r.box === undefined ? (r.w > 0 ? 0 : -1) : r.box;   /* the box it was in before this answer */
    ok ? r.c++ : r.w++;
    const nb = ok ? (b < 0 ? -1 : b + 1) : 0;
    if (nb < 0 || nb > 2) { delete r.due; if (nb > 2) r.box = 3; else delete r.box; } else { r.box = nb; r.due = now + STEPS[nb] * DAY; }
    s[id] = r; U.store.set('qstats', s); touch(now);
  }
  const isDue = (r, now) => !!r && (r.box === undefined ? r.w > 0 : r.box <= 2 && (r.due || 0) <= now);
  /* ids of the questions of qs that are due, the longest overdue first */
  function due(qs, now = Date.now()) {
    const st = U.store.get('qstats', {});
    return qs.filter(q => isDue(st[q.id], now)).sort((a, b) => (st[a.id].due || 0) - (st[b.id].due || 0));
  }

  /* ---------- a mix from the older topics (same set all day) ---------- */
  const seeded = seed => { let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
  function mix(qs, finished, n, exclude, now = Date.now()) {
    const skip = new Set(exclude), pool = qs.filter(q => finished.has(q.m) && !skip.has(q.id)), rnd = seeded(dayKey(now));
    return pool.map(q => [rnd(), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  }

  /* ---------- the weakest drill pattern ---------- */
  let skillDrill = null;
  function skillMap() {   /* skill name -> drill id, found by looking at the rows of every drill */
    if (skillDrill) return skillDrill;
    skillDrill = {};
    DRILLS.list.forEach(dr => {
      const parts = dr.variants || (dr.php ? dr.part.variants : null);
      for (let i = 0; i < (parts ? parts.length : 12); i++) { try { dr.make(parts ? parts[i] : undefined).rubric.forEach(r => { if (!(r.skill in skillDrill)) skillDrill[r.skill] = dr.id; }); } catch (e) { /* a drill that cannot be built is skipped */ } }
    });
    return skillDrill;
  }
  /* list: the drills offered on this track; hist: wdl:drills; papers: wdl:papers. Returns { drill, why: 'weak' | 'new' | 'rotate' } or null */
  function weakDrill(list, hist, papers, now = Date.now()) {
    if (!list.length) return null;
    const today = dayKey(now), map = skillMap(), score = {};
    list.forEach(dr => { score[dr.id] = 0; });
    list.forEach(dr => { score[dr.id] += hist.filter(x => x.drill === dr.id).slice(-5).filter(x => !x.clean).length; });
    papers.slice(-10).forEach(p => (p.miss || []).forEach(sk => { const d = map[sk]; if (d in score) score[d] += 0.5; }));
    const doneToday = new Set(hist.filter(x => dayKey(x.date) === today).map(x => x.drill));
    const open = list.filter(dr => !doneToday.has(dr.id));
    if (!open.length) return null;
    const best = Math.max(...open.map(dr => score[dr.id]));
    if (best > 0) return { drill: open.find(dr => score[dr.id] === best), why: 'weak' };
    const fresh = open.filter(dr => !hist.some(x => x.drill === dr.id));
    if (fresh.length) return { drill: fresh[0], why: 'new' };
    return { drill: open[Math.floor(seeded(today)() * open.length)], why: 'rotate' };
  }

  /* ---------- export / import of the saved progress ---------- */
  const PREFIX = 'wdl:', APP = 'itcs333-tutor';
  function exportData() {
    const data = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX)) data[k] = localStorage.getItem(k); } } catch (e) { /* storage blocked: export what we have */ }
    return JSON.stringify({ app: APP, version: 1, saved: new Date().toISOString(), data }, null, 1);
  }
  /* returns the number of keys written; throws Error('bad') for a file that is not a progress export */
  function importData(text) {
    let o; try { o = JSON.parse(text); } catch (e) { throw new Error('bad'); }
    if (!o || o.app !== APP || !o.data || typeof o.data !== 'object') throw new Error('bad');
    const keys = Object.keys(o.data).filter(k => k.startsWith(PREFIX) && typeof o.data[k] === 'string');
    if (!keys.length) throw new Error('bad');
    keys.forEach(k => { JSON.parse(o.data[k]); });   /* every value must be JSON, like the ones U.store writes */
    keys.forEach(k => localStorage.setItem(k, o.data[k]));
    return keys.length;
  }

  /* the scheduling, streak, mix, weak-drill and export / import rules, on a saved copy of the real progress (it is put back afterwards) */
  function selfTest(out) {
    const keep = {}, ok = (n, c) => { if (!c) out.push('review: ' + n); };
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PREFIX)) keep[k] = localStorage.getItem(k); }
    const wipe = () => Object.keys(keep).concat(['wdl:qstats', 'wdl:streak', 'wdl:done']).forEach(k => localStorage.removeItem(k));
    try {
      wipe();
      const t0 = Date.parse('2026-12-01T10:00:00'), st = () => U.store.get('qstats', {}), qs = [{ id: 'a', m: 'html' }, { id: 'b', m: 'css' }, { id: 'c', m: 'js' }];
      record('a', true, t0); ok('first right answer must not schedule', st().a.box === undefined && !due(qs, t0 + 9 * DAY).length);
      record('b', false, t0); ok('wrong answer: box 0, due in 1 day', st().b.box === 0 && st().b.due === t0 + DAY);
      ok('not due after 12 hours', due(qs, t0 + DAY / 2).length === 0); ok('due after 1 day', due(qs, t0 + DAY).map(q => q.id).join() === 'b');
      record('b', true, t0 + DAY); ok('right: box 1, +3 days', st().b.box === 1 && st().b.due === t0 + 4 * DAY);
      record('b', true, t0 + 4 * DAY); ok('right: box 2, +7 days', st().b.box === 2 && st().b.due === t0 + 11 * DAY);
      record('b', false, t0 + 11 * DAY); ok('wrong at box 2 goes back to box 0', st().b.box === 0);
      record('b', true, t0 + 12 * DAY); record('b', true, t0 + 15 * DAY); record('b', true, t0 + 22 * DAY);
      ok('graduates after the 1, 3 and 7 day steps', st().b.box === 3 && st().b.due === undefined && !due(qs, t0 + 99 * DAY).length);
      const x = st(); x.c = { c: 1, w: 2 }; U.store.set('qstats', x);
      ok('a question missed before this feature is due', due(qs, t0).map(q => q.id).join() === 'c');
      record('c', true, t0); ok('...and a right answer enters box 1', st().c.box === 1 && st().c.due === t0 + 3 * DAY);
      localStorage.removeItem('wdl:streak'); touch(t0); touch(t0 + 3600000); ok('streak counts a day once', U.store.get('streak').n === 1);
      touch(t0 + DAY); touch(t0 + 2 * DAY); ok('streak of three days', U.store.get('streak').n === 3);
      ok('streak is alive the day after', streak(t0 + 3 * DAY).n === 3 && !streak(t0 + 3 * DAY).today); ok('streak is over after a missed day', streak(t0 + 4 * DAY).n === 0);
      touch(t0 + 5 * DAY); ok('streak restarts, best kept', U.store.get('streak').n === 1 && U.store.get('streak').best === 3);
      const many = []; for (let i = 0; i < 30; i++) many.push({ id: 'q' + i, m: i % 3 ? 'css' : 'html' });
      const m1 = mix(many, new Set(['css']), 3, ['q1'], t0).map(q => q.id).join(), m2 = mix(many, new Set(['css']), 3, ['q1'], t0 + 3600000).map(q => q.id).join();
      ok('mix is stable within a day', m1 === m2); ok('mix uses finished modules and skips excluded ids', mix(many, new Set(['css']), 3, ['q1'], t0).every(q => q.m === 'css' && q.id !== 'q1'));
      const list = DRILLS.list.filter(d => ['events', 'css', 'forms'].includes(d.m));
      const hist = [{ drill: 'cascade', clean: false, date: t0 - 5 * DAY }, { drill: 'cascade', clean: false, date: t0 - 4 * DAY }];
      const w = weakDrill(list, hist, [], t0); ok('weakest drill = the one with unclean runs', w && w.drill.id === 'cascade' && w.why === 'weak');
      ok('a drill run today is not suggested again', weakDrill(list, hist.concat([{ drill: 'cascade', clean: false, date: t0 }]), [], t0).drill.id !== 'cascade');
      ok('paper misses point to the matching drill', weakDrill(list, [], [{ miss: ['cascade-winner'] }], t0).drill.id === 'cascade');
      U.store.set('done', { x: true }); const txt = exportData(), o = JSON.parse(txt);
      ok('export has only wdl: keys', o.app === APP && Object.keys(o.data).every(k => k.startsWith(PREFIX)));
      localStorage.removeItem('wdl:done'); ok('import restores the saved keys', importData(txt) >= 1 && U.store.get('done').x === true);
      let bad = 0; ['not json', '{}', '{"app":"x","data":{}}', JSON.stringify({ app: APP, data: { 'wdl:x': 'not json{' } }), JSON.stringify({ app: APP, data: { evil: '1' } })].forEach(z => { try { importData(z); } catch (e) { bad++; } });
      ok('files that are not progress exports are refused', bad === 5);
    } finally {
      for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX)) localStorage.removeItem(k); }
      Object.keys(keep).forEach(k => localStorage.setItem(k, keep[k]));
    }
  }
  return { selfTest, dayKey, touch, streak, record, due, mix, weakDrill, exportData, importData, STEPS, isDue };
})();
