/* CareerX – careers.js: catalog, quiz, scoring, results */
'use strict';
const $ = (s) => document.querySelector(s), app = $('#app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
try { document.documentElement.dataset.theme = localStorage.getItem('careerxTheme') || 'purple'; } catch {}
const studentName = () => { try { return JSON.parse(localStorage.getItem('careerxProfile')).fullName || 'Student'; } catch { return 'Student'; } };

const CATS = [
  { t: 'Programming & Software Development', i: 'fa-code', d: 'Build software, apps and websites.', s: ['C Programming', 'C++', 'Java Programming', 'Python Programming', 'Web Development', 'Full Stack Development', 'Mobile App Development'] },
  { t: 'Digital Marketing', i: 'fa-bullhorn', d: 'Grow brands and audiences online.', s: ['Social Media Marketing', 'Search Engine Optimization (SEO)', 'Content Marketing', 'Email Marketing', 'Google Ads', 'Branding', 'Affiliate Marketing'] },
  { t: 'Entrepreneurship & Business', i: 'fa-rocket', d: 'Start, run and scale a business.', s: ['How to Become an Entrepreneur', 'Starting a Startup', 'Business Planning', 'Leadership', 'Financial Management', 'Marketing Strategies', 'Business Development'] },
  { t: 'Artificial Intelligence & Technology', i: 'fa-robot', d: 'Work with data, AI and secure systems.', s: ['Artificial Intelligence', 'Machine Learning', 'Data Science', 'Generative AI', 'Robotics', 'Cyber Security', 'Cloud Computing'] },
  { t: 'Design & Creativity', i: 'fa-palette', d: 'Shape how products look and feel.', s: ['UI/UX Design', 'Graphic Design', 'Video Editing', 'Animation', 'Product Design', 'Creative Thinking'] },
  { t: 'Finance & Management', i: 'fa-chart-line', d: 'Manage money, people and projects.', s: ['Financial Analysis', 'Accounting', 'Investment Fundamentals', 'Human Resource Management', 'Project Management', 'Business Analytics'] },
  { t: 'Other Career Opportunities', i: 'fa-briefcase', d: 'More paths worth exploring.', s: ['Teaching', 'Civil Services', 'Research', 'Journalism', 'Content Creation', 'Product Management', 'Freelancing'] }
];

/* Question bank: topic -> 10 x [question, [4 options], index of correct option].
   Add a topic by adding one more entry with exactly 10 questions. */
const Q = {
  'Python Programming': [
    ['Which function prints output in Python?', ['print()', 'echo()', 'console.log()', 'write()'], 0],
    ['Which line creates a list?', ['a = [1, 2, 3]', 'a = (1, 2, 3)', 'a = {1, 2, 3}', 'a = <1, 2, 3>'], 0],
    ['What does 7 // 2 return?', ['3.5', '3', '4', '2'], 1],
    ['Which keyword defines a function?', ['def', 'func', 'function', 'define'], 0],
    ['What is the file extension of a Python script?', ['.py', '.pt', '.pyt', '.python'], 0],
    ['Which data type is immutable?', ['list', 'dict', 'tuple', 'set'], 2],
    ['What does len("CareerX") return?', ['6', '7', '8', '9'], 1],
    ['Which keyword loops over items of a sequence?', ['while', 'for', 'loop', 'repeat'], 1],
    ['How does a single-line comment start?', ['//', '#', '/*', '--'], 1],
    ['What does "Hi" * 2 produce?', ['Hi2', 'HiHi', 'Error', 'Hi Hi'], 1]
  ],
  'C Programming': [
    ['Which header file declares printf()?', ['stdio.h', 'conio.h', 'stdlib.h', 'string.h'], 0],
    ['Which function is the entry point of a C program?', ['start()', 'main()', 'begin()', 'run()'], 1],
    ['How many bytes is an int on most modern systems?', ['1', '2', '4', '8'], 2],
    ['How does a C statement end?', [';', ':', '.', ','], 0],
    ['Which operator gives the address of a variable?', ['&', '*', '#', '@'], 0],
    ['Which format specifier prints a float?', ['%d', '%f', '%c', '%s'], 1],
    ['What is the first index of a C array?', ['1', '0', '-1', '2'], 1],
    ['Which function allocates memory dynamically?', ['malloc()', 'alloc()', 'new()', 'create()'], 0],
    ['What does break do inside a loop?', ['Exits the loop', 'Skips one iteration', 'Restarts the loop', 'Ends the program'], 0],
    ['Which starts a multi-line comment?', ['/*', '//', '#', '<!--'], 0]
  ]
};

const LEVELS = [
  ['Excellent', 'You have demonstrated excellent knowledge in this career field. Keep exploring advanced opportunities.'],
  ['Very Good', 'You have a strong understanding of this career. Continue developing your skills.'],
  ['Good', 'You have a good foundation. Practice more to improve your knowledge.'],
  ['Average', 'You know the basics. Revisit the core concepts, then try the assessment again.'],
  ['Needs Improvement', 'This is a fresh start. Begin with beginner tutorials, then retake the assessment.']
];

let S = {};
const head = (c) => `<h2><i class="fa-solid ${c.i}"></i> ${esc(c.t)}</h2>`;

function home() {
  app.innerHTML = '<div class="cat-grid">' + CATS.map((c, ci) =>
    `<section class="card cat">${head(c)}<p class="hint">${esc(c.d)}</p><div class="tps">` +
    c.s.map((s, si) => `<button type="button" class="tp" data-a="open" data-c="${ci}" data-s="${si}">${esc(s)}${Q[s] ? '' : ' <small>(soon)</small>'}</button>`).join('') +
    '</div></section>').join('') + '</div>';
}

function topic(ci, si) {
  const c = CATS[ci], t = c.s[si], ready = !!Q[t];
  S = { t, c: ci, qi: 0, a: [] };
  app.innerHTML = `<section class="card flat">${head(c)}<h3>${esc(t)}</h3>
    <p>Explore ${esc(t)} as a career path in ${esc(c.t)}. Answer 10 questions to see how much you already know.</p>
    <p class="hint">10 questions · 10 marks each · 100 marks total</p>
    <div class="actions"><button type="button" class="cta" data-a="start" ${ready ? '' : 'disabled'}>Start assessment</button>
    <button type="button" class="btn-soft" data-a="home"><i class="fa-solid fa-arrow-left"></i> All careers</button></div>
    ${ready ? '' : '<p class="none" style="text-align:center;margin-top:12px">This assessment is coming soon.</p>'}</section>`;
}

function quiz() {
  const q = Q[S.t][S.qi], n = S.qi + 1;
  app.innerHTML = `<section class="card flat"><div class="qhead"><b>Question ${n} of 10</b><span>${esc(S.t)}</span></div>
    <div class="bar" role="progressbar" aria-label="Assessment progress" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${n}"><i style="width:${n * 10}%"></i></div>
    <h3 class="q">${esc(q[0])}</h3>
    <div class="chips opts" role="radiogroup" aria-label="Answers">${q[1].map((o, i) => `<label class="chip opt"><input type="radio" name="o" value="${i}"><span>${esc(o)}</span></label>`).join('')}</div>
    <div class="actions"><button type="button" class="cta" id="nx" data-a="next" disabled>${n === 10 ? 'Submit assessment' : 'Next question'}</button></div></section>`;
}

function result() {
  const R = Q[S.t], ok = S.a.map((v, i) => v === R[i][2]);
  const right = ok.filter(Boolean).length, score = right * 10;
  const [level, fb] = LEVELS[score >= 90 ? 0 : score >= 75 ? 1 : score >= 60 ? 2 : score >= 40 ? 3 : 4];
  const C = 339.29;
  app.innerHTML = `<section class="card flat result"><h2 style="justify-content:center">Your results</h2>
    <p><b>${esc(studentName())}</b> · ${esc(S.t)}</p>
    <svg class="ring" viewBox="0 0 120 120" role="img" aria-label="Score ${score} out of 100"><circle class="rb" cx="60" cy="60" r="54"/><circle class="rf" id="rf" cx="60" cy="60" r="54" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle">${score}%</text></svg>
    <div class="stats">
      <div class="stat"><b>${score}/100</b><span>Total score</span></div>
      <div class="stat"><b>${score}%</b><span>Percentage</span></div>
      <div class="stat"><b>${right}</b><span>Correct</span></div>
      <div class="stat"><b>${10 - right}</b><span>Incorrect</span></div>
      <div class="stat"><b>${level}</b><span>Performance level</span></div></div>
    <h3 style="font-size:1.1rem">Answers by question</h3>
    <div class="chart" role="img" aria-label="${right} of 10 correct">${ok.map((v, i) => `<i class="${v ? 'ok' : 'no'}" style="height:${v ? 100 : 30}%" title="Q${i + 1}: ${v ? 'correct' : 'incorrect'}"></i>`).join('')}</div>
    <p class="hint" style="margin:0">Tall green = correct · short red = incorrect</p>
    <p class="fb">${fb}</p>
    <div class="actions"><button type="button" class="cta" data-a="retry">Retake assessment</button>
    <button type="button" class="btn-soft" data-a="home">All careers</button></div></section>`;
  setTimeout(() => { $('#rf').style.strokeDashoffset = C * (1 - score / 100); }, 80);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

app.addEventListener('change', (e) => { if (e.target.name === 'o') $('#nx').disabled = false; });
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === 'open') topic(+b.dataset.c, +b.dataset.s);
  else if (a === 'home') home();
  else if (a === 'start') { S.qi = 0; S.a = []; quiz(); }
  else if (a === 'retry') { S.qi = 0; S.a = []; quiz(); window.scrollTo({ top: 0 }); }
  else if (a === 'next') {
    const sel = app.querySelector('input[name="o"]:checked');
    if (!sel) return;
    S.a.push(+sel.value);
    if (S.qi < 9) { S.qi++; quiz(); } else result();
  }
});
home();
