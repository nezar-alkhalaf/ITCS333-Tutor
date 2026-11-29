/* Q2 of the real-format papers: CSS from a given page (8 marks) = (a) four rules (4) + (b) the link line (2) + (c) cascade (2).
   The club page of js/paper.js is hand-written; the other variants share one page skeleton (heading, two cards, a table, a note with two links)
   and rotate the rules, so the same pattern shows up in a new form each time:
     rule 3 (1 mark): descendant (.card p italic) | grouping (h1, th centred) | attribute (a[href^="https"]) | first-child (first row bold)
     rule 4 (0.5 + 0.5): even or odd rows + :hover on the table body
     (c) cascade: three given rules, three kinds: tie (later wins) | class beats elements | two classes beat one class even when written first
   PAPER.cssVariant(cfg) -> paper question; PAPER.cssDrill() (drill 3, three rules); PAPER.cascadeDrill() (drill 5, the cascade only). */
(() => {
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rgbOf = (d, w, name) => { const x = d.createElement('span'); x.style.color = name; d.body.appendChild(x); const c = w.getComputedStyle(x).color; x.remove(); return c; };
  const hexRgb = h => { const n = parseInt(h.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
  const norm = x => x.replace(/\s+/g, ' ');

  /* ---------- the page ---------- */
  const rulesOf = c => {
    const A = c.cols, S = c.sec, K = c.card;
    return [
      [`.${K} h3   { color: ${A[0]}; }\n    .${S} h3 { color: ${A[1]}; }\n    article h3 { color: ${A[2]}; }`, 1],
      [`h3 { color: ${A[0]}; }\n    .${K} h3 { color: ${A[1]}; }\n    article h3 { color: ${A[2]}; }`, 1],
      [`.${S} .${K} h3 { color: ${A[0]}; }\n    .${K} h3 { color: ${A[1]}; }\n    h3 { color: ${A[2]}; }`, 0]
    ][c.cascade];
  };
  const givenRules = c => rulesOf(c)[0].split('\n').map(x => x.trim());
  const winner = c => c.cols[[1, 1, 0][c.cascade]];
  const why = c => [
    { en: `Both [[.${c.card} h3]] and [[.${c.sec} h3]] match and both score (0,1,1); [[article h3]] scores only (0,0,2). On a tie the later rule wins, so [[.${c.sec} h3]] → ${c.cols[1]}.`, ar: `الـ [[.${c.card} h3]] والـ [[.${c.sec} h3]] الثنتين ينطبقون ودرجتهم (0,1,1)، والـ [[article h3]] درجته (0,0,2) بس. وإذا تعادلوا يفوز اللي مكتوب بعد، فـ [[.${c.sec} h3]] ← ${c.cols[1]}.` },
    { en: `[[.${c.card} h3]] scores (0,1,1); [[article h3]] and [[h3]] score only (0,0,2) and (0,0,1). One class beats any number of element names, even when those rules are written later, so → ${c.cols[1]}.`, ar: `الـ [[.${c.card} h3]] درجته (0,1,1)، والـ [[article h3]] و [[h3]] درجتهم (0,0,2) و (0,0,1) بس. class واحد يغلب أي عدد من أسماء الـ elements حتى لو الـ rules مكتوبة بعد، فـ ← ${c.cols[1]}.` },
    { en: `[[.${c.sec} .${c.card} h3]] scores (0,2,1); [[.${c.card} h3]] scores (0,1,1). More specific wins even though it is written first, so → ${c.cols[0]}.`, ar: `الـ [[.${c.sec} .${c.card} h3]] درجته (0,2,1)، والـ [[.${c.card} h3]] درجته (0,1,1). الأكثر تحديدًا يفوز حتى لو مكتوب أول، فـ ← ${c.cols[0]}.` }
  ][c.cascade];
  const page = c => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${c.title}</title>
  <style>
    ${rulesOf(c)[0]}
  </style>
</head>
<body>
  <h1>${c.title}</h1>
  <section class="${c.sec}">
    <article class="${c.card}" id="${c.id}">
      <h3>${c.items[0][0]}</h3>
      <p>${c.items[0][1]}</p>
    </article>
    <article class="${c.card}">
      <h3>${c.items[1][0]}</h3>
      <p>${c.items[1][1]}</p>
    </article>
  </section>
  <table>
    <thead>
      <tr><th>${c.head[0]}</th><th>${c.head[1]}</th></tr>
    </thead>
    <tbody>
${c.rows.map(r => `      <tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('\n')}
    </tbody>
  </table>
  <p class="note">${c.note} <a href="https://${c.ext[0]}">${c.ext[1]}</a> · <a href="${c.int[0]}">${c.int[1]}</a></p>
</body>
</html>`;
  const withLink = h => h.replace(/(<title>[^\n]*<\/title>\n)/, '$1  <link rel="stylesheet" href="styles.css">\n');

  /* ---------- the four kinds of rule ---------- */
  const rule = (kind, c) => ({
    font: {
      pts: 1, skill: 'body-font', css: `body {\n  font-family: ${c.font[0].includes(' ') ? '"' + c.font[0] + '"' : c.font[0]}, ${c.font[1]};\n}`,
      text: `The whole page uses the font **${c.font[0]}**, with **${c.font[1]}** as the backup.`,
      d: `A rule for the whole page ([[body]]) with [[font-family: ${c.font[0]}, ${c.font[1]};]].`, ar: `rule للصفحة كلها ([[body]]) فيها [[font-family: ${c.font[0]}, ${c.font[1]};]].`,
      miss: 'Setting the font on one element or class only (for example [[p]]): the headings and the table keep the old font. Write it on [[body]].', missAr: 'تحط الـ font على عنصر أو class واحد بس (مثلًا [[p]]): العناوين والجدول يبقون بالخط القديم. اكتبها على [[body]].',
      t: (d, w, s) => new RegExp('(^|[}\\s,])(body|html|\\*)\\s*(,[^{]*)?\\{[^}]*font(-family)?\\s*:[^;}]*' + esc(c.font[0].toLowerCase()).replace(/ /g, '\\s*') + '[^;}]*' + esc(c.font[1]), 'i').test(s.css)
    },
    box: {
      pts: 1, skill: 'card-box', css: `.${c.card} {\n  background-color: ${c.box[0]};\n  padding: ${c.box[1]}px;\n  border: ${c.box[2]}px ${c.box[3]} ${c.box[4]};\n}`,
      text: `Every ${c.cardWord} has the background colour **${c.box[0]}**, **${c.box[1]}px** of padding on all four sides, and a **${c.box[2]}px ${c.box[3]}** border of colour **${c.box[4]}**.`,
      d: `[[.${c.card}]] with [[background-color: ${c.box[0]};]], [[padding: ${c.box[1]}px;]] and [[border: ${c.box[2]}px ${c.box[3]} ${c.box[4]};]] (all three).`, ar: `[[.${c.card}]] فيها [[background-color: ${c.box[0]};]] و [[padding: ${c.box[1]}px;]] و [[border: ${c.box[2]}px ${c.box[3]} ${c.box[4]};]] (الثلاثة).`,
      miss: `[[border: ${c.box[2]}px ${c.box[4]};]] draws no border: the style word [[${c.box[3]}]] is missing. Or [[padding: ${c.box[1]}px, ${c.box[1]}px;]] with a comma.`, missAr: `الـ [[border: ${c.box[2]}px ${c.box[4]};]] ما يرسم border: ناقص كلمة الـ style وهي [[${c.box[3]}]]. أو [[padding: ${c.box[1]}px, ${c.box[1]}px;]] بفاصلة.`,
      t: (d, w) => { const k = [...d.querySelectorAll('.' + c.card)]; return k.length === 2 && k.every(e => { const x = w.getComputedStyle(e); return x.backgroundColor === hexRgb(c.box[0]) && ['Top', 'Right', 'Bottom', 'Left'].every(z => x['padding' + z] === c.box[1] + 'px') && x.borderTopWidth === c.box[2] + 'px' && x.borderTopStyle === c.box[3] && x.borderTopColor === hexRgb(c.box[4]); }); }
    },
    descendant: {
      pts: 1, skill: 'descendant-selector', css: `.${c.card} p {\n  font-style: italic;\n}`,
      text: `Only the paragraphs **inside the ${c.cardWord}s** are in italic.`,
      d: `[[.${c.card} p { font-style: italic; }]]: only the paragraphs inside the ${c.cardWord}s.`, ar: `[[.${c.card} p { font-style: italic; }]]: الـ paragraphs اللي داخل الـ ${c.cardWord}s بس.`,
      miss: `[[p { font-style: italic; }]] also changes the paragraph under the table. The space in [[.${c.card} p]] means "a p inside a .${c.card}". And the property is [[font-style]], not [[font-italic]].`, missAr: `الـ [[p { font-style: italic; }]] يغيّر الـ paragraph اللي تحت الجدول بعد. والمسافة في [[.${c.card} p]] تعني "p داخل .${c.card}". والـ property اسمها [[font-style]] مو [[font-italic]].`,
      t: (d, w) => [...d.querySelectorAll('.' + c.card + ' p')].length === 2 && [...d.querySelectorAll('.' + c.card + ' p')].every(x => w.getComputedStyle(x).fontStyle === 'italic') && w.getComputedStyle(d.querySelector('p.note')).fontStyle !== 'italic' && w.getComputedStyle(d.querySelector('.' + c.card + ' h3')).fontStyle !== 'italic'
    },
    group: {
      pts: 1, skill: 'grouping-selector', css: 'h1, th {\n  text-align: center;\n}',
      text: 'The page heading ([[h1]]) and the table headings ([[th]]) are centred, with **one** rule.',
      d: '[[h1, th { text-align: center; }]]: one rule, selectors separated by a comma.', ar: '[[h1, th { text-align: center; }]]: rule وحدة، والـ selectors مفصولة بفاصلة.',
      miss: '[[h1 th { … }]] (a space) means "a th inside an h1": it matches nothing. Separate the selectors with a comma. Or [[text-align: middle;]]: the value is [[center]].', missAr: 'الـ [[h1 th { … }]] (بمسافة) تعني "th داخل h1": ما تطابق شي. افصل الـ selectors بفاصلة. أو [[text-align: middle;]]: القيمة هي [[center]].',
      t: (d, w, s) => [...d.querySelectorAll('h1, th')].length === 3 && [...d.querySelectorAll('h1, th')].every(x => w.getComputedStyle(x).textAlign === 'center') && w.getComputedStyle(d.querySelector('td')).textAlign !== 'center' && w.getComputedStyle(d.querySelector('p.note')).textAlign !== 'center' && /h1\s*,\s*th|th\s*,\s*h1/i.test(s.css)
    },
    attr: {
      pts: 1, skill: 'attribute-selector', css: 'a[href^="https"] {\n  color: #b00020;\n}',
      text: 'Only the links whose address starts with **https** are coloured **#b00020**.',
      d: '[[a[href^="https"] { color: #b00020; }]]: an attribute selector on [[href]] that starts with https.', ar: '[[a[href^="https"] { color: #b00020; }]]: attribute selector على الـ [[href]] يبدأ بـ https.',
      miss: 'A rule on every [[a]] also colours the second link. The test goes inside square brackets: [[a[href^="https"]]]. Or [[a.https]], which needs a class that does not exist.', missAr: 'الـ rule على كل [[a]] تلوّن الـ link الثاني بعد. الشرط يكون بين الأقواس المربعة: [[a[href^="https"]]]. أو [[a.https]] اللي تحتاج class مو موجود.',
      t: d => { const [a, b] = [...d.querySelectorAll('.note a')]; const w = d.defaultView; return !!a && !!b && w.getComputedStyle(a).color === 'rgb(176, 0, 32)' && w.getComputedStyle(b).color !== 'rgb(176, 0, 32)'; }
    },
    first: {
      pts: 1, skill: 'first-child', css: 'tbody tr:first-child {\n  font-weight: bold;\n}',
      text: 'Only the **first row** of the table body is bold.',
      d: '[[tbody tr:first-child { font-weight: bold; }]]: the first row of the table body only.', ar: '[[tbody tr:first-child { font-weight: bold; }]]: أول صف في الـ table body بس.',
      miss: '[[tr:first-child]] without [[tbody]] also catches the header row, and [[td:first-child]] bolds the first cell of every row. Or [[font-weight: bolder]] typed as [[font: bold]] (that resets the font).', missAr: 'الـ [[tr:first-child]] بدون [[tbody]] تمسك صف العناوين بعد، والـ [[td:first-child]] تسوّي أول خلية في كل صف bold. أو تكتب [[font: bold]] بدل [[font-weight: bold]] (هذي تصفّر الـ font).',
      t: (d, w, s) => { const r = [...d.querySelectorAll('tbody tr')]; if (!/tbody\s*(>\s*)?tr\s*:(first-child|nth-child\(\s*1\s*\))/i.test(s.css)) return false; const bold = e => parseInt(w.getComputedStyle(e).fontWeight, 10) >= 600; return r.length === 4 && [...r[0].children].every(bold) && r.slice(1).every(x => [...x.children].every(y => !bold(y))); }
    }
  }[kind]);
  const stripe = c => [{
    pts: 0.5, skill: 'nth-child', css: `tbody tr:nth-child(${c.stripe}) {\n  background-color: ${c.cols2[0]};\n}`,
    d: `[[tbody tr:nth-child(${c.stripe})]] with [[background-color: ${c.cols2[0]};]].`, ar: `[[tbody tr:nth-child(${c.stripe})]] فيها [[background-color: ${c.cols2[0]};]].`,
    miss: `[[nth-child]] is a pseudo-class written after the selector with a colon: [[tr:nth-child(${c.stripe})]]. It is not a property, and not [[tr.nth-child]]. ${c.stripe === 'odd' ? 'Odd means rows 1 and 3.' : 'Even means rows 2 and 4.'}`, missAr: `الـ [[nth-child]] هي pseudo-class تنكتب بعد الـ selector بنقطتين: [[tr:nth-child(${c.stripe})]]. مو property، ومو [[tr.nth-child]]. ${c.stripe === 'odd' ? 'الـ odd هي الصفوف 1 و 3.' : 'الـ even هي الصفوف 2 و 4.'}`,
    t: (d, w) => { const r = [...d.querySelectorAll('tbody tr')], on = c.stripe === 'odd' ? [0, 2] : [1, 3], off = c.stripe === 'odd' ? [1, 3] : [0, 2]; return r.length === 4 && on.every(i => w.getComputedStyle(r[i]).backgroundColor === hexRgb(c.cols2[0])) && off.every(i => w.getComputedStyle(r[i]).backgroundColor !== hexRgb(c.cols2[0])); }
  }, {
    pts: 0.5, skill: 'hover', css: `tbody tr:hover {\n  background-color: ${c.cols2[1]};\n}`,
    d: `[[tbody tr:hover]] with [[background-color: ${c.cols2[1]};]].`, ar: `[[tbody tr:hover]] فيها [[background-color: ${c.cols2[1]};]].`,
    miss: '[[:hover]] needs the colon and goes on the row, not on the table: [[table:hover]] would colour the whole table, and [[tr:hover]] would also colour the header row.', missAr: 'الـ [[:hover]] يبي النقطتين وينحط على الصف، مو على الجدول: [[table:hover]] يلوّن الجدول كله، و [[tr:hover]] يلوّن صف العناوين بعد.',
    t: d => { const rows = [...d.querySelectorAll('tbody tr')]; return rows.length === 4 && rows.every(r => PAPER.hoverBg(d, r) === hexRgb(c.cols2[1])) && PAPER.hoverBg(d, d.querySelector('thead tr')) !== hexRgb(c.cols2[1]); }
  }];
  const stripeText = c => `In the table body, the **${c.stripe}** rows have the background colour **${c.cols2[0]}**, and any row of the table body turns **${c.cols2[1]}** when the mouse is over it.`;

  /* ---------- (b) the link and (c) the cascade ---------- */
  const linkRows = () => [{
    pts: 1, skill: 'link-tag', d: '[[<link rel="stylesheet" href="styles.css">]]: both [[rel]] and [[href]].', ar: '[[<link rel="stylesheet" href="styles.css">]]: الـ [[rel]] والـ [[href]] الثنتين.',
    miss: '[[<link src="styles.css">]] (link uses [[href]]), a missing [[rel="stylesheet"]], or [[<style src="…">]].', missAr: '[[<link src="styles.css">]] (الـ link يستخدم [[href]])، أو ناقص [[rel="stylesheet"]]، أو [[<style src="…">]].',
    t: (d, w, s) => /<link(?=[^>]*rel\s*=\s*["']stylesheet["'])(?=[^>]*href\s*=\s*["']styles\.css["'])[^>]*>/i.test(s.html)
  }, {
    pts: 1, skill: 'link-in-head', d: 'The link goes inside [[<head>]], between [[<head>]] and [[</head>]].', ar: 'الـ link ينحط داخل [[<head>]]، بين [[<head>]] و [[</head>]].',
    miss: 'Putting the link in the [[<body>]] or after [[</html>]]. Stylesheets are connected in the head.', missAr: 'تحط الـ link في الـ [[<body>]] أو بعد [[</html>]]. الـ stylesheets تتربط في الـ head.',
    t: (d, w, s) => /<link(?=[^>]*stylesheet)[^>]*>/i.test(s.html) && srcBetween(s.html, /<link(?=[^>]*stylesheet)/i, ...IN_HEAD)
  }];
  const idRule = c => `#${c.id} h3 {\n  color: ${c.pick};\n}`;
  const cascadeRows = c => [{
    pts: 1, skill: 'cascade-winner', d: `(c)(i) The answer is **${winner(c)}**, with the reason: ${[`a tie of (0,1,1) between [[.${c.card} h3]] and [[.${c.sec} h3]], and the later rule wins`, `a class (0,1,1) beats element names (0,0,2), whatever their order`, `[[.${c.sec} .${c.card} h3]] (0,2,1) is more specific than (0,1,1), whatever the order`][c.cascade]}.`,
    ar: `(c)(i) الجواب **${winner(c)}**، مع السبب: ${[`تعادل (0,1,1) بين [[.${c.card} h3]] و [[.${c.sec} h3]]، واللي مكتوب بعد يفوز`, 'الـ class (0,1,1) يغلب أسماء الـ elements (0,0,2) مهما كان الترتيب', `الـ [[.${c.sec} .${c.card} h3]] (0,2,1) أقوى من (0,1,1) مهما كان الترتيب`][c.cascade]}.`,
    miss: 'Answering with the last rule because "later wins", or with the rule that has the most element names. First compare the score (ids, classes, elements); the order only matters on a tie.', missAr: 'تجاوب باللي في الآخر لأن "اللي بعد يفوز"، أو بالـ rule اللي فيها أسماء elements أكثر. قارن الدرجة أول (ids ثم classes ثم elements)؛ والترتيب يهم بس وقت التعادل.',
    answer: winner(c), fact: (d, w) => w.getComputedStyle(d.querySelectorAll('.' + c.card + ' h3')[1]).color === rgbOf(d, w, winner(c))
  }, {
    pts: 1, skill: 'id-selector', d: `(c)(ii) One rule with the id, such as [[#${c.id} h3 { color: ${c.pick}; }]]; no [[!important]], no edit to the HTML.`, ar: `(c)(ii) rule واحدة فيها الـ id، مثل [[#${c.id} h3 { color: ${c.pick}; }]]؛ بدون [[!important]] وبدون تعديل على الـ HTML.`,
    miss: `[[#${c.id} { color: ${c.pick}; }]] does nothing to the heading: the heading has its own colour rules, which beat an inherited colour. Name the [[h3]] too. A class rule or [[article h3]] would hit both cards.`, missAr: `الـ [[#${c.id} { color: ${c.pick}; }]] ما يغيّر العنوان: العنوان له rules ألوان حقته وهي تغلب اللون الموروث. اكتب الـ [[h3]] بعد. والـ class أو [[article h3]] يضربون الـ cards الثنتين.`,
    t: (d, w, s) => { const h = [...d.querySelectorAll('.' + c.card + ' h3')]; return h.length === 2 && w.getComputedStyle(h[0]).color === rgbOf(d, w, c.pick) && w.getComputedStyle(h[1]).color === rgbOf(d, w, winner(c)) && !/!important/.test(s.css) && !/style\s*=/.test(s.html) && givenRules(c).every(r => norm(s.html).includes(norm(r))); }
  }];

  /* ---------- a variant ---------- */
  const ref = ['**Properties:** [[font-family]] · [[background-color]] · [[color]] · [[padding]] · [[border]] · [[font-style]] · [[font-weight]] · [[text-align]]', '**Selectors:** [[:nth-child()]] · [[:first-child]] · [[:hover]] · descendant (space) · comma · [[a[href^="https"]]] · [[.class]] · [[#id]]', '**Tag:** [[<link>]]'];
  const bold = s => s.replace(/\*\*/g, '**');
  function cssVariant(c) {
    const r3 = rule(c.r3, c), rules = [rule('font', c), rule('box', c), r3], st = stripe(c), model = [...rules.map(x => x.css), `tbody tr:nth-child(${c.stripe}) {\n  background-color: ${c.cols2[0]};\n}\n\ntbody tr:hover {\n  background-color: ${c.cols2[1]};\n}`, idRule(c)].join('\n\n');
    const hp = page(c);
    return {
      id: c.qid, slot: 'q2', m: 'css', kind: 'web', title: 'Q2 · CSS from a given page', marks: 8, min: 18,
      scenario: `${c.title} (${{ descendant: 'descendant selector', group: 'grouping', attr: 'attribute selector', first: ':first-child' }[c.r3]}, ${c.stripe} rows, cascade: ${['tie', 'class vs elements', 'two classes'][c.cascade]})`,
      text: `The page below shows ${c.intro}. Its HTML is given; you write the CSS.

**(a)** In your stylesheet, write four rules (4 marks):
1. ${rules[0].text}
2. ${rules[1].text}
3. ${r3.text}
4. ${stripeText(c)}

**(b)** Write the line that connects your stylesheet **styles.css** to the page, and say where in the page it goes (2 marks).

**(c)** The page already contains the three rules in its [[<style>]] block (2 marks):
- (i) Which colour does the heading **${c.items[1][0]}** get? Write the colour and the reason.
- (ii) Write **one** rule that makes only the heading **${c.items[0][0]}** ${c.pick}. Apart from the link line of (b), do not change the HTML, and do not delete or change the three rules.`,
      given: { lang: 'html', code: hp }, ref, tabs: ['css', 'html'], starter: { html: hp }, model: { css: model, html: withLink(hp) },
      modelView: [{ lang: 'css', code: model }, { lang: 'html', code: '<!-- (b) inside <head> -->\n<link rel="stylesheet" href="styles.css">' }],
      modelNote: { en: `**(c)(i)** The heading ${c.items[1][0]} is **${winner(c)}**. ${why(c).en}`, ar: `**(c)(i)** عنوان ${c.items[1][0]} يطلع **${winner(c)}**. ${why(c).ar}` },
      rubric: [rules[0], rules[1], r3, ...st, ...linkRows(), ...cascadeRows(c)].map(x => ({ pts: x.pts, skill: x.skill, d: x.d, ar: x.ar, miss: x.miss, missAr: x.missAr, t: x.t, answer: x.answer, fact: x.fact }))
    };
  }

  const V = [
    { qid: 'q2-shop', intro: 'the products of a small online shop', title: 'Campus Shop', sec: 'products', card: 'product', cardWord: 'product card', id: 'best-seller', items: [['USB Hub', 'BD 4.500, in stock.'], ['Laptop Stand', 'BD 7.000, ships Monday.']], head: ['Item', 'Price'], rows: [['Pen', '0.300'], ['Notebook', '0.800'], ['Mouse', '3.500'], ['Charger', '5.000']], note: 'Prices include VAT. See', ext: ['uob.edu.bh', 'the university'], int: ['help.html', 'our help page'],
      font: ['Verdana', 'sans-serif'], box: ['#fff7e6', 10, 2, 'solid', '#c27a00'], r3: 'descendant', stripe: 'even', cols2: ['#e6f2ff', '#ffe0b3'], cols: ['teal', 'orange', 'purple'], pick: 'crimson', cascade: 0 },
    { qid: 'q2-team', intro: 'the players of a football team', title: 'City FC Squad', sec: 'squad', card: 'player', cardWord: 'player card', id: 'captain', items: [['Ali Hassan', 'Goalkeeper, 12 matches.'], ['Omar Saleh', 'Striker, 9 goals.']], head: ['Match', 'Result'], rows: [['Sat', 'Won 2-0'], ['Tue', 'Lost 1-3'], ['Sat', 'Won 1-0'], ['Tue', 'Draw 2-2']], note: 'Results are updated after each match. Visit', ext: ['bahrainfa.example', 'the league'], int: ['fixtures.html', 'fixtures'],
      font: ['Tahoma', 'sans-serif'], box: ['#f0f8f0', 8, 1, 'dashed', '#2e7d32'], r3: 'group', stripe: 'odd', cols2: ['#e8f5e9', '#fff3c4'], cols: ['navy', 'green', 'tomato'], pick: 'darkorange', cascade: 1 },
    { qid: 'q2-menu', intro: 'the menu of a cafe', title: 'Campus Cafe', sec: 'specials', card: 'dish', cardWord: 'dish card', id: 'chef-pick', items: [['Chicken Wrap', 'BD 1.800, with salad.'], ['Berry Smoothie', 'BD 1.200, cold.']], head: ['Drink', 'Price'], rows: [['Tea', '0.300'], ['Coffee', '0.600'], ['Juice', '0.900'], ['Water', '0.200']], note: 'Open 7 AM to 4 PM. Follow us on', ext: ['social.example', 'social media'], int: ['contact.html', 'the contact page'],
      font: ['Georgia', 'serif'], box: ['#fdf0f0', 12, 1, 'solid', '#b71c1c'], r3: 'attr', stripe: 'even', cols2: ['#fde8e8', '#ffeaa7'], cols: ['brown', 'seagreen', 'slateblue'], pick: 'navy', cascade: 2 },
    { qid: 'q2-courses', intro: 'the courses of a department', title: 'CS Courses', sec: 'featured', card: 'course', cardWord: 'course card', id: 'new-course', items: [['Web Basics', 'ITCS333, 3 credits.'], ['Databases', 'ITCS285, 3 credits.']], head: ['Code', 'Room'], rows: [['ITCS101', 'S40-101'], ['ITCS214', 'S40-203'], ['ITCS333', 'S40-110'], ['ITCS345', 'S40-005']], note: 'Rooms may change. Check', ext: ['uob.edu.bh', 'the university site'], int: ['timetable.html', 'the timetable'],
      font: ['Courier New', 'monospace'], box: ['#f4f1e8', 12, 1, 'solid', '#999999'], r3: 'first', stripe: 'odd', cols2: ['#e8eefc', '#ffe9a8'], cols: ['teal', 'orange', 'purple'], pick: 'crimson', cascade: 0 },
    { qid: 'q2-gallery', intro: 'the photos of a campus gallery', title: 'Campus Gallery', sec: 'gallery', card: 'photo', cardWord: 'photo card', id: 'photo-of-week', items: [['Sunrise', 'Taken at the main gate.'], ['Library', 'Taken from the roof.']], head: ['Photo', 'Year'], rows: [['Gate', '2024'], ['Court', '2023'], ['Lab', '2024'], ['Roof', '2022']], note: 'All photos belong to the university. More at', ext: ['photos.example', 'the photo site'], int: ['about.html', 'the about page'],
      font: ['Verdana', 'sans-serif'], box: ['#eef3fb', 10, 2, 'dotted', '#2346d8'], r3: 'descendant', stripe: 'odd', cols2: ['#e3ebf9', '#fff0b8'], cols: ['navy', 'green', 'tomato'], pick: 'darkorange', cascade: 1 },
    { qid: 'q2-clinic', intro: 'the doctors of a clinic', title: 'Health Clinic', sec: 'doctors', card: 'doctor', cardWord: 'doctor card', id: 'on-duty', items: [['Dr. Layla', 'Pediatrics, Sun to Wed.'], ['Dr. Yousef', 'Dental, Mon to Thu.']], head: ['Day', 'Clinic'], rows: [['Sun', 'Pediatrics'], ['Mon', 'Dental'], ['Tue', 'Eye'], ['Wed', 'Skin']], note: 'Bring your ID card. Read', ext: ['health.example', 'the health guide'], int: ['book.html', 'the booking page'],
      font: ['Tahoma', 'sans-serif'], box: ['#f2fbf8', 9, 1, 'solid', '#00796b'], r3: 'group', stripe: 'even', cols2: ['#e0f2f1', '#fff9c4'], cols: ['brown', 'seagreen', 'slateblue'], pick: 'navy', cascade: 2 },
    { qid: 'q2-hotel', intro: 'the rooms of a small hotel', title: 'Bay Hotel', sec: 'rooms', card: 'room', cardWord: 'room card', id: 'sea-view', items: [['Sea View', 'BD 28 per night.'], ['Garden Room', 'BD 20 per night.']], head: ['Day', 'Free rooms'], rows: [['Thu', '4'], ['Fri', '1'], ['Sat', '0'], ['Sun', '6']], note: 'Breakfast is included. Book through', ext: ['booking.example', 'our partner'], int: ['rules.html', 'the house rules'],
      font: ['Georgia', 'serif'], box: ['#fffaf0', 14, 3, 'solid', '#8d6e63'], r3: 'attr', stripe: 'odd', cols2: ['#f5ede4', '#ffe7a3'], cols: ['teal', 'orange', 'purple'], pick: 'crimson', cascade: 1 },
    { qid: 'q2-lab', intro: 'the equipment of a computer lab', title: 'Lab Equipment', sec: 'devices', card: 'device', cardWord: 'device card', id: 'new-device', items: [['Router', 'Shelf 2, working.'], ['Projector', 'Room 105, needs a lamp.']], head: ['Tag', 'Status'], rows: [['PC-01', 'OK'], ['PC-02', 'Repair'], ['PC-03', 'OK'], ['PC-04', 'OK']], note: 'Report problems to the lab assistant. Manual:', ext: ['manuals.example', 'online manuals'], int: ['report.html', 'the report form'],
      font: ['Courier New', 'monospace'], box: ['#f5f5f5', 8, 1, 'dashed', '#455a64'], r3: 'first', stripe: 'even', cols2: ['#eceff1', '#fff3c4'], cols: ['navy', 'green', 'tomato'], pick: 'darkorange', cascade: 2 }
  ];
  V.forEach(c => PAPER.QS.push(cssVariant(c)));

  /* ---------- drill 3: three rules from a goal; drill 5: the cascade only ---------- */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function cssDrill() {
    const c = pick(V), kinds = ['font', 'box', 'descendant', 'group', 'attr', 'first'].sort(() => Math.random() - 0.5).slice(0, 3), rs = kinds.map(k => rule(k, c)), hp = page(c);
    return {
      id: 'drill-rules-' + c.qid + '-' + kinds.join('-'), drill: 'rules', title: 'Drill 3 · Goal → CSS rule', marks: 3, min: 4,
      text: `The page below shows ${c.intro}. Its HTML is given; you write the CSS. Write three rules:\n\n` + rs.map((r, i) => `${i + 1}. ${r.text}`).join('\n'),
      given: { lang: 'html', code: hp }, ref, tabs: ['css', 'html'], starter: { html: hp }, model: { css: rs.map(r => r.css).join('\n\n') },
      rubric: rs.map(x => ({ pts: x.pts, skill: x.skill, d: x.d, ar: x.ar, miss: x.miss, missAr: x.missAr, t: x.t }))
    };
  }
  function cascadeDrill() {
    const c = Object.assign({}, pick(V), { cascade: Math.floor(Math.random() * 3) }), hp = page(c), rows = cascadeRows(c);
    return {
      id: 'drill-cascade-' + c.qid + '-' + c.cascade, drill: 'cascade', title: 'Drill 5 · Cascade puzzle', marks: 2, min: 3,
      text: `The page below already contains three rules in its [[<style>]] block.\n\n- (i) Which colour does the heading **${c.items[1][0]}** get? Write the colour and the reason (1 mark).\n- (ii) Write **one** rule that makes only the heading **${c.items[0][0]}** ${c.pick}. Do not change the HTML and do not delete or change the three rules (1 mark).`,
      given: { lang: 'html', code: hp }, ref, tabs: ['css', 'html'], starter: { html: hp }, model: { css: idRule(c) },
      modelNote: { en: `**(i)** ${c.items[1][0]} is **${winner(c)}**. ${why(c).en}`, ar: `**(i)** ${c.items[1][0]} يطلع **${winner(c)}**. ${why(c).ar}` },
      rubric: rows.map(x => ({ pts: x.pts, skill: x.skill, d: x.d, ar: x.ar, miss: x.miss, missAr: x.missAr, t: x.t, answer: x.answer, fact: x.fact }))
    };
  }
  PAPER.cssVariant = cssVariant; PAPER.cssDrill = cssDrill; PAPER.cascadeDrill = cascadeDrill; PAPER.CSS_VARIANTS = V;
})();
