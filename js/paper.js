/* Paper Mode (#paper): exam questions shown like the printed paper, written by hand, then self-graded with a rubric.
   PAPER.QS: one entry per question.
   { id, m (module, for the track filter), kind ('web'), title, marks, min (suggested minutes),
     text (markdown, English like the real paper), picture?: { html, css, height } (drawn, not editable),
     given?: { lang, code }, ref?: [markdown], tabs (for "Type it to check"), starter: { html?, css?, js? },
     model: { html?, css?, js? },
     rubric: [{ pts, skill, d, ar, miss, missAr, t(doc, win, src) }] }
   d / ar: what earns the mark (EN / AR). miss / missAr: the common mistake for that mark (EN / AR).
   t(): an automatic check of the same mark, used to test the rubric (PAPER.selfTest) and by "Type it to check".
   Exam text, code and the picture stay in English; rubric and mistake notes are bilingual. */
const PAPER = (() => {
  /* a control counts as labelled when a label points to its id with for=, or wraps it */
  const labelled = (doc, el) => !!el && ((el.id && [...doc.querySelectorAll('label[for]')].some(l => l.getAttribute('for') === el.id)) || !!el.closest('label'));
  const txt = el => (el && el.textContent || '').replace(/\s+/g, ' ').trim();

  const QS = [];

  /* ---------- Q1 style: an HTML form from a picture (8 marks) ---------- */
  const clubModel = `<h2>Join the Robotics Club</h2>
<form action="join.php" method="post">
  <label for="fullname">Full name</label>
  <input type="text" id="fullname" name="fullname" required>

  <label for="email">UoB email</label>
  <input type="email" id="email" name="email" placeholder="2024xxxx@stu.uob.edu.bh" required>

  <p>Year of study</p>
  <input type="radio" id="y1" name="year" value="1">
  <label for="y1">First year</label>
  <input type="radio" id="y2" name="year" value="2">
  <label for="y2">Second year or above</label>

  <input type="checkbox" id="news" name="news" value="yes">
  <label for="news">Send me the club newsletter</label>

  <label for="team">Preferred team</label>
  <select id="team" name="team">
    <option value="build">Building</option>
    <option value="code">Programming</option>
    <option value="design">Design</option>
  </select>

  <button type="submit">Join now</button>
</form>`;
  QS.push({
    id: 'q1-club', m: 'forms', kind: 'web', title: 'Q1 · HTML form from a picture', marks: 8, min: 18,
    text: `The picture shows the sign-up form of a university club. Write the HTML for it (the body content only).

- A level-2 heading with the text shown.
- The form sends its data to **join.php** using **POST**.
- **Full name**: a text box that must be filled in.
- **UoB email**: an email box that must be filled in, showing the hint text from the picture.
- **Year of study**: two radio buttons, and only one of them can be chosen. Their values are **1** and **2**.
- A checkbox for the newsletter.
- **Preferred team**: a drop-down list with the three options shown.
- A submit button with the text shown.

Every control must have a label connected to it.`,
    /* the picture is drawn with its own layout HTML (rows), so the model answer stays plain */
    picture: { height: 340, html: `<h2>Join the Robotics Club</h2>
<div class="r"><label>Full name</label><input type="text"></div>
<div class="r"><label>UoB email</label><input type="email" placeholder="2024xxxx@stu.uob.edu.bh"></div>
<p>Year of study</p>
<div class="c"><input type="radio" name="y"> First year</div>
<div class="c"><input type="radio" name="y"> Second year or above</div>
<div class="c"><input type="checkbox"> Send me the club newsletter</div>
<div class="r"><label>Preferred team</label><select><option>Building</option><option>Programming</option><option>Design</option></select></div>
<button>Join now</button>`, css: `body { font: 15px/1.4 Arial, sans-serif; margin: 14px; color: #111; background: #fff; }
h2 { margin: 0 0 12px; font-size: 20px; }
.r { display: flex; align-items: center; gap: 10px; margin: 0 0 8px; }
.r label { font-weight: bold; flex: 0 0 118px; }
.r input, .r select { padding: 4px 6px; flex: 0 1 250px; min-width: 0; font: inherit; }
p { margin: 10px 0 4px; font-weight: bold; }
.c { margin: 0 0 6px; }
button { margin-top: 8px; padding: 6px 14px; font: inherit; }` },
    tabs: ['html'], starter: { html: '' }, model: { html: clubModel },
    rubric: [
      { pts: 1, skill: 'heading', d: 'A level-2 heading [[<h2>]] with the text "Join the Robotics Club", closed.', ar: 'عنوان [[<h2>]] فيه النص "Join the Robotics Club"، ومسكّر.',
        miss: 'Using [[<p><b>]] or [[<header>]] instead of a heading tag, or a different level (h1).', missAr: 'تستخدم [[<p><b>]] أو [[<header>]] بدل tag العنوان، أو مستوى ثاني مثل h1.',
        t: (d, w, s) => /join the robotics club/i.test(txt(d.querySelector('h2'))) && /<\/h2>/i.test(s.html) },
      { pts: 1, skill: 'form-action', d: '[[<form action="join.php" method="post">]], closed with [[</form>]].', ar: '[[<form action="join.php" method="post">]]، ويتسكّر بـ [[</form>]].',
        miss: 'Putting action or method on the button, writing [[method="send"]], or forgetting [[</form>]].', missAr: 'تحط الـ action أو الـ method على الزر، أو تكتب [[method="send"]]، أو تنسى [[</form>]].',
        t: (d, w, s) => { const f = d.querySelector('form'); return !!f && (f.getAttribute('action') || '').trim() === 'join.php' && (f.getAttribute('method') || '').toLowerCase() === 'post' && /<\/form>/i.test(s.html); } },
      { pts: 1, skill: 'label-for', d: 'Full name: [[<input type="text">]] with [[required]], and a [[<label for>]] that matches its id.', ar: 'الاسم: [[<input type="text">]] عليه [[required]]، و [[<label for>]] يطابق الـ id حقه.',
        miss: '[[<label id="fullname">]] instead of [[<label for="fullname">]]: for must equal the input\'s id.', missAr: 'تكتب [[<label id="fullname">]] بدل [[<label for="fullname">]]: الـ for لازم يساوي الـ id حق الـ input.',
        t: d => { const i = [...d.querySelectorAll('input')].find(x => x.type === 'text'); return !!i && i.required && labelled(d, i); } },
      { pts: 1, skill: 'email-input', d: 'UoB email: [[type="email"]] with [[required]], a [[placeholder]] and a connected label.', ar: 'الإيميل: [[type="email"]] عليه [[required]] و [[placeholder]] و label مربوط فيه.',
        miss: 'Using [[type="text"]] for the email, or writing the hint as [[value="…"]] (that is real text the user must delete).', missAr: 'تستخدم [[type="text"]] للإيميل، أو تكتب التلميح كـ [[value="…"]] (هذا نص حقيقي المستخدم لازم يمسحه).',
        t: d => { const i = d.querySelector('input[type=email]'); return !!i && i.required && !!(i.getAttribute('placeholder') || '').trim() && labelled(d, i); } },
      { pts: 1, skill: 'radio-group', d: 'A radio group: 2 radios with the **same** name, values 1 and 2, each with a label.', ar: 'مجموعة radio: زرّين بـ **نفس** الـ name، والقيم 1 و 2، وكل واحد له label.',
        miss: 'Only one radio, or radios with different names (then both can be chosen), or no value (the server receives "on").', missAr: 'radio واحد بس، أو أسماء مختلفة (فتقدر تختار الثنين)، أو بدون value (الـ server يستلم "on").',
        t: d => { const r = [...d.querySelectorAll('input[type=radio]')]; return r.length >= 2 && !!r[0].name && r.every(x => x.name === r[0].name && labelled(d, x)) && ['1', '2'].every(v => r.some(x => x.getAttribute('value') === v)); } },
      { pts: 1, skill: 'checkbox', d: 'A [[<input type="checkbox">]] for the newsletter, with a label.', ar: '[[<input type="checkbox">]] حق النشرة، وله label.',
        miss: 'Writing [[type="check"]] or a [[<checkbox>]] tag: a checkbox is an input.', missAr: 'تكتب [[type="check"]] أو tag اسمه [[<checkbox>]]: الـ checkbox هو input.',
        t: d => { const c = d.querySelector('input[type=checkbox]'); return !!c && labelled(d, c); } },
      { pts: 1, skill: 'select', d: 'Preferred team: a labelled [[<select>]] with 3 [[<option>]]s.', ar: 'الفريق: [[<select>]] له label وفيه 3 [[<option>]].',
        miss: '[[<input type="drop">]] or [[type="select"]]: a drop-down is the [[<select>]] element with [[<option>]] children.', missAr: 'تكتب [[<input type="drop">]] أو [[type="select"]]: القائمة المنسدلة هي عنصر [[<select>]] وداخله [[<option>]].',
        t: d => { const s = d.querySelector('select'); return !!s && s.querySelectorAll('option').length === 3 && labelled(d, s); } },
      { pts: 1, skill: 'submit', d: 'A submit button with [[type="submit"]] written and the text "Join now".', ar: 'زر submit مكتوب فيه [[type="submit"]] والنص "Join now".',
        miss: '[[type="button"]] does not submit the form; [[<input type="submit">]] needs [[value="Join now"]] for its text.', missAr: 'الـ [[type="button"]] ما يرسل الـ form، والـ [[<input type="submit">]] نصه يكون في [[value="Join now"]].',
        t: d => [...d.querySelectorAll('button, input')].some(b => (b.getAttribute('type') || '').toLowerCase() === 'submit' && /join now/i.test(b.tagName === 'INPUT' ? b.value : txt(b))) }
    ]
  });

  /* run the rubric's automatic checks on a typed answer (web questions) */
  async function check(q, values, frame) {
    const v = Object.assign({ html: '', css: '', js: '' }, q.starter, values);
    await U.run(v, frame, null, '');
    const d = frame.contentDocument, w = frame.contentWindow;
    return q.rubric.map(r => { let ok = false; try { ok = !!r.t(d, w, v); } catch (e) { ok = false; } return ok; });
  }

  /* every question: rows add up to the marks, the model passes every row, a blank answer passes none */
  async function selfTest(out) {
    const f = U.hiddenFrame();
    for (const q of QS) {
      const sum = q.rubric.reduce((a, r) => a + r.pts, 0);
      if (sum !== q.marks) out.push('paper ' + q.id + ': rubric adds up to ' + sum + ', not ' + q.marks);
      q.rubric.forEach((r, i) => { ['d', 'ar', 'miss', 'missAr', 'skill'].forEach(k => { if (!r[k]) out.push('paper ' + q.id + ' row ' + i + ': no ' + k); }); });
      const m = await check(q, q.model, f);
      m.forEach((ok, i) => { if (!ok) out.push('paper ' + q.id + ' model fails row ' + i + ': ' + q.rubric[i].d); });
      const b = await check(q, {}, f);
      b.forEach((ok, i) => { if (ok) out.push('paper ' + q.id + ' blank passes row ' + i + ': ' + q.rubric[i].d); });
    }
    f.remove();
  }

  return { QS, check, selfTest };
})();
