/* UI language: 'en' or 'ar' (Arabic with English technical terms). */
const I18N = (() => {
  let lang = U.store.get('lang', 'en');
  const S = {
    en: {
      navLearn: 'Learn', navPractice: 'Practice', navExam: 'Mock exam', navGuide: 'How to use',
      footer: c => `Built for ITCS333 Internet Software Development (University of Bahrain). Content follows Connolly & Hoar, Fundamentals of Web Development 3rd ed., ${c}. Progress is saved in this browser only.`,
      heroTitle: 'Learn web development by writing it.',
      heroLead: (n, note, exam) => `${n} short lessons: ${note}. Every lesson ends with code you write and the site checks for you${exam ? ', then a mock exam marked line by line like the real paper' : ''}.`,
      trackLabel: 'What are you studying for?', trackEmpty: 'The lessons for this part are not on the site yet. Choose another track at the top.',
      daysTo: (d, n) => `${d === 1 ? 'day' : 'days'} to the ${n}`, examWas: (n, w) => `The ${n} exam was on ${w}.`,
      notInTrack: (cur, own) => `This lesson is not in the ${cur} scope${own ? ': it is part of the ' + own : ''}.`, switchTo: n => `Switch to ${n}`,
      noExam: 'There is no mock exam for this track yet. Choose another track at the top.', noQsTrack: 'No questions for this track yet.',
      lastLessonNoExam: 'That was the last lesson of this track.', backToLessons: 'Back to the lessons',
      guideScope: (n, note, ch) => `You are on the <strong>${n}</strong> track: ${note} (${ch}).`,
      continue: 'Continue: ', start1: 'Start lesson 1', takeMock: 'Take a mock exam', lessonsDone: (a, b) => `${a} of ${b} lessons done`,
      qLearnT: 'Learn', qLearnD: (m, n) => `${m} modules, ${n} lessons, each in 5 steps: from the explanation to a quiz and a coding challenge.`,
      qPracT: 'Practice questions', qPracD: n => `${n} MCQs with explanations, many modelled on past ITCS333 exams.`,
      qPuzT: 'Specificity puzzles', qPuzD: '"Which colour wins?" questions like the 2024-25 midterm, explained rule by rule.',
      qRandT: 'Random exam question', qRandD: 'One question from a mock paper, auto-marked with the real mark split.',
      thePath: 'The path', howStudy: 'How to study with this site', nLessons: n => `${n} lessons`,
      lessonsH: 'Lessons', lessonsLead: 'Work through them in order the first time. Each lesson: 5 steps, a live editor, a quick quiz and a coding challenge.',
      quizDone: 'Quiz done', chalDone: 'Challenge ✓',
      lessonOf: (a, b) => `lesson ${a} of ${b}`, prevLesson: '← Previous lesson', nextLessonBtn: 'Next lesson →', jump: 'Jump to a lesson',
      thisLesson: 'This lesson', allChapters: 'All chapters', keysHint: 'Keys: <kbd>←</kbd> <kbd>→</kbd> steps · <kbd>Shift</kbd>+<kbd>←</kbd> <kbd>→</kbd> lessons',
      stepOf: (a, n) => `Step ${a} of ${STEP_NAMES.length} · ${n}`, back: '← Back', next: 'Next →', mockArrow: 'Mock exam →',
      tryIt: 'Try it.', examFocusLead: 'How this topic appeared in real ITCS333 exams.', wrong: 'Wrong', right: 'Right',
      recallLead: 'Answer from memory first. Then write the code yourself.', codingChallenge: 'Coding challenge',
      nextLessonBanner: t => 'Next lesson: ' + t, lastLesson: 'That was the last lesson. Time for a mock exam.', goNext: 'Go to next lesson →', startMock: 'Start a mock exam →',
      reset: 'Reset', run: '▶ Run', result: 'Result', console: 'Console', consoleEmpty: 'Console output appears here',
      check: 'Check my answer', showModel: 'Show model answer', hideModel: 'Hide model answer', checking: 'Checking…', allPassed: 'All checks passed. Challenge complete.',
      correct: 'Correct.', notQuite: 'Not quite.',
      practiceH: 'Practice', ptQuiz: 'Quick quiz', ptPuz: 'Specificity puzzles', ptRand: 'Random exam question', ptChal: 'All coding challenges',
      topic: 'Topic', allTopics: 'All topics', questions: 'Questions', all: 'All', onlyWrong: 'only ones I got wrong', newSet: 'New set',
      noQs: 'No questions here yet. Answer some sets first, then come back to repeat the ones you missed.', scored: (r, t) => `You scored ${r} / ${t}.`, another: 'Another set',
      puzMethod: 'Method: 1) cross out rules that do not match the element, 2) compare specificity (id, class, element), 3) on a tie, the later rule wins. Inline style beats all selectors. The answers here are computed by a real browser.',
      puzzle: n => 'Puzzle ' + n, whatApplied: (prop, label) => `What ${prop === 'color' ? 'color' : 'border'} is applied to ${label}?`,
      rulesSet: 'Rules that set this property:', noMatch: 'does not match this element', puzFoot: 'Among the matching rules, the highest specificity wins; on a tie, the one written last.',
      scenario: 'Scenario', anotherQ: 'Another question', mark: 'Mark my answer', marking: 'Marking…', model: 'Model answer',
      showHtml: 'Show the HTML you are working with (Q1 model answer)', noAuto: 'No autocomplete here on purpose: the real exam is on paper. Write every small line; each is about 1 mark.',
      examEnglish: '',
      chalLead: 'Every lesson ends with a coding challenge. They are also listed here so you can redo them.', done: 'Done ✓', todo: 'To do',
      mockH: 'Mock midterm', mockLead: 'Same structure and marking as the ITCS333 Midterm 2025-26: <strong>Q1 HTML + CSS (21)</strong>, <strong>Q2.A JavaScript (17)</strong>, <strong>Q2.B JavaScript (17)</strong> = 55 marks in 60 minutes. Each attempt uses a different scenario, so you cannot just memorise ids.',
      random: 'Random', timer60: '60-minute timer', startExam: 'Start exam', resume: 'Resume unfinished exam', attempts: 'Your attempts',
      thDate: 'Date', thScenario: 'Scenario', thTotal: 'Total', submit: 'Submit exam', clickAgain: 'Click again to submit', runAll: 'Run my whole page',
      runAllNote: 'Your Q1 page with your Q2.A and Q2.B code together. Try adding rows and calculating. Click a question tab to go back.',
      markingExam: 'Marking your exam…', markingLead: 'Running your code against the marking scheme.', newAttempt: 'New attempt', practiseSingle: 'Practise single questions',
      reviewNote: 'Every ✗ line is a mark lost. Open the model answer under each question and compare line by line, then retry the same part in <a href="#practice-exam">Random exam question</a>.',
      min: 'min', mockTitle: 'Mock midterm',
      hint: 'Hint', hintNext: 'Next step:', hintAllPass: 'Everything already passes. Press Check my answer.', hintLine: 'Next line from the model answer', addLine: 'Add this line to my code',
      lineAdded: 'Added to your code at the cursor. Press Run or Check to see the effect.', hintNoMore: 'Your code already has every line of the model answer. Press Check to see what is still wrong.', hintsUsed: n => `Hints used: ${n}`,
      mcqHint: 'Hint: remove a wrong answer', ptPlay: 'Playground', playLead: 'Free space to write and run your own HTML, CSS and JavaScript. Saved automatically in this browser.', playClear: 'Clear all',
      hideMenu: 'Hide menu', showMenu: 'Show menu', menu: 'Menu', hideShort: 'Hide', resizeMenu: 'Drag to change the menu width (double-click to reset)', fullTip: 'Full screen: editor and result fill the whole screen (Esc to exit)', exitFull: 'Exit full screen (Esc)', layoutTip: 'Switch layout: code beside the result, or code on top with the result below',
      mockFinalH: 'Mock final', timer120: '120-minute timer (like the real final, 08:30–10:30)',
      mockFinalLead: n => `Four parts, ${n} marks: <strong>Q1</strong> PHP arrays and preg_match, <strong>Q2</strong> a PDO prepared statement, <strong>Q3</strong> cookies and sessions over several requests, <strong>Q4</strong> two short answers. The code parts run in real PHP and are marked line by line; you mark Q4 yourself against the key points. Each attempt picks different scenarios. This paper is modelled on the course's past patterns, not on an official format.`,
      q4Lead: 'Write both answers as you would on paper. After you submit, you will compare them with the model answers and tick the key points you covered.',
      q4Mark: 'Compare each answer with the model answer and tick the key points it really covers. The score updates as you tick.', yourAnswer: 'Your answer',
      ptShort: 'Short answers', noShort: 'No short-answer questions for this track yet.',
      shortLead: 'Write your answer first, as you would on paper. Then compare it with the model answer and tick the key points you covered: the examiner gives marks for these points. Your answers are saved in this browser.',
      shortPlaceholder: 'Write your answer here…', shortCompare: 'Compare with the model answer', shortHide: 'Hide the model answer',
      shortModel: 'Model answer', shortPoints: 'Tick the key points your answer covers', shortScore: (n, k) => `${n} / ${k} points`,
      simplerShow: 'Simpler explanation', simplerHide: 'Hide the simpler explanation', simplerTitle: 'In simpler words',
      phpLoading: 'Loading PHP… (a few MB, the first time only)', phpLoadFail: 'Could not load the PHP runtime. Check your internet connection and press Run again.',
      phpNewVisitor: 'New visitor', phpNewVisitorTip: 'Start again as a new visitor: no cookies, no session, fresh database',
      phpRaw: 'Show the HTML that the script sent', phpFiles: 'Files and database on this server',
      phpDb: (n, u, p) => `Database "${n}" (user "${u}", password "${p}"). The exam form new PDO("mysql:host=localhost;dbname=${n}", ...) works here: the sandbox answers it with these tables. They are reset on every Run.`,
      phpLink: h => `(link to ${h}: only this one page exists in the sandbox)`, phpDied: 'die() / exit stopped the script here',
      phpRedirect: u => `header Location: the browser would now go to ${u}`, phpCookieGone: 'deleted', phpCookieSession: 'until the browser closes',
      ptPaper: 'Paper mode', paperLead: 'The real exam is written by hand: no editor, no autocomplete, no Run button. Each question here looks like the printed paper. Write your answer on paper with the timer running (or print it), then press "I finished writing", compare with the model answer and tick only the marks your paper really earns. After that you can type what you wrote and let the site check it.',
      paperNone: 'No paper questions for this track yet. Choose another track at the top.', paperMarks: n => `${n} marks`, paperBest: 'Best', paperHist: 'Your paper attempts', paperQ: 'Question', paperLost: 'Lost marks on',
      paperBack: '← All paper questions', paperTimer: m => `Timer (${m} min)`, paperPrint: 'Print (A4)', paperFinished: 'I finished writing',
      paperHowTo: 'Write on paper, not on the screen. No hints, no starter code: just you and the question.', paperTimeUp: 'Time is up. Put the pen down and press "I finished writing".',
      paperModel: 'Model answer', paperRubric: 'Marking rubric', paperRubricLead: 'Tick a row only if your paper has it exactly. Read the common mistake under each row: it is where most marks are lost.',
      paperMistake: 'Common mistake', paperSave: 'Save my score', paperSaved: m => `Saved to your history (${m} min).`,
      paperType: 'Type it to check', paperTypeLocked: 'Grade yourself first. Then you can type your paper answer and check it.', paperTypeLead: 'Type exactly what you wrote on paper (mistakes included), then check it. This does not change your saved score.',
      paperCheck: 'Check what I typed', paperAuto: (n, k) => `What you typed passes ${n} of ${k} rubric rows.`,
      realName: 'Real format (2026-27)', mockOldName: '2025-26 format', realH: 'Mock paper in the real format (2026-27)',
      realLead: 'The 2026-27 midterm had a new format, and the instructor said the final follows the same style and difficulty. 25 marks in 60 minutes, written by hand: <strong>Q1 HTML form from a picture (8)</strong>, <strong>Q2 CSS from a given page, with a reference box (8)</strong> and <strong>Q3 JavaScript (9)</strong>. The questions are original, with the same format and the same mark split. Write on paper with the timer running (or print it), then mark yourself with the rubric: the site cannot read handwriting. Afterwards you can type your answers to check them.',
      paperManual: n => `${n} row${n === 1 ? ' is' : 's are'} about a written answer (not code): grade ${n === 1 ? 'it' : 'them'} yourself.`, paperFull: 'Full marks: no skill lost.',
      paperTry: 'Try it on paper', paperTryNote: 'The same task on paper: no editor, no starter code, no hints, and a timer. The challenge checks become your marking rubric.', paperBackLesson: '← Back to the lesson',
      finalPaperName: 'Mock final, paper format (2 h)', finalTypedName: 'Mock final, typed', finalPaperH: 'Mock final in the paper format',
      finalPaperLead: 'The final covers the whole course and, according to the instructor, follows the style and difficulty of the 2026-27 midterm: handwritten, built from a picture, a given page or a scenario, with reference boxes. This mock has seven questions in 2 hours: <strong>Q1 HTML form</strong>, <strong>Q2 CSS</strong> and <strong>Q3 JavaScript</strong> (as in the midterm), then <strong>Q4 PHP arrays and patterns</strong>, <strong>Q5 PDO with a prepared statement</strong>, <strong>Q6 cookies and sessions</strong> and <strong>Q7 two short answers</strong>. Write on paper with the timer running (or print it), then mark yourself with the rubric. Afterwards you can type a code answer to check it: the PHP questions run in your browser and are marked line by line.',
      finalEstimate: 'The marks of Q4 to Q7 are an estimate: the real split of the final is not known yet. Use the total to compare your own attempts, not as a prediction.',
      ptDrills: 'Drills', drillsLead: 'Short drills of one pattern, written on paper and self-graded with a mini rubric. Each one is a new random version. The goal of a drill: finish under its time with zero mistakes. Your best clean time is saved.', drillBack: '← All drills',
      drillBest: 'Best clean time', drillNone: 'No clean run yet', drillRuns: n => `${n} run${n === 1 ? '' : 's'}`, drillTime: 'Time', drillAnother: 'Another one',
      drillReached: m => `Goal reached: under ${m} minutes with zero mistakes.`, drillClean: c => `Zero mistakes in ${c}, but over the time goal: do it again, faster.`, drillMistakes: 'Not clean yet: read the mistakes above and do another one.',
      todayH: 'Today', todayLead: 'A short daily session: questions you missed that are due again, a few from older topics so they stay fresh, and one drill on your weakest pattern.', todayCounts: (d, m) => `${d} due again + ${m} from earlier topics`, todayReview: 'Review set', todayDrill: 'Drill of the day', todayNothing: 'Nothing is due today. Come back tomorrow.', todaySetDone: 'Review set finished. Well done.', todayStart: 'Start today\'s review', todayCardLead: (d, m) => d ? `${d} question${d === 1 ? '' : 's'} due again${m ? ' + ' + m + ' from earlier topics' : ''}.` : (m ? `${m} questions from earlier topics to keep them fresh.` : 'One drill on your weakest pattern.'), streakN: n => n ? `${n}-day streak` : 'No streak yet', streakBest: n => `Best: ${n}`, whyWeak: 'You lost marks here recently', whyNew: 'A pattern you have not tried yet', whyRotate: 'Keep the pattern warm',
      progH: 'Save your progress', progLead: 'Your progress lives in this browser only. Export it to a file to keep a backup or to move to another device, and import it there.', exportBtn: 'Export progress', importBtn: 'Import progress', exportDone: 'Saved as a file.', importConfirm: 'Importing replaces your saved progress in this browser with the file. Continue?', importDone: n => `Imported ${n} saved items.`, importBad: 'This file is not a progress export from this site.',
      labCode: 'Code', labView: 'Editor view',
      loadingPage: 'Loading…', loadFail: 'Could not load this part of the site. Check your connection and reload the page.',
      paperNotTried: 'Not tried',
      qPaperT: 'Paper mode', qPaperD: 'Exam questions in the real paper format: write by hand, then mark yourself with the rubric.', qDrillT: 'Drills', qDrillD: 'One exam pattern in 3 to 5 minutes, from forms and CSS rules to PDO and cookies.',
      startHereH: 'Start here', startHereLead: t => `Begin with lesson 1, "${t}", then try a 3-minute drill to see how the exam asks it.`, startHereDrill: 'Try a 3-minute drill',
      phpDays: d => `expires in ${d} day${d === 1 ? '' : 's'}`, phpSecs: s => `expires in ${s} s`, phpJar: 'Cookies in the browser now:', phpEmpty: '(the script printed nothing)'
    },
    ar: {
      navLearn: 'الدروس', navPractice: 'تدريب', navExam: 'امتحان تجريبي', navGuide: 'طريقة الاستخدام',
      footer: c => `مسوّى لمادة ITCS333 Internet Software Development (جامعة البحرين). المحتوى من كتاب Connolly & Hoar، Fundamentals of Web Development الطبعة الثالثة، ${c}. تقدمك ينحفظ في هالـ browser بس.`,
      heroTitle: 'تعلّم الـ web development وأنت تكتبه بيدك.',
      heroLead: (n, note, exam) => `${n} درس قصير: ${note}. كل درس ينتهي بكود تكتبه أنت والموقع يصححه لك${exam ? '، وبعدين امتحان تجريبي يتصحح سطر بسطر مثل الورقة الحقيقية' : ''}.`,
      trackLabel: 'حق شنو قاعد تذاكر؟', trackEmpty: 'دروس هالجزء للحين مو موجودة في الموقع. اختار مسار ثاني من فوق.',
      daysTo: (d, n) => `يوم باقي على ${n}`, examWas: (n, w) => `امتحان ${n} كان ${w}.`,
      notInTrack: (cur, own) => `هالدرس مو داخل في ${cur}${own ? '، هو من ضمن ' + own : ''}.`, switchTo: n => `حوّل على ${n}`,
      noExam: 'ما في امتحان تجريبي لهالمسار للحين. اختار مسار ثاني من فوق.', noQsTrack: 'ما في أسئلة لهالمسار للحين.',
      lastLessonNoExam: 'هذا كان آخر درس في هالمسار.', backToLessons: 'ارجع للدروس',
      guideScope: (n, note, ch) => `أنت الحين على مسار <strong>${n}</strong>: ${note} (${ch}).`,
      continue: 'كمّل: ', start1: 'ابدأ الدرس الأول', takeMock: 'ادخل امتحان تجريبي', lessonsDone: (a, b) => `خلصت ${a} من ${b} درس`,
      qLearnT: 'الدروس', qLearnD: (m, n) => `${m} أقسام و ${n} درس، وكل درس 5 خطوات: من الشرح لين الـ quiz وتحدي الكود.`,
      qPracT: 'أسئلة تدريب', qPracD: n => `${n} سؤال MCQ مع الشرح، وكثير منها على نمط امتحانات ITCS333 القديمة.`,
      qPuzT: 'ألغاز الـ Specificity', qPuzD: 'أسئلة "أي لون يفوز؟" مثل ميد 2024-25، ومشروحة rule بـ rule.',
      qRandT: 'سؤال امتحان عشوائي', qRandD: 'سؤال واحد من ورقة تجريبية، يتصحح تلقائي بنفس توزيع الدرجات الحقيقي.',
      thePath: 'المسار', howStudy: 'شلون تذاكر بهالموقع', nLessons: n => `${n} دروس`,
      lessonsH: 'الدروس', lessonsLead: 'أول مرة امشِ عليها بالترتيب. كل درس فيه 5 خطوات، و editor حي، و quiz سريع، وتحدي كود.',
      quizDone: 'خلصت الأسئلة', chalDone: 'التحدي ✓',
      lessonOf: (a, b) => `الدرس ${a} من ${b}`, prevLesson: 'الدرس السابق →', nextLessonBtn: '← الدرس التالي', jump: 'انتقل لدرس',
      thisLesson: 'هالدرس', allChapters: 'كل الفصول', keysHint: 'الكيبورد: <kbd>←</kbd> <kbd>→</kbd> الخطوات · <kbd>Shift</kbd>+<kbd>←</kbd> <kbd>→</kbd> الدروس',
      stepOf: (a, n) => `الخطوة ${a} من ${STEP_NAMES.length} · ${n}`, back: 'رجوع →', next: '← التالي', mockArrow: '← الامتحان التجريبي',
      tryIt: 'جرّب.', examFocusLead: 'شلون جا هالموضوع في امتحانات ITCS333 الحقيقية.', wrong: 'غلط', right: 'صح',
      recallLead: 'جاوب من ذاكرتك أول، وبعدين اكتب الكود بنفسك.', codingChallenge: 'تحدي الكود',
      nextLessonBanner: t => 'الدرس الجاي: ' + t, lastLesson: 'هذا كان آخر درس. الحين وقت الامتحان التجريبي.', goNext: '← روح للدرس الجاي', startMock: '← ابدأ الامتحان التجريبي',
      reset: 'Reset', run: '▶ Run', result: 'النتيجة', console: 'Console', consoleEmpty: 'مخرجات الـ console تطلع هني',
      check: 'صحّح جوابي', showModel: 'اعرض الحل النموذجي', hideModel: 'خبّي الحل النموذجي', checking: 'قاعد أصحّح…', allPassed: 'كل الفحوصات نجحت. خلصت التحدي.',
      correct: 'صح.', notQuite: 'مو بالضبط.',
      practiceH: 'تدريب', ptQuiz: 'Quiz سريع', ptPuz: 'ألغاز الـ Specificity', ptRand: 'سؤال امتحان عشوائي', ptChal: 'كل تحديات الكود',
      topic: 'الموضوع', allTopics: 'كل المواضيع', questions: 'عدد الأسئلة', all: 'الكل', onlyWrong: 'بس اللي غلطت فيها', newSet: 'مجموعة جديدة',
      noQs: 'ما في أسئلة هني للحين. حل كم مجموعة أول، وبعدين ارجع عشان تعيد اللي غلطت فيها.', scored: (r, t) => `درجتك ${r} من ${t}.`, another: 'مجموعة ثانية',
      puzMethod: 'الطريقة: 1) اشطب الـ rules اللي ما تنطبق على العنصر، 2) قارن الـ specificity (id, class, element)، 3) إذا تعادلوا، الـ rule الأخير يفوز. والـ inline style يغلب كل الـ selectors. الأجوبة هني يحسبها browser حقيقي.',
      puzzle: n => 'لغز ' + n, whatApplied: (prop, label) => `أي ${prop === 'color' ? 'لون (color)' : 'border'} ينطبق على ${label}؟`,
      rulesSet: 'الـ rules اللي تحدد هالـ property:', noMatch: 'ما ينطبق على هالعنصر', puzFoot: 'من الـ rules اللي تنطبق، أعلى specificity يفوز، وإذا تعادلوا فاللي مكتوب آخر.',
      scenario: 'السيناريو', anotherQ: 'سؤال ثاني', mark: 'صحّح جوابي', marking: 'قاعد أصحّح…', model: 'الحل النموذجي',
      showHtml: 'اعرض الـ HTML اللي تشتغل عليه (الحل النموذجي لـ Q1)', noAuto: 'ما في autocomplete هني عن قصد، لأن الامتحان الحقيقي على ورق. اكتب كل سطر صغير، كل واحد تقريبًا عليه درجة.',
      examEnglish: 'نص السؤال بالإنجليزي عن قصد، مثل الامتحان الحقيقي.',
      chalLead: 'كل درس ينتهي بتحدي كود. ومجموعة هني كلها عشان تقدر تعيدها.', done: 'خلص ✓', todo: 'باقي',
      mockH: 'امتحان ميد تجريبي', mockLead: 'نفس هيكل وتصحيح ميد ITCS333 لسنة 2025-26: <strong>Q1 HTML + CSS (21)</strong>، و <strong>Q2.A JavaScript (17)</strong>، و <strong>Q2.B JavaScript (17)</strong> = 55 درجة في 60 دقيقة. كل محاولة بسيناريو مختلف، فما ينفع تحفظ الـ ids بس.',
      random: 'عشوائي', timer60: 'مؤقت 60 دقيقة', startExam: 'ابدأ الامتحان', resume: 'كمّل الامتحان اللي ما خلصته', attempts: 'محاولاتك',
      thDate: 'التاريخ', thScenario: 'السيناريو', thTotal: 'المجموع', submit: 'سلّم الامتحان', clickAgain: 'اضغط مرة ثانية عشان تسلّم', runAll: 'شغّل صفحتي كاملة',
      runAllNote: 'صفحة Q1 حقتك مع كود Q2.A و Q2.B مع بعض. جرّب تضيف صفوف وتحسب. اضغط على تاب أي سؤال عشان ترجع.',
      markingExam: 'قاعد أصحّح امتحانك…', markingLead: 'أشغّل الكود حقك على نموذج التصحيح.', newAttempt: 'محاولة جديدة', practiseSingle: 'تدرّب على أسئلة مفردة',
      reviewNote: 'كل سطر عليه ✗ هو درجة راحت. افتح الحل النموذجي تحت كل سؤال وقارن سطر بسطر، وبعدين أعد نفس الجزء في <a href="#practice-exam">سؤال امتحان عشوائي</a>.',
      min: 'دقيقة', mockTitle: 'امتحان تجريبي',
      hint: 'تلميح', hintNext: 'الخطوة الجاية:', hintAllPass: 'كل شي صح. اضغط "صحّح جوابي".', hintLine: 'السطر الجاي من الحل النموذجي', addLine: 'أضف هالسطر للكود حقي',
      lineAdded: 'انضاف للكود حقك مكان المؤشر. اضغط Run أو صحّح جوابي عشان تشوف النتيجة.', hintNoMore: 'الكود حقك فيه كل أسطر الحل النموذجي. اضغط "صحّح جوابي" عشان تشوف وش باقي غلط.', hintsUsed: n => `التلميحات المستخدمة: ${n}`,
      mcqHint: 'تلميح: شيل جواب غلط', ptPlay: 'ساحة الكود', playLead: 'مكان حر تكتب فيه HTML و CSS و JavaScript حقك وتشغّله. ينحفظ تلقائي في هالـ browser.', playClear: 'امسح الكل',
      hideMenu: 'خبّي القائمة', showMenu: 'اعرض القائمة', menu: 'القائمة', hideShort: 'خبّي', resizeMenu: 'اسحب عشان تغيّر عرض القائمة (دبل كلك يرجعها للأصل)', fullTip: 'شاشة كاملة: المحرر والنتيجة ياخذون الشاشة كلها (Esc للخروج)', exitFull: 'اطلع من الشاشة الكاملة (Esc)', layoutTip: 'غيّر الترتيب: الكود جنب النتيجة، أو الكود فوق والنتيجة تحت',
      mockFinalH: 'امتحان فاينل تجريبي', timer120: 'مؤقت 120 دقيقة (مثل الفاينل الحقيقي، 08:30–10:30)',
      mockFinalLead: n => `أربعة أجزاء، ${n} درجة: <strong>Q1</strong> الـ arrays والـ preg_match في الـ PHP، و <strong>Q2</strong> prepared statement بالـ PDO، و <strong>Q3</strong> الـ cookies والـ sessions على كذا request، و <strong>Q4</strong> سؤالين مقاليين قصار. أجزاء الكود تشتغل بـ PHP حقيقي وتتصحح سطر بسطر، و Q4 تصححه أنت بنفسك على النقاط الأساسية. وكل محاولة تختار سيناريوهات مختلفة. وهالورقة مبنية على أنماط المادة السابقة، مو على شكل رسمي.`,
      q4Lead: 'اكتب الجوابين مثل ما تكتبهم على الورقة. وبعد ما تسلّم، بتقارنهم بالأجوبة النموذجية وتصحّح على النقاط الأساسية اللي غطّيتها.',
      q4Mark: 'قارن كل جواب بالجواب النموذجي وصحّح على النقاط الأساسية اللي فعلًا يغطيها. والدرجة تتحدّث وأنت تصحّح.', yourAnswer: 'جوابك',
      ptShort: 'أسئلة مقالية قصيرة', noShort: 'ما في أسئلة مقالية لهالمسار للحين.',
      shortLead: 'اكتب جوابك أول، مثل ما تكتبه على الورقة. وبعدين قارنه بالجواب النموذجي وصحّح على النقاط الأساسية اللي غطّيتها: المصحّح يعطي الدرجات على هالنقاط. وأجوبتك تنحفظ في هالـ browser.',
      shortPlaceholder: 'اكتب جوابك هني…', shortCompare: 'قارن بالجواب النموذجي', shortHide: 'خبّي الجواب النموذجي',
      shortModel: 'الجواب النموذجي', shortPoints: 'صحّح على النقاط الأساسية اللي غطّاها جوابك', shortScore: (n, k) => `${n} / ${k} نقاط`,
      simplerShow: 'شرح أبسط', simplerHide: 'خبّي الشرح الأبسط', simplerTitle: 'بكلام أبسط',
      phpLoading: 'قاعد أحمّل الـ PHP… (كم MB، أول مرة بس)', phpLoadFail: 'ما قدرت أحمّل الـ PHP runtime. تأكد من الإنترنت واضغط Run مرة ثانية.',
      phpNewVisitor: 'زائر جديد', phpNewVisitorTip: 'ابدأ من جديد كزائر جديد: بدون cookies، بدون session، وقاعدة بيانات جديدة',
      phpRaw: 'اعرض الـ HTML اللي طلّعه السكربت', phpFiles: 'الملفات وقاعدة البيانات اللي على هالـ server',
      phpDb: (n, u, p) => `قاعدة البيانات "${n}" (الـ user "${u}" والـ password "${p}"). صيغة الامتحان new PDO("mysql:host=localhost;dbname=${n}", ...) تشتغل هني: الـ sandbox يرد عليها بهالجداول. وترجع لأصلها مع كل Run.`,
      phpLink: h => `(رابط لـ ${h}: في الـ sandbox ما في إلا هالصفحة)`, phpDied: 'الـ die() / exit وقّف السكربت هني',
      phpRedirect: u => `header Location: الـ browser الحين بيروح لـ ${u}`, phpCookieGone: 'انمسح', phpCookieSession: 'لين يتسكر الـ browser',
      ptPaper: 'وضع الورقة', paperLead: 'الامتحان الحقيقي ينكتب باليد: لا editor ولا autocomplete ولا زر Run. كل سؤال هني شكله مثل الورقة المطبوعة. اكتب جوابك على ورقة والتايمر شغّال (أو اطبعه)، بعدين اضغط "خلصت كتابة"، وقارن مع الجواب النموذجي، وصحّح بس الدرجات اللي ورقتك فعلًا تستاهلها. بعدها تقدر تكتب اللي كتبته والموقع يشيّك عليه.',
      paperNone: 'ما في أسئلة ورقة لهالمسار للحين. اختار مسار ثاني من فوق.', paperMarks: n => `${n} درجات`, paperBest: 'الأحسن', paperHist: 'محاولاتك على الورق', paperQ: 'السؤال', paperLost: 'ضيّعت درجات في',
      paperBack: '→ كل أسئلة الورقة', paperTimer: m => `التايمر (${m} دقيقة)`, paperPrint: 'اطبع (A4)', paperFinished: 'خلصت كتابة',
      paperHowTo: 'اكتب على ورقة، مو على الشاشة. لا تلميحات ولا كود جاهز: بس أنت والسؤال.', paperTimeUp: 'خلص الوقت. نزّل القلم واضغط "خلصت كتابة".',
      paperModel: 'الجواب النموذجي', paperRubric: 'جدول التصحيح', paperRubricLead: 'صحّح السطر بس إذا ورقتك فيها نفس الشي بالضبط. واقرا الغلط الشائع تحت كل سطر: هني تروح أغلب الدرجات.',
      paperMistake: 'غلط شائع', paperSave: 'احفظ درجتي', paperSaved: m => `انحفظت في سجلك (${m} دقيقة).`,
      paperType: 'اكتبه وشيّك عليه', paperTypeLocked: 'صحّح لنفسك أول. بعدين تقدر تكتب جواب الورقة وتشيّك عليه.', paperTypeLead: 'اكتب نفس اللي كتبته على الورقة بالضبط (حتى الأغلاط)، وبعدين شيّك عليه. هذا ما يغيّر درجتك المحفوظة.',
      paperCheck: 'شيّك على اللي كتبته', paperAuto: (n, k) => `اللي كتبته يعدّي ${n} من ${k} سطور في جدول التصحيح.`,
      realName: 'الشكل الحقيقي (2026-27)', mockOldName: 'شكل 2025-26', realH: 'ورقة تجريبية بالشكل الحقيقي (2026-27)',
      realLead: 'ميد 2026-27 كان بشكل جديد، والدكتور قال إن الفاينل بنفس الأسلوب ونفس المستوى. 25 درجة في 60 دقيقة، بخط اليد: <strong>Q1 form من صورة (8)</strong>، و <strong>Q2 CSS من صفحة معطاة مع reference box (8)</strong>، و <strong>Q3 JavaScript (9)</strong>. الأسئلة أصلية بنفس الشكل ونفس توزيع الدرجات. اكتب على ورقة والتايمر شغّال (أو اطبعها)، وبعدين صحّح لنفسك بجدول التصحيح: الموقع ما يقدر يقرا خط اليد. وبعدها تقدر تكتب إجاباتك وتشيّك عليها.',
      paperManual: n => `${n} من السطور عن جواب مكتوب (مو كود): صحّحها بنفسك.`, paperFull: 'درجة كاملة: ما ضيّعت أي مهارة.',
      paperTry: 'جرّبه على الورق', paperTryNote: 'نفس المهمة على الورق: بدون editor وبدون كود جاهز وبدون تلميحات، ومعاها تايمر. وفحوصات التحدي تصير جدول التصحيح حقك.', paperBackLesson: '→ رجوع للدرس',
      finalPaperName: 'فاينل تجريبي، شكل الورقة (ساعتين)', finalTypedName: 'فاينل تجريبي بالكتابة', finalPaperH: 'فاينل تجريبي بشكل الورقة',
      finalPaperLead: 'الفاينل يغطي المادة كاملة، وحسب الدكتور بنفس أسلوب ومستوى ميد 2026-27: بخط اليد، ومبني على صورة أو صفحة معطاة أو سيناريو، مع reference boxes. هالامتحان فيه سبعة أسئلة في ساعتين: <strong>Q1 HTML form</strong> و <strong>Q2 CSS</strong> و <strong>Q3 JavaScript</strong> (مثل الميد)، وبعدين <strong>Q4 PHP arrays و patterns</strong> و <strong>Q5 PDO مع prepared statement</strong> و <strong>Q6 cookies و sessions</strong> و <strong>Q7 جوابين قصيرين</strong>. اكتب على ورقة والتايمر شغّال (أو اطبعها)، وبعدين صحّح لنفسك بجدول التصحيح. وبعدها تقدر تكتب جواب كود وتشيّك عليه: أسئلة الـ PHP تشتغل في المتصفح وتنتصحح سطر بسطر.',
      finalEstimate: 'درجات Q4 لين Q7 تقديرية: التوزيع الحقيقي للفاينل مو معروف للحين. استخدم المجموع عشان تقارن محاولاتك ببعض، مو كتوقع.',
      ptDrills: 'تمارين سريعة', drillsLead: 'تمارين قصيرة على نمط واحد، تنكتب على الورق وتتصحح بجدول تصحيح صغير. كل مرة نسخة عشوائية جديدة. هدف التمرين: تخلصه قبل الوقت بدون أي غلط. وأحسن وقت نظيف ينحفظ.', drillBack: '→ كل التمارين',
      drillBest: 'أحسن وقت نظيف', drillNone: 'ما في محاولة نظيفة', drillRuns: n => `${n} محاولة`, drillTime: 'الوقت', drillAnother: 'واحد ثاني',
      drillReached: m => `وصلت للهدف: أقل من ${m} دقايق بدون أي غلط.`, drillClean: c => `بدون أغلاط في ${c}، بس فوق وقت الهدف: عيده بسرعة أكثر.`, drillMistakes: 'للحين مو نظيف: اقرا الأغلاط فوق وسوّ واحد ثاني.',
      todayH: 'اليوم', todayLead: 'جلسة يومية قصيرة: أسئلة غلطت فيها وحان وقت تراجعها، وكم سؤال من مواضيع أقدم عشان ما تنساها، وتمرين واحد على أضعف نمط عندك.', todayCounts: (d, m) => `${d} أسئلة لازم تراجعها + ${m} من مواضيع سابقة`, todayReview: 'أسئلة المراجعة', todayDrill: 'تمرين اليوم', todayNothing: 'ما في شي مستحق اليوم. ارجع بكرة.', todaySetDone: 'خلصت أسئلة المراجعة. عاشت إيدك.', todayStart: 'ابدأ مراجعة اليوم', todayCardLead: (d, m) => d ? `${d} أسئلة لازم تراجعها${m ? ' + ' + m + ' من مواضيع سابقة' : ''}.` : (m ? `${m} أسئلة من مواضيع سابقة عشان تبقى طازجة.` : 'تمرين واحد على أضعف نمط عندك.'), streakN: n => n ? `سلسلة ${n} أيام` : 'ما في سلسلة لسا', streakBest: n => `الأفضل: ${n}`, whyWeak: 'خسرت درجات هنا قريب', whyNew: 'نمط ما جرّبته من قبل', whyRotate: 'خلّ النمط حاضر في بالك',
      progH: 'احفظ تقدمك', progLead: 'تقدمك محفوظ في هذا الـ browser بس. صدّره لملف عشان تسوي نسخة احتياطية أو تنقله لجهاز ثاني، واستورده هناك.', exportBtn: 'تصدير التقدم', importBtn: 'استيراد التقدم', exportDone: 'انحفظ كملف.', importConfirm: 'الاستيراد يبدّل تقدمك المحفوظ في هذا الـ browser بالملف. تكمل؟', importDone: n => `تم استيراد ${n} عنصر محفوظ.`, importBad: 'هذا الملف مو ملف تقدم مصدّر من هذا الموقع.',
      labCode: 'الكود', labView: 'عرض المحرر',
      loadingPage: 'قاعد أحمّل…', loadFail: 'ما قدرت أحمّل هالجزء من الموقع. تأكد من الإنترنت وحدّث الصفحة.',
      paperNotTried: 'ما جرّبته',
      qPaperT: 'Paper mode', qPaperD: 'أسئلة امتحان بنفس شكل الورقة الحقيقية: اكتب بيدك، وبعدين صحّح نفسك بالـ rubric.', qDrillT: 'تمارين سريعة', qDrillD: 'نمط واحد من الامتحان في 3 لين 5 دقايق، من الـ forms و CSS rules لين PDO والـ cookies.',
      startHereH: 'ابدأ من هنا', startHereLead: t => `ابدأ بالدرس الأول، "${t}"، وبعدين جرّب تمرين 3 دقايق عشان تشوف شلون يجي في الامتحان.`, startHereDrill: 'جرّب تمرين 3 دقايق',
      phpDays: d => `ينتهي بعد ${d} يوم`, phpSecs: s => `ينتهي بعد ${s} ثانية`, phpJar: 'الـ cookies اللي في الـ browser الحين:', phpEmpty: '(السكربت ما طبع شي)'
    }
  };
  const MOD_AR = {
    html: { title: 'أساسيات الـ HTML', blurb: 'هيكل الصفحة، والـ head، والنصوص، والروابط، والصور، والقوائم، والـ semantic elements.' },
    forms: { title: 'الجداول والـ forms', blurb: 'الـ thead والـ tbody، والـ rowspan والـ colspan، والـ inputs والـ attributes حقها، والأزرار.' },
    css: { title: 'الـ CSS selectors والـ styling', blurb: 'الـ selectors، والـ combinators، والـ specificity، والـ box model، والوحدات، والألوان.' },
    layout: { title: 'الـ CSS layout', blurb: 'الـ display، والـ positioning، والـ Flexbox، والـ media queries.' },
    js: { title: 'أساسيات الـ JavaScript', blurb: 'الـ variables، والـ types، والشروط، والـ loops، والـ functions، والـ objects، والـ arrays.' },
    dom: { title: 'الـ DOM', blurb: 'تختار العناصر، وتقراها وتغيّرها، وتنشئ عناصر جديدة مثل صفوف الجدول.' },
    events: { title: 'الـ Events', blurb: 'الـ addEventListener، والـ event object، والـ forms، والـ preventDefault، والـ bubbling، والـ delegation.' },
    web: { title: 'شلون يشتغل الـ web', blurb: 'الـ client والـ server، والـ URL، والـ DNS، والـ HTTP request والـ response.' },
    async: { title: 'الـ APIs والـ async JavaScript', blurb: 'الـ callbacks، والـ Promises، والـ fetch، والـ async/await، والـ JSON، وبناء جدول من بيانات جاية من API.' },
    php: { title: 'أساسيات الـ PHP', blurb: 'الـ syntax، والـ arrays، والـ foreach، والـ functions، والـ strings، والـ preg_match، والـ forms، والـ $_SERVER.' },
    db: { title: 'قواعد البيانات والـ PDO', blurb: 'الـ SQL، والاتصال بـ PDO، والـ query والـ fetch، والـ exec، والـ prepared statements، والـ transactions.' },
    state: { title: 'إدارة الـ state', blurb: 'ليش الـ HTTP ينسى، والـ cookies، والـ sessions، والـ caching.' },
    security: { title: 'الـ Security', blurb: 'الـ XSS، والـ SQL injection، والـ session hijacking، والـ password hashing، والـ HTTPS، والـ validation.' },
    bonus: { title: 'إضافي: الـ Node.js والـ React والـ Laravel', blurb: 'موجودين في الجدول بس مو في قائمة الفصول: مفاهيم بس، وممكن ما تجي في الامتحان.' }
  };
  const PARTS_AR = ['Big Picture · الصورة الكبيرة', 'Simple Explanation · شرح مبسّط', 'Deeper Understanding · فهم أعمق', 'Important Points · نقاط مهمة', 'Exam Focus · تركيز الامتحان', 'Common Mistakes · أغلاط شائعة', 'Mini Summary · ملخص سريع', 'Active Recall · استرجاع نشط'];
  const STEPS_AR = ['Explanation · الشرح', 'Deeper Understanding · فهم أعمق', 'Key Points · النقاط المهمة', 'Mistakes & Summary · الأغلاط والملخص', 'Recall & Challenge · الاسترجاع والتحدي'];

  const t = (k, ...a) => { const v = (S[lang] && S[lang][k] !== undefined) ? S[lang][k] : S.en[k]; return typeof v === 'function' ? v(...a) : v; };
  const isAr = () => lang === 'ar';
  const setLang = l => { lang = l; U.store.set('lang', l); apply(); };
  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
  apply();

  const modTitle = m => isAr() && MOD_AR[m.id] ? MOD_AR[m.id].title : m.title;
  const modBlurb = m => isAr() && MOD_AR[m.id] ? MOD_AR[m.id].blurb : m.blurb;
  const stepName = i => isAr() ? STEPS_AR[i] : STEP_NAMES[i];
  const partName = i => isAr() ? PARTS_AR[i] : PART_NAMES[i];

  /* Localised lesson: Arabic fields where they exist, English otherwise. */
  function lesson(L) {
    const A = isAr() && typeof LESSONS_AR !== 'undefined' ? LESSONS_AR[L.id] : null;
    if (!A) return L;
    const out = Object.assign({}, L);
    if (A.title) out.title = A.title;
    ['big', 'simple', 'simpler', 'points', 'exam', 'summary'].forEach(k => { if (A[k]) out[k] = A[k]; });
    if (A.deeper && A.deeper.length === L.deeper.length) {
      out.deeper = L.deeper.map((d, i) => {
        const x = A.deeper[i];
        if (x === null || x === undefined) return d;
        if (typeof d === 'string' && typeof x === 'string') return x;
        if (d.try && x && x.task) return { try: Object.assign({}, d.try, { task: x.task }) };
        return d;
      });
    }
    if (A.mistakes) out.mistakes = L.mistakes.map((m, i) => A.mistakes[i] ? Object.assign({}, m, { why: A.mistakes[i] }) : m);
    if (A.recall) out.recall = L.recall.map((r, i) => { const x = A.recall[i]; return x ? Object.assign({}, r, { q: x.q || r.q, o: x.o || r.o, why: x.why || r.why }) : r; });
    if (A.challenge && L.challenge) out.challenge = Object.assign({}, L.challenge, { task: A.challenge });
    out.ar = null; /* the Arabic note box is not needed when everything is Arabic */
    return out;
  }
  function question(q, i) {
    const A = isAr() && typeof QUESTIONS_AR !== 'undefined' ? QUESTIONS_AR[i] : null;
    if (!A) return q;
    return Object.assign({}, q, { q: A.q || q.q, o: A.o || q.o, why: A.why || q.why });
  }
  return { t, isAr, setLang, lang: () => lang, modTitle, modBlurb, stepName, partName, lesson, question };
})();

const GUIDE_AR = `<h1>شلون تستخدم هالموقع</h1>
<p class="muted">مسوّى لأي طالب في ITCS333. {{scope}}</p>
<ol class="guide-steps">
  <li><h3>امشِ على الدروس بالترتيب</h3><p>كل درس فيه 5 خطوات: Explanation (الصورة الكبيرة وشرح مبسّط)، و Deeper Understanding (مع editor حي)، و Key Points (النقاط المهمة وتركيز الامتحان)، و Mistakes & Summary، و Recall & Challenge (quiz سريع وتحدي كود). لا تتخطى الـ editor: غيّر الكود واضغط Run.</p></li>
  <li><h3>خلّص كل تحدي كود</h3><p>آخر خطوة في كل درس فيها تحدي، والموقع يصححه سطر بسطر. إذا علقت، اكتب اللي تقدر عليه واضغط "صحّح جوابي"، واقرأ أي سطور ما نجحت قبل ما تفتح الحل النموذجي.</p></li>
  <li><h3>ركّز على نقاط ضعفك</h3><p>استخدم صفحة التدريب: quizzes سريعة حسب الموضوع (فعّل "بس اللي غلطت فيها" عشان تعيد أغلاطك)، وألغاز الـ specificity اللي على نمط امتحان 2024-25.</p></li>
  <li><h3>حل الامتحان التجريبي على ورقة أول</h3><p>الامتحان الحقيقي بخط اليد. اكتب جوابك على ورقة والمؤقت شغّال، وبعدين اكتبه في الامتحان التجريبي وسلّمه. التصحيح على نمط ورقة 2025-26: تقريبًا درجة لكل سطر.</p></li>
  <li><h3>راجع وأعد</h3><p>قارن كل ✗ مع الحل النموذجي، وبعدين أعد نفس الجزء في "سؤال امتحان عشوائي". كل امتحان تجريبي بسيناريو جديد (درجات، سلة مشتريات، مكتبة…)، فأنت تتدرب على النمط مو على الـ ids.</p></li>
</ol>
<h2 style="margin-top:30px">معلومات مفيدة</h2>
<ul>
  <li>تقدمك ينحفظ في هالـ browser بس. لو فتحت من جهاز ثاني، أو فتحه زميلك، يبدأ من الصفر.</li>
  <li>اضغط <kbd>Ctrl</kbd> + <kbd>Enter</kbd> داخل الـ editor عشان تشغّل الكود، و <kbd>Tab</kbd> يسوي مسافة (indent).</li>
  <li>زر English / عربي فوق يغيّر اللغة. في الوضع العربي، المصطلحات التقنية وأسئلة الامتحان تبقى بالإنجليزي، مثل الامتحان الحقيقي.</li>
  <li>المصدر: كتاب Connolly &amp; Hoar، <em>Fundamentals of Web Development</em> الطبعة الثالثة، وامتحانات ITCS333 السابقة.</li>
</ul>
<h2 style="margin-top:30px">الميد، أو الفاينل، أو المادة كاملة</h2>
<p>الزر اللي فوق يحدد حق شنو قاعد تذاكر. يفلتر الدروس، والأسئلة، والتحديات، والامتحانات التجريبية، ويضبط العد التنازلي. تقدمك ينحفظ لكل درس بروحه، فلو غيّرت المسار ما يضيع شي. والدرس اللي مو في المسار اللي اخترته ينفتح عادي من الرابط المباشر، ومعاه ملاحظة تقول هو تابع لأي مسار.</p>
<h3>شلون تغيّر الـ scope في الفصل الجاي</h3>
<p>تقسيمة الميد والفاينل ممكن تتغير كل فصل. وهي مكتوبة في ملف واحد بس: <code>js/tracks.js</code>. لكل مسار، عدّل <code>modules</code> (أي أقسام داخلة)، و <code>examDate</code>، و <code>scopeNote</code>، و <code>chapters</code>. وإذا تبي تنقل درس واحد، أضف الـ id حقه في <code>lessons</code> (أو <code>'-id'</code> عشان تشيله). وإذا الفاينل شامل (cumulative)، أضف أقسام الميد لمسار الفاينل. وما يحتاج تغيّر أي شي ثاني في الموقع.</p>`;
