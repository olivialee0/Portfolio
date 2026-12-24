'use strict';
/* =============================================================================
   POND — an interactive koi pond landing page (WebGL2, no dependencies)

   PLACEHOLDERS: change these to make it yours.
   ============================================================================= */
// Your name, the LinkedIn and GitHub links in the top nav and the Works page cards live in SITE, in js/site.js
// (shared with works.html). Everything below is the pond page only.
const CONFIG = {
  name: (window.SITE && window.SITE.name) || 'Olivia',    // set in js/site.js: the big word in the water
  hello: "hello, it's",                                      // PLACEHOLDER: the handwritten lead-in above it
  line: '',                                                 // PLACEHOLDER: the sentence under the name
  handle: 'olivialee0623@gmail.com',                         // PLACEHOLDER: link text under the sentence
  handleUrl: 'mailto:olivialee0623@gmail.com',              // PLACEHOLDER: where that link goes
};
// Art (all original placeholders in assets/): pond.jpg (any 16:9 top-down pond, water in the middle),
// mask.png (white = water), duck.png (one duck facing right, transparent), koi0..koi5.png (koi seen from
// above, head up, transparent). Opening index.html from disk reads js/assets-inline.js instead of assets/:
// after swapping art, run `node tools/build-inline.js` so both stay in step.
const ASSET_DIR = 'assets/';
const KOI_FILES = ['koi0.png', 'koi1.png', 'koi2.png', 'koi3.png', 'koi4.png', 'koi5.png'];

/* the pond lives in a fixed world of WW x WH units, cover-fitted to the screen */
const WW = 2752, WH = 1536;

/* ---------- settings ---------- */
const DEFAULTS = {
  duckCount: 2, duckSize: 0.78, duckSpeed: 1.36, duckBob: 1.1, idleDrift: 1.5, duckWhite: 0.3,
  koiCount: 16, koiSize: 0.64, koiSpeed: 2.0, fleeRadius: 330, fleeForce: 1.2, tailWiggle: 1.5, koiDepth: 0.32,
  rippleStrength: 1.05, rippleSize: 1.55, rippleLife: 0.974, waveSpeed: 3, refraction: 1.6, shine: 1.25, wake: 1.1, rain: 1,
  titleSize: 0.83, font: 2, helloFont: 2,
  cursorLight: 0.05, lightSize: 0.6, caustics: 0.55, causticSize: 0.94, causticSpeed: 1.3, glint: 1, sunGlow: 0.37,
  crumbs: 6, petals: 0, petalSize: 0.5, pixelRipples: 0.35, pixelSize: 3,
};
const S = Object.assign({}, DEFAULTS);
const SAVE_KEY = 'pond-settings';
let savedNight = false;
try { const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (saved) { for (const k in DEFAULTS) if (typeof saved[k] === 'number') S[k] = saved[k]; savedNight = !!saved.night; } } catch {}

const SLIDERS = [
  ['DUCKS'], ['duckCount', 'Ducks', 0, 8, 1], ['duckSize', 'Duck size', 0.5, 1.6, 0.01], ['idleDrift', 'Paddle speed', 0, 2, 0.01],
  ['duckSpeed', 'Rush to food', 0.2, 3, 0.01], ['crumbs', 'Crumbs per click', 0, 30, 1], ['duckBob', 'Bobbing', 0, 3, 0.01], ['duckWhite', 'Whiteness', 0, 1, 0.01],
  ['KOI'], ['koiCount', 'Koi', 0, 40, 1], ['koiSize', 'Koi size', 0.5, 1.8, 0.01], ['koiSpeed', 'Swim speed', 0.2, 3, 0.01],
  ['fleeRadius', 'Scare radius', 0, 700, 1], ['fleeForce', 'Scare strength', 0, 3, 0.01], ['tailWiggle', 'Tail wiggle', 0, 2.5, 0.01], ['koiDepth', 'Depth', 0, 0.8, 0.01],
  ['WATER'], ['rippleStrength', 'Ripple strength', 0, 3, 0.01], ['rippleSize', 'Ripple size', 0.3, 3, 0.01], ['rippleLife', 'Ripple length', 0.95, 0.997, 0.001],
  ['waveSpeed', 'Wave speed', 1, 4, 1], ['refraction', 'Refraction', 0, 3, 0.01], ['shine', 'Shine', 0, 3, 0.01], ['wake', 'Duck wake', 0, 3, 0.01], ['rain', 'Rain drops', 0, 1, 0.01],
  ['PIXEL FX'], ['PETALTOGGLE'], ['petals', 'Cherry blossoms', 0, 3, 0.01], ['petalSize', 'Petal size', 0.25, 1.5, 0.01],
  ['pixelRipples', 'Pixel ripples', 0, 2, 0.01], ['pixelSize', 'Pixel size', 2, 5, 1],
  ['LIGHT'], ['cursorLight', 'Cursor light', 0, 2, 0.01], ['lightSize', 'Cursor light size', 0.3, 3, 0.01], ['caustics', 'Caustics', 0, 2, 0.01],
  ['causticSize', 'Caustic size', 0.3, 3, 0.01], ['causticSpeed', 'Caustic speed', 0, 3, 0.01], ['glint', 'Glint', 0, 2, 0.01], ['sunGlow', 'Sun glow', 0, 2, 0.01],
  ['TEXT'], ['FONTS'], ['HELLO'], ['titleSize', 'Title size', 0.4, 1.4, 0.01],
];
const FONTS = [
  { label: 'Gloock', family: 'Gloock, Georgia, serif', w: 400, sx: 0.68 },
  { label: 'Editorial', family: '"DM Serif Display", Georgia, serif', w: 400, sx: 0.6 },
  { label: 'Instrument', family: '"Instrument Serif", Georgia, serif', w: 400, sx: 0.82 },
  { label: 'Italic', family: '"Instrument Serif", Georgia, serif', w: 400, sx: 0.82, style: 'italic' },
  { label: 'Soft', family: 'Fredoka, Inter, sans-serif', w: 700, sx: 1 },
];
const HELLO_FONTS = [
  { label: 'Handwritten', family: 'Caveat, cursive', w: 500, k: 1.55 },
  { label: 'Script', family: '"Pinyon Script", cursive', w: 400, k: 1.6 },
  { label: 'Marker', family: '"Gochi Hand", cursive', w: 400, k: 1.35 },
  { label: 'Serif italic', family: '"Instrument Serif", Georgia, serif', w: 400, style: 'italic', k: 1.15 },
];

/* ---------- page text ---------- */
document.title = `${CONFIG.name} · pond`;
document.getElementById('sr-title').textContent = `${CONFIG.hello[0].toUpperCase()}${CONFIG.hello.slice(1)} ${CONFIG.name}`;
const intro = document.getElementById('intro');
{ const it = intro.querySelector('.it'); it.textContent = CONFIG.line; if (!CONFIG.line) { it.style.display = 'none'; const br = intro.querySelector('br'); if (br) br.remove(); } }
{ const a = intro.querySelector('.ig'); a.textContent = CONFIG.handle; a.href = CONFIG.handleUrl; if (!CONFIG.handle) a.remove(); }

/* ---------- tuning panel ---------- */
const panel = document.getElementById('panel');
const fmt = v => (Math.abs(v) >= 10 || Number.isInteger(v)) ? String(Math.round(v)) : v.toFixed(2);
function chooser(items, isOn, pick, label) {
  const box = document.createElement('div'); box.className = 'fonts';
  items.forEach((it, i) => {
    const b = document.createElement('button'); b.textContent = label(it, i); b.className = isOn(i) ? 'on' : '';
    if (it.family) { b.style.fontFamily = it.family; b.style.fontWeight = it.w; b.style.fontStyle = it.style || 'normal'; b.title = it.label; }
    b.onclick = () => { pick(i); box.querySelectorAll('button').forEach((x, k) => x.className = k === i ? 'on' : ''); };
    box.appendChild(b);
  });
  return box;
}
function buildPanel() {
  panel.innerHTML = '';
  for (const s of SLIDERS) {
    if (s[0] === 'FONTS') { panel.appendChild(chooser(FONTS, i => S.font === i, i => { S.font = i; drawTitle(); }, f => f.label)); continue; }
    if (s[0] === 'HELLO') { panel.appendChild(chooser(HELLO_FONTS, i => S.helloFont === i, i => { S.helloFont = i; drawTitle(); }, () => CONFIG.hello)); continue; }
    if (s[0] === 'PETALTOGGLE') {
      panel.appendChild(chooser([{}, {}], i => (S.petals > 0) === !!i, i => {
        S.petals = i ? Math.max(S.petals, 1) : 0; if (!S.petals) petals.length = 0;
        const r = document.getElementById('s-petals'); if (r) { r.value = S.petals; document.getElementById('o-petals').textContent = fmt(S.petals); }
      }, (_, i) => i ? 'Petals on' : 'Petals off')); continue;
    }
    if (s.length === 1) { const h = document.createElement('h4'); h.textContent = s[0]; panel.appendChild(h); continue; }
    const [key, label, min, max, step] = s;
    const row = document.createElement('div'); row.className = 'row';
    row.innerHTML = `<label for="s-${key}">${label}</label><output id="o-${key}">${fmt(S[key])}</output>
      <input id="s-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${S[key]}">`;
    const inp = row.querySelector('input'), out = row.querySelector('output');
    inp.addEventListener('input', () => { S[key] = parseFloat(inp.value); out.textContent = fmt(S[key]); onSetting(key); });
    panel.appendChild(row);
  }
  const act = document.createElement('div'); act.className = 'actions';
  act.innerHTML = '<button data-a="save">SAVE</button><button data-a="reset">RESET</button><button data-a="copy">COPY SETTINGS</button><button data-a="splash">SPLASH</button>';
  panel.appendChild(act);
  const btn = a => act.querySelector(`[data-a="${a}"]`);
  const flash = (b, text, back) => { b.textContent = text; setTimeout(() => { b.textContent = back; }, 1700); };
  const snapshot = () => { const o = {}; for (const k in DEFAULTS) o[k] = S[k]; o.night = night; return o; };
  btn('save').onclick = e => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); flash(e.target, 'SAVED ✓', 'SAVE'); } catch { flash(e.target, 'CAN’T SAVE HERE', 'SAVE'); } };
  btn('reset').onclick = () => { try { localStorage.removeItem(SAVE_KEY); } catch {} Object.assign(S, DEFAULTS); buildPanel(); for (const k in S) onSetting(k); drawTitle(); };
  btn('splash').onclick = () => { splashAt(W / 2, H / 2, 2.2); pxRipple(W / 2, H / 2, 70); };
  btn('copy').onclick = async e => {
    const text = JSON.stringify(snapshot(), null, 2);
    try { await navigator.clipboard.writeText(text); flash(e.target, 'COPIED ✓', 'COPY SETTINGS'); }
    catch { let ta = panel.querySelector('textarea.dump'); if (!ta) { ta = document.createElement('textarea'); ta.className = 'dump'; ta.readOnly = true; panel.appendChild(ta); }
      ta.value = text; ta.focus(); ta.select(); flash(e.target, 'SELECTED, PRESS ⌘C', 'COPY SETTINGS'); }
  };
}
const editBtn = document.getElementById('edit');
function setPanel(open) { panel.classList.toggle('hidden', !open); editBtn.setAttribute('aria-expanded', open); }
editBtn.onclick = () => setPanel(panel.classList.contains('hidden'));
addEventListener('keydown', e => { if ((e.key === 'e' || e.key === 'E') && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement)) setPanel(panel.classList.contains('hidden')); });
if (location.hash === '#edit') editBtn.hidden = false;

/* ---------- night ---------- */
let night = false, nightK = 0;
const moon = document.getElementById('moon');
moon.onclick = () => { night = !night; moon.setAttribute('aria-pressed', night); document.body.classList.toggle('night', night); drawTitle();
  if (window.SITE_NIGHT) SITE_NIGHT.set(night); };

/* ---------- text switch: eases the name + line in and out ---------- */
let fontsReady = false, titleBox = null, textK = 1;
{ const sw = document.getElementById('textK');
  let raf = 0, last = 0;
  const apply = () => { intro.style.setProperty('--tk', textK); intro.querySelector('.it').style.visibility = textK < 0.01 ? 'hidden' : ''; };
  const step = now => { const to = sw.checked ? 1 : 0, dt = Math.min(0.25, last ? (now - last) / 1000 : 0.016); last = now;
    textK += (to - textK) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - textK) < 0.005) textK = to; apply();
    raf = textK === to ? (last = 0) : requestAnimationFrame(step); };
  sw.addEventListener('change', () => { if (!raf) raf = requestAnimationFrame(step); }); apply(); }

/* ---------- WebGL ---------- */
const canvas = document.getElementById('gl');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false });
if (!gl) {
  document.body.insertAdjacentHTML('beforeend', '<p class="nogl">This pond needs a browser with WebGL2.</p>');
  document.getElementById('loader').classList.add('done');
  throw new Error('WebGL2 unavailable');
}
const floatRT = !!gl.getExtension('EXT_color_buffer_float');
const halfRT = !!gl.getExtension('EXT_color_buffer_half_float');
const floatLinear = !!gl.getExtension('OES_texture_float_linear');

function compile(type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src);
  return s;
}
function prog(vs, fs) {
  const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name.replace('[0]', '')] = gl.getUniformLocation(p, info.name); }
  return { p, u: new Proxy(u, { get: (o, k) => (k in o ? o[k] : null) }) };   // unused uniforms become harmless nulls
}

const WORLD = `vec2(${WW}.0, ${WH}.0)`;
const FULL_VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = a * 0.5 + 0.5; gl_Position = vec4(a, 0., 1.); }`;

// 1. ripple height field: R = height now, G = height a step ago
const SIM_FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D u_state, u_mask; uniform vec2 u_texel, u_res; uniform float u_damp, u_aspect;
uniform vec4 u_drops[24]; uniform int u_n; uniform vec4 u_view;
void main(){
  vec4 s = texture(u_state, v);
  float n = texture(u_state, v + vec2(u_texel.x, 0.)).r + texture(u_state, v - vec2(u_texel.x, 0.)).r
          + texture(u_state, v + vec2(0., u_texel.y)).r + texture(u_state, v - vec2(0., u_texel.y)).r;
  float h = (n * 0.5 - s.g) * u_damp;
  for (int i = 0; i < 24; i++) {
    if (i >= u_n) break;
    vec2 d = v - u_drops[i].xy; d.x *= u_aspect;
    float r = u_drops[i].z;
    h += u_drops[i].w * exp(-dot(d, d) / (r * r));
  }
  vec2 px = vec2(v.x, 1.0 - v.y) * u_res;
  float m = texture(u_mask, (px - u_view.xy) / u_view.z / ${WORLD}).r;
  h *= mix(0.55, 1.0, m);                       // waves die faster over stones and leaves
  o = vec4(h, s.r, 0., 1.);
}`;

// 2a. the pond plate
const BG_FS = `#version 300 es
precision highp float;
out vec4 o; uniform sampler2D u_bg; uniform vec4 u_view; uniform vec2 u_res;
void main(){
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  o = vec4(texture(u_bg, (px - u_view.xy) / u_view.z / ${WORLD}).rgb, 1.);
}`;

// 2b. koi: a bending strip, head at t = 0, the tail sways more than the head
const KOI_VS = `#version 300 es
in vec2 a;                                       // a.x = t along the body, a.y = side (-1..1)
uniform vec2 u_pos, u_shift, u_res; uniform float u_ang, u_len, u_wid, u_phase, u_amp, u_bend; uniform vec4 u_view;
out vec2 v;
void main(){
  float t = a.x;
  float sway = u_amp * pow(t, 1.6) * sin(u_phase - t * 5.5) + u_amp * 0.15 * sin(u_phase);
  float bend = u_bend * (t - 0.25) * (t - 0.25) * 1.6;
  vec2 local = vec2(a.y * u_wid * 0.5 + (sway + bend) * u_len, (t - 0.42) * u_len);
  vec2 fwd = vec2(cos(u_ang), sin(u_ang)), right = vec2(-fwd.y, fwd.x);
  vec2 world = u_pos + right * local.x - fwd * local.y + u_shift;
  vec2 px = world * u_view.z + u_view.xy;
  gl_Position = vec4(px / u_res * 2.0 - 1.0, 0., 1.); gl_Position.y *= -1.0;
  v = vec2(a.y * 0.5 + 0.5, t);
}`;
const KOI_FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D u_tex; uniform float u_shadow, u_depth, u_night;
const vec3 WATER = vec3(0.36, 0.72, 0.80);
void main(){
  if (u_shadow > 0.5) {                          // a soft blurred shadow on the pond floor
    vec2 e = smoothstep(0.0, 0.1, v) * smoothstep(1.0, 0.9, v);
    float a = texture(u_tex, v, 2.5).a * 0.32 * e.x * e.y;
    o = vec4(vec3(0.05, 0.25, 0.36) * a, a); return;
  }
  vec4 c = texture(u_tex, v);
  vec3 base = c.rgb / max(c.a, 1e-3);
  vec3 col = mix(base, WATER * 0.95, u_depth * (1.0 - 0.7 * u_night));       // seen through a little water
  col *= mix(vec3(1.0), vec3(2.8, 1.5, 1.05), u_night);                     // at night they glow like embers
  float a = c.a * (1.0 - u_depth * 0.35);
  o = vec4(col * a, a);
}`;

// 2c / 4. sprites: the duck and its shadow, with a perspective swing when it turns round
const SPR_VS = `#version 300 es
in vec2 a; uniform vec2 u_pos, u_size, u_res; uniform float u_rot, u_flip, u_yaw; uniform vec4 u_view;
out vec2 v;
void main(){
  vec2 q = a * 0.5;
  float lx = q.x * u_size.x, z = lx * sin(u_yaw), pf = 1.0 / (1.0 + z / (u_size.x * 2.4));
  vec2 local = vec2(lx * cos(u_yaw) * u_flip, -q.y * u_size.y) * pf;
  float c = cos(u_rot), s = sin(u_rot);
  vec2 world = u_pos + vec2(c * local.x - s * local.y, s * local.x + c * local.y);
  vec2 px = world * u_view.z + u_view.xy;
  gl_Position = vec4(px / u_res * 2.0 - 1.0, 0., 1.); gl_Position.y *= -1.0;
  v = vec2(q.x + 0.5, 0.5 - q.y);
}`;
const SPR_FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 o; uniform sampler2D u_tex; uniform float u_mode, u_white, u_night;
void main(){
  if (u_mode > 0.5) {
    vec2 e = smoothstep(0.0, 0.12, v) * smoothstep(1.0, 0.88, v);
    float a = texture(u_tex, v, 2.5).a * 0.34 * e.x * e.y;
    o = vec4(vec3(0.04, 0.22, 0.33) * a, a); return;
  }
  vec4 c = texture(u_tex, v); vec3 col = c.rgb / max(c.a, 1e-3);
  col = mix(col, col * vec3(1.04, 1.03, 0.96) + vec3(0.07, 0.07, 0.05), u_white);
  col *= mix(vec3(1.0), vec3(0.8, 0.82, 0.92), u_night);
  float sink = smoothstep(0.80, 0.985, v.y);                                 // the lower body sits in the water
  col = mix(col, col * vec3(0.78, 0.92, 0.98), sink * 0.6);
  float a = c.a * (1.0 - sink * 0.55);
  o = vec4(col * a, a);
}`;

// 3. the surface: refract what's underneath through the ripples, then light it
const OUT_FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D u_scene, u_h, u_mask; uniform vec2 u_htexel, u_res, u_cur, u_moon; uniform vec4 u_view, u_name;
uniform float u_refr, u_shine, u_time, u_caus, u_causSize, u_glint, u_curLight, u_curSize, u_curOn, u_night;
float caustic(vec2 p, float t){
  vec2 i = p; float c = 1.0; const float inten = 0.005;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.0; c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float hl = texture(u_h, v - vec2(u_htexel.x, 0.)).r, hr = texture(u_h, v + vec2(u_htexel.x, 0.)).r;
  float hd = texture(u_h, v - vec2(0., u_htexel.y)).r, hu = texture(u_h, v + vec2(0., u_htexel.y)).r;
  float h = texture(u_h, v).r;
  vec2 g = vec2(hr - hl, hu - hd);
  vec2 px = vec2(v.x, 1.0 - v.y) * u_res;
  vec2 w = (px - u_view.xy) / u_view.z / ${WORLD};
  float m = texture(u_mask, w).r;
  vec3 col = texture(u_scene, v + g * 0.045 * u_refr * m).rgb;

  // the cursor carries a soft pool of light
  vec2 dc = (px - u_cur) / (160.0 * u_curSize);
  float spot = exp(-dot(dc, dc)) * u_curOn * (1.0 - u_night);
  // caustics on the pond floor, bent by the ripples
  vec2 wp = w * ${WORLD} + g * 900.0 * u_refr;
  vec2 cp = wp / (230.0 * u_causSize) - 250.0;
  float cs = clamp(caustic(cp, u_time * 0.5 + 23.0) * 0.7 + caustic(cp * 1.3 + 1.7, u_time * 0.37 + 11.0) * 0.5, 0.0, 1.6);
  col += mix(vec3(0.9, 1.0, 1.0), vec3(0.45, 0.7, 0.85), u_night) * smoothstep(0.05, 1.1, cs) * 0.75 * u_caus * m * (1.0 + spot * 2.5 * u_curLight) * (1.0 - 0.55 * u_night);
  // glints: little four-point stars that wink where the light focuses and on ripple crests
  vec2 cid = floor(px / 11.0), f = fract(px / 11.0) - 0.5;
  vec2 dd = f - (vec2(hash(cid), hash(cid + 7.3)) - 0.5) * 0.6;
  float life = fract(u_time * 0.6 + hash(cid + 3.1));
  float where = smoothstep(0.35, 0.95, cs * 0.55 + length(g) * 10.0 + spot * 0.4);
  float star = exp(-dot(dd, dd) * 140.0) + exp(-abs(dd.x) * 60.0 - abs(dd.y) * 9.0) * 0.35 + exp(-abs(dd.y) * 60.0 - abs(dd.x) * 9.0) * 0.35;
  float gl = star * sin(life * 3.14159) * where * step(0.82, hash(cid + 19.0 + floor(u_time * 0.6 + hash(cid + 3.1))));
  col += vec3(1.0, 0.98, 0.92) * gl * 1.3 * u_glint * m;
  col += vec3(1.0, 0.97, 0.9) * spot * 0.22 * u_curLight;
  // sun on the ripples
  vec3 n = normalize(vec3(-g * 7.0, 1.0)), L = normalize(vec3(-0.55, 0.6, 0.6));
  float spec = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.0), 90.0);
  float lit = dot(n, L) - dot(vec3(0., 0., 1.), L);
  col += (spec * 0.5 + max(lit, 0.0) * 0.35 + min(lit, 0.0) * 0.18) * u_shine * m;
  col += h * 0.10 * u_shine * m;

  if (u_night > 0.001) {                         // night: moonlit, cool, a warm glow behind the name
    float mw = smoothstep(0.55, 0.95, m);
    vec3 nc = col * mix(vec3(0.24, 0.28, 0.46), vec3(0.24, 0.4, 0.55), mw);
    nc += vec3(0.015, 0.025, 0.07) * (0.3 + v.y) * mw;
    vec2 mq = (wp + g * 700.0 * u_refr - u_moon) / vec2(115.0, 240.0);
    float mr = length(mq);
    float bands = pow(0.5 + 0.5 * sin(wp.y * 0.09 + u_time * 1.6 + sin(wp.x * 0.03 + u_time * 0.7) * 0.7 + h * 25.0), 2.5);
    float moonGlow = (exp(-mr * mr * 3.0) * (0.45 + 0.7 * bands) + exp(-mr * 1.1) * 0.12) * mw;
    nc += vec3(0.78, 0.86, 1.0) * moonGlow * 0.5;
    vec3 Lm = normalize(vec3(0.35, -0.5, 0.8));
    nc += vec3(0.7, 0.82, 1.0) * (pow(max(dot(reflect(-Lm, n), vec3(0., 0., 1.)), 0.0), 40.0) * 0.6 + length(g) * 2.5) * u_shine * mw;
    vec2 gc = floor(px / 5.0), gf = fract(px / 5.0) - 0.5;
    float ph = fract(u_time * (0.35 + hash(gc + 41.0) * 0.6) + hash(gc + 5.0));
    float dens = 0.988 - min(0.05, moonGlow * 0.12 + length(g) * 1.5);
    float sp = pow(max(0.0, sin(ph * 6.2832)), 10.0) * step(dens, hash(gc + 13.0)) * exp(-dot(gf, gf) * 26.0);
    nc += mix(vec3(0.85, 0.92, 1.0), vec3(1.0, 0.85, 0.98), hash(gc + 2.0)) * sp * 0.9 * u_glint * mw;
    vec2 bc = floor(px / 23.0), bf = fract(px / 23.0) - 0.5 - (vec2(hash(bc), hash(bc + 3.0)) - 0.5) * 0.5;
    float bt = pow(max(0.0, sin(fract(u_time * 0.25 + hash(bc + 9.0)) * 6.2832)), 6.0);
    float bstar = exp(-dot(bf, bf) * 260.0) + exp(-abs(bf.x) * 90.0 - abs(bf.y) * 12.0) * 0.5 + exp(-abs(bf.y) * 90.0 - abs(bf.x) * 12.0) * 0.5;
    nc += vec3(0.9, 0.95, 1.0) * bstar * bt * step(0.95, hash(bc + 21.0)) * 0.8 * u_glint * mw;
    nc += vec3(0.8, 0.88, 1.0) * gl * 0.45 * u_glint * m;
    vec2 dn = (px - u_name.xy) / u_name.zw;
    float nf = exp(-dot(dn, dn) * 1.4);
    nc = mix(nc, nc * vec3(1.6, 0.95, 0.5), nf * 0.85) + vec3(1.0, 0.55, 0.22) * nf * 0.24;
    col = mix(col, nc, u_night);
  }
  o = vec4(col, 1.);
}`;

// 5. sunlight from the top-left corner, added over everything
const SUN_FS = `#version 300 es
precision highp float;
out vec4 o; uniform vec2 u_res; uniform float u_sun, u_time;
void main(){
  vec2 p = gl_FragCoord.xy / u_res; p.y = 1.0 - p.y;
  float asp = u_res.x / u_res.y; vec2 q = vec2(p.x * asp, p.y);
  float d = length(q - vec2(-0.05, -0.12));
  float glow = exp(-d * d * 2.2) * 0.55 + exp(-d * 5.0) * 0.35;
  float a = atan(q.y + 0.12, q.x + 0.05);
  float rays = pow(0.5 + 0.5 * sin(a * 22.0 + sin(a * 7.0 + u_time * 0.15) * 2.0 + u_time * 0.05), 3.0) * exp(-d * 1.4) * 0.35;
  float k = (glow + rays) * u_sun * clamp(asp, 0.55, 1.0);
  o = vec4(vec3(1.0, 0.96, 0.84) * k, 0.0);
}`;

// a screen-space layer (the title, the pixel-art layers): u_cover = how many css px the texture spans
const LAYER_FS = `#version 300 es
precision highp float;
out vec4 o; uniform sampler2D u_tex; uniform vec2 u_cover; uniform float u_dpr, u_canvasH, u_k;
void main(){
  vec2 css = vec2(gl_FragCoord.x, u_canvasH - gl_FragCoord.y) / u_dpr;
  o = texture(u_tex, css / u_cover) * u_k;
}`;

const P = {
  sim: prog(FULL_VS, SIM_FS), bg: prog(FULL_VS, BG_FS), koi: prog(KOI_VS, KOI_FS),
  spr: prog(SPR_VS, SPR_FS), out: prog(FULL_VS, OUT_FS), sun: prog(FULL_VS, SUN_FS), layer: prog(FULL_VS, LAYER_FS),
};

const quadBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
const SEG = 18, koiBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, koiBuf);
{ const a = []; for (let i = 0; i <= SEG; i++) { const t = i / SEG; a.push(t, -1, t, 1); } gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); }
function bindAttr(buf, p) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); const loc = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); }

function texParams(min, mag) {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}
function upload(key, src, filter = gl.LINEAR, mips = false) {
  gl.bindTexture(gl.TEXTURE_2D, tex[key] || (tex[key] = gl.createTexture()));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  texParams(mips ? gl.LINEAR_MIPMAP_LINEAR : filter, filter);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  return tex[key];
}
function makeRT(w, h, float) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  let filt = gl.LINEAR;
  if (float && floatRT) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, null); if (!floatLinear) filt = gl.NEAREST; }
  else if (float && halfRT) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  texParams(filt, filt);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  return { t, fb, w, h };
}
function freeRT(rt) { if (rt) { gl.deleteTexture(rt.t); gl.deleteFramebuffer(rt.fb); } }

/* ---------- view: cover-fit the world ---------- */
let W = 0, H = 0, DPR = 1, view = { x: 0, y: 0, s: 1 }, sceneRT, simA, simB, simW, simH;
let vis = { x0: 0, y0: 0, x1: WW, y1: WH }, SPR = 1;      // SPR shrinks the animals when the pond is cropped hard (phones)
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  const s = Math.max(W / WW, H / WH);
  view = { s, x: (W - WW * s) / 2, y: (H - WH * s) / 2 };
  freeRT(sceneRT); freeRT(simA); freeRT(simB);
  sceneRT = makeRT(canvas.width, canvas.height, false);
  simW = Math.round(W / 2.6); simH = Math.round(H / 2.6);
  simA = makeRT(simW, simH, true); simB = makeRT(simW, simH, true);
  vis = { x0: -view.x / view.s, y0: -view.y / view.s, x1: (W - view.x) / view.s, y1: (H - view.y) / view.s };
  SPR = Math.min(1, Math.max(0.42, (vis.x1 - vis.x0) / WW * 1.9));
}
const toWorld = (x, y) => [(x - view.x) / view.s, (y - view.y) / view.s];
const toScreen = (x, y) => [x * view.s + view.x, y * view.s + view.y];
// squeeze a spot from the full-width layout into the part of the pond you can see
function fitPos(x, y) {
  if (SPR >= 1) return [x, y];
  const mx = 70, my = 260;
  return [vis.x0 + mx + (x - 150) / (WW - 300) * (vis.x1 - vis.x0 - 2 * mx), vis.y0 + my + (y - 150) / (WH - 300) * (vis.y1 - vis.y0 - 2 * my)];
}

/* ---------- the water mask on the CPU (keeps crumbs, petals and spawns in the water) ---------- */
let maskData = null, maskW = 0, maskH = 0;
function waterAt(wx, wy) {
  if (!maskData) return 1;
  const x = Math.min(maskW - 1, Math.max(0, Math.round(wx / WW * maskW))), y = Math.min(maskH - 1, Math.max(0, Math.round(wy / WH * maskH)));
  return maskData[(y * maskW + x) * 4] / 255;
}
// the swimmable pond as a soft ellipse inside what's visible
const POND = { x0: 400, x1: WW - 400, cy: 770, ry: 600 };
function pondPull(x, y, margin) {
  const l = Math.max(vis.x0, POND.x0), r = Math.min(vis.x1, POND.x1);
  const cx = (l + r) / 2, cy = POND.cy, rx = (r - l) / 2 - margin;
  const ry = Math.min(POND.ry, (Math.min(vis.y1, WH - 80) - Math.max(vis.y0, 80)) / 2) - margin + 40;
  const dx = (x - cx) / Math.max(rx, 80), dy = (y - cy) / Math.max(ry, 80), d = Math.hypot(dx, dy);
  return { d, nx: -dx / (d || 1), ny: -dy / (d || 1), cx, cy };
}

/* ---------- ripples ---------- */
const drops = [];
function addDrop(px, py, radiusPx, strength) {
  if (drops.length >= 24) return;
  drops.push([px / W, 1 - py / H, radiusPx / H, strength]);
}
function splashAt(x, y, k = 1) {
  addDrop(x, y, 16 * S.rippleSize * k, 1.6 * S.rippleStrength * k);
  const [wx, wy] = toWorld(x, y);
  for (const f of koi) if (Math.hypot(f.x - wx, f.y - wy) < S.fleeRadius * 2.2) f.panic = Math.max(f.panic, 1.4 * k);
}

/* ---------- ducks ---------- */
const DUCK_HOME = [[860, 470, 1], [1900, 420, -1], [2050, 1060, -1], [760, 1060, 1], [1380, 1230, 1], [1150, 330, -1], [1700, 1200, -1], [700, 760, 1]];
const ducks = [];
const DUCK_W0 = 355, DUCK_H0 = 257; let DUCK_W = DUCK_W0, DUCK_H = DUCK_H0;
function syncDucks() {
  while (ducks.length < S.duckCount) {
    const i = ducks.length, h0 = DUCK_HOME[i % DUCK_HOME.length], [x, y] = fitPos(h0[0], h0[1]);
    ducks.push({ x, y, vx: 0, vy: 0, face: h0[2], turning: false, turnAt: -9, turnP: 0, turnFrom: h0[2], rot: 0,
                 ph: Math.random() * 6.28, wakeT: 0, bobT: Math.random() * 3, peck: 0, wanderT: 0, wx: null, wy: null });
  }
  ducks.length = Math.round(S.duckCount);
}

/* ---------- koi ---------- */
const koi = [];
let KOI_DIMS = KOI_FILES.map(() => [182, 443]);
function syncKoi() {
  while (koi.length < S.koiCount) {
    let x, y, t = 0;
    do { [x, y] = fitPos(560 + Math.random() * 1630, 300 + Math.random() * 940); t++; } while ((waterAt(x, y) < 0.6 || pondPull(x, y, 40).d > 0.8) && t < 40);
    koi.push({ x, y, a: Math.random() * 6.28, v: koi.length % KOI_FILES.length, sp: 0.7 + Math.random() * 0.5, size: 0.85 + Math.random() * 0.3,
               phase: Math.random() * 6.28, wander: 0, turn: 0, panic: 0, speed: 40, hungry: Math.random() < 0.5, rate: null });
  }
  koi.length = Math.round(S.koiCount);
}
function onSetting(k) {
  if (k === 'titleSize') drawTitle();
  if (k === 'koiCount') syncKoi();
  if (k === 'duckCount') syncDucks();
}

/* ---------- pointer: ripples follow it, koi flee it, a click throws crumbs ---------- */
const ptr = { x: 0, y: 0, active: false, px: 0, py: 0, clickT: -1e9, cx: 0, cy: 0 };
const dot = document.getElementById('dot');
const UI = '#panel, .bar a, .bar button, .textslide, .intro a';
function onMove(x, y) {
  if (!ptr.active) { ptr.px = x; ptr.py = y; }
  const dist = Math.hypot(x - ptr.px, y - ptr.py), steps = Math.min(14, Math.floor(dist / 9));
  for (let i = 1; i <= steps; i++) {                // a trail of small drops along the path, stronger when you move fast
    const t = i / steps, speed = Math.min(1, dist / 60);
    addDrop(ptr.px + (x - ptr.px) * t, ptr.py + (y - ptr.py) * t, 10 * S.rippleSize, (0.06 + 0.16 * speed) * S.rippleStrength / Math.max(1, steps * 0.35));
  }
  if (steps) { ptr.px = x; ptr.py = y; }
  ptr.x = x; ptr.y = y; ptr.active = true;
  dot.style.transform = `translate(${x}px, ${y}px)`; dot.style.opacity = 1;
}
addEventListener('pointermove', e => { if (e.target.closest && e.target.closest(UI)) { dot.style.opacity = 0; return; } onMove(e.clientX, e.clientY); });
addEventListener('pointerdown', e => {
  if (e.target.closest && e.target.closest(UI)) return;
  ptr.clickT = performance.now(); ptr.cx = e.clientX; ptr.cy = e.clientY; onMove(e.clientX, e.clientY); feedAt(e.clientX, e.clientY);
});
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { ptr.active = false; dot.style.opacity = 0; } });
document.documentElement.addEventListener('pointerleave', () => { ptr.active = false; dot.style.opacity = 0; });
document.addEventListener('mouseout', e => { if (!e.relatedTarget) { ptr.active = false; dot.style.opacity = 0; } });
addEventListener('blur', () => { ptr.active = false; dot.style.opacity = 0; });

/* ---------- the title, drawn into the water so the ducks can swim beneath it ---------- */
const titleCanvas = document.createElement('canvas');
const nameGlow = { x: 0, y: 0, w: 1, h: 1 };
function drawTitle() {
  if (!W) return;
  const c = titleCanvas; c.width = canvas.width; c.height = canvas.height;
  const x = c.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H);
  const fo = FONTS[S.font] || FONTS[0], ink = night ? '#fbf6ee' : '#ffffff', word = CONFIG.name, phone = W < 600;
  x.font = `${fo.style || ''} ${fo.w} 100px ${fo.family}`;
  let size = 100 * (phone ? 0.8 : 0.6) * W / (x.measureText(word).width * fo.sx);
  size = Math.min(size, H * (phone ? 0.3 : 0.46)) * S.titleSize;
  x.font = `${fo.style || ''} ${fo.w} ${size}px ${fo.family}`;
  const m = x.measureText(word), ww = m.width * fo.sx, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
  const base = H * (phone ? 0.48 : 0.5) + (asc - desc) / 2;
  x.fillStyle = ink; x.textBaseline = 'alphabetic';
  if (!night) { x.shadowColor = 'rgba(20,60,110,0.28)'; x.shadowBlur = size * 0.08; x.shadowOffsetY = size * 0.012; }
  x.save(); x.translate(W / 2, base); x.scale(fo.sx, 1); x.textAlign = 'center'; x.fillText(word, 0, 0); x.restore();
  const hf = HELLO_FONTS[S.helloFont] || HELLO_FONTS[0], small = Math.max(16, size * 0.1) * hf.k;
  x.font = `${hf.style || ''} ${hf.w} ${small}px ${hf.family}`; x.textAlign = 'center';
  x.fillText(CONFIG.hello, W / 2, base - asc - small * 0.35);
  titleBox = { x0: W / 2 - ww / 2, x1: W / 2 + ww / 2, y0: base - asc - small * 1.5, y1: base + desc };
  const iTop = base + Math.max(desc, 0) + Math.max(4, size * 0.03);
  intro.style.top = iTop + 'px'; intro.classList.toggle('on', fontsReady);
  titleBox.y1 = iTop + intro.offsetHeight;
  nameGlow.x = W / 2; nameGlow.y = base - asc * 0.5; nameGlow.w = ww * 0.62; nameGlow.h = ww * 0.3;
  upload('title', c);
}

/* ---------- ducks: paddle about, turn round with a swing, rush to crumbs, follow a click ---------- */
const inBox = (b, x, y) => b && x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1;
function titleBoxWorld(px, py) {
  if (!titleBox || textK < 0.5) return null;
  const [x0, y0] = toWorld(titleBox.x0, titleBox.y0), [x1, y1] = toWorld(titleBox.x1, titleBox.y1);
  return { x0: x0 - px, y0: y0 - py, x1: x1 + px, y1: y1 + py };
}
function pickWander(d, box) {
  for (let k = 0; k < 16; k++) {
    const a = Math.random() < 0.7 ? (d.face > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 2.2 : Math.random() * Math.PI * 2;
    const r = (220 + Math.random() * 400) * SPR, x = d.x + Math.cos(a) * r, y = d.y + Math.sin(a) * r * 0.55;
    if (pondPull(x, y, 90).d > 1 || waterAt(x, y) < 0.6 || inBox(box, x, y)) continue;
    if (box && ((d.y < box.y0 && y > box.y1) || (d.y > box.y1 && y < box.y0)) && x > box.x0 && x < box.x1) continue;  // don't cut through the name
    d.wx = x; d.wy = y; return;
  }
  d.wx = d.x - d.face * 220 * SPR; d.wy = d.y;
}
function startTurn(d, t) {
  d.turning = true; d.turnFrom = d.face; d.face = -d.face; d.turnP = 0; d.turnAt = t;
  const [rx, ry] = toScreen(d.x, d.y + DUCK_H * S.duckSize * 0.3);
  addDrop(rx, ry, 13 * S.rippleSize * S.duckSize, 0.35 * S.wake);
}
function updateDucks(dt, t) {
  const maxSp = 420 * SPR * S.duckSpeed, paddle = 70 * SPR * S.idleDrift, k = S.duckSize;
  const box = titleBoxWorld(DUCK_W * k * 0.55, DUCK_H * k * 0.45);
  const following = performance.now() - ptr.clickT < 7000;
  const [cx, cy] = toWorld(ptr.cx, ptr.cy), gap = 150 / view.s * 0.6 + 60 * SPR, claimed = new Set();
  ducks.forEach((d, i) => {
    const beak = DUCK_W * k * 0.34;
    let food = null, best = Infinity, tx, ty, want, lookX, mode;
    for (const c of crumbs) if (c.state === 1 && !claimed.has(c)) { const dd = Math.hypot(c.x - d.x, c.y - d.y); if (dd < best) { best = dd; food = c; } }
    if (food && best < 1600 * SPR) {
      mode = 'food'; claimed.add(food); lookX = food.x; tx = food.x - d.face * beak; ty = food.y;
      want = maxSp * Math.min(1, Math.hypot(tx - d.x, ty - d.y) / 260 + 0.12);
      if (!d.turning && Math.hypot(food.x - (d.x + d.face * beak), food.y - d.y) < 30 * SPR * k + 14) {
        food.state = 2; d.peck = 1;
        const [fx, fy] = toScreen(food.x, food.y); addDrop(fx, fy, 7 * S.rippleSize, 0.35 * Math.max(0.3, S.wake)); pxRipple(fx, fy, 16, 0.8);
      }
      d.wanderT = 0;
    } else if (following) {
      mode = 'follow'; lookX = cx;
      tx = cx - d.face * (gap + (i % 2) * 40 * SPR); ty = cy + (i % 2 ? 1 : -1) * DUCK_H * k * 0.35 * (ducks.length > 1 ? 1 : 0);
      const dist = Math.hypot(tx - d.x, ty - d.y); want = dist < 8 ? 0 : maxSp * Math.min(1, dist / 380); d.wanderT = 0;
    } else {
      mode = 'wander'; d.wanderT -= dt;
      if (!(d.wanderT > 0) || d.wx == null || Math.hypot(d.wx - d.x, d.wy - d.y) < 40 * SPR) { d.wanderT = 7 + Math.random() * 8; pickWander(d, box); }
      tx = d.wx; ty = d.wy; lookX = tx;
      const dist = Math.hypot(tx - d.x, ty - d.y); want = dist < 30 * SPR ? 0 : paddle * Math.min(1, dist / 160);
    }
    const need = mode === 'wander' ? 90 * SPR : DUCK_W * k * 0.3;
    if (!d.turning && (lookX - d.x) * d.face < -need && t - d.turnAt > 0.9) startTurn(d, t);
    const pp = pondPull(tx, ty, 60);
    if (pp.d > 1) { tx = pp.cx + (tx - pp.cx) / pp.d; ty = pp.cy + (ty - pp.cy) / pp.d; }
    const dx = tx - d.x, dy = ty - d.y, dist = Math.hypot(dx, dy) || 1;
    if (d.turning) want *= 0.35;
    const resp = mode === 'wander' ? 0.7 : 1.4;
    let ax = (dx / dist * want - d.vx) * resp, ay = (dy / dist * want - d.vy) * resp;
    if (d.turning) ay += Math.sin(Math.PI * d.turnP) * 60 * SPR * (d.y > cy ? 1 : -1) * (mode === 'follow' ? 1 : 0.5);  // carried round an arc
    for (const o of ducks) if (o !== d) {
      const ox = d.x - o.x, oy = d.y - o.y, od = Math.hypot(ox, oy), min = DUCK_W * k * 1.08;
      if (od < min && od > 0.01) { const f = (min - od) / min * 900; ax += ox / od * f; ay += oy / od * f * 1.3; }
    }
    if (mode === 'wander' && inBox(box, d.x, d.y)) ay += (d.y - box.y0 < box.y1 - d.y ? -1 : 1) * 240 * SPR;
    d.vx += ax * dt; d.vy += ay * dt;
    if (want === 0) { const q = Math.exp(-dt * 2); d.vx *= q; d.vy *= q; }
    const sp = Math.hypot(d.vx, d.vy); if (sp > maxSp * 1.2) { d.vx *= maxSp * 1.2 / sp; d.vy *= maxSp * 1.2 / sp; }
    d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.turning) { d.turnP = Math.min(1, d.turnP + dt / 0.85); if (d.turnP >= 1) d.turning = false; }
    d.peck = Math.max(0, d.peck - dt * 2.2);
    const lean = Math.max(-1, Math.min(1, d.vy / (maxSp + 1))) * 0.12 * d.face + Math.max(-1, Math.min(1, d.vx / (maxSp + 1))) * 0.04;
    d.rot += (lean - d.rot) * Math.min(1, dt * 2.2);
    const [sx, sy] = toScreen(d.x + d.face * DUCK_W * k * 0.3, d.y + DUCK_H * k * 0.32);
    d.wakeT -= dt;
    if (sp > 25 && d.wakeT <= 0) { d.wakeT = 0.09; addDrop(sx, sy, 9 * S.rippleSize * k, Math.min(1, sp / 200) * 0.45 * S.wake); }
    d.bobT -= dt;
    if (d.bobT <= 0) { d.bobT = 2.2 + Math.random() * 1.6; addDrop(sx - d.face * DUCK_W * view.s * 0.25, sy, 14 * S.rippleSize * k, 0.35 * S.wake * Math.min(1, S.duckBob + 0.2)); }
  });
}

/* ---------- koi: wander, scatter from the cursor and splashes, half of them come up for crumbs ---------- */
function angTo(target, a) { const d = target - a; return Math.atan2(Math.sin(d), Math.cos(d)); }
function updateKoi(dt) {
  const [cx, cy] = toWorld(ptr.x, ptr.y), fleeR = S.fleeRadius / view.s * 0.75 + 30;
  for (const f of koi) {
    const base = 70 * SPR * S.koiSpeed * f.sp;
    f.wander += (Math.random() - 0.5) * dt * 3; f.wander *= 0.985;
    let steer = f.wander * 0.9, boost = 0;
    if (ptr.active && S.fleeForce > 0) {
      const dx = f.x - cx, dy = f.y - cy, d = Math.hypot(dx, dy);
      if (d < fleeR) { const k = 1 - d / fleeR; steer += angTo(Math.atan2(dy, dx), f.a) * 4 * k * S.fleeForce; boost += k * 2.6 * S.fleeForce; }
    }
    if (f.hungry) {
      const L = 250 * SPR * S.koiSize * f.size, hx = f.x + Math.cos(f.a) * L * 0.4, hy = f.y + Math.sin(f.a) * L * 0.4;
      let food = null, best = 650 * SPR;
      for (const c of crumbs) if (c.state === 1) { const dd = Math.hypot(c.x - hx, c.y - hy); if (dd < best) { best = dd; food = c; } }
      if (food) {
        steer += angTo(Math.atan2(food.y - hy, food.x - hx), f.a) * 2.2; boost += 0.5;
        if (best < 22 * SPR * S.koiSize + 8) { food.state = 2; const [fx, fy] = toScreen(food.x, food.y); addDrop(fx, fy, 6 * S.rippleSize, 0.3); pxRipple(fx, fy, 13, 0.8); }
      }
    }
    for (const d of ducks) {
      const dx = f.x - d.x, dy = f.y - d.y, dd = Math.hypot(dx, dy);
      if (dd < 220 * SPR) { const k = 1 - dd / 220 / SPR; steer += angTo(Math.atan2(dy, dx), f.a) * 1.5 * k; boost += 0.5 * k; }
    }
    if (f.panic > 0) { steer += angTo(Math.atan2(f.y - cy, f.x - cx), f.a) * 4 * Math.min(1, f.panic); boost += 2.5 * f.panic; f.panic = Math.max(0, f.panic - dt * 1.2); }
    const pp = pondPull(f.x, f.y, 40);
    if (pp.d > 0.82) steer += angTo(Math.atan2(pp.ny, pp.nx), f.a) * (pp.d - 0.82) * 14;
    for (const o of koi) if (o !== f) {
      const dx = f.x - o.x, dy = f.y - o.y, d = dx * dx + dy * dy;
      if (d < 14400 * SPR * SPR && d > 1) steer += angTo(Math.atan2(dy, dx), f.a) * 0.6;
    }
    steer = Math.max(-4, Math.min(4, steer));
    f.turn += (steer - f.turn) * Math.min(1, dt * 3); f.a += f.turn * dt;
    f.speed += (base * (1 + boost) - f.speed) * Math.min(1, dt * (boost > 0.3 ? 2.2 : 1));
    f.x += Math.cos(f.a) * f.speed * dt; f.y += Math.sin(f.a) * f.speed * dt;
    const rate = (2.4 + 2.4 * Math.sqrt(Math.min(5, f.speed / Math.max(1, base)))) * (0.55 + 0.25 * S.tailWiggle);  // tail beat rises gently with speed
    f.rate = f.rate == null ? rate : f.rate + (rate - f.rate) * Math.min(1, dt * 1.8);
    f.phase += dt * f.rate;
  }
}

/* ---------- crumbs: thrown in an arc, float, get eaten ---------- */
const crumbs = [];
function feedAt(sx, sy) {
  const n = Math.round(S.crumbs), spread = W < 600 ? 45 : 65;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * spread;
    crumbs.push({ sx, sy, tx: sx + Math.cos(a) * r, ty: sy + Math.sin(a) * r * 0.65, p: 0, dur: 0.3 + Math.random() * 0.35,
                  arc: 25 + Math.random() * 35, x: 0, y: 0, state: 0, life: 0, rot: Math.random() * 6.28 });
  }
  addDrop(sx, sy, 7 * S.rippleSize, 0.2 * S.rippleStrength); pxSplash(sx, sy, 0.22);
  if (crumbs.length > 180) crumbs.splice(0, crumbs.length - 180);
}
function updateCrumbs(dt, t) {
  for (let i = crumbs.length - 1; i >= 0; i--) {
    const c = crumbs[i];
    if (c.state === 0) {
      c.p += dt / c.dur;
      if (c.p >= 1) {
        [c.x, c.y] = toWorld(c.tx, c.ty);
        if (waterAt(c.x, c.y) > 0.5) { c.state = 1; addDrop(c.tx, c.ty, 5 * S.rippleSize, 0.32 * S.rippleStrength + 0.05); if (Math.random() < 0.5) pxRipple(c.tx, c.ty, 9, 0.7); }
        else c.state = 3;                          // landed on a stone: it just fades
      }
    } else if (c.state === 1 || c.state === 3) {
      c.life += dt;
      if (c.state === 1) { c.x += Math.sin(t * 0.6 + c.rot * 3) * 4 * SPR * dt; c.y += Math.cos(t * 0.5 + c.rot) * 2 * SPR * dt; }
      if (c.life > 32) crumbs.splice(i, 1);
    } else crumbs.splice(i, 1);
  }
}

/* ---------- cherry petals: drift down on a gust, land and float (off by default; panel > Petals on) ---------- */
const petals = []; let petalT = 0;
const gust = t => 22 * Math.sin(Math.PI * 2 * t / 10 + 0.4) + 7 * Math.sin(Math.PI * 4 * t / 10 - 1);
function updatePetals(dt, t) {
  if (S.petals > 0 && petals.length < 110 && (petalT -= dt) <= 0) {
    petalT = (0.3 + Math.random() * 0.5) / S.petals;
    const blossom = Math.random() < 0.12, near = Math.random() < 0.6;
    petals.push({ sx: Math.random() * W * 1.15 - W * 0.2, sy: -30, vy: 34 + Math.random() * 30, vx: 18 + Math.random() * 20, gk: near ? 1.6 : 1,
      land: H * (0.12 + Math.random() * 0.86), blossom, len: (blossom ? 3.6 + Math.random() * 1.2 : (near ? 3.6 : 2.6) + Math.random() * 1.1) * S.petalSize,
      rho: (3 + Math.random() * 3) * 3, w: 2.2 + Math.random() * 2.8, ph: Math.random() * 6.28, fph: Math.random() * 6.28, fw: 3 + Math.random() * 5,
      ang0: Math.random() * 6.28, aw: (Math.random() - 0.5) * 3, ang: 0, flip: 1, age: 0, state: 0, life: 0, x: 0, y: 0, rest: 0.45 + Math.random() * 0.5 });
  }
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i];
    if (p.state === 0) {
      p.age += dt;
      p.sx += (p.vx + (gust(t) - gust(t - dt)) / dt * p.gk * 0.5) * dt; p.sy += p.vy * dt;
      p.flip = Math.cos(p.fph + p.age * p.fw); p.ang = p.ang0 + p.age * p.aw;
      if (p.sy >= p.land) {
        [p.x, p.y] = toWorld(p.sx, p.sy);
        if (waterAt(p.x, p.y) > 0.55) { p.state = 1; addDrop(p.sx, p.sy, 6 * S.rippleSize, 0.18 * S.rippleStrength + 0.04); pxRipple(p.sx, p.sy, 12, 0.7); }
        else p.state = 2;
      }
      if (p.sx > W + 60) petals.splice(i, 1);
    } else {
      p.life += dt; p.flip += (p.rest - p.flip) * Math.min(1, dt * 3);
      if (p.state === 1) {
        p.x += (Math.sin(t * 0.3 + p.ph) * 5 + 3) * SPR * dt; p.y += Math.cos(t * 0.27 + p.ph) * 2 * SPR * dt; p.ang += p.aw * 0.03 * dt;
        for (const d of ducks) {                   // ducks push floating petals aside
          const dx = p.x - d.x, dy = p.y - (d.y + DUCK_H * S.duckSize * 0.25), dd = Math.hypot(dx, dy), r = DUCK_W * S.duckSize * 0.55;
          if (dd < r && dd > 0.1) { p.x += dx / dd * (r - dd) * 3 * dt; p.y += dy / dd * (r - dd) * 3 * dt; }
        }
      }
      if (p.life > 26 || p.state === 2) petals.splice(i, 1);
    }
  }
}

/* ---------- pixel-art layers ---------- */
const PAL = {
  water: PFX.pal(['#2b6a86', '#3d86a0', '#5aa6bc', '#7cc4d4', '#a8e2ec', '#d4f5f8', '#f0fdff', '#ffffff']),
  waterNight: PFX.pal(['#0a1630', '#123063', '#1b5596', '#2a7fc4', '#45a9e3', '#86d3f5', '#cdf1ff', '#ffffff']),
  petal: PFX.pal(['#4a1832', '#8e3460', '#d26a94', '#f2a2c0', '#ffd2e2', '#fff4f8']),
  petalNight: PFX.pal(['#2a0e1e', '#5a2240', '#8e4a6c', '#b07a94', '#c9a0b4', '#ddc6d2']),
  crumb: PFX.pal(['#8a5a2a', '#c8904b', '#f0c987']),
};
const pxRipples = [], pxSplashes = [];
function pxRipple(sx, sy, size, k = 1) {
  if (S.pixelRipples <= 0 || pxRipples.length > 40) return;
  const [x, y] = toWorld(sx, sy), rmax = size * Math.sqrt(S.pixelRipples);
  pxRipples.push({ x, y, age: 0, rmax, life: 1.1 + rmax / 40, seed: Math.random() * 100 | 0, k: k * Math.min(1, S.pixelRipples) });
}
function pxSplash(sx, sy, delay = 0) {
  if (pxSplashes.length > 6) pxSplashes.shift();
  const [x, y] = toWorld(sx, sy); pxSplashes.push({ x, y, delay, fx: null });
}
let pxF = null, PXS = 3;
function pxFrames() {
  PXS = Math.max(2, Math.round(S.pixelSize * (W < 600 ? 0.75 : 1)));
  const w = Math.ceil(W / PXS), h = Math.ceil(H / PXS);
  if (!pxF || pxF.water.w !== w || pxF.water.h !== h) {
    const ss = Math.max(1, PXS - 1);
    pxF = { water: PFX.frame(w, h), air: PFX.frame(w, h), ss, splash: PFX.frame(Math.ceil(W / ss), Math.ceil(H / ss)) };
  }
  return pxF;
}
function renderPixels(dt) {
  const F = pxFrames(), nt = nightK > 0.5, CW = nt ? PAL.waterNight : PAL.water, CP = nt ? PAL.petalNight : PAL.petal;
  PFX.clear(F.water); PFX.clear(F.air); PFX.clear(F.splash);
  for (let i = pxRipples.length - 1; i >= 0; i--) {
    const r = pxRipples[i]; r.age += dt;
    if (r.age > r.life + 0.1) { pxRipples.splice(i, 1); continue; }
    const [sx, sy] = toScreen(r.x, r.y);
    PFX.ripple(F.water, sx / PXS, sy / PXS, r.age, { rmax: r.rmax, life: r.life, seed: r.seed, C: CW, k: r.k });
  }
  for (const p of petals) {
    if (p.state === 0) {
      const x = (p.sx + p.rho * Math.cos(p.w * p.age + p.ph)) / PXS, y = (p.sy + p.rho * 0.6 * Math.sin(p.w * p.age + p.ph)) / PXS;
      if (p.blossom) PFX.blossom(F.air, x, y, p.len, p.ang, CP); else PFX.petal(F.air, x, y, p.len, p.ang, p.flip, CP);
    } else if (p.state === 1) {
      const [sx, sy] = toScreen(p.x, p.y), fade = Math.min(1, (26 - p.life) / 5);
      if (p.blossom) PFX.blossom(F.water, sx / PXS, sy / PXS, p.len, p.ang, CP, fade); else PFX.petal(F.water, sx / PXS, sy / PXS, p.len, p.ang, p.flip, CP, fade);
    }
  }
  for (const c of crumbs) {
    if (c.state === 2) continue;
    let sx, sy, a = 1;
    if (c.state === 0) { sx = c.sx + (c.tx - c.sx) * c.p; sy = c.sy + (c.ty - c.sy) * c.p - Math.sin(Math.PI * c.p) * c.arc; }
    else { [sx, sy] = toScreen(c.x, c.y + Math.sin(performance.now() / 500 + c.rot) * 0.8 * SPR); a = Math.min(1, (32 - c.life) / 5); }
    PFX.crumb(F.water, sx / PXS, sy / PXS, PAL.crumb, a);
  }
  for (let i = pxSplashes.length - 1; i >= 0; i--) {
    const sp = pxSplashes[i];
    if (sp.delay > 0) { sp.delay -= dt; continue; }
    if (!sp.fx) sp.fx = PFX.splash({ x: 0, y: 0, seed: (Math.random() * 9999 | 0) + 1, palette: nt ? PAL.waterNight : PAL.water });
    sp.fx.update(dt);
    if (sp.fx.done()) { pxSplashes.splice(i, 1); continue; }
    const [sx, sy] = toScreen(sp.x, sp.y); sp.fx.options.x = Math.round(sx / F.ss); sp.fx.options.y = Math.round(sy / F.ss);
    sp.fx.draw(F.splash);
  }
  upload('pxWater', F.water.img, gl.NEAREST);
  if (pxSplashes.length) upload('pxSplash', F.splash.img, gl.NEAREST);
  upload('pxAir', F.air.img, gl.NEAREST);
}
function drawLayer(key, coverW, coverH, k = 1) {
  const u = P.layer.u;
  gl.useProgram(P.layer.p); bindAttr(quadBuf, P.layer.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[key]); gl.uniform1i(u.u_tex, 0);
  gl.uniform2f(u.u_cover, coverW, coverH); gl.uniform1f(u.u_dpr, DPR); gl.uniform1f(u.u_canvasH, canvas.height); gl.uniform1f(u.u_k, k);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

/* ---------- drawing ---------- */
const tex = {};
let last = performance.now(), rainT = 0, curOn = 0;
function setView(u) { gl.uniform4f(u.u_view, view.x * DPR, view.y * DPR, view.s * DPR, 0); gl.uniform2f(u.u_res, canvas.width, canvas.height); }

function drawDuck(d, t, shadow) {
  const u = P.spr.u, k = S.duckSize;
  // the swing round: eased yaw from the old facing to the new, through a narrow three-quarter pose, never edge-on
  const e = d.turning ? (d.turnP < 0.5 ? 4 * d.turnP ** 3 : 1 - (-2 * d.turnP + 2) ** 3 / 2) : 1;
  const yaw = d.turning ? Math.PI * e : 0, flipFrom = d.turning ? d.turnFrom : d.face;
  const yw = Math.abs(Math.cos(yaw)) < 0.3 ? Math.acos(0.3 * Math.sign(Math.cos(yaw) || 1)) : yaw;
  const sy = 1 + 0.04 * Math.sin(Math.PI * e) * (d.turning ? 1 : 0);
  const bob = Math.sin(t * 1.7 + d.ph) * 4 * SPR * S.duckBob, rock = Math.sin(t * 1.3 + d.ph * 1.7) * 0.025 * S.duckBob;
  const peck = Math.sin(Math.min(1, d.peck) * Math.PI) * 0.32 * d.face;
  gl.uniform1f(u.u_flip, flipFrom); gl.uniform1f(u.u_yaw, yw); gl.uniform1f(u.u_white, S.duckWhite); gl.uniform1f(u.u_night, nightK);
  if (shadow) {
    gl.uniform1f(u.u_mode, 1);
    gl.uniform2f(u.u_pos, d.x + 70 * k * SPR, d.y + 95 * k * SPR); gl.uniform2f(u.u_size, DUCK_W * k * 1.02, DUCK_H * k * 0.8); gl.uniform1f(u.u_rot, d.rot + 0.12);
  } else {
    gl.uniform1f(u.u_mode, 0);
    gl.uniform2f(u.u_pos, d.x, d.y + bob); gl.uniform2f(u.u_size, DUCK_W * k, DUCK_H * k * sy); gl.uniform1f(u.u_rot, d.rot + rock + peck);
  }
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function drawKoi(f, shadow) {
  const u = P.koi.u, dims = KOI_DIMS[f.v];
  const L = 250 * SPR * S.koiSize * f.size, Wd = L * dims[0] / dims[1];
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.koi[f.v]); gl.uniform1i(u.u_tex, 0);
  gl.uniform2f(u.u_pos, f.x, f.y); gl.uniform1f(u.u_ang, f.a); gl.uniform1f(u.u_len, L); gl.uniform1f(u.u_wid, Wd);
  gl.uniform1f(u.u_phase, f.phase); gl.uniform1f(u.u_amp, (0.05 + Math.min(0.035, f.speed / 5000)) * S.tailWiggle);
  gl.uniform1f(u.u_bend, Math.max(-0.5, Math.min(0.5, -f.turn * 0.12)));
  gl.uniform1f(u.u_shadow, shadow); gl.uniform1f(u.u_night, nightK); gl.uniform1f(u.u_depth, S.koiDepth);
  gl.uniform2f(u.u_shift, shadow ? 38 * SPR : 0, shadow ? 62 * SPR : 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  DUCK_W = DUCK_W0 * SPR; DUCK_H = DUCK_H0 * SPR;
  updateCrumbs(dt, t); updateDucks(dt, t); updateKoi(dt); updatePetals(dt, t);
  if (S.rain > 0 && !night && (rainT -= dt) <= 0) {        // the odd raindrop, so the pond is never still
    rainT = (1.1 - S.rain) * 0.6 + Math.random() * 0.2;
    const rx = Math.random() * W, ry = Math.random() * H; addDrop(rx, ry, 6 * S.rippleSize, 0.6 * S.rippleStrength);
    if (Math.random() < 0.3) { const [wx, wy] = toWorld(rx, ry); if (waterAt(wx, wy) > 0.7) pxRipple(rx, ry, 14 + Math.random() * 12, 0.75); }
  }

  // 1) step the ripples (a few sub-steps = wave speed)
  gl.disable(gl.BLEND);
  gl.useProgram(P.sim.p); bindAttr(quadBuf, P.sim.p); gl.viewport(0, 0, simW, simH);
  const u = P.sim.u;
  gl.uniform2f(u.u_texel, 1 / simW, 1 / simH); gl.uniform1f(u.u_damp, S.rippleLife); gl.uniform1f(u.u_aspect, W / H);
  gl.uniform4f(u.u_view, view.x, view.y, view.s, 0); gl.uniform2f(u.u_res, W, H);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.mask); gl.uniform1i(u.u_mask, 1);
  for (let s = 0; s < S.waveSpeed; s++) {
    const n = s === 0 ? drops.length : 0;
    if (n) { const arr = new Float32Array(96); drops.forEach((d, i) => arr.set(d, i * 4)); gl.uniform4fv(u.u_drops, arr); }
    gl.uniform1i(u.u_n, n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, simB.fb);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, simA.t); gl.uniform1i(u.u_state, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    [simA, simB] = [simB, simA];
  }
  drops.length = 0;

  // 2) what's under the surface: the plate, then shadows and koi
  gl.bindFramebuffer(gl.FRAMEBUFFER, sceneRT.fb); gl.viewport(0, 0, canvas.width, canvas.height);
  gl.useProgram(P.bg.p); bindAttr(quadBuf, P.bg.p); setView(P.bg.u);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.bg); gl.uniform1i(P.bg.u.u_bg, 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(P.spr.p); bindAttr(quadBuf, P.spr.p); setView(P.spr.u);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.duck); gl.uniform1i(P.spr.u.u_tex, 0);
  for (const d of ducks) drawDuck(d, t, true);
  gl.useProgram(P.koi.p); bindAttr(koiBuf, P.koi.p); setView(P.koi.u);
  for (const pass of [1, 0]) for (const f of koi) drawKoi(f, pass);

  // 3) the surface, to the screen
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
  gl.useProgram(P.out.p); bindAttr(quadBuf, P.out.p);
  const uo = P.out.u;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sceneRT.t); gl.uniform1i(uo.u_scene, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, simA.t); gl.uniform1i(uo.u_h, 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.mask); gl.uniform1i(uo.u_mask, 2);
  gl.uniform2f(uo.u_htexel, 1 / simW, 1 / simH); gl.uniform1f(uo.u_refr, S.refraction); gl.uniform1f(uo.u_shine, S.shine);
  gl.uniform4f(uo.u_view, view.x, view.y, view.s, 0); gl.uniform2f(uo.u_res, W, H);
  gl.uniform1f(uo.u_time, t * S.causticSpeed); gl.uniform1f(uo.u_caus, S.caustics); gl.uniform1f(uo.u_causSize, S.causticSize * SPR);
  gl.uniform1f(uo.u_glint, S.glint); gl.uniform1f(uo.u_curLight, S.cursorLight); gl.uniform1f(uo.u_curSize, S.lightSize);
  curOn += ((ptr.active ? 1 : 0) - curOn) * Math.min(1, dt * 4);
  nightK += ((night ? 1 : 0) - nightK) * Math.min(1, dt * 2.5);
  gl.uniform1f(uo.u_night, nightK); gl.uniform1f(uo.u_curOn, curOn); gl.uniform2f(uo.u_cur, ptr.x, ptr.y);
  { const [mx, my] = fitPos(2150, 1000); gl.uniform2f(uo.u_moon, mx, my); }
  gl.uniform4f(uo.u_name, nameGlow.x, nameGlow.y, nameGlow.w, nameGlow.h);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  // 4) pixel water layer, then the ducks on top of the water
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  renderPixels(dt);
  drawLayer('pxWater', pxF.water.w * PXS, pxF.water.h * PXS);
  if (pxSplashes.length && tex.pxSplash) drawLayer('pxSplash', pxF.splash.w * pxF.ss, pxF.splash.h * pxF.ss);
  gl.useProgram(P.spr.p); bindAttr(quadBuf, P.spr.p); setView(P.spr.u);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.duck); gl.uniform1i(P.spr.u.u_tex, 0);
  [...ducks].sort((a, b) => a.y - b.y).forEach(d => drawDuck(d, t, false));
  // 5) the name over the ducks, petals in the air over everything, then the sun
  if (tex.title && textK > 0.001) drawLayer('title', W, H, textK);
  drawLayer('pxAir', pxF.air.w * PXS, pxF.air.h * PXS);
  if (S.sunGlow > 0) {
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(P.sun.p); bindAttr(quadBuf, P.sun.p);
    gl.uniform2f(P.sun.u.u_res, canvas.width, canvas.height); gl.uniform1f(P.sun.u.u_sun, S.sunGlow * (1 - nightK)); gl.uniform1f(P.sun.u.u_time, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  requestAnimationFrame(frame);
}

/* ---------- boot: a preloader that counts real bytes, then the pond ---------- */
const PL = { items: {}, ready: false, shown: 0, el: document.getElementById('loader'), num: document.getElementById('percentage') };
const plItem = (k, t = 200000) => (PL.items[k] = { l: 0, t });
const imgFrom = url => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
const fromDisk = location.protocol === 'file:';
let inline = null;
// from disk, browsers won't hand local images to WebGL, so the art comes from js/assets-inline.js instead
function inlineAssets() {
  if (inline) return inline;
  return (inline = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/assets-inline.js'; s.onload = () => res(window.POND_ASSETS || {}); s.onerror = rej; document.head.appendChild(s); }));
}
function load(src) {
  const it = plItem(src);
  if (fromDisk) return inlineAssets().then(a => { if (!a[src]) throw new Error('missing ' + src); return imgFrom(a[src]); }).then(i => { it.l = it.t; return i; });
  return fetch(ASSET_DIR + src).then(r => {
    if (!r.ok) throw new Error(r.status); const n = +r.headers.get('content-length'); if (n) it.t = n;
    if (!r.body) return r.blob();
    const rd = r.body.getReader(), parts = [];
    const pump = () => rd.read().then(({ done, value }) => { if (done) return new Blob(parts); parts.push(value); it.l += value.length; return pump(); });
    return pump();
  }).then(b => imgFrom(URL.createObjectURL(b))).catch(() => imgFrom(ASSET_DIR + src)).then(i => { it.l = it.t; return i; });
}
const fontItem = plItem('fonts', 150000);
(function plTick() {
  let l = 0, t = 0; for (const k in PL.items) { const it = PL.items[k]; l += Math.min(it.l, it.t); t += it.t; }
  const target = PL.ready ? 100 : Math.min(99, t ? l / t * 100 : 0);
  if (PL.shown < target) PL.shown = Math.min(target, PL.shown + Math.max(0.4, (target - PL.shown) * 0.09));
  const n = Math.floor(PL.shown);
  PL.num.textContent = n; PL.el.setAttribute('aria-valuenow', n);
  PL.num.style.opacity = n >= 97 ? Math.max(0, (100 - PL.shown) / 3) : '';
  if (PL.ready && PL.shown >= 100) { PL.el.classList.add('done'); return; }
  setTimeout(plTick, 16);
})();

Promise.all([load('pond.jpg'), load('mask.png'), load('duck.png'), ...KOI_FILES.map(load)]).then(([bg, mask, duck, ...k]) => {
  upload('bg', bg, gl.LINEAR, true); upload('mask', mask, gl.LINEAR);
  upload('duck', duck, gl.LINEAR, true);
  tex.koi = k.map((img, i) => upload('koi' + i, img, gl.LINEAR, true));
  KOI_DIMS = k.map(img => [img.width, img.height]);
  const c = document.createElement('canvas'); c.width = maskW = mask.width; c.height = maskH = mask.height;
  const cx = c.getContext('2d'); cx.drawImage(mask, 0, 0); maskData = cx.getImageData(0, 0, maskW, maskH).data;
  resize(); syncDucks(); syncKoi(); drawTitle();
  addEventListener('resize', () => { resize(); drawTitle(); ducks.forEach(d => { d.wanderT = 0; }); });
  requestAnimationFrame(t => { last = t; frame(t); });
  const fontsIn = new Promise(r => { const w = () => fontsReady ? r() : setTimeout(w, 50); w(); });
  fontsIn.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { PL.ready = true; })));
}).catch(err => {
  console.error(err);
  document.body.insertAdjacentHTML('beforeend', '<p class="nogl">The pond art didn’t load. Check the files in assets/.</p>');
  PL.ready = true;
});
setTimeout(() => { PL.ready = true; }, 15000);   // never hold the pond hostage

buildPanel(); setPanel(location.hash === '#edit');
{ const carried = window.SITE_NIGHT ? SITE_NIGHT.get() : null;   // night picked on another page this visit wins over the saved setting
  if (carried === null ? savedNight : carried) moon.click(); }
document.fonts.ready
  .then(() => Promise.all([...FONTS.map(f => document.fonts.load(`${f.style || ''} ${f.w} 100px ${f.family}`)),
                           ...HELLO_FONTS.map(f => document.fonts.load(`${f.style || ''} ${f.w} 40px ${f.family}`))]))
  .catch(() => {})
  .then(() => { fontsReady = true; fontItem.l = fontItem.t; drawTitle(); });
