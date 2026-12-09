# PLAN-NEXT.md: fixes from the two reviews + Paper Mode for the real exam format

Read `CLAUDE.md` first. This plan replaces the "next steps" in `PLAN-FINAL.md` (steps 0–10 there are done).

**Status (2026-11-29):** phases A–E are all done and merged. See "Done after this plan" at the end for the later changes (5-step lessons, lazy loading, logical CSS).

**Final exam:** Sunday 27 Dec 2026, 08:30, handwritten on paper.

## Why
1. **The real 2026-27 midterm used a new format.** It was 25 marks in about 1 hour:
   - Q1: HTML form from a picture (8).
   - Q2: CSS from a given page, with a reference box (8).
   - Q3: JavaScript (9).

   The instructor said the **final will follow the same style and difficulty**. The current mock midterm follows the older 2025-26 format.
2. **The exam is written by hand.** Students must practise producing code with no editor, no autocomplete and no Run button.
3. **Nezar's weak spots** (from his midterm: Q1 6/8, Q2 6/8, Q3 0/9):
   - **JS (biggest):**
     - building and returning a new array (`push`, `map`);
     - string building (`s.slice(0,1).toUpperCase() + s.slice(1)`);
     - the full `submit` handler pattern.
   - **HTML forms:**
     - `<select>/<option>` (he wrote `input type="drop"`);
     - a radio **group** (2+ radios, same `name`, each with a `value`);
     - `<label for>` (he wrote `id` on the label);
     - `type="submit"`;
     - `form action/method`.
   - **CSS:**
     - pseudo-classes on the right element (`tbody tr:nth-child(even)`, `tbody tr:hover`);
     - `#id` to target one element (specificity).
4. **Three external reviews** found content errors, over-lenient challenge checks and a few CSS bugs.
   - All three agree on two gaps: **independent, no-hint practice** and **cumulative review**.

## Scope (the instructor's announcement, 2026-12-09)
- **The final covers slides Ch 3–5, 7–10, 12 and 14–16:** HTML, CSS, JS (incl. APIs/async), PHP, MySQL/PDO, cookies & sessions and security.
- **It also asks about the course project and assignments 1–6.**
- **Not in the final:** how the web works (Ch 1–2, module `web`) and the bonus lessons (Node.js, React, Laravel). They stay under the Full course track.
- `js/tracks.js` already says this (final track), so change nothing there.
- **It is in the same *style* as the 2026-27 midterm:**
  - handwritten;
  - questions built from a given page, picture or scenario;
  - reference boxes;
  - mark-by-mark rubrics.

  So Paper Mode, the variants and the drills must cover the **PHP side too**, not only HTML/CSS/JS (see B2b and C5).

## Rules for this plan (on top of CLAUDE.md)
- **No build step.** The site is static, so ignore any "npm run build". Use the CLAUDE.md checks instead.
- **Routes use the existing hash style:** `#paper`, `#paper-<id>`, `#drills`, `#drill-<id>`. No `#/`.
- **Exam questions, code and reference boxes stay in English, like the real paper.**
  - UI labels, instructions, rubric notes and "Common mistake" notes are bilingual (EN + Gulf Arabic), as everywhere else.
- **Copyright:** do not copy the real 2026-27 paper word for word into this public repo.
  - Use the same **format, mark split and skill set**, with original scenarios and wording.
  - A scenario may be *close* to the real one (a club registration form, a schedule page, a to-do list) but must be rewritten.
- **Every model answer is run once:**
  - HTML/JS in the iframe runner;
  - every cascade answer from `getComputedStyle`;
  - every rubric checked against the model answer (full marks) and against a blank answer (0).

---

## Phase A: correctness (do first, small, high impact)
**A1. Content accuracy.** Fix the following in EN, AR and the simpler texts:
- `content.js` html-structure points: "always quoted" is wrong because boolean attributes like `required` have no value.
- `content-simpler.js` flexbox: `align-items` is top/middle/bottom only for `flex-direction: row`. For `column` it is left/center/right.
- `content-simpler.js` js-basics: `const` means the name can't be reassigned. The contents of arrays and objects can still change (`const arr = []; arr.push(1)` is fine).
- `content-simpler.js` html-content: `alt` is **alternative text** (shown or read when the image can't be seen), not a caption.
- html-structure: add one line saying "end of body" is the common approach, and that `defer` is the other one, covered in the lesson `js-include-output`.
- Then scan **all** lessons and simpler texts for over-simplifications that an examiner would mark wrong. List every change in the commit message.

**A2. Lenient challenge checks.**
- In html-structure, `<script>` must sit between `<body>` and `</body>`, and required tags must be closed in the raw source (not just in the parsed DOM).
- Audit every challenge for the same leniency, and keep all model solutions passing.

**A3. CSS bugs.**
- `.mistake` grid: use `minmax(0,1fr)`, let code scroll inside its own box, and stack the boxes below about 900px.
- Darken light-mode `--c-js` (and check `--c-html` and `--c-css`) to reach WCAG AA on `.chip` and `.module-card .num`.
- In RTL, set `letter-spacing: 0` for `.chip` and `h4`.

**A4. Content audit of the final-part lessons.** None of the three reviewers read them.
- Check every lesson in modules web, async, php, db, state and security, plus their questions and short answers, for technical errors and for anything an examiner would mark wrong.
- Pay particular attention to:
  - `setcookie` expiry (seconds + `time()`);
  - `session_start` placement;
  - PDO `bindParam` vs `execute([...])`;
  - `fetch` modes;
  - transactions + `rollBack`;
  - `htmlspecialchars`;
  - prepared statements vs `query`.
- Run every PHP model answer in the PHP runner. List every fix in the commit message.

## Phase B: Paper Mode + the new exam format (most important new feature)

**B1. Paper Mode page, `#paper`.**
1. The question looks like the printed paper:
   - the given skeleton or given page;
   - a reference box (allowed properties or methods);
   - for Q1, a **rendered picture** of the form (draw it with real HTML in a non-interactive frame).
   - **No editor.**
2. **Timer:** the full paper is 60 min; a single question gets its share (8 marks ≈ 18 min).
3. **"I finished writing"** reveals the model answer and a **marking rubric**:
   - one row per mark or half mark, each with a checkbox;
   - the student ticks what his paper actually has, and the score is computed and saved to history.
4. **Each rubric row has a "Common mistake" note**, for example:
   - `label id=` instead of `label for=`;
   - `input type="drop"` instead of `<select>`;
   - only one radio, or radios without the same `name`;
   - `type="button"` doesn't submit;
   - styling `html` instead of `body`;
   - `nth-child` written as a property;
   - `.card p` when `#featured p` was needed;
   - computing a value but never pushing or returning it.
5. **"Type it to check"** opens the existing editor so he can type what he wrote and run it. It is available **only after** self-grading.
6. **Print:** an A4 print stylesheet, so he can write on real paper.

**B2. Mock in the new format** (25 marks, 60 min). It sits next to the existing mock midterm on `#exam` as "Real format (2026-27)"; the old one stays as "2025-26 format".
- **Q1, form from a picture (8):**
  - Rubric, 1 mark each: heading · form with action + method · labelled required text input · labelled email input with required + placeholder · radio group (2 radios, same name, values, labels) · checkbox + label · labelled select with 3 options · submit button with the given text.
- **Q2, CSS from a given page + reference box (8):**
  - (a) four rules, 1 mark each, e.g. page font on `body`; every card's background + padding + border; italic only for paragraphs inside cards; even tbody rows + hover.
  - (b) the `<link>` line and where it goes (2).
  - (c) cascade: (i) which colour wins (1); (ii) one rule that changes only the `#id` element without editing HTML or deleting rules (1).
- **Q3, JavaScript (9):**
  - (a) a function that returns a **new** array/value without changing the original (3). Rubric, 0.5 each: new array · loop · transform part 1 · transform part 2 · push · return.
  - (b) a submit handler (6). Rubric: listener on the form's submit with an event parameter 1 · `preventDefault()` 1 · `.value` + `trim()` 1 · empty check returns 1 · `createElement` + `textContent` + `appendChild` 1 · count from `children.length` 0.5 + clear the input 0.5.
- **Results by skill:** after a paper or a mock, show which skills lost marks (for example "label for", "radio group", "nth-child", "return new array", "submit handler"). Save them to history; the Today card (Phase D) uses them.
**B2b. Mock final in the new style** (2 hours, like the real final, 08:30–10:30). The same paper look, reference boxes and rubrics as B2, with these parts:
- Q1 HTML form · Q2 CSS · Q3 JS (as in B2), plus:
- **Q4 PHP:**
  - read a submitted form (`$_POST`/`$_GET`, `isset`, checkbox arrays + `explode`);
  - an array of associative arrays + `foreach` + `if` / `preg_match`;
  - output an HTML list or table.
- **Q5 PDO:**
  - `new PDO("mysql:...")` + `try/catch`;
  - a prepared statement with a named parameter;
  - `execute` / `fetch` loop into a table with a condition (colour a row);
  - or `exec` returning a row count.
- **Q6 State:**
  - a cookie with an expiry in seconds and "last visit";
  - or a session array shown as a table with a "session doesn't exist" message.
- **Q7 Short answers** (sessions vs cookies, GET vs POST, XSS, SQL injection, transactions).

The exact marks are unknown, so keep a midterm-like weight per question and say in the UI that the split is an estimate. In typed mode, the PHP parts use the existing PHP runner for marking (as in `exam-final.js`).

- **Two marking modes:**
  - **Paper mode:** self-grade with the rubric.
  - **Typed mode:** the existing line-by-line auto-marking.

**B3. "Try it on paper" in every lesson.** Add this button next to each lesson's coding challenge.
- It opens the same task in Paper Mode: blank page, no starter code, no hints, a short timer.
- Then it reveals the model answer, and the challenge's checks become the self-grading rubric.
- This gives the three-level path the reviewers asked for: MCQs (understand) → guided challenge (apply) → on paper (reproduce).

## Phase C: variants and pattern drills (new content every attempt)
**C1. Q3 variants** (JS is the weakest part), at least 6:
- (a) functions:
  - capitalize each string;
  - count words longer than N;
  - reverse each word;
  - drop empty strings;
  - add "!" to each;
  - total of numbers;
  - longest string.
  - Always "return a new array/value; don't modify the original", with a reference box.
- (b) handlers:
  - add an `<li>` or `<tr>`;
  - count children;
  - clear the input;
  - empty check;
  - toggle a class;
  - remove an item on click (delegation);
  - show a total in a `<p>`.

**C2. Drills, `#drills`.** Each is 3–5 minutes, one pattern, written on paper, then self-graded with a mini rubric:
1. **Submit handler from memory:** track best time; the goal is under 5 minutes with zero mistakes.
2. **Picture → form control:** select, radio group, checkbox, labelled input, submit.
3. **Goal → CSS rule:** one sentence, write the selector + declarations.
4. **Array/string function:** one function from the C1 list.
5. **Cascade puzzle:** which colour wins and why, then the one rule that changes only one element.
6. **Find and fix the bug:** a short HTML/CSS/JS snippet with 2–3 exam-style mistakes (`label id=`, a missing `preventDefault`, `return` inside the loop, a wrong selector). Write the fixed lines.
7. **Predict the output / trace:** a short JS snippet (loops, `slice`, `push`, `textContent`, `children.length`). Write what it prints or what the page shows, step by step.
8. **Complete the missing lines:** a handler or function with 2–3 blank lines to fill in.

All drill answers must be run once to confirm them.

**C3. Q1 variants:** gym, library card, course registration, event booking, job application, club signup.
- Rotate the controls: select, radio group (2–3), checkboxes, textarea, number min/max, date, password, placeholder, required, submit label.

**C4. Q2 variants:** products, players, menu… each with a table, cards and one `#id`.
- Rotate the goals: `:nth-child(odd/even)`, `:hover`, `:first-child`, descendant vs child `>`, attribute selector, grouping `h1, h2`, plus a cascade part (i) and (ii).

**C5. PHP variants and drills.** At least 6 each, same rules as C1–C4:
- **Q4 scenarios:** cameras, burger order, salary with extras, DVD shop, book list with `preg_match`.
- **Q5 scenarios:** restaurants with a star rating, students at risk, tours by season, login by email.
- **Q6 scenarios:** last-visit cookie, preferences cookie, cart/orders session table.
- **Drills:**
  - write `new PDO` + a prepared `SELECT ... WHERE x = :x` from memory;
  - `setcookie` with the expiry for "3 weeks" / "6 hours";
  - the `session_start` + `isset` + `foreach` table pattern.

## Phase D: daily review (merges the reviewers' "spaced repetition" with "daily drill")
- **A "Today" card on the home page**, filtered by the current track:
  1. Missed questions that are due: use the existing `qstats`; a wrong answer comes back after 1, 3 and 7 days, and a right answer moves it to the next interval.
  2. One **daily drill**: the weakest pattern from the drill and paper history.
  3. **Interleaving:** 2–3 questions from older modules the student has finished, even ones answered correctly, so earlier topics aren't forgotten.
- **A streak counter.** The card hides when nothing is due.
- **Export/import progress** as a JSON file (Guide page and footer).

## Phase E: polish
- **Theme flash:** a tiny inline script in `<head>` sets `data-theme` from localStorage before paint.
- **Arabic bidi:**
  - Isolate the Latin part of the brand subtitle ("الفاينل · 2026-27 Sem 1").
  - In `U.md`, wrap runs of Latin words inside Arabic text with `<bdi>`. Inline code is already isolated.
- **Lessons:** make the Back/Next bar sticky.
- **Home:** replace the long uppercase scope chip with a short normal-case line, and link "How to use" from lesson 1.
- **Mobile editor:**
  - On phones, add a Code / Result switch instead of stacking both.
  - Compact toolbar; editor height that fits with the keyboard open.
  - Touch targets of at least 40px.
- **Dark mode check:** editor, preview, console, success and error colours, and the new Paper Mode page.

## Phase F: "Learn by building", a second way to study the whole course
Lessons stay exactly as they are. This is an **extra mode next to them**: the student builds one real web app from the first chapter to the last, and learns each concept at the moment the app needs it. Same course, same scope, a different path.

**F1. Choosing the mode.**
- On the home page there are two big choices: **"Learn by lessons"** (the current path) and **"Learn by building"** (the project).
- The student can switch any time; progress in each is kept.
- A new route `#build`, plus `#build-<step>`.

**F2. The project: "UOB Club Hub"**, a small website for university clubs.
- It must not look like the course project students submit, so it doesn't overlap with graded work.
- It grows in **about 25 small steps** in course order, grouped in 8 stages:
  1. HTML page + registration form (Ch 3, 5): label for, radio group, select, required, a table with thead/tbody.
  2. CSS (Ch 4, 7): cards, table rows with nth-child + hover, one `#id` rule, flex layout, a media query.
  3. JS + DOM + events (Ch 8, 9): add a member row on submit, a counter, remove with delegation, validation.
  4. fetch / async (Ch 10): load events from a JSON API (the existing mock fetch).
  5. PHP (Ch 12): the form posts to `register.php`; `$_POST`, `isset`, checkbox arrays + `explode`, `preg_match`.
  6. MySQL + PDO (Ch 14): save and list members with prepared statements, colour rows by a condition, a transaction.
  7. State (Ch 15): login with a session, a "last visit" cookie, a session cart of events.
  8. Security (Ch 16): `htmlspecialchars`, `password_hash`/`password_verify`, SQL injection fixed with prepared statements.
- Each stage is filtered by the track (Midterm shows stages 1–3, Final and Full course show all), through `js/tracks.js` only.

**F3. One step = learn just enough, then build.**
1. **Goal:** what the app should do after this step, with a picture or a live preview of the target.
2. **Just-in-time explanation:** short, reusing the matching lesson's `simple` / `exam` text. A "Learn more" link opens the full lesson.
3. **Build:** a **multi-file workspace** (`index.html`, `style.css`, `app.js`, `register.php`, `schema.sql`…) with a file list.
   - Web files run in the iframe runner; PHP and SQL run in the PHP runner (php-wasm + SQLite, `mysql:` DSN mapped as today).
   - Fake requests, sessions and cookies come from the existing request bar.
4. **Check:** automatic checks on the result, the same `checks` style as challenges; plus hints and the model code for that step.
5. **Exam link:** "You just practised Q1 / Q3 / Q5…", with a **Try it on paper** button for the matching paper question or drill.
6. Finishing a step marks the related lessons' concepts as practised (shown on the lesson list) and feeds the Today review.

**F4. Saving and catching up.**
- The workspace is saved after every change (localStorage, `wdl:build:*`) and included in Export/Import.
- Every step has a **reference snapshot**. "Load the reference code for this step" lets a student who is stuck or skipped ahead continue with a working project, after a confirm.

**F5. The finished result.**
- **Download project:** a zip with all files plus a `README` explaining how to run it on XAMPP (with the real MySQL DSN).
- **Showcase:** the finished app running in the browser.

**F6. Checks** (add to `tools/check.js`):
- Every step's reference snapshot passes that step's checks, and the starting state of each step (the previous snapshot) does not.
- The final snapshot runs end to end: register → list → login → session → logout.
- Both languages, 1366px and 390px.

**Build after D and E, and after the final is safe.**
- Before 27 Dec, stages 1–3 can come first: they cover the midterm-style questions that are also on the final.

## Done after this plan (2026-11-29): the current design, do not undo
- **Lessons have 5 steps**, at Nezar's request: Explanation, Deeper Understanding, Key Points, Mistakes & Summary, Recall & Challenge. `STEP_PARTS` in `js/content.js` groups the 8 parts of a lesson; the lesson schema is unchanged. Positions saved under the old 8 steps are mapped (see CLAUDE.md).
- **Lazy loading** is in place: `js/loader.js` loads the Arabic content and the exam / paper / drills group when needed.
- **Logical CSS properties** are used for the mirrored rules; code and the always-LTR blocks stay physical on purpose.

## Order and commits
A1 → A2 → A3 → A4 → B1 → B2 → B3 → B2b → C1 + drills 1 & 4 → C5 → C3 + drill 2 → C4 + drills 3 & 5 → D → E (all done) → F.

One commit per item. Each must pass the CLAUDE.md checks, work at 390px, and work in both languages.
