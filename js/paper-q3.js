/* Q3 of the real-format papers (JavaScript, 9 marks) = a function (a, 3 marks) + an event handler (b, 6 marks) on a given page.
   Both halves are reusable parts, so a Q3 variant is any pair, and the drills use one part alone.
     PAPER.FN        7 function parts   { id, name, text, ref, model, test(w) -> f, rows[6 x 0.5] }
     PAPER.HANDLERS  5 handler parts    { id, intro, page, lead, steps[], ref, model, test(d, w) -> h, rows (6 marks), submit? }
   A row is { pts, skill, d, ar, miss, missAr, t(doc, win, src, r) } where r = { f, h } holds what the tests found.
   Each row judges only its own lines: function rows see the function's source, handler rows the rest of the script. */
(() => {
  const R = (pts, skill, d, ar, miss, missAr, t) => ({ pts, skill, d, ar, miss, missAr, t });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const call = (w, name, ...args) => { try { return { res: w.__exp[name](...args) }; } catch (e) { return { err: e.message }; } };

  /* the source of one top-level function, and the script without it */
  function fnSplit(src, name) {
    const m = new RegExp('function\\s+' + name + '\\s*\\(|(?:const|let|var)\\s+' + name + '\\s*=').exec(src);
    if (!m) return { fn: '', rest: src };
    const open = src.indexOf('{', m.index), semi = src.indexOf(';', m.index);
    let end = src.length;
    if (open === -1 || (/^(const|let|var)/.test(m[0]) && semi !== -1 && semi < open)) end = semi === -1 ? src.length : semi + 1;   /* arrow with an expression body */
    else { let depth = 0; for (let i = open; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}' && --depth === 0) { end = i + 1; break; } } }
    return { fn: src.slice(m.index, end), rest: src.slice(0, m.index) + src.slice(end) };
  }
  const RE = {
    newArr: /(const|let|var)\s+\w+\s*=\s*\[\s*\]|\.map\s*\(|\.filter\s*\(/,
    loop: /\b(for|while)\b|\.forEach\s*\(|\.map\s*\(|\.filter\s*\(|\.reduce\s*\(/,
    push: /\.push\s*\(|\.map\s*\(|\.filter\s*\(/,
    noMutation: /\.(splice|sort|reverse|pop|shift|unshift)\s*\(|\w+\s*\[\s*\w+\s*\]\s*=[^=]/,
    lastReturn: /\breturn\s+[\w.\[\]]+\s*;?\s*\}\s*$/,
    inc: /(^|[\n;{}])\s*(\w+\s*\+\+|\+\+\s*\w+|\w+\s*\+=\s*1)\s*;/,
    zeroVar: /(^|[\n;{])\s*(let|var)\s+\w+\s*=\s*0\s*;/,
    anyVar: /(^|[\n;{])\s*(let|var)\s+\w+\s*=/,
    listener: /addEventListener\(\s*['"]submit['"]\s*,\s*(function\s*\w*\s*\(\s*\w+|\(?\s*\w+\s*\)?\s*=>)/,
    prevent: /\.preventDefault\s*\(\s*\)/,
    count: /children\.length\b(?!\s*\()|childElementCount|querySelectorAll\([^)]*\)\.length\b(?!\s*\()|getElementsByTagName\([^)]*\)\.length\b(?!\s*\()/
  };
  /* rows shared by all the "new array" functions */
  const newArrayRow = () => R(0.5, 'new-array', 'Makes a **new** array and leaves the original unchanged: [[const result = [];]] (or [[map]], [[filter]]).', 'يسوي array **جديد** ويخلي الأصلي ما يتغيّر: [[const result = [];]] (أو [[map]] أو [[filter]]).',
    'Changing the original in place ([[words[i] = …]], [[splice]], [[sort]]) and returning it. The question says the original must not change.', 'تغيّر الـ array الأصلي مباشرة ([[words[i] = …]] أو [[splice]] أو [[sort]]) وترجّعه. السؤال يقول الأصلي ما يتغيّر.',
    (d, w, s, r) => RE.newArr.test(s.js) && r.f.same !== true && r.f.kept !== false);
  const loopRow = (what, whatAr) => R(0.5, 'loop', 'A loop over ' + what + ': [[for]], [[for…of]], [[forEach]] or [[map]].', 'loop على ' + whatAr + ': [[for]] أو [[for…of]] أو [[forEach]] أو [[map]].',
    'Calling a string method such as [[toUpperCase()]] or [[reverse()]] on the array itself: you need a loop (or [[map]]) to reach each item.', 'تنادي method حق الـ string مثل [[toUpperCase()]] أو [[reverse()]] على الـ array نفسه: تحتاج loop (أو [[map]]) توصل فيه لكل عنصر.',
    (d, w, s) => RE.loop.test(s.js));
  const pushRow = (what, whatAr) => R(0.5, 'push', 'Each ' + what + ' is added to the new array: [[result.push(…)]] (or [[map]]).', 'كل ' + whatAr + ' تنضاف للـ array الجديد: [[result.push(…)]] (أو [[map]]).',
    'Computing the value but never pushing it anywhere: it is thrown away and the new array stays empty.', 'تحسب القيمة بس ما تسوي لها push في أي مكان: تروح والـ array الجديد يبقى فاضي.',
    (d, w, s) => RE.push.test(s.js));
  const returnArrayRow = () => R(0.5, 'return-array', 'The function **returns** the new array, after the loop: [[return result;]].', 'الـ function **ترجّع** الـ array الجديد، بعد الـ loop: [[return result;]].',
    '[[return]] inside the loop (it stops after the first item), or no [[return]] at all: the function gives [[undefined]].', 'الـ [[return]] داخل الـ loop (يوقف بعد أول عنصر)، أو ما في [[return]] أبد: الـ function ترجّع [[undefined]].',
    (d, w, s, r) => r.f.err ? RE.lastReturn.test(s.js.trim()) : Array.isArray(r.f.res) && (RE.lastReturn.test(s.js.trim()) || /=>\s*[^{\s]/.test(s.js)));
  const keptRow = () => R(0.5, 'original-kept', 'The original is not changed (no [[splice]], no [[sort]], no assigning into it).', 'الـ array الأصلي ما يتغيّر (بدون [[splice]] ولا [[sort]] ولا assign داخله).',
    '[[sort()]] and [[reverse()]] change the array they are called on; copy it first or build a new value.', 'الـ [[sort()]] والـ [[reverse()]] يغيّرون الـ array اللي ينادون عليه؛ انسخه أول أو ابنِ قيمة جديدة.',
    (d, w, s, r) => r.f.err ? RE.noMutation.test(s.js) === false && s.js.trim() !== '' : r.f.kept === true);
  /* the test of a function that gets one array and returns a new array */
  const arrayTest = (name, input, expected) => w => {
    const arr = input.slice(), copy = input.slice(), c = call(w, name, arr), f = { res: c.res, err: c.err, n: input.length, exp: expected };
    if (!c.err) { f.same = c.res === arr; f.kept = same(arr, copy); f.ok = same(c.res, expected); }
    return f;
  };

  const FN = [];
  /* ---- 1. capitalizeAll ---- */
  FN.push({
    id: 'capitalize', name: 'capitalizeAll',
    text: 'Write a function named **capitalizeAll** that receives an array of lower-case words, for example [[["ali", "sara"]]], and **returns a new array** in which every word starts with a capital letter: [[["Ali", "Sara"]]]. The original array must **not** change.',
    ref: ['**Strings and arrays:** [[slice]] · [[toUpperCase]] · [[push]] · [[length]]'],
    model: `function capitalizeAll(words) {
  const result = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    result.push(w.slice(0, 1).toUpperCase() + w.slice(1));
  }
  return result;
}`,
    test: arrayTest('capitalizeAll', ['ali', 'sara', 'omar'], ['Ali', 'Sara', 'Omar']),
    rows: [newArrayRow(), loopRow('the words', 'الكلمات'),
      R(0.5, 'capitalize-first', 'The first letter becomes a capital: [[w.slice(0, 1).toUpperCase()]].', 'أول حرف يصير كابيتال: [[w.slice(0, 1).toUpperCase()]].',
        '[[word.toUpperCase()]] on the whole word gives "ALI". Take only the first letter with [[slice(0, 1)]] (or [[[0]]]).', 'الـ [[word.toUpperCase()]] على الكلمة كلها يعطي "ALI". خذ أول حرف بس بـ [[slice(0, 1)]] (أو [[[0]]]).',
        (d, w, s, r) => /(slice|substring|substr)\s*\(\s*0\s*,\s*1\s*\)\s*\.toUpperCase\s*\(|\[\s*0\s*\]\s*\.toUpperCase\s*\(|charAt\s*\(\s*0\s*\)\s*\.toUpperCase\s*\(/.test(s.js) || r.f.ok === true),
      R(0.5, 'capitalize-rest', 'The rest of the word is kept: [[+ w.slice(1)]].', 'باقي الكلمة يبقى: [[+ w.slice(1)]].',
        'Writing only [[w.slice(0, 1).toUpperCase()]] and forgetting [[+ w.slice(1)]]: the result is "A", the rest of the word is lost.', 'تكتب [[w.slice(0, 1).toUpperCase()]] بس وتنسى [[+ w.slice(1)]]: النتيجة "A" وباقي الكلمة يضيع.',
        (d, w, s, r) => /(slice|substring|substr)\s*\(\s*1\s*\)/.test(s.js) || r.f.ok === true),
      pushRow('new word', 'كلمة جديدة'), returnArrayRow()]
  });
  /* ---- 2. countLong ---- */
  FN.push({
    id: 'count-long', name: 'countLong',
    text: 'Write a function named **countLong** that receives an array of words and a number **n**, and **returns how many words are longer than n letters**. For example [[countLong(["sun", "planet", "moon", "galaxy"], 4)]] is 2. The array must not change.',
    ref: ['**Properties:** [[length]] · [[++]] · [[+=]]'],
    model: `function countLong(words, n) {
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    if (words[i].length > n) {
      count++;
    }
  }
  return count;
}`,
    test: w => {
      const arr = ['sun', 'planet', 'moon', 'galaxy', 'star'], copy = arr.slice(), a = call(w, 'countLong', arr, 4), b = call(w, 'countLong', ['moon'], 4), c = call(w, 'countLong', [], 4);
      return { res: a.res, r2: b.res, r3: c.res, err: a.err, kept: a.err ? undefined : same(arr, copy) };
    },
    rows: [
      R(0.5, 'counter-start', 'A counter that starts at 0, before the loop: [[let count = 0;]].', 'counter يبدأ من 0 قبل الـ loop: [[let count = 0;]].',
        'Declaring [[let count;]] with no value ([[count++]] then gives NaN), or starting it inside the loop so it resets every time.', 'تكتب [[let count;]] بدون قيمة (فالـ [[count++]] يعطي NaN)، أو تبدأه داخل الـ loop فيرجع صفر كل مرة.',
        (d, w, s) => RE.zeroVar.test(s.js)),
      loopRow('the words', 'الكلمات'),
      R(0.5, 'compare-length', 'Compares the length of each word with n using [[>]]: [[words[i].length > n]].', 'يقارن طول كل كلمة مع n بـ [[>]]: [[words[i].length > n]].',
        '[[>=]] also counts words of exactly n letters ("longer than" means [[>]]), or comparing the word itself ([[words[i] > n]]) instead of its [[length]].', 'الـ [[>=]] يحسب الكلمات اللي طولها n بالضبط بعد ("أطول من" تعني [[>]])، أو تقارن الكلمة نفسها ([[words[i] > n]]) بدل الـ [[length]].',
        (d, w, s) => /\.length\s*>(?!=)\s*\w+|\w+\s*<(?!=)\s*[\w.]+\[[^\]]+\]\.length/.test(s.js)),
      R(0.5, 'increment', 'The counter goes up inside the [[if]]: [[count++]] or [[count += 1]].', 'الـ counter يزيد داخل الـ [[if]]: [[count++]] أو [[count += 1]].',
        '[[count + 1;]] without assigning changes nothing; use [[count++]] or [[count += 1]].', 'الـ [[count + 1;]] بدون assign ما يغيّر شي؛ استخدم [[count++]] أو [[count += 1]].',
        (d, w, s) => RE.inc.test(s.js)),
      R(0.5, 'return-value', 'The function **returns** the counter, after the loop: [[return count;]].', 'الـ function **ترجّع** الـ counter، بعد الـ loop: [[return count;]].',
        '[[return]] inside the loop (it stops at the first word), or printing with [[console.log]] instead of returning.', 'الـ [[return]] داخل الـ loop (يوقف عند أول كلمة)، أو تطبع بـ [[console.log]] بدل ما ترجّع.',
        (d, w, s) => RE.lastReturn.test(s.js.trim())),
      keptRow()]
  });
  /* ---- 3. reverseEach ---- */
  FN.push({
    id: 'reverse-each', name: 'reverseEach',
    text: 'Write a function named **reverseEach** that receives an array of words, for example [[["ali", "sara"]]], and **returns a new array** in which every word is written backwards: [[["ila", "aras"]]]. The original array must **not** change.',
    ref: ['**Strings and arrays:** [[split]] · [[reverse]] · [[join]] · [[push]]'],
    model: `function reverseEach(words) {
  const result = [];
  for (let i = 0; i < words.length; i++) {
    result.push(words[i].split('').reverse().join(''));
  }
  return result;
}`,
    test: arrayTest('reverseEach', ['ali', 'sara', 'omar'], ['ila', 'aras', 'ramo']),
    rows: [newArrayRow(), loopRow('the words', 'الكلمات'),
      R(0.5, 'split-letters', 'Each word is split into letters: [[word.split(\'\')]].', 'كل كلمة تتقسم لحروف: [[word.split(\'\')]].',
        '[[word.reverse()]] on a string: [[reverse]] is an array method, so split the word into letters first with [[split(\'\')]].', 'الـ [[word.reverse()]] على string: الـ [[reverse]] method حق الـ array، فقسّم الكلمة لحروف أول بـ [[split(\'\')]].',
        (d, w, s, r) => /\.split\s*\(\s*(''|"")\s*\)|Array\.from\s*\(|\[\s*\.\.\.\s*\w+(\[\w+\])?\s*\]/.test(s.js) || r.f.ok === true),
      R(0.5, 'reverse-join', 'The letters are reversed and joined back into a word: [[.reverse().join(\'\')]].', 'الحروف تنعكس وترجع تنربط في كلمة: [[.reverse().join(\'\')]].',
        '[[join()]] with no argument puts commas between the letters ("i,l,a"); forgetting [[join]] leaves an array instead of a word.', 'الـ [[join()]] بدون argument يحط فواصل بين الحروف ("i,l,a")؛ ولو نسيت [[join]] يبقى array بدل كلمة.',
        (d, w, s, r) => /\.reverse\s*\(\s*\)\s*\.join\s*\(\s*(''|"")\s*\)/.test(s.js) || r.f.ok === true),
      pushRow('reversed word', 'كلمة معكوسة'), returnArrayRow()]
  });
  /* ---- 4. dropEmpty ---- */
  FN.push({
    id: 'drop-empty', name: 'dropEmpty',
    text: 'Write a function named **dropEmpty** that receives an array of strings, for example [[["ali", "", "  ", "sara"]]], and **returns a new array** without the empty strings. A string with only spaces counts as empty too: [[["ali", "sara"]]]. The original array must **not** change.',
    ref: ['**Strings and arrays:** [[trim]] · [[push]] · [[length]]'],
    model: `function dropEmpty(items) {
  const result = [];
  for (let i = 0; i < items.length; i++) {
    if (items[i].trim() !== '') {
      result.push(items[i]);
    }
  }
  return result;
}`,
    test: w => {
      const arr = ['ali', '', '  ', 'sara', ''], copy = arr.slice(), c = call(w, 'dropEmpty', arr), f = { res: c.res, err: c.err, n: 2, exp: ['ali', 'sara'] };
      if (!c.err) { f.same = c.res === arr; f.kept = same(arr, copy); f.ok = same(c.res, f.exp); }
      return f;
    },
    rows: [newArrayRow(), loopRow('the items', 'العناصر'),
      R(0.5, 'trim', 'Uses [[trim()]] so that a string of spaces counts as empty: [[items[i].trim()]].', 'يستخدم [[trim()]] عشان النص اللي كله مسافات ينحسب فاضي: [[items[i].trim()]].',
        '[[item.trim]] without [[()]] does nothing, or testing the untrimmed item: "  " is not equal to "" until it is trimmed.', 'الـ [[item.trim]] بدون [[()]] ما يسوي شي، أو تفحص العنصر بدون trim: الـ "  " ما يساوي "" لين ما تسوي له trim.',
        (d, w, s) => /\.trim\s*\(\s*\)/.test(s.js)),
      R(0.5, 'skip-empty', 'Only the non-empty items are kept: [[if (items[i].trim() !== \'\')]].', 'العناصر الغير فاضية بس تبقى: [[if (items[i].trim() !== \'\')]].',
        'Testing the wrong thing ([[item === " "]], [[item == null]]) or pushing in both branches: the empty strings stay in the result.', 'تفحص شي غلط ([[item === " "]] أو [[item == null]]) أو تسوي push في الحالتين: الـ strings الفاضية تبقى في النتيجة.',
        (d, w, s, r) => Array.isArray(r.f.res) && r.f.res.length > 0 ? r.f.res.indexOf('ali') > -1 && r.f.res.indexOf('sara') > -1 && r.f.res.indexOf('') === -1 : /\bif\s*\(|\.filter\s*\(/.test(s.js)),
      pushRow('kept item', 'عنصر يبقى'), returnArrayRow()]
  });
  /* ---- 5. addExclaim ---- */
  FN.push({
    id: 'add-exclaim', name: 'addExclaim',
    text: 'Write a function named **addExclaim** that receives an array of words, for example [[["hi", "go"]]], and **returns a new array** in which every word has an exclamation mark added at the end: [[["hi!", "go!"]]]. The original array must **not** change.',
    ref: ['**Strings and arrays:** [[+]] (joining text) · [[push]] · [[length]]'],
    model: `function addExclaim(words) {
  const result = [];
  for (let i = 0; i < words.length; i++) {
    result.push(words[i] + '!');
  }
  return result;
}`,
    test: arrayTest('addExclaim', ['hi', 'go', 'now'], ['hi!', 'go!', 'now!']),
    rows: [newArrayRow(), loopRow('the words', 'الكلمات'),
      R(0.5, 'add-exclaim', 'The "!" is joined to the word: [[words[i] + \'!\']].', 'الـ "!" ينربط بالكلمة: [[words[i] + \'!\']].',
        'Writing [[words[i] - "!"]] or [[words[i].add("!")]]: in JavaScript text is joined with [[+]] (or a template literal).', 'تكتب [[words[i] - "!"]] أو [[words[i].add("!")]]: في الـ JavaScript النص ينربط بـ [[+]] (أو template literal).',
        (d, w, s, r) => /\+\s*['"]!['"]|['"]!['"]\s*\+|\$\{[^}]*\}!|\.concat\s*\(\s*['"]!['"]\s*\)/.test(s.js) || r.f.ok === true),
      R(0.5, 'keep-word', 'The word itself is kept in front of the "!": "hi" becomes "hi!", not "!".', 'الكلمة نفسها تبقى قبل الـ "!": "hi" تصير "hi!" مو "!".',
        'Pushing only the "!" (or the loop index) instead of the word plus "!".', 'تسوي push للـ "!" بس (أو للـ index) بدل الكلمة مع الـ "!".',
        (d, w, s, r) => Array.isArray(r.f.res) ? r.f.res.length === 3 && r.f.res.every((x, i) => typeof x === 'string' && x.indexOf(['hi', 'go', 'now'][i]) === 0) : /\w\s*\+\s*['"]/.test(s.js)),
      pushRow('new word', 'كلمة جديدة'), returnArrayRow()]
  });
  /* ---- 6. totalOf ---- */
  FN.push({
    id: 'total-of', name: 'totalOf',
    text: 'Write a function named **totalOf** that receives an array of numbers and **returns their total**. For example [[totalOf([10, 20.5, 4])]] is 34.5, and the total of an empty array is 0. The array must not change.',
    ref: ['**Operators:** [[+=]] · [[length]]'],
    model: `function totalOf(numbers) {
  let total = 0;
  for (let i = 0; i < numbers.length; i++) {
    total += numbers[i];
  }
  return total;
}`,
    test: w => {
      const arr = [10, 20.5, 4], copy = arr.slice(), a = call(w, 'totalOf', arr), b = call(w, 'totalOf', []);
      return { res: a.res, r2: b.res, err: a.err, kept: a.err ? undefined : same(arr, copy) };
    },
    rows: [
      R(0.5, 'total-start', 'A total that starts at 0, before the loop: [[let total = 0;]].', 'total يبدأ من 0 قبل الـ loop: [[let total = 0;]].',
        'Starting the total inside the loop (it resets every time) or leaving it without a value ([[let total;]] gives NaN).', 'تبدأ الـ total داخل الـ loop (يرجع صفر كل مرة) أو تتركه بدون قيمة ([[let total;]] يعطي NaN).',
        (d, w, s) => RE.zeroVar.test(s.js)),
      loopRow('the numbers', 'الأرقام'),
      R(0.5, 'accumulate', 'Each number is added to the total: [[total += numbers[i];]].', 'كل رقم ينضاف للـ total: [[total += numbers[i];]].',
        '[[total = numbers[i];]] (replaces instead of adding) or [[total + numbers[i];]] (never assigned).', 'الـ [[total = numbers[i];]] (يبدّل بدل ما يجمع) أو [[total + numbers[i];]] (ما تنعمل له assign).',
        (d, w, s) => /\b(\w+)\s*\+=\s*[\w.\[\]]+|\b(\w+)\s*=\s*\2\s*\+\s*[\w.\[\]]+/.test(s.js)),
      R(0.5, 'return-value', 'The function **returns** the total, after the loop: [[return total;]].', 'الـ function **ترجّع** الـ total، بعد الـ loop: [[return total;]].',
        '[[return]] inside the loop (it stops after the first number), or [[console.log(total)]] with no [[return]].', 'الـ [[return]] داخل الـ loop (يوقف بعد أول رقم)، أو [[console.log(total)]] بدون [[return]].',
        (d, w, s) => RE.lastReturn.test(s.js.trim())),
      R(0.5, 'empty-zero', 'An empty array gives 0 (the total starts at 0 and is returned even when the loop never runs).', 'الـ array الفاضي يعطي 0 (الـ total يبدأ من 0 وينرجّع حتى لو الـ loop ما اشتغل).',
        'Starting from [[numbers[0]]] or [[undefined]]: an empty array then gives [[undefined]] or [[NaN]].', 'تبدأ من [[numbers[0]]] أو [[undefined]]: الـ array الفاضي يعطي [[undefined]] أو [[NaN]].',
        (d, w, s, r) => r.f.r2 === 0),
      keptRow()]
  });
  /* ---- 7. longest ---- */
  FN.push({
    id: 'longest', name: 'longest',
    text: 'Write a function named **longest** that receives an array of words and **returns the longest word**. For example [[longest(["sun", "planet", "moon"])]] is "planet". The array must not change.',
    ref: ['**Properties:** [[length]] · [[>]]'],
    model: `function longest(words) {
  let best = words[0];
  for (let i = 1; i < words.length; i++) {
    if (words[i].length > best.length) {
      best = words[i];
    }
  }
  return best;
}`,
    test: w => {
      const arr = ['sun', 'planet', 'moon', 'star'], copy = arr.slice(), a = call(w, 'longest', arr);
      return { res: a.res, err: a.err, kept: a.err ? undefined : same(arr, copy) };
    },
    rows: [
      R(0.5, 'best-start', 'A variable for the best word so far, before the loop: [[let best = words[0];]].', 'متغيّر لأطول كلمة لين الحين، قبل الـ loop: [[let best = words[0];]].',
        'Declaring it inside the loop, or starting it at [[0]] and comparing a word with a number.', 'تعلنه داخل الـ loop، أو تبدأه من [[0]] وتقارن كلمة برقم.',
        (d, w, s) => RE.anyVar.test(s.js)),
      loopRow('the words', 'الكلمات'),
      R(0.5, 'compare-length', 'Compares lengths: [[words[i].length > best.length]].', 'يقارن الأطوال: [[words[i].length > best.length]].',
        'Comparing the words themselves ([[words[i] > best]] compares alphabetically, not by length).', 'تقارن الكلمات نفسها ([[words[i] > best]] يقارن بالحروف الأبجدية مو بالطول).',
        (d, w, s) => /\.length\s*(>=?|<=?)\s*[\w.]+\.length|\.length\s*(>=?|<=?)\s*\w+(?!\s*[;)])|Math\.max/.test(s.js)),
      R(0.5, 'update-best', 'When a longer word is found it replaces the best one: [[best = words[i];]]. The answer for the example is "planet".', 'لما تلقى كلمة أطول تبدّل الأفضل: [[best = words[i];]]. وجواب المثال "planet".',
        'Never updating [[best]] inside the [[if]] (the function returns the first word), or updating it outside the [[if]].', 'ما تحدّث [[best]] داخل الـ [[if]] (فالـ function ترجّع أول كلمة)، أو تحدّثه برّا الـ [[if]].',
        (d, w, s, r) => r.f.res === 'planet'),
      R(0.5, 'return-word', 'The function **returns the word** (a string, not its length or its index).', 'الـ function **ترجّع الكلمة** (string، مو طولها ولا الـ index).',
        'Returning [[best.length]] or the index [[i]] instead of the word, or [[return]] inside the loop.', 'ترجّع [[best.length]] أو الـ index [[i]] بدل الكلمة، أو [[return]] داخل الـ loop.',
        (d, w, s, r) => typeof r.f.res === 'string'),
      keptRow()]
  });

  /* ================= handlers ================= */
  const listenerRow = (target, targetAr) => R(1, 'submit-listener', 'A **submit** listener on ' + target + ' with an event parameter: [[addEventListener(\'submit\', function (event) {]].', 'listener حق الـ **submit** على ' + targetAr + ' وفيه parameter للـ event: [[addEventListener(\'submit\', function (event) {]].',
    'Listening for [[click]] on the button (the Enter key is missed), or leaving out the parameter: [[function () { event.preventDefault(); }]] works only by accident and loses the mark.', 'تسمع الـ [[click]] على الزر (ضغطة Enter تفوتك)، أو تنسى الـ parameter: [[function () { event.preventDefault(); }]] يشتغل بالصدفة بس وتخسر الدرجة.',
    (d, w, s) => RE.listener.test(s.js));
  const preventRow = () => R(1, 'prevent-default', '[[event.preventDefault();]], with the brackets, so the page does not reload.', '[[event.preventDefault();]]، مع الأقواس، عشان الصفحة ما تسوي reload.',
    '[[event.preventDefault]] without [[()]] does nothing: the page reloads and the list disappears.', 'الـ [[event.preventDefault]] بدون [[()]] ما يسوي شي: الصفحة تسوي reload والقائمة تروح.',
    (d, w, s) => RE.prevent.test(s.js));
  const errorsOf = w => { const errs = []; w.addEventListener('error', e => errs.push(e.message)); return errs; };
  const HANDLERS = [];

  /* ---- H1: a to-do list (add an <li>) ---- */
  const taskPage = `<form id="taskForm">
  <label for="taskInput">New task</label>
  <input type="text" id="taskInput">
  <button type="submit">Add</button>
</form>
<ul id="taskList"></ul>
<p id="taskCount">Tasks: 0</p>
<script src="script.js"></script>`;
  HANDLERS.push({
    id: 'task-list', submit: true, intro: 'The page below is a to-do list.', page: taskPage, lead: 'When the form is **submitted**',
    steps: ['Stop the browser from reloading the page.', 'Read the text of the input and remove the spaces at both ends.', 'If no text is left, do nothing more.', 'Otherwise add a new [[<li>]] with that text to the list.', 'Show the number of tasks in the paragraph, as [[Tasks: 2]]. Take the number from the list itself; do not keep a separate counter.', 'Clear the input.'],
    ref: ['**Methods:** [[document.getElementById]] · [[addEventListener]] · [[preventDefault]] · [[createElement]] · [[appendChild]]', '**Properties:** [[.value]] · [[.textContent]] · [[.children]] · [[.length]]', '**Strings:** [[trim]]'],
    model: `const form = document.getElementById('taskForm');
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
});`,
    test: async (d, w) => {
      const h = {}, form = d.getElementById('taskForm'), input = d.getElementById('taskInput'), list = d.getElementById('taskList'), errs = errorsOf(w);
      const submit = v => { input.value = v; w.__subs.length = 0; form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); return w.__subs[0]; };
      h.prev1 = submit('  Buy milk  '); h.threw1 = errs.length > 0;
      h.n1 = list.children.length; h.text1 = list.children[0] ? list.children[0].textContent : null; h.tag1 = list.children[0] ? list.children[0].tagName : null;
      h.inputAfter = input.value; h.count1 = d.getElementById('taskCount').textContent.trim();
      h.prevEmpty = submit(''); h.nEmpty = list.children.length;
      submit('Call Sara'); h.n3 = list.children.length; h.count3 = d.getElementById('taskCount').textContent.trim();
      return h;
    },
    rows: [listenerRow('the form', 'الـ form'), preventRow(),
      R(1, 'trim', 'Reads [[input.value]] and cleans it with [[.trim()]]: "  Buy milk  " becomes "Buy milk".', 'يقرا [[input.value]] وينظّفه بـ [[.trim()]]: "  Buy milk  " تصير "Buy milk".',
        'Using [[input.value]] without [[trim()]] (a spaces-only text counts as a task), or [[input.value()]] with brackets: value is a property.', 'تستخدم [[input.value]] بدون [[trim()]] (نص كله مسافات ينحسب مهمة)، أو [[input.value()]] بأقواس: الـ value property.',
        (d, w, s, r) => /\.value\b/.test(s.js) && /\.trim\s*\(/.test(s.js) && (r.h.n1 === 0 || r.h.text1 === 'Buy milk')),
      R(1, 'empty-check', 'If the text is empty the handler stops with [[return]]: no [[<li>]] is added for an empty input.', 'إذا النص فاضي الـ handler يوقف بـ [[return]]: ما ينضاف [[<li>]] لو الـ input فاضي.',
        '[[if (text = \'\')]] with one [[=]] assigns instead of comparing. Testing the input element instead of its text, or no [[return]], still adds an empty [[<li>]].', 'الـ [[if (text = \'\')]] بعلامة [[=]] وحدة تسوي assign مو مقارنة. أو تفحص الـ input نفسه بدل النص، أو ما في [[return]]، فينضاف [[<li>]] فاضي.',
        (d, w, s, r) => /\bif\s*\(/.test(s.js) && (r.h.n1 === 1 ? r.h.nEmpty === 1 : /\bif\s*\([^)]*(===?|!)[^)]*\)\s*\{?\s*return\b/.test(s.js))),
      R(1, 'create-li', 'A new [[<li>]] with [[createElement(\'li\')]], its [[textContent]] set, and [[appendChild]] to the list.', '[[<li>]] جديد بـ [[createElement(\'li\')]]، وتحط النص في [[textContent]]، وتسوي [[appendChild]] للقائمة.',
        '[[createElement(\'<li>\')]] with angle brackets, or creating the [[<li>]] and never calling [[appendChild]]: nothing shows on the page.', 'الـ [[createElement(\'<li>\')]] بأقواس الـ tag، أو تسوي الـ [[<li>]] وما تنادي [[appendChild]]: ما يطلع شي في الصفحة.',
        (d, w, s, r) => /createElement\(\s*['"]li['"]\s*\)/.test(s.js) && /\.textContent\s*=/.test(s.js) && /appendChild\s*\(|\.append\s*\(/.test(s.js) && (r.h.n1 === 0 || (r.h.tag1 === 'LI' && /buy milk/i.test(r.h.text1)))),
      R(0.5, 'count-children', 'The count comes from the list: [[\'Tasks: \' + list.children.length]] ("Tasks: 2" after two tasks).', 'العدد يجي من القائمة نفسها: [[\'Tasks: \' + list.children.length]] ("Tasks: 2" بعد مهمتين).',
        'Keeping your own counter that goes out of step, or [[list.children.length()]] with brackets: length is a property.', 'تحط counter خاص فيك يطلع غلط مع الوقت، أو [[list.children.length()]] بأقواس: الـ length property.',
        (d, w, s, r) => RE.count.test(s.js) && (r.h.n1 === 0 || (r.h.count1 === 'Tasks: ' + r.h.n1 && r.h.count3 === 'Tasks: ' + r.h.n3))),
      R(0.5, 'clear-input', 'The input is cleared after adding: [[input.value = \'\';]].', 'الـ input ينمسح بعد الإضافة: [[input.value = \'\';]].',
        'Clearing it before reading the text (the text is gone), or [[input.textContent = \'\']]: the text of an input is its [[value]].', 'تمسحه قبل ما تقرا النص (النص يروح)، أو [[input.textContent = \'\']]: نص الـ input هو الـ [[value]].',
        (d, w, s, r) => /\.value\s*=\s*(''|"")/.test(s.js) && (r.h.inputAfter === '' || r.h.threw1 === true || r.h.n1 === 0))]
  });

  /* ---- H2: a score table (add a <tr> with two <td>) ---- */
  const scorePage = `<form id="scoreForm">
  <label for="nameInput">Student</label>
  <input type="text" id="nameInput">
  <label for="scoreInput">Score</label>
  <input type="number" id="scoreInput">
  <button type="submit">Add</button>
</form>
<table id="scoreTable">
  <thead>
    <tr><th>Student</th><th>Score</th></tr>
  </thead>
  <tbody id="scoreBody"></tbody>
</table>
<p id="rowCount">Rows: 0</p>
<script src="script.js"></script>`;
  HANDLERS.push({
    id: 'score-table', submit: true, intro: 'The page below records the scores of students in a table.', page: scorePage, lead: 'When the form is **submitted**',
    steps: ['Stop the browser from reloading the page.', 'Read the student name and the score from the two inputs; remove the spaces around the name.', 'If the name is empty, do nothing more.', 'Otherwise add a new row [[<tr>]] with two cells [[<td>]] (the name and the score) to the table body.', 'Show the number of rows in the paragraph, as [[Rows: 2]]. Take the number from the table body itself.', 'Clear both inputs.'],
    ref: ['**Methods:** [[document.getElementById]] · [[addEventListener]] · [[preventDefault]] · [[createElement]] · [[appendChild]]', '**Properties:** [[.value]] · [[.textContent]] · [[.children]] · [[.length]]', '**Strings:** [[trim]]'],
    model: `const form = document.getElementById('scoreForm');
const nameInput = document.getElementById('nameInput');
const scoreInput = document.getElementById('scoreInput');
const body = document.getElementById('scoreBody');
const rowCount = document.getElementById('rowCount');

form.addEventListener('submit', function (event) {
  event.preventDefault();
  const name = nameInput.value.trim();
  const score = scoreInput.value;
  if (name === '') {
    return;
  }
  const row = document.createElement('tr');
  const nameCell = document.createElement('td');
  nameCell.textContent = name;
  const scoreCell = document.createElement('td');
  scoreCell.textContent = score;
  row.appendChild(nameCell);
  row.appendChild(scoreCell);
  body.appendChild(row);
  rowCount.textContent = 'Rows: ' + body.children.length;
  nameInput.value = '';
  scoreInput.value = '';
});`,
    test: async (d, w) => {
      const h = {}, form = d.getElementById('scoreForm'), nm = d.getElementById('nameInput'), sc = d.getElementById('scoreInput'), body = d.getElementById('scoreBody'), errs = errorsOf(w);
      const submit = (n, s) => { nm.value = n; sc.value = s; w.__subs.length = 0; form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); return w.__subs[0]; };
      h.prev1 = submit('  Sara  ', '90'); h.threw1 = errs.length > 0;
      const tr = body.children[0];
      h.n1 = body.children.length; h.tag1 = tr ? tr.tagName : null; h.cells = tr ? [...tr.children].map(c => c.tagName + ':' + c.textContent.trim()).join('|') : null;
      h.nameAfter = nm.value; h.scoreAfter = sc.value; h.count1 = d.getElementById('rowCount').textContent.trim();
      submit('', '50'); h.nEmpty = body.children.length;
      submit('Omar', '75'); h.n3 = body.children.length; h.count3 = d.getElementById('rowCount').textContent.trim();
      return h;
    },
    rows: [listenerRow('the form', 'الـ form'), preventRow(),
      R(1, 'trim', 'Reads both inputs with [[.value]] and cleans the name with [[.trim()]]: "  Sara  " becomes "Sara".', 'يقرا الـ inputs الثنتين بـ [[.value]] وينظّف الاسم بـ [[.trim()]]: "  Sara  " تصير "Sara".',
        'Using the name without [[trim()]], reading the score with [[.textContent]] (an input has no text; its text is its [[value]]), or forgetting one of the two inputs.', 'تستخدم الاسم بدون [[trim()]]، أو تقرا الـ score بـ [[.textContent]] (الـ input ما له نص؛ نصه هو الـ [[value]])، أو تنسى واحد من الـ inputs.',
        (d, w, s, r) => (s.js.match(/\.value\b/g) || []).length >= 2 && /\.trim\s*\(/.test(s.js) && (r.h.n1 === 0 || /:Sara\|/.test((r.h.cells || '') + '|'))),
      R(1, 'empty-check', 'If the name is empty the handler stops with [[return]]: no row is added.', 'إذا الاسم فاضي الـ handler يوقف بـ [[return]]: ما ينضاف صف.',
        'No check at all, or testing the score instead of the name, or no [[return]]: a row with an empty name is still added.', 'ما في فحص أبد، أو تفحص الـ score بدل الاسم، أو ما في [[return]]: الصف بالاسم الفاضي ينضاف.',
        (d, w, s, r) => /\bif\s*\(/.test(s.js) && (r.h.n1 === 1 ? r.h.nEmpty === 1 : /\bif\s*\([^)]*(===?|!)[^)]*\)\s*\{?\s*return\b/.test(s.js))),
      R(1, 'create-row', 'A row with two cells: [[createElement(\'tr\')]] and two [[createElement(\'td\')]] with their [[textContent]], the cells [[appendChild]]-ed to the row and the row to the table body.', 'صف فيه خليتين: [[createElement(\'tr\')]] واثنين [[createElement(\'td\')]] بالـ [[textContent]] حقهم، والخلايا [[appendChild]] للصف والصف لـ tbody.',
        'Putting the text directly in the [[<tr>]] (cells are [[<td>]]), appending the cells to the table body instead of the row, or never appending the row.', 'تحط النص مباشرة في الـ [[<tr>]] (الخلايا هي [[<td>]])، أو تسوي append للخلايا على الـ tbody بدل الصف، أو ما تسوي append للصف أبد.',
        (d, w, s, r) => /createElement\(\s*['"]tr['"]\s*\)/.test(s.js) && (s.js.match(/createElement\(\s*['"]td['"]\s*\)/g) || []).length >= 2 && /appendChild\s*\(|\.append\s*\(/.test(s.js) && (r.h.n1 === 0 || (r.h.tag1 === 'TR' && r.h.cells === 'TD:Sara|TD:90'))),
      R(0.5, 'count-children', 'The count comes from the table body: [[\'Rows: \' + body.children.length]].', 'العدد يجي من الـ tbody نفسه: [[\'Rows: \' + body.children.length]].',
        'Counting the rows of the whole table (the header row is included, so the number is one too big), or [[children.length()]] with brackets.', 'تعد صفوف الجدول كله (صف العناوين داخل فيصير الرقم واحد زيادة)، أو [[children.length()]] بأقواس.',
        (d, w, s, r) => RE.count.test(s.js) && (r.h.n1 === 0 || (r.h.count1 === 'Rows: ' + r.h.n1 && r.h.count3 === 'Rows: ' + r.h.n3))),
      R(0.5, 'clear-input', 'Both inputs are cleared: [[nameInput.value = \'\';]] and [[scoreInput.value = \'\';]].', 'الـ inputs الثنتين تنمسح: [[nameInput.value = \'\';]] و [[scoreInput.value = \'\';]].',
        'Clearing only one of the two inputs, or clearing before reading the values.', 'تمسح واحد بس من الـ inputs، أو تمسحهم قبل ما تقرا القيم.',
        (d, w, s, r) => (s.js.match(/\.value\s*=\s*(''|"")/g) || []).length >= 2 && (r.h.threw1 === true || r.h.n1 === 0 || (r.h.nameAfter === '' && r.h.scoreAfter === '')))]
  });

  /* ---- H3: toggle a class on click ---- */
  const modePage = `<div id="panel" class="panel">Welcome back!</div>
<button id="modeBtn" type="button">Switch mode</button>
<p id="modeText">Dark mode: off</p>
<script src="script.js"></script>`;
  HANDLERS.push({
    id: 'toggle-class', intro: 'The page below has a panel and a button.', page: modePage, lead: 'When the button is **clicked**',
    steps: ['Toggle the class **dark** on the panel (add it if it is missing, remove it if it is there).', 'Show [[Dark mode: on]] or [[Dark mode: off]] in the paragraph, to match the panel.'],
    ref: ['**Methods:** [[document.getElementById]] · [[addEventListener]]', '**Class list:** [[classList.toggle]] · [[classList.contains]] · [[classList.add]] · [[classList.remove]]', '**Properties:** [[.textContent]]'],
    model: `const panel = document.getElementById('panel');
const button = document.getElementById('modeBtn');
const text = document.getElementById('modeText');

button.addEventListener('click', function () {
  panel.classList.toggle('dark');
  if (panel.classList.contains('dark')) {
    text.textContent = 'Dark mode: on';
  } else {
    text.textContent = 'Dark mode: off';
  }
});`,
    test: async (d, w) => {
      const h = {}, btn = d.getElementById('modeBtn'), panel = d.getElementById('panel'), text = d.getElementById('modeText'), errs = errorsOf(w);
      btn.click(); h.c1 = panel.classList.contains('dark'); h.t1 = text.textContent.trim();
      btn.click(); h.c2 = panel.classList.contains('dark'); h.t2 = text.textContent.trim(); h.threw = errs.length > 0;
      return h;
    },
    rows: [
      R(1, 'click-listener', 'A **click** listener on the button: [[button.addEventListener(\'click\', function () {]].', 'listener حق الـ **click** على الزر: [[button.addEventListener(\'click\', function () {]].',
        '[[addEventListener(\'onclick\', …)]] (no "on"), or calling the function ([[handler()]]) instead of passing it.', 'الـ [[addEventListener(\'onclick\', …)]] (بدون "on")، أو تنادي الـ function ([[handler()]]) بدل ما تعطيها.',
        (d, w, s) => /addEventListener\(\s*['"]click['"]\s*,\s*(function\b|\(|\w+\s*=>|\w+\s*\))/.test(s.js)),
      R(1, 'select-elements', 'Gets the elements with [[getElementById]] (no #): the button, the panel and the paragraph.', 'يجيب العناصر بـ [[getElementById]] (بدون #): الزر والـ panel والـ paragraph.',
        '[[getElementById("#panel")]] with a [[#]], or selecting by the wrong id.', 'الـ [[getElementById("#panel")]] بعلامة [[#]]، أو تختار بـ id غلط.',
        (d, w, s) => ['panel', 'modeBtn', 'modeText'].every(id => new RegExp('getElementById\\(\\s*[\'"]' + id + '[\'"]\\s*\\)|querySelector\\(\\s*[\'"]#' + id + '[\'"]\\s*\\)').test(s.js))),
      R(1, 'toggle-works', 'The class dark is on after the first click and off after the second.', 'الـ class dark موجود بعد أول click وينشال بعد الثاني.',
        'Using [[classList.add]] only (the class is never removed) or setting [[className = "dark"]] (it replaces the other classes).', 'تستخدم [[classList.add]] بس (الـ class ما ينشال أبد) أو تحط [[className = "dark"]] (يبدّل باقي الـ classes).',
        (d, w, s, r) => r.h.c1 === true && r.h.c2 === false),
      R(1, 'classlist-toggle', 'Uses [[classList.toggle(\'dark\')]] (or [[contains]] with [[add]] and [[remove]]).', 'يستخدم [[classList.toggle(\'dark\')]] (أو [[contains]] مع [[add]] و [[remove]]).',
        '[[classList = "dark"]] or [[classList.toggle = …]]: [[toggle]] is a method, so it is called: [[classList.toggle("dark")]].', 'الـ [[classList = "dark"]] أو [[classList.toggle = …]]: الـ [[toggle]] method، فتنادى: [[classList.toggle("dark")]].',
        (d, w, s) => /classList\s*\.\s*toggle\s*\(/.test(s.js) || (/classList\s*\.\s*contains\s*\(/.test(s.js) && /classList\s*\.\s*add\s*\(/.test(s.js) && /classList\s*\.\s*remove\s*\(/.test(s.js))),
      R(1, 'text-works', 'The paragraph says "Dark mode: on" after the first click and "Dark mode: off" after the second.', 'الـ paragraph يقول "Dark mode: on" بعد أول click و "Dark mode: off" بعد الثاني.',
        'Always writing "on", or writing the text before the class is toggled (it shows the old state).', 'تكتب "on" دايمًا، أو تكتب النص قبل ما يتبدّل الـ class (يطلع الوضع القديم).',
        (d, w, s, r) => r.h.t1 === 'Dark mode: on' && r.h.t2 === 'Dark mode: off'),
      R(1, 'state-from-class', 'The text is chosen by asking the panel: [[if (panel.classList.contains(\'dark\'))]], not with a separate variable.', 'النص ينختار بسؤال الـ panel: [[if (panel.classList.contains(\'dark\'))]]، مو بمتغيّر منفصل.',
        'Keeping a separate [[let isDark = false]] that can get out of step with the page; ask the element instead.', 'تحط [[let isDark = false]] منفصل ممكن يختلف عن الصفحة؛ اسأل العنصر نفسه.',
        (d, w, s) => /classList\s*\.\s*contains\s*\(/.test(s.js))]
  });

  /* ---- H4: remove an item on click (event delegation) ---- */
  const notePage = `<ul id="noteList">
  <li>Buy milk</li>
  <li>Call Sara</li>
  <li>Pay bills</li>
</ul>
<p id="left">3 notes left</p>
<script src="script.js"></script>`;
  HANDLERS.push({
    id: 'delete-note', intro: 'The page below shows a list of notes.', page: notePage, lead: 'Use **one** click listener on the list (event delegation)',
    steps: ['When the user clicks a note ([[<li>]]), remove that note from the list.', 'Then show the number of notes left in the paragraph, as [[2 notes left]]. Take the number from the list itself.', 'Clicking on the list but not on a note must do nothing, and it must also work for notes added later.'],
    ref: ['**Methods:** [[document.getElementById]] · [[addEventListener]] · [[remove]] · [[removeChild]]', '**Event:** [[event.target]] · [[tagName]] (capital letters: "LI")', '**Properties:** [[.textContent]] · [[.children]] · [[.length]]'],
    model: `const list = document.getElementById('noteList');
const left = document.getElementById('left');

list.addEventListener('click', function (event) {
  if (event.target.tagName === 'LI') {
    event.target.remove();
    left.textContent = list.children.length + ' notes left';
  }
});`,
    test: async (d, w) => {
      const h = {}, ul = d.getElementById('noteList'), errs = errorsOf(w);
      ul.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); h.afterUl = ul.children.length;
      const first = ul.children[0]; if (first) first.click();
      h.after1 = ul.children.length; h.gone = ![...ul.children].some(x => x.textContent === 'Buy milk'); h.text1 = d.getElementById('left').textContent.trim();
      const li = d.createElement('li'); li.textContent = 'New note'; ul.appendChild(li); li.click();
      h.later = ![...ul.children].some(x => x.textContent === 'New note') && ul.children.length === 2; h.threw = errs.length > 0;
      return h;
    },
    rows: [
      R(1, 'delegation-listener', '**One** click listener, on the list itself: [[list.addEventListener(\'click\', …)]] (not one on every note).', '**listener واحد** للـ click على القائمة نفسها: [[list.addEventListener(\'click\', …)]] (مو واحد على كل note).',
        'Looping over the notes to add a listener to each one: it does not work for notes added later. Put one listener on the [[<ul>]].', 'تسوي loop على الـ notes وتحط listener لكل وحدة: ما يشتغل للـ notes اللي تنضاف بعدين. حط listener واحد على الـ [[<ul>]].',
        (d, w, s) => {
          if ((s.js.match(/addEventListener\s*\(\s*['"]click['"]/g) || []).length !== 1) return false;
          if (/getElementById\(\s*['"]noteList['"]\s*\)\s*\.addEventListener|querySelector\(\s*['"](#noteList|ul)['"]\s*\)\s*\.addEventListener/.test(s.js)) return true;
          const m = /(\w+)\s*\.\s*addEventListener\s*\(\s*['"]click['"]/.exec(s.js);
          return !!m && new RegExp('(const|let|var)\\s+' + m[1] + '\\s*=\\s*document\\.(getElementById\\(\\s*[\'"]noteList[\'"]\\s*\\)|querySelector\\(\\s*[\'"](#noteList|ul)[\'"]\\s*\\))').test(s.js);
        }),
      R(1, 'event-target', 'Uses [[event.target]] to know which note was clicked.', 'يستخدم [[event.target]] عشان يعرف أي note انضغطت.',
        'Using [[this]] or the list itself: they are the [[<ul>]], not the note that was clicked.', 'تستخدم [[this]] أو القائمة نفسها: هم الـ [[<ul>]] مو الـ note اللي انضغطت.',
        (d, w, s) => /\b\w+\.target\b/.test(s.js)),
      R(1, 'tag-check', 'Checks that the target is an [[LI]]: [[event.target.tagName === \'LI\']] (capital letters). Clicking the list itself removes nothing.', 'يشيّك إن الـ target هو [[LI]]: [[event.target.tagName === \'LI\']] (حروف كبيرة). والضغط على القائمة نفسها ما يشيل شي.',
        '[[tagName === "li"]] in small letters is never true; with no check at all a click on the empty space removes the whole list.', 'الـ [[tagName === "li"]] بحروف صغيرة ما يصير true أبد؛ وبدون فحص الضغط على المساحة الفاضية يشيل القائمة كلها.',
        (d, w, s, r) => /(tagName|nodeName)\s*(===?|!==?)\s*['"]LI['"]|(tagName|nodeName)\s*\.\s*toLowerCase\s*\(\s*\)\s*(===?|!==?)\s*['"]li['"]|\.(matches|closest)\s*\(\s*['"]li['"]\s*\)/.test(s.js) && r.h.afterUl === 3),
      R(1, 'remove-item', 'The clicked note is removed: [[event.target.remove()]] (or [[list.removeChild(event.target)]]).', 'الـ note اللي انضغطت تنشال: [[event.target.remove()]] (أو [[list.removeChild(event.target)]]).',
        '[[remove]] without [[()]] does nothing, or removing the whole list instead of the note.', 'الـ [[remove]] بدون [[()]] ما يسوي شي، أو تشيل القائمة كلها بدل الـ note.',
        (d, w, s, r) => /\.remove\s*\(\s*\)|removeChild\s*\(/.test(s.js) && r.h.after1 === 2 && r.h.gone === true),
      R(1, 'count-from-list', 'The number comes from the list: [[list.children.length + \' notes left\']] ("2 notes left").', 'الرقم يجي من القائمة: [[list.children.length + \' notes left\']] ("2 notes left").',
        'Counting before the note is removed (the number is one too big), or keeping a separate counter.', 'تعد قبل ما تنشال الـ note (الرقم واحد زيادة)، أو تحط counter منفصل.',
        (d, w, s, r) => RE.count.test(s.js) && r.h.text1 === r.h.after1 + ' notes left'),
      R(1, 'works-for-new', 'It also works for a note added later: the delegated listener catches the click.', 'يشتغل حتى مع note تنضاف بعدين: الـ listener اللي على القائمة يلقط الـ click.',
        'Listeners added one by one to the existing notes miss the notes created afterwards.', 'الـ listeners اللي تنضاف على الـ notes الموجودة وحدة وحدة تفوتها الـ notes اللي تنسوّى بعدين.',
        (d, w, s, r) => r.h.later === true)]
  });

  /* ---- H5: expenses with a running total ---- */
  const expPage = `<form id="expForm">
  <label for="amountInput">Amount (BD)</label>
  <input type="number" id="amountInput">
  <button type="submit">Add</button>
</form>
<ul id="expList"></ul>
<p id="expTotal">Total: 0</p>
<script src="script.js"></script>`;
  HANDLERS.push({
    id: 'expenses', submit: true, intro: 'The page below keeps a list of expenses and their total.', page: expPage, lead: 'When the form is **submitted**',
    steps: ['Stop the browser from reloading the page.', 'Read the amount and convert it to a number.', 'If the input is empty or is not a number, do nothing more.', 'Otherwise add a new [[<li>]] with the amount to the list.', 'Keep a running total of all the amounts added so far and show it in the paragraph, as [[Total: 30]] after 10 and 20.', 'Clear the input.'],
    ref: ['**Methods:** [[document.getElementById]] · [[addEventListener]] · [[preventDefault]] · [[createElement]] · [[appendChild]]', '**Conversion:** [[Number]] · [[isNaN]] · [[trim]]', '**Properties:** [[.value]] · [[.textContent]]'],
    model: `const form = document.getElementById('expForm');
const input = document.getElementById('amountInput');
const list = document.getElementById('expList');
const totalText = document.getElementById('expTotal');
let total = 0;

form.addEventListener('submit', function (event) {
  event.preventDefault();
  const amount = Number(input.value);
  if (input.value.trim() === '' || isNaN(amount)) {
    return;
  }
  const li = document.createElement('li');
  li.textContent = amount;
  list.appendChild(li);
  total += amount;
  totalText.textContent = 'Total: ' + total;
  input.value = '';
});`,
    test: async (d, w) => {
      const h = {}, form = d.getElementById('expForm'), input = d.getElementById('amountInput'), list = d.getElementById('expList'), errs = errorsOf(w);
      const submit = v => { input.value = v; w.__subs.length = 0; form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); return w.__subs[0]; };
      submit('10'); h.threw1 = errs.length > 0; h.n1 = list.children.length; h.total1 = d.getElementById('expTotal').textContent.trim(); h.inputAfter = input.value; h.text1 = list.children[0] ? list.children[0].textContent.trim() : null; h.tag1 = list.children[0] ? list.children[0].tagName : null;
      submit(''); submit('abc'); h.nBad = list.children.length;
      submit('20'); h.n2 = list.children.length; h.total2 = d.getElementById('expTotal').textContent.trim();
      return h;
    },
    rows: [listenerRow('the form', 'الـ form'), preventRow(),
      R(1, 'convert-number', 'The amount is converted to a number: [[Number(input.value)]] (or [[parseFloat]]), so 10 + 20 is 30.', 'المبلغ يتحوّل لرقم: [[Number(input.value)]] (أو [[parseFloat]])، فيصير 10 + 20 يساوي 30.',
        'Adding the strings: [[total += input.value]] gives "010" then "01020" instead of 30. [[input.value]] is always text.', 'تجمع الـ strings: [[total += input.value]] يعطي "010" وبعدين "01020" بدل 30. الـ [[input.value]] دايمًا نص.',
        (d, w, s, r) => /Number\s*\(|parseFloat\s*\(|parseInt\s*\(|\+\s*\w+\.value|\w+\.value\s*\*\s*1\b/.test(s.js) && (r.h.n1 === 0 || r.h.total1 === 'Total: 10')),
      R(1, 'invalid-check', 'Stops with [[return]] when the input is empty or not a number: [[isNaN(amount)]] (and an empty check).', 'يوقف بـ [[return]] لما الـ input فاضي أو مو رقم: [[isNaN(amount)]] (مع فحص الفاضي).',
        '[[isNaN("")]] is [[false]] (an empty text becomes 0), so an empty input needs its own check. [[amount === NaN]] is never true: use [[isNaN]].', 'الـ [[isNaN("")]] يطلع [[false]] (النص الفاضي يصير 0)، فالـ input الفاضي يبي فحص خاص. والـ [[amount === NaN]] ما يصير true أبد: استخدم [[isNaN]].',
        (d, w, s, r) => /\bif\s*\(/.test(s.js) && /isNaN\s*\(|Number\.isNaN\s*\(|!\s*isFinite\s*\(/.test(s.js) && (r.h.n1 === 0 || r.h.nBad === 1)),
      R(0.5, 'create-li', 'A new [[<li>]] with the amount: [[createElement(\'li\')]], [[textContent]] and [[appendChild]].', '[[<li>]] جديد فيه المبلغ: [[createElement(\'li\')]] و [[textContent]] و [[appendChild]].',
        'Creating the [[<li>]] and never appending it, or [[createElement(\'<li>\')]] with angle brackets.', 'تسوي الـ [[<li>]] وما تسوي له append، أو [[createElement(\'<li>\')]] بأقواس الـ tag.',
        (d, w, s, r) => /createElement\(\s*['"]li['"]\s*\)/.test(s.js) && /\.textContent\s*=/.test(s.js) && /appendChild\s*\(|\.append\s*\(/.test(s.js) && (r.h.n1 === 0 || (r.h.tag1 === 'LI' && r.h.text1 === '10'))),
      R(1, 'running-total', 'A running total declared **outside** the handler ([[let total = 0;]]) and increased inside it ([[total += amount;]]), then shown: [[\'Total: \' + total]].', 'total مستمر معلن **برّا** الـ handler ([[let total = 0;]]) ويزيد داخله ([[total += amount;]])، وبعدين ينعرض: [[\'Total: \' + total]].',
        'Declaring [[let total = 0]] inside the handler: it restarts from 0 on every submit and always shows the last amount.', 'تعلن [[let total = 0]] داخل الـ handler: يرجع من 0 مع كل submit ويعرض آخر مبلغ دايمًا.',
        (d, w, s, r) => r.h.total2 === 'Total: 30' || (!/Number\s*\(|parseFloat\s*\(|parseInt\s*\(|\+\s*\w+\.value/.test(s.js) && /(let|var)\s+\w+\s*=\s*0\s*;[\s\S]*addEventListener/.test(s.js) && /\w+\s*\+=\s*\w+/.test(s.js) && r.h.n2 === 2)),
      R(0.5, 'clear-input', 'The input is cleared after adding: [[input.value = \'\';]].', 'الـ input ينمسح بعد الإضافة: [[input.value = \'\';]].',
        'Clearing it before reading the amount, or [[input.textContent = \'\']].', 'تمسحه قبل ما تقرا المبلغ، أو [[input.textContent = \'\']].',
        (d, w, s, r) => /\.value\s*=\s*(''|"")/.test(s.js) && (r.h.inputAfter === '' || r.h.threw1 === true || r.h.n1 === 0))]
  });

  /* ================= composing ================= */
  /* each row sees only its own source */
  const wrap = (rows, pick) => rows.map(r => Object.assign({}, r, { t: (d, w, s, rr) => r.t(d, w, Object.assign({}, s, { js: pick(s.js) }), rr) }));
  const stepsText = hp => hp.steps.map((x, i) => '- **' + (i + 1) + '.** ' + x).join('\n');
  /* Q3 = (a) a function + (b) a handler, on the handler's page */
  function q3(id, fp, hp) {
    const fnRows = wrap(fp.rows, src => fnSplit(src, fp.name).fn), hRows = wrap(hp.rows, src => fnSplit(src, fp.name).rest);
    return {
      id, slot: 'q3', m: 'events', kind: 'web', title: 'Q3 · JavaScript', marks: 9, min: 24,
      scenario: `${fp.name}() + ${{ 'task-list': 'to-do list', 'score-table': 'score table', 'toggle-class': 'toggle a class', 'delete-note': 'delete a note', expenses: 'expenses total' }[hp.id]}`,
      text: hp.intro + ' Its HTML is given; you write the JavaScript in **script.js**.\n\n**(a)** ' + fp.text + ' (3 marks)\n\n**(b)** ' + hp.lead + ' (6 marks):\n' + stepsText(hp),
      given: { lang: 'html', code: hp.page }, ref: [...new Set([...fp.ref, ...hp.ref])],
      tabs: ['js'], starter: { html: hp.page }, exports: [fp.name], model: { js: fp.model + '\n\n' + hp.model },
      test: async (d, w) => ({ f: fp.test(w), h: await hp.test(d, w) }),
      rubric: [...fnRows, ...hRows]
    };
  }
  const part = (list, id) => list.find(x => x.id === id);
  const VARIANTS = [['q3-tasks', 'capitalize', 'task-list'], ['q3-scores', 'count-long', 'score-table'], ['q3-theme', 'reverse-each', 'toggle-class'], ['q3-notes', 'drop-empty', 'delete-note'], ['q3-expenses', 'add-exclaim', 'expenses'], ['q3-totals', 'total-of', 'task-list'], ['q3-longest', 'longest', 'score-table']];
  /* (task-list and score-table appear twice on purpose: a different function each time) */
  VARIANTS.forEach(([id, f, h]) => PAPER.QS.push(q3(id, part(FN, f), part(HANDLERS, h))));
  PAPER.FN = FN; PAPER.HANDLERS = HANDLERS; PAPER.fnSplit = fnSplit; PAPER.wrapRows = wrap;
})();
