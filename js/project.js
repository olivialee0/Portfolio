'use strict';
/* Project page (project.html?id=…): one template for every work. It shows the SITE.works entry whose id matches,
   with its page: { … } sections. Write the text and add pictures in js/site.js, not here. */
(function () {
  const S = window.SITE;
  const main = document.getElementById('pj');
  const id = new URLSearchParams(location.search).get('id') || '';
  const w = (S.works || []).find(x => x.id === id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const back = () => { const p = el('p', 'wk-foot'); const a = el('a', 'wk-back'); a.href = 'works.html';
    a.innerHTML = '<span aria-hidden="true">←</span> all works'; p.appendChild(a); return p; };

  if (!w) {
    document.title = `${S.name} · project not found`;
    const head = el('header', 'wk-head');
    head.append(el('p', 'wk-hello', 'oops'), el('h1', 'wk-title', 'Project not found'),
                el('p', 'wk-line', 'This page has no work with that name.'));
    main.append(head, back());
  } else {
    document.title = `${w.title || 'Untitled work'} · ${S.name}`;
    const page = w.page || {};
    const where = section => `js/site.js → works → '${w.id}' → page.${section}`;

    // header: title, the one-line description, and year / role only when they're filled in
    const head = el('header', 'wk-head pj-head');
    head.appendChild(el('p', 'wk-hello', 'project'));
    head.appendChild(el('h1', 'wk-title pj-title', w.title || 'Untitled work'));
    if (w.desc) head.appendChild(el('p', 'wk-line', w.desc));
    const facts = [w.year, w.role].filter(Boolean).join(' · ');
    if (facts) head.appendChild(el('p', 'pj-facts', facts));
    main.appendChild(head);

    // an empty section: a dashed box that says where to write it
    const empty = (section, what) => {
      const box = el('div', 'pj-empty');
      box.append(el('span', 'pj-empty-tag', 'empty'), el('p', null, `Nothing here yet: ${what}`), el('code', null, where(section)));
      return box;
    };
    const section = (key, name, body) => {
      const s = el('section', 'pj-sec'); s.setAttribute('aria-label', name);
      s.appendChild(el('h2', 'pj-h', name)); s.appendChild(body); main.appendChild(s);
    };
    const text = (key, name, what) => {
      const t = (page[key] || '').trim();
      if (!t) return section(key, name, empty(key, what));
      const wrap = el('div', 'pj-text');
      t.split(/\n\s*\n/).forEach(par => wrap.appendChild(el('p', null, par.trim())));
      section(key, name, wrap);
    };

    text('overview', 'Overview', 'what the project is.');
    text('role', 'My role', 'what you did and the tools you used.');
    text('process', 'Process', 'how you went about it.');
    text('results', 'Results', 'what came of it.');

    const imgs = (page.images || []).filter(x => x && x.src);
    if (!imgs.length) section('images', 'Images', empty('images', 'add pictures to assets/works/ and list them here.'));
    else {
      const g = el('div', 'pj-imgs');
      imgs.forEach(x => {
        const f = el('figure', 'pj-fig'); const img = el('img');
        img.src = x.src; img.alt = x.caption || ''; img.loading = 'lazy'; img.decoding = 'async'; f.appendChild(img);
        if (x.caption) f.appendChild(el('figcaption', null, x.caption));
        g.appendChild(f);
      });
      section('images', 'Images', g);
    }

    const links = (page.links || []).filter(x => x && x.url);
    if (!links.length) section('links', 'Links', empty('links', 'papers, repos, demos or posters.'));
    else {
      const ul = el('ul', 'pj-links');
      links.forEach(x => {
        const li = el('li'); const a = el('a', null, x.label || x.url);
        a.href = x.url; a.target = '_blank'; a.rel = 'noopener';
        a.insertAdjacentHTML('beforeend', '<span aria-hidden="true"> ↗</span><span class="sr"> (opens in a new tab)</span>');
        li.appendChild(a); ul.appendChild(li);
      });
      section('links', 'Links', ul);
    }
    main.appendChild(back());
  }

  // night: carried over from the other pages during this visit, else the pond's saved setting (same as works.js)
  const moon = document.getElementById('moon');
  let saved = false;
  try { saved = !!(JSON.parse(localStorage.getItem('pond-settings') || 'null') || {}).night; } catch {}
  const carried = window.SITE_NIGHT.get();
  const set = on => { document.body.classList.toggle('night', on); moon.setAttribute('aria-pressed', on); };
  set(carried === null ? saved : carried);
  moon.onclick = () => { const on = !document.body.classList.contains('night'); set(on); window.SITE_NIGHT.set(on); };
})();
