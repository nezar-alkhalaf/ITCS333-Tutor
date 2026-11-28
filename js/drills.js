/* Drills (#drills): one pattern, written on paper in 3-5 minutes, then self-graded with a mini rubric.
   A drill's make() returns a paper question (see js/paper.js) built from the parts of js/paper-q3.js, so every drill
   comes with the same bilingual "Common mistake" notes. q.drill = the drill id; its results are kept in wdl:drills.
   Goal of a drill: finish under q.min minutes with zero mistakes (all rows ticked); the best such time is shown. */
const DRILLS = (() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const steps = hp => hp.steps.map((x, i) => '- **' + (i + 1) + '.** ' + x).join('\n');
  const DR = [
    /* 1. a submit handler from memory (list item, table row, running total) */
    { id: 'handler', n: 1, min: 5,
      title: { en: 'Submit handler from memory', ar: 'handler حق الـ submit من الذاكرة' },
      blurb: { en: 'A form on a given page: stop the reload, read and clean the input, check it, add an element, show a count or total, clear the input. The goal: under 5 minutes with zero mistakes.', ar: 'form على صفحة معطاة: وقّف الـ reload، واقرا الـ input ونظّفه، وشيّك عليه، وأضف عنصر، واعرض عدد أو مجموع، وامسح الـ input. الهدف: أقل من 5 دقايق بدون أي غلط.' },
      make(part) {
        const hp = part || pick(PAPER.HANDLERS.filter(h => h.submit));
        return {
          id: 'drill-handler-' + hp.id, drill: 'handler', title: 'Drill 1 · Submit handler', marks: 6, min: 5,
          text: hp.intro + ' Its HTML is given; you write the JavaScript in **script.js**.\n\n' + hp.lead + ':\n' + steps(hp),
          given: { lang: 'html', code: hp.page }, ref: hp.ref, tabs: ['js'], starter: { html: hp.page }, model: { js: hp.model },
          test: async (d, w) => ({ h: await hp.test(d, w) }), rubric: hp.rows
        };
      } },
    /* 4. an array / string function */
    { id: 'function', n: 4, min: 3,
      title: { en: 'Array and string function', ar: 'function على array و string' },
      blurb: { en: 'One function: return a new array or a value and never change the original. The goal: under 3 minutes with zero mistakes.', ar: 'function وحدة: ترجّع array جديد أو قيمة وما تغيّر الأصلي أبد. الهدف: أقل من 3 دقايق بدون أي غلط.' },
      make(part) {
        const fp = part || pick(PAPER.FN);
        return {
          id: 'drill-function-' + fp.id, drill: 'function', title: 'Drill 4 · ' + fp.name + '()', marks: 3, min: 3,
          text: fp.text, ref: fp.ref, tabs: ['js'], starter: {}, exports: [fp.name], model: { js: fp.model },
          test: async (d, w) => ({ f: fp.test(w) }), rubric: PAPER.wrapRows(fp.rows, src => PAPER.fnSplit(src, fp.name).fn)
        };
      } }
  ];
  /* every drill made from every part: the model answer passes every row, a blank answer passes none */
  async function selfTest(out) {
    const f = U.hiddenFrame();
    for (const dr of DR) {
      for (const part of dr.id === 'handler' ? PAPER.HANDLERS.filter(h => h.submit) : PAPER.FN) {
        const q = dr.make(part), sum = q.rubric.reduce((a, r) => a + r.pts, 0);
        if (sum !== q.marks) out.push('drill ' + q.id + ': rubric adds up to ' + sum + ', not ' + q.marks);
        q.rubric.forEach((r, i) => { ['d', 'ar', 'miss', 'missAr', 'skill'].forEach(k => { if (!r[k]) out.push('drill ' + q.id + ' row ' + i + ': no ' + k); }); });
        (await PAPER.check(q, q.model, f)).forEach((ok, i) => { if (!ok) out.push('drill ' + q.id + ' model fails row ' + i + ': ' + q.rubric[i].d); });
        (await PAPER.check(q, {}, f)).forEach((ok, i) => { if (ok) out.push('drill ' + q.id + ' blank passes row ' + i + ': ' + q.rubric[i].d); });
      }
    }
    f.remove();
  }
  return { list: DR, byId: id => DR.find(x => x.id === id), selfTest };
})();
