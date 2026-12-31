'use strict';
/* =============================================================================
   ✏️  EDIT HERE. This is the one file to change for your name, your links and your works.

   File: pond-site/js/site.js  →  the SITE block just below (between "window.SITE = {" and "};").
   Every page reads it: index.html (the pond), works.html (Things I've done) and project.html (one page per work).

   1. name, linkedin, github   your name and the two links in the top nav
   2. worksLine                the sentence under "Things I've done"
   3. works                    one { ... } block per work, shown in this order. Each block also holds
                               its own project page (page: { ... }); search for ✏️ to find where to write.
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
  //   id     a short name with no spaces, e.g. 'my-project'; the block opens its own page,
  //          project.html?id=my-project, in a new tab. Give every work a different id.
  //   title  the name of the work
  //   desc   one or two sentences: what it is and what you did
  //   role   your role and the tools, e.g. 'Designer & developer · Figma, React' ('' hides it)
  //   year   e.g. '2026' ('' hides it)
  //   image  the block's picture, a path such as 'assets/works/my-project.jpg' (put the file in assets/works/),
  //          or '' to keep the tinted pond placeholder
  //   link   '' to open the work's own project page (usual), or a URL to send the block somewhere else instead
  //   page   ✏️ the text and pictures of the work's own project page:
  //            overview, role, process, results   text between the quotes; '' shows an empty, marked section
  //            images   [ { src: 'assets/works/file.jpg', caption: '…' }, … ]
  //            links    [ { label: 'Paper', url: 'https://…' }, … ]
  works: [
    {
      id:    'nsf-reu-imod',                       // the page's address: project.html?id=nsf-reu-imod
      title: 'NSF REU IMOD',
      desc:  'Machine learning and LED/MicroLED',
      role:  '',
      year:  '',
      image: '',
      link:  '',
      // ✏️ NSF REU IMOD project page (project.html?id=nsf-reu-imod). Write each section's text between the quotes.
      //    Leave a section '' and it shows as an empty, marked box until you fill it.
      //    A blank line inside the text (\n\n) starts a new paragraph. Type apostrophes as ’ (or \') so the quotes don't break.
      page: {
        overview: '',   // ✏️ Overview: what the project is, in a few sentences
        role:     '',   // ✏️ My role: what you did, the tools you used
        process:  '',   // ✏️ Process: how you went about it
        results:  '',   // ✏️ Results: what came of it
        images:   [     // ✏️ Images: put the files in assets/works/ and list them here, one { } per picture, e.g.
          // { src: 'assets/works/nsf-reu-imod-1.jpg', caption: 'What this picture shows' },
        ],
        links:    [     // ✏️ Links: one { } per link (opens in a new tab), e.g.
          // { label: 'Paper', url: 'https://…' },
        ],
      },
    },
    {
      id:    'work-two',                          // project.html?id=work-two
      title: 'Work title two',
      desc:  'Write one or two sentences here: the problem, and how you solved it.',
      role:  'Your role · Tools you used',
      year:  '2026',
      image: '',
      link:  '',
      // ✏️ this work's project page: same sections as NSF REU IMOD above (overview, role, process, results, images, links)
      page: {
        overview: '',
        role:     '',
        process:  '',
        results:  '',
        images:   [],
        links:    [],
      },
    },
    {
      id:    'work-three',                          // project.html?id=work-three
      title: 'Work title three',
      desc:  'Write one or two sentences here: who it was for and what came of it.',
      role:  'Your role · Tools you used',
      year:  '2025',
      image: '',
      link:  '',
      // ✏️ this work's project page: same sections as NSF REU IMOD above (overview, role, process, results, images, links)
      page: {
        overview: '',
        role:     '',
        process:  '',
        results:  '',
        images:   [],
        links:    [],
      },
    },
    {
      id:    'work-four',                          // project.html?id=work-four
      title: 'Work title four',
      desc:  'Write one or two sentences here: the tools, the result, a number if you have one.',
      role:  'Your role · Tools you used',
      year:  '2025',
      image: '',
      link:  '',
      // ✏️ this work's project page: same sections as NSF REU IMOD above (overview, role, process, results, images, links)
      page: {
        overview: '',
        role:     '',
        process:  '',
        results:  '',
        images:   [],
        links:    [],
      },
    },
    {
      id:    'work-five',                          // project.html?id=work-five
      title: 'Work title five',
      desc:  'Write one or two sentences here: what you learned making it.',
      role:  'Your role · Tools you used',
      year:  '2024',
      image: '',
      link:  '',
      // ✏️ this work's project page: same sections as NSF REU IMOD above (overview, role, process, results, images, links)
      page: {
        overview: '',
        role:     '',
        process:  '',
        results:  '',
        images:   [],
        links:    [],
      },
    },
    {
      id:    'work-six',                          // project.html?id=work-six
      title: 'Work title six',
      desc:  'Write one or two sentences here: why it matters to you.',
      role:  'Your role · Tools you used',
      year:  '2024',
      image: '',
      link:  '',
      // ✏️ this work's project page: same sections as NSF REU IMOD above (overview, role, process, results, images, links)
      page: {
        overview: '',
        role:     '',
        process:  '',
        results:  '',
        images:   [],
        links:    [],
      },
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
