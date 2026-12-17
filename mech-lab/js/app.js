/* app.js — routing, page rendering, quiz and progress. Loads last. See ../README.md.
 * Routes are plain hashes: '' or '#units' = home, '#<topic id>' = that topic. */
'use strict';
(function () {
  const { T, esc } = Lab;
  Lab.readColors();

  // ---------- progress (this browser only) ----------
  const KEY = 'mechlab-progress-v1';
  let prog = { q: {}, t: {} };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') prog = { q: s.q || {}, t: s.t || {} };
  } catch (e) { /* storage unavailable: progress just isn't remembered */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const solved = (t) => (prog.q[t.id] || []).slice(0, t.quiz.length).filter(Boolean).length;
  const done = (t) => solved(t) === t.quiz.length;

  const home = document.getElementById('home'), page = document.getElementById('topic'), jump = document.getElementById('jump');
  let cur = null, view = null, hero = null, topic = null;

  jump.innerHTML = '<option value="">All topics</option>' + Lab.units.map((u) =>
    `<optgroup label="Unit ${u.n}: ${esc(u.name)}">` + Lab.topics.filter((t) => t.unit === u.n).map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('') + '</optgroup>').join('');
  jump.addEventListener('change', () => { location.hash = jump.value || 'units'; });

  const status = (t) => {
    const s = solved(t), n = t.quiz.length;
    if (s === n) return '<em class="done">Completed</em>';
    return `<em>${s ? `${s} of ${n} questions solved` : `${n} practice questions`}</em>`;
  };

  // ---------- home ----------
  const renderHome = (h) => {
    if (cur) { cur.destroy(); cur = null; }
    if (view !== 'home') {
      page.hidden = true;
      page.innerHTML = '';
      home.hidden = false;
      view = 'home';
      topic = null;
      jump.value = '';
    }
    document.getElementById('unitlist').innerHTML = Lab.units.map((u) => `
      <div class="unit">
        <div><div class="num">${u.n}</div><h3>${esc(u.name)}</h3><p class="w">${u.weight} of the multiple-choice section</p></div>
        <div class="cards">${Lab.topics.filter((t) => t.unit === u.n).map((t) => `<a class="tc" href="#${t.id}"><b>${esc(t.title)}</b><span>${T(t.short)}</span>${status(t)}</a>`).join('')}</div>
      </div>`).join('');
    const nd = Lab.topics.filter(done).length;
    document.getElementById('prog').textContent = nd ? `You have completed ${nd} of ${Lab.topics.length} topics in this browser.` : `${Lab.topics.length} topics, each with a simulation, lesson, experiments and practice questions.`;
    if (!hero) { hero = new Lab.Sim(document.getElementById('herosim'), 'hero'); Lab.hero(hero); hero.start(); }
    const target = h && document.getElementById(h);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  };

  // ---------- topic page ----------
  const navHTML = (id) => Lab.units.map((u) => `<h4>Unit ${u.n}: ${esc(u.name)}</h4>` +
    Lab.topics.filter((t) => t.unit === u.n).map((t) => `<a href="#${t.id}"${t.id === id ? ' aria-current="page"' : ''}><i class="${done(t) ? 'done' : ''}"></i>${esc(t.title)}</a>`).join('')).join('');

  const quizHTML = (t) => t.quiz.map((q, i) => {
    const ok = (prog.q[t.id] || [])[i];
    return `<div class="qq" data-q="${i}"><p>${i + 1}. ${T(q.q)}</p><div class="opts">` +
      q.a.map((a, k) => `<button type="button" data-k="${k}"${ok ? ' disabled' : ''}${ok && k === q.c ? ' class="ok"' : ''}>${T(a)}</button>`).join('') +
      `</div><p class="why"${ok ? '' : ' hidden'}>${ok ? `<b>Correct.</b> ${T(q.why)}` : ''}</p></div>`;
  }).join('');

  const renderTopic = (t) => {
    if (cur) { cur.destroy(); cur = null; }
    home.hidden = true;
    page.hidden = false;
    view = t.id;
    topic = t;
    jump.value = t.id;
    const u = Lab.units.find((x) => x.n === t.unit), i = Lab.topics.indexOf(t), prev = Lab.topics[i - 1], next = Lab.topics[i + 1];
    const tried = prog.t[t.id] || [];
    page.innerHTML = `
<div class="tpage">
  <nav class="side" aria-label="Topics">${navHTML(t.id)}</nav>
  <main class="tmain" id="main">
    <p class="crumb"><a href="#units">Unit ${u.n}</a> · ${esc(u.name)}</p>
    <h1>${esc(t.title)}</h1>
    <p class="lede">${T(t.lede)}</p>
    <div class="simwrap">
      <section class="sim" aria-label="Simulation"><div class="stage"></div><div class="panel" aria-label="Controls"></div></section>
      <div class="readouts" aria-live="off"></div>
    </div>
    <div class="learn">
      <article class="lesson"><h2>The physics</h2>${T(t.lesson)}</article>
      <aside class="eqs"><h2>Key equations</h2>${t.eqs.map(([e, c]) => `<div class="eq"><div class="m">${Lab.M(e)}</div><p>${T(c)}</p></div>`).join('')}</aside>
    </div>
    <section class="try"><h2>Try this</h2><ol>${t.tryThis.map((s, k) => `<li><label><input type="checkbox" id="${t.id}-try-${k}" data-k="${k}"${tried.includes(k) ? ' checked' : ''}><span>${T(s)}</span></label></li>`).join('')}</ol></section>
    <section class="quiz"><h2>Check yourself</h2>${quizHTML(t)}</section>
    <section class="tips"><h2>On the exam</h2><ul>${t.tips.map((s) => `<li>${T(s)}</li>`).join('')}</ul></section>
    <nav class="pn" aria-label="Previous and next topic">
      ${prev ? `<a href="#${prev.id}"><span>Previous</span><b>${esc(prev.title)}</b></a>` : ''}
      ${next ? `<a class="nx" href="#${next.id}"><span>Next</span><b>${esc(next.title)}</b></a>` : `<a class="nx" href="#units"><span>Finished</span><b>Back to all topics</b></a>`}
    </nav>
  </main>
</div>`;
    window.scrollTo(0, 0);
    cur = new Lab.Sim(page.querySelector('.simwrap'), t.id);
    try { t.sim(cur); } catch (e) { console.error(e); }
    cur.start();
  };

  // quiz answers and try-this checkboxes (delegated, bound once)
  page.addEventListener('click', (e) => {
    const b = e.target.closest('.opts button');
    if (!b || b.disabled || !topic) return;
    const qq = b.closest('.qq'), qi = +qq.dataset.q, q = topic.quiz[qi], k = +b.dataset.k, why = qq.querySelector('.why');
    if (k === q.c) {
      b.classList.add('ok');
      qq.querySelectorAll('.opts button').forEach((x) => (x.disabled = true));
      why.className = 'why';
      why.innerHTML = `<b>Correct.</b> ${T(q.why)}`;
      (prog.q[topic.id] = prog.q[topic.id] || [])[qi] = true;
      save();
      const dot = page.querySelector(`.side a[aria-current] i`);
      if (dot && done(topic)) dot.classList.add('done');
    } else {
      b.classList.add('no');
      b.disabled = true;
      why.className = 'why no';
      why.textContent = 'Not quite. Try another answer.';
    }
    why.hidden = false;
  });
  page.addEventListener('change', (e) => {
    const c = e.target.closest('.try input');
    if (!c || !topic) return;
    const set = new Set(prog.t[topic.id] || []);
    c.checked ? set.add(+c.dataset.k) : set.delete(+c.dataset.k);
    prog.t[topic.id] = [...set];
    save();
  });

  // ---------- router ----------
  const route = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const t = Lab.topics.find((x) => x.id === h);
    if (t) renderTopic(t);
    else renderHome(h);
  };
  window.addEventListener('hashchange', route);
  route();
})();
