/* Q1 of the real-format papers: an HTML form from a picture (8 marks). The club sign-up (js/paper.js) is hand-written;
   the other variants are generated from a config: a heading, the form (action + method), five controls and a submit button.
   Each control group is one mark, so a variant is 1 (heading) + 1 (form) + 5 (controls) + 1 (submit) = 8.
     PAPER.FORM_ROWS    one row factory per control type (bilingual "Common mistake" notes)
     PAPER.formVariant  cfg -> a paper question (slot q1)
     PAPER.formDrill()  a random mini form of 3 controls, for drill 2
   A variant has at most one control of each type (text, email, password, number, date, textarea, select, checkbox)
   plus one radio group, so a row can find its control by type. */
(() => {
  const R = (pts, skill, d, ar, miss, missAr, t) => ({ pts, skill, d, ar, miss, missAr, t });
  const txt = el => (el && el.textContent || '').replace(/\s+/g, ' ').trim();
  const labelled = (doc, el) => !!el && ((el.id && [...doc.querySelectorAll('label[for]')].some(l => l.getAttribute('for') === el.id)) || !!el.closest('label'));
  const first = (d, sel, pred) => [...d.querySelectorAll(sel)].find(pred || (() => true));
  const labelMiss = 'The label is not connected: [[<label id="x">]] (id instead of for) or a [[for]] that does not match the input\'s id.';
  const labelMissAr = 'الـ label مو مربوط: [[<label id="x">]] (id بدل for) أو [[for]] ما يطابق الـ id حق الـ input.';

  /* ---------- one row per control type ---------- */
  const ROW = {
    text: f => R(1, 'label-for', `${f.label}: a text input, ${f.required ? '[[required]], ' : ''}${f.placeholder ? 'with a [[placeholder]], ' : ''}and a [[<label for>]] that matches its id.`, `${f.label}: input نصي، ${f.required ? '[[required]]، ' : ''}${f.placeholder ? 'مع [[placeholder]]، ' : ''}و [[<label for>]] يطابق الـ id حقه.`,
      '[[<label id="name">]] instead of [[<label for="name">]]: for must equal the input\'s id. Or leaving out [[required]] / the hint text.', '[[<label id="name">]] بدل [[<label for="name">]]: الـ for لازم يساوي الـ id حق الـ input. أو تنسى [[required]] / نص التلميح.',
      d => { const i = first(d, 'input', x => x.type === 'text'); return !!i && (!f.required || i.required) && (!f.placeholder || !!(i.getAttribute('placeholder') || '').trim()) && labelled(d, i); }),
    email: f => R(1, 'email-input', `${f.label}: [[type="email"]]${f.required ? ' with [[required]]' : ''}${f.placeholder ? ', a [[placeholder]]' : ''} and a connected label.`, `${f.label}: [[type="email"]]${f.required ? ' عليه [[required]]' : ''}${f.placeholder ? ' و [[placeholder]]' : ''} و label مربوط فيه.`,
      'Using [[type="text"]] for the email, or writing the hint as [[value="…"]] (that is real text the user must delete).', 'تستخدم [[type="text"]] للإيميل، أو تكتب التلميح كـ [[value="…"]] (هذا نص حقيقي المستخدم لازم يمسحه).',
      d => { const i = first(d, 'input[type=email]'); return !!i && (!f.required || i.required) && (!f.placeholder || !!(i.getAttribute('placeholder') || '').trim()) && labelled(d, i); }),
    password: f => R(1, 'password-input', `${f.label}: [[type="password"]]${f.required ? ' with [[required]]' : ''} and a connected label.`, `${f.label}: [[type="password"]]${f.required ? ' عليه [[required]]' : ''} و label مربوط فيه.`,
      '[[type="text"]] shows the password on the screen; [[type="pass"]] is not a type, so the browser falls back to a text box.', 'الـ [[type="text"]] يعرض كلمة السر على الشاشة؛ والـ [[type="pass"]] مو type موجود، فالـ browser يرجع يسوي مربع نص عادي.',
      d => { const i = first(d, 'input[type=password]'); return !!i && (!f.required || i.required) && labelled(d, i); }),
    number: f => R(1, 'number-minmax', `${f.label}: [[type="number"]] with [[min="${f.min}"]] and [[max="${f.max}"]]${f.required ? ' and [[required]]' : ''}, and a connected label.`, `${f.label}: [[type="number"]] مع [[min="${f.min}"]] و [[max="${f.max}"]]${f.required ? ' و [[required]]' : ''}، و label مربوط فيه.`,
      '[[min]] and [[max]] only work on [[type="number"]]. Writing the limits as one value ([[min="1-10"]]) or swapping the two numbers also loses the mark.', 'الـ [[min]] والـ [[max]] يشتغلون بس مع [[type="number"]]. وكتابة الحدود كقيمة وحدة ([[min="1-10"]]) أو قلب الرقمين بعد يضيّع الدرجة.',
      d => { const i = first(d, 'input[type=number]'); return !!i && i.getAttribute('min') === String(f.min) && i.getAttribute('max') === String(f.max) && (!f.required || i.required) && labelled(d, i); }),
    date: f => R(1, 'date-input', `${f.label}: [[type="date"]] and a connected label.`, `${f.label}: [[type="date"]] و label مربوط فيه.`,
      '[[type="text"]] with a hint "dd/mm/yyyy" is only text, and [[type="calendar"]] is not a type. The date picker comes from [[type="date"]].', 'الـ [[type="text"]] مع تلميح "dd/mm/yyyy" هو نص بس، والـ [[type="calendar"]] مو type موجود. الـ date picker يجي من [[type="date"]].',
      d => { const i = first(d, 'input[type=date]'); return !!i && labelled(d, i); }),
    textarea: f => R(1, 'textarea', `${f.label}: a [[<textarea>]] with its closing tag and a connected label.`, `${f.label}: [[<textarea>]] مع tag الإغلاق و label مربوط فيه.`,
      '[[<input type="textarea">]] is not a text area. [[<textarea />]] cannot be self-closed (the rest of the page becomes its text), and its text goes between the tags, not in [[value=]].', 'الـ [[<input type="textarea">]] مو text area. والـ [[<textarea />]] ما ينفع يتسكّر بنفسه (باقي الصفحة تصير نصه)، ونصه بين الـ tags مو في [[value=]].',
      (d, w, s) => { const i = d.querySelector('textarea'); return !!i && /<textarea[^>]*>[\s\S]*?<\/textarea>/i.test(s.html) && labelled(d, i); }),
    select: f => R(1, 'select', `${f.label}: a labelled [[<select>]] with ${f.options.length} [[<option>]]s.`, `${f.label}: [[<select>]] له label وفيه ${f.options.length} [[<option>]].`,
      '[[<input type="drop">]] or [[type="select"]]: a drop-down is the [[<select>]] element with [[<option>]] children.', 'تكتب [[<input type="drop">]] أو [[type="select"]]: القائمة المنسدلة هي عنصر [[<select>]] وداخله [[<option>]].',
      d => { const s = d.querySelector('select'); return !!s && s.querySelectorAll('option').length === f.options.length && [...s.querySelectorAll('option')].every(o => txt(o)) && labelled(d, s); }),
    radio: f => R(1, 'radio-group', `${f.legend}: ${f.options.length} radios with the **same** name, the values ${f.options.map(o => o[0]).join(', ')}, each with a label.`, `${f.legend}: ${f.options.length} radio بـ **نفس** الـ name، والقيم ${f.options.map(o => o[0]).join(' و ')}، وكل واحد له label.`,
      'Only one radio, or radios with different names (then several can be chosen), or no value (the server receives "on").', 'radio واحد بس، أو أسماء مختلفة (فتقدر تختار أكثر من واحد)، أو بدون value (الـ server يستلم "on").',
      d => { const r = [...d.querySelectorAll('input[type=radio]')]; return r.length === f.options.length && !!r[0].name && r.every(x => x.name === r[0].name && labelled(d, x)) && f.options.every(o => r.some(x => x.getAttribute('value') === o[0])); }),
    checkbox: f => R(1, 'checkbox', `${f.label}: an [[<input type="checkbox">]] with a connected label.`, `${f.label}: [[<input type="checkbox">]] مع label مربوط فيه.`,
      'Writing [[type="check"]] or a [[<checkbox>]] tag: a checkbox is an input. Or a label that is not connected.', 'تكتب [[type="check"]] أو tag اسمه [[<checkbox>]]: الـ checkbox هو input. أو label مو مربوط.',
      d => { const c = first(d, 'input[type=checkbox]'); return !!c && labelled(d, c); })
  };

  /* ---------- HTML of the model answer and of the picture ---------- */
  const optAttr = f => (f.required ? ' required' : '') + (f.placeholder ? ` placeholder="${f.placeholder}"` : '');
  const modelBlock = f => {
    if (f.type === 'radio') return `  <p>${f.legend}</p>\n` + f.options.map((o, i) => `  <input type="radio" id="${f.name}${i + 1}" name="${f.name}" value="${o[0]}">\n  <label for="${f.name}${i + 1}">${o[1]}</label>`).join('\n');
    if (f.type === 'checkbox') return `  <input type="checkbox" id="${f.id}" name="${f.id}" value="yes">\n  <label for="${f.id}">${f.label}</label>`;
    if (f.type === 'select') return `  <label for="${f.id}">${f.label}</label>\n  <select id="${f.id}" name="${f.id}">\n${f.options.map(o => `    <option value="${o.toLowerCase().replace(/\s+/g, '-')}">${o}</option>`).join('\n')}\n  </select>`;
    if (f.type === 'textarea') return `  <label for="${f.id}">${f.label}</label>\n  <textarea id="${f.id}" name="${f.id}" rows="4"></textarea>`;
    const extra = f.type === 'number' ? ` min="${f.min}" max="${f.max}"` : '';
    return `  <label for="${f.id}">${f.label}</label>\n  <input type="${f.type}" id="${f.id}" name="${f.id}"${extra}${optAttr(f)}>`;
  };
  const modelHtml = c => `<h${c.level}>${c.title}</h${c.level}>\n<form action="${c.action}" method="${c.method}">\n${c.fields.map(modelBlock).join('\n\n')}\n\n  <button type="submit">${c.submit}</button>\n</form>`;
  const PIC_CSS = `body { font: 15px/1.4 Arial, sans-serif; margin: 14px; color: #111; background: #fff; }
h1, h2, h3 { margin: 0 0 12px; }
.r { display: flex; align-items: center; gap: 10px; margin: 0 0 8px; }
.r.t { align-items: flex-start; }
.r label { font-weight: bold; flex: 0 0 118px; }
.r input, .r select, .r textarea { padding: 4px 6px; flex: 0 1 250px; min-width: 0; font: inherit; }
p { margin: 10px 0 4px; font-weight: bold; }
.c { margin: 0 0 6px; }
button { margin-top: 8px; padding: 6px 14px; font: inherit; }`;
  const picBlock = f => {
    if (f.type === 'radio') return `<p>${f.legend}</p>\n` + f.options.map(o => `<div class="c"><input type="radio" name="${f.name}"> ${o[1]}</div>`).join('\n');
    if (f.type === 'checkbox') return `<div class="c"><input type="checkbox"> ${f.label}</div>`;
    if (f.type === 'select') return `<div class="r"><label>${f.label}</label><select>${f.options.map(o => `<option>${o}</option>`).join('')}</select></div>`;
    if (f.type === 'textarea') return `<div class="r t"><label>${f.label}</label><textarea rows="3"></textarea></div>`;
    return `<div class="r"><label>${f.label}</label><input type="${f.type}"${f.placeholder ? ` placeholder="${f.placeholder}"` : ''}${f.type === 'number' ? ` min="${f.min}" max="${f.max}"` : ''}></div>`;
  };
  const picHeight = c => 70 + c.fields.reduce((a, f) => a + (f.type === 'radio' ? 30 + 27 * f.options.length : f.type === 'textarea' ? 84 : f.type === 'checkbox' ? 27 : 38), 0) + 40;
  const picture = c => ({ height: picHeight(c), css: PIC_CSS, html: `<h${c.level}>${c.title}</h${c.level}>\n${c.fields.map(picBlock).join('\n')}\n<button>${c.submit}</button>` });

  /* ---------- the task text ---------- */
  const bullet = f => ({
    text: () => `- **${f.label}**: a text box${f.required ? ' that must be filled in' : ''}${f.placeholder ? ', showing the hint text from the picture' : ''}.`,
    email: () => `- **${f.label}**: an email box${f.required ? ' that must be filled in' : ''}${f.placeholder ? ', showing the hint text from the picture' : ''}.`,
    password: () => `- **${f.label}**: a box for a password (the letters must not be readable)${f.required ? ', which must be filled in' : ''}.`,
    number: () => `- **${f.label}**: a box that accepts only numbers from **${f.min}** to **${f.max}**${f.required ? ' and must be filled in' : ''}.`,
    date: () => `- **${f.label}**: a date box.`,
    textarea: () => `- **${f.label}**: a box for several lines of text.`,
    select: () => `- **${f.label}**: a drop-down list with the ${f.options.length} options shown.`,
    radio: () => `- **${f.legend}**: ${f.options.length} radio buttons, and only one of them can be chosen. Their values are ${f.options.map(o => '**' + o[0] + '**').join(', ')}.`,
    checkbox: () => `- A checkbox for "${f.label}".`
  }[f.type])();
  const textOf = c => `The picture shows ${c.intro}. Write the HTML for it (the body content only).

- A level-${c.level} heading with the text shown.
- The form sends its data to **${c.action}** using **${c.method.toUpperCase()}**.
${c.fields.map(bullet).join('\n')}
- A submit button with the text shown.

Every control must have a label connected to it.`;

  /* ---------- a variant ---------- */
  const fieldRows = c => c.fields.map(f => ROW[f.type](f));
  const headRows = c => [
    R(1, 'heading', `A level-${c.level} heading [[<h${c.level}>]] with the text "${c.title}", closed.`, `عنوان [[<h${c.level}>]] فيه النص "${c.title}"، ومسكّر.`,
      `Using [[<p><b>]] or [[<header>]] instead of a heading tag, or a different level (the picture asks for h${c.level}).`, `تستخدم [[<p><b>]] أو [[<header>]] بدل tag العنوان، أو مستوى ثاني (الصورة تبي h${c.level}).`,
      (d, w, s) => new RegExp(c.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(txt(d.querySelector('h' + c.level))) && new RegExp('</h' + c.level + '>', 'i').test(s.html)),
    R(1, 'form-action', `[[<form action="${c.action}" method="${c.method}">]], closed with [[</form>]].`, `[[<form action="${c.action}" method="${c.method}">]]، ويتسكّر بـ [[</form>]].`,
      `Putting action or method on the button, writing [[method="send"]], or forgetting [[</form>]]. This form uses ${c.method.toUpperCase()}.`, `تحط الـ action أو الـ method على الزر، أو تكتب [[method="send"]]، أو تنسى [[</form>]]. هذا الـ form يستخدم ${c.method.toUpperCase()}.`,
      (d, w, s) => { const f = d.querySelector('form'); return !!f && (f.getAttribute('action') || '').trim() === c.action && (f.getAttribute('method') || '').toLowerCase() === c.method && /<\/form>/i.test(s.html); })
  ];
  const submitRow = c => R(1, 'submit', `A submit button with [[type="submit"]] written and the text "${c.submit}".`, `زر submit مكتوب فيه [[type="submit"]] والنص "${c.submit}".`,
    `[[type="button"]] does not submit the form; [[<input type="submit">]] needs [[value="${c.submit}"]] for its text.`, `الـ [[type="button"]] ما يرسل الـ form، والـ [[<input type="submit">]] نصه يكون في [[value="${c.submit}"]].`,
    d => [...d.querySelectorAll('button, input')].some(b => (b.getAttribute('type') || '').toLowerCase() === 'submit' && new RegExp(c.submit, 'i').test(b.tagName === 'INPUT' ? b.value : txt(b))));
  function formVariant(c) {
    const html = modelHtml(c);
    return {
      id: c.id, slot: 'q1', m: 'forms', kind: 'web', title: 'Q1 · HTML form from a picture', scenario: `${c.title} (${c.what})`, marks: 8, min: 18,
      text: textOf(c), picture: picture(c), tabs: ['html'], starter: { html: '' }, model: { html },
      rubric: [...headRows(c), ...fieldRows(c), submitRow(c)]
    };
  }

  const VARIANTS = [
    { id: 'q1-gym', what: 'gym', level: 1, title: 'Join Bahrain Fit', intro: 'the membership form of a gym', action: 'register.php', method: 'post', submit: 'Join the gym', fields: [
      { type: 'text', id: 'member', label: 'Member name', required: true },
      { type: 'number', id: 'age', label: 'Age', min: 16, max: 70, required: true },
      { type: 'radio', name: 'plan', legend: 'Plan', options: [['monthly', 'Monthly'], ['yearly', 'Yearly']] },
      { type: 'checkbox', id: 'trainer', label: 'Add a personal trainer' },
      { type: 'select', id: 'branch', label: 'Branch', options: ['Manama', 'Riffa', 'Muharraq'] }] },
    { id: 'q1-library', what: 'university library', level: 2, title: 'Library Search', intro: 'the search form of a university library', action: 'search.php', method: 'get', submit: 'Search', fields: [
      { type: 'text', id: 'keyword', label: 'Keyword', required: true, placeholder: 'Title or author' },
      { type: 'select', id: 'category', label: 'Category', options: ['Fiction', 'Science', 'History'] },
      { type: 'radio', name: 'format', legend: 'Format', options: [['book', 'Printed book'], ['ebook', 'E-book']] },
      { type: 'number', id: 'limit', label: 'Max results', min: 1, max: 50 },
      { type: 'checkbox', id: 'available', label: 'Only books available now' }] },
    { id: 'q1-course', what: 'department', level: 2, title: 'Course Registration', intro: 'the course registration form of a department', action: 'enroll.php', method: 'post', submit: 'Register', fields: [
      { type: 'text', id: 'sid', label: 'Student ID', required: true, placeholder: '2023xxxx' },
      { type: 'select', id: 'course', label: 'Course', options: ['ITCS333', 'ITCS214', 'ITCS285'] },
      { type: 'radio', name: 'semester', legend: 'Semester', options: [['1', 'First'], ['2', 'Second'], ['summer', 'Summer']] },
      { type: 'number', id: 'credits', label: 'Credits', min: 1, max: 6, required: true },
      { type: 'textarea', id: 'notes', label: 'Notes' }] },
    { id: 'q1-event', what: 'concert booking', level: 3, title: 'Book Your Seat', intro: 'the booking form of a concert', action: 'book.php', method: 'post', submit: 'Book now', fields: [
      { type: 'text', id: 'guest', label: 'Guest name', required: true },
      { type: 'number', id: 'tickets', label: 'Tickets', min: 1, max: 10, required: true },
      { type: 'date', id: 'day', label: 'Event date' },
      { type: 'radio', name: 'seat', legend: 'Seat type', options: [['standard', 'Standard'], ['vip', 'VIP']] },
      { type: 'password', id: 'pin', label: 'Booking PIN', required: true }] },
    { id: 'q1-job', what: 'software company', level: 2, title: 'Job Application', intro: 'the application form of a software company', action: 'apply.php', method: 'post', submit: 'Send application', fields: [
      { type: 'text', id: 'fullname', label: 'Full name', required: true },
      { type: 'email', id: 'email', label: 'Email', required: true, placeholder: 'name@example.com' },
      { type: 'textarea', id: 'letter', label: 'Cover letter' },
      { type: 'select', id: 'position', label: 'Position', options: ['Developer', 'Designer', 'Tester'] },
      { type: 'checkbox', id: 'relocate', label: 'I can relocate' }] }
  ];
  VARIANTS.forEach(c => PAPER.QS.push(formVariant(c)));

  /* ---------- drill 2: a random mini form of 3 controls ---------- */
  const POOL = {
    text: [{ type: 'text', id: 'city', label: 'City', required: true }, { type: 'text', id: 'nick', label: 'Nickname', placeholder: 'Your nickname' }],
    email: [{ type: 'email', id: 'mail', label: 'Email', required: true, placeholder: 'you@example.com' }],
    password: [{ type: 'password', id: 'secret', label: 'Password', required: true }],
    number: [{ type: 'number', id: 'qty', label: 'Quantity', min: 1, max: 20, required: true }, { type: 'number', id: 'year', label: 'Year', min: 1, max: 4 }],
    date: [{ type: 'date', id: 'when', label: 'Date' }],
    textarea: [{ type: 'textarea', id: 'msg', label: 'Message' }],
    select: [{ type: 'select', id: 'size', label: 'Size', options: ['Small', 'Medium', 'Large'] }, { type: 'select', id: 'color', label: 'Colour', options: ['Red', 'Green', 'Blue', 'Black'] }],
    radio: [{ type: 'radio', name: 'delivery', legend: 'Delivery', options: [['pickup', 'Pickup'], ['home', 'Home delivery']] }, { type: 'radio', name: 'level', legend: 'Level', options: [['easy', 'Easy'], ['mid', 'Medium'], ['hard', 'Hard']] }],
    checkbox: [{ type: 'checkbox', id: 'gift', label: 'This is a gift' }, { type: 'checkbox', id: 'terms', label: 'I accept the terms' }]
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function formDrill() {
    const types = Object.keys(POOL).sort(() => Math.random() - 0.5).slice(0, 3), fields = types.map(t => pick(POOL[t]));
    const c = { level: 2, title: '', fields, submit: 'Send' };
    const body = fields.map(modelBlock).join('\n\n');
    return {
      id: 'drill-controls-' + types.join('-'), drill: 'controls', title: 'Drill 2 · Picture → form controls', marks: 3, min: 3,
      text: 'The picture shows three controls of a form. Write the HTML for them (no heading, no form tag).\n\n' + fields.map(bullet).join('\n') + '\n\nEvery control must have a label connected to it.',
      picture: { height: 70 + fields.reduce((a, f) => a + (f.type === 'radio' ? 30 + 27 * f.options.length : f.type === 'textarea' ? 84 : f.type === 'checkbox' ? 27 : 38), 0), css: PIC_CSS, html: fields.map(picBlock).join('\n') },
      tabs: ['html'], starter: { html: '' }, model: { html: body }, rubric: fieldRows(c)
    };
  }
  PAPER.FORM_ROWS = ROW; PAPER.formVariant = formVariant; PAPER.formDrill = formDrill;
})();
