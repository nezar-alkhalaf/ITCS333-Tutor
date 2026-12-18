/* Fetch and fill the page (Ch 10): write and call an async function that gets JSON with fetch() and fills the empty
   elements of a given page, by class name. Paper Mode list group "fetch" (8 marks each) and drill 12, both from one
   generator, so every variant has the same rubric and the same bilingual "Common mistake" notes.
   The sandbox has no internet: the page is given a fake fetch for its own url (fakeApi below, in starter.html, so it runs
   before script.js but is not shown in "Given"). The test then calls the function once more with the network down. */
(() => {
  const R = (pts, skill, d, ar, miss, missAr, t) => ({ pts, skill, d, ar, miss, missAr, t });
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* runs inside the page: fetch(URL) answers BODY after 40 ms, or fails when __fx.mode is 'offline'; other urls go to the usual mock */
  function fakeApi(URL, BODY) {
    var real = window.fetch;
    window.__fx = { calls: 0, mode: 'ok' };
    window.fetch = function (input) {
      var u = String(input && input.url ? input.url : input);
      if (u !== URL) return real.apply(this, arguments);
      window.__fx.calls++;
      return new Promise(function (resolve, reject) {
        setTimeout(function () {
          if (window.__fx.mode === 'offline') return reject(new TypeError('Failed to fetch'));
          resolve(new Response(BODY, { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }, 40);
      });
    };
  }

  /* each variant: a page with empty elements (one class per field), the url, the JSON key that holds the array, the items */
  const V = [
    { key: 'members', scenario: 'Club members (spans by class)', fn: 'loadMembers', url: 'https://api.uob-clubs.test/members', wrap: 'data', fields: ['name', 'major'],
      intro: 'The page below lists the members of a university club.',
      items: [{ name: 'Huda', major: 'Computer Science' }, { name: 'Yousif', major: 'Cybersecurity' }],
      page: `<h2>Robotics Club members</h2>
<div class="member">
  <strong>Name:</strong> <span class="name"></span><br>
  <strong>Major:</strong> <span class="major"></span>
</div>
<div class="member">
  <strong>Name:</strong> <span class="name"></span><br>
  <strong>Major:</strong> <span class="major"></span>
</div>
<script src="script.js"></script>` },
    { key: 'courses', scenario: 'My courses (divs with ids)', fn: 'loadCourses', url: 'https://api.uob-portal.test/courses', wrap: 'courses', fields: ['code', 'title'],
      intro: 'The page below shows the courses of one student this semester.',
      items: [{ code: 'ITCS333', title: 'Internet Software Development' }, { code: 'ITCS214', title: 'Data Structures' }, { code: 'ITCS285', title: 'Database Management Systems' }],
      page: `<h2>My courses</h2>
<div id="course1"><h3 class="code"></h3><p class="title"></p></div>
<div id="course2"><h3 class="code"></h3><p class="title"></p></div>
<div id="course3"><h3 class="code"></h3><p class="title"></p></div>
<script src="script.js"></script>` },
    { key: 'books', scenario: 'Library books (table cells)', fn: 'loadBooks', url: 'https://api.uob-library.test/books', wrap: 'books', fields: ['title', 'author'],
      intro: 'The page below shows the new books of the library in a table.',
      items: [{ title: 'Clean Code', author: 'Robert Martin' }, { title: 'Eloquent JavaScript', author: 'Marijn Haverbeke' }, { title: 'The Pragmatic Programmer', author: 'Andrew Hunt' }],
      page: `<h2>New in the library</h2>
<table>
  <thead>
    <tr><th>Title</th><th>Author</th></tr>
  </thead>
  <tbody>
    <tr><td class="title"></td><td class="author"></td></tr>
    <tr><td class="title"></td><td class="author"></td></tr>
    <tr><td class="title"></td><td class="author"></td></tr>
  </tbody>
</table>
<script src="script.js"></script>` },
    { key: 'menu', scenario: 'Cafeteria menu (list items)', fn: 'loadMenu', url: 'https://api.uob-cafe.test/menu', wrap: 'items', fields: ['dish', 'price'],
      intro: 'The page below shows today\'s menu of the campus cafeteria.',
      items: [{ dish: 'Chicken machboos', price: 1.5 }, { dish: 'Falafel wrap', price: 0.6 }, { dish: 'Lentil soup', price: 0.5 }],
      page: `<h2>Today's menu</h2>
<ul>
  <li><span class="dish"></span>: <span class="price"></span> BD</li>
  <li><span class="dish"></span>: <span class="price"></span> BD</li>
  <li><span class="dish"></span>: <span class="price"></span> BD</li>
</ul>
<script src="script.js"></script>` }
  ];

  const urlLine = v => 'const url = "' + v.url + '";';
  const els = f => f + (/sh$/.test(f) ? 'es' : 's');   /* the variable that holds the elements of one class */
  const jsonText = v => '{\n  "' + v.wrap + '": [\n' + v.items.map(x => '    { ' + Object.keys(x).map(k => JSON.stringify(k) + ': ' + JSON.stringify(x[k])).join(', ') + ' }').join(',\n') + '\n  ]\n}';
  const model = v => {
    const [a, b] = v.fields, list = v.wrap === 'data' ? v.key : v.wrap;
    return `${urlLine(v)}

async function ${v.fn}() {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Could not load the ${v.key}");
    }
    const result = await response.json();
    const ${list} = result.${v.wrap};

    const ${els(a)} = document.getElementsByClassName("${a}");
    const ${els(b)} = document.getElementsByClassName("${b}");

    for (let i = 0; i < ${list}.length; i++) {
      ${els(a)}[i].textContent = ${list}[i].${a};
      ${els(b)}[i].textContent = ${list}[i].${b};
    }
  } catch (error) {
    console.error(error);
  }
}

${v.fn}();`;
  };
  /* every field: the elements of that class show the items' values, in order */
  const filled = (d, v) => v.fields.every(f => {
    const got = [...d.getElementsByClassName(f)].map(e => e.textContent.trim());
    return got.length === v.items.length && got.every((x, i) => x === String(v.items[i][f]));
  });

  function rows(v) {
    const [a, b] = v.fields, list = v.wrap === 'data' ? v.key : v.wrap, F = v.fn;
    return [
      R(1, 'async-function', `An [[async function ${F}()]] is written **and called**: [[${F}();]] at the end.`, `function قبلها [[async]]: [[async function ${F}()]]، **وتناديها** في الآخر: [[${F}();]].`,
        'Not calling the function (the question says "write **and call**"), or using [[await]] in a function without [[async]]: that is a SyntaxError and nothing runs.', 'ما تنادي الـ function (السؤال يقول "اكتب **ونادِ**")، أو تستخدم [[await]] داخل function بدون [[async]]: هذا SyntaxError وما يشتغل شي.',
        (d, w, s, r) => new RegExp('async\\s+function\\s+' + F + '\\s*\\(|(const|let|var)\\s+' + F + '\\s*=\\s*async\\b').test(s.js) && r.calls >= 1),
      R(1, 'await-fetch', 'The data is requested with [[const response = await fetch(url);]].', 'البيانات تنطلب بـ [[const response = await fetch(url);]].',
        '[[fetch(url)]] without [[await]]: [[response]] is then a Promise, not the response. Or [[fetch("url")]] in quotes: that asks for the text "url", not the address in the variable.', '[[fetch(url)]] بدون [[await]]: فيصير [[response]] Promise مو الـ response. أو [[fetch("url")]] بين quotes: هذا يطلب النص "url" مو العنوان اللي في المتغيّر.',
        (d, w, s) => /await\s+fetch\s*\(/.test(s.js)),
      R(1, 'response-ok', 'Checks the status before reading: [[if (!response.ok) { throw new Error("…"); }]].', 'يشيّك على الـ status قبل لا يقرا: [[if (!response.ok) { throw new Error("…"); }]].',
        '[[fetch]] fails only when there is no network: a 404 or a 500 still gives a response. Without the [[response.ok]] check, the error page is read as if it were the data.', 'الـ [[fetch]] يفشل بس لما ما في network: الـ 404 أو الـ 500 بعد يرجّع response. بدون فحص [[response.ok]] تنقرا صفحة الخطأ كأنها البيانات.',
        (d, w, s) => /if\s*\([^)]*\.(ok|status)\b/.test(s.js) && /\bthrow\b/.test(s.js)),
      R(1, 'await-json', 'The body is read with [[const result = await response.json();]].', 'الـ body ينقرا بـ [[const result = await response.json();]].',
        `[[response.json()]] returns a Promise too: without [[await]], [[result.${v.wrap}]] is [[undefined]]. And [[JSON.parse(response)]] does not work on a response object.`, `الـ [[response.json()]] بعد يرجّع Promise: بدون [[await]] يطلع [[result.${v.wrap}]] [[undefined]]. والـ [[JSON.parse(response)]] ما يشتغل على object الـ response.`,
        (d, w, s) => /await\s+[\w.]+\.json\s*\(\s*\)/.test(s.js)),
      R(1, 'json-array', `The array is taken out of the JSON: [[const ${list} = result.${v.wrap};]].`, `الـ array ينطلع من الـ JSON: [[const ${list} = result.${v.wrap};]].`,
        `Looping over [[result]] itself: it is the object [[{ "${v.wrap}": [...] }]], not the array, so [[result.length]] is [[undefined]] and the loop never runs.`, `تسوي loop على [[result]] نفسه: هو الـ object [[{ "${v.wrap}": [...] }]] مو الـ array، فـ [[result.length]] يطلع [[undefined]] والـ loop ما يلف أبد.`,
        (d, w, s) => new RegExp('\\.' + v.wrap + '\\b|\\[\\s*[\'"]' + v.wrap + '[\'"]\\s*\\]').test(s.js)),
      R(1, 'get-elements', `The empty elements are selected by class: [[document.getElementsByClassName("${a}")]] and [[…("${b}")]].`, `العناصر الفاضية تنختار بالـ class: [[document.getElementsByClassName("${a}")]] و [[…("${b}")]].`,
        `[[getElementByClassName]] without the "s" does not exist (TypeError). And the result is a **collection**, not one element: [[${els(a)}.textContent = …]] changes nothing; use [[${els(a)}[i]]].`, `الـ [[getElementByClassName]] بدون "s" مو موجود (TypeError). والنتيجة **collection** مو عنصر واحد: [[${els(a)}.textContent = …]] ما يغيّر شي؛ استخدم [[${els(a)}[i]]].`,
        (d, w, s) => v.fields.every(f => new RegExp('getElementsByClassName\\(\\s*[\'"`]' + f + '[\'"`]\\s*\\)|querySelector(All)?\\(\\s*[\'"`][^\'"`]*\\.' + f + '\\b').test(s.js))),
      R(1, 'fill-loop', `A loop puts each value in the element with the same index: [[${els(a)}[i].textContent = ${list}[i].${a};]]. After loading, the page shows all the data in order.`, `loop يحط كل قيمة في العنصر اللي له نفس الـ index: [[${els(a)}[i].textContent = ${list}[i].${a};]]. وبعد التحميل الصفحة تعرض كل البيانات بالترتيب.`,
        `[[${els(a)}[i] = ${list}[i].${a}]] without [[.textContent]] (that does not change the element), or a loop that stops one early ([[i < ${list}.length - 1]]).`, `[[${els(a)}[i] = ${list}[i].${a}]] بدون [[.textContent]] (هذا ما يغيّر العنصر)، أو loop يوقف قبل الأخير بواحد ([[i < ${list}.length - 1]]).`,
        (d, w, s, r) => r.filled === true),
      R(1, 'try-catch', 'Errors are caught inside the function: [[try { … } catch (error) { console.error(error); }]]. A failed request does not crash the page.', 'الأخطاء تنلقط داخل الـ function: [[try { … } catch (error) { console.error(error); }]]. والـ request اللي يفشل ما يطيّح الصفحة.',
        `A [[try]] without [[catch]] (a SyntaxError), or [[try]] around the call only: [[try { ${F}(); } catch …]] does not catch an error that happens after an [[await]] inside the function.`, `[[try]] بدون [[catch]] (SyntaxError)، أو [[try]] حول النداء بس: [[try { ${F}(); } catch …]] ما يلقط الخطأ اللي يصير بعد [[await]] داخل الـ function.`,
        (d, w, s, r) => /\btry\s*\{[\s\S]*\}\s*catch\b/.test(s.js) && r.offline === 'ok')
    ];
  }

  /* one variant as a paper question (no slot: the list entry adds it) */
  function question(v) {
    return {
      id: 'fetch-' + v.key, m: 'async', kind: 'web', title: 'Fetch · fill the page from an API', scenario: v.scenario, marks: 8, min: 15,
      text: v.intro + ' Its HTML is given; you write the JavaScript in **script.js**, which starts with the line that holds the address of the API.\n\n' +
        'Calling the API at that address returns the JSON shown under the HTML.\n\n' +
        'Write **and call** an async function named **' + v.fn + '** that uses [[fetch()]] to get the data from [[url]] and fills the empty elements of the page with it, in order. ' +
        'Stop with an error if the response is not OK, and handle errors with [[try]] / [[catch]]. Use [[getElementsByClassName]] and/or [[getElementById]].',
      given: [{ lang: 'html', code: v.page }, { lang: 'js', code: urlLine(v) }, { lang: 'json', code: jsonText(v) }],
      ref: ['**Async:** [[async function]] · [[await]] · [[fetch(url)]] · [[response.ok]] · [[response.json()]] · [[throw new Error()]] · [[try]] / [[catch]]', '**DOM:** [[document.getElementsByClassName]] · [[document.getElementById]] · [[.textContent]] · [[.length]]'],
      tabs: ['js'], exports: [v.fn],
      starter: { html: '<script>(' + fakeApi.toString() + ')(' + JSON.stringify(v.url) + ', ' + JSON.stringify(JSON.stringify({ [v.wrap]: v.items })) + ');<\/script>\n' + v.page, js: urlLine(v) + '\n\n' },
      model: { js: model(v) },
      test: async (d, w) => {
        await new Promise(res => setTimeout(res, 250));   /* the call at load: the fake API answers after 40 ms */
        const r = { calls: w.__fx ? w.__fx.calls : 0, filled: filled(d, v), offline: 'none' };
        const fn = w.__exp && w.__exp[v.fn];
        if (typeof fn === 'function' && w.__fx) {
          w.__fx.mode = 'offline';
          try { await fn(); r.offline = 'ok'; } catch (e) { r.offline = 'threw'; }
        }
        return r;
      },
      rubric: rows(v)
    };
  }

  V.forEach(v => PAPER.QS.push(Object.assign(question(v), { slot: 'fetch' })));

  DRILLS.list.push({ id: 'fetch', n: 12, min: 6, m: 'async', variants: V,
    title: { en: 'Fetch and fill the page', ar: 'fetch وتعبية الصفحة' },
    blurb: { en: 'An async function from memory: await fetch(url), check response.ok, await response.json(), take the array out, fill the elements by class name, try / catch, and call it. The goal: under 6 minutes with zero mistakes.', ar: 'async function من الذاكرة: await fetch(url)، وشيّك على response.ok، و await response.json()، وطلّع الـ array، وعبّي العناصر بالـ class name، و try / catch، ونادِها. الهدف: أقل من 6 دقايق بدون أي غلط.' },
    make(v) {
      const s = v || pick(V);
      return Object.assign(question(s), { id: 'drill-fetch-' + s.key, drill: 'fetch', title: 'Drill 12 · Fetch and fill the page', min: 6 });
    } });
})();
