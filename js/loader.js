/* (questions-ar.js stays a normal script: questions2-4 append to its array.)
   Script groups that are loaded only when needed (the site stays plain <script> files, no bundler):
     ar    the Arabic lessons and questions: written into the page before app.js when the saved language is Arabic,
           otherwise loaded when the student switches to Arabic
     exam  short answers, mock exams, Paper Mode and drills: loaded before the routes that use them
   LOAD.need(group) -> promise (scripts run in order), LOAD.ready(group), LOAD.all() (tests). */
const LOAD = (() => {
  const G = {
    ar: ['content-ar', 'content-ar2', 'content-ar3', 'content-ar4', 'content-ar5', 'content-ar6', 'content-ar7', 'content-ar8', 'content-ar9', 'content-ar10', 'content-ar11'],
    exam: ['shortanswers', 'exam', 'exam-final', 'exam-final2', 'paper', 'paper-q1', 'paper-q2', 'paper-q3', 'drills', 'drills2', 'paper-fetch']
  };
  const files = g => G[g].map(f => 'js/' + f + '.js');
  const state = {}, done = {};
  /* one request per file, all in parallel; async = false keeps them running in the written order */
  function need(g) {
    if (state[g]) return state[g];
    return state[g] = Promise.all(files(g).map(src => new Promise((ok, bad) => {
      const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => { state[g] = null; bad(new Error(src)); };
      document.head.appendChild(s);
    }))).then(() => { if (g === 'ar') mergeSimplerAr(); done[g] = true; });
  }
  let lang = null; try { lang = JSON.parse(localStorage.getItem('wdl:lang')); } catch (e) { /* storage blocked */ }
  if (lang === 'ar') { state.ar = Promise.resolve(); done.ar = true; files('ar').forEach(src => document.write('<script src="' + src + '"><\/script>')); document.write('<script>mergeSimplerAr()<\/script>'); }
  return { need, ready: g => !!done[g], all: () => Promise.all(Object.keys(G).map(need)) };
})();
