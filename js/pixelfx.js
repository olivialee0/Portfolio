/* pixelfx: a tiny pixel-art painter for the pond (ripple rings, crumbs, petals, blossoms, splashes).
   Everything is drawn into low-resolution RGBA frames that the pond uploads as nearest-filtered textures. */
'use strict';
const PFX = (() => {
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const pal = list => list.map(hex);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const hash = (x, y, s) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };

  function frame(w, h) { const img = new ImageData(w, h); return { w, h, img, d: img.data }; }
  function clear(f) { f.d.fill(0); }

  // straight-alpha "over" into the frame
  function plot(f, x, y, c, a) {
    x |= 0; y |= 0; if (a <= 0.004 || x < 0 || y < 0 || x >= f.w || y >= f.h) return;
    a = a > 1 ? 1 : a;
    const i = (y * f.w + x) * 4, d = f.d, da = d[i + 3] / 255, oa = a + da * (1 - a);
    const k = da * (1 - a);
    d[i] = (c[0] * a + d[i] * k) / oa; d[i + 1] = (c[1] * a + d[i + 1] * k) / oa; d[i + 2] = (c[2] * a + d[i + 2] * k) / oa;
    d[i + 3] = oa * 255;
  }

  // an expanding ring, broken up as it fades; C runs dark to light
  function ring(f, cx, cy, r, inten, C, seed) {
    if (r < 0.5) { plot(f, cx, cy, C[C.length - 1], inten); return; }
    const n = Math.max(10, Math.ceil(Math.PI * 2 * r * 1.15));
    let lx = 1e9, ly = 1e9;
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, x = Math.round(cx + Math.cos(t) * r), y = Math.round(cy + Math.sin(t) * r);
      if (x === lx && y === ly) continue; lx = x; ly = y;
      const broken = hash(x, y, seed) > 0.35 + inten * 0.8; if (broken) continue;
      const lit = clamp(inten * 1.1 + (Math.sin(t - 2.3) * 0.5 + 0.5) * 0.35);          // light catches the top-left rim
      const ci = Math.min(C.length - 1, Math.round(2 + lit * (C.length - 3)));
      plot(f, x, y, C[ci], clamp(inten * 1.25));
    }
  }
  function ripple(f, cx, cy, age, o) {
    const p = clamp(age / o.life), k = o.k == null ? 1 : o.k;
    const r = o.rmax * (1 - Math.pow(1 - p, 2.2)), inten = Math.pow(1 - p, 1.4) * k;
    ring(f, cx, cy, r, inten, o.C, o.seed);
    if (p > 0.18) { const p2 = (p - 0.18) / 0.82; ring(f, cx, cy, o.rmax * 0.62 * (1 - Math.pow(1 - p2, 2.2)), Math.pow(1 - p2, 1.6) * k * 0.6, o.C, o.seed + 9); }
  }

  function crumb(f, x, y, C, a = 1) {
    x = Math.round(x); y = Math.round(y);
    plot(f, x, y, C[2], a); plot(f, x + 1, y, C[1], a); plot(f, x, y + 1, C[1], a); plot(f, x + 1, y + 1, C[0], a * 0.9);
  }

  // an oval petal, `flip` squashes it as it tumbles (negative = the paler back)
  function petal(f, x, y, len, ang, flip, C, a = 1) {
    const L = Math.max(1.2, len), Wd = Math.max(0.6, L * 0.55 * Math.abs(flip)), c = Math.cos(ang), s = Math.sin(ang);
    const R = Math.ceil(L) + 1, back = flip < 0 ? 1 : 0;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const u = (i * c + j * s) / L, v = (-i * s + j * c) / Wd;          // along, across
      const notch = u > 0.75 && Math.abs(v) < 0.22;                        // the little cleft at the tip
      if (u * u + v * v > 1 || notch) continue;
      const shade = clamp(0.5 + u * 0.35 - v * 0.25 + back * 0.15);
      const ci = Math.min(C.length - 1, 1 + Math.round(shade * (C.length - 2)));
      plot(f, x + i, y + j, C[ci], a);
    }
  }
  function blossom(f, x, y, len, ang, C, a = 1) {
    for (let k = 0; k < 5; k++) { const t = ang + k * Math.PI * 2 / 5; petal(f, x + Math.cos(t) * len * 0.75, y + Math.sin(t) * len * 0.75, len * 0.8, t, 1, C, a); }
    plot(f, x, y, [255, 214, 120], a); plot(f, x + 1, y, [236, 170, 80], a);
  }

  // the food splash: a ring at the waterline and a crown of drops that fly up and fall back
  function splash(o) {
    let s = o.seed || 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const drops = [];
    for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (rnd() - 0.5) * 2.4; const sp = 26 + rnd() * 34;
      drops.push({ x: 0, y: 0, vx: Math.cos(a) * sp * 0.8, vy: Math.sin(a) * sp, size: rnd() < 0.3 ? 2 : 1 }); }
    let t = 0; const life = 0.95;
    return {
      options: o,
      update(dt) { t += dt; for (const d of drops) { d.vy += 120 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } },
      done() { return t > life; },
      draw(f) {
        const C = o.palette, cx = o.x, cy = o.y, fade = clamp(1 - t / life);
        ring(f, cx, cy, 2 + t * 26, fade * 0.9, C, 3);
        for (const d of drops) {
          if (d.y > 2 && d.vy > 0) continue;                               // back under the water
          const ci = Math.min(C.length - 1, 4 + (d.size > 1 ? 2 : 1));
          plot(f, cx + d.x, cy + d.y, C[ci], fade);
          if (d.size > 1) { plot(f, cx + d.x + 1, cy + d.y, C[ci - 1], fade); plot(f, cx + d.x, cy + d.y + 1, C[ci - 2], fade * 0.8); }
        }
      },
    };
  }

  return { hex, pal, frame, clear, plot, ripple, crumb, petal, blossom, splash };
})();
