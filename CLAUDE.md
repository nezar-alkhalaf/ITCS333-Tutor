# CLAUDE.md: ITCS333 Tutor

Read this file first, then `PLAN-NEXT.md` (the current work plan). `PLAN-FINAL.md` is done and kept for history.

## What this is
A public, static study site for **ITCS333 Internet Software Development** (University of Bahrain, Dr. Abdulla Subah, textbook Connolly & Hoar, *Fundamentals of Web Development* 3rd ed.).

The owner is Nezar, a CS student. Classmates use the site too, so content must be correct and must follow the course exactly.

It is hosted on **GitHub Pages** from the `main` branch root. There is no server, no build step, and no framework.

## Hard rules
1. **Stay inside the official scope.** The midterm part covers HTML + CSS + JS up to events and is finished. The final part covers the chapters listed in `PLAN-FINAL.md`. Do not add topics outside the course spec. If something is uncertain, label it "Bonus: may not be in the exam".
   - The split between exams can change each semester. `js/tracks.js` is the **only** place that decides which modules belong to the Midterm, the Final or the Full course. Never hard-code exam scope anywhere else.
2. **Every model answer must be run and must pass its own checks before you commit.** Never write a check by reasoning only; run it.
3. **Never commit course material.** Slides, lecture notes and past exam papers are copyrighted.
   - They live in the separate **private** repo `itcs333-materials`, or in `private/`, which is git-ignored.
   - Use them as reference only.
   - All lesson text, examples and questions in this repo must be original wording.
4. **Bilingual.** Every new lesson or question needs an Arabic version:
   - Gulf Arabic, with technical terms kept in English.
   - Code is never translated.
   - The Arabic must stay aligned item by item with the English (see "Content schema").
5. **Keep it static.** Plain `<script>` files loaded in order from `index.html`, with no bundler.
   - A large runtime (for example php-wasm) must be **lazy-loaded** only on pages that need it.
   - Pin the CDN versions of any such runtime.
6. **Don't break saved progress.**
   - localStorage keys are prefixed `wdl:` (historic name). Keep that prefix.
   - Never rename existing lesson ids.
7. **Commits:** one per finished step, with a clear message. Run the checks below first.

## Architecture (vanilla JS)
| File | Role |
|---|---|
| `index.html` | Shell. Script order matters: util, i18n, tracks, content*, content-simpler, questions*, review, loader, app (the Arabic content and the exam / paper / drills files are lazy groups listed in `js/loader.js`) |
| `css/app.css` | Design tokens (cobalt accent `#2346D8`), light/dark, RTL, lesson grid with resizable sidebar. New rules use logical properties (`inset-inline-start`, `border-inline-start`, `text-align: start`) so RTL needs no override; code, the editor, `.spec` and `.history` stay physical on purpose (they are always left-to-right). `html { scroll-padding-bottom }` keeps a focused option or Run button above the sticky Back/Next bar, which stops being sticky while an editor has focus on a phone. In dark mode, text on an `--accent` background is dark (`#0B1118`), as on `.btn.primary` |
| `js/loader.js` | `LOAD`: lazy script groups. `ar` (content-ar*) is written into the page before `app.js` when the saved language is Arabic, otherwise loaded on the switch; `exam` (shortanswers, exam, exam-final*, paper*, drills*) is loaded by `route()` for `practice*`, `paper*`, `drill*`, `exam`, `today`, and quietly from the home page for a student who has started. These files are no longer listed in `index.html`: add a new one to the group in `loader.js`, in order. `LOAD.all()` loads everything (`tools/check.js` calls it). `questions-ar.js` stays eager because `questions2-4` append to it |
| `js/util.js` | `U.md` (paragraphs, `- ` / `1. ` lists, `[[inline code]]`, `**bold**`), `U.hl` highlight, `U.codeBlock`, `U.editor` (textarea over highlighted pre), `U.run` (sandboxed iframe via srcdoc), `U.hiddenFrame`, `U.store` (localStorage) |
| `js/i18n.js` | UI strings `S.en` / `S.ar`, `I18N.t()`, `I18N.lesson(L)` merges `LESSONS_AR`, `I18N.question(q,i)` merges `QUESTIONS_AR` |
| `js/tracks.js` | `TRACKS`: the Midterm / Final / Full course scope (modules, exam dates, mock exams) and its helpers. `app.js` reads the scope only through `scope()` and `TRACKS.has*` |
| `js/content.js`, `content2.js` | `MODULES`, `PART_NAMES` (the 8 parts of a lesson), `STEP_NAMES` + `STEP_PARTS` (the 5 steps a lesson is shown in, and the parts each one shows), and the first 20 lessons. A lesson's position is saved in `wdl:step5` / `wdl:seen5:<id>`; positions saved when every part was its own step (`wdl:step`, `wdl:seen:<id>`, 0-7) are read through `STEP_PARTS` in `app.js` and never rewritten |
| `js/content3.js` | 8 lessons from the lecture notes, spliced into `LESSONS` after given ids |
| `js/content-ar*.js` | `LESSONS_AR[id]` |
| `js/content-simpler.js` | `SIMPLER[id] = {en, ar}` for the first 28 lessons; newer lessons carry `simpler` in the lesson itself |
| `js/questions.js` (+ `questions-ar.js`) | `QUESTIONS` and `PUZZLES`, aligned 1:1 with `QUESTIONS_AR` |
| `js/questions2.js` | Extra questions, each carrying its own `ar` field |
| `js/exam.js` | `SCENARIOS` and `EXAM.PARTS` (spec, model, grade) for the mock midterm |
| `js/exam-final.js` | `FINAL`: mock final parts (Q1 arrays/regex, Q2 PDO, Q3 state, Q4 short answers), scenarios, line-by-line PHP marking, `selfTest` |
| `js/exam-final2.js` | More scenarios for the mock final, added with `FINAL.addScenarios`: Q1 forms + checkbox arrays (cameras, burgers, salary with extras, DVDs, from one generator), Q2 PDO (restaurants with stars, students at risk, tours by season with `execute([...])`, restock with `exec`), Q3 state (preferences cookie, cart and orders in the session, 6-hour cookie). A scenario may bring its own `spec/starter/model/checks/requests`; the part dispatches to them. In cookie and session scenarios the PHP block is above the form |
| `js/paper.js` | `PAPER`: Paper Mode questions (exam text, drawn picture, given code, reference box, model answer, rubric rows with a bilingual "Common mistake" note and an auto-check `t`), `PAPER.check`, `PAPER.selfTest`. Each question has a `slot` (q1 form, q2 CSS, q3 JS): the real-format mock (`#exam`, exam id `real`, 25 marks / 60 min) takes one question per slot. A rubric row without `t()` is a written answer (self-graded); its `fact()` is run on the model answer to prove it is true. `PAPER.fromLesson(lesson)` turns a lesson's coding challenge into a paper question (route `#paper-lesson-<id>`, the "Try it on paper" button in each lesson): each check is one mark, any non-empty starter code is shown as "Given", and `PAPER.lessonSelfTest` runs every challenge through that path. The 2-hour paper-format mock final (exam id `finalpaper`, 7 questions) takes Q1-Q3 from the slots, Q4-Q6 from the PHP parts of `exam-final.js` via `PAPER.fromFinal` (rubric rows = that part's own line-by-line checks, typed mode = `FINAL.grade`) and Q7 from `SHORT` via `PAPER.fromShort`; `PAPER.finalSelfTest` checks all of it. Its marks for Q4-Q7 are an estimate (said in the UI). Every slot question carries a `scenario` (one line, e.g. "Join Bahrain Fit (gym)"). `PAPER.catalog(inTrack, withFinal)` builds the `#paper` list, grouped Q1 HTML form, Q2 CSS, Q3 JavaScript and, when `withFinal` (tracks with the `finalpaper` exam), Q4 PHP forms and arrays / Q5 PDO / Q6 State (every scenario of `exam-final.js`, id `final-<part>-<scenario key>`, label from the scenario's `title`) and Q7 short answers (the pairs of `FINAL.shortPool`, id `final-short-<id>+<id>`); `PAPER.finalQ(id)` opens one of those, `PAPER.labelOf(id)` gives its list label, `PAPER.catalogSelfTest` checks that every item opens, the marks match and the labels are unique. A new PHP scenario needs a `title` |
| `js/paper-q1.js` | Q1 form variants (gym, library, course registration, event booking, job application) generated from a config (`PAPER.formVariant`; one bilingual row per control type in `PAPER.FORM_ROWS`), slot `q1`, 8 marks each; `PAPER.formDrill()` makes the random 3-control form for drill 2 |
| `js/paper-q2.js` | Q2 CSS variants (shop, team, menu, courses, gallery, clinic, hotel, lab) from one page skeleton: rule 3 rotates descendant / grouping / attribute / first-child, rule 4 even or odd + `:hover`, (c) cascade rotates tie / class beats elements / two classes beat one; slot `q2`, 8 marks each. `PAPER.cssDrill()` (drill 3, three rules) and `PAPER.cascadeDrill()` (drill 5) |
| `js/paper-q3.js` | Q3 of the real-format papers = (a) a function (3) + (b) an event handler (6). 7 function parts (`PAPER.FN`: capitalize, count longer than N, reverse each word, drop empty, add "!", total, longest) and 5 handler parts (`PAPER.HANDLERS`: submit → `<li>`, submit → `<tr>`, toggle a class, delegation remove, running total); each part carries its model, its test and its rubric rows (bilingual "Common mistake"). A row judges only its own lines (function rows see the function's source, handler rows the rest). 7 variants = pairs of parts, registered in `PAPER.QS` with slot `q3` (every variant of a slot has the same marks: 8 / 8 / 9) |
| `js/paper-fetch.js` | Fetch and fill the page (Ch 10, module `async`): write and call an async function that gets JSON with `fetch()` and fills the empty elements of a given page by class name. 4 variants (members, courses, books, menu) from one generator, 8 marks each, in the `#paper` list group `fetch` (not part of the mock exams) and as drill 12. The page gets a fake `fetch` for its own url in `starter.html` (not shown in Given); the test also calls the function with the network down, so the try / catch row is checked by running it |
| `js/drills.js` | `DRILLS` (`#drills`, `#drill-<id>`): one pattern in 3-5 minutes, built from the parts of `paper-q3.js` (drill 1 submit handler, drill 4 array/string function) and from small PHP "parts" in the shape of `exam-final.js` (drill 9 `new PDO` + prepared SELECT, drill 10 `setcookie` expiry, drill 11 session list table; run through `PAPER.fromFinal` / `FINAL.grade`), random each time, each drill has a module `m` and is offered on the tracks that include it, results and best clean time in `wdl:drills`; `DRILLS.selfTest` |
| `js/drills2.js` | Drills 6 (find and fix: three exam-style bugs in a form handler, a `total()` function, a CSS block), 7 (predict the output: written answers, each verified by running the snippet) and 8 (complete the `___` blanks of a handler, `longest()` or a delegation handler); pushed onto `DRILLS.list` with `variants`, and `DRILLS.selfTest` runs every variant (the buggy/blank starter passes no row) |
| `js/review.js` | `REVIEW`: daily review. `record(id, ok)` keeps `qstats[id] = {c, w, box, due}` (a wrong answer is due in 1 day, then 3, then 7 after right answers; a question missed before this feature counts as due), `due`, `mix` (older finished modules, stable for the day), `weakDrill` (unclean drill runs + paper misses), the streak (`wdl:streak`), `exportData` / `importData` (only `wdl:` keys, validated), and `selfTest` (restores the real progress afterwards). `app.js` draws the Today card on the home page, the `#today` route, and the Export / Import buttons in the footer and Guide |
| `js/questions3.js`, `questions4.js` | Final-part MCQs (web, async, php, db, state, security), each with its own `ar` |
| `js/shortanswers.js` | `SHORT`: short-answer questions with model answers and key points (EN + AR) |
| `js/content4.js` … `content9.js` (+ `content-ar4` … `ar9`) | Final-part modules: async, php, db, state, security, web |
| `js/php-runner.js` | `PHPRUN`: PHP 8.4 in the browser (php-wasm + PDO SQLite, lazy, pinned). Fake requests, cookies, sessions, `mysql:` DSN mapped to SQLite. See the decision in `PLAN-FINAL.md` section 2 |
| `js/app.js` | Hash router (`#home`, `#learn`, `#lesson-<id>`, `#practice*`, `#paper`, `#paper-<id>` (a slot question or a `final-…` list item), `#paper-lesson-<id>`, `#today`, `#drills`, `#drill-<id>`, `#exam`, `#guide`, hidden `#php-lab`) and views: `lab()` (web, js and php modes), `quiz()`, `helpPanel()`, `challenge()`. Home: the quick cards (Learn, Practice, Puzzles, Random exam question, Paper mode, Drills) and the Today card, which becomes "Start here" (`startHere()`: lesson 1 and drill 2) for a student with no lesson done and no drill run; the `#today` page shows the same card then. Lesson page under 960px: the menu is a drawer that starts closed every time (class `m-open`, not saved; the saved `wdl:sideHidden` is the wide-screen sidebar only) and the 5 steps are the `.step-row` buttons at the top |

### Content schema (lesson)
```js
{ id, module, title,
  big, simple,                       // markdown-lite strings
  simpler?,                          // optional "Simpler explanation" (shown on demand in step 1, under Simple Explanation)
  deeper: [ string | {code, lang} | {try: {task, html, css?, js?}} ],
  points: [string], exam: [string],
  mistakes: [{lang, wrong, right, why}],
  summary: [string],
  recall: [{q, o:[...], a, why}],
  challenge: { task, tabs, starter:{html,css?,js?}, checks:[{d, t(doc, win, src, r)}],
               test?: async fn, exports?: [names], solution:{...} } }
```

The Arabic entry `LESSONS_AR[id]` mirrors this shape:
- `deeper`: same length; `null` keeps the English item (used for code); a string replaces text; `{task}` translates a "Try it".
- `mistakes`: an array of `why` strings.
- `recall`: `{q, o?, why}`.
- `challenge`: `{task}`.

## Checks before every commit
Run them all with `node tools/check.js` (it serves the site itself; `--only=align,chal,exam,routes` and `--no-php` narrow it). The list below is what it checks.
- `node --check js/*.js`
- Serve with `python3 -m http.server 8765`, then run a headless browser (Playwright) to:
  - open every route in **both** languages with no console errors;
  - run every challenge's model solution and confirm all checks pass;
  - confirm every mock-exam model answer gets full marks and an empty answer gets 0 (midterm `EXAM` and final `FINAL.selfTest`);
  - confirm `PAPER.selfTest` reports nothing (every rubric adds up to its marks, the model answer passes every row, a blank answer passes none), and the same for `PAPER.finalSelfTest`, `PAPER.catalogSelfTest`, `DRILLS.selfTest` and `REVIEW.selfTest`;
  - open every item of the `#paper` list;
  - open a lesson with each old saved step (`wdl:step` 0-7) and confirm it lands on the step that holds that part;
  - at 390px in both languages: the lesson menu starts closed, the step row has 5 buttons, the lesson starts in the top 60% of the screen, no sideways scroll, no focused answer option under the Back/Next bar.
- Check that every `QUESTIONS[i]` has a matching `QUESTIONS_AR[i]`, and every lesson's Arabic `deeper` has the same length as the English one.

## Working style (Karpathy guidelines)
Source: [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) (MIT). The same text is installed as the project skill `.claude/skills/karpathy-guidelines`. Where these conflict with the rules above, the rules above win.

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
