'use strict';
/* =============================================================================
   ✏️  EDIT HERE. This is the one file to change for your name, your links and your works.

   File: pond-site/js/site.js  →  the SITE block just below (between "window.SITE = {" and "};").
   Both pages read it: index.html (the pond) and works.html (Things I've done).

   1. name, linkedin, github   your name and the two links in the top nav
   2. worksLine                the sentence under "Things I've done"
   3. works                    one { ... } block per work, shown in this order.
                               To add a work: copy one whole block, from { to }, paste it below
                               the last one (keep the comma after it) and change the text.
                               To remove one: delete its block.

   Save the file and reload the page in the browser; there is no build step.
   The pond-only text (the "hello, it's" lead-in, the line under your name, your handle)
   lives in CONFIG at the top of js/pond.js.
   ============================================================================= */
window.SITE = {
  name: 'Olivia',                                             // PLACEHOLDER: your name (top-left of the nav, page titles, the word in the water)
  linkedin: 'https://www.linkedin.com/in/olivialee609/',       // PLACEHOLDER: your LinkedIn profile URL (opens in a new tab)
  github: 'https://github.com/olivialee0?tab=repositories',                  // PLACEHOLDER: your GitHub profile URL (opens in a new tab)

  worksLine: 'a few things I’ve made, built and shipped',   // PLACEHOLDER: the line under the heading on works.html

  // ---- WORKS: one block per work ----------------------------------------------------------
  //   title  the name of the work
  //   desc   one or two sentences: what it is and what you did
  //   role   your role and the tools, e.g. 'Designer & developer · Figma, React'
  //   year   e.g. '2026'
  //   image  a picture path such as 'assets/works/my-project.jpg' (put the file in assets/works/),
  //          or '' to keep the tinted pond placeholder
  //   link   a URL (opens in a new tab), a page in this site, or '' for no link
  works: [
    {
      title: 'Work title one',
      desc:  'Write one or two sentences here: what the project is and what you did on it.',
      role:  'Your role · Tools you used',
      year:  '2026',
      image: '',
      link:  '',
    },
    {
      title: 'Work title two',
      desc:  'Write one or two sentences here: the problem, and how you solved it.',
      role:  'Your role · Tools you used',
      year:  '2026',
      image: '',
      link:  '',
    },
    {
      title: 'Work title three',
      desc:  'Write one or two sentences here: who it was for and what came of it.',
      role:  'Your role · Tools you used',
      year:  '2025',
      image: '',
      link:  '',
    },
    {
      title: 'Work title four',
      desc:  'Write one or two sentences here: the tools, the result, a number if you have one.',
      role:  'Your role · Tools you used',
      year:  '2025',
      image: '',
      link:  '',
    },
    {
      title: 'Work title five',
      desc:  'Write one or two sentences here: what you learned making it.',
      role:  'Your role · Tools you used',
      year:  '2024',
      image: '',
      link:  '',
    },
    {
      title: 'Work title six',
      desc:  'Write one or two sentences here: why it matters to you.',
      role:  'Your role · Tools you used',
      year:  '2024',
      image: '',
      link:  '',
    },
    // ← to add a work, paste a copy of one block above this line
  ],
};
/* ======================= end of the part to edit ======================= */

/* ---------- nav: fill the links in the top bar from SITE (same markup on every page) ---------- */
(function () {
  const S = window.SITE;
  document.querySelectorAll('[data-site="name"]').forEach(el => { el.textContent = S.name; });
  for (const key of ['linkedin', 'github']) {
    document.querySelectorAll(`[data-site="${key}"]`).forEach(a => { if (S[key]) a.href = S[key]; else a.remove(); });
  }
})();

/* night mode carries from page to page within a visit */
window.SITE_NIGHT = {
  get() { try { const v = sessionStorage.getItem('pond-night'); return v === null ? null : v === '1'; } catch { return null; } },
  set(on) { try { sessionStorage.setItem('pond-night', on ? '1' : '0'); } catch {} },
};
