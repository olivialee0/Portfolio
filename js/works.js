'use strict';
/* Works page: one block per entry in SITE.works (edit those in js/site.js, not here), the moon toggle, no WebGL. */
(function () {
  const S = window.SITE;
  document.title = `${S.name} · works`;
  document.getElementById('wk-line').textContent = S.worksLine || '';

  const grid = document.getElementById('wk-grid');
  // where a block goes: its own link if set, else its project page (project.html?id=…), always in a new tab
  const pageOf = w => w.link || (w.id ? `project.html?id=${encodeURIComponent(w.id)}` : '');
  S.works.forEach((w, i) => {
    const li = document.createElement('li');
    const to = pageOf(w);
    const card = document.createElement(to ? 'a' : 'div');
    card.className = 'wk-card';
    card.style.setProperty('--h', (196 + i * 23) % 360);           // each placeholder thumbnail gets its own shade of pond
    if (to) { card.href = to; card.target = '_blank'; card.rel = 'noopener'; }

    const thumb = document.createElement('div'); thumb.className = 'wk-thumb';
    if (w.image) {
      const img = document.createElement('img'); img.src = w.image; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      thumb.appendChild(img);
    } else {
      // no image yet: a tinted patch of pond with the block's number and a reminder
      thumb.classList.add('ph');
      thumb.innerHTML = `<span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><em aria-hidden="true">image goes here</em>`;
    }

    // one block = image, title + year, description, role / tools, link
    const meta = document.createElement('div'); meta.className = 'wk-meta';
    const h = document.createElement('h2'); h.className = 'wk-name'; h.textContent = w.title || 'Untitled work';
    h.classList.toggle('solo', !w.year);                             // no year: the title takes the whole row
    meta.appendChild(h);
    if (w.year) { const y = document.createElement('span'); y.className = 'wk-year'; y.textContent = w.year; meta.appendChild(y); }
    if (w.desc) { const p = document.createElement('p'); p.className = 'wk-desc'; p.textContent = w.desc; meta.appendChild(p); }
    if (w.role) { const r = document.createElement('p'); r.className = 'wk-role'; r.textContent = w.role; meta.appendChild(r); }
    if (to) {
      const go = document.createElement('span'); go.className = 'wk-go';
      go.innerHTML = 'View project<span aria-hidden="true"> ↗</span><span class="sr"> (opens in a new tab)</span>';
      meta.appendChild(go);
    }
    card.append(thumb, meta);
    li.appendChild(card); grid.appendChild(li);
  });

  // night: carried over from the pond during this visit, else the pond's saved setting
  const moon = document.getElementById('moon');
  let saved = false;
  try { saved = !!(JSON.parse(localStorage.getItem('pond-settings') || 'null') || {}).night; } catch {}
  const carried = window.SITE_NIGHT.get();
  const set = on => { document.body.classList.toggle('night', on); moon.setAttribute('aria-pressed', on); };
  set(carried === null ? saved : carried);
  moon.onclick = () => { const on = !document.body.classList.contains('night'); set(on); window.SITE_NIGHT.set(on); };
})();
