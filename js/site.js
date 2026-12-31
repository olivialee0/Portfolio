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
      title: 'Physics-Informed Control for High-Speed LED-Based Optical Communications',
      desc:  'At the University of Washington’s Lin Photonics Lab, I explored how to control an LED system for optical communication by deriving an inverse control equation, modeling signal behavior in Python and prototyping hardware logic in Verilog. I presented the work at the UW Summer Research Symposium.',
      role:  'Lin Photonics Lab, University of Washington · Python, Verilog',
      year:  '2026',
      image: 'assets/works/led-optical-control.jpg',
      link:  'https://www.figma.com/proto/5umxcCfnZRLmSvMxfBFWmh/Notebook-Roll-Up-Portfolio?node-id=3-3&scaling=contain&content-scaling=responsive&page-id=0%3A1&starting-point-node-id=3%3A3',
    },
    {
      title: 'OMS3 Summer School and IMOD Annual Meeting',
      desc:  'At the OMS3 Summer School and IMOD Annual Meeting, I explored quantum control, OLED fabrication, and perovskite quantum dots. Hands-on sessions connected material preparation and optical measurement to the devices built from them.',
      role:  'IMOD · Ansys, Synopsys',
      year:  '2025',
      image: 'assets/works/oms3-imod.jpg',
      link:  'https://www.figma.com/proto/5umxcCfnZRLmSvMxfBFWmh/Notebook-Roll-Up-Portfolio?node-id=3-3&scaling=contain&content-scaling=responsive&page-id=0%3A1&starting-point-node-id=3%3A3',
    },
    {
      title: 'Designing with sustainability in mind',
      desc:  'With a team, I developed a reusable-materials concept for reducing single-use plastics at Notre Dame gamedays; our proposal reached the Innovation Challenge semifinals. I also built a cleanup workflow for removing unnecessary cloud storage in C and HTML using Codex.',
      role:  'Innovation Challenge team · C, HTML, Codex',
      year:  '2026',
      image: 'assets/works/sustainability.jpg',
      link:  'https://www.figma.com/proto/5umxcCfnZRLmSvMxfBFWmh/Notebook-Roll-Up-Portfolio?node-id=3-3&scaling=contain&content-scaling=responsive&page-id=0%3A1&starting-point-node-id=3%3A3',
    },
    {
      title: 'Building experiences for spatial computing',
      desc:  'In the RINGZ Lab, I’ve explored how XR can support communication, memory, and decision-making, through CoMunicAR with Princeton University, MemoryXR, and scenario-based XR environments with Duke SSNAP Neurology Lab.',
      role:  'RINGZ Lab, Notre Dame',
      year:  '',
      image: 'assets/works/spatial-computing.jpg',
      link:  'https://www.figma.com/proto/5umxcCfnZRLmSvMxfBFWmh/Notebook-Roll-Up-Portfolio?node-id=3-3&scaling=contain&content-scaling=responsive&page-id=0%3A1&starting-point-node-id=3%3A3',
    },
    {
      title: 'Compass',
      desc:  'Compass was designed to answer a fundamental question: Are we being truthful to ourselves? By modeling goals as a graph and applying Dijkstra’s algorithm, it calculates an alignment score that highlights where daily habits drift from core motivations.',
      role:  'C, Figma, HTML',
      year:  '',
      image: 'assets/works/compass.jpg',
      link:  'https://www.figma.com/proto/5umxcCfnZRLmSvMxfBFWmh/Notebook-Roll-Up-Portfolio?node-id=3-3&scaling=contain&content-scaling=responsive&page-id=0%3A1&starting-point-node-id=3%3A3',
    },
    {
      title: 'Business Fundamentals for Engineers',
      desc:  'I’ve explored how technical ideas become useful products through research, prototyping, and clear communication: an AR campus guide pitched at Deloitte HQ, an AI study assistant pitched at Microsoft HQ, and a SWOT analysis of NVIDIA’s market position.',
      role:  'Student International Business Council · Figma',
      year:  '2025',
      image: 'assets/works/business-fundamentals.jpg',
      link:  'https://www.figma.com/proto/5umxcCfnZRLmSvMxfBFWmh/Notebook-Roll-Up-Portfolio?node-id=3-3&scaling=contain&content-scaling=responsive&page-id=0%3A1&starting-point-node-id=3%3A3',
    },
    {
      title: 'TutorND',
      desc:  'To bring everyone together at the start of our sessions at Swanson School, I started building a warm-up game on paper called “Your Lunch Receipt.” Students calculated their total using multiplication and addition, then subtracted from a pretend allowance to stay on budget.',
      role:  'Tutor, elementary school mathematics',
      year:  '2025',
      image: 'assets/works/tutornd.jpg',
      link:  'https://www.figma.com/proto/5umxcCfnZRLmSvMxfBFWmh/Notebook-Roll-Up-Portfolio?node-id=3-3&scaling=contain&content-scaling=responsive&page-id=0%3A1&starting-point-node-id=3%3A3',
    },
    {
      title: 'Hackathons',
      desc:  'I enjoy short, collaborative builds where a team has to turn an idea into a working concept quickly: T-Mobile CodeDay 2021 (Special Prize), Tapia Conference Hackathon 2026 and SprintHack 2026.',
      role:  'HTML, Java, Codex, Claude Code',
      year:  '2021–2026',
      image: 'assets/works/hackathons.jpg',
      link:  'https://www.figma.com/proto/5umxcCfnZRLmSvMxfBFWmh/Notebook-Roll-Up-Portfolio?node-id=3-3&scaling=contain&content-scaling=responsive&page-id=0%3A1&starting-point-node-id=3%3A3',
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
