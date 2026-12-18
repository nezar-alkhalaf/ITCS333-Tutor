/* Study tracks.
   This file is the ONLY place that decides what belongs to the Midterm, the Final or the Full course.
   To change the scope next semester, edit the list below and nothing else.

   A track:
     id         short id, saved in localStorage as wdl:track
     label      name on the switch
     examDate   ISO date and time of the exam (Bahrain is +03:00). Leave it out for a track with no exam.
     scopeNote  one line shown on the home page
     chapters   book chapters, shown in the footer
     modules    module ids (see MODULES in js/content.js), or '*' for every module
     lessons    optional single lessons: 'lesson-id' adds one, '-lesson-id' removes one
     exams      mock exam ids ('midterm' = the 2025-26 format, 'real' = the 2026-27 format, 'final' = typed, 'finalpaper' = the 2-hour paper format), or '*' for all

   If the final turns out to be cumulative, add the midterm modules to the final track's "modules". */
const TRACKS = {
  semester: '2026-27 Sem 1',
  list: [
    { id: 'mid',
      label: { en: 'Midterm', ar: 'الميد' },
      examDate: '2026-11-12T15:00+03:00',
      scopeNote: { en: 'HTML + CSS + JS (till events)', ar: 'HTML + CSS + JS (لين الـ events)' },
      chapters: { en: 'chapters 3, 4, 5, 7, 8 and 9 (up to events)', ar: 'الفصول 3 و 4 و 5 و 7 و 8 و 9 (لين الـ events)' },
      modules: ['html', 'forms', 'css', 'layout', 'js', 'dom', 'events'],
      exams: ['real', 'midterm'] },
    { id: 'final',
      label: { en: 'Final', ar: 'الفاينل' },
      examDate: '2026-12-27T08:30+03:00',
      /* the instructor's final-exam scope (announced 2026-12-09): slides Ch 3-5, 7-10, 12, 14-16, plus the course project and assignments 1-6.
         Ch 1-2 ('web') and the bonus lessons are not in the final; they stay under the Full course. */
      scopeNote: { en: 'HTML, CSS, JS (incl. APIs and async), PHP, databases with PDO, state and security, plus questions on your course project and assignments 1–6', ar: 'HTML و CSS و JS (مع الـ APIs والـ async)، و PHP، وقواعد البيانات بـ PDO، والـ state، والـ security، وفوقها أسئلة على الـ course project والـ assignments من 1 لين 6' },
      chapters: { en: 'chapters 3 to 5, 7 to 10, 12 and 14 to 16', ar: 'الفصول 3 لين 5، و 7 لين 10، و 12، و 14 لين 16' },
      modules: ['html', 'forms', 'css', 'layout', 'js', 'dom', 'events', 'async', 'php', 'db', 'state', 'security'],
      exams: ['finalpaper', 'final', 'real', 'midterm'] },
    { id: 'all',
      label: { en: 'Full course', ar: 'المادة كاملة' },
      scopeNote: { en: 'Every lesson, in book order', ar: 'كل الدروس، بترتيب الكتاب' },
      chapters: { en: 'chapters 1 to 5, 7 to 10, 12 and 14 to 16', ar: 'الفصول 1 لين 5، و 7 لين 10، و 12، و 14 لين 16' },
      modules: '*', exams: '*' }
  ]
};

/* Helpers. No scope decisions below this line. */
(() => {
  const byId = id => TRACKS.list.find(t => t.id === id);
  const when = t => t.examDate ? Date.parse(t.examDate) : NaN;
  TRACKS.byId = byId;
  /* default: the track whose exam is the nearest in the future; if none, the full course */
  TRACKS.fallback = () => {
    const now = Date.now();
    const next = TRACKS.list.filter(t => when(t) > now).sort((a, b) => when(a) - when(b))[0];
    return next || TRACKS.list.find(t => t.modules === '*') || TRACKS.list[0];
  };
  TRACKS.current = () => byId(U.store.get('track', null)) || TRACKS.fallback();
  TRACKS.pick = id => U.store.set('track', id);
  TRACKS.isFull = t => t.modules === '*';
  TRACKS.hasModule = (t, mid) => t.modules === '*' || t.modules.includes(mid);
  TRACKS.hasLesson = (t, L) => {
    const one = t.lessons || [];
    if (one.includes('-' + L.id)) return false;
    return one.includes(L.id) || TRACKS.hasModule(t, L.module);
  };
  TRACKS.hasExam = (t, id) => t.exams === '*' || (t.exams || []).includes(id);
  /* the exam track a lesson belongs to (used for the "not in this scope" banner) */
  TRACKS.owner = L => TRACKS.list.find(t => t.modules !== '*' && TRACKS.hasLesson(t, L)) || null;
  TRACKS.text = o => o ? (o[I18N.lang()] || o.en) : '';
  TRACKS.date = t => when(t);
})();
