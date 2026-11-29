/* Drills 6, 7 and 8 (they add to DRILLS.list from js/drills.js):
     6  find and fix the bug   a short HTML / CSS / JS snippet with three exam-style mistakes; write the fixed lines
     7  predict the output     a short JS snippet; write what each line of output shows (a written answer, checked by running the snippet)
     8  complete the lines     a handler or function with three blanks (___); write the missing pieces
   Each drill has `variants`; make(variant) gives a paper question in the same shape as the other drills.
   Typed mode starts from the buggy / blank code, so the starter passes no row and the model answer passes all. */
(() => {
  const R = (pts, skill, d, ar, miss, missAr, t) => ({ pts, skill, d, ar, miss, missAr, t });
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const trim = s => s.replace(/^\n/, '');

  /* ---------- 6. find and fix ---------- */
  const fixRef = ['**Common mistakes:** [[<label for>]] matches the input id · [[e.preventDefault()]] in a submit handler · [[#id]] / [[.class]] in selectors · [[return]] after the loop, not inside it'];
  const FIX = [{
    id: 'form', tabs: ['html', 'js'],
    intro: 'This page should add the typed task to the list when the form is sent. It has **three** mistakes (one in the HTML, two in the JavaScript).',
    html: `<form id="add">\n  <label id="task-label">New task</label>\n  <input type="text" id="task">\n  <button type="submit">Add</button>\n</form>\n<ul id="list"></ul>`,
    js: `const form = document.querySelector('#add');\nconst list = document.querySelector('list');\n\nform.addEventListener('submit', function (e) {\n  const text = document.querySelector('#task').value.trim();\n  if (text === '') return;\n  const li = document.createElement('li');\n  li.textContent = text;\n  list.appendChild(li);\n});`,
    fix: { html: `<form id="add">\n  <label for="task">New task</label>\n  <input type="text" id="task">\n  <button type="submit">Add</button>\n</form>\n<ul id="list"></ul>`, js: `const form = document.querySelector('#add');\nconst list = document.querySelector('#list');\n\nform.addEventListener('submit', function (e) {\n  e.preventDefault();\n  const text = document.querySelector('#task').value.trim();\n  if (text === '') return;\n  const li = document.createElement('li');\n  li.textContent = text;\n  list.appendChild(li);\n});` },
    test: async (d, w) => {
      const inp = d.querySelector('#task'), f = d.querySelector('#add'); if (!inp || !f) return {};
      inp.value = 'Buy milk'; const ev = new w.Event('submit', { cancelable: true, bubbles: true }); f.dispatchEvent(ev);
      const li = d.querySelectorAll('#list li');
      return { prevented: ev.defaultPrevented, added: li.length === 1 && li[0].textContent === 'Buy milk' };
    },
    rows: [
      R(1, 'label-for', 'HTML: the label is connected with [[for="task"]] (it had [[id]] instead).', 'HTML: الـ label مربوط بـ [[for="task"]] (كان مكتوب [[id]] بدلها).', '[[<label id="task">]] does not connect anything; [[for]] must equal the input\'s id.', 'الـ [[<label id="task">]] ما يربط شي؛ الـ [[for]] لازم يساوي الـ id حق الـ input.',
        d => [...d.querySelectorAll('label[for]')].some(l => l.getAttribute('for') === 'task') && !!d.querySelector('input#task')),
      R(1, 'selector-id', 'JS: the list is selected with [[#list]] (the [[#]] was missing, so [[list]] is null).', 'JS: الـ list يتحدد بـ [[#list]] (كان ناقص الـ [[#]] فصار [[list]] يرجع null).', '[[querySelector(\'list\')]] looks for a [[<list>]] tag. An id needs [[#]]: [[querySelector(\'#list\')]].', 'الـ [[querySelector(\'list\')]] يدوّر على tag اسمه [[<list>]]. الـ id يبي [[#]]: [[querySelector(\'#list\')]].',
        (d, w, s, r) => r.added === true),
      R(1, 'preventdefault', 'JS: [[e.preventDefault()]] stops the page from reloading.', 'JS: الـ [[e.preventDefault()]] يوقف الـ reload.', 'Forgetting [[preventDefault()]]: the form submits and the page reloads, so the new item disappears.', 'تنسى [[preventDefault()]]: الـ form يرسل والصفحة تسوي reload فيختفي العنصر الجديد.',
        (d, w, s, r) => r.prevented === true && /\.preventDefault\s*\(\s*\)/.test(s.js))
    ]
  }, {
    id: 'total', tabs: ['js'],
    intro: 'The function [[total(numbers)]] should return the sum of the numbers in the array: [[total([4, 6, 5])]] is **15**. It has **three** mistakes.',
    html: '', js: `function total(numbers) {\n  let sum;\n  for (let i = 0; i <= numbers.length; i++) {\n    sum += numbers[i];\n    return sum;\n  }\n}`,
    fix: { js: `function total(numbers) {\n  let sum = 0;\n  for (let i = 0; i < numbers.length; i++) {\n    sum += numbers[i];\n  }\n  return sum;\n}` },
    exports: ['total'],
    rows: [
      R(1, 'counter-start', 'The total starts at 0: [[let sum = 0;]] (without it [[sum]] is [[undefined]] and the result is [[NaN]]).', 'المجموع يبدأ من 0: [[let sum = 0;]] (بدونها الـ [[sum]] تكون [[undefined]] والنتيجة [[NaN]]).', '[[let sum;]] gives [[undefined]]; adding to it gives [[NaN]].', 'الـ [[let sum;]] تعطي [[undefined]]؛ والجمع عليها يعطي [[NaN]].',
        (d, w, s) => /(^|[\n;{])\s*(let|var)\s+sum\s*=\s*0\s*;/.test(s.js) || /reduce\s*\([^)]*,\s*0\s*\)/.test(s.js)),
      R(1, 'loop-bound', 'The loop stops before the end: [[i < numbers.length]] (not [[<=]]: the last index is [[length - 1]]).', 'الـ loop توقف قبل النهاية: [[i < numbers.length]] (مو [[<=]]: آخر index هو [[length - 1]]).', '[[i <= numbers.length]] runs once more with [[numbers[3]]], which is [[undefined]].', 'الـ [[i <= numbers.length]] تدور مرة زيادة على [[numbers[3]]] وهي [[undefined]].',
        (d, w, s) => !/<=\s*\w+\.length|\.length\s*>=/.test(s.js) && /\b(for|while)\b|\.forEach|\.reduce/.test(s.js)),
      R(1, 'return-after-loop', 'The [[return sum;]] is after the loop, as the last line of the function (it was inside, so the function stopped after the first number).', 'الـ [[return sum;]] بعد الـ loop، آخر سطر في الـ function (كان داخلها فالـ function توقفت بعد أول رقم).', '[[return]] inside the loop ends the whole function on the first round.', 'الـ [[return]] داخل الـ loop تنهي الـ function كلها من أول دورة.',
        (d, w, s) => /\breturn\s+sum\s*;?\s*\}\s*$/.test(s.js.trim()) || /\.reduce\s*\(/.test(s.js))
    ]
  }, {
    id: 'css', tabs: ['css', 'html'],
    intro: 'The cards should have a light background and **10px** padding, a **1px solid #999** border, and italic text in their paragraphs. The CSS has **three** mistakes.',
    html: `<article class="card">\n  <h3>Robotics Night</h3>\n  <p>Friday, 7 PM.</p>\n</article>\n<article class="card">\n  <h3>Photo Walk</h3>\n  <p>Saturday, 9 AM.</p>\n</article>`,
    css: `card {\n  background-color: #eef3fb;\n  padding: 10px;\n}\n\n.card p {\n  font-style: italics;\n}\n\n.card {\n  border: 1px #999;\n}`,
    fix: { css: `.card {\n  background-color: #eef3fb;\n  padding: 10px;\n}\n\n.card p {\n  font-style: italic;\n}\n\n.card {\n  border: 1px solid #999;\n}` },
    rows: [
      R(1, 'class-selector', 'The first rule is [[.card]] with the dot (it had [[card]], a tag that does not exist).', 'أول rule هي [[.card]] بالنقطة (كانت [[card]]، tag مو موجود).', '[[card { … }]] matches a [[<card>]] tag. A class needs the dot.', 'الـ [[card { … }]] تطابق tag اسمه [[<card>]]. الـ class يبي نقطة.',
        (d, w) => { const k = [...d.querySelectorAll('.card')]; return k.length === 2 && k.every(e => { const x = w.getComputedStyle(e); return x.backgroundColor === 'rgb(238, 243, 251)' && x.paddingTop === '10px'; }); }),
      R(1, 'font-style', 'The paragraphs use [[font-style: italic;]] (it had [[italics]], a value that does not exist).', 'الـ paragraphs تستخدم [[font-style: italic;]] (كانت [[italics]]، قيمة مو موجودة).', 'The browser ignores a wrong value without any error: the text just stays normal.', 'الـ browser يتجاهل القيمة الغلط بدون أي error: النص يبقى عادي.',
        (d, w) => [...d.querySelectorAll('.card p')].length === 2 && [...d.querySelectorAll('.card p')].every(p => w.getComputedStyle(p).fontStyle === 'italic')),
      R(1, 'border-solid', 'The border is [[1px solid #999]] (the style word [[solid]] was missing).', 'الـ border هو [[1px solid #999]] (كانت ناقصة كلمة الـ style وهي [[solid]]).', '[[border: 1px #999;]] draws no border: without a style the default is [[none]].', 'الـ [[border: 1px #999;]] ما يرسم border: بدون style القيمة الافتراضية [[none]].',
        (d, w) => [...d.querySelectorAll('.card')].length === 2 && [...d.querySelectorAll('.card')].every(e => { const x = w.getComputedStyle(e); return x.borderTopStyle === 'solid' && x.borderTopWidth === '1px' && x.borderTopColor === 'rgb(153, 153, 153)'; }))
    ]
  }];

  /* ---------- 7. predict the output ---------- */
  const OUT = ['o1', 'o2', 'o3'];
  const outPage = extra => OUT.map(o => `<p id="${o}"></p>`).join('\n') + (extra ? '\n' + extra : '');
  const PRED = [{
    id: 'array', html: outPage(), answers: ['8,15,23', '4', '3:16'],
    js: `const nums = [4, 8, 15, 16];\nconst part = nums.slice(1, 3);\npart.push(23);\ndocument.querySelector('#o1').textContent = part.join(',');\ndocument.querySelector('#o2').textContent = nums.length;\nconst rest = nums.filter(n => n % 2 === 0);\ndocument.querySelector('#o3').textContent = rest.length + ':' + rest[rest.length - 1];`,
    notes: [['[[slice(1, 3)]] copies the items at index 1 and 2 (it stops **before** 3), then [[push(23)]] adds to the copy.', '[[slice(1, 3)]] تنسخ العناصر في index 1 و 2 (توقف **قبل** 3)، وبعدين [[push(23)]] تضيف على النسخة.'], ['[[slice]] copies, so [[nums]] still has 4 items.', 'الـ [[slice]] تنسخ، فالـ [[nums]] يبقى فيه 4 عناصر.'], ['The even numbers are 4, 8 and 16: three items, the last is 16. [[+ \':\' +]] joins them as text.', 'الأرقام الزوجية 4 و 8 و 16: ثلاث عناصر، وآخرها 16. والـ [[+ \':\' +]] تجمعهم كنص.']],
    skills: ['slice-push', 'slice-copy', 'filter-length']
  }, {
    id: 'children', html: `<ul id="list"><li>a</li><li>b</li><li>c</li></ul>\n` + outPage(), answers: ['cba', '4', 'da'],
    js: `const list = document.querySelector('#list');\nlet text = '';\nfor (let i = list.children.length - 1; i >= 0; i--) {\n  text += list.children[i].textContent;\n}\ndocument.querySelector('#o1').textContent = text;\n\nconst li = document.createElement('li');\nli.textContent = 'd';\nlist.appendChild(li);\ndocument.querySelector('#o2').textContent = list.children.length;\ndocument.querySelector('#o3').textContent = list.lastElementChild.textContent + list.firstElementChild.textContent;`,
    notes: [['The loop starts at the last child (index 2) and goes down to 0: c, then b, then a.', 'الـ loop تبدأ من آخر child (index 2) وتنزل لين 0: c ثم b ثم a.'], ['[[appendChild]] adds a 4th [[li]], so [[children.length]] is 4 (it was 3 when the loop ran).', 'الـ [[appendChild]] تضيف [[li]] رابع، فالـ [[children.length]] تصير 4 (كانت 3 وقت الـ loop).'], ['The last child is now d and the first is still a, joined as text: da.', 'آخر child الحين d وأول واحد لسا a، يندمجون كنص: da.']],
    skills: ['reverse-loop', 'children-length', 'first-last-child']
  }, {
    id: 'words', html: outPage(), answers: ['8', 'sms', '1-11'],
    js: `const words = ['sun', 'moon', 'star'];\nlet total = 0;\nfor (const w of words) {\n  if (w.length > 3) total += w.length;\n}\ndocument.querySelector('#o1').textContent = total;\ndocument.querySelector('#o2').textContent = words.map(w => w[0]).join('');\ndocument.querySelector('#o3').textContent = words.indexOf('moon') + '-' + words.join('').length;`,
    notes: [['Only [[moon]] (4) and [[star]] (4) are longer than 3: 4 + 4 = 8. [[sun]] has exactly 3, so [[> 3]] skips it.', 'بس [[moon]] (4) و [[star]] (4) أطول من 3: 4 + 4 = 8. الـ [[sun]] فيها 3 بالضبط فالـ [[> 3]] تتخطاها.'], ['[[w[0]]] is the first letter of each word: s, m, s.', 'الـ [[w[0]]] هي أول حرف من كل كلمة: s و m و s.'], ['[[indexOf(\'moon\')]] is 1 (counting from 0); [[sunmoonstar]] has 3 + 4 + 4 = 11 letters.', 'الـ [[indexOf(\'moon\')]] هي 1 (العد من 0)؛ والـ [[sunmoonstar]] فيها 3 + 4 + 4 = 11 حرف.']],
    skills: ['loop-condition', 'map-join', 'indexof-length']
  }];
  const predRows = v => v.answers.map((a, i) => ({
    pts: 1, skill: v.skills[i], answer: a,
    d: `Line ${i + 1} shows **${a}**.`, ar: `السطر ${i + 1} يعرض **${a}**.`,
    miss: v.notes[i][0], missAr: v.notes[i][1],
    fact: d => (d.querySelector('#' + OUT[i]) || {}).textContent === a
  }));

  /* ---------- 8. complete the missing lines ---------- */
  const FILL = [{
    id: 'total', tabs: ['js'], html: `<form id="f">\n  <input type="number" id="amount">\n  <button type="submit">Add</button>\n</form>\n<p id="total">Total: 0</p>`,
    intro: 'The page keeps a running total. The form is given; fill in the **three** blanks (___) of the handler.',
    js: `let total = 0;\ndocument.querySelector('#f').addEventListener('submit', function (e) {\n  ___;                         // 1. stop the page from reloading\n  const amount = ___;          // 2. the typed value, as a number\n  total = total + amount;\n  ___;                         // 3. show "Total: " and the new total in #total\n});`,
    fix: `let total = 0;\ndocument.querySelector('#f').addEventListener('submit', function (e) {\n  e.preventDefault();\n  const amount = Number(document.querySelector('#amount').value);\n  total = total + amount;\n  document.querySelector('#total').textContent = 'Total: ' + total;\n});`,
    test: async (d, w) => {
      const f = d.querySelector('#f'), a = d.querySelector('#amount'); if (!f || !a) return {};
      a.value = '5'; const e1 = new w.Event('submit', { cancelable: true, bubbles: true }); f.dispatchEvent(e1);
      a.value = '7'; f.dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true }));
      return { prevented: e1.defaultPrevented, shown: (d.querySelector('#total') || {}).textContent };
    },
    rows: [
      R(1, 'preventdefault', 'Blank 1: [[e.preventDefault()]].', 'الفراغ 1: [[e.preventDefault()]].', '[[return false]] or [[stop()]] do not stop the reload of a submit handler here: use [[e.preventDefault()]].', 'الـ [[return false]] أو [[stop()]] ما توقف الـ reload هنا: استخدم [[e.preventDefault()]].',
        (d, w, s, r) => r.prevented === true && /\.preventDefault\s*\(\s*\)/.test(s.js)),
      R(1, 'number-conversion', 'Blank 2: the value is converted to a number: [[Number(document.querySelector(\'#amount\').value)]] (or [[parseFloat]], or a leading [[+]]).', 'الفراغ 2: القيمة تتحول لرقم: [[Number(document.querySelector(\'#amount\').value)]] (أو [[parseFloat]] أو [[+]] قبلها).', 'The [[.value]] of an input is always text: [[0 + \'5\']] gives [[\'05\']] and the total becomes [[\'057\']], not 12.', 'الـ [[.value]] حق الـ input دايم نص: الـ [[0 + \'5\']] تعطي [[\'05\']] والمجموع يصير [[\'057\']] مو 12.',
        (d, w, s) => /(Number|parseFloat|parseInt)\s*\(|=\s*\+\s*[\w.$#()'"\[\]]+\.value|\.valueAsNumber|\*\s*1\b/.test(s.js) && /\.value|valueAsNumber/.test(s.js)),
      R(1, 'show-total', 'Blank 3: [[document.querySelector(\'#total\').textContent = \'Total: \' + total]] (the page shows "Total: 12" after 5 and 7).', 'الفراغ 3: [[document.querySelector(\'#total\').textContent = \'Total: \' + total]] (الصفحة تعرض "Total: 12" بعد 5 و 7).', 'Changing the variable but not the page: the new total is only in memory until you write it to [[textContent]].', 'تغيّر المتغير بس مو الصفحة: المجموع الجديد يبقى في الذاكرة لين تكتبه في [[textContent]].',
        (d, w, s, r) => /^Total:\s*\d/.test(r.shown || '') && r.shown !== 'Total: 0')
    ]
  }, {
    id: 'longest', tabs: ['js'], html: '', exports: ['longest'],
    intro: 'The function [[longest(words)]] returns the longest word of an array (the first one if two are equally long). Fill in the **three** blanks (___).',
    js: `function longest(words) {\n  let best = ___;              // 1. start with nothing\n  for (const w of words) {\n    if (___) {                 // 2. this word is longer than best\n      best = w;\n    }\n  }\n  ___;                         // 3. give the answer back\n}`,
    fix: `function longest(words) {\n  let best = '';\n  for (const w of words) {\n    if (w.length > best.length) {\n      best = w;\n    }\n  }\n  return best;\n}`,
    rows: [
      R(1, 'start-value', 'Blank 1: an empty string: [[\'\']] (or [[words[0]]]).', 'الفراغ 1: string فاضي: [[\'\']] (أو [[words[0]]]).', 'Starting [[best]] at [[0]] works for numbers, but here [[best.length]] needs a string.', 'تبدأ الـ [[best]] من [[0]] ينفع للأرقام، بس هنا الـ [[best.length]] تحتاج string.',
        (d, w, s) => /let\s+best\s*=\s*(''|""|``|words\[0\])\s*;/.test(s.js)),
      R(1, 'compare-length', 'Blank 2: [[w.length > best.length]] (strictly longer, so the first of two equal words stays).', 'الفراغ 2: [[w.length > best.length]] (أطول بشكل صارم، فيبقى أول كلمة من اثنتين متساويتين).', '[[w > best]] compares the letters alphabetically, not the lengths. [[>=]] would pick the last of two equal words.', 'الـ [[w > best]] تقارن الحروف أبجديًا مو الأطوال. والـ [[>=]] تختار آخر كلمة من اثنتين متساويتين.',
        (d, w, s) => /if\s*\(\s*(w\.length\s*>\s*best\.length|best\.length\s*<\s*w\.length)\s*\)/.test(s.js)),
      R(1, 'return-best', 'Blank 3: [[return best;]] after the loop.', 'الفراغ 3: [[return best;]] بعد الـ loop.', 'Without a [[return]] the function gives [[undefined]]; written inside the loop it stops after the first word.', 'بدون [[return]] الـ function تعطي [[undefined]]؛ ولو كتبتها داخل الـ loop توقف بعد أول كلمة.',
        (d, w, s) => /\breturn\s+best\s*;?\s*\}\s*$/.test(s.js.trim()))
    ]
  }, {
    id: 'delete', tabs: ['js'], html: `<ul id="notes">\n  <li>Milk <button>x</button></li>\n  <li>Eggs <button>x</button></li>\n</ul>`,
    intro: 'Clicking the **x** button of a note should remove that note. The page is given; fill in the **three** blanks (___) of the delegation handler.',
    js: `const list = ___;                      // 1. the ul with the id notes\nlist.addEventListener('click', function (e) {\n  if (___) {                           // 2. the click was on a button\n    ___;                               // 3. remove the li that holds that button\n  }\n});`,
    fix: `const list = document.querySelector('#notes');\nlist.addEventListener('click', function (e) {\n  if (e.target.tagName === 'BUTTON') {\n    e.target.parentElement.remove();\n  }\n});`,
    test: async (d, w) => {
      const b = d.querySelectorAll('#notes button'); if (b.length !== 2) return {};
      d.querySelector('#notes li').firstChild.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
      const kept = d.querySelectorAll('#notes li').length;
      b[0].dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
      const left = [...d.querySelectorAll('#notes li')].map(x => x.textContent.trim().replace(/\s*x$/, ''));
      return { kept, left };
    },
    rows: [
      R(1, 'select-list', 'Blank 1: [[document.querySelector(\'#notes\')]] (or [[getElementById(\'notes\')]]).', 'الفراغ 1: [[document.querySelector(\'#notes\')]] (أو [[getElementById(\'notes\')]]).', '[[querySelector(\'notes\')]] without [[#]] looks for a [[<notes>]] tag, so [[list]] is [[null]].', 'الـ [[querySelector(\'notes\')]] بدون [[#]] تدوّر على tag اسمه [[<notes>]] فتصير [[list]] هي [[null]].',
        (d, w, s) => /const\s+list\s*=\s*(document\.querySelector\(\s*['"]#notes['"]\s*\)|document\.getElementById\(\s*['"]notes['"]\s*\))\s*;/.test(s.js)),
      R(1, 'target-check', 'Blank 2: a test on [[e.target]], such as [[e.target.tagName === \'BUTTON\']] or [[e.target.matches(\'button\')]].', 'الفراغ 2: شرط على [[e.target]]، مثل [[e.target.tagName === \'BUTTON\']] أو [[e.target.matches(\'button\')]].', 'Using [[e.target]] alone (always true) removes a note when you click its text too. Check that it is a button. [[tagName]] is uppercase.', 'استخدام [[e.target]] لحاله (دايم true) يحذف الـ note حتى لو ضغطت على النص. تأكد إنه button. والـ [[tagName]] بحروف كبيرة.',
        (d, w, s, r) => /e\.target\.(tagName\s*={2,3}\s*['"]BUTTON['"]|nodeName\s*={2,3}\s*['"]BUTTON['"]|matches\(\s*['"]button['"]\s*\)|closest\(\s*['"]button['"]\s*\))/.test(s.js) && r.kept === 2),
      R(1, 'remove-li', 'Blank 3: [[e.target.parentElement.remove()]] (the [[li]] that holds the button), not the button alone.', 'الفراغ 3: [[e.target.parentElement.remove()]] (الـ [[li]] اللي فيه الزر)، مو الزر لحاله.', '[[e.target.remove()]] removes only the button and leaves the text "Milk" behind.', 'الـ [[e.target.remove()]] تحذف الزر بس وتخلي النص "Milk".',
        (d, w, s, r) => r.left && r.left.length === 1 && r.left[0] === 'Eggs' && /\.remove\s*\(\s*\)|removeChild/.test(s.js))
    ]
  }];

  /* ---------- the drills ---------- */
  const total = rows => rows.reduce((a, r) => a + r.pts, 0);
  const DR6 = { id: 'fix', n: 6, min: 5, m: 'events', variants: FIX,
    title: { en: 'Find and fix the bug', ar: 'لقَ الغلط وصلّحه' },
    blurb: { en: 'A short snippet with three exam-style mistakes (a label with id, a missing preventDefault, a selector without #, a return inside the loop). Write the fixed lines. The goal: under 5 minutes with zero mistakes.', ar: 'كود قصير فيه ثلاث أغلاط من نوع الامتحان (label بـ id، و preventDefault ناقصة، و selector بدون #، و return داخل الـ loop). اكتب السطور المصلّحة. الهدف: أقل من 5 دقايق بدون أي غلط.' },
    make(v) {
      v = v || pick(FIX); const starter = { html: v.html, css: v.css || '', js: v.js || '' };
      return {
        id: 'drill-fix-' + v.id, drill: 'fix', title: 'Drill 6 · Find and fix', marks: total(v.rows), min: 5,
        text: v.intro + ' Write the **fixed** lines.', given: [v.html && { lang: 'html', code: v.html }, v.css && { lang: 'css', code: v.css }, v.js && { lang: 'js', code: v.js }].filter(Boolean),
        ref: fixRef, tabs: v.tabs, starter, model: v.fix, exports: v.exports, test: v.test, rubric: v.rows
      };
    } };
  const DR7 = { id: 'predict', n: 7, min: 4, m: 'events', variants: PRED,
    title: { en: 'Predict the output', ar: 'توقّع الناتج' },
    blurb: { en: 'Read a short snippet (slice, push, filter, a loop, children.length, textContent) and write what each of the three lines on the page shows. Work it out step by step on paper. The goal: under 4 minutes with zero mistakes.', ar: 'اقرا كود قصير (slice و push و filter و loop و children.length و textContent) واكتب وش يعرض كل سطر من الثلاثة في الصفحة. حلّها خطوة خطوة على الورقة. الهدف: أقل من 4 دقايق بدون أي غلط.' },
    make(v) {
      v = v || pick(PRED); const note = { en: v.answers.map((a, i) => `**Line ${i + 1}:** ${a}`).join(' · '), ar: v.answers.map((a, i) => `**السطر ${i + 1}:** ${a}`).join(' · ') };
      return {
        id: 'drill-predict-' + v.id, drill: 'predict', title: 'Drill 7 · Predict the output', marks: 3, min: 4, noTyped: true,
        text: 'The page and the script below run in the browser. Write what the **three lines** (#o1, #o2, #o3) show after the script has run. Show your steps.',
        given: [{ lang: 'html', code: v.html }, { lang: 'js', code: v.js }], ref: [], tabs: ['js'], starter: { html: v.html, js: v.js }, model: {},
        modelNote: note, modelView: [{ lang: 'js', code: v.answers.map((a, i) => `#o${i + 1}  →  ${a}`).join('\n') }], rubric: predRows(v)
      };
    } };
  const DR8 = { id: 'fill', n: 8, min: 4, m: 'events', variants: FILL,
    title: { en: 'Complete the missing lines', ar: 'كمّل السطور الناقصة' },
    blurb: { en: 'A handler or function with three blanks (___): stop the reload, convert to a number, show the total, check e.target, remove the item, return the answer. Write only the missing pieces. The goal: under 4 minutes with zero mistakes.', ar: 'handler أو function فيها ثلاث فراغات (___): وقّف الـ reload، حوّل لرقم، اعرض المجموع، شيّك على e.target، احذف العنصر، رجّع الجواب. اكتب بس القطع الناقصة. الهدف: أقل من 4 دقايق بدون أي غلط.' },
    make(v) {
      v = v || pick(FILL);
      return {
        id: 'drill-fill-' + v.id, drill: 'fill', title: 'Drill 8 · Complete the lines', marks: total(v.rows), min: 4,
        text: v.intro + ' Write the three missing pieces, numbered 1 to 3.', given: [v.html && { lang: 'html', code: v.html }, { lang: 'js', code: v.js }].filter(Boolean),
        ref: ['**Handlers:** [[e.preventDefault()]] · [[Number(input.value)]] · [[e.target]] · [[element.remove()]] · [[textContent]]'], tabs: ['js'], starter: { html: v.html, js: v.js }, model: { js: v.fix }, exports: v.exports, test: v.test, rubric: v.rows
      };
    } };
  [DR6, DR7, DR8].forEach(x => DRILLS.list.push(x));
  DRILLS.list.sort((a, b) => a.n - b.n);
})();
