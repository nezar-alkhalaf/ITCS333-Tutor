/* Paper Mode (#paper): exam questions shown like the printed paper, written by hand, then self-graded with a rubric.
   PAPER.QS: one entry per question.
   { id, slot ('q1' | 'q2' | 'q3': the real-format mock takes one question per slot), m (module, for the track filter),
     kind ('web'), title, marks, min (suggested minutes),
     text (markdown, English like the real paper), picture?: { html, css, height } (drawn, not editable),
     given?: { lang, code }, ref?: [markdown], tabs (for "Type it to check"), starter: { html?, css?, js? },
     model: { html?, css?, js? },
     exports?: [names the typed answer defines, for t()], test?: async (doc, win) => r (runs once, r goes to t()),
     modelView?: [{lang, code}] (what to show as the model answer instead of the tabs), modelNote?: {en, ar},
     rubric: [{ pts, skill, d, ar, miss, missAr, t(doc, win, src, r), fact?, answer? }] }
   A row without t() is about a written answer: it is self-graded only. Its fact(doc, win) is run on the model
   answer by selfTest to prove the answer is true (for example the colour that wins a cascade).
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
    id: 'q1-club', slot: 'q1', m: 'forms', kind: 'web', title: 'Q1 · HTML form from a picture', marks: 8, min: 18,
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

  /* ---------- Q2 style: CSS from a given page, with a reference box (8 marks) ---------- */
  const eventsPage = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Campus Events</title>
  <style>
    .card h3   { color: teal; }
    .events h3 { color: orange; }
    article h3 { color: purple; }
  </style>
</head>
<body>
  <h1>Campus Events</h1>
  <section class="events">
    <article class="card" id="top-event">
      <h3>Robotics Night</h3>
      <p>Friday, 7 PM. Bring a laptop.</p>
    </article>
    <article class="card">
      <h3>Photo Walk</h3>
      <p>Saturday, 9 AM. Meet at the gate.</p>
    </article>
  </section>
  <table>
    <thead>
      <tr><th>Day</th><th>Event</th></tr>
    </thead>
    <tbody>
      <tr><td>Fri</td><td>Robotics Night</td></tr>
      <tr><td>Sat</td><td>Photo Walk</td></tr>
      <tr><td>Sun</td><td>Open Mic</td></tr>
      <tr><td>Mon</td><td>Chess Club</td></tr>
    </tbody>
  </table>
  <p class="note">The list is updated every week.</p>
</body>
</html>`;
  const eventsModelHtml = eventsPage.replace('  <title>Campus Events</title>\n', '  <title>Campus Events</title>\n  <link rel="stylesheet" href="styles.css">\n');
  const eventsModelCss = `body {
  font-family: Georgia, serif;
}

.card {
  background-color: #f4f1e8;
  padding: 12px;
  border: 1px solid #999;
}

.card p {
  font-style: italic;
}

tbody tr:nth-child(even) {
  background-color: #e8eefc;
}

tbody tr:hover {
  background-color: #ffe9a8;
}

#top-event h3 {
  color: crimson;
}`;
  /* the background a :hover rule gives to el (no mouse needed: the selector minus :hover is matched) */
  const hoverBg = (d, el) => {
    let bg = '';
    for (const sh of d.styleSheets) {
      let rules; try { rules = sh.cssRules; } catch (e) { continue; }
      for (const r of rules) {
        if (!r.selectorText || !/:hover/.test(r.selectorText)) continue;
        r.selectorText.split(',').forEach(sel => {
          if (!/:hover/.test(sel)) return;
          try { if (el.matches(sel.replace(/:hover/g, '').trim() || '*')) bg = r.style.backgroundColor || bg; } catch (e) { /* selector the browser cannot match */ }
        });
      }
    }
    return bg;
  };
  QS.push({
    id: 'q2-events', slot: 'q2', m: 'css', kind: 'web', title: 'Q2 · CSS from a given page', marks: 8, min: 18,
    text: `The page below shows the events of a student club. Its HTML is given; you write the CSS.

**(a)** In your stylesheet, write four rules (4 marks):
1. The whole page uses the font **Georgia**, with **serif** as the backup.
2. Every card has the background colour **#f4f1e8**, **12px** of padding on all four sides, and a **1px solid** border of colour **#999**.
3. Only the paragraphs **inside the cards** are in italic.
4. In the table body, the **even** rows have the background colour **#e8eefc**, and any row of the table body turns **#ffe9a8** when the mouse is over it.

**(b)** Write the line that connects your stylesheet **styles.css** to the page, and say where in the page it goes (2 marks).

**(c)** The page already contains the three rules in its [[<style>]] block (2 marks):
- (i) Which colour does the heading **Photo Walk** get? Write the colour and the reason.
- (ii) Write **one** rule that makes only the heading **Robotics Night** crimson. Apart from the link line of (b), do not change the HTML, and do not delete or change the three rules.`,
    given: { lang: 'html', code: eventsPage },
    ref: ['**Properties:** [[font-family]] · [[background-color]] · [[color]] · [[padding]] · [[border]] · [[font-style]]', '**Selectors:** [[:nth-child()]] · [[:hover]] · descendant (space) · [[.class]] · [[#id]]', '**Tag:** [[<link>]]'],
    tabs: ['css', 'html'], starter: { html: eventsPage }, model: { css: eventsModelCss, html: eventsModelHtml },
    modelView: [{ lang: 'css', code: eventsModelCss }, { lang: 'html', code: '<!-- (b) inside <head> -->\n<link rel="stylesheet" href="styles.css">' }],
    modelNote: { en: '**(c)(i)** The heading Photo Walk is **orange**. Both [[.card h3]] and [[.events h3]] match and both score (0,1,1); [[article h3]] scores only (0,0,2). On a tie the later rule wins, so [[.events h3]] → orange.', ar: '**(c)(i)** عنوان Photo Walk يطلع **orange**. الـ [[.card h3]] والـ [[.events h3]] الثنتين ينطبقون ودرجتهم (0,1,1)، والـ [[article h3]] درجته (0,0,2) بس. وإذا تعادلوا يفوز اللي مكتوب بعد، فـ [[.events h3]] ← orange.' },
    rubric: [
      { pts: 1, skill: 'body-font', d: 'A rule for the whole page ([[body]]) with [[font-family: Georgia, serif;]].', ar: 'rule للصفحة كلها ([[body]]) فيها [[font-family: Georgia, serif;]].',
        miss: 'Setting the font on one element or class only (for example [[p]]): the headings and the table keep the old font. Write it on [[body]].', missAr: 'تحط الـ font على عنصر أو class واحد بس (مثلًا [[p]]): العناوين والجدول يبقون بالخط القديم. اكتبها على [[body]].',
        t: (d, w, s) => /(^|[}\s,])(body|html|\*)\s*(,[^{]*)?\{[^}]*font(-family)?\s*:[^;}]*georgia/i.test(s.css) },
      { pts: 1, skill: 'card-box', d: '[[.card]] with [[background-color: #f4f1e8;]], [[padding: 12px;]] and [[border: 1px solid #999;]] (all three).', ar: '[[.card]] فيها [[background-color: #f4f1e8;]] و [[padding: 12px;]] و [[border: 1px solid #999;]] (الثلاثة).',
        miss: '[[border: 1px #999;]] draws no border: the style word [[solid]] is missing. Or [[padding: 12px, 12px;]] with a comma.', missAr: 'الـ [[border: 1px #999;]] ما يرسم border: ناقص كلمة الـ style وهي [[solid]]. أو [[padding: 12px, 12px;]] بفاصلة.',
        t: (d, w) => [...d.querySelectorAll('.card')].length === 2 && [...d.querySelectorAll('.card')].every(c => { const x = w.getComputedStyle(c); return x.backgroundColor === 'rgb(244, 241, 232)' && ['Top', 'Right', 'Bottom', 'Left'].every(k => x['padding' + k] === '12px') && x.borderTopWidth === '1px' && x.borderTopStyle === 'solid' && x.borderTopColor === 'rgb(153, 153, 153)'; }) },
      { pts: 1, skill: 'descendant-selector', d: '[[.card p { font-style: italic; }]]: only the paragraphs inside cards.', ar: '[[.card p { font-style: italic; }]]: الـ paragraphs اللي داخل الـ cards بس.',
        miss: '[[p { font-style: italic; }]] also changes the paragraph under the table. The space in [[.card p]] means "a p inside a .card". And the property is [[font-style]], not [[font-italic]].', missAr: 'الـ [[p { font-style: italic; }]] يغيّر الـ paragraph اللي تحت الجدول بعد. والمسافة في [[.card p]] تعني "p داخل .card". والـ property اسمها [[font-style]] مو [[font-italic]].',
        t: (d, w) => [...d.querySelectorAll('.card p')].length === 2 && [...d.querySelectorAll('.card p')].every(x => w.getComputedStyle(x).fontStyle === 'italic') && w.getComputedStyle(d.querySelector('p.note')).fontStyle !== 'italic' && w.getComputedStyle(d.querySelector('.card h3')).fontStyle !== 'italic' },
      { pts: 0.5, skill: 'nth-child', d: '[[tbody tr:nth-child(even)]] with [[background-color: #e8eefc;]].', ar: '[[tbody tr:nth-child(even)]] فيها [[background-color: #e8eefc;]].',
        miss: '[[nth-child]] is a pseudo-class written after the selector with a colon: [[tr:nth-child(even)]]. It is not a property, and not [[tr.nth-child]].', missAr: 'الـ [[nth-child]] هي pseudo-class تنكتب بعد الـ selector بنقطتين: [[tr:nth-child(even)]]. مو property، ومو [[tr.nth-child]].',
        t: (d, w) => { const r = [...d.querySelectorAll('tbody tr')]; return r.length === 4 && [1, 3].every(i => w.getComputedStyle(r[i]).backgroundColor === 'rgb(232, 238, 252)') && [0, 2].every(i => w.getComputedStyle(r[i]).backgroundColor !== 'rgb(232, 238, 252)'); } },
      { pts: 0.5, skill: 'hover', d: '[[tbody tr:hover]] with [[background-color: #ffe9a8;]].', ar: '[[tbody tr:hover]] فيها [[background-color: #ffe9a8;]].',
        miss: '[[:hover]] needs the colon and goes on the row, not on the table: [[table:hover]] would colour the whole table, and [[tr:hover]] would also colour the header row.', missAr: 'الـ [[:hover]] يبي النقطتين وينحط على الصف، مو على الجدول: [[table:hover]] يلوّن الجدول كله، و [[tr:hover]] يلوّن صف العناوين بعد.',
        t: d => { const rows = [...d.querySelectorAll('tbody tr')]; return rows.length === 4 && rows.every(r => hoverBg(d, r) === 'rgb(255, 233, 168)') && hoverBg(d, d.querySelector('thead tr')) !== 'rgb(255, 233, 168)'; } },
      { pts: 1, skill: 'link-tag', d: '[[<link rel="stylesheet" href="styles.css">]]: both [[rel]] and [[href]].', ar: '[[<link rel="stylesheet" href="styles.css">]]: الـ [[rel]] والـ [[href]] الثنتين.',
        miss: '[[<link src="styles.css">]] (link uses [[href]]), a missing [[rel="stylesheet"]], or [[<style src="…">]].', missAr: '[[<link src="styles.css">]] (الـ link يستخدم [[href]])، أو ناقص [[rel="stylesheet"]]، أو [[<style src="…">]].',
        t: (d, w, s) => /<link(?=[^>]*rel\s*=\s*["']stylesheet["'])(?=[^>]*href\s*=\s*["']styles\.css["'])[^>]*>/i.test(s.html) },
      { pts: 1, skill: 'link-in-head', d: 'The link goes inside [[<head>]], between [[<head>]] and [[</head>]].', ar: 'الـ link ينحط داخل [[<head>]]، بين [[<head>]] و [[</head>]].',
        miss: 'Putting the link in the [[<body>]] or after [[</html>]]. Stylesheets are connected in the head.', missAr: 'تحط الـ link في الـ [[<body>]] أو بعد [[</html>]]. الـ stylesheets تتربط في الـ head.',
        t: (d, w, s) => /<link(?=[^>]*stylesheet)[^>]*>/i.test(s.html) && srcBetween(s.html, /<link(?=[^>]*stylesheet)/i, ...IN_HEAD) },
      { pts: 1, skill: 'cascade-winner', d: '(c)(i) The answer is **orange**, with the reason: a tie of (0,1,1) between [[.card h3]] and [[.events h3]], and the later rule wins.', ar: '(c)(i) الجواب **orange**، مع السبب: تعادل (0,1,1) بين [[.card h3]] و [[.events h3]]، واللي مكتوب بعد يفوز.',
        miss: 'Answering purple because [[article h3]] "is the most specific": it has two element names (0,0,2), but one class beats any number of elements. Or answering teal because it is first.', missAr: 'تجاوب purple لأن [[article h3]] "الأقوى": عنده اسمين elements (0,0,2)، بس class واحد يغلب أي عدد elements. أو تجاوب teal لأنه الأول.',
        answer: 'orange', fact: (d, w) => w.getComputedStyle(d.querySelectorAll('.card h3')[1]).color === 'rgb(255, 165, 0)' },
      { pts: 1, skill: 'id-selector', d: '(c)(ii) One rule with the id, such as [[#top-event h3 { color: crimson; }]]; no [[!important]], no edit to the HTML.', ar: '(c)(ii) rule واحدة فيها الـ id، مثل [[#top-event h3 { color: crimson; }]]؛ بدون [[!important]] وبدون تعديل على الـ HTML.',
        miss: '[[#top-event { color: crimson; }]] does nothing to the heading: the heading has its own colour rules, which beat an inherited colour. Name the [[h3]] too. A class rule or [[article h3]] would hit both cards.', missAr: 'الـ [[#top-event { color: crimson; }]] ما يغيّر العنوان: العنوان له rules ألوان حقته وهي تغلب اللون الموروث. اكتب الـ [[h3]] بعد. والـ class أو [[article h3]] يضربون الـ cards الثنتين.',
        t: (d, w, s) => { const h = [...d.querySelectorAll('.card h3')]; return h.length === 2 && w.getComputedStyle(h[0]).color === 'rgb(220, 20, 60)' && w.getComputedStyle(h[1]).color === 'rgb(255, 165, 0)' && !/!important/.test(s.css) && !/style\s*=/.test(s.html) && /\.card\s+h3\s*\{\s*color:\s*teal/.test(s.html) && /article\s+h3\s*\{\s*color:\s*purple/.test(s.html); } }
    ]
  });

  /* ---------- Q3 style: JavaScript, a function and a submit handler (9 marks) ---------- */
  const taskPage = `<form id="taskForm">
  <label for="taskInput">New task</label>
  <input type="text" id="taskInput">
  <button type="submit">Add</button>
</form>
<ul id="taskList"></ul>
<p id="taskCount">Tasks: 0</p>
<script src="script.js"></script>`;
  const taskModelJs = `function capitalizeAll(words) {
  const result = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    result.push(w.slice(0, 1).toUpperCase() + w.slice(1));
  }
  return result;
}

const form = document.getElementById('taskForm');
const input = document.getElementById('taskInput');
const list = document.getElementById('taskList');
const count = document.getElementById('taskCount');

form.addEventListener('submit', function (event) {
  event.preventDefault();
  const text = input.value.trim();
  if (text === '') {
    return;
  }
  const li = document.createElement('li');
  li.textContent = text;
  list.appendChild(li);
  count.textContent = 'Tasks: ' + list.children.length;
  input.value = '';
});`;
  QS.push({
    id: 'q3-tasks', slot: 'q3', m: 'events', kind: 'web', title: 'Q3 · JavaScript', marks: 9, min: 24,
    text: `The page below is a to-do list. Its HTML is given; you write the JavaScript in **script.js**.

**(a)** Write a function named **capitalizeAll** that receives an array of lower-case words, for example [[["ali", "sara"]]], and **returns a new array** in which every word starts with a capital letter: [[["Ali", "Sara"]]]. The original array must **not** change. (3 marks)

**(b)** When the form is **submitted** (6 marks):
1. Stop the browser from reloading the page.
2. Read the text of the input and remove the spaces at both ends.
3. If no text is left, do nothing more.
4. Otherwise add a new [[<li>]] with that text to the list.
5. Show the number of tasks in the paragraph, as [[Tasks: 2]]. Take the number from the list itself; do not keep a separate counter.
6. Clear the input.`,
    given: { lang: 'html', code: taskPage },
    ref: ['**Methods:** [[document.getElementById]] · [[addEventListener]] · [[preventDefault]] · [[createElement]] · [[appendChild]]', '**Properties:** [[.value]] · [[.textContent]] · [[.children]] · [[.length]]', '**Strings and arrays:** [[trim]] · [[slice]] · [[toUpperCase]] · [[push]]'],
    tabs: ['js'], starter: { html: taskPage }, exports: ['capitalizeAll'], model: { js: taskModelJs },
    test: async (d, w) => {
      const r = {}, form = d.getElementById('taskForm'), input = d.getElementById('taskInput'), list = d.getElementById('taskList');
      const errs = []; w.addEventListener('error', e => errs.push(e.message));
      const submit = v => { input.value = v; w.__subs.length = 0; form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); return w.__subs[0]; };
      r.prev1 = submit('  Buy milk  '); r.threw1 = errs.length > 0;
      r.n1 = list.children.length; r.text1 = list.children[0] ? list.children[0].textContent : null; r.tag1 = list.children[0] ? list.children[0].tagName : null;
      r.inputAfter = input.value; r.count1 = d.getElementById('taskCount').textContent.trim();
      r.prevEmpty = submit(''); r.nEmpty = list.children.length;
      submit('Call Sara'); r.n3 = list.children.length; r.count3 = d.getElementById('taskCount').textContent.trim();
      try { const f = w.__exp.capitalizeAll, arr = ['ali', 'sara', 'omar'], copy = arr.slice(), res = f(arr); r.fnRes = res; r.fnOk = JSON.stringify(res) === JSON.stringify(['Ali', 'Sara', 'Omar']); r.fnSame = res === arr; r.fnKept = JSON.stringify(arr) === JSON.stringify(copy); } catch (e) { r.fnErr = e.message; }
      return r;
    },
    rubric: [
      { pts: 0.5, skill: 'new-array', d: '(a) Makes a **new** array and leaves the original unchanged: [[const result = [];]] (or [[map]]).', ar: '(a) يسوي array **جديد** ويخلي الأصلي ما يتغيّر: [[const result = [];]] (أو [[map]]).',
        miss: 'Changing the original in place ([[words[i] = …]]) and returning it. The question says the original must not change.', missAr: 'تغيّر الـ array الأصلي مباشرة ([[words[i] = …]]) وترجّعه. السؤال يقول الأصلي ما يتغيّر.',
        t: (d, w, s, r) => (/(const|let|var)\s+\w+\s*=\s*\[\s*\]/.test(s.js) || /\.map\s*\(/.test(s.js)) && r.fnSame !== true && r.fnKept !== false },
      { pts: 0.5, skill: 'loop', d: '(a) A loop over the words: [[for]], [[for…of]], [[forEach]] or [[map]].', ar: '(a) loop على الكلمات: [[for]] أو [[for…of]] أو [[forEach]] أو [[map]].',
        miss: 'Calling [[toUpperCase()]] on the array itself: it is a string method, so you need a loop (or [[map]]) to reach each word.', missAr: 'تنادي [[toUpperCase()]] على الـ array نفسه: هذي method حق الـ string، فتحتاج loop (أو [[map]]) توصل فيه لكل كلمة.',
        t: (d, w, s) => /\b(for|while)\b|\.forEach\s*\(|\.map\s*\(/.test(s.js) },
      { pts: 0.5, skill: 'capitalize-first', d: '(a) The first letter becomes a capital: [[w.slice(0, 1).toUpperCase()]].', ar: '(a) أول حرف يصير كابيتال: [[w.slice(0, 1).toUpperCase()]].',
        miss: '[[word.toUpperCase()]] on the whole word gives "ALI". Take only the first letter with [[slice(0, 1)]] (or [[[0]]]).', missAr: 'الـ [[word.toUpperCase()]] على الكلمة كلها يعطي "ALI". خذ أول حرف بس بـ [[slice(0, 1)]] (أو [[[0]]]).',
        t: (d, w, s, r) => /(slice|substring|substr)\s*\(\s*0\s*,\s*1\s*\)\s*\.toUpperCase\s*\(|\[\s*0\s*\]\s*\.toUpperCase\s*\(|charAt\s*\(\s*0\s*\)\s*\.toUpperCase\s*\(/.test(s.js) || r.fnOk === true },
      { pts: 0.5, skill: 'capitalize-rest', d: '(a) The rest of the word is kept: [[+ w.slice(1)]].', ar: '(a) باقي الكلمة يبقى: [[+ w.slice(1)]].',
        miss: 'Writing only [[w.slice(0, 1).toUpperCase()]] and forgetting [[+ w.slice(1)]]: the result is "A", the rest of the word is lost.', missAr: 'تكتب [[w.slice(0, 1).toUpperCase()]] بس وتنسى [[+ w.slice(1)]]: النتيجة "A" وباقي الكلمة يضيع.',
        t: (d, w, s, r) => /(slice|substring|substr)\s*\(\s*1\s*\)/.test(s.js) || r.fnOk === true },
      { pts: 0.5, skill: 'push', d: '(a) Each new word is added to the new array: [[result.push(…)]] (or [[map]]).', ar: '(a) كل كلمة جديدة تنضاف للـ array الجديد: [[result.push(…)]] (أو [[map]]).',
        miss: 'Computing the capitalised word but never pushing it anywhere: the value is thrown away and the new array stays empty.', missAr: 'تحسب الكلمة بالكابيتال بس ما تسوي لها push في أي مكان: القيمة تروح والـ array الجديد يبقى فاضي.',
        t: (d, w, s) => /\.push\s*\(|\.map\s*\(/.test(s.js) },
      { pts: 0.5, skill: 'return-array', d: '(a) The function **returns** the new array, after the loop: [[return result;]].', ar: '(a) الـ function **ترجّع** الـ array الجديد، بعد الـ loop: [[return result;]].',
        miss: '[[return]] inside the loop (it stops after the first word), or no [[return]] at all: the function gives [[undefined]].', missAr: 'الـ [[return]] داخل الـ loop (يوقف بعد أول كلمة)، أو ما في [[return]] أبد: الـ function ترجّع [[undefined]].',
        t: (d, w, s, r) => Array.isArray(r.fnRes) && (r.fnRes.length === 3 || (r.fnRes.length === 0 && !/\.push\s*\(|\.map\s*\(/.test(s.js))) },
      { pts: 1, skill: 'submit-listener', d: '(b) A **submit** listener on the form with an event parameter: [[form.addEventListener(\'submit\', function (event) {]].', ar: '(b) listener حق الـ **submit** على الـ form وفيه parameter للـ event: [[form.addEventListener(\'submit\', function (event) {]].',
        miss: 'Listening for [[click]] on the button (the Enter key is missed), or leaving out the parameter: [[function () { event.preventDefault(); }]] works only by accident and loses the mark.', missAr: 'تسمع الـ [[click]] على الزر (ضغطة Enter تفوتك)، أو تنسى الـ parameter: [[function () { event.preventDefault(); }]] يشتغل بالصدفة بس وتخسر الدرجة.',
        t: (d, w, s, r) => /addEventListener\(\s*['"]submit['"]\s*,\s*(function\s*\w*\s*\(\s*\w+|\(?\s*\w+\s*\)?\s*=>)/.test(s.js) },
      { pts: 1, skill: 'prevent-default', d: '(b) [[event.preventDefault();]], with the brackets, so the page does not reload.', ar: '(b) [[event.preventDefault();]]، مع الأقواس، عشان الصفحة ما تسوي reload.',
        miss: '[[event.preventDefault]] without [[()]] does nothing: the page reloads and the list disappears.', missAr: 'الـ [[event.preventDefault]] بدون [[()]] ما يسوي شي: الصفحة تسوي reload والقائمة تروح.',
        t: (d, w, s) => /\.preventDefault\s*\(\s*\)/.test(s.js) },
      { pts: 1, skill: 'trim', d: '(b) Reads [[input.value]] and cleans it with [[.trim()]]: "  Buy milk  " becomes "Buy milk".', ar: '(b) يقرا [[input.value]] وينظّفه بـ [[.trim()]]: "  Buy milk  " تصير "Buy milk".',
        miss: 'Using [[input.value]] without [[trim()]] (a spaces-only text counts as a task), or [[input.value()]] with brackets: value is a property.', missAr: 'تستخدم [[input.value]] بدون [[trim()]] (نص كله مسافات ينحسب مهمة)، أو [[input.value()]] بأقواس: الـ value property.',
        t: (d, w, s, r) => /\.value\b/.test(s.js) && /\.trim\s*\(/.test(s.js) && (r.n1 === 0 || r.text1 === 'Buy milk') },
      { pts: 1, skill: 'empty-check', d: '(b) If the text is empty the handler stops with [[return]]: no [[<li>]] is added for "   ".', ar: '(b) إذا النص فاضي الـ handler يوقف بـ [[return]]: ما ينضاف [[<li>]] لـ "   ".',
        miss: '[[if (text = \'\')]] with one [[=]] assigns instead of comparing. Testing the input element instead of its text, or no [[return]], still adds an empty [[<li>]].', missAr: 'الـ [[if (text = \'\')]] بعلامة [[=]] وحدة تسوي assign مو مقارنة. أو تفحص الـ input نفسه بدل النص، أو ما في [[return]]، فينضاف [[<li>]] فاضي.',
        t: (d, w, s, r) => /\bif\s*\(/.test(s.js) && (r.n1 === 1 ? r.nEmpty === 1 : /\bif\s*\([^)]*(===?|!)[^)]*\)\s*\{?\s*return\b/.test(s.js)) },
      { pts: 1, skill: 'create-li', d: '(b) A new [[<li>]] with [[createElement(\'li\')]], its [[textContent]] set, and [[appendChild]] to the list.', ar: '(b) [[<li>]] جديد بـ [[createElement(\'li\')]]، وتحط النص في [[textContent]]، وتسوي [[appendChild]] للقائمة.',
        miss: '[[createElement(\'<li>\')]] with angle brackets, or creating the [[<li>]] and never calling [[appendChild]]: nothing shows on the page.', missAr: 'الـ [[createElement(\'<li>\')]] بأقواس الـ tag، أو تسوي الـ [[<li>]] وما تنادي [[appendChild]]: ما يطلع شي في الصفحة.',
        t: (d, w, s, r) => /createElement\(\s*['"]li['"]\s*\)/.test(s.js) && /\.textContent\s*=/.test(s.js) && /appendChild\s*\(|\.append\s*\(/.test(s.js) && (r.n1 === 0 || (r.tag1 === 'LI' && /buy milk/i.test(r.text1))) },
      { pts: 0.5, skill: 'count-children', d: '(b) The count comes from the list: [[\'Tasks: \' + list.children.length]] ("Tasks: 2" after two tasks).', ar: '(b) العدد يجي من القائمة نفسها: [[\'Tasks: \' + list.children.length]] ("Tasks: 2" بعد مهمتين).',
        miss: 'Keeping your own counter that goes out of step, or [[list.children.length()]] with brackets: length is a property.', missAr: 'تحط counter خاص فيك يطلع غلط مع الوقت، أو [[list.children.length()]] بأقواس: الـ length property.',
        t: (d, w, s, r) => /children\.length\b(?!\s*\()|childElementCount|querySelectorAll\([^)]*\)\.length\b(?!\s*\()|getElementsByTagName\([^)]*\)\.length\b(?!\s*\()/.test(s.js) && (r.n1 === 0 || (r.count1 === 'Tasks: ' + r.n1 && r.count3 === 'Tasks: ' + r.n3)) },
      { pts: 0.5, skill: 'clear-input', d: '(b) The input is cleared after adding: [[input.value = \'\';]].', ar: '(b) الـ input ينمسح بعد الإضافة: [[input.value = \'\';]].',
        miss: 'Clearing it before reading the text (the text is gone), or [[input.textContent = \'\']]: the text of an input is its [[value]].', missAr: 'تمسحه قبل ما تقرا النص (النص يروح)، أو [[input.textContent = \'\']]: نص الـ input هو الـ [[value]].',
        t: (d, w, s, r) => /\.value\s*=\s*(''|"")/.test(s.js) && (r.inputAfter === '' || r.threw1 === true || r.n1 === 0) }
    ]
  });

  /* run the rubric's automatic checks on a typed answer; a row without t() (a written answer) gives null */
  async function check(q, values, frame) {
    if (q.checkFn) return q.checkFn(values, frame);
    if (q.php) {
      const code = values.php !== undefined ? values.php : (q.starter.php || '');
      let rs = null;
      try { rs = await PHPRUN.play(code, q.requests || [{}], { db: q.db, files: q.files }); rs.forEach(x => { x.doc = new DOMParser().parseFromString(x.html, 'text/html'); }); } catch (e) { rs = null; }
      return q.rubric.map(row => { let ok = false; try { ok = !!rs && !!row.t(rs, code); } catch (e) { ok = false; } return ok; });
    }
    const v = Object.assign({ html: '', css: '', js: '' }, q.starter, values);
    const extra = 'window.__exp={};' + (q.exports || []).map(n => 'try{window.__exp[' + JSON.stringify(n) + ']=' + n + '}catch(e){}').join(';');
    await U.run(v, frame, null, extra);
    const d = frame.contentDocument, w = frame.contentWindow;
    let r = {};
    if (q.test) { try { r = await q.test(d, w) || {}; } catch (e) { r = { err: e.message }; } }
    return q.rubric.map(row => { if (!row.t) return null; let ok = false; try { ok = !!row.t(d, w, v, r); } catch (e) { ok = false; } return ok; });
  }

  /* every question: rows add up to the marks, the model passes every row (and every written answer is true),
     a blank answer passes none, and every slot of the real-format mock has a question */
  async function selfTest(out) {
    const f = U.hiddenFrame();
    ['q1', 'q2', 'q3'].forEach(sl => { if (!QS.some(q => q.slot === sl)) out.push('paper: no question for slot ' + sl); });
    if (QS.filter(q => q.slot).length && ['q1', 'q2', 'q3'].reduce((a, sl) => a + QS.find(q => q.slot === sl).marks, 0) !== 25) out.push('paper: the real-format mock does not add up to 25 marks');
    for (const q of QS) {
      const sum = q.rubric.reduce((a, r) => a + r.pts, 0);
      if (sum !== q.marks) out.push('paper ' + q.id + ': rubric adds up to ' + sum + ', not ' + q.marks);
      q.rubric.forEach((r, i) => { ['d', 'ar', 'miss', 'missAr', 'skill'].forEach(k => { if (!r[k]) out.push('paper ' + q.id + ' row ' + i + ': no ' + k); }); });
      const m = await check(q, q.model, f);
      m.forEach((ok, i) => { if (ok === false) out.push('paper ' + q.id + ' model fails row ' + i + ': ' + q.rubric[i].d); });
      q.rubric.forEach((r, i) => {
        if (r.t) return;
        if (!r.fact || !r.answer) { out.push('paper ' + q.id + ' row ' + i + ': a written-answer row needs fact and answer'); return; }
        let ok = false; try { ok = !!r.fact(f.contentDocument, f.contentWindow); } catch (e) { ok = false; }
        if (!ok) out.push('paper ' + q.id + ' row ' + i + ': the model answer is not true in the browser: ' + r.answer);
        if (!q.modelNote || !q.modelNote.en.toLowerCase().includes(r.answer)) out.push('paper ' + q.id + ' row ' + i + ': modelNote does not say ' + r.answer);
      });
      const b = await check(q, {}, f);
      b.forEach((ok, i) => { if (ok === true) out.push('paper ' + q.id + ' blank passes row ' + i + ': ' + q.rubric[i].d); });
    }
    f.remove();
  }

  /* "Try it on paper": the coding challenge of a lesson as a paper question. The task, the given code (any non-empty
     starter code is part of the task) and the model answer are the challenge's own; each of its checks is one mark.
     No hints. Typed mode runs the same checks as the lesson. */
  const noComments = c => (c || '').replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/.*$/gm, '').trim();
  function fromLesson(L) {
    const ch = L.challenge, st = ch.starter || {}, n = ch.checks.length;
    return {
      id: 'lesson-' + L.id, lesson: L.id, title: L.title, marks: n, min: Math.min(20, Math.max(5, Math.round(n * 2.5))),
      text: ch.task, given: ['html', 'css', 'js', 'php'].filter(k => noComments(st[k])).map(k => ({ lang: k, code: st[k] })),
      tabs: (ch.tabs || ['html']).slice(), starter: st, model: ch.solution || {}, mode: ch.mode,
      php: ch.mode === 'php', requests: ch.requests, db: ch.db, files: ch.files, labExtra: ch.mode === 'php' ? { req: ch.req || (ch.requests || [])[0], db: ch.db, files: ch.files } : {},
      exports: ch.exports, test: ch.test,
      rubric: ch.checks.map(c => ({ pts: 1, skill: L.id, d: c.d, ar: c.d, t: c.t }))
    };
  }
  /* every lesson challenge, through the paper path: the model answer passes every row */
  async function lessonSelfTest(out, noPhp) {
    const f = U.hiddenFrame();
    for (const L of LESSONS) {
      if (!L.challenge) continue;
      if (L.challenge.mode === 'php' && noPhp) continue;
      const q = fromLesson(L), m = await check(q, q.model, f);
      m.forEach((ok, i) => { if (!ok) out.push('paper lesson ' + L.id + ' model fails row ' + i + ': ' + q.rubric[i].d); });
      if (!q.given.length && !q.text) out.push('paper lesson ' + L.id + ': empty question');
    }
    f.remove();
  }

  /* ---------- the mock final in the paper format: Q4-Q6 from the PHP parts of js/exam-final.js, Q7 from SHORT ----------
     The rubric rows are the part's own line-by-line checks, and "type it to check" runs the same marker (FINAL.grade). */
  const PHP_SKILLS = [
    [/new PDO/, 'pdo-connect'], [/ERRMODE/, 'errmode'], [/catch|\btry\b/, 'try-catch'], [/placeholder|Prepares/, 'prepare'],
    [/bindParam/, 'bindparam'], [/execute/, 'execute'], [/Fetches|fetch/, 'fetch'], [/injection|matching row/, 'result-html'],
    [/session_start|Starts the session/, 'session-start'], [/expires/, 'cookie-expiry'], [/\?clear/, 'session-clear'],
    [/delete|\?logout/, 'delete-cookie'], [/Sets the cookie/, 'setcookie'], [/#marks|#avg|#n\b|Average|courses/, 'session-table'],
    [/First visit|After logout/, 'first-visit'], [/Second visit|Last visit/, 'read-cookie'], [/session|plain visit/i, 'session-array'], [/associative|array of|values match/, 'assoc-array'],
    [/foreach/, 'foreach'], [/preg_match|list is exactly/, 'preg-match'], [/The .?if.? tests|#check/, 'if-condition'],
    [/counter|#count/, 'counter'], [/<ul|<li>/, 'html-list'], [/warnings/, 'no-warnings']
  ];
  const phpSkill = (part, d) => { const x = d.replace(/\[\[|\]\]/g, ''), hit = PHP_SKILLS.find(([re]) => re.test(x)); return hit ? hit[1] : 'php-' + part.id; };
  const FINAL_LABEL = { q1: 'PHP arrays and patterns', q2: 'PDO and prepared statements', q3: 'State: cookies and sessions' };
  const FINAL_REF = {
    q1: ['**Arrays:** [[foreach ($a as $k => $v)]] · [[count]] · [[$a[0]["key"]]]', '**Text and patterns:** [[preg_match(\'/…/\', $s)]] · [[explode]] · [[implode]] · [[trim]]', '**Output:** [[echo]] · [[isset]]'],
    q2: ['**PDO:** [[new PDO($dsn, $user, $pass)]] · [[setAttribute]] · [[prepare]] · [[bindParam]] · [[execute]] · [[fetch]] · [[fetchAll]] · [[exec]] · [[query]]', '**Errors:** [[try]] · [[catch (PDOException $e)]] · [[$e->getMessage()]]', '**Form data:** [[$_POST]] · [[isset]]'],
    q3: ['**Cookies:** [[setcookie(name, value, time() + seconds)]] · [[$_COOKIE]] · [[isset]] · [[date]]', '**Sessions:** [[session_start()]] · [[$_SESSION]] · [[unset]] · [[session_destroy()]]', '**Flow:** [[$_GET]] · [[exit]] / [[die]] · [[foreach]] · [[count]]']
  };
  function fromFinal(part, s, nr) {
    const st = part.starter(s), given = st.php.replace(/<\?php|\?>/g, '').trim() ? [{ lang: 'php', code: st.php }] : [];
    return {
      id: 'final-' + part.id + '-' + (s.key || ''), title: 'Q' + nr + ' · ' + FINAL_LABEL[part.id], marks: part.marks, min: Math.round(part.marks * 2.4),
      text: part.spec(s).replace(/^\*\*[^\n]*\n+/, '').replace(/^(\d+)\. /gm, '- **$1.** '), given, ref: FINAL_REF[part.id],
      tabs: ['php'], starter: st, model: { php: part.model(s).php }, php: true, mode: 'php',
      labExtra: { req: part.requests(s)[0], db: part.db ? part.db(s) : undefined },
      checkFn: async values => (await FINAL.grade(part, s, values.php !== undefined ? values.php : st.php)).map(i => i.ok),
      rubric: part.checks(s).map(c => ({ pts: c.pts, skill: phpSkill(part, c.d), d: c.d, ar: c.d }))
    };
  }
  /* two short answers: each key point is a row; the student writes on paper only */
  function fromShort(ids, marks, nr) {
    const xs = ids.map(id => SHORT.find(x => x.id === id)), per = marks / xs.length;
    return {
      id: 'final-short-' + ids.join('+'), title: 'Q' + nr + ' · Short answers', marks, min: Math.round(marks * 2), noTyped: true,
      text: 'Answer each question in a short paragraph (about five lines). Each question is worth ' + per + ' marks.\n\n' + xs.map((x, i) => '- **' + (i + 1) + '.** ' + x.q).join('\n'),
      tabs: [], starter: {}, model: {},
      modelNote: { en: xs.map((x, i) => '**' + (i + 1) + '.** ' + x.model).join('\n\n'), ar: xs.map((x, i) => '**' + (i + 1) + '.** ' + ((x.ar && x.ar.model) || x.model)).join('\n\n') },
      rubric: xs.flatMap(x => x.points.map((pt, j) => ({ pts: per / x.points.length, skill: 'short-' + x.id.replace(/^sa-/, ''), d: pt, ar: (x.ar && x.ar.points && x.ar.points[j]) || pt })))
    };
  }
  /* every PHP scenario and every short-answer pair, through the paper path */
  async function finalSelfTest(out, noPhp) {
    for (const part of FINAL.PARTS) {
      if (part.kind === 'short') {
        const q = fromShort(FINAL.shortIds(1), part.marks, 7), sum = q.rubric.reduce((a, r) => a + r.pts, 0);
        if (Math.abs(sum - part.marks) > 1e-9) out.push('paper final short: rubric adds up to ' + sum + ', not ' + part.marks);
        q.rubric.forEach((r, i) => { if (!r.d || !r.ar) out.push('paper final short row ' + i + ': no text'); });
        continue;
      }
      if (noPhp) continue;
      for (const s of part.scenarios) {
        const q = fromFinal(part, s, 4), sum = q.rubric.reduce((a, r) => a + r.pts, 0);
        if (sum !== q.marks) out.push('paper final ' + part.id + ' ' + s.key + ': rubric adds up to ' + sum + ', not ' + q.marks);
        const m = await check(q, q.model, null);
        m.forEach((ok, i) => { if (!ok) out.push('paper final ' + part.id + ' ' + s.key + ' model fails row ' + i + ': ' + q.rubric[i].d); });
        const b = await check(q, {}, null);
        b.forEach((ok, i) => { if (ok) out.push('paper final ' + part.id + ' ' + s.key + ' blank passes row ' + i + ': ' + q.rubric[i].d); });
      }
    }
  }

  return { QS, check, selfTest, fromLesson, lessonSelfTest, fromFinal, fromShort, finalSelfTest };
})();
