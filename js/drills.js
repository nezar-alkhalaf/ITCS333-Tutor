/* Drills (#drills): one pattern, written on paper in 3-5 minutes, then self-graded with a mini rubric.
   A drill's make() returns a paper question (see js/paper.js) built from the parts of js/paper-q3.js, so every drill
   comes with the same bilingual "Common mistake" notes. q.drill = the drill id; its results are kept in wdl:drills.
   Goal of a drill: finish under q.min minutes with zero mistakes (all rows ticked); the best such time is shown.
   Each drill has a module m: it is offered on the tracks that include that module (js/tracks.js). */
const DRILLS = (() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const steps = hp => hp.steps.map((x, i) => '- **' + (i + 1) + '.** ' + x).join('\n');
  /* ---- PHP drills: a "part" in the shape of js/exam-final.js, so PAPER.fromFinal and FINAL.grade work on it ---- */
  const { C, code, strs, tx, all, rows, clean } = FINAL.H;
  const post = body => ({ method: 'POST', body });
  const ck = (r, name) => r && r.setCookies.find(c => c.name === name);
  const INJ = 'x%27+OR+%271%27%3D%271';
  const pdoPart = {
    id: 'drill-pdo', label: 'PDO prepared statement', db: () => FINAL.DB,
    ref: ['**PDO:** [[new PDO($dsn, $user, $pass)]] · [[prepare]] · [[bindParam]] · [[execute]] · [[fetch]]', '**Form data:** [[$_POST]] · [[isset]]'],
    variants: [
      { key: 'students', table: 'students', cols: 'id, name, major, gpa', col: 'major', ph: 'major', field: 'major', good: 'CS', bad: 'XX', expect: ['Ali', 'Maryam', 'Omar'] },
      { key: 'products', table: 'products', cols: 'id, name, category, price, stock, rating', col: 'category', ph: 'category', field: 'category', good: 'Electronics', bad: 'Toys', expect: ['Calculator', 'Headphones', 'USB cable'] },
      { key: 'restaurants', table: 'restaurants', cols: 'id, name, cuisine, rating', col: 'cuisine', ph: 'cuisine', field: 'cuisine', good: 'Indian', bad: 'Greek', expect: ['Curry Leaf', 'Spice Route'] }
    ],
    spec: s => `**Drill · PDO prepared statement** (6 marks)

A form posts ${C(s.field)}. Write the PHP that runs **when it is posted** (table ${C(s.table)}: ${s.cols}):

1. Connect with ${C('new PDO("mysql:host=localhost;dbname=uob", "root", "")')}.
2. Prepare a SELECT of the ${C('name')} column where ${C(s.col)} equals the **named placeholder** ${C(':' + s.ph)}, ordered by name.
3. Bind ${C('$_POST["' + s.field + '"]')} with **bindParam**, then **execute**.
4. Print ${C('<ul id="out">')} with one ${C('<li>')} per name. If nothing was found, also print ${C('<p id="none">None</p>')}.`,
    starter: s => ({ php: `<?php\nif (isset($_POST["${s.field}"])) {\n\n}\n?>\n<form method="post">\n  ${s.field}: <input name="${s.field}"> <button type="submit">Find</button>\n</form>` }),
    model: s => ({ php: `<?php
if (isset($_POST["${s.field}"])) {
  $db = new PDO("mysql:host=localhost;dbname=uob", "root", "");
  $stmt = $db->prepare("SELECT name FROM ${s.table} WHERE ${s.col} = :${s.ph} ORDER BY name");
  $stmt->bindParam(':${s.ph}', $_POST["${s.field}"]);
  $stmt->execute();
  $n = 0;
  echo '<ul id="out">';
  while ($row = $stmt->fetch()) {
    echo "<li>" . $row["name"] . "</li>";
    $n++;
  }
  echo "</ul>";
  if ($n == 0) {
    echo '<p id="none">None</p>';
  }
}
?>
<form method="post">
  ${s.field}: <input name="${s.field}"> <button type="submit">Find</button>
</form>` }),
    requests: s => [{}, post(s.field + '=' + s.good), post(s.field + '=' + s.bad), post(s.field + '=' + INJ)],
    checks: s => [
      { d: 'Connects with new PDO("mysql:host=localhost;dbname=uob", "root", "")', pts: 1, skill: 'pdo-connect', t: (rs, src) => /new\s+PDO\s*\(\s*["']mysql:host=localhost;\s*dbname=uob(;[^"']*)?["']\s*,\s*["']root["']\s*,\s*(["']{2})\s*\)/.test(src),
        miss: 'Writing the host and the database as separate arguments ([[new PDO("localhost", "uob")]]): the first argument is ONE string, the DSN: [["mysql:host=localhost;dbname=uob"]].', missAr: 'تكتب الـ host والـ database كـ arguments منفصلة ([[new PDO("localhost", "uob")]]): أول argument هو string **واحد**، الـ DSN: [["mysql:host=localhost;dbname=uob"]].' },
      { d: `Prepares the SELECT with the placeholder :${s.ph}`, pts: 1, skill: 'prepare', t: (rs, src) => /->\s*prepare\s*\(/.test(code(src)) && new RegExp('SELECT[\\s\\S]*FROM\\s+' + s.table + '[\\s\\S]*WHERE\\s+' + s.col + '\\s*=\\s*:' + s.ph, 'i').test(strs(src)),
        miss: 'Putting quotes around the placeholder ([[\':' + s.ph + '\']] is just text) or gluing the value into the SQL. The placeholder is written bare: [[:' + s.ph + ']].', missAr: 'تحط quotes حول الـ placeholder ([[\':' + s.ph + '\']] يصير نص عادي) أو تلزق القيمة في الـ SQL. الـ placeholder ينكتب بدونها: [[:' + s.ph + ']].' },
      { d: `bindParam(':${s.ph}', $_POST["${s.field}"])`, pts: 1, skill: 'bindparam', t: (rs, src) => new RegExp('bindParam\\s*\\(\\s*[\'"]:' + s.ph + '[\'"]\\s*,\\s*\\$_POST\\s*\\[\\s*[\'"]' + s.field + '[\'"]').test(src),
        miss: '[[bindParam]] needs the placeholder name AND a variable: [[bindParam(\':' + s.ph + '\', $_POST["' + s.field + '"])]]. A different name than the placeholder binds nothing.', missAr: 'الـ [[bindParam]] يبي اسم الـ placeholder **و** متغيّر: [[bindParam(\':' + s.ph + '\', $_POST["' + s.field + '"])]]. اسم مختلف عن الـ placeholder ما يربط شي.' },
      { d: 'Calls execute()', pts: 1, skill: 'execute', t: (rs, src) => /->\s*execute\s*\(/.test(code(src)),
        miss: '[[prepare]] only prepares the statement: nothing runs, and nothing can be fetched, until [[execute()]].', missAr: 'الـ [[prepare]] يجهّز الـ statement بس: ما يشتغل شي، وما تقدر تسوي fetch، لين [[execute()]].' },
      { d: `The list for "${s.good}": ${s.expect.join(', ')}`, pts: 1, skill: 'fetch', t: rs => all(rs[1], '#out li').join('|') === s.expect.join('|'),
        miss: 'Calling [[fetch()]] once instead of in a [[while]] loop (only the first name appears), or forgetting [[ORDER BY name]].', missAr: 'تنادي [[fetch()]] مرة وحدة بدل [[while]] loop (يطلع أول اسم بس)، أو تنسى [[ORDER BY name]].' },
      { d: 'An unknown value and an injection attempt print "None" and no names', pts: 1, skill: 'result-html', t: rs => tx(rs[2], '#none') === 'None' && tx(rs[3], '#none') === 'None' && all(rs[2], '#out li').length === 0 && all(rs[3], '#out li').length === 0,
        miss: 'No "None" message when nothing is found, or building the SQL by gluing the input: [[x\' OR \'1\'=\'1]] then returns every row.', missAr: 'ما في رسالة "None" لما ما يلقى شي، أو تبني الـ SQL بلزق الـ input: [[x\' OR \'1\'=\'1]] يرجّع كل الصفوف.' }
    ]
  };
  const cookiePart = {
    id: 'drill-cookie', label: 'Cookie expiry',
    ref: ['**Cookies:** [[setcookie(name, value, time() + seconds)]] · [[$_COOKIE]] · [[isset]]', '**Seconds:** 1 minute = 60 · 1 hour = 3600 · 1 day = 86400'],
    variants: [
      { key: 'weeks', cookie: 'visitor', text: '3 weeks', secs: 3 * 7 * 24 * 60 * 60 },
      { key: 'hours', cookie: 'lang', text: '6 hours', secs: 6 * 60 * 60 },
      { key: 'days', cookie: 'theme', text: '2 days', secs: 2 * 24 * 60 * 60 },
      { key: 'month', cookie: 'promo', text: '30 days', secs: 30 * 24 * 60 * 60 }
    ],
    spec: s => `**Drill · Cookie expiry** (6 marks)

A form posts ${C('value')}. The PHP block is **above** the form (cookies are headers).

1. When a value is posted, save it in the cookie ${C(s.cookie)} so that it lasts **${s.text}** (work out the seconds yourself) and print ${C('<p id="msg">Saved</p>')}.
2. If the browser sent the cookie, print ${C('<p id="val">' + s.cookie + ': VALUE</p>')}.`,
    starter: s => ({ php: '<?php\n\n?>\n<form method="post">Value: <input name="value"> <button type="submit">Save</button></form>' }),
    model: s => ({ php: `<?php
if (isset($_POST["value"])) {
  setcookie("${s.cookie}", $_POST["value"], time() + ${s.secs});
  echo '<p id="msg">Saved</p>';
}
if (isset($_COOKIE["${s.cookie}"])) {
  echo '<p id="val">${s.cookie}: ' . $_COOKIE["${s.cookie}"] . '</p>';
}
?>
<form method="post">Value: <input name="value"> <button type="submit">Save</button></form>` }),
    requests: () => [{}, post('value=blue'), {}],
    checks: s => [
      { d: `Posting "blue" prints "Saved"`, pts: 1, skill: 'cookie-flow', t: rs => tx(rs[1], '#msg') === 'Saved',
        miss: 'Printing the message outside the [[if (isset($_POST["value"]))]]: it would also show on a plain visit.', missAr: 'تطبع الرسالة برّا الـ [[if (isset($_POST["value"]))]]: فتطلع حتى في الزيارة العادية.' },
      { d: `The cookie ${s.cookie} is set to "blue"`, pts: 1, skill: 'setcookie', t: rs => { const c = ck(rs[1], s.cookie); return !!c && c.value === 'blue'; },
        miss: 'Writing [[$_COOKIE["' + s.cookie + '"] = "blue"]]: assigning to [[$_COOKIE]] sends nothing to the browser. [[setcookie()]] does.', missAr: 'تكتب [[$_COOKIE["' + s.cookie + '"] = "blue"]]: الـ assign على [[$_COOKIE]] ما يرسل شي للـ browser. الـ [[setcookie()]] هو اللي يرسل.' },
      { d: `It lasts ${s.text}: ${s.secs} seconds from now`, pts: 2, skill: 'cookie-expiry', t: rs => { const c = ck(rs[1], s.cookie); return !!c && !!c.expires && Math.abs((c.expires - Date.now()) / 1000 - s.secs) < 120; },
        miss: 'Giving only the seconds ([[setcookie("x", "v", ' + s.secs + ')]] is the year 1970: already expired). The third argument is [[time() + seconds]]. 1 hour = 3600, 1 day = 86400.', missAr: 'تعطي الثواني بس ([[setcookie("x", "v", ' + s.secs + ')]] يعني سنة 1970: منتهي من قبل). الـ argument الثالث هو [[time() + seconds]]. الساعة = 3600 واليوم = 86400.' },
      { d: 'On the same request the value is not shown yet (the cookie arrives with the next request)', pts: 1, skill: 'cookie-timing', t: rs => !rs[1].doc.querySelector('#val') && !!rs[1].doc.querySelector('#msg'),
        miss: 'Expecting the new cookie in [[$_COOKIE]] on the same request: [[$_COOKIE]] holds what the browser sent with THIS request.', missAr: 'تتوقع الـ cookie الجديدة في [[$_COOKIE]] في نفس الـ request: الـ [[$_COOKIE]] فيه اللي أرسله الـ browser مع الـ request **هذا**.' },
      { d: `The next visit shows ${s.cookie}: blue`, pts: 1, skill: 'read-cookie', t: rs => tx(rs[2], '#val') === s.cookie + ': blue',
        miss: 'Reading [[$_COOKIE["' + s.cookie + '"]]] without [[isset]]: a warning on the first visit, when the cookie does not exist.', missAr: 'تقرا [[$_COOKIE["' + s.cookie + '"]]] بدون [[isset]]: warning في أول زيارة، لما الـ cookie مو موجودة.' }
    ]
  };
  const sessionPart = {
    id: 'drill-session', label: 'Session list as a table',
    ref: ['**Sessions:** [[session_start()]] · [[$_SESSION]] · [[isset]] · [[count]]', '**Loops:** [[foreach ($list as $x)]]'],
    variants: [
      { key: 'items', k: 'items', tag: 'ol', none: 'Nothing yet' },
      { key: 'notes', k: 'notes', tag: 'ul', none: 'No notes' },
      { key: 'names', k: 'names', tag: 'ol', none: 'No names yet' }
    ],
    spec: s => `**Drill · Session list** (6 marks)

A form posts ${C('entry')}. The PHP block is **above** the form.

1. Start the session.
2. If an entry is posted, **append** it to the session list ${C('$_SESSION["' + s.k + '"][]')}.
3. If the list does not exist (or is empty), print ${C('<p id="none">' + s.none + '</p>')}.
4. Otherwise print ${C('<' + s.tag + ' id="' + s.k + '">')} with one ${C('<li>')} per entry, using ${C('foreach')}.`,
    starter: s => ({ php: '<?php\n\n?>\n<form method="post">Entry: <input name="entry"> <button type="submit">Add</button></form>' }),
    model: s => ({ php: `<?php
session_start();
if (isset($_POST["entry"])) {
  $_SESSION["${s.k}"][] = $_POST["entry"];
}
if (!isset($_SESSION["${s.k}"]) || count($_SESSION["${s.k}"]) == 0) {
  echo '<p id="none">${s.none}</p>';
} else {
  echo '<${s.tag} id="${s.k}">';
  foreach ($_SESSION["${s.k}"] as $entry) {
    echo "<li>" . $entry . "</li>";
  }
  echo "</${s.tag}>";
}
?>
<form method="post">Entry: <input name="entry"> <button type="submit">Add</button></form>` }),
    requests: () => [{}, post('entry=Milk'), post('entry=Eggs'), {}],
    checks: s => [
      { d: 'Starts the session (session_start())', pts: 1, skill: 'session-start', t: (rs, src) => /session_start\s*\(\s*\)/.test(code(src)),
        miss: 'Forgetting [[session_start()]]: [[$_SESSION]] is then an ordinary array that is lost at the end of every request. It must come before any output.', missAr: 'تنسى [[session_start()]]: الـ [[$_SESSION]] يصير array عادي يروح في آخر كل request. ولازم يجي قبل أي output.' },
      { d: `First visit: "${s.none}"`, pts: 1, skill: 'isset-session', t: rs => tx(rs[0], '#none') === s.none,
        miss: 'Reading [[count($_SESSION["' + s.k + '"])]] without [[isset]]: a warning on the first visit, when the key does not exist yet.', missAr: 'تقرا [[count($_SESSION["' + s.k + '"])]] بدون [[isset]]: warning في أول زيارة، لما الـ key مو موجود للحين.' },
      { d: 'The posted entry is appended to the session list', pts: 1, skill: 'session-array', t: rs => !!rs[1].session && JSON.stringify(rs[1].session[s.k]) === JSON.stringify(['Milk']),
        miss: 'Writing [[$_SESSION["' + s.k + '"] = $_POST["entry"]]]: it replaces the list every time. Append with [[$_SESSION["' + s.k + '"][] = …]].', missAr: 'تكتب [[$_SESSION["' + s.k + '"] = $_POST["entry"]]]: يبدّل القائمة كل مرة. الإضافة تكون بـ [[$_SESSION["' + s.k + '"][] = …]].' },
      { d: 'After two posts the list shows Milk, Eggs', pts: 1, skill: 'session-table', t: rs => all(rs[2], '#' + s.k + ' li').join('|') === 'Milk|Eggs',
        miss: 'Printing the list before storing the new entry: the newest entry is missing until the next visit. Store first, then print.', missAr: 'تطبع القائمة قبل ما تخزّن الإدخال الجديد: آخر إدخال ما يطلع لين الزيارة الجاية. خزّن أول وبعدين اطبع.' },
      { d: 'A plain visit later still shows both entries', pts: 1, skill: 'session-persist', t: rs => all(rs[3], '#' + s.k + ' li').join('|') === 'Milk|Eggs',
        miss: 'Keeping the list in an ordinary variable ([[$items[] = …]]): it is gone at the end of the request. Only [[$_SESSION]] survives.', missAr: 'تحط القائمة في متغيّر عادي ([[$items[] = …]]): يروح في آخر الـ request. الـ [[$_SESSION]] بس يبقى.' },
      { d: 'Uses foreach, with no PHP warnings', pts: 1, skill: 'foreach', t: (rs, src) => /foreach\s*\(/.test(code(src)) && clean(rs) && !!rs[2].doc.querySelector('#' + s.k),
        miss: 'Looping with [[for ($i = 0; …)]] over an array whose keys are not guaranteed, or writing [[foreach ($_SESSION as …)]] (the whole session) instead of the list key.', missAr: 'تسوي loop بـ [[for ($i = 0; …)]] على array مو مضمون الـ keys حقه، أو تكتب [[foreach ($_SESSION as …)]] (الـ session كلها) بدل الـ key حق القائمة.' }
    ]
  };
  const phpDrill = (id, n, min, part, title, blurb) => ({
    id, n, min, php: true, m: 'php', title, blurb, part,
    make(v) {
      const s = v || pick(part.variants), q = PAPER.fromFinal(part, s, 0);
      return Object.assign(q, { id: 'drill-' + id + '-' + s.key, drill: id, title: 'Drill ' + n + ' · ' + part.label, marks: 6, min });
    }
  });

  const DR = [
    /* 1. a submit handler from memory (list item, table row, running total) */
    { id: 'handler', n: 1, min: 5, m: 'events',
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
    /* 2. picture -> three form controls */
    { id: 'controls', n: 2, min: 3, m: 'forms',
      title: { en: 'Picture to form controls', ar: 'من الصورة إلى عناصر form' },
      blurb: { en: 'Three controls from a picture: pick the right input type, connect each label with for and id, add required, min/max or a placeholder where the picture shows it. The goal: under 3 minutes with zero mistakes.', ar: 'ثلاث عناصر من صورة: اختار الـ input type الصح، واربط كل label بـ for و id، وأضف required أو min/max أو placeholder إذا الصورة تبيّنها. الهدف: أقل من 3 دقايق بدون أي غلط.' },
      make() { return PAPER.formDrill(); } },
    /* 3. goal -> CSS rule */
    { id: 'rules', n: 3, min: 4, m: 'css',
      title: { en: 'Goal to CSS rule', ar: 'من الهدف إلى CSS rule' },
      blurb: { en: 'Three goals on a given page: write the selector and the declaration for each (descendant, comma, attribute, first-child, box, font). The goal: under 4 minutes with zero mistakes.', ar: 'ثلاث أهداف على صفحة معطاة: اكتب الـ selector والـ declaration لكل واحد (descendant و comma و attribute و first-child و box و font). الهدف: أقل من 4 دقايق بدون أي غلط.' },
      make() { return PAPER.cssDrill(); } },
    /* 4. an array / string function */
    { id: 'function', n: 4, min: 3, m: 'events',
      title: { en: 'Array and string function', ar: 'function على array و string' },
      blurb: { en: 'One function: return a new array or a value and never change the original. The goal: under 3 minutes with zero mistakes.', ar: 'function وحدة: ترجّع array جديد أو قيمة وما تغيّر الأصلي أبد. الهدف: أقل من 3 دقايق بدون أي غلط.' },
      make(part) {
        const fp = part || pick(PAPER.FN);
        return {
          id: 'drill-function-' + fp.id, drill: 'function', title: 'Drill 4 · ' + fp.name + '()', marks: 3, min: 3,
          text: fp.text, ref: fp.ref, tabs: ['js'], starter: {}, exports: [fp.name], model: { js: fp.model },
          test: async (d, w) => ({ f: fp.test(w) }), rubric: PAPER.wrapRows(fp.rows, src => PAPER.fnSplit(src, fp.name).fn)
        };
      } },
    /* 5. cascade puzzle */
    { id: 'cascade', n: 5, min: 3, m: 'css',
      title: { en: 'Cascade puzzle', ar: 'لغز الـ cascade' },
      blurb: { en: 'Three rules fight over one heading: work out the winner by the score (ids, classes, elements), then write one rule with an id that beats them all. The goal: under 3 minutes with zero mistakes.', ar: 'ثلاث rules يتنافسون على عنوان واحد: اعرف الفايز بالدرجة (ids ثم classes ثم elements)، وبعدين اكتب rule وحدة بـ id تغلبهم كلهم. الهدف: أقل من 3 دقايق بدون أي غلط.' },
      make() { return PAPER.cascadeDrill(); } },
    phpDrill('pdo', 9, 6, pdoPart, { en: 'new PDO and a prepared SELECT', ar: 'new PDO و SELECT مجهّز (prepared)' },
      { en: 'Write the connection and a prepared SELECT with a named placeholder from memory: prepare, bindParam, execute, fetch. The goal: under 6 minutes with zero mistakes.', ar: 'اكتب الاتصال و SELECT مجهّز بـ named placeholder من الذاكرة: prepare و bindParam و execute و fetch. الهدف: أقل من 6 دقايق بدون أي غلط.' }),
    phpDrill('cookie', 10, 4, cookiePart, { en: 'setcookie with the right expiry', ar: 'setcookie بالـ expiry الصح' },
      { en: 'Save a cookie that lasts "3 weeks", "6 hours", "2 days" or "30 days": work out the seconds and use time() + seconds. The goal: under 4 minutes with zero mistakes.', ar: 'احفظ cookie تدوم "3 أسابيع" أو "6 ساعات" أو "يومين" أو "30 يوم": احسب الثواني واستخدم time() + seconds. الهدف: أقل من 4 دقايق بدون أي غلط.' }),
    phpDrill('session', 11, 5, sessionPart, { en: 'session_start, isset and a foreach table', ar: 'session_start و isset و جدول بـ foreach' },
      { en: 'Keep a list in $_SESSION: start the session, append, show a message when it is empty, otherwise print the list with foreach. The goal: under 5 minutes with zero mistakes.', ar: 'خلّ list في $_SESSION: ابدأ الـ session، وأضف، واعرض رسالة إذا فاضية، وإلا اطبع القائمة بـ foreach. الهدف: أقل من 5 دقايق بدون أي غلط.' })
  ];
  /* every drill made from every part: the model answer passes every row, a blank answer passes none */
  async function selfTest(out, noPhp) {
    const f = U.hiddenFrame();
    for (const dr of DR) {
      if (dr.php && noPhp) continue;
      for (const part of dr.variants ? dr.variants : dr.php ? dr.part.variants : dr.id === 'controls' || dr.id === 'rules' || dr.id === 'cascade' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : dr.id === 'handler' ? PAPER.HANDLERS.filter(h => h.submit) : PAPER.FN) {
        const q = dr.make(part), sum = q.rubric.reduce((a, r) => a + r.pts, 0);
        if (sum !== q.marks) out.push('drill ' + q.id + ': rubric adds up to ' + sum + ', not ' + q.marks);
        q.rubric.forEach((r, i) => { ['d', 'ar', 'miss', 'missAr', 'skill'].forEach(k => { if (!r[k]) out.push('drill ' + q.id + ' row ' + i + ': no ' + k); }); });
        (await PAPER.check(q, q.model, f)).forEach((ok, i) => { if (ok === false) out.push('drill ' + q.id + ' model fails row ' + i + ': ' + q.rubric[i].d); });
        q.rubric.forEach((r, i) => {
          if (r.t || !r.answer) return;
          let ok = false; try { ok = !!(r.fact && r.fact(f.contentDocument, f.contentWindow)); } catch (e) { ok = false; }
          if (!ok) out.push('drill ' + q.id + ' row ' + i + ': the model answer is not true in the browser: ' + r.answer);
          if (!q.modelNote || !q.modelNote.en.toLowerCase().includes(r.answer)) out.push('drill ' + q.id + ' row ' + i + ': modelNote does not say ' + r.answer);
        });
        (await PAPER.check(q, {}, f)).forEach((ok, i) => { if (ok === true) out.push('drill ' + q.id + ' blank passes row ' + i + ': ' + q.rubric[i].d); });
      }
    }
    f.remove();
  }
  return { list: DR, byId: id => DR.find(x => x.id === id), selfTest };
})();
