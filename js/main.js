/* Alyssa Comia — portfolio interactions (no dependencies) */
// dark mode lifts every ASCII ink so the glyphs read on the dark page instead of on white
// (kept in a variable: the drawing loops ask for every glyph)
let darkTheme = document.documentElement.dataset.theme === 'dark';
addEventListener('themechange', () => { darkTheme = document.documentElement.dataset.theme === 'dark'; });
const isDarkTheme = () => darkTheme;

// ---------- 3D props after dark: the backdrop behind a framed render, plus light for the lamp, iPod and laptop ----------
// (x, y, w, h) is where the render was drawn; points are fractions of the render, measured from the Blender images
const propBackdrop = (c, x, y, w, h) => {
  if (!isDarkTheme()) { c.fillStyle = '#F3F4F8'; c.fillRect(x, y, w, h); return; }
  const g = c.createRadialGradient(x + w / 2, y + h * 0.42, 0, x + w / 2, y + h * 0.42, Math.max(w, h) * 0.75);
  g.addColorStop(0, '#2B2E3A'); g.addColorStop(1, '#1C1E26');
  c.fillStyle = g; c.fillRect(x, y, w, h);
};
const propGlow = (c, name, x, y, w, h, t = 0) => {
  if (!isDarkTheme()) return;
  const P = (u, v) => [x + u * w, y + v * h];
  const halo = (cx, cy, r, stops) => {
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  };
  const flick = 1 + Math.sin(t * 2.1) * 0.03 + Math.sin(t * 5.3) * 0.015;
  c.save();
  if (name === 'lamp') {
    // warm cone spilling down from under the shade, a hot bulb, and the shade's rim catching the light
    const [lx, ly] = P(0.01, 0.345), [rx, ry] = P(0.99, 0.30), [bx, by] = P(0.487, 0.335);
    c.globalCompositeOperation = 'screen';
    const cone = c.createLinearGradient(0, by, 0, y + h * 1.05);
    cone.addColorStop(0, `rgba(255,214,140,${0.42 * flick})`); cone.addColorStop(1, 'rgba(255,190,110,0)');
    c.fillStyle = cone;
    c.beginPath(); c.moveTo(lx + w * 0.06, ly); c.lineTo(rx - w * 0.06, ry); c.lineTo(x + w * 1.25, y + h * 1.05); c.lineTo(x - w * 0.25, y + h * 1.05); c.closePath(); c.fill();
    halo(bx, by, w * 0.55 * flick, [[0, 'rgba(255,240,200,.95)'], [0.12, 'rgba(255,214,150,.6)'], [0.5, 'rgba(255,170,90,.16)'], [1, 'rgba(255,150,80,0)']]);
    halo(bx, y + h * 0.93, w * 0.6, [[0, 'rgba(255,200,130,.28)'], [1, 'rgba(255,200,130,0)']]);
  } else if (name === 'ipod') {
    // the screen lights up cool blue-white and throws a soft halo
    const S = [P(0.035, 0.105), P(0.295, 0.065), P(0.322, 0.33), P(0.053, 0.366)];
    const [cx, cy] = P(0.18, 0.215);
    c.globalCompositeOperation = 'screen';
    halo(cx, cy, w * 0.5 * flick, [[0, 'rgba(140,200,255,.75)'], [0.4, 'rgba(110,170,255,.3)'], [1, 'rgba(100,160,255,0)']]);
    c.beginPath(); S.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath();
    c.shadowColor = 'rgba(120,190,255,1)'; c.shadowBlur = w * 0.16;
    c.fillStyle = `rgba(170,220,255,${0.62 * flick})`; c.fill(); c.shadowBlur = 0;
    halo(...P(0.2, 0.52), w * 0.12, [[0, 'rgba(150,210,255,.22)'], [1, 'rgba(150,210,255,0)']]);   // light on the click wheel
  } else if (name === 'laptop') {
    // screen light: a halo around the display and a cool spill across the keyboard
    const [cx, cy] = P(0.398, 0.317);
    c.globalCompositeOperation = 'screen';
    halo(cx, cy, w * 0.75 * flick, [[0, 'rgba(130,185,255,.45)'], [0.5, 'rgba(100,150,255,.2)'], [1, 'rgba(90,140,255,0)']]);
    const spill = c.createLinearGradient(0, y + h * 0.6, 0, y + h * 0.9);
    spill.addColorStop(0, 'rgba(140,190,255,.4)'); spill.addColorStop(1, 'rgba(140,190,255,0)');
    c.fillStyle = spill;
    c.beginPath(); c.moveTo(...P(0.1, 0.62)); c.lineTo(...P(0.75, 0.6)); c.lineTo(...P(0.96, 0.86)); c.lineTo(...P(0.06, 0.9)); c.closePath(); c.fill();
  }
  c.restore();
};
(() => {
  document.documentElement.classList.add('js');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const debounce = (fn, ms = 150) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* ---------- clock in nav ---------- */
  const clock = $('#clock');
  const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Manila' }); };
  tick(); setInterval(tick, 30_000);

  /* ---------- nav: border on scroll + current section ---------- */
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 8), { passive: true });
  const navLinks = $$('.nav-links a:not(.nav-resume)');   // the résumé link isn't a section
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => {
        if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['work', 'about', 'contact'].forEach((id) => sectionObserver.observe(document.getElementById(id)));

  /* ---------- nav: menu button on phones ---------- */
  const menuBtn = $('.menu-btn');
  if (menuBtn) {
    const setMenu = (open) => {
      nav.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    };
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    $$('.nav-links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
    document.addEventListener('click', (e) => { if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false); });
    matchMedia('(max-width: 639px)').addEventListener('change', (m) => { if (!m.matches) setMenu(false); });
  }

  /* ---------- sky: generated work desk + cut-out holes that feed the headline chips ---------- */
  const skyBox = $('.sky-canvas');
  const canvas = $('#sky');
  const ctx = canvas.getContext('2d');
  const mediaCanvas = document.createElement('canvas');
  mediaCanvas.className = 'sky-media'; mediaCanvas.setAttribute('aria-hidden', 'true');
  canvas.after(mediaCanvas);
  const mctx = mediaCanvas.getContext('2d');
  const holesEl = $('.holes');
  const chips = $$('.chip');
  let seed = 7;
  let skyURL = '';
  let holeItems = [];     // the desk object each cut-out is centred on (popped up on hover)
  let photo = null;

  const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // each cut-out has the shape of its headline chip (width / height); .chip in styles.css has the same numbers
  const aspects = [1.35, 1.5, 0.8, 1.5, 0.78, 0.75];
  // fallback spots (fractions of the scene) used when a photo replaces the generated desk
  const photoSpots = [[0.06, 0.24], [0.31, 0.08], [0.52, 0.14], [0.71, 0.32], [0.33, 0.5], [0.82, 0.66]];
  let holes = aspects.map(() => [0, 0, 0.1, 0.1]);
  const holeEls = holes.map((_, i) => {
    const d = document.createElement('div');
    d.className = 'hole'; d.dataset.i = i;
    holesEl.appendChild(d);
    return d;
  });

  let heroes = [];        // spots the cut-outs are centred on: [fx, fy, item]
  let shuffleCount = 0;
  const chipHeight = () => chips[0]?.offsetHeight || 40;

  // ---------- the scene: a work desk, drawn in a 1000 × 560 design space ----------
  // the wall fills the top, the desk surface starts at DESK; the scene is scaled to cover the box,
  // anchored to the bottom so the desk and everything on it stays in view
  const DW = 1000, DH = 560, DESK = 372;
  const WALL_TOP = [24, 46, 248], WALL_BOT = [18, 38, 238], DESK_TOP = [16, 34, 230], DESK_BOT = [10, 24, 206];
  let k = 1, ox = 0, oy = 0;
  let GROUND = [];
  const groundAt = (t) => {
    for (let i = 1; i < GROUND.length; i++) {
      const [t1, c1] = GROUND[i];
      if (t <= t1) { const [t0, c0] = GROUND[i - 1]; const u = (t - t0) / (t1 - t0 || 1); return c0.map((v, j) => v + (c1[j] - v) * u); }
    }
    return GROUND[GROUND.length - 1][1];
  };
  const paintGround = (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    for (const [t, col] of GROUND) g.addColorStop(Math.min(1, Math.max(0, t)), `rgb(${col.map(Math.round)})`);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  };
  const RAMP = [':', '+', '*', '#', '@'];
  const TEX = ' .:-=+*#%@';            // light -> dense, for the white-on-blue ASCII
  const FPS = 12;                       // choppy on purpose: reads like a terminal animation
  const OFFS = [[0, 0], [-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]];

  // scene state, rebuilt by setupSky() on load / resize
  let W = 0, H = 0, cellW = 10, cellH = 10;
  let bgCanvas = null, off = null, octx = null, chipCanvas = null, cellCache = null, lastPx = null;
  const Q = 0.5;
  let skyTime = 0;                      // seconds of animation so far

  // ---- drawing helpers (design units) ----
  const TAU = Math.PI * 2;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const lg = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [o, col] of stops) g.addColorStop(o, col); return g; };
  const ell = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); };
  const noise = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  let noSoft = false;
  const soft = (c, blur, dy, a = 0.25) => { if (noSoft) return; c.shadowColor = `rgba(30,25,20,${a})`; c.shadowBlur = blur; c.shadowOffsetY = dy; };
  const flat = (c) => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; };
  const mono = (c, size, weight = 500) => { c.font = `${weight} ${size}px "JetBrains Mono", ui-monospace, monospace`; };
  const pin = (c, x, y, col = '#E8553D') => { c.fillStyle = col; ell(c, x, y, 4, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, x - 1.2, y - 1.2, 1.4, 1.4); c.fill(); };

  function stickyNote(c, x, y, s, col, rot, lines = 3) {
    c.save(); c.translate(x + s / 2, y + s / 2); c.rotate(rot);
    soft(c, 6, 3, 0.3); c.fillStyle = col; c.fillRect(-s / 2, -s / 2, s, s); flat(c);
    c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(-s / 2, s / 2 - 7, s, 7);
    c.strokeStyle = 'rgba(40,40,60,.45)'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let i = 0; i < lines; i++) {
      const y0 = -s / 2 + 15 + i * 10; c.beginPath();
      for (let xx = 0; xx <= s - 18 - (i === lines - 1 ? 12 : 0); xx += 2) { const yy = y0 + Math.sin(xx * 0.8 + i * 2) * 1.2; xx ? c.lineTo(-s / 2 + 9 + xx, yy) : c.moveTo(-s / 2 + 9, yy); }
      c.stroke();
    }
    c.restore();
  }

  // every object in the cubicle. box = bounds for the hover pop-up; focus = where cut-outs may land
  const ITEMS = [
    { name: 'cubicle', box: null, focus: [], draw(c) {
      // blue top rail, fabric panel seams, and the shadow line where the wall meets the desk
      c.fillStyle = lg(c, 0, 0, 0, 40, [0, '#8C4A32'], [1, '#B0623F']); c.fillRect(-500, 0, DW + 1000, 40);
      c.fillStyle = '#6E3826'; c.fillRect(-500, 38, DW + 1000, 5);
      for (const x of [-180, 282, 600, 802, 1180]) {
        c.fillStyle = '#B27A58'; c.fillRect(x - 3, 43, 6, DESK - 43);
        c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 3, 43, 2, DESK - 43);
      }
      c.fillStyle = lg(c, 0, DESK - 3, 0, DESK + 6, [0, 'rgba(96,56,34,.85)'], [1, 'rgba(96,56,34,0)']); c.fillRect(-500, DESK - 3, DW + 1000, 9);
    } },
    { name: 'window', box: [300, 44, 400, 328], focus: [[500, 190], [400, 110], [600, 120], [340, 260], [664, 250]], draw(c, t) {
      t = t || 0;
      // one big window filling the middle of the cubicle wall; the desk things sit in front of it
      const X0 = 314, Y0 = 58, X1 = 686, Y1 = 360, W = X1 - X0, H = Y1 - Y0, HZ = Y0 + 96;
      c.save(); c.beginPath(); c.rect(X0, Y0, W, H); c.clip();
      c.fillStyle = lg(c, 0, Y0, 0, HZ, [0, '#6FB9EC'], [1, '#CDEBF8']); c.fillRect(X0, Y0, W, H);
      c.fillStyle = 'rgba(255,244,194,.45)'; ell(c, X0 + 290, Y0 + 34, 28, 28); c.fill();
      c.fillStyle = '#FFF4C2'; ell(c, X0 + 290, Y0 + 34, 17, 17); c.fill();
      // drifting clouds
      c.fillStyle = 'rgba(255,255,255,.94)';
      for (let i = 0; i < 5; i++) {
        const cx = X0 + ((i * 96 + t * 5 * (1 + i * 0.15)) % (W + 80)) - 40, cy = Y0 + 16 + (i % 3) * 18, sc = 0.8 + (i % 2) * 0.5;
        ell(c, cx, cy, 20 * sc, 7 * sc); c.fill(); ell(c, cx + 10 * sc, cy - 5 * sc, 11 * sc, 7 * sc); c.fill(); ell(c, cx - 9 * sc, cy - 3 * sc, 9 * sc, 6 * sc); c.fill();
      }
      // far hills, then the near meadow
      c.fillStyle = '#9CCB78'; c.beginPath(); c.moveTo(X0, HZ - 4); c.quadraticCurveTo(X0 + 90, HZ - 30, X0 + 190, HZ - 8); c.quadraticCurveTo(X0 + 280, HZ - 30, X1, HZ - 10); c.lineTo(X1, Y1); c.lineTo(X0, Y1); c.fill();
      c.fillStyle = '#5E9E4A'; for (let i = 0; i < 9; i++) { const tx = X0 + 20 + i * 44 + noise(i) * 14; ell(c, tx, HZ - 12 - noise(i + 9) * 8, 7, 9); c.fill(); }
      c.fillStyle = lg(c, 0, HZ, 0, Y1, [0, '#78B957'], [1, '#3C8A38']); c.beginPath(); c.moveTo(X0, HZ + 4); c.quadraticCurveTo(X0 + W / 2, HZ - 10, X1, HZ + 6); c.lineTo(X1, Y1); c.lineTo(X0, Y1); c.fill();
      // the flower field: tiny and dense near the horizon, bigger and swaying up close
      const cols = ['#FF6F91', '#FFD23F', '#FFFFFF', '#FF8A5C', '#B28DFF', '#FF4F6D', '#FFB3C7'];
      for (let i = 0; i < 520; i++) {
        const u = noise(i * 1.7 + 0.3), v = Math.pow(noise(i * 2.9 + 1.1), 0.9);
        const sway = Math.sin(t * 1.5 + i * 0.7) * v * 2.4;
        const fy = HZ + 4 + v * (Y1 - HZ - 4), sz = 1 + v * 5;
        const fx = X0 + u * W + sway;
        if (v > 0.35) { c.strokeStyle = '#2F7A32'; c.lineWidth = 0.6 + v; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx - sway * 0.6, fy + sz * 2.6); c.stroke(); }
        c.fillStyle = cols[i % cols.length]; ell(c, fx, fy, sz, sz * 0.85); c.fill();
        if (v > 0.55) { c.fillStyle = i % cols.length === 1 ? '#C2623F' : '#FFD23F'; ell(c, fx, fy, sz * 0.35, sz * 0.35); c.fill(); }
      }
      c.restore();
      // wooden frame, centre mullion and sill
      const wood = (x, y, w, h) => { c.fillStyle = lg(c, x, y, x + w, y + h, [0, '#C98E5A'], [1, '#A86E42']); c.fillRect(x, y, w, h); };
      soft(c, 12, 5, 0.3); wood(300, 44, 400, 14); wood(300, 44, 14, 328); wood(686, 44, 14, 328); flat(c);
      wood(494, 58, 12, 302);
      wood(292, 356, 416, 14); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(292, 368, 416, 3);
      // two casement sashes swung open inward, in perspective
      const sash = (xa, xb, dir) => {
        c.save();
        c.beginPath(); c.moveTo(xa, Y0); c.lineTo(xb, Y0 - 10); c.lineTo(xb, Y1 + 10); c.lineTo(xa, Y1); c.closePath();
        c.fillStyle = 'rgba(214,236,248,.3)'; c.fill();
        c.strokeStyle = '#D9A574'; c.lineWidth = 7; c.stroke();
        c.lineWidth = 4; for (const f of [1 / 3, 2 / 3]) { c.beginPath(); c.moveTo(xa, Y0 + H * f); c.lineTo(xb, Y0 + H * f + (f - 0.5) * 20); c.stroke(); }
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(xa + dir * 6, Y0 + 14); c.lineTo(xb - dir * 4, Y0 + 50); c.stroke();
        c.restore();
      };
      sash(X0, X0 + 44, 1); sash(X1, X1 - 44, -1);
    } },
    { name: 'shelf', box: [8, 92, 286, 196], focus: [[58, 140], [130, 162], [255, 162], [62, 222], [140, 222]], draw(c) {
      // binders
      let x = 22;
      for (const [w, col] of [[22, '#7A4FBF'], [24, '#2F7DD1'], [20, '#F2C14E']]) {
        c.fillStyle = lg(c, x, 0, x + w, 0, [0, col], [0.6, col], [1, 'rgba(0,0,0,.25)']); c.fillRect(x, 108, w, 70);
        c.fillStyle = col; c.fillRect(x, 108, w * 0.6, 70);
        c.fillStyle = '#FFFFFF'; c.fillRect(x + 4, 120, w - 8, 16);
        c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, x + w / 2, 158, 3.5, 3.5); c.fill();
        x += w + 2;
      }
      // a chunky external drive
      soft(c, 5, 2, 0.25); rr(c, 100, 146, 64, 32, 5); c.fillStyle = lg(c, 0, 146, 0, 178, [0, '#A58AE6'], [1, '#7A5CC9']); c.fill(); flat(c);
      c.fillStyle = '#3E2C77'; c.fillRect(112, 156, 40, 4); c.fillStyle = '#7BC950'; ell(c, 156, 170, 2.2, 2.2); c.fill();
      // little cactus
      c.fillStyle = '#4E9A52'; rr(c, 192, 118, 18, 44, 9); c.fill(); rr(c, 180, 132, 10, 22, 5); c.fill(); rr(c, 212, 126, 10, 22, 5); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 6; i++) c.fillRect(199 + (i % 2) * 4, 124 + i * 6, 1.5, 3);
      c.fillStyle = '#E8553D'; c.fillRect(186, 158, 30, 20); c.fillStyle = '#C94530'; c.fillRect(184, 156, 34, 6);
      // puzzle cube
      const cube = ['#E8553D', '#F7B32B', '#3A86FF', '#7BC950', '#FFFFFF', '#F7B32B', '#3A86FF', '#E8553D', '#7BC950'];
      c.fillStyle = '#1E1E22'; rr(c, 238, 148, 30, 30, 3); c.fill();
      cube.forEach((col, i) => { c.fillStyle = col; rr(c, 240 + (i % 3) * 9.3, 150 + Math.floor(i / 3) * 9.3, 8, 8, 1.5); c.fill(); });
      // the shelf itself
      soft(c, 6, 3, 0.3); c.fillStyle = lg(c, 0, 178, 0, 190, [0, '#D9DCE2'], [1, '#A9ADB6']); c.fillRect(12, 178, 276, 11); flat(c);
      // notes stuck under the shelf
      stickyNote(c, 26, 192, 64, '#FFD34E', -0.03);
      stickyNote(c, 104, 194, 62, '#FF9EC4', 0.05);
    } },
    { name: 'photo', box: [44, 282, 112, 76], focus: [[100, 320]], draw(c) {
      c.save(); c.translate(100, 320); c.rotate(-0.05);
      soft(c, 6, 3, 0.3); c.fillStyle = '#FFFFFF'; c.fillRect(-50, -32, 100, 64); flat(c);
      c.fillStyle = lg(c, 0, -28, 0, 14, [0, '#7FB3D5'], [1, '#CFE6F2']); c.fillRect(-46, -28, 92, 44);
      c.fillStyle = '#FFD08A'; ell(c, 22, -14, 8, 8); c.fill();
      c.fillStyle = '#2A9D8F'; c.fillRect(-46, 2, 92, 14);
      c.fillStyle = '#E9C46A'; c.beginPath(); c.moveTo(-46, 16); c.quadraticCurveTo(0, 6, 46, 16); c.fill();
      c.restore(); pin(c, 100, 290, '#3A86FF');
    } },
    { name: 'design-poster', box: [636, 104, 140, 210], focus: [[714, 170], [690, 250]], draw(c, t) {
      // a design-tools poster, drawn at full size then scaled into the board's spot
      c.save(); c.translate(644, 112); c.scale(0.77, 0.77); c.translate(-300, -74);
      const x0 = 300, y0 = 74, w = 160, h = 244;
      soft(c, 8, 3, 0.3); rr(c, x0, y0, w, h, 2); c.fillStyle = '#16204A'; c.fill(); flat(c);
      c.save(); rr(c, x0, y0, w, h, 2); c.clip();
      // faint layout grid
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1;
      for (let gx = x0 + 20; gx < x0 + w; gx += 20) { c.beginPath(); c.moveTo(gx, y0); c.lineTo(gx, y0 + h); c.stroke(); }
      for (let gy = y0 + 20; gy < y0 + h; gy += 20) { c.beginPath(); c.moveTo(x0, gy); c.lineTo(x0 + w, gy); c.stroke(); }
      // colour swatches down the left
      ['#FF5A3C', '#FFD23F', '#2EC4B6', '#FF8FAB'].forEach((col, i) => { c.fillStyle = col; rr(c, x0 + 12, y0 + 16 + i * 22, 16, 16, 3); c.fill(); });
      // a pen-tool curve with anchors and bezier handles
      const p0 = [x0 + 44, y0 + 112], p1 = [x0 + 96, y0 + 56], p2 = [x0 + 146, y0 + 104];
      const h0 = [x0 + 52, y0 + 56], h1a = [x0 + 72, y0 + 40], h1b = [x0 + 120, y0 + 72], h2 = [x0 + 140, y0 + 132];
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2;
      [[p0, h0], [p1, h1a], [p1, h1b], [p2, h2]].forEach(([p, q]) => { c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.fillStyle = '#FFFFFF'; ell(c, q[0], q[1], 3, 3); c.fill(); });
      c.strokeStyle = '#FF5A3C'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(...p0); c.bezierCurveTo(...h0, ...h1a, ...p1); c.bezierCurveTo(...h1b, ...h2, ...p2); c.stroke();
      [p0, p1, p2].forEach(([px, py], i) => { c.fillStyle = i === 1 ? '#2EC4B6' : '#FFFFFF'; c.fillRect(px - 5, py - 5, 10, 10); c.strokeStyle = '#16204A'; c.lineWidth = 1.5; c.strokeRect(px - 5, py - 5, 10, 10); });
      // pen nib, bobbing gently at the end of the path
      const bob = Math.sin((t || 0) * 1.6) * 2;
      c.save(); c.translate(x0 + 124, y0 + 126 + bob); c.rotate(-0.6);
      c.fillStyle = '#FFD23F'; c.beginPath(); c.moveTo(0, -22); c.lineTo(11, 4); c.lineTo(0, 18); c.lineTo(-11, 4); c.closePath(); c.fill();
      c.fillStyle = '#16204A'; ell(c, 0, 2, 3, 3); c.fill(); c.fillRect(-1, 4, 2, 13);
      c.fillStyle = '#FFFFFF'; c.fillRect(-11, -30, 22, 8);
      c.restore();
      // headline
      c.fillStyle = '#FFFFFF'; c.font = '900 30px "Space Grotesk", "Helvetica Neue", Arial, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      c.fillText('DESIGN', x0 + 10, y0 + 184); c.fillStyle = '#FFD23F'; c.fillText('IT WELL', x0 + 10, y0 + 214);
      // footer strip
      c.fillStyle = '#FF5A3C'; c.fillRect(x0, y0 + h - 18, w, 18);
      c.fillStyle = '#16204A'; mono(c, 8, 700); c.textBaseline = 'middle'; c.fillText('UX CLUB · DESIGN WEEK 96', x0 + 8, y0 + h - 9);
      c.restore();
      c.restore();
      pin(c, 705, 110);
    } },
    { name: 'calendar', box: [818, 56, 180, 296], focus: [[906, 124], [880, 260], [940, 300]], draw(c) {
      const d = new Date(), months = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
      soft(c, 10, 4, 0.28); c.fillStyle = '#FFF8F0'; c.fillRect(826, 66, 164, 280); flat(c);
      c.fillStyle = lg(c, 0, 72, 0, 180, [0, '#F7A24B'], [1, '#E8553D']); c.fillRect(832, 72, 152, 106);
      c.fillStyle = '#FFE1A8'; ell(c, 930, 112, 18, 18); c.fill();
      c.fillStyle = '#B8401F'; c.beginPath(); c.moveTo(832, 178); c.lineTo(870, 128); c.lineTo(900, 160); c.lineTo(934, 120); c.lineTo(984, 178); c.fill();
      c.fillStyle = '#E8553D'; c.fillRect(832, 182, 152, 22);
      c.fillStyle = '#FFFFFF'; mono(c, 12, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(months[d.getMonth()], 908, 193);
      const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay(), days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      mono(c, 8, 600);
      for (let n = 1; n <= days; n++) {
        const cell = first + n - 1, col = cell % 7, row = Math.floor(cell / 7);
        if (row > 5) break;
        const x = 836 + col * 21, y = 210 + row * 22;
        if (n === d.getDate()) { c.fillStyle = '#E8553D'; c.fillRect(x, y, 19, 20); c.fillStyle = '#FFFFFF'; }
        else { c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1; c.strokeRect(x, y, 19, 20); c.fillStyle = '#3A3A40'; }
        c.fillText(String(n), x + 10, y + 10);
      }
      pin(c, 908, 64);
    } },
    { name: 'light', box: null, focus: [], draw(c, t) {
      const f = 0.88 + 0.08 * Math.sin(t * 5.3) + 0.04 * Math.sin(t * 13.1);
      c.save(); c.globalAlpha = f;
      const g = c.createRadialGradient(410, 300, 6, 410, 372, 110);
      g.addColorStop(0, 'rgba(255,236,160,.75)'); g.addColorStop(1, 'rgba(255,236,160,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(392, 300); c.lineTo(338, 380); c.lineTo(484, 380); c.lineTo(428, 300); c.closePath(); c.fill();
      const p = c.createRadialGradient(410, 384, 4, 410, 384, 90);
      p.addColorStop(0, 'rgba(255,238,170,.6)'); p.addColorStop(1, 'rgba(255,238,170,0)');
      c.fillStyle = p; ell(c, 410, 386, 96, 16); c.fill();
      c.restore();
    } },
    { name: 'pens', box: [278, 262, 72, 118], focus: [[312, 300], [312, 356]], draw(c) {
      ['#E8553D', '#F7B32B', '#3A86FF', '#7BC950', '#FF8FAB', '#C77DFF'].forEach((col, i) => {
        c.save(); c.translate(300 + i * 5, 372); c.rotate(-0.3 + i * 0.12);
        const chunky = i % 3 === 1, w = chunky ? 9 : 5;
        c.fillStyle = '#F4F2EC'; c.fillRect(-w / 2, -96, w, 70);
        c.fillStyle = col; c.fillRect(-w / 2, -104, w, 14); c.fillRect(-w / 2, -60, w, 6);
        c.restore();
      });
      soft(c, 8, 4, 0.3);
      rr(c, 292, 324, 42, 50, 4); c.fillStyle = lg(c, 292, 0, 334, 0, [0, '#1E1E22'], [0.45, '#4A4A52'], [1, '#1E1E22']); c.fill(); flat(c);
      c.fillStyle = '#121214'; ell(c, 313, 325, 21, 3.5); c.fill();
    } },
    { name: 'lamp', box: [366, 236, 92, 148], focus: [[410, 282], [410, 372]], draw(c) {
      soft(c, 8, 3, 0.3); c.fillStyle = lg(c, 0, 366, 0, 382, [0, '#F0473C'], [1, '#A7231C']); ell(c, 410, 375, 30, 8); c.fill(); flat(c);
      c.fillStyle = lg(c, 405, 0, 415, 0, [0, '#B92A22'], [0.5, '#F26158'], [1, '#B92A22']); c.fillRect(405, 296, 10, 78);
      c.fillStyle = lg(c, 380, 0, 440, 0, [0, '#A7231C'], [0.4, '#F26158'], [1, '#A7231C']);
      c.beginPath(); c.moveTo(398, 246); c.quadraticCurveTo(410, 238, 422, 246); c.lineTo(444, 302); c.lineTo(376, 302); c.closePath(); c.fill();
      c.shadowColor = 'rgba(255,225,140,.95)'; c.shadowBlur = 16; c.fillStyle = '#FFF4C2'; ell(c, 410, 302, 30, 5); c.fill(); flat(c);
    } },
    { name: 'computer', box: [440, 222, 196, 160], focus: [[536, 300], [600, 270], [536, 360]], draw(c, t) {
      soft(c, 16, 6, 0.3);
      rr(c, 452, 230, 168, 140, 12); c.fillStyle = lg(c, 0, 230, 0, 370, [0, '#F3ECD6'], [1, '#D6CCB0']); c.fill(); flat(c);
      rr(c, 466, 242, 140, 96, 6); c.fillStyle = '#B9AF95'; c.fill();
      rr(c, 473, 248, 126, 84, 5); c.fillStyle = lg(c, 0, 248, 0, 332, [0, '#A9D1EE'], [1, '#5E93C8']); c.fill();
      c.save(); c.beginPath(); c.roundRect(473, 248, 126, 84, 5); c.clip();
      c.fillStyle = '#FFFFFF'; for (let i = 0; i < 3; i++) { c.fillRect(479, 254 + i * 16, 9, 9); }
      rr(c, 498, 262, 88, 56, 2); c.fillStyle = '#ECEAE4'; c.fill();
      c.fillStyle = lg(c, 498, 0, 586, 0, [0, '#0B2A8C'], [1, '#4B78DC']); c.fillRect(498, 262, 88, 8);
      const typed = Math.floor(t * 1.5) % 9;                   // lines "typed" so far, then it starts over
      c.fillStyle = 'rgba(40,40,60,.55)';
      for (let i = 0; i < Math.min(typed, 5); i++) c.fillRect(504, 276 + i * 7, 30 + noise(i + 3) * 40, 3);
      if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = '#1E1E22'; c.fillRect(504 + (typed < 5 ? 0 : 0), 275 + Math.min(typed, 5) * 7, 2, 6); }
      c.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 249; y < 332; y += 3) c.fillRect(473, y, 126, 1);   // scanlines
      c.restore();
      c.fillStyle = '#7D7564'; c.fillRect(560, 350, 46, 4);
      c.fillStyle = '#7BC950'; ell(c, 470, 352, 2.2, 2.2); c.fill();
      c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 6; i++) c.fillRect(470 + i * 6, 358, 3, 6);
      rr(c, 470, 366, 132, 10, 3); c.fillStyle = '#C8BEA2'; c.fill();
      stickyNote(c, 596, 318, 32, '#FFE27A', 0.12, 2);
    } },
    { name: 'plant', box: [636, 300, 64, 80], focus: [[668, 330]], draw(c, t) {
      for (let i = 0; i < 11; i++) {
        const a = -Math.PI / 2 + (i - 5) * 0.28 + Math.sin(t * 0.9 + i) * 0.05, len = 18 + noise(i + 40) * 16;
        c.save(); c.translate(668, 350); c.rotate(a + Math.PI / 2);
        c.fillStyle = i % 2 ? '#3F8A47' : '#5DAA55'; ell(c, 0, -len, 6, 10); c.fill(); c.restore();
      }
      soft(c, 6, 3, 0.3); rr(c, 652, 346, 32, 28, 4); c.fillStyle = lg(c, 652, 0, 684, 0, [0, '#2F6FB8'], [0.5, '#5B9BD5'], [1, '#2F6FB8']); c.fill(); flat(c);
    } },
    { name: 'phone', box: [672, 320, 128, 64], focus: [[742, 348]], draw(c, t) {
      c.strokeStyle = '#B9B2A2'; c.lineWidth = 2.4; c.beginPath();
      for (let s = 0; s <= 60; s++) { const u = s / 60, x = 702 - u * 22 + Math.cos(u * 40) * 3.5, y = 352 + u * 22 + Math.sin(u * 40) * 3.5; s ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
      soft(c, 8, 3, 0.3); rr(c, 700, 342, 90, 32, 7); c.fillStyle = lg(c, 0, 342, 0, 374, [0, '#ECE7DC'], [1, '#CBC4B5']); c.fill(); flat(c);
      rr(c, 694, 328, 100, 16, 8); c.fillStyle = lg(c, 0, 328, 0, 344, [0, '#F2EEE5'], [1, '#C9C2B4']); c.fill();
      c.fillStyle = '#8F8A80'; for (let i = 0; i < 12; i++) { ell(c, 730 + (i % 3) * 8, 350 + Math.floor(i / 3) * 5.5, 2, 1.6); c.fill(); }
      c.fillStyle = Math.floor(t) % 2 ? '#F0473C' : '#7A2A24'; ell(c, 776, 352, 2.6, 2.6); c.fill();
    } },
    { name: 'mug', box: [800, 244, 84, 134], focus: [[834, 348], [836, 280]], draw(c, t) {
      c.save(); c.lineCap = 'round'; c.lineWidth = 5;
      c.strokeStyle = lg(c, 0, 322, 0, 250, [0, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']);
      for (let i = 0; i < 3; i++) {
        const x0 = 824 + i * 10; c.beginPath();
        for (let s = 0; s <= 10; s++) { const u = s / 10, y = 322 - u * 72, x = x0 + Math.sin(u * 5 + t * 2.2 + i * 1.7) * 7 * u; s ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
      }
      c.restore();
      c.strokeStyle = '#1F7A6F'; c.lineWidth = 8; c.beginPath(); c.arc(860, 350, 12, -1.3, 1.3); c.stroke();
      soft(c, 8, 4, 0.3);
      rr(c, 814, 326, 42, 48, 6); c.fillStyle = lg(c, 814, 0, 856, 0, [0, '#1F7A6F'], [0.4, '#3FBFB0'], [1, '#1A6B61']); c.fill(); flat(c);
      c.fillStyle = '#EAF7F5'; ell(c, 835, 327, 21, 4.5); c.fill(); c.fillStyle = '#5A3A22'; ell(c, 835, 328, 18, 3.4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)'; mono(c, 13, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('{ }', 835, 352);
    } },
    { name: 'apple', box: [882, 318, 68, 62], focus: [[914, 354]], draw(c) {
      soft(c, 8, 4, 0.3);
      const g = c.createRadialGradient(906, 346, 3, 914, 356, 24); g.addColorStop(0, '#B8F06A'); g.addColorStop(0.6, '#6CC43B'); g.addColorStop(1, '#3E8E25');
      c.fillStyle = g; c.beginPath(); c.ellipse(905, 356, 14, 17, -0.2, 0, TAU); c.ellipse(922, 356, 14, 17, 0.2, 0, TAU); c.fill(); flat(c);
      c.strokeStyle = '#6B4423'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(914, 341); c.quadraticCurveTo(915, 334, 918, 330); c.stroke();
      c.fillStyle = '#4E9A52'; c.beginPath(); c.ellipse(924, 333, 7, 3.5, -0.5, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; ell(c, 902, 349, 4, 6); c.fill();
    } },
    { name: 'keyboard', box: [374, 384, 262, 70], focus: [[470, 418], [560, 420]], draw(c) {
      soft(c, 10, 4, 0.28); rr(c, 380, 392, 250, 52, 7); c.fillStyle = lg(c, 0, 392, 0, 444, [0, '#F1EAD4'], [1, '#D3C9AC']); c.fill(); flat(c);
      for (let r = 0; r < 4; r++) for (let col = 0; col < 18; col++) {
        const x = 388 + col * 13 + (r % 2) * 3, y = 398 + r * 9.5;
        if (x > 612) continue;
        c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, y + 1.5, 11, 7.5);
        c.fillStyle = (r === 0 && col > 14) ? '#C9BFA4' : '#FAF6EA'; c.fillRect(x, y, 11, 7);
      }
      c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(450, 437, 110, 5.5); c.fillStyle = '#FAF6EA'; c.fillRect(450, 436, 110, 5);
    } },
    { name: 'mouse', box: [640, 392, 156, 72], focus: [[712, 428]], draw(c) {
      c.strokeStyle = '#BFB6A0'; c.lineWidth = 2; c.beginPath(); c.moveTo(712, 410); c.bezierCurveTo(712, 392, 650, 396, 620, 372); c.stroke();
      rr(c, 646, 404, 140, 52, 8); c.fillStyle = '#1F1F24'; c.fill();
      soft(c, 6, 3, 0.35); c.fillStyle = lg(c, 698, 0, 726, 0, [0, '#D9D0B8'], [0.5, '#F6F0DE'], [1, '#CFC5AA']); ell(c, 712, 430, 14, 19); c.fill(); flat(c);
      c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; c.beginPath(); c.moveTo(698, 424); c.lineTo(726, 424); c.moveTo(712, 411); c.lineTo(712, 424); c.stroke();
    } },
    { name: 'calculator', box: [116, 384, 178, 88], focus: [[180, 412], [230, 440]], draw(c, t) {
      c.save(); c.translate(205, 428); c.rotate(-0.08);
      soft(c, 10, 4, 0.3); rr(c, -80, -34, 160, 68, 8); c.fillStyle = lg(c, 0, -34, 0, 34, [0, '#F1EAD6'], [1, '#D2C8AD']); c.fill(); flat(c);
      rr(c, -68, -26, 86, 18, 3); c.fillStyle = '#A3B48E'; c.fill();
      c.fillStyle = '#26301F'; mono(c, 11, 600); c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillText((1280 + Math.floor(t * 2) * 7.25).toFixed(2), 14, -17);
      rr(c, 26, -26, 44, 14, 2); c.fillStyle = '#4A3B2E'; c.fill();
      for (let r = 0; r < 3; r++) for (let col = 0; col < 7; col++) {
        const x = -70 + col * 20, y = -2 + r * 11;
        c.fillStyle = col === 6 ? (r === 2 ? '#E8553D' : '#3A86FF') : col === 5 ? '#C9BFA4' : '#FAF6EA';
        rr(c, x, y, 16, 8, 2); c.fill();
      }
      c.restore();
    } },
    { name: 'tape', box: [36, 386, 92, 66], focus: [[80, 418]], draw(c) {
      soft(c, 8, 4, 0.3);
      c.fillStyle = lg(c, 0, 396, 0, 446, [0, '#8FDB86'], [1, '#3E9B45']);
      c.beginPath(); c.moveTo(46, 444); c.quadraticCurveTo(44, 404, 76, 398); c.quadraticCurveTo(116, 398, 118, 444); c.closePath(); c.fill(); flat(c);
      c.fillStyle = 'rgba(235,245,240,.85)'; ell(c, 78, 418, 15, 15); c.fill(); c.fillStyle = '#3E9B45'; ell(c, 78, 418, 6, 6); c.fill();
      c.fillStyle = '#C9CCD2'; c.fillRect(106, 404, 10, 4);
    } },
    { name: 'floppies', box: [-4, 452, 182, 104], focus: [[60, 496], [120, 492]], draw(c) {
      ['#3A86FF', '#E8553D', '#7BC950', '#F7B32B', '#5B3F8C'].forEach((col, i) => {
        c.save(); c.translate(52 + i * 18, 504); c.rotate(-0.42 + i * 0.16);
        soft(c, 6, 3, 0.3); rr(c, -28, -28, 56, 56, 3); c.fillStyle = col; c.fill(); flat(c);
        c.fillStyle = '#C9CCD2'; c.fillRect(-12, -28, 26, 16); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(4, -25, 6, 10);
        c.fillStyle = '#FFFFFF'; c.fillRect(-20, 2, 40, 22); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-16, 8, 26, 2.5); c.fillRect(-16, 14, 18, 2.5);
        c.restore();
      });
    } },
    { name: 'sticky-todo', box: [170, 290, 100, 84], focus: [[220, 328]], draw(c, t) {
      // stuck on the cubicle wall under the shelf
      c.save(); c.translate(220, 330); c.scale(0.52, 0.52); c.translate(-262, -480);
      const note = (x, y, w, r, top, bot) => {
        c.save(); c.translate(x, y); c.rotate(r);
        soft(c, 8, 4, 0.22); c.fillStyle = lg(c, 0, -w / 2, 0, w / 2, [0, top], [1, bot]); c.fillRect(-w / 2, -w / 2, w, w); flat(c);
        c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(-w / 2, -w / 2, w, 9);
        c.restore();
      };
      // the pad underneath, peeking out
      note(248, 488, 92, -0.16, '#8FD3F2', '#6BBDE3');
      note(284, 492, 84, 0.2, '#FFB3C7', '#F58DA9');
      // the to-do note on top
      c.save(); c.translate(262, 480); c.rotate(-0.05);
      soft(c, 10, 5, 0.25); c.fillStyle = lg(c, 0, -50, 0, 50, [0, '#FFF27A'], [1, '#F5D743']); c.fillRect(-50, -50, 100, 100); flat(c);
      c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(-50, -50, 100, 10);
      c.fillStyle = 'rgba(255,255,255,.6)'; c.save(); c.rotate(0.08); c.fillRect(-18, -58, 36, 14); c.restore();
      c.fillStyle = '#3A3226'; mono(c, 11, 700); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('TO DO', -40, -32);
      const rows = [['research', true], ['wireframe', true], ['test', false], ['ship', false]];
      rows.forEach(([label, done], i) => {
        const y = -14 + i * 18;
        c.strokeStyle = '#3A3226'; c.lineWidth = 1.6; c.strokeRect(-40, y - 5, 10, 10);
        if (done) { c.strokeStyle = '#E8553D'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-39, y); c.lineTo(-35, y + 4); c.lineTo(-28, y - 7); c.stroke(); }
        c.fillStyle = done ? 'rgba(58,50,38,.55)' : '#3A3226'; mono(c, 10, 600); c.fillText(label, -24, y);
        if (done) { c.strokeStyle = 'rgba(58,50,38,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-24, y); c.lineTo(-24 + label.length * 6, y); c.stroke(); }
      });
      c.restore();
      // stickers
      const pop = 1 + Math.sin(t * 2.2) * 0.04;
      // star
      c.save(); c.translate(318, 430); c.rotate(0.25); c.scale(pop, pop);
      soft(c, 4, 2, 0.22); c.fillStyle = '#FFFFFF'; c.beginPath();
      for (let i = 0; i < 10; i++) { const rad = i % 2 ? 9 : 20, an = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); }
      c.closePath(); c.fill(); flat(c);
      c.fillStyle = '#F2C14E'; c.beginPath();
      for (let i = 0; i < 10; i++) { const rad = i % 2 ? 7 : 16, an = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); }
      c.closePath(); c.fill(); c.restore();
      // smiley
      c.save(); c.translate(204, 530);
      soft(c, 4, 2, 0.22); c.fillStyle = '#FFFFFF'; ell(c, 0, 0, 17, 17); c.fill(); flat(c);
      c.fillStyle = '#4BB86A'; ell(c, 0, 0, 14, 14); c.fill();
      c.fillStyle = '#1F3A26'; ell(c, -5, -3, 2, 2.6); c.fill(); ell(c, 5, -3, 2, 2.6); c.fill();
      c.strokeStyle = '#1F3A26'; c.lineWidth = 2; c.beginPath(); c.arc(0, 1, 7, 0.3, Math.PI - 0.3); c.stroke();
      c.restore();
      // heart
      c.save(); c.translate(326, 534); c.rotate(-0.2);
      const heart = (sc) => { c.beginPath(); c.moveTo(0, 8 * sc); c.bezierCurveTo(-16 * sc, -2 * sc, -8 * sc, -14 * sc, 0, -6 * sc); c.bezierCurveTo(8 * sc, -14 * sc, 16 * sc, -2 * sc, 0, 8 * sc); };
      soft(c, 4, 2, 0.22); c.fillStyle = '#FFFFFF'; heart(1.25); c.fill(); flat(c);
      c.fillStyle = '#E8553D'; heart(1); c.fill();
      c.restore();
      c.restore();
    } },
    { name: 'hot-coffee', box: [196, 388, 130, 166], focus: [[256, 500], [258, 452]], draw(c, t) {
      // steam rising off a fresh, hot cup
      c.save(); c.lineCap = 'round'; c.lineWidth = 5;
      c.strokeStyle = lg(c, 0, 456, 0, 392, [0, 'rgba(120,108,96,.55)'], [1, 'rgba(120,108,96,0)']);
      for (let i = 0; i < 3; i++) {
        const x0 = 242 + i * 14; c.beginPath();
        for (let s2 = 0; s2 <= 12; s2++) { const u = s2 / 12, y = 456 - u * 66, x = x0 + Math.sin(u * 5.5 + t * 2.3 + i * 1.8) * 7 * u; s2 ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
      }
      c.restore();
      // saucer
      soft(c, 10, 5, 0.3); c.fillStyle = lg(c, 0, 528, 0, 548, [0, '#FBF8F1'], [1, '#D9D2C4']); ell(c, 256, 538, 58, 13); c.fill(); flat(c);
      c.fillStyle = 'rgba(0,0,0,.08)'; ell(c, 256, 536, 36, 7); c.fill();
      // handle
      c.strokeStyle = '#B8331F'; c.lineWidth = 10; c.beginPath(); c.arc(298, 494, 18, -1.25, 1.25); c.stroke();
      // body
      soft(c, 8, 4, 0.28);
      c.beginPath(); c.moveTo(222, 462); c.lineTo(290, 462); c.lineTo(286, 520); c.quadraticCurveTo(284, 534, 270, 534); c.lineTo(242, 534); c.quadraticCurveTo(228, 534, 226, 520); c.closePath();
      c.fillStyle = lg(c, 222, 0, 290, 0, [0, '#B8331F'], [0.35, '#F0704F'], [0.6, '#E8553D'], [1, '#A92E1C']); c.fill(); flat(c);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(234, 470, 5, 52);
      // rim and the coffee, with a little latte-art heart
      c.fillStyle = '#F7E7DD'; ell(c, 256, 462, 34, 9); c.fill();
      c.fillStyle = lg(c, 0, 456, 0, 468, [0, '#6B4429'], [1, '#4A2E1A']); ell(c, 256, 463, 30, 7); c.fill();
      c.fillStyle = 'rgba(245,225,200,.9)'; c.beginPath(); c.moveTo(256, 467); c.bezierCurveTo(246, 462, 248, 457, 253, 458); c.quadraticCurveTo(256, 459, 256, 461); c.quadraticCurveTo(256, 459, 259, 458); c.bezierCurveTo(264, 457, 266, 462, 256, 467); c.fill();
      c.fillStyle = 'rgba(255,255,255,.92)'; mono(c, 14, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('{ }', 256, 500);
    } },
    { name: 'ipod', box: [322, 456, 170, 100], focus: [[352, 500], [440, 520]], draw(c, t) {
      // earphone cable first, so the player sits on top of it
      c.strokeStyle = '#A9A9A2'; c.lineWidth = 3.2; c.lineCap = 'round';
      c.save(); soft(c, 3, 1, 0.25);
      c.beginPath(); c.moveTo(352, 540); c.bezierCurveTo(354, 556, 392, 556, 404, 536); c.bezierCurveTo(414, 518, 396, 502, 412, 492); c.bezierCurveTo(426, 484, 440, 500, 448, 506); c.stroke();
      // the Y split to two buds
      c.beginPath(); c.moveTo(448, 506); c.quadraticCurveTo(462, 506, 470, 486); c.stroke();
      c.beginPath(); c.moveTo(448, 506); c.quadraticCurveTo(466, 518, 478, 530); c.stroke();
      c.restore();
      const bud = (x, y, r) => {
        c.save(); c.translate(x, y); c.rotate(r);
        soft(c, 4, 2, 0.3); c.fillStyle = '#FFFFFF'; ell(c, 0, 0, 9, 8); c.fill(); flat(c);
        c.strokeStyle = '#8E8E87'; c.lineWidth = 1.6; ell(c, 0, 0, 9, 8); c.stroke();
        c.fillStyle = '#6E6E68'; ell(c, 0, 0, 5, 4.5); c.fill();
        c.fillStyle = '#A9A9A2'; c.fillRect(-2, 7, 4, 8);
        c.restore();
      };
      bud(472, 480, 0.4); bud(482, 536, -0.7);
      // the player itself
      soft(c, 8, 4, 0.28); rr(c, 330, 460, 46, 80, 7); c.fillStyle = lg(c, 330, 0, 376, 0, [0, '#E9E9E5'], [0.5, '#FFFFFF'], [1, '#DADAD4']); c.fill(); flat(c);
      c.strokeStyle = '#8E8E87'; c.lineWidth = 2; rr(c, 330, 460, 46, 80, 7); c.stroke();
      // screen with a now-playing bar
      rr(c, 335, 466, 36, 28, 2); c.fillStyle = lg(c, 0, 466, 0, 494, [0, '#BFD8EE'], [1, '#8FB4D8']); c.fill();
      c.fillStyle = '#2B3A55'; c.fillRect(339, 471, 20, 2); c.fillRect(339, 476, 14, 2);
      const prog = ((t || 0) * 0.05) % 1;
      c.fillStyle = 'rgba(43,58,85,.3)'; c.fillRect(339, 486, 28, 3); c.fillStyle = '#2B3A55'; c.fillRect(339, 486, 28 * prog, 3);
      // click wheel
      c.fillStyle = '#C6C6BF'; ell(c, 353, 518, 15, 15); c.fill(); c.strokeStyle = '#8E8E87'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = '#FFFFFF'; ell(c, 353, 518, 6, 6); c.fill();
      c.fillStyle = '#9A9A94'; mono(c, 4, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MENU', 353, 507);
      c.fillStyle = '#C24E3A'; ell(c, 353, 518, 2, 2); c.fill();
    } },
  ];
  // re-hang an item: scale it by s about (ax, ay) and move that point to (tx, ty)
  const place = (name, ax, ay, sc, tx, ty) => {
    const it = ITEMS.find((x) => x.name === name); if (!it) return;
    const f = ([x, y]) => [tx + (x - ax) * sc, ty + (y - ay) * sc];
    if (it.box) { const [x, y] = f(it.box); it.box = [x, y, it.box[2] * sc, it.box[3] * sc]; }
    it.focus = it.focus.map(f);
    const d = it.draw;
    it.anim = d.length > 1;
    it.draw = (c, t) => { c.translate(tx, ty); c.scale(sc, sc); c.translate(-ax, -ay); d(c, t); };
  };
  place('design-poster', 636, 104, 1, 714, 96);
  place('calendar', 818, 56, 0.8, 860, 62);

  // ---- floating composition: a handful of desk things, scaled up and drifting in a loose band ----
  // [name, scale, centre x, centre y] in the 1000 × 560 design space
  ITEMS.push({ name: 'laptop', box: [0, 0, 240, 191], focus: [[120, 95]], draw(c) {
    c.fillStyle = '#C6CAD1'; c.fillRect(20, 10, 160, 110); c.fillStyle = '#0E1320'; c.fillRect(30, 18, 140, 92);
    c.fillStyle = '#BFC3CA'; c.beginPath(); c.moveTo(20, 120); c.lineTo(180, 120); c.lineTo(230, 180); c.lineTo(0, 180); c.fill();
  } });
  ITEMS.find((x) => x.name === 'calculator').name = 'cat';
  const COMP = [
    ['lamp', 1.7, 190, 204], ['plant', 2.4, 380, 232], ['apple', 2.6, 566, 168], ['sticky-todo', 1.5, 744, 300],
    ['mug', 1.6, 884, 206], ['cat', 1.35, 140, 384], ['ipod', 1.5, 400, 440], ['laptop', 1.3, 646, 400],
  ];
  for (const [name, sc, cx, cy] of COMP) {
    const it = ITEMS.find((x) => x.name === name);
    if (!it) continue;
    const [bx, by, bw, bh] = it.box;
    place(name, bx + bw / 2, by + bh / 2, sc, cx, cy);
    it.inComp = true;
  }

  // ---- realistic 3D renders (made in Blender) replace the drawings of the floating props once loaded;
  // everything else — the ASCII, frames, hover reveal, chips — then works from the renders ----
  const steam = (c, x, y, w, t) => {
    c.save(); c.lineCap = 'round'; c.lineWidth = w * 0.08;
    c.strokeStyle = lg(c, 0, y, 0, y - w, [0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']);
    for (let i = 0; i < 3; i++) {
      const x0 = x + (i - 1) * w * 0.28; c.beginPath();
      for (let s2 = 0; s2 <= 12; s2++) {
        const u = s2 / 12, yy = y - u * w, xx = x0 + Math.sin(u * 5.5 + t * 2.3 + i * 1.8) * w * 0.1 * u;
        s2 ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.stroke();
    }
    c.restore();
  };
  const PROP_STEAM = { mug: [0.44, 0.08] };
  const PROP_FOCUS = { ipod: [[0.2, 0.42], [0.19, 0.3]] };   // fractions of the render   // cup centre / rim as fractions of the render
  // screen corners (TL, TR, BL, BR) as fractions of the render, measured from the Blender camera
  const PROP_SCREEN = { laptop: [[0.0561, 0.0827], [0.7113, 0.0491], [0.0901, 0.6040], [0.7343, 0.5328]] };
  const SW = 320, SH = 200;
  const screenCv = document.createElement('canvas'); screenCv.width = SW; screenCv.height = SH;
  // a design tool mid-session: layers, an artboard, a shape being drawn, a collaborator's cursor
  const UI = '"Inter Tight", system-ui, sans-serif';
  const sans = (g, size, weight = 500) => { g.font = `${weight} ${size}px ${UI}`; };
  const LAYERS = [['#', 'Home', 0], ['#', 'Nav', 1], ['T', 'Headline', 1], ['▭', 'Hero image', 1], ['▭', 'Card / project', 1], ['▭', 'Button', 1]];
  const cursorAt = (g, x, y, col, label) => {
    g.save(); g.translate(x, y);
    g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 10); g.lineTo(2.8, 7.4); g.lineTo(5, 11.5); g.lineTo(6.6, 10.7); g.lineTo(4.5, 6.8); g.lineTo(8, 6.8); g.closePath(); g.fill(); g.stroke();
    if (label) { sans(g, 6, 600); const w = g.measureText(label).width + 8; rr(g, 8, 10, w, 10, 3); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(label, 12, 15.5); }
    g.restore();
  };
  const lerp = (a, b, u) => a + (b - a) * Math.min(1, Math.max(0, u));
  const eio = (u) => { u = Math.min(1, Math.max(0, u)); return u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; };
  function paintScreen(t) {
    const g = screenCv.getContext('2d');
    const cyc = t % 9;
    g.textBaseline = 'middle'; g.textAlign = 'left';
    // canvas
    g.fillStyle = '#E8E8EA'; g.fillRect(0, 0, SW, SH);
    // top bar
    g.fillStyle = '#2C2C2E'; g.fillRect(0, 0, SW, 16);
    g.fillStyle = '#5B5B60'; [8, 20, 32].forEach((x) => g.fillRect(x, 5, 7, 6));
    g.fillStyle = '#D8D8DC'; sans(g, 6.5, 600); g.fillText('Portfolio  /  Home v3', 120, 8.5);
    ['#FF7EB6', '#5AC8FA'].forEach((col, i) => { g.fillStyle = col; ell(g, 252 + i * 9, 8, 4, 4); g.fill(); });
    rr(g, 272, 3.5, 40, 9, 2.5); g.fillStyle = '#0D99FF'; g.fill(); g.fillStyle = '#fff'; sans(g, 6, 700); g.fillText('Share', 283, 8.5);
    // layers panel
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 16, 66, SH - 16); g.fillStyle = '#E4E4E7'; g.fillRect(66, 16, 1, SH - 16);
    g.fillStyle = '#1C1C1E'; sans(g, 6.5, 700); g.fillText('Layers', 7, 25);
    const sel = cyc < 2 ? 4 : cyc < 5 ? 6 : 2;
    LAYERS.concat(cyc > 1.2 ? [['▭', 'Rectangle 7', 1]] : []).forEach(([ic, name, ind], i) => {
      const y = 36 + i * 11;
      if (i === sel) { g.fillStyle = '#DCEEFF'; g.fillRect(0, y - 5, 66, 10); }
      g.fillStyle = '#8E8E93'; sans(g, 6, 600); g.fillText(ic, 6 + ind * 6, y);
      g.fillStyle = '#2C2C2E'; sans(g, 6, 500); g.fillText(name, 13 + ind * 6, y);
    });
    // design panel
    g.fillStyle = '#FFFFFF'; g.fillRect(SW - 70, 16, 70, SH - 16); g.fillStyle = '#E4E4E7'; g.fillRect(SW - 71, 16, 1, SH - 16);
    g.fillStyle = '#1C1C1E'; sans(g, 6.5, 700); g.fillText('Design', SW - 63, 25);
    const drag = eio((cyc - 1.2) / 1.6);
    const rw = Math.round(lerp(0, 74, drag)), rh = Math.round(lerp(0, 44, drag));
    [['X', '112'], ['Y', '96'], ['W', String(rw || 320)], ['H', String(rh || 180)]].forEach(([k2, v], i) => {
      const x = SW - 63 + (i % 2) * 31, y = 37 + Math.floor(i / 2) * 13;
      rr(g, x, y - 5, 27, 10, 2); g.fillStyle = '#F2F2F4'; g.fill();
      g.fillStyle = '#8E8E93'; sans(g, 5.5, 600); g.fillText(k2, x + 3, y);
      g.fillStyle = '#2C2C2E'; g.fillText(v, x + 10, y);
    });
    g.fillStyle = '#1C1C1E'; sans(g, 6, 700); g.fillText('Fill', SW - 63, 70);
    const fillCol = cyc > 3 ? '#FF7A59' : '#D9D9D9';
    rr(g, SW - 63, 76, 9, 9, 2); g.fillStyle = fillCol; g.fill();
    g.fillStyle = '#2C2C2E'; sans(g, 6, 500); g.fillText(fillCol.slice(1), SW - 50, 80.5);
    g.fillStyle = '#1C1C1E'; sans(g, 6, 700); g.fillText('Effects', SW - 63, 98);
    g.fillStyle = '#EDEDF0'; [106, 117].forEach((y) => g.fillRect(SW - 63, y, 56, 6));
    ['#0D99FF', '#FFC93C', '#FF7EB6', '#2FA394'].forEach((col, i) => { rr(g, SW - 63 + i * 13, 136, 10, 10, 2); g.fillStyle = col; g.fill(); });
    // the artboard
    const AX = 92, AY = 32, AW = 136, AH = 156;
    g.fillStyle = '#8E8E93'; sans(g, 5.5, 600); g.fillText('Desktop — Home', AX, AY - 5);
    g.fillStyle = '#FFFFFF'; g.fillRect(AX, AY, AW, AH);
    g.fillStyle = '#1C1C1E'; g.fillRect(AX + 8, AY + 8, 22, 4);
    g.fillStyle = '#C7C7CC'; [0, 1, 2].forEach((i) => g.fillRect(AX + 78 + i * 17, AY + 9, 12, 2.5));
    // headline being typed by the collaborator
    const words = 'Make it feel effortless';
    const typed = cyc < 5 ? words.slice(0, 9) : words.slice(0, Math.min(words.length, 9 + Math.floor((cyc - 5) * 8)));
    g.fillStyle = '#1C1C1E'; sans(g, 10, 700); g.fillText(typed, AX + 8, AY + 30);
    if (cyc > 5 && Math.floor(t * 3) % 2) { g.fillRect(AX + 9 + g.measureText(typed).width, AY + 25, 1, 10); }
    g.fillStyle = '#AEAEB2'; [0, 1].forEach((i) => g.fillRect(AX + 8, AY + 42 + i * 6, 90 - i * 30, 2.5));
    rr(g, AX + 8, AY + 56, 30, 10, 5); g.fillStyle = '#1C1C1E'; g.fill();
    g.fillStyle = '#F2F2F4'; g.fillRect(AX + 8, AY + 74, AW - 16, 20);
    [0, 1, 2].forEach((i) => { g.fillStyle = ['#C9E4FF', '#FFE2B8', '#D8F2E4'][i]; rr(g, AX + 8 + i * 41, AY + 100, 38, 46, 3); g.fill(); });
    // drawing a new rectangle onto the artboard
    const RX = AX + 26, RY = AY + 104;
    if (cyc > 1.2 && cyc < 8.6) {
      if (cyc > 3) { g.fillStyle = '#FF7A59'; g.globalAlpha = eio((cyc - 3) / 0.4); rr(g, RX, RY, rw, rh, 4); g.fill(); g.globalAlpha = 1; }
      if (cyc < 5) {
        g.strokeStyle = '#0D99FF'; g.lineWidth = 1; g.strokeRect(RX + 0.5, RY + 0.5, rw, rh);
        if (drag > 0.95) [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([u, v]) => { g.fillStyle = '#fff'; g.fillRect(RX + u * rw - 1.5, RY + v * rh - 1.5, 4, 4); g.strokeRect(RX + u * rw - 1.5, RY + v * rh - 1.5, 4, 4); });
        rr(g, RX + rw / 2 - 16, RY + rh + 4, 32, 9, 2); g.fillStyle = '#0D99FF'; g.fill();
        g.fillStyle = '#fff'; sans(g, 5.5, 700); g.textAlign = 'center'; g.fillText(`${rw} × ${rh}`, RX + rw / 2, RY + rh + 8.5); g.textAlign = 'left';
      }
    }
    // cursors: mine draws the rectangle, a collaborator types the headline
    const mx = cyc < 1.2 ? lerp(200, RX, eio(cyc / 1.2)) : cyc < 2.8 ? RX + rw : lerp(RX + 74, 196, eio((cyc - 3.4) / 1.4));
    const my = cyc < 1.2 ? lerp(150, RY, eio(cyc / 1.2)) : cyc < 2.8 ? RY + rh : lerp(RY + 44, 120, eio((cyc - 3.4) / 1.4));
    cursorAt(g, mx, my, '#0D99FF');
    const ux = lerp(AX + 120, AX + 10 + Math.min(100, (cyc - 4.2) * 40), eio((cyc - 3.6) / 1.2)), uy = lerp(AY + 140, AY + 34, eio((cyc - 3.6) / 1.2));
    cursorAt(g, ux, uy, '#FF4FA3', 'Alyssa');
  }
  function drawScreen(c, x, y, w, h, q, t) {
    paintScreen(t);
    const P = q.map(([u, v]) => [x + u * w, y + v * h]);
    const [TL, TR, BL, BR] = P;
    // two affine triangles approximate the screen's perspective
    c.save(); c.beginPath(); c.moveTo(...TL); c.lineTo(...TR); c.lineTo(...BR); c.lineTo(...BL); c.closePath(); c.clip();
    c.save(); c.transform((BR[0] - BL[0]) / SW, (BR[1] - BL[1]) / SW, (BR[0] - TR[0]) / SH, (BR[1] - TR[1]) / SH, BL[0] + TR[0] - BR[0], BL[1] + TR[1] - BR[1]);
    c.drawImage(screenCv, 0, 0); c.restore();
    c.beginPath(); c.moveTo(...TL); c.lineTo(...TR); c.lineTo(...BL); c.closePath(); c.clip();
    c.transform((TR[0] - TL[0]) / SW, (TR[1] - TL[1]) / SW, (BL[0] - TL[0]) / SH, (BL[1] - TL[1]) / SH, TL[0], TL[1]);
    c.drawImage(screenCv, 0, 0);
    c.restore();
  }
  const propsReady = Promise.all(COMP.map(([name]) => new Promise((res) => {
    const it = ITEMS.find((x) => x.name === name);
    if (!it) return res();
    const img = new Image();
    img.onload = () => {
      // keep the prop's footprint, but match the render's proportions
      const [bx, by, bw, bh] = it.box, cx = bx + bw / 2, cy = by + bh / 2;
      const a = img.naturalWidth / img.naturalHeight, h = Math.sqrt((bw * bh) / a), w = h * a;
      it.box = [cx - w / 2, cy - h / 2, w, h];
      // where cut-outs centre on the object; the iPod's body sits on the left of its render (the rest is the cable)
      const fp = PROP_FOCUS[name];
      it.focus = fp ? fp.map(([u, v]) => [cx - w / 2 + u * w, cy - h / 2 + v * h]) : [[cx, cy], [cx, cy - h * 0.22]];
      const st = PROP_STEAM[name], scr = PROP_SCREEN[name];
      it.draw = (c, t) => {
        const [x, y, ww, hh] = it.box;
        c.drawImage(img, x, y, ww, hh);
        if (st) steam(c, x + ww * st[0], y + hh * st[1], ww * 0.32, t || 0);
        if (scr) drawScreen(c, x, y, ww, hh, scr, t || 0);
      };
      it.anim = !!(st || scr); it.sprite = null;
      res();
    };
    img.onerror = () => res();
    img.src = `assets/props/${name}.webp`;
  })));
  // soft drifting streaks that read as sparse ASCII clouds trailing around the objects
  ITEMS.splice(1, 0, { name: 'clouds', box: null, focus: [], draw(c, t) {
    t = t || 0;
    const count = Math.round(8 + 18 * Math.min(1, cloudAmt));
    for (let i = 0; i < count; i++) {
      const w = 110 + noise(i + 2) * 190, h = 10 + noise(i + 7) * 22;
      const x = ((noise(i + 11) * 1300 + t * (4 + noise(i) * 6)) % 1300) - 150;
      const y = 120 + noise(i + 21) * 330;
      c.fillStyle = `rgba(255,255,255,${(0.16 + noise(i + 31) * 0.14) * Math.min(1.6, cloudAmt + 0.2)})`;
      ell(c, x, y, w / 2, h / 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)';
      ell(c, x + w * 0.3, y - h * 0.6, w * 0.25, h * 0.4); c.fill();
    }
    // a high band of thin streaks so the strip under the nav isn't left empty (spans the full visible width)
    const L = -ox / k - 60, R = (W - ox) / k + 60, span = R - L;
    const band = Math.round(span / 130);
    for (let i = 0; i < band; i++) {
      const w = 90 + noise(i + 61) * 170, h = 5 + noise(i + 67) * 8;
      const x = L + ((noise(i + 71) * span + t * (3 + noise(i + 73) * 5)) % span);
      const y = 14 + noise(i + 79) * 96;
      c.fillStyle = `rgba(255,255,255,${(0.08 + noise(i + 83) * 0.06) * Math.min(1.2, cloudAmt + 0.4)})`;
      ell(c, x, y, w / 2, h / 2); c.fill();
    }
  } });


  // ---------- mixed media: white ASCII on electric blue, cut through by framed windows of the real
  // objects, with a few objects left fully real and glowing ----------
  const HEROES = [];
  ITEMS.forEach((it) => {
    it.media = it.name === 'clouds' ? 'ascii' : !it.inComp ? 'none' : HEROES.includes(it.name) ? 'hero' : 'ascii';
    it.anim ??= it.draw.length > 1;
  });
  const PAD = 60;
  let frames = [];                                   // [x, y, w, h] in design units, re-rolled on shuffle

  function pickFrames(r) {
    const pool = ITEMS.filter((it) => it.media === 'ascii' && it.box && it.box[2] > 60 && (it.vis ?? 1) > 0.6);
    const want = 2 + Math.floor(r() * 3);
    const out = [];
    for (const it of pool.map((p) => [p, r() + (recentShown.includes(p.name) ? 1 : 0)]).sort((x, y) => x[1] - y[1]).map(([p]) => p)) {
      if (out.length >= want) break;
      const [bx, by, bw, bh] = it.box;
      const fw = bw * (0.62 + r() * 0.36), fh = bh * (0.62 + r() * 0.36);
      const f = [bx + r() * (bw - fw), by + r() * (bh - fh), fw, fh];
      if (out.some(({ f: [x, y, w, h] }) => f[0] < x + w + 12 && f[0] + f[2] + 12 > x && f[1] < y + h + 12 && f[1] + f[3] + 12 > y)) continue;
      out.push({ f, it });
    }
    frames = out.map((o) => o.f);
    recentShown = [...out.map((o) => o.it.name), ...recentShown].slice(0, 5);   // remember what was just on screen
    return out;
  }
  let frameSet = [], frameStep = null, mediaLooping = false, recentShown = [];
  function rollFrames(step) {
    const now = performance.now();
    frameSet.forEach((e) => { e.die ||= now; });
    if (step === 'final') {
      // chapter 04: one calm window opens on the laptop — the finished design
      const lap = ITEMS.find((x) => x.name === 'laptop');
      if (lap?.box) {
        const [bx, by, bw, bh] = lap.box, f = [bx - 10, by - 10, bw + 20, bh + 20];
        frames = [f];
        frameSet.push({ f, label: 'v1-final', born: reduceMotion ? -1e9 : now + 160, die: 0, ph: 0.7 });
      }
    } else if (step != null) {
      pickFrames(rng(seed * 31 + step * 977 + shuffleCount * 7 + 13)).forEach(({ f, it }, j) => {
        frameSet.push({ f, label: it.name, born: reduceMotion ? -1e9 : now + 140 + j * 170, die: 0, ph: step * 1.7 + j * 2.3 });
      });
    }
    startMediaLoop();
  }
  function startMediaLoop() {
    if (mediaLooping || reduceMotion) { renderMedia(); return; }
    mediaLooping = true;
    requestAnimationFrame(mediaTick);
  }
  function mediaTick() {
    renderMedia();
    if (frameSet.length && skyOnScreen) requestAnimationFrame(mediaTick); else mediaLooping = false;
  }

  function heroSprite(it, dpr) {
    if (it.sprite && !it.anim) return it.sprite;
    const [bx, by, bw, bh] = it.box;
    const sc = k * dpr;
    const w = Math.ceil((bw + PAD * 2) * sc), h = Math.ceil((bh + PAD * 2) * sc);
    const out = it.sprite || (it.sprite = document.createElement('canvas'));
    out.width = w; out.height = h;
    const raw = it.raw || (it.raw = document.createElement('canvas'));
    raw.width = w; raw.height = h;
    const rc = raw.getContext('2d');
    rc.scale(sc, sc); rc.translate(PAD - bx, PAD - by);
    rc.save(); it.draw(rc, skyTime); rc.restore();
    const oc = out.getContext('2d');
    oc.shadowColor = 'rgba(20,20,40,.18)'; oc.shadowBlur = 18 * sc; oc.shadowOffsetY = 8 * sc;
    oc.drawImage(raw, 0, 0);
    return out;
  }

  function renderMedia(still = false) {
    const dpr = canvas.width / W;
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.clearRect(0, 0, mediaCanvas.width, mediaCanvas.height);
    if (photo) return;
    // framed windows: the real low-poly objects, opened like selections in a design tool
    mctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
    const now = performance.now();
    if (!still) frameSet = frameSet.filter((e) => !e.die || now - e.die < 460);
    const list = still ? frames.map((f) => ({ f, born: -1e9, die: 0, ph: 0, label: '' })) : frameSet;
    // smooth reveal: each window fades + grows open from its centre while the object inside settles from a
    // gentle zoom; leaving windows fade and sink. Handles and the label fade in last.
    const outE = (u) => 1 - (1 - u) ** 4, io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
    const cl = (u) => Math.min(1, Math.max(0, u));
    list.forEach((e) => {
      const tin = outE(cl((now - e.born) / 760));
      const tout = e.die ? io(cl((now - e.die) / 440)) : 0;
      const a = tin * (1 - tout);
      if (a <= 0.002) return;
      const [fx, fy, fw, fh] = e.f;
      const cx = fx + fw / 2, cy = fy + fh / 2;
      const s = 0.9 + 0.1 * tin - 0.05 * tout;                       // the whole window
      const open = 0.55 + 0.45 * tin;                                 // clip grows from the centre
      const w = fw * s * (0.7 + 0.3 * open), h = fh * s * open, x = cx - w / 2, y = cy - h / 2 + 6 * tout;
      mctx.save();
      mctx.globalAlpha = a;
      mctx.beginPath(); mctx.rect(x, y, w, h); mctx.clip();
      propBackdrop(mctx, x, y, w, h);
      const z = (1.16 - 0.16 * tin) * s, fl = still || reduceMotion ? 0 : Math.sin(now / 900 + e.ph) * 2.2;
      mctx.translate(cx, cy + fl + 6 * tout); mctx.scale(z, z); mctx.translate(-cx, -cy);
      for (const it of ITEMS) {
        if (it.media === 'none' || !it.box || it.name === 'clouds' || (it.vis ?? 1) <= 0.01) continue;
        const [bx, by, bw, bh] = it.box;
        if (bx > fx + fw || bx + bw < fx || by > fy + fh || by + bh < fy) continue;
        mctx.save(); mctx.filter = 'saturate(1.5) contrast(1.06) brightness(1.04)'; it.draw(mctx, skyTime); mctx.restore();   // livelier 3D colour
        propGlow(mctx, it.name, bx, by, bw, bh, skyTime);
      }
      mctx.restore();
      mctx.save();
      mctx.globalAlpha = a;
      mctx.strokeStyle = '#0D99FF'; mctx.lineWidth = 1.2 / k;
      mctx.strokeRect(x, y, w, h);
      const late = cl((tin - 0.55) / 0.45) * (1 - tout);              // handles + label arrive once it's open
      if (late > 0.01) {
        mctx.globalAlpha = late;
        const hs = 5 / k;
        mctx.fillStyle = '#fff';
        for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { mctx.fillRect(x + u * w - hs / 2, y + v * h - hs / 2, hs, hs); mctx.strokeRect(x + u * w - hs / 2, y + v * h - hs / 2, hs, hs); }
        if (e.label) {
          mctx.font = `600 ${10 / k}px "JetBrains Mono", monospace`; mctx.textBaseline = 'bottom';
          const txt = `${e.label}.3d`, tw = mctx.measureText(txt).width + 8 / k, ly = y - 3 / k + (1 - late) * 4 / k;
          mctx.fillStyle = '#0D99FF'; mctx.fillRect(x, ly - 11 / k, tw, 12 / k);
          mctx.fillStyle = '#fff'; mctx.fillText(txt, x + 4 / k, ly - 0.5 / k);
        }
      }
      mctx.restore();
    });
    mctx.globalAlpha = 1;
    // real objects: only heroes (none at the moment)
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const it of ITEMS) {
      const r = it.media === 'hero' ? 1 : 0;
      if (r <= 0.01) continue;
      const sp = heroSprite(it, dpr);
      const x = ((it.box[0] - PAD) * k + ox) * dpr, y = ((it.box[1] - PAD) * k + oy) * dpr;
      const sc = 1.1 - 0.1 * r, cx = x + sp.width / 2, cy = y + sp.height / 2;
      mctx.globalAlpha = r;
      mctx.drawImage(sp, cx - sp.width * sc / 2, cy - sp.height * sc / 2, sp.width * sc, sp.height * sc);
      mctx.globalAlpha = 1;
    }
    if (false) {
      const sp = heroSprite(litItem, dpr);
      const x = ((litItem.box[0] - PAD) * k + ox) * dpr, y = ((litItem.box[1] - PAD) * k + oy) * dpr;
      const pop = 1.06, cx = x + sp.width / 2, cy = y + sp.height / 2;
      mctx.drawImage(sp, cx - sp.width * pop / 2, cy - sp.height * pop / 2 - 4 * dpr, sp.width * pop, sp.height * pop);
    }
  }
  let litItem = null;

  // ---------- story: the banner plays out in four chapters as you scroll past it ----------
  // 01 noise → 02 research (props assemble out of the noise) → 03 ideas (framed glimpses, re-rolled as you scroll)
  // → 04 ship (the noise clears and a single window opens on the finished design)
  const STORY_ORDER = ['sticky-todo', 'cat', 'lamp', 'plant', 'ipod', 'mug', 'apple', 'laptop'];
  const ramp = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  let storyP = 1, cloudAmt = 0.35, lastRoll = -1e9, rollT = 0, shownStep = null;
  function applyStory(p, roll = true) {
    storyP = p;
    const q = Math.min(1, p / 0.75);                    // chapters 01–03 play over the first three quarters
    const fin = ramp((p - 0.77) / 0.12);                 // chapter 04
    STORY_ORDER.forEach((name, i) => {
      const it = ITEMS.find((x) => x.name === name);
      if (it) it.vis = ramp((q - 0.3 - i * 0.034) / 0.08);
    });
    cloudAmt = (1.25 - 0.9 * ramp((q - 0.2) / 0.45)) * (1 - 0.8 * fin);
    if (!roll) return;
    const step = p >= 0.76 ? 'final' : q < 0.62 ? null : Math.min(4, Math.floor((q - 0.62) / 0.075));   // 5 calm sets across chapter 03
    if (step !== frameStep) {
      frameStep = step;
      clearTimeout(rollT);
      if (step == null) { shownStep = null; rollFrames(null); return; }
      // swap only once the scroll has settled on a step (and never sooner than ~1s after the last swap),
      // so a fast flick shows one change instead of a run of near-identical ones
      const settle = () => {
        const wait = Math.max(260, 1000 - (performance.now() - lastRoll));
        rollT = setTimeout(() => {
          if (frameStep == null || frameStep === shownStep) return;
          lastRoll = performance.now(); shownStep = frameStep; rollFrames(frameStep);
        }, shownStep == null ? 0 : wait);
      };
      settle();
    }
  }

  function drawScene(c, t) {
    c.save(); c.translate(ox, oy); c.scale(k, k);
    for (const it of ITEMS) {
      if (it.media !== 'ascii') continue;
      const v = it.vis ?? 1;
      if (v <= 0.01) continue;
      c.save();
      if (v < 1) { c.globalAlpha = v; c.translate(0, (1 - v) * 26); }
      it.draw(c, t); c.restore();
    }
    c.restore();
  }

  function setupSky() {
    W = skyBox.clientWidth; H = skyBox.clientHeight;
    const ch = chipHeight();
    cellH = Math.max(8, Math.min(14, ch / 3.8));
    cellW = cellH * 0.62;

    // fit the design space to the height so nothing on the wall is cut off; the wall and desk simply
    // continue at the sides on wide screens. Narrow screens may crop up to ~40% of the width instead.
    k = Math.min(H / DH, W / (DW * (W <= 720 ? 0.5 : 0.6)));   // phones crop a little more so the scene fills more of the tall screen
    ox = (W - DW * k) / 2;
    oy = H - DH * k;
    // phones (portrait): the scene is much shorter than the stage. Instead of leaving the gap above it,
    // centre the scene in the space left over above the caption card (which sits at the bottom on phones).
    if (W <= 720 && oy > 0) {
      const CARD = 170;                       // room kept for the caption card + its bottom margin
      oy = Math.max(0, Math.min(oy, (oy - CARD) / 2));
    }
    const deskT = (oy + DESK * k) / H;
    GROUND = [[0, WALL_TOP], [deskT, WALL_BOT], [deskT + 0.0001, DESK_TOP], [1, DESK_BOT]];

    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    mediaCanvas.width = canvas.width; mediaCanvas.height = canvas.height;
    ITEMS.forEach((it) => { it.sprite = null; });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `500 ${cellH * 1.08}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

    // the scene is only sampled a few times per ASCII cell, so it's drawn at half resolution
    off = document.createElement('canvas');
    off.width = Math.ceil(W * Q); off.height = Math.ceil(H * Q);
    cellCache = null;
    octx = off.getContext('2d', { willReadFrequently: true });

    // static backdrop: wall + desk colours, a fabric-panel speckle and a faint laminate fleck (drawn once)
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = canvas.width; bgCanvas.height = canvas.height;
    const b = bgCanvas.getContext('2d');
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (photo) {
      b.fillStyle = '#141414'; b.fillRect(0, 0, W, H);
    } else {
      b.font = ctx.font; b.textAlign = 'center'; b.textBaseline = 'middle';
      const hash = (a, c) => { let h = (a * 374761393 + c * 668265263) ^ seed; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
      for (let row = 0, y = cellH / 2; y < H; row++, y += cellH) {
        const onDesk = y / H > deskT;
        for (let col = 0, x = cellW / 2; x < W; col++, x += cellW) {
          const h = hash(col, row);
          if (!onDesk) {
            if (h < 0.24) {
              b.fillStyle = h < 0.06 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.05)';
              b.fillText(h < 0.02 ? ':' : h < 0.12 ? '.' : "'", x, y);
            }
          } else if (h < 0.05) {
            b.fillStyle = 'rgba(255,255,255,.05)'; b.fillText('.', x, y);
          }
        }
      }
    }

    renderFrame();
    snapshot();
  }

  addEventListener('themechange', () => { if (!off) return; cellCache = null; renderFrame(); if (heroes.length) paintChips(); });
  function renderFrame() {
    octx.setTransform(Q, 0, 0, Q, 0, 0);
    if (photo) {
      octx.drawImage(photo, ...coverRect(photo));
    } else {
      paintGround(octx);
      drawScene(octx, skyTime);
    }
    lastPx = octx.getImageData(0, 0, off.width, off.height).data;

    // re-draw the scene as ASCII; after the first frame only cells that changed are repainted
    if (!cellCache) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bgCanvas, 0, 0);
      cellCache = [];
      drawGlyphs(ctx, cellCache);
    } else {
      drawGlyphs(ctx, cellCache);
    }
    renderMedia();
  }

  // the ASCII pass: one glyph per cell wherever the scene differs from the bare wall/desk.
  // With a cache, unchanged cells are skipped and changed ones get their backdrop restored first.
  // object colour -> a saturated, mid-dark version that reads on white (quantised so the cell cache stays small)
  const inkOf = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = Math.round(((h * 60 + 360) % 360) / 12) * 12;
    const l0 = (mx + mn) / 2, s0 = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0;
    // pushed toward full saturation and a brighter middle so the objects read bright and juicy
    const sat = s0 < 0.12 ? 0 : Math.min(100, Math.round(s0 * 120 / 10) * 10 + 40);
    const l = isDarkTheme()
      ? (sat ? Math.round(Math.min(72, Math.max(60, 54 + l0 * 20))) : Math.round(62 + l0 * 30))
      : (sat ? Math.round(Math.min(54, Math.max(42, 38 + l0 * 20))) : Math.round(18 + l0 * 30));
    return `hsla(${h},${sat}%,${l}%,`;
  };
  function drawGlyphs(ctx, cache, ink = null) {
    const dpr = canvas.width / W;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const px = lastPx, OW = off.width, OH = off.height;
    const fresh = cache && cache.length === 0;
    let rgb = [0, 0, 0];
    const at = (x, y) => {
      const i = (Math.min(OH - 1, Math.max(0, (y * Q) | 0)) * OW + Math.min(OW - 1, Math.max(0, (x * Q) | 0))) * 4;
      rgb[0] = px[i]; rgb[1] = px[i + 1]; rgb[2] = px[i + 2]; return rgb;
    };
    let idx = 0;
    for (let y = cellH / 2; y < H; y += cellH) {
      const bg = groundAt(y / H);
      for (let x = cellW / 2; x < W; x += cellW, idx++) {
        let n = 0, rs = 0, gs = 0, bs = 0, lum = 0;
        for (const [dx, dy] of OFFS) {
          const [R, G, B] = at(x + dx * cellW, y + dy * cellH);
          lum += (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
          if (photo || Math.abs(R - bg[0]) + Math.abs(G - bg[1]) + Math.abs(B - bg[2]) > 46) { n++; rs += R; gs += G; bs += B; }
        }
        let key = '', glyph = '', fill = '';
        if (n) {
          // glyph and brightness follow how light the object is there (and thin out at its edges),
          // so surfaces read as texture instead of solid blocks
          const light = (0.2126 * rs + 0.7152 * gs + 0.0722 * bs) / n / 255;
          const cover = n / OFFS.length;
          const cloud = bs / n - Math.max(rs, gs) / n > 100;          // translucent white over blue
          glyph = photo
            ? RAMP[Math.min(RAMP.length - 1, (lum / OFFS.length * RAMP.length) | 0)]
            : cloud ? TEX[1 + Math.min(3, Math.round(light * 6 * cover))]
            : TEX[Math.max(3, Math.min(TEX.length - 1, Math.round((0.45 + light * 0.6) * cover * (TEX.length - 1))))];
          const alpha = cloud ? Math.round((0.3 + 0.3 * light) * 20) / 20 : Math.round((0.62 + 0.18 * cover + 0.2 * light) * 20) / 20;
          fill = ink ? `rgba(${ink},${alpha})` : cloud ? `hsla(228,${isDarkTheme() ? '90%,74%' : '85%,62%'},${Math.min(1, alpha + 0.15)})` : inkOf(rs / n, gs / n, bs / n) + `${Math.min(1, alpha + 0.15)})`;
          key = glyph + fill;
        }
        if (cache) {
          if (cache[idx] === key) continue;
          if (!fresh) {
            const x0 = Math.floor((x - cellW / 2) * dpr), y0 = Math.floor((y - cellH / 2) * dpr);
            const x1 = Math.ceil((x + cellW / 2) * dpr), y1 = Math.ceil((y + cellH / 2) * dpr);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
            ctx.drawImage(bgCanvas, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
          cache[idx] = key;
        }
        if (!n) continue;
        ctx.fillStyle = fill;
        ctx.fillText(glyph, x, y);
      }
    }
  }

  function coverRect(img) {
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    return [(W - w) / 2, (H - h) / 2, w, h];
  }

  // freeze the current frame: cut-outs land on objects on the desk, headline chips show that moment
  function snapshot() {
    heroes = ITEMS.filter((it) => it.media === 'ascii').flatMap((it) => it.focus.map(([x, y]) => [(x * k + ox) / W, (y * k + oy) / H, it]));
    placeHoles(rng(seed + 1 + shuffleCount));
    paintChips();
  }
  // re-draw the headline chips (and their hover pop-ups) from the current theme's inks, keeping their spots
  function paintChips() {
    const keepP = storyP;
    if (!photo) {
      applyStory(0.7, false);
      octx.setTransform(Q, 0, 0, Q, 0, 0); paintGround(octx); drawScene(octx, skyTime);
      lastPx = octx.getImageData(0, 0, off.width, off.height).data;
    }
    // chips show only the glyphs, no wall/desk colour behind them
    if (!chipCanvas) chipCanvas = document.createElement('canvas');
    chipCanvas.width = canvas.width; chipCanvas.height = canvas.height;
    const cc = chipCanvas.getContext('2d');
    cc.font = ctx.font; cc.textAlign = 'center'; cc.textBaseline = 'middle';
    if (photo) cc.drawImage(canvas, 0, 0); else { drawGlyphs(cc, null); }   // chips are pure ASCII: no frames or 3D
    if (!photo) { applyStory(keepP, false); cellCache = null; renderFrame(); }
    // encode off the main thread; holes move now, chip images swap in when the blob is ready
    layoutHoles();
    const ticket = ++snapTicket;
    chipCanvas.toBlob((blob) => {
      if (!blob || ticket !== snapTicket) return;
      if (skyURL.startsWith('blob:')) URL.revokeObjectURL(skyURL);
      skyURL = URL.createObjectURL(blob);
      layoutHoles();
    }, 'image/webp', 0.9);
  }
  let snapTicket = 0;
  const drawSky = setupSky;

  // centre each cut-out on one of the objects, without overlapping the others
  function placeHoles(r) {
    const ch = chipHeight();
    const placed = [];
    const order = heroes.map((h) => [h, r()]).sort((a, b) => a[1] - b[1]).map(([h]) => h);
    // headline chips: the chip that would show the apple shows the mug instead (the other chips stay as they were)
    const mugAt = heroes.find((h) => h[2].name === 'mug');
    holeItems = [];
    holes = aspects.map((a, i) => {
      const hw = ch * a, hh = ch;
      let spot = null;
      for (const [hx, hy, it] of order) {
        if (holeItems.includes(it)) continue;                 // one cut-out per object
        const jx = (r() - 0.5) * hw * 0.25, jy = (r() - 0.5) * hh * 0.2;
        const x = hx * W - hw / 2 + jx;
        const y = hy * H - hh / 2 + jy;
        if (x < 8 || y < 8 || x + hw > W - 8 || y + hh > H - 8) continue;
        if (placed.some(([px, py, pw, ph]) => x < px + pw + 28 && x + hw + 28 > px && y < py + ph + 28 && y + hh + 28 > py)) continue;
        if (it.name === 'apple' && mugAt && !holeItems.includes(mugAt[2])) {
          const mx = Math.min(Math.max(8, mugAt[0] * W - hw / 2 + jx), W - hw - 8), my = Math.min(Math.max(8, mugAt[1] * H - hh / 2 + jy), H - hh - 8);
          spot = [mx, my]; holeItems[i] = mugAt[2]; break;
        }
        spot = [x, y]; holeItems[i] = it; break;
      }
      if (!spot) {
        const [fx, fy] = photo ? photoSpots[i] : [0.05 + r() * 0.85, 0.08 + r() * 0.8];
        spot = [Math.min(fx * W, W - hw - 8), Math.min(fy * H, H - hh - 8)];
      }
      placed.push([spot[0], spot[1], hw, hh]);
      return [spot[0] / W, spot[1] / H, hw / W, hh / H];
    });
  }

  // hover pop-up: the real (non-ASCII) object the chip was cut from, drawn large
  function drawBloom(chip, i) {
    let cv = chip.querySelector('.chip-bloom');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'chip-bloom'; chip.append(cv); }
    const em = parseFloat(getComputedStyle(chip).fontSize) || 40;      // canvas is 3em square in CSS (5em after dark)
    const box = isDarkTheme() ? 5 : 3;                                 // dark: a bigger canvas so the glow isn't cut off
    const S = Math.round(em * box * Math.min(devicePixelRatio || 1, 2));
    cv.width = cv.height = S;
    const it = holeItems[i] || ITEMS.find((x) => x.name === 'mug');
    const c = cv.getContext('2d');
    const [bx, by, bw, bh] = it.box;
    const s = (S * 0.86 * 3 / box) / Math.max(bw, bh);               // same object size either way
    c.clearRect(0, 0, S, S);
    c.save(); c.translate(S / 2, S / 2); c.scale(s, s); c.translate(-(bx + bw / 2), -(by + bh / 2));
    c.save(); c.filter = 'saturate(1.6) contrast(1.08) brightness(1.05)'; it.draw(c, skyTime); c.restore();   // livelier 3D colour, same as the story frames
    propGlow(c, it.name, bx, by, bw, bh, skyTime);
    c.restore();
  }

  function layoutHoles() {
    holes.forEach(([x, y, w, h], i) => {
      const el = holeEls[i];
      el.style.width = w * W + 'px'; el.style.height = h * H + 'px';
      el.style.transform = `translate(${x * W}px, ${y * H}px)`;
      const chip = chips[i];
      if (!chip) return;
      const s = chip.offsetHeight / (h * H);      // sky px -> chip px (≈1)
      chip.style.width = (w * W * s) + 'px';
      chip.style.backgroundImage = `url(${skyURL})`;
      chip.style.backgroundSize = `${W * s}px ${H * s}px`;
      chip.style.backgroundPosition = `${-x * W * s}px ${-y * H * s}px`;
      drawBloom(chip, i);
    });
  }

  function shuffleHoles() {
    shuffleCount++;
    snapshot();
    if (frameStep != null) rollFrames(frameStep);
  }

  // flight loop: ~12fps, only while the sky is on screen and the tab is visible
  let flying = false, lastTick = 0, skyOnScreen = false;
  function flyTick(now) {
    if (!flying) return;
    if (now - lastTick >= 1000 / FPS) {
      skyTime += Math.min(0.25, (now - (lastTick || now)) / 1000);
      lastTick = now;
      renderFrame();
    }
    requestAnimationFrame(flyTick);
  }
  function updateFlight() {
    const should = !reduceMotion && !photo && skyOnScreen && document.visibilityState === 'visible';
    if (should && !flying) { flying = true; lastTick = 0; requestAnimationFrame(flyTick); }
    if (!should) flying = false;
  }
  new IntersectionObserver(([e]) => { skyOnScreen = e.isIntersecting; updateFlight(); if (skyOnScreen && frameSet.length) startMediaLoop(); }).observe(skyBox);
  document.addEventListener('visibilitychange', updateFlight);

  // link chips <-> holes on hover/focus
  // pointing at a chip or at an object in the picture lights both, and shows the object for real
  const setLit = (it) => {
    if (it === litItem) return;
    const prev = holeItems.indexOf(litItem), next = holeItems.indexOf(it);
    if (prev >= 0) chips[prev]?.classList.remove('is-lit');
    if (next >= 0) chips[next]?.classList.add('is-lit');
    litItem = it;
  };
  const light = (i, on) => setLit(on ? holeItems[i] || null : null);
  const itemAt = (e) => {
    const r = skyBox.getBoundingClientRect();
    const x = (e.clientX - r.left - ox) / k, y = (e.clientY - r.top - oy) / k;
    for (let j = ITEMS.length - 1; j >= 0; j--) {
      const it = ITEMS[j];
      if (!it.box || it.media !== 'ascii') continue;
      const [bx, by, bw, bh] = it.box;
      if ((it.vis ?? 1) < 0.5) continue;
      if (x > bx + 6 && x < bx + bw - 6 && y > by + 6 && y < by + bh - 6) return it;
    }
    return null;
  };
  chips.forEach((c, i) => { c.addEventListener('mouseenter', () => light(i, true)); c.addEventListener('mouseleave', () => light(i, false)); });
  // bloom pop + tilt run on a spring (JS), so pointer moves never restart a CSS transition
  if (!reduceMotion) {
    const st = chips.map(() => ({ p: 0, v: 0, rx: 0, ry: 0, trx: 0, try: 0 }));
    let raf = 0, last = 0;
    const step = (now) => {
      const dt = Math.min(0.033, (now - (last || now)) / 1000 || 0.016); last = now;
      let busy = false;
      chips.forEach((c, i) => {
        const s = st[i], cv = c.querySelector('.chip-bloom');
        if (!cv) return;
        const tp = c.classList.contains('is-lit') ? 1 : 0;
        s.v += ((tp - s.p) * 170 - s.v * 21) * dt; s.p += s.v * dt;           // gentle overshoot
        const f = 1 - Math.exp(-dt * 10);
        s.rx += (s.trx * tp - s.rx) * f; s.ry += (s.try * tp - s.ry) * f;     // eased tilt
        if (Math.abs(tp - s.p) > 0.001 || Math.abs(s.v) > 0.001 || Math.abs(s.rx - s.trx * tp) > 0.05 || Math.abs(s.ry - s.try * tp) > 0.05) busy = true;
        else { s.p = tp; s.v = 0; }
        const p = s.p;
        cv.style.opacity = Math.max(0, Math.min(1, p * 2.2)).toFixed(3);
        cv.style.transform = `perspective(240px) translateY(${(0.2 - 0.75 * p).toFixed(3)}em) scale(${(0.25 + 0.75 * p).toFixed(3)}) rotateX(${(18 * p + s.rx).toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
      });
      raf = busy ? requestAnimationFrame(step) : 0;
      if (!busy) last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
    new MutationObserver(kick).observe($('.hero-line') || document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    chips.forEach((c, i) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        st[i].try = Math.max(-1, Math.min(1, dx)) * 22; st[i].trx = -Math.max(-1, Math.min(1, dy)) * 22;
        kick();
      });
      c.addEventListener('pointerleave', () => { st[i].trx = st[i].try = 0; kick(); });
    });
  }

  $('#shuffle')?.addEventListener('click', shuffleHoles);

  // ---- scroll-driven story: the banner pins while its chapters play ----
  const skySection = skyBox.closest('.sky');
  const chapters = $$('.story-ch', skySection), dots = $$('.story-dots i', skySection);
  const storyOn = !reduceMotion && !skySection.dataset.src;
  skySection.classList.toggle('is-story', storyOn);
  const setNavH = () => document.documentElement.style.setProperty('--nav-h', ($('.nav')?.offsetHeight || 0) + 'px');
  setNavH(); addEventListener('resize', setNavH);
  const readStory = () => {
    if (!storyOn) return 1;
    const r = skySection.getBoundingClientRect(), stage = $('.sky-stage', skySection);
    const navH = $('.nav')?.offsetHeight || 0;
    const span = r.height - stage.offsetHeight;
    return span > 0 ? Math.min(1, Math.max(0, (navH - r.top) / span)) : 1;
  };
  const showChapter = (p) => {
    const ch = Math.min(chapters.length - 1, Math.floor(p * chapters.length * 0.999));
    chapters.forEach((el, i) => el.classList.toggle('is-on', i === ch));
    dots.forEach((el, i) => el.classList.toggle('is-on', i === ch));
    skySection.classList.toggle('is-started', p > 0.02);
  };
  let storyQueued = false;
  const onStoryScroll = () => {
    if (storyQueued) return;
    storyQueued = true;
    requestAnimationFrame(() => {
      storyQueued = false;
      const p = readStory();
      showChapter(p);
      if (Math.abs(p - storyP) < 0.0005 || !W) return;
      applyStory(p);
      renderFrame();
    });
  };
  applyStory(readStory()); showChapter(storyP);
  if (storyOn) addEventListener('scroll', onStoryScroll, { passive: true });

  const photoSrc = skyBox.closest('.sky').dataset.src;
  if (photoSrc) {
    photo = new Image();
    photo.onload = drawSky;
    photo.onerror = () => { photo = null; drawSky(); };
    photo.src = photoSrc;
  } else {
    drawSky();
  }
  addEventListener('resize', debounce(() => {
    if (skyBox.clientWidth !== W || skyBox.clientHeight !== H) drawSky(); else layoutHoles();
  }));
  document.fonts?.ready.then(drawSky);
  propsReady.then(drawSky);

  /* ---------- reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('.reveal').forEach((el, i) => { el.style.setProperty('--d', (i % 2) * 80 + 'ms'); revealObserver.observe(el); });

  /* ---------- custom cursor ---------- */
  if (!reduceMotion && matchMedia('(pointer: fine)').matches) {
    const cur = $('.cursor');
    const label = $('.cursor-label', cur);
    let x = -100, y = -100, cx = x, cy = y;
    let looping = false;
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      if (Math.abs(x - cx) < 0.1 && Math.abs(y - cy) < 0.1) { cx = x; cy = y; looping = false; }
      cur.style.transform = `translate(${cx}px, ${cy}px)`;
      if (looping) requestAnimationFrame(loop);
    };
    addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY; cur.classList.add('is-on');
      if (!looping) { looping = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => { const text = el.closest('.piece') && !matchMedia('(min-width: 860px)').matches ? 'view case' : el.dataset.cursor;
        label.textContent = `{ ${text} }`; cur.classList.add('has-label'); });
      el.addEventListener('mouseleave', () => cur.classList.remove('has-label'));
    });
  }
})();

/* ---------- TMONG card: the logo layer breathes only while the card is on screen ---------- */
(() => {
  const host = document.querySelector('.tmong-art');
  if (!host) return;
  new IntersectionObserver(([e]) => host.classList.toggle('is-visible', e.isIntersecting)).observe(host);
})();

/* ---------- work collage: drag projects around (wide screens) ---------- */
(() => {
  const collage = document.getElementById('collage');
  if (!collage) return;
  const pieces = [...collage.querySelectorAll('.piece')];
  const wide = () => matchMedia('(min-width: 860px)').matches;
  const num = (el, k) => parseFloat(el.style.getPropertyValue(k));
  let z = pieces.length + 1;
  const toFront = (p) => p.style.setProperty('--z', ++z);
  const setPos = (p, x, y) => {
    const w = num(p, '--w');
    p.style.setProperty('--x', Math.max(-w * 0.3, Math.min(100 - w * 0.7, x)).toFixed(2));
    p.style.setProperty('--y', Math.max(-4, Math.min(88, y)).toFixed(2));
  };

  pieces.forEach((p) => {
    const link = p.querySelector('.card');
    let drag = null, justDragged = false;

    p.addEventListener('pointerdown', (e) => {
      if (!wide() || e.button !== 0) return;
      const r = collage.getBoundingClientRect();
      drag = { px: e.clientX, py: e.clientY, x: num(p, '--x'), y: num(p, '--y'), w: r.width, h: r.height, moved: false, id: e.pointerId };
      toFront(p);
    });
    p.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 5) return;        // small wiggle = still a click
        drag.moved = true;
        p.setPointerCapture(drag.id);
        p.classList.add('is-dragging');
      }
      setPos(p, drag.x + (dx / drag.w) * 100, drag.y + (dy / drag.h) * 100);
    });
    const end = () => {
      if (drag?.moved) { justDragged = true; setTimeout(() => { justDragged = false; }, 0); }
      drag = null; p.classList.remove('is-dragging');
    };
    p.addEventListener('pointerup', end);
    p.addEventListener('pointercancel', end);
    // a drag shouldn't also open the project
    link.addEventListener('click', (e) => { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    link.addEventListener('dragstart', (e) => e.preventDefault());

    // keyboard alternative: arrow keys nudge the focused project
    link.addEventListener('keydown', (e) => {
      if (!wide()) return;
      const step = e.shiftKey ? 5 : 1;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!d) return;
      e.preventDefault();
      toFront(p);
      setPos(p, num(p, '--x') + d[0], num(p, '--y') + d[1]);
    });
    link.addEventListener('focus', () => toFront(p));
  });

  // tidy up: a fresh loose scatter (own sizes, slight tilts) where no card touches another
  const arOf = (p) => {
    const v = p.querySelector('.card-media')?.style.getPropertyValue('--ar') || '4/3';
    const [a, b] = v.split('/').map(Number); return b ? a / b : a || 4 / 3;
  };
  const baseW = pieces.map((p) => num(p, '--w'));
  const tidy = () => {
    const W = collage.clientWidth, H = collage.clientHeight;
    const gap = Math.max(18, W * 0.02);                            // breathing room between cards, px
    const sizes = pieces.map((p, i) => { const w = (baseW[i] / 100) * W; return [w, w / arOf(p)]; });
    const fits = (x, y, w, h, placed) => placed.every(([px, py, pw, ph]) =>
      x + w + gap <= px || px + pw + gap <= x || y + h + gap <= py || py + ph + gap <= y);
    for (let scale = 1; scale > 0.6; scale -= 0.05) {               // shrink a touch if a layout can't be found
      const placed = [];
      const ok = pieces.every((p, i) => {
        const w = sizes[i][0] * scale, h = sizes[i][1] * scale;
        let best = null, bestD = -1;
        for (let t = 0; t < 400; t++) {                             // best of many random spots: spread out, never overlapping
          const x = W * 0.02 + Math.random() * (W * 0.96 - w), y = H * 0.03 + Math.random() * (H * 0.92 - h);
          if (!fits(x, y, w, h, placed)) continue;
          const cx = x + w / 2, cy = y + h / 2;
          const d = placed.length ? Math.min(...placed.map(([px, py, pw, ph]) => Math.hypot(cx - px - pw / 2, (cy - py - ph / 2) * 1.3))) : Math.random();
          if (d > bestD) { bestD = d; best = [x, y, w, h]; }
          if (t > 60 && best) break;
        }
        if (!best) return false;
        placed.push(best); return true;
      });
      if (!ok) continue;
      pieces.forEach((p, i) => {
        const [x, y, w] = placed[i];
        p.style.setProperty('--w', ((w / W) * 100).toFixed(2));
        p.style.setProperty('--x', ((x / W) * 100).toFixed(2));
        p.style.setProperty('--y', ((y / H) * 100).toFixed(2));
        p.style.rotate = `${((Math.random() * 2 - 1) * 2.5).toFixed(2)}deg`;   // small tilt; the gap absorbs it
      });
      return;
    }
  };
  document.getElementById('work-reset')?.addEventListener('click', () => {
    collage.classList.add('is-settling', 'is-tidy');                // is-tidy: the scroll pile lets go for good
    tidy();
    pieces.forEach((p) => ['--z', '--px', '--py', '--pr', '--ps'].forEach((v) => p.style.removeProperty(v)));
    z = pieces.length + 1;
    setTimeout(() => collage.classList.remove('is-settling'), 750);
  });
})();

/* ---------- hover panel: the project's image redrawn as faint ASCII art ---------- */
(() => {
  const RAMP = ' .:-=+*#%@';                    // light -> dark
  const medias = [...document.querySelectorAll('.card-media')].filter((m) => m.querySelector('[data-svg], img'));
  const cache = new Map();
  const load = (src) => {
    if (!cache.has(src)) cache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }));
    return cache.get(src);
  };

  async function render(media) {
    const title = media.querySelector('.card-title');
    const src = media.querySelector('[data-svg]')?.dataset.svg || media.querySelector('img')?.getAttribute('src');
    if (!title || !src) return;
    let canvas = title.querySelector('.card-ascii');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'card-ascii'; canvas.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.className = 'card-title-text';
      while (title.firstChild) text.appendChild(title.firstChild);
      title.append(canvas, text);
    }
    let img;
    try { img = await load(src); } catch { return; }
    const W = media.clientWidth, H = media.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);

    // sample the cover-fitted image on a character grid
    const cellH = Math.max(8, Math.min(13, W / 34)), cellW = cellH * 0.6;
    const cols = Math.ceil(W / cellW), rows = Math.ceil(H / cellH);
    const off = document.createElement('canvas'); off.width = cols; off.height = rows;
    const o = off.getContext('2d', { willReadFrequently: true });
    const sw = img.naturalWidth, sh = img.naturalHeight;
    const scale = Math.max(W / sw, H / sh);
    o.drawImage(img, (W - sw * scale) / 2 / cellW, (H - sh * scale) / 2 / cellH, (sw * scale) / cellW, (sh * scale) / cellH);
    const px = o.getImageData(0, 0, cols, rows).data;

    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    c.font = `500 ${cellH * 1.05}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = getComputedStyle(title).color;
    // stretch the contrast so the picture reads even on low-contrast images
    const lums = new Float32Array(cols * rows);
    let lo = 1, hi = 0;
    for (let n = 0; n < lums.length; n++) {
      const i = n * 4;
      const l = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
      lums[n] = l; if (l < lo) lo = l; if (l > hi) hi = l;
    }
    const span = Math.max(0.05, hi - lo);
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const t = Math.pow(Math.min(1, Math.max(0, (lums[r * cols + k] - lo) / span)), 1.25);
        const ch = RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor((1 - t) * RAMP.length)))];
        if (ch !== ' ') c.fillText(ch, k * cellW + cellW / 2, r * cellH + cellH / 2);
      }
    }
  }

  const ro = new ResizeObserver((entries) => entries.forEach((e) => render(e.target)));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    render(e.target);
    ro.observe(e.target);
  }), { rootMargin: '300px 0px' });
  medias.forEach((m) => io.observe(m));
  document.fonts?.ready.then(() => medias.forEach((m) => m.querySelector('.card-ascii') && render(m)));
})();

/* ---------- work collage: cards start in a pile, then scatter as you scroll ---------- */
(() => {
  const collage = document.getElementById('collage');
  if (!collage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pieces = [...collage.querySelectorAll('.piece')];
  const wide = () => matchMedia('(min-width: 860px)').matches;
  // how each card sits in the pile: tilt (deg) and a small nudge (px) so it reads as a messy stack
  const pile = [[-7, -14, 8], [5, 12, -10], [-2, -6, 12], [8, 16, 6], [-5, -10, -8], [3, 6, -4]];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let target = 0, current = 0, running = false, near = false;

  function measure() {
    const r = collage.getBoundingClientRect();
    const vh = innerHeight;
    // 0 when the collage top is 60% down the screen, 1 after scrolling another 75% of a screen
    target = clamp((vh * 0.6 - r.top) / (vh * 0.75), 0, 1);
    return r;
  }

  function apply(r) {
    const W = collage.clientWidth, H = collage.clientHeight;
    // the pile sits in the middle of whatever part of the collage is on screen
    const cx = W / 2;
    const cy = clamp(innerHeight / 2 - r.top, H * 0.22, H * 0.78);
    const n = pieces.length;
    pieces.forEach((p, i) => {
      // stagger: each card starts leaving the pile a little after the previous one
      const local = clamp((current - (i / n) * 0.35) / 0.65, 0, 1);
      const e = ease(local), k = 1 - e;
      const [rot, jx, jy] = pile[i % pile.length];
      const pcx = p.offsetLeft + p.offsetWidth / 2, pcy = p.offsetTop + p.offsetHeight / 2;
      p.style.setProperty('--px', `${((cx + jx) - pcx) * k}px`);
      p.style.setProperty('--py', `${((cy + jy) - pcy) * k}px`);
      p.style.setProperty('--pr', `${rot * k}deg`);
      p.style.setProperty('--ps', `${0.86 + 0.14 * e}`);
    });
  }

  function reset() { pieces.forEach((p) => ['--px', '--py', '--pr', '--ps'].forEach((v) => p.style.removeProperty(v))); }

  function frame() {
    if (!wide() || collage.classList.contains('is-tidy')) { running = false; collage.classList.remove('is-piling'); reset(); return; }
    const r = measure();
    current += (target - current) * 0.1;          // smoothing
    if (Math.abs(target - current) < 0.0005) current = target;
    apply(r);
    if (current !== target) requestAnimationFrame(frame);
    else { running = false; collage.classList.remove('is-piling'); }
  }
  function kick() {
    if (running || !wide()) return;
    running = true; collage.classList.add('is-piling');
    requestAnimationFrame(frame);
  }

  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) kick(); }, { rootMargin: '20% 0px' }).observe(collage);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { if (!wide()) reset(); else kick(); });

  // start piled if the collage hasn't been reached yet
  if (wide()) { measure(); current = target; apply(collage.getBoundingClientRect()); }
})();

// ---------- tiny ASCII birds drifting behind "selected work" ----------
(() => {
  const canvas = document.querySelector('.work-birds');
  if (!canvas) return;
  const section = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FRAMES = ['\\v/', '-v-', '_v_', '-v-'];   // bird: wings up → level → down → level
  const WINGS = ['}i{', ')i(', '|i|', ')i('];    // butterfly: open → half → closed → half
  let W = 0, H = 0, birds = [], running = false, onScreen = false, last = 0;

  // ---- a bee: drawn in its own little canvas that flies over the cards, leaving a dotted trail behind them ----
  const bee = document.createElement('canvas');
  bee.className = 'work-bee'; bee.setAttribute('aria-hidden', 'true');
  section.appendChild(bee);
  const bctx = bee.getContext('2d');
  const BW = 124, BH = 52;
  const bdpr = Math.min(devicePixelRatio || 1, 2);
  bee.width = BW * bdpr; bee.height = BH * bdpr;
  let trail = [], beeX = 0, beeY = 0, face = 1;
  const beePath = (t) => [
    W * (0.5 + 0.42 * Math.sin(t * 0.11) + 0.04 * Math.sin(t * 0.53)) + 26 * Math.sin(t * 1.7),
    H * (0.42 + 0.36 * Math.sin(t * 0.083 + 1.2)) + 30 * Math.sin(t * 1.1) + 10 * Math.sin(t * 3.3),
  ];
  // ASCII dragonfly, facing right; mirrored when it flies left, tilted along its flight
  const DF_UP = ['        \\\\ \\\\ ', '        == == ', '        -- -- ', '        == == '];
  const DF_BODY = '---------={#}@';
  const DF_DOWN = ['        // // ', '        == == ', '        -- -- ', '        == == '];
  const MIRROR = { '>': '<', '<': '>', '(': ')', ')': '(', '{': '}', '}': '{', '\\': '/', '/': '\\' };
  const flipRow = (r) => [...r].reverse().map((ch) => MIRROR[ch] || ch).join('');
  const DF_LIGHT = { '-': '#1C9C8C', '=': '#1C9C8C', '{': '#3E4FEC', '}': '#3E4FEC', '#': '#3E4FEC', '@': '#1F3D36' };
  const DF_DARK = { '-': '#4CC3B1', '=': '#4CC3B1', '{': '#8C97FF', '}': '#8C97FF', '#': '#8C97FF', '@': '#B6E8DE' };
  // after dark it's a firefly instead: a small body with a lantern tail that pulses and glows
  const FF_UP = ['   \\\\ ', '   == ', '   -- ', '   == '];
  const FF_BODY = '(O)=#>';
  const FF_DOWN = ['   // ', '   == ', '   -- ', '   == '];
  const FF_INK = { '(': '#FFE27A', 'O': '#FFF3B0', ')': '#FFE27A', '=': '#C9B98A', '#': '#E8DDBF', '>': '#E8DDBF' };
  function drawFirefly(t) {
    const c = bctx;
    const cw = 7.9, x0 = BW / 2 - (FF_BODY.length - 1) * cw / 2;
    const pulse = reduce ? 0.8 : 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.4)) ** 2;
    const lx = face > 0 ? x0 + cw : x0 + (FF_BODY.length - 2) * cw, ly = BH / 2;   // lantern = the 'O'
    // the glow: a warm halo behind the lantern, brighter as it pulses
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(lx, ly, 0, lx, ly, 24);
    g.addColorStop(0, `rgba(255,236,140,${(0.75 * pulse).toFixed(3)})`);
    g.addColorStop(0.35, `rgba(255,200,80,${(0.32 * pulse).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,180,60,0)');
    c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 24, 0, Math.PI * 2); c.fill();
    c.restore();
    const f = reduce ? 0 : Math.floor(t * 30) % 4;
    const rows = [[FF_UP[f], BH / 2 - 10, true], [FF_BODY, BH / 2, false], [FF_DOWN[f], BH / 2 + 10, true]];
    for (const [row, y, wing] of rows) {
      const r = face > 0 ? row : flipRow(row);
      [...r].forEach((ch, k) => {
        if (ch === ' ') return;
        const lit = !wing && (ch === 'O' || ch === '(' || ch === ')');
        c.shadowColor = lit ? 'rgba(255,214,90,.95)' : 'transparent';
        c.shadowBlur = lit ? 10 * pulse : 0;
        c.fillStyle = wing ? 'rgba(205,220,255,.55)' : FF_INK[ch] || '#E8DDBF';
        c.fillText(ch, x0 + k * cw, y);
      });
    }
    c.shadowBlur = 0;
  }
  function drawBee(t) {
    const c = bctx;
    c.setTransform(bdpr, 0, 0, bdpr, 0, 0); c.clearRect(0, 0, BW, BH);
    c.font = '700 13px "JetBrains Mono", ui-monospace, Menlo, monospace';
    c.textBaseline = 'middle'; c.textAlign = 'center';
    if (isDarkTheme()) { drawFirefly(t); return; }
    const cw = 7.9, x0 = BW / 2 - (DF_BODY.length - 1) * cw / 2;
    const f = reduce ? 0 : Math.floor(t * 26) % 4;
    const rows = [[DF_UP[f], BH / 2 - 11, true], [DF_BODY, BH / 2, false], [DF_DOWN[f], BH / 2 + 11, true]];
    for (const [row, y, wing] of rows) {
      const r = face > 0 ? row : flipRow(row);
      [...r].forEach((ch, k) => {
        if (ch === ' ') return;
        c.fillStyle = wing ? (isDarkTheme() ? 'rgba(150,175,255,.8)' : 'rgba(110,140,230,.75)') : (isDarkTheme() ? DF_DARK : DF_LIGHT)[ch] || (isDarkTheme() ? '#4CC3B1' : '#1C9C8C');
        c.fillText(ch, x0 + k * cw, y);
      });
    }
  }
  // follows the cursor while it's over the section (hovering just behind it), glides on its own otherwise.
  // Motion is a critically damped spring, so it eases in and out without overshoot or jitter.
  let ptr = null, beeT = 0, beeReady = false, vx = 0, vy = 0, tilt = 0;
  addEventListener('pointermove', (e) => { ptr = [e.clientX, e.clientY]; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr = null; });
  function moveBee(t) {
    const dt = beeReady ? Math.min(0.033, Math.max(0, t - beeT)) : 0;
    beeT = t;
    let tx, ty, chase = false;
    if (ptr && !reduce) {
      const r = section.getBoundingClientRect();
      const px = ptr[0] - r.left, py = ptr[1] - r.top;
      // over the work, the thread or the about section (the about section is pinned, so test it on screen)
      const about = document.getElementById('about');
      const ar = about && about.getBoundingClientRect();
      const inAbout = ar && ptr[1] > Math.max(ar.top, 0) && ptr[1] < Math.min(ar.bottom, innerHeight) && ptr[0] > ar.left && ptr[0] < ar.right;
      if ((px > 0 && px < W && py > 0) && (py < H || inAbout || (ar && ptr[1] < ar.top))) {
        tx = px - face * 62 + Math.sin(t * 0.9) * 6;
        ty = py - 22 + Math.sin(t * 1.6) * 4;
        chase = true;
      }
    }
    const bridge = document.querySelector('.bridge');
    if (!chase && bridge && bridge.dataset.active === '1' && !reduce) {
      const r = section.getBoundingClientRect(), br = bridge.getBoundingClientRect();
      tx = br.left - r.left + br.width / 2 + 64 + Math.sin(t * 0.9) * 6;
      ty = br.top - r.top + (+bridge.dataset.head || 0) - 26 + Math.sin(t * 1.6) * 4;
      chase = true;
    }
    if (!chase) [tx, ty] = beePath(t);
    if (!beeReady) { beeX = tx; beeY = ty; beeReady = true; }
    const k = chase ? 22 : 6, c = 2 * Math.sqrt(k);
    vx += (k * (tx - beeX) - c * vx) * dt; vy += (k * (ty - beeY) - c * vy) * dt;
    beeX += vx * dt; beeY += vy * dt;
    if (vx * face < -35) face = -face;                       // turn round only when really heading the other way
    const want = Math.max(-0.35, Math.min(0.35, Math.atan2(vy, Math.abs(vx) + 80))) * face;
    tilt += (want - tilt) * Math.min(1, dt * 8);
    const x = beeX, y = beeY;
    bee.style.transform = `translate(${(x - BW / 2).toFixed(2)}px, ${(y - BH / 2).toFixed(2)}px) rotate(${tilt.toFixed(3)}rad)`;
    if (!reduce) {
      const tl = isDarkTheme() ? 16 : 50;                   // the firefly's lantern sits much closer in
      const tailX = x - face * tl, tailY = y + Math.sin(tilt) * -tl * face;
      const lastP = trail[trail.length - 1];
      if (!lastP || Math.hypot(tailX - lastP[0], tailY - lastP[1]) > 10) trail.push([tailX, tailY, t]);
      while (trail.length && t - trail[0][2] > 2.6) trail.shift();
    }
    drawBee(t);
  }
  // each bird takes the solid hover colour of one of the cards
  const hexRgb = (h) => { h = h.trim().replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const palette = [...section.querySelectorAll(".card-media")]
    .map((m) => getComputedStyle(m).getPropertyValue("--brand")).filter((v) => /^\s*#[0-9a-f]{3,6}\s*$/i.test(v)).map(hexRgb);
  if (!palette.length) palette.push([45, 92, 156]);

  function seedBirds() {
    const n = Math.round(Math.min(18, Math.max(8, W / 90)));
    birds = Array.from({ length: n }, (_, i) => {
      const near = Math.random() < 0.3;                 // a few are "closer": bigger, quicker, a bit darker
      return {
        x: Math.random() * W, y: H * (0.05 + Math.random() * 0.9),
        size: near ? 13 + Math.random() * 2 : 10 + Math.random() * 2,
        v: (near ? 16 : 9) + Math.random() * 8,          // px / s
        a: near ? 0.7 : 0.5,
        rgb: palette[i % palette.length],
        bob: Math.random() * Math.PI * 2,
        flap: 2.2 + Math.random() * 1.6,                 // frames / s
        f: Math.random() * 4,
      };
    });
    // a few butterflies: slower, wandering, quick wingbeats
    const m = Math.round(Math.min(7, Math.max(3, W / 220)));
    for (let i = 0; i < m; i++) {
      birds.push({
        fly: true,
        x: Math.random() * W, y: H * (0.05 + Math.random() * 0.9),
        size: 11 + Math.random() * 2,
        v: 6 + Math.random() * 6,
        a: 0.6,
        rgb: palette[(i * 2 + 1) % palette.length],
        heading: (Math.random() - 0.5) * 0.8,           // radians, drifts over time
        turn: Math.random() * Math.PI * 2,
        bob: Math.random() * Math.PI * 2,
        flap: 6 + Math.random() * 3,
        f: Math.random() * 4,
      });
    }
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = section.clientWidth; H = section.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (!birds.length) seedBirds();
    moveBee(performance.now() / 1000);
    draw(performance.now() / 1000);
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const [x, y, born] of trail) {
      const a = Math.max(0, 1 - (t - born) / 2.6);
      ctx.font = '500 12px "JetBrains Mono", ui-monospace, Menlo, monospace';
      if (isDarkTheme()) {                                       // firefly: fading sparks of light
        ctx.shadowColor = 'rgba(255,210,90,.9)'; ctx.shadowBlur = 6;
        ctx.fillStyle = `rgba(255,226,130,${(0.8 * a).toFixed(3)})`;
      } else ctx.fillStyle = `rgba(35,31,32,${(0.5 * a).toFixed(3)})`;
      ctx.fillText('.', x, y);
      ctx.shadowBlur = 0;
    }
    for (const b of birds) {
      ctx.font = `500 ${b.size}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
      ctx.fillStyle = `rgba(${b.rgb.join(",")}, ${b.a})`;
      const y = b.fly ? b.y + Math.sin(t * 3.1 + b.bob) * 4 : b.y + Math.sin(t * 0.6 + b.bob) * 6;
      const set = b.fly ? WINGS : FRAMES;
      ctx.fillText(set[(b.f | 0) % set.length], b.x, y);
    }
  }

  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const t = now / 1000;
    for (const b of birds) {
      b.f += b.flap * dt;
      if (b.fly) {
        // meander: heading wobbles, with a gentle pull back toward "rightwards"
        b.heading += (Math.sin(t * 0.7 + b.turn) * 1.4 - b.heading * 0.3) * dt;
        b.x += Math.cos(b.heading) * b.v * dt;
        b.y += Math.sin(b.heading) * b.v * dt;
        if (b.y < 10) b.heading = Math.abs(b.heading);
        if (b.y > H - 10) b.heading = -Math.abs(b.heading);
      } else {
        b.x += b.v * dt;
      }
      if (b.x > W + 30) { b.x = -30; b.y = H * (0.05 + Math.random() * 0.9); }
      if (b.x < -40) b.x = W + 30;
    }
    moveBee(now / 1000);
    draw(now / 1000);
    requestAnimationFrame(tick);
  }

  function update() {
    const should = !reduce && onScreen && document.visibilityState === 'visible';
    if (should && !running) { running = true; last = 0; requestAnimationFrame(tick); }
    if (!should) running = false;
  }

  new ResizeObserver(resize).observe(section);
  // keep flying while the work, the thread or the about section is on screen
  const watched = new Map();
  const io = new IntersectionObserver((es) => { es.forEach((e) => watched.set(e.target, e.isIntersecting)); onScreen = [...watched.values()].some(Boolean); update(); });
  [section, document.querySelector('.bridge'), document.getElementById('about')].forEach((el) => el && io.observe(el));
  document.addEventListener('visibilitychange', update);
  if (document.fonts) document.fonts.ready.then(() => draw(0));
})();

// ---------- about: four chapters told on scroll, with an ASCII object that morphs per chapter ----------
(() => {
  const section = document.querySelector('.about');
  if (!section) return;
  const chapters = [...section.querySelectorAll('.about-ch')];
  const dots = [...section.querySelectorAll('.about-dots i')];
  const num = section.querySelector('.ap-num'), bar = section.querySelector('.ap-bar');
  const art = section.querySelector('.about-art canvas');
  const ctx = art ? art.getContext('2d') : null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => matchMedia('(min-width: 860px)').matches;
  const story = !reduce;
  const TEX = ' .:-=+*#%@';
  const NOISE = '.:-=+*#%@';
  const PALETTE = ['#E5397E', '#3E4FEC', '#1C9C8C', '#D9822B', '#0D99FF'];

  // ---- scrambled type: letters resolve out of ASCII noise, left to right
  const scrambles = new Map();
  section.querySelectorAll('[data-scramble]').forEach((el) => { el.dataset.text = el.textContent.trim(); el.setAttribute('aria-label', el.dataset.text); });
  function scramble(el) {
    const text = el.dataset.text;
    if (reduce) { el.textContent = text; return; }
    const start = performance.now(), dur = 380 + text.length * 14;
    scrambles.set(el, start);
    const esc = (ch) => (ch === '<' ? '&lt;' : ch === '&' ? '&amp;' : ch);
    const step = (now) => {
      if (scrambles.get(el) !== start) return;
      const u = Math.min(1, (now - start) / dur);
      let html = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i], edge = i / text.length;
        if (ch === ' ' || u >= 1 || edge < u * 1.15 - 0.15) html += esc(ch);
        else if (edge < u * 1.15 + 0.1) html += `<span class="sc" style="color:${PALETTE[(i + (now / 60 | 0)) % PALETTE.length]}">${NOISE[(Math.random() * NOISE.length) | 0]}</span>`;
        else html += `<span class="sc" style="color:#C9CCD6">${NOISE[(i * 7) % NOISE.length]}</span>`;
      }
      el.innerHTML = html;
      if (u < 1) requestAnimationFrame(step); else el.textContent = text;
    };
    requestAnimationFrame(step);
  }

  // ---- the ASCII object: built from the low-poly renders, coloured by the object itself
  const imgs = {};
  const load = (name) => imgs[name] || (imgs[name] = new Promise((res) => {
    const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `assets/props/${name}.webp`;
  }));
  const inkOf = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = Math.round(((h * 60 + 360) % 360));
    const l0 = (mx + mn) / 2, s0 = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0;
    const sat = s0 < 0.12 ? 0 : Math.min(90, Math.round(s0 * 110) + 20);
    const l = isDarkTheme()
      ? (sat ? Math.round(Math.min(74, Math.max(60, 52 + l0 * 22))) : Math.round(64 + l0 * 30))
      : (sat ? Math.round(Math.min(52, Math.max(34, 30 + l0 * 24))) : Math.round(22 + l0 * 34));
    return `hsl(${h} ${sat}% ${l}%)`;
  };
  let S = 0, dpr = 1, CW = 8, CH = 11, cols = 0, rows = 0;
  let grids = {}, fits = {};
  function size() {
    if (!art) return true;
    const r = art.getBoundingClientRect();
    if (!r.width) return false;
    dpr = Math.min(devicePixelRatio || 1, 2); S = r.width;
    art.width = Math.round(S * dpr); art.height = Math.round(S * dpr);
    CW = S < 360 ? 7 : 9.5; CH = CW * 1.38;
    cols = Math.floor(S / CW); rows = Math.floor(S / CH);
    grids = {}; fits = {};
    return true;
  }
  async function gridFor(name) {
    if (grids[name]) return grids[name];
    const im = await load(name);
    if (!im) return null;
    const oc = document.createElement('canvas'); oc.width = cols; oc.height = rows;
    const g = oc.getContext('2d', { willReadFrequently: true });
    // fit the render into the square, then squash it into cell space (cells are taller than wide)
    const s = Math.min(S * 0.86 / im.naturalWidth, S * 0.86 / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s, x = (S - w) / 2, y = (S - h) / 2;
    fits[name] = [x, y, w, h];
    g.drawImage(im, x / CW, y / CH, w / CW, h / CH);
    const px = g.getImageData(0, 0, cols, rows).data;
    const cells = new Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) {
      const a = px[i * 4 + 3];
      if (a < 60) { cells[i] = null; continue; }
      const R = px[i * 4], G = px[i * 4 + 1], B = px[i * 4 + 2];
      const lum = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
      const glyph = a < 160 ? ':' : TEX[Math.max(3, Math.min(TEX.length - 1, Math.round(3 + (1 - lum) * 7)))];
      cells[i] = [glyph, inkOf(R, G, B)];
    }
    return (grids[name] = cells);
  }

  // ---- drawing: dissolve from one object to the next, then a framed glimpse of the real render
  const seeds = new Float32Array(4096).map(() => Math.random());
  let from = null, to = null, toName = '', mixStart = 0, frame = null, frameT = 0, running = false, visible = false;
  const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
  let layerKey = '';
  function paintGlyphs(c, mix) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, S, S);
    c.font = `700 ${CW * 1.3}px "JetBrains Mono", ui-monospace, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const i = r * cols + q;
      const useTo = seeds[i % seeds.length] < mix * 1.2 - 0.1;
      const cell = useTo ? to && to[i] : from && from[i];
      if (!cell) continue;
      c.fillStyle = cell[1];
      c.fillText(mix < 1 && Math.abs(seeds[i % seeds.length] - (mix * 1.2 - 0.1)) < 0.08 ? NOISE[(i + q) % NOISE.length] : cell[0], q * CW + CW / 2, r * CH + CH / 2);
    }
  }
  function rollFrame(now) {
    const f = fits[toName];
    if (!f) { frame = null; return; }
    const [x, y, w, h] = f;
    const fw = w * (0.45 + Math.random() * 0.25), fh = h * (0.4 + Math.random() * 0.25);
    frame = { r: [x + Math.random() * (w - fw), y + Math.random() * (h - fh), fw, fh], born: now, ph: Math.random() * 6 };
  }
  async function render(now) {
    const mix = reduce ? 1 : Math.min(1, (now - mixStart) / 900);
    if (mix < 1) paintGlyphs(ctx, mix);
    else {
      const key = toName + S;
      if (layerKey !== key) { layer.width = art.width; layer.height = art.height; paintGlyphs(lctx, 1); layerKey = key; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, art.width, art.height); ctx.drawImage(layer, 0, 0);
    }
    if (mix >= 1 && frame) {
      const im = await load(toName);
      const tin = reduce ? 1 : 1 - (1 - Math.min(1, Math.max(0, (now - frame.born) / 560))) ** 3;
      const [fx, fy, fw, fh] = frame.r, hh = fh * tin;
      if (hh > 1 && im) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.save(); ctx.beginPath(); ctx.rect(fx, fy, fw, hh); ctx.clip();
        propBackdrop(ctx, fx, fy, fw, hh);
        const [x, y, w, h] = fits[toName], fl = reduce ? 0 : Math.sin(now / 760 + frame.ph) * 2, z = 1.12 - 0.12 * tin;
        const cx = fx + fw / 2, cy = fy + fh / 2;
        ctx.translate(cx, cy + fl); ctx.scale(z, z); ctx.translate(-cx, -cy);
        ctx.drawImage(im, x, y, w, h);
        propGlow(ctx, toName, x, y, w, h, now / 1000);
        ctx.restore();
        ctx.strokeStyle = '#0D99FF'; ctx.lineWidth = 1.2; ctx.strokeRect(fx, fy, fw, hh);
        if (tin > 0.98) {
          ctx.fillStyle = '#0D99FF';
          for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ctx.fillRect(fx + u * fw - 3, fy + v * fh - 3, 6, 6);
        }
        ctx.globalAlpha = tin;
        ctx.font = '600 10px "JetBrains Mono", monospace'; ctx.textBaseline = 'bottom'; ctx.textAlign = 'left';
        const label = `${toName}.3d`, lw = ctx.measureText(label).width + 10;
        ctx.fillStyle = '#0D99FF'; ctx.fillRect(fx - 0.6, fy - 15, lw, 14);
        ctx.fillStyle = '#fff'; ctx.fillText(label, fx + 4.4, fy - 3.5);
        ctx.globalAlpha = 1;
      }
    }
  }
  function loop(now) {
    if (!visible) { running = false; return; }
    if (frame && now - frame.born > 4200 && now - mixStart > 900) rollFrame(now);
    render(now);
    requestAnimationFrame(loop);
  }
  const kick = () => { if (art && !running && visible && !reduce) { running = true; requestAnimationFrame(loop); } };
  async function showArt(name) {
    if (!art) return;
    if (!S && !size()) return;
    const grid = await gridFor(name);
    if (name !== wantName) return;
    from = to; to = grid; toName = name; mixStart = performance.now(); layerKey = '';
    frame = null;
    setTimeout(() => { if (toName === name) { rollFrame(performance.now()); if (reduce) render(performance.now()); } }, reduce ? 0 : 950);
    if (reduce) render(performance.now()); else kick();
  }

  // ---- scroll: which chapter are we in?
  let current = -1, wantName = '';
  function setChapter(i) {
    if (i === current) return;
    current = i;
    chapters.forEach((el, j) => el.classList.toggle('is-on', j === i));
    dots.forEach((el, j) => el.classList.toggle('is-on', j === i));
    if (num) num.textContent = String(i + 1).padStart(2, '0');
    if (bar) { const n = Math.round(((i + 1) / chapters.length) * 10); bar.textContent = `[${'#'.repeat(n)}${'-'.repeat(10 - n)}]`; }
    chapters[i].querySelectorAll('[data-scramble]').forEach(scramble);
    wantName = chapters[i].dataset.art;
    showArt(wantName);
  }
  // chapters switch in place as you scroll, on phones too; only very short screens (phones held sideways) get the plain stacked list
  const isStory = () => story && innerHeight >= 560;
  function onScroll() {
    if (!isStory()) return;
    const r = section.getBoundingClientRect(), stage = section.querySelector('.about-stage');
    const navH = document.querySelector('.nav')?.offsetHeight || 0;
    const span = r.height - stage.offsetHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, (navH - r.top) / span)) : 0;
    setChapter(Math.min(chapters.length - 1, Math.floor(p * chapters.length * 0.9999)));
  }
  let queued = false;
  addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); }, { passive: true });
  function applyMode() {
    section.classList.toggle('is-story', isStory());
    if (!isStory()) chapters.forEach((el) => el.classList.add('is-on'));
    if (size()) { const n = wantName; wantName = ''; current = -1; if (isStory()) onScroll(); else { wantName = chapters[0].dataset.art; showArt(wantName); } if (!wantName) { wantName = n; } }
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(section);
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(applyMode, 150); });
  addEventListener('themechange', () => {
    grids = {};
    if (toName) gridFor(toName).then((g) => { if (!g) return; to = g; from = null; layerKey = ''; mixStart = 0; render(performance.now()); });
  });
  applyMode();
  if (!isStory()) { current = 0; }
  else if (current < 0) setChapter(0);
})();


// ---------- bridge: the ASCII thread from "selected work" down into "about" ----------
(() => {
  const bridge = document.querySelector('.bridge');
  if (!bridge) return;
  const pre = bridge.querySelector('.bridge-thread'), q = bridge.querySelector('.bridge-q');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK_LIGHT = ['#C2185B', '#3E4FEC', '#0F7468', '#A0560F', '#0D99FF'];
  const INK_DARK = ['#F06A9B', '#8C97FF', '#4CC3B1', '#E5A05A', '#5CB8FF'];
  const LH = 14;
  let lastN = -1;
  function update() {
    const r = bridge.getBoundingClientRect(), vh = innerHeight;
    // starts drawing as the bridge enters the lower part of the screen, done as it leaves the top third
    const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.12)));
    const total = Math.floor(r.height / LH);
    const n = Math.round(p * total);
    bridge.dataset.head = String(n * LH);
    bridge.dataset.active = p > 0.02 && p < 0.98 ? '1' : '0';
    bridge.style.setProperty('--qy', `${Math.max(LH, n * LH) - LH / 2}px`);
    bridge.style.setProperty('--qa', p > 0.12 ? '1' : '0');
    if (n === lastN) return;
    lastN = n;
    let html = '';
    for (let i = 0; i < n; i++) {
      const ch = i === n - 1 ? (n === total ? 'v' : 'o') : i % 3 === 2 ? ':' : '|';
      const INK = isDarkTheme() ? INK_DARK : INK_LIGHT;
      const col = i === n - 1 ? 'var(--ink)' : INK[Math.floor(i / 3) % INK.length];
      html += `<span style="color:${col}">${ch}</span>\n`;
    }
    pre.innerHTML = html;
  }
  let queued = false;
  addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; update(); }); }, { passive: true });
  addEventListener('resize', () => { lastN = -1; update(); });
  addEventListener('themechange', () => { lastN = -1; update(); });
  update();
})();


// ---------- leaving "selected work": every card shrinks into a colour ASCII version of itself ----------
(() => {
  const work = document.getElementById('work');
  if (!work) return;
  const medias = [...work.querySelectorAll('.card-media')];
  const TEX = ' .:-=+*#%@';
  const imgs = new Map();
  const load = (src) => imgs.get(src) || imgs.set(src, new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; })).get(src);
  const inkOf = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = Math.round((h * 60 + 360) % 360);
    const l0 = (mx + mn) / 2, s0 = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0;
    const sat = s0 < 0.12 ? 0 : Math.min(90, Math.round(s0 * 100) + 25);
    const l = isDarkTheme()
      ? (sat ? Math.round(Math.min(72, Math.max(58, 50 + l0 * 22))) : Math.round(60 + l0 * 32))
      : (sat ? Math.round(Math.min(50, Math.max(32, 26 + l0 * 26))) : Math.round(20 + l0 * 40));
    return `hsl(${h} ${sat}% ${l}%)`;
  };
  // cards built from HTML (the status list) are redrawn as ASCII boxes, row by row
  function renderMock(media, cv) {
    const W = media.clientWidth, H = media.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const cellH = Math.max(9, Math.min(13, W / 34)), cellW = cellH * 0.62;
    c.font = `600 ${cellH * 1.02}px "JetBrains Mono", ui-monospace, Menlo, monospace`; c.textBaseline = 'middle';
    const mr = media.getBoundingClientRect(), sc = parseFloat(getComputedStyle(media.closest('.card')).scale) || 1;
    media.querySelectorAll('.mock-list .row').forEach((row) => {
      const r = row.getBoundingClientRect();
      const x = (r.left - mr.left) / sc, y = (r.top - mr.top) / sc, w = r.width / sc, h = r.height / sc;
      const n = Math.max(6, Math.floor(w / cellW) - 1);
      c.fillStyle = '#9AA3B5';
      c.fillText('.' + '-'.repeat(n - 2) + '.', x, y + cellH * 0.3);
      c.fillText("'" + '-'.repeat(n - 2) + "'", x, y + h - cellH * 0.3);
      const b = row.querySelector('b'), off = b?.classList.contains('off');
      const label = `[${b ? b.textContent.trim() : ''}]`;
      c.fillStyle = off ? '#A0560F' : '#23733D';
      c.fillText('| ' + label, x, y + h / 2);
      const rest = n - label.length - 3, long = Math.round(rest * 0.62);
      c.fillStyle = '#B9C0CE';
      c.fillText(' ' + ':'.repeat(Math.max(0, long - 2)) + '  ' + ':'.repeat(Math.max(0, rest - long - 2)), x + (label.length + 2) * cellW, y + h / 2);
      c.fillStyle = '#9AA3B5'; c.fillText('|', x + (n - 1) * cellW, y + h / 2);
    });
  }
  async function render(media) {
    let cv = media.querySelector('.card-asciify');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'card-asciify'; cv.setAttribute('aria-hidden', 'true'); media.prepend(cv); }
    const src = media.querySelector('img')?.getAttribute('src');
    if (!src) { if (media.querySelector('.mock-list')) renderMock(media, cv); return; }
    const img = await load(src);
    const W = media.clientWidth, H = media.clientHeight;
    if (!img || !W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const cellH = Math.max(8, Math.min(12, W / 40)), cellW = cellH * 0.62;
    const cols = Math.ceil(W / cellW), rows = Math.ceil(H / cellH);
    const off = document.createElement('canvas'); off.width = cols; off.height = rows;
    const o = off.getContext('2d', { willReadFrequently: true });
    const sw = img.naturalWidth, sh = img.naturalHeight, sc = Math.max(W / sw, H / sh);
    o.drawImage(img, (W - sw * sc) / 2 / cellW, (H - sh * sc) / 2 / cellH, (sw * sc) / cellW, (sh * sc) / cellH);
    // the TMONG logo lives on its own layer: fold it in so the ASCII keeps it
    const logo = media.querySelector('.tm-logo');
    if (logo) { const li = await load(logo.getAttribute('src')); if (li) o.drawImage(li, (W - sw * sc) / 2 / cellW, (H - sh * sc) / 2 / cellH, (sw * sc) / cellW, (sh * sc) / cellH); }
    const px = o.getImageData(0, 0, cols, rows).data;
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.font = `600 ${cellH * 1.02}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const i = (r * cols + k) * 4, R = px[i], G = px[i + 1], B = px[i + 2];
      const l = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
      if (l > 0.94) continue;                                   // near-white stays paper
      const ch = TEX[Math.max(1, Math.min(TEX.length - 1, Math.round((1 - l) * (TEX.length - 1) * 1.15)))];
      c.fillStyle = inkOf(R, G, B);
      c.fillText(ch, k * cellW + cellW / 2, r * cellH + cellH / 2);
    }
  }
  const ro = new ResizeObserver((es) => es.forEach((e) => render(e.target)));
  // observing draws each card once, so wait for the font instead of drawing them all twice
  document.fonts.ready.then(() => medias.forEach((m) => ro.observe(m)));
  addEventListener('themechange', () => medias.forEach(render));

  // progress: 0 while you're among the cards, 1 once the section's end has scrolled up past the middle
  const ramp = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  let target = 0, cur = 0, running = false;
  const read = () => {
    const r = work.getBoundingClientRect(), vh = innerHeight;
    target = Math.min(1, Math.max(0, (vh * 1.0 - r.bottom) / (vh * 0.75)));   // starts only once the whole collage has been seen
  };
  // three beats as you leave the section: the cards gather into one stack, shrink into ASCII,
  // then the stack squeezes into a thin coloured line that hands over to the thread below
  const ROT = [-7, 5, -3, 8, -5, 3];
  const moved = new Map();                                       // translate we applied, so we can find each card's home
  function apply() {
    const wr = work.getBoundingClientRect(), vh = innerHeight;
    const sx = wr.left + wr.width / 2;
    const sy = Math.min(vh * 0.52, wr.bottom - 150);
    const n = medias.length;
    medias.forEach((m, i) => {
      const card = m.closest('.card');
      if (!card) return;
      const lag = (i / n) * 0.12;
      const gather = ramp((cur - lag) / 0.4);
      const shrink = ramp((cur - 0.28 - lag * 0.5) / 0.32);
      const line = ramp((cur - 0.62) / 0.3);
      const fade = ramp((cur - 0.9) / 0.1);
      const r = card.getBoundingClientRect(), [mx, my] = moved.get(card) || [0, 0];
      const hx = r.left + r.width / 2 - mx, hy = r.top + r.height / 2 - my;   // centre without our nudge
      const off = (i - (n - 1) / 2) * 5 * (1 - line);
      const s = 1 - 0.55 * shrink;
      const lineY = sy + (wr.bottom - (r.height / (parseFloat(card.style.scale?.split(' ')[1]) || 1)) * s * 1.1 - sy) * line;   // the line slides down to meet the thread
      const tx = (sx + off - hx) * gather, ty = (lineY + off * 0.6 - hy) * gather;
      moved.set(card, [tx, ty]);
      card.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
      card.style.rotate = `${(ROT[i % ROT.length] * gather * (1 - line)).toFixed(2)}deg`;
      card.style.scale = `${(s * (1 - 0.975 * line)).toFixed(4)} ${(s * (1 + 1.7 * line)).toFixed(4)}`;
      card.style.opacity = (1 - 0.85 * fade).toFixed(3);
      card.style.zIndex = gather > 0.01 ? String(10 + i) : '';
      m.style.setProperty('--aq', shrink.toFixed(3));
    });
  }
  function tick() {
    cur += (target - cur) * 0.16;                                // eased follow, so it glides rather than tracks
    if (Math.abs(target - cur) < 0.001) cur = target;
    apply();
    if (cur !== target) requestAnimationFrame(tick); else running = false;
  }
  const kick = () => { read(); if (!running && cur !== target) { running = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  read(); cur = target; apply();
})();


// ---------- project modal: clicking a work card opens its case study ----------
// PLACEHOLDER copy: replace each entry with the real project details (order matches the cards).
(() => {
  const dlg = document.getElementById('pmodal');
  const cards = [...document.querySelectorAll('#work .grid .card')];
  if (!dlg || !cards.length || typeof dlg.showModal !== 'function') return;
  const PROJECTS = [
    { case: 'case-tmong', kicker: 'travel · booking', lead: 'Search, compare and book a whole trip in one calm flow.',
      meta: { role: 'UI/UX Designer', platform: 'Web & mobile', focus: 'Booking flow, search' },
      summary: 'Travellers were juggling tabs to compare stays, transport and tours. The goal was a single place to plan and pay without losing track of what was already picked.',
      points: ['Mapped the booking journey and cut the steps to checkout', 'Designed search, filters and a trip summary that follows you', 'Built the component library used across web and mobile'],
      tags: ['user flows', 'wireframes', 'ui design', 'prototyping'] },
    { case: 'case-aifelse', kicker: 'ai · productivity', lead: 'Tasks, reviews and team performance, with AI doing the busywork.',
      meta: { role: 'UI/UX Designer', platform: 'Web app', focus: 'Dashboards, AI assist' },
      summary: 'Managers spent hours chasing updates. The platform pulls work signals together and uses AI to draft summaries, so reviews start from facts instead of memory.',
      points: ['Interviewed team leads to find where tracking broke down', 'Designed dashboards that surface blockers first', 'Shaped how AI suggestions appear without taking control'],
      tags: ['research', 'dashboards', 'ai ux', 'design system'] },
    { case: 'case-digijob', kicker: 'hr · recruitment', lead: 'Matching talent and teams, from first post to signed offer.',
      meta: { role: 'UI/UX Designer', platform: 'Web app', focus: 'Hiring pipeline' },
      summary: 'Recruiters and applicants were both stuck in long, opaque pipelines. Digijob makes every stage visible so both sides always know what happens next.',
      points: ['Designed the job post, apply and review flows', 'Created a pipeline board for recruiters', 'Tested applicant screens for clarity on mobile'],
      tags: ['user flows', 'ui design', 'usability testing'] },
    { case: 'case-plux', kicker: 'fintech · wallet', lead: 'A secure global wallet for your digital assets.',
      meta: { role: 'UI/UX Designer', platform: 'Mobile app', focus: 'Onboarding, transfers' },
      summary: 'Holding and moving digital assets feels risky to newcomers. The wallet leans on plain language, clear confirmations and calm visuals to make every step feel safe.',
      points: ['Simplified onboarding and wallet setup', 'Designed send, receive and confirmation states', 'Wrote microcopy for security moments'],
      tags: ['mobile ui', 'onboarding', 'ux writing'] },
    { kicker: 'fintech · ai insights', lead: 'AI market insights for smarter earning.',
      meta: { role: 'UI/UX Designer', platform: 'Mobile & web', focus: 'Data viz, insights' },
      summary: 'Market data is noisy. PLUX AI turns it into short, readable insights with charts that explain themselves, so people can act with confidence.',
      points: ['Designed insight cards and chart patterns', 'Balanced depth for pros with clarity for beginners', 'Prototyped the insight-to-action flow'],
      tags: ['data viz', 'ui design', 'prototyping'] },
    { case: 'case-nft', kicker: 'web3 · nft', lead: 'Landing pages for two NFT collections, each with its own loud personality.',
      meta: { role: 'UI/UX Designer', platform: 'Web', focus: 'Landing pages, visual design' },
      summary: 'Vagabond and Dash each needed a home page that sells the art before anything else.',
      points: [], tags: ['landing page', 'visual design', 'web3'] },
  ];
  const $m = (s) => dlg.querySelector(s);
  const media = $m('.pm-media'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0, from = null, closing = false;

  const fill = (i) => {
    idx = (i + cards.length) % cards.length;
    const card = cards[idx], src = card.querySelector('.card-media'), d = PROJECTS[idx] || {};
    ['--c1', '--c2', '--brand', '--ar'].forEach((v) => dlg.style.setProperty(v, src.style.getPropertyValue(v)));
    const art = document.createElement('div'); art.className = 'pm-art';
    art.append(...[...src.children].filter((n) => !n.matches('.card-title, .card-asciify')).map((n) => n.cloneNode(true)));
    media.replaceChildren(art);
    media.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; });
    $m('.pm-count').textContent = `{ ${String(idx + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')} }`;
    $m('.pm-kicker').textContent = d.kicker || '';
    $m('.pm-title').textContent = card.querySelector('.card-title')?.textContent.trim() || '';
    $m('.pm-lead').textContent = d.lead || '';
    $m('.pm-meta').replaceChildren(...Object.entries(d.meta || {}).flatMap(([k, v]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; return [dt, dd];
    }));
    $m('.pm-summary').textContent = d.summary || '';
    $m('.pm-points').replaceChildren(...(d.points || []).map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
    $m('.pm-tags').replaceChildren(...(d.tags || []).map((t) => { const s = document.createElement('span'); s.textContent = `[ ${t} ]`; return s; }));
    const caseEl = $m('.pm-case'), tpl = d.case && document.getElementById(d.case);
    closeLb(true);
    if (tpl) { caseEl.replaceChildren(tpl.content.cloneNode(true)); dlg.classList.add('is-case'); initCase(caseEl); }
    else { caseEl.replaceChildren(); dlg.classList.remove('is-case'); }
    $m('.pm-scroll').scrollTop = 0;
  };

  // ---- rich case study (TMONG): section nav, tabs, colour copy, mascot switcher, image viewer ----
  const scroller = $m('.pm-scroll'), lb = $m('.cs-lightbox'), lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.cs-lb-cap');
  let zooms = [], lbAt = 0, lbFrom = null, caseIO = null, spy = null;
  function showLb(i) {
    lbAt = (i + zooms.length) % zooms.length;
    const im = zooms[lbAt];
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt; lbCap.textContent = `${im.alt}  ·  ${lbAt + 1} / ${zooms.length}`;
  }
  function openLb(i) {
    lbFrom = zooms[i]; showLb(i); lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-in'));
    lb.querySelector('.cs-lb-close').focus();
  }
  function closeLb(instant) {
    if (lb.hidden) return;
    lb.classList.remove('is-in');
    const done = () => { lb.hidden = true; lbImg.removeAttribute('src'); };
    if (instant || reduce) done(); else setTimeout(done, 220);
    if (!instant) lbFrom?.focus({ preventScroll: true });
  }
  lb.addEventListener('click', (e) => {
    if (e.target.closest('.cs-lb-close') || e.target === lb) closeLb();
    else if (e.target.closest('.cs-lb-prev')) showLb(lbAt - 1);
    else if (e.target.closest('.cs-lb-next')) showLb(lbAt + 1);
  });
  const tablist = (list, onPick) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const pick = (t, focus) => { tabs.forEach((b) => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); if (focus) t.focus(); onPick(t); };
    tabs.forEach((t) => t.addEventListener('click', () => pick(t)));
    list.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); e.stopPropagation();
      const i = tabs.findIndex((b) => b.getAttribute('aria-selected') === 'true');
      pick(tabs[(i + d + tabs.length) % tabs.length], true);
    });
    return { pick, tabs };
  };
  // images open in the viewer (click, Enter or Space)
  function wireZooms(root) {
    zooms = [...root.querySelectorAll('[data-zoom]')];
    zooms.forEach((im, i) => {
      im.tabIndex = 0; im.setAttribute('role', 'button'); im.setAttribute('aria-label', `View larger: ${im.alt}`);
      im.addEventListener('click', () => openLb(i));
      im.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
    });
  }
  function initCase(root) {
    caseIO?.disconnect(); if (spy) scroller.removeEventListener('scroll', spy);
    wireZooms(root);
    // section nav: jump within the modal and highlight the section you're in
    const toc = root.querySelector('.cs-toc'), links = [...toc.querySelectorAll('a')];
    const secs = links.map((a) => root.querySelector(a.getAttribute('href')));
    const topOf = (el) => el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    const aim = (sec) => Math.min(topOf(sec) - toc.offsetHeight - 6, scroller.scrollHeight - scroller.clientHeight);
    let jumpT = 0;
    links.forEach((a, i) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const sec = secs[i];
      scroller.scrollTo({ top: aim(sec), behavior: reduce ? 'auto' : 'smooth' });
      // images further down can still be loading and push the section; re-aim once the glide settles
      clearTimeout(jumpT);
      const fix = () => { clearTimeout(jumpT); if (Math.abs(scroller.scrollTop - aim(sec)) > 4) scroller.scrollTo({ top: aim(sec), behavior: reduce ? 'auto' : 'smooth' }); };
      scroller.addEventListener('scrollend', fix, { once: true });
      jumpT = setTimeout(() => { scroller.removeEventListener('scrollend', fix); fix(); }, 1600);
    }));
    let q = false;
    spy = () => {
      if (q) return; q = true;
      requestAnimationFrame(() => {
        q = false;
        const line = scroller.getBoundingClientRect().top + toc.offsetHeight + 60;
        let on = -1; secs.forEach((sec, i) => { if (sec.getBoundingClientRect().top <= line) on = i; });
        if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) on = secs.length - 1;   // bottom reached: last section
        links.forEach((a, i) => a.classList.toggle('is-on', i === on));
        const l = links[on];   // keep the active pill in view by scrolling only the nav strip (scrollIntoView would cancel the smooth jump)
        if (l && toc.scrollWidth > toc.clientWidth) {
          const x = l.offsetLeft - toc.offsetLeft, r = x + l.offsetWidth;
          if (x < toc.scrollLeft) toc.scrollLeft = x - 12; else if (r > toc.scrollLeft + toc.clientWidth) toc.scrollLeft = r - toc.clientWidth + 12;
        }
      });
    };
    scroller.addEventListener('scroll', spy, { passive: true });
    // sections ease in as they come into view
    if (!reduce) {
      const sections = [...root.querySelectorAll('.cs-sec')];
      sections.slice(1).forEach((s) => s.classList.add('cs-pre'));
      caseIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('cs-pre'); caseIO.unobserve(e.target); } }), { root: scroller, threshold: 0.08 });
      sections.forEach((s) => caseIO.observe(s));
    }
    // tab groups (process stages, user groups, product tour): each tab shows the panel it controls
    root.querySelectorAll('.cs-tabs, .ax-steps').forEach((list) => {
      const ink = list.querySelector('.cs-tabs-ink');
      const moveInk = (t) => { if (ink) { ink.style.width = t.offsetWidth + 'px'; ink.style.translate = `${t.offsetLeft}px 0`; } };
      const panels = [...list.querySelectorAll('[role="tab"]')].map((t) => root.querySelector('#' + t.getAttribute('aria-controls')));
      const g = tablist(list, (t) => {
        moveInk(t);
        const want = t.getAttribute('aria-controls');
        panels.forEach((p) => { if (!p) return; const on = p.id === want; p.hidden = !on; p.classList.remove('is-on'); if (on) { void p.offsetWidth; p.classList.add('is-on'); } });
      });
      requestAnimationFrame(() => moveInk(g.tabs[0]));
      if (ink) new ResizeObserver(() => moveInk(g.tabs.find((b) => b.getAttribute('aria-selected') === 'true') || g.tabs[0])).observe(list);
    });
    // AI framework: a weight card and its slice of the bar light up together
    const bar = root.querySelector('.ax-bar');
    if (bar) {
      const segs = [...bar.children], cards = [...root.querySelectorAll('.ax-weights li')];
      const hl = (k) => { bar.classList.toggle('is-hl', k != null); [...segs, ...cards].forEach((el) => el.classList.toggle('is-hl', el.dataset.k === k)); };
      cards.forEach((c) => { c.addEventListener('pointerenter', () => hl(c.dataset.k)); c.addEventListener('focus', () => hl(c.dataset.k)); c.addEventListener('pointerleave', () => hl(null)); c.addEventListener('blur', () => hl(null)); });
    }
    // colour swatches copy their hex
    const said = root.querySelector('.cs-copied');   // (absent in case studies without swatches)
    root.querySelectorAll('.cs-sw').forEach((b) => b.addEventListener('click', async () => {
      const hex = b.dataset.hex;
      try { await navigator.clipboard.writeText(hex); said.textContent = `copied ${hex}`; } catch { said.textContent = hex; }
      b.animate?.([{ scale: 1 }, { scale: 0.95 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
    }));
    // meet the mascots
    const chars = [...root.querySelectorAll('.cs-char')], who = root.querySelector('.cs-who');
    if (who) tablist(who, (t) => chars.forEach((c) => {
      const on = c.dataset.who === t.dataset.who; c.hidden = !on; c.classList.remove('is-on'); if (on) { void c.offsetWidth; c.classList.add('is-on'); }
    }));
  }
  const originFrom = (el) => {
    const r = el.getBoundingClientRect();
    dlg.style.setProperty('--ox', `${r.left + r.width / 2 - innerWidth / 2}px`);
    dlg.style.setProperty('--oy', `${r.top + r.height / 2 - innerHeight / 2}px`);
  };
  const open = (i) => {
    from = cards[i]; closing = false;
    fill(i); originFrom(from);
    document.documentElement.style.setProperty('--sbw', `${innerWidth - document.documentElement.clientWidth}px`);
    document.documentElement.classList.add('pm-open');
    document.body.style.paddingRight = 'var(--sbw)';
    dlg.showModal();
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-in')));
  };
  const close = () => {
    if (!dlg.open || closing) return;
    closing = true; closeLb(true);
    originFrom(cards[idx]);
    dlg.classList.remove('is-in');
    setTimeout(() => {
      dlg.close(); closing = false;
      document.documentElement.classList.remove('pm-open'); document.body.style.paddingRight = '';
      const back = cards[idx];
      if (back) {                                    // focus goes back for keyboard users, but without the ring until they press a key
        back.classList.add('no-ring'); back.focus({ preventScroll: true, focusVisible: false });
        const clear = () => { back.classList.remove('no-ring'); removeEventListener('keydown', clear, true); back.removeEventListener('blur', clear); };
        addEventListener('keydown', clear, true); back.addEventListener('blur', clear);
      }
    }, reduce ? 160 : 320);
  };
  let swapT = 0;
  const go = (step) => {
    let n = idx + step;
    while (soon(n) && (n - idx) % cards.length) n += step;   // prev / next skip projects that aren't ready
    step = n - idx;
    if (reduce) { fill(idx + step); return; }
    dlg.classList.add('is-swap'); clearTimeout(swapT);
    swapT = setTimeout(() => { fill(idx + step); dlg.classList.remove('is-swap'); }, 150);
  };

  const soon = (i) => cards[(i + cards.length) % cards.length].getAttribute('aria-disabled') === 'true';
  cards.forEach((card, i) => card.addEventListener('click', (e) => {
    if (e.defaultPrevented) return;            // a drag already cancelled it
    e.preventDefault();
    if (!soon(i)) open(i);                     // "coming soon" projects don't open yet
  }));
  // warm the TMONG banner so the case study opens with its picture ready
  cards[0]?.addEventListener('pointerenter', () => { const im = new Image(); im.src = 'assets/tmong/banner.webp'; }, { once: true });
  dlg.addEventListener('click', (e) => {
    const a = e.target.closest('[data-pm]')?.dataset.pm;
    if (a === 'close') close(); else if (a === 'prev') go(-1); else if (a === 'next') go(1);
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); if (!lb.hidden) closeLb(); else close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const d = e.key === 'ArrowRight' ? 1 : -1;
    if (!lb.hidden) { e.preventDefault(); showLb(lbAt + d); return; }
    if (e.target.closest('[role="tablist"], .cs-strip, .cs-toc')) return;   // those use the arrows themselves
    e.preventDefault(); go(d);
  });
})();

// ---------- footer: back to top goes all the way up (the sticky nav would otherwise cover the hero's top) ----------
document.querySelector('.to-top')?.addEventListener('click', (e) => {
  e.preventDefault();
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', location.pathname + location.search);
});


// ---------- light / dark toggle (the starting theme is set by the inline script in <head>) ----------
(() => {
  const btn = document.querySelector('.theme-btn');
  if (!btn) return;
  const root = document.documentElement;
  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    btn.setAttribute('aria-pressed', String(dark));
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  const set = (t, save) => {
    root.classList.add('theme-anim');
    root.dataset.theme = t;
    if (save) try { localStorage.setItem('theme', t); } catch (e) {}
    sync();
    dispatchEvent(new Event('themechange'));
    setTimeout(() => root.classList.remove('theme-anim'), 320);
  };
  btn.addEventListener('click', () => set(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
  // follow the system setting until the visitor picks one
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved; try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) set(e.matches ? 'dark' : 'light', false);
  });
  sync();
})();

// ---------- about / tools: an ASCII desktop draws itself in, then the tools' marks pop onto its screen ----------
(() => {
  const wrap = document.querySelector('.about-desk');
  if (!wrap) return;
  const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d');
  const chapter = wrap.closest('.about-ch');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLS = 64, IN_R = 15;                                 // monitor width in cells, screen rows inside the bezel
  const NOISE = '#%*+=-:.';
  let cells = [], cols = COLS, rows = 0, cw = 0, ch = 0, dpr = 1, t0 = 0, playing = false, shown = false;

  // the four marks, drawn as simple shapes in a square box, then sampled into glyphs
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const MARKS = [
    (g, s) => {                                               // Figma: five pieces, two columns
      const u = s / 3.2, x0 = s / 2 - u, y0 = (s - u * 3) / 2;
      g.fillStyle = '#F24E1E'; rr(g, x0, y0, u, u, [u / 2, 0, 0, u / 2]); g.fill();
      g.fillStyle = '#FF7262'; rr(g, x0 + u, y0, u, u, [0, u / 2, u / 2, 0]); g.fill();
      g.fillStyle = '#A259FF'; rr(g, x0, y0 + u, u, u, [u / 2, 0, 0, u / 2]); g.fill();
      g.fillStyle = '#1ABCFE'; g.beginPath(); g.arc(x0 + u * 1.5, y0 + u * 1.5, u / 2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0ACF83'; rr(g, x0, y0 + u * 2, u, u, [u / 2, 0, u / 2, u / 2]); g.fill();
    },
    (g, s) => {                                               // FigJam: a sticky note with a marker stroke
      g.fillStyle = '#FFC943'; rr(g, s * 0.16, s * 0.16, s * 0.6, s * 0.6, s * 0.08); g.fill();
      g.strokeStyle = '#9747FF'; g.lineWidth = s * 0.14; g.lineCap = 'round';
      g.beginPath(); g.moveTo(s * 0.3, s * 0.78); g.quadraticCurveTo(s * 0.55, s * 0.4, s * 0.86, s * 0.6); g.stroke();
    },
    (g, s) => {                                               // Claude: a warm starburst
      g.strokeStyle = '#D97757'; g.lineCap = 'round'; g.lineWidth = s * 0.1;
      const c = s / 2;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, r0 = s * 0.08, r1 = s * (i % 2 ? 0.34 : 0.44);
        g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke();
      }
    },
    (g, s) => {                                               // Adobe: a red tile with the "A" cut out of it
      g.fillStyle = '#FA0F00'; rr(g, s * 0.12, s * 0.12, s * 0.76, s * 0.76, s * 0.14); g.fill();
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.moveTo(s * 0.5, s * 0.26); g.lineTo(s * 0.74, s * 0.76); g.lineTo(s * 0.6, s * 0.76); g.lineTo(s * 0.5, s * 0.52); g.lineTo(s * 0.4, s * 0.76); g.lineTo(s * 0.26, s * 0.76); g.closePath(); g.fill();
      g.globalCompositeOperation = 'source-over';
    },
  ];

  function build() {
    const W = wrap.clientWidth;
    if (!W) return false;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = W / cols; ch = cw * 1.5;
    rows = IN_R + 4 + 4;                                     // bezel top/title/rule/bottom + stand
    cv.width = Math.round(W * dpr); cv.height = Math.round(rows * ch * dpr);
    cv.style.aspectRatio = `${W} / ${rows * ch}`;
    cells = [];
    const put = (r, c, g, kind, col = null, order = 0) => { if (g !== ' ') cells.push({ r, c, g, kind, col, at: order }); };
    const line = (r, str, c0, kind, order) => [...str].forEach((g, i) => put(r, c0 + i, g, kind, null, order));
    // bezel
    const top = '+' + '-'.repeat(cols - 2) + '+';
    line(0, top, 0, 'frame', 0);
    line(1, '|', 0, 'frame', 0.05); line(1, '|', cols - 1, 'frame', 0.05);
    ['o', 'o', 'o'].forEach((g, i) => put(1, 3 + i * 2, g, 'dot', ['#FF5F57', '#FEBC2E', '#28C840'][i], 0.3));
    line(1, '~/desk', Math.floor(cols / 2) - 3, 'title', 0.32);
    line(2, '|' + '-'.repeat(cols - 2) + '|', 0, 'frame', 0.1);
    for (let r = 3; r < 3 + IN_R; r++) { line(r, '|', 0, 'frame', r / rows * 0.5); line(r, '|', cols - 1, 'frame', r / rows * 0.5); }
    line(3 + IN_R, top, 0, 'frame', 0.5);
    // stand
    const mid = Math.floor(cols / 2);
    line(4 + IN_R, '|  |', mid - 2, 'frame', 0.55);
    line(5 + IN_R, '|  |', mid - 2, 'frame', 0.58);
    line(6 + IN_R, '/' + '_'.repeat(18) + '\\', mid - 10, 'frame', 0.62);
    // the marks: sampled from shapes drawn at 8px per cell
    const inC = cols - 4, S = 8;
    const lw = 13, lh = Math.round(lw * cw / ch), gap = (inC - lw * 4) / 5;
    const ly = 3 + Math.max(1, Math.floor((IN_R - lh) / 2));
    const off = document.createElement('canvas'); off.width = lw * S; off.height = Math.round(lh * ch / cw * S);
    const g = off.getContext('2d', { willReadFrequently: true });
    MARKS.forEach((draw, k) => {
      g.clearRect(0, 0, off.width, off.height);
      const s = Math.min(off.width, off.height);
      g.save(); g.translate((off.width - s) / 2, (off.height - s) / 2); draw(g, s); g.restore();
      const px = g.getImageData(0, 0, off.width, off.height).data;
      const bw = off.width / lw, bh = off.height / lh;
      const c0 = 2 + Math.round(gap + k * (lw + gap));
      for (let r = 0; r < lh; r++) for (let q = 0; q < lw; q++) {
        let a = 0, R = 0, G = 0, B = 0, n = 0;
        for (let y = Math.floor(r * bh); y < Math.floor((r + 1) * bh); y++) for (let x = Math.floor(q * bw); x < Math.floor((q + 1) * bw); x++) {
          const i = (y * off.width + x) * 4, al = px[i + 3] / 255; n++;
          a += al; R += px[i] * al; G += px[i + 1] * al; B += px[i + 2] * al;
        }
        const cov = a / n;
        if (cov < 0.18) continue;
        const glyph = '.:-=+*#%@'[Math.min(8, Math.round(cov * 8))];
        put(ly + r, c0 + q, glyph, 'mark', [R / a, G / a, B / a], 0.75 + k * 0.16);
      }
    });
    cells.forEach((c) => { c.at += Math.random() * 0.12; });
    return true;
  }

  const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--ink-2').trim() || '#555';
  const lift = ([r, g, b]) => (isDarkTheme() ? [r, g, b].map((v) => Math.round(v + (255 - v) * 0.18)) : [r, g, b].map((v) => Math.round(v * 0.9)));
  function draw(p) {                                          // p: 0 → 1 through the reveal (seconds-ish scale)
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.font = `700 ${cw * 1.32}px "JetBrains Mono", ui-monospace, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const frameInk = ink();
    for (const cell of cells) {
      const d = p - cell.at;
      if (d < 0) continue;
      const scramble = d < 0.07;
      let col = frameInk;
      if (cell.kind === 'mark') col = `rgb(${lift(cell.col).join(',')})`;
      else if (cell.kind === 'dot') col = cell.col;
      else if (cell.kind === 'title' || cell.kind === 'label') col = frameInk;
      c.globalAlpha = cell.kind === 'title' ? 0.7 : 1;
      c.fillStyle = col;
      c.fillText(scramble ? NOISE[(cell.r * 7 + cell.c * 3) % NOISE.length] : cell.g, cell.c * cw + cw / 2, cell.r * ch + ch / 2);
    }
    c.globalAlpha = 1;
  }
  const END = 1.55;
  function frame(now) {
    const p = Math.min(END, (now - t0) / 1000);
    draw(p);
    if (p < END && playing) requestAnimationFrame(frame); else playing = false;
  }
  function play() {
    if (!cells.length && !build()) return;
    shown = true;
    if (reduce) { draw(END); return; }
    t0 = performance.now(); if (!playing) { playing = true; requestAnimationFrame(frame); }
  }
  function hide() { shown = false; playing = false; ctx.clearRect(0, 0, cv.width, cv.height); }
  const isOn = () => chapter?.classList.contains('is-on');
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView && isOn() && !shown) play(); }).observe(wrap);
  if (chapter) new MutationObserver(() => { if (isOn() && inView) { if (!shown) play(); } else if (!isOn()) hide(); }).observe(chapter, { attributes: true, attributeFilter: ['class'] });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { cells = []; if (shown && build()) draw(END); }, 150); });
  addEventListener('themechange', () => { if (shown && !playing) draw(END); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (isOn() && inView && !shown) play(); });
})();

// ---------- about: ASCII scenes that draw in from noise when their chapter comes on ----------
function asciiScene(sel, { ART, KIND, LAYER, END, LEAVES }) {
  const wrap = document.querySelector(sel);
  if (!wrap) return;
  const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d');
  const chapter = wrap.closest('.about-ch');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLS = Math.max(...ART.map((l) => l.length)), ROWS = ART.length;
  const NOISE = '#%*+=-:.';
  const cells = [];
  ART.forEach((line, r) => [...line].forEach((g, c) => {
    const kind = KIND[r][c];
    if (g === ' ' || !kind || kind === ' ') return;
    const [a0, a1] = LAYER[kind];
    cells.push({ r, c, g, kind, at: a0 + (c / COLS) * (a1 - a0) * 0.7 + Math.random() * (a1 - a0) * 0.3 });
  }));
  // one colour per kind of glyph; null hides it (the stars only come out in dark mode)
  const PAL = {
    light: { x: null, s: '#F2A03D', c: '#D9A441', w: '#8A93A6', a: '#4B5567', g: '#F2B33D', d: '#A0560F', b: '#5B7DB8',
      l: '#3F8A4F', t: '#7A4A26', e: '#A0560F', r: '#C9604A', k: '#D9822B', z: '#6B7280',
      h: '#4A2C1F', y: '#4A2C1F', o: '#D8573F', n: '#E0A47A', u: '#2F7FD8', q: '#E0607E', v: '#A9B2C3',
      X: '#D9A441', S: '#2F7FD8', G: '#7BAE63' },
    dark: { x: '#C9CEDC', s: '#F4E3A8', c: '#E8B95A', w: '#7D8599', a: '#A9B2C3', g: '#FFD36B', d: '#E5A05A', b: '#8FAEE0',
      l: '#6FB37E', t: '#B98A64', e: '#E5A05A', r: '#E0806A', k: '#F2B36B', z: '#B8BECC',
      h: '#D9A27A', y: '#D9A27A', o: '#F08A6E', n: '#F0BE96', u: '#7FB6F0', q: '#F38BA8', v: '#7A8194',
      X: '#F4E3A8', S: '#9CC8FF', G: '#5D8A52' },
  };
  let cw = 0, ch = 0, dpr = 1, t0 = 0, playing = false, shown = false;
  function size() {
    const W = wrap.clientWidth;
    if (!W) return false;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = W / COLS; ch = cw * 1.5;
    cv.width = Math.round(W * dpr); cv.height = Math.round(ROWS * ch * dpr);
    cv.style.aspectRatio = `${W} / ${ROWS * ch}`;
    return true;
  }
  function draw(p) {
    const c = ctx, pal = PAL[isDarkTheme() ? 'dark' : 'light'];
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink-2').trim() || '#555';
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.font = `700 ${cw * 1.32}px "JetBrains Mono", ui-monospace, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const cell of cells) {
      const d = p - cell.at;
      if (d < 0) continue;
      const col = pal[cell.kind];
      if (col === null) continue;
      c.fillStyle = col || ink;
      let g = cell.g;
      if (cell.kind === 'v' && p >= END && wisp % 2) g = g === '(' ? ')' : g === ')' ? '(' : g;
      // stars twinkle: a different handful dims on each tick
      c.globalAlpha = cell.kind === 'X' && p >= END && (cell.r * 7 + cell.c * 13 + wisp * 5) % 6 === 0 ? 0.3 : 1;
      c.fillText(d < 0.07 ? NOISE[(cell.r * 7 + cell.c * 3) % NOISE.length] : g, cell.c * cw + cw / 2, cell.r * ch + ch / 2);
    }
    c.globalAlpha = 1;
    if (leaves.length) drawLeaves(c);
  }
  // falling leaves: drift down from the canopy with a little sway and wind, settle, fade, and start again
  const LEAF_GLYPHS = ['%', ',', '`', '~', '*'];
  const LEAF_INK = { light: ['#3F8A4F', '#7BAE63', '#D9A441', '#D9822B'], dark: ['#6FB37E', '#A8D08D', '#E8B95A', '#F2B36B'] };
  const leaves = [];
  function spawn(l = {}, first = false) {
    const { rows: [r0, r1], cols: [c0, c1] } = LEAVES;
    return Object.assign(l, {
      x: c0 + Math.random() * (c1 - c0), y: first ? r0 + Math.random() * (LEAVES.ground - r0) : r0 + Math.random() * (r1 - r0),
      vy: 0.55 + Math.random() * 0.5, wind: 0.25 + Math.random() * 0.55, amp: 0.5 + Math.random() * 0.9,
      f: 1.2 + Math.random() * 1.4, ph: Math.random() * 6.3, t: 0, rest: 0,
      g: LEAF_GLYPHS[Math.floor(Math.random() * LEAF_GLYPHS.length)], k: Math.floor(Math.random() * 4),
    });
  }
  if (LEAVES && !reduce) for (let i = 0; i < LEAVES.count; i++) leaves.push(spawn({}, true));
  let leavesOn = 0;   // fades the leaves in once the tree has drawn
  function stepLeaves(dt) {
    for (const l of leaves) {
      l.t += dt;
      if (l.rest) { l.rest += dt; if (l.rest > 1.2) spawn(l); continue; }
      l.y += l.vy * dt; l.x += l.wind * dt;
      if (l.y >= LEAVES.ground) { l.y = LEAVES.ground; l.rest = 0.001; }
    }
  }
  function drawLeaves(c) {
    const ink = LEAF_INK[isDarkTheme() ? 'dark' : 'light'];
    for (const l of leaves) {
      const sway = l.rest ? 0 : Math.sin(l.t * l.f + l.ph) * l.amp;
      c.globalAlpha = leavesOn * (l.rest ? Math.max(0, 1 - l.rest / 1.2) : Math.min(1, l.t * 2));
      c.fillStyle = ink[l.k];
      c.fillText(l.g, (l.x + sway) * cw + cw / 2, l.y * ch + ch / 2);
    }
    c.globalAlpha = 1;
  }
  // scenes with steam or stars keep moving gently after the reveal
  const steams = cells.some((x) => x.kind === 'v' || x.kind === 'X') && !reduce;
  let wisp = 0, lastWisp = 0, lastT = 0;
  function frame(now) {
    const p = Math.min(END, (now - t0) / 1000);
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    if (leaves.length) {
      if (p > LEAVES.after) { leavesOn = Math.min(1, leavesOn + dt * 1.5); stepLeaves(dt); }
      if (now - lastWisp > 550) { lastWisp = now; wisp++; }
      draw(p);
    }
    else if (p < END) draw(p);
    else if (now - lastWisp > 550) { lastWisp = now; wisp++; draw(END); }
    if (playing && (p < END || steams || leaves.length)) requestAnimationFrame(frame); else playing = false;
  }
  function play() {
    if (!cw && !size()) return;
    shown = true;
    if (reduce) { draw(END); return; }
    t0 = performance.now(); lastT = 0; leavesOn = 0; if (!playing) { playing = true; requestAnimationFrame(frame); }
  }
  function hide() { shown = false; playing = false; ctx.clearRect(0, 0, cv.width, cv.height); }
  const isOn = () => chapter?.classList.contains('is-on');
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView && isOn() && !shown) play(); }).observe(wrap);
  if (chapter) new MutationObserver(() => { if (isOn() && inView) { if (!shown) play(); } else if (!isOn()) hide(); }).observe(chapter, { attributes: true, attributeFilter: ['class'] });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (size() && shown) draw(END); }, 150); });
  addEventListener('themechange', () => { if (shown && !playing) draw(END); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (isOn() && inView && !shown) play(); });
}

// the intro: a girl and her cat on a bench beside a tree, seen from behind
asciiScene('.about-girl', {
  ART: [
    "      .-~~~-.",
    "   .-(  %%  %)-.",
    "  ( %%%  %%%  %% )",
    " ( %%  %%%%  %%%  )",
    "  '-.%%%  %%%.-'",
    "      '~|  |~'",
    "        |  |      .@@.",
    "        |  |     (@@@@)    /\\_/\\",
    "        |  |     /@@@@\\    (   )",
    "        |  |   =|==========|= )",
    "        |  |   =============|=(",
    "       /    \\   |           |",
  ],
  // one letter per glyph: x star, s sun, c cloud, b bird, m mountain, n hill, w lake,
  // g grass, l leaves, t trunk, e bench, h hair, o shirt, k cat
  KIND: [
    "      lllllll",
    "   lll  ll  llll",
    "  l lll  lll  ll l",
    " l ll  llll  lll  l",
    "  llllll  llllll",
    "      llt  tll",
    "        t  t      hhhh",
    "        t  t     hhhhhh    kkkkk",
    "        t  t     ohhhho    k   k",
    "        t  t   eeeeeeeeeeeeee k",
    "        t  t   eeeeeeeeeeeeeeek",
    "       t    t   e           e",
  ],
  // the tree grows first, then the bench, then her, and the cat last
  LAYER: { t: [0, 0.3], l: [0.15, 0.45], e: [0.4, 0.6], h: [0.6, 0.8], o: [0.6, 0.8], k: [0.75, 0.95] },
  END: 1.1,
  // leaves let go under the canopy and drift right on the breeze, toward the bench
  LEAVES: { count: 9, rows: [2, 5], cols: [2, 17], ground: 11, after: 0.45 },
});

// "What I spend my days on.": a cozy corner, her at a small table with a warm mug in both hands
asciiScene('.about-coffee', {
  ART: [
    "                               |",
    "                               |",
    "                             .-'-.            ___   _",
    "                            /_____\\          (   ) \\|/",
    "                              ' . '          |||||| |/",
    "                             .  .  .        [==========]",
    "                          .@@@@@@@.          ||| |||| .-.",
    "                         @@@.---.@@@        [==========]",
    "                         @@( ^ ^ )@@",
    "                         @@ \\ ~ / @@",
    "                       .-'@@'---'@@'-.",
    "                      /      ) ) )    \\",
    "            .        /      .-----.    \\",
    "            |       (     (o|     |o)   )       |\\_/|",
    "           [_]       \\     (|  v  |)   /       ( -.- )",
    "       _______________________________________________",
    "      /                                               \\",
    "     /_________________________________________________\\",
    "       ||                                           ||",
    "       ||                                           ||",
    "   ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~",
  ],
  // a lamp, g lamplight, d shelf, b books, l plant, t table, r rug,
  // k candle, z cat, h hair, f face, y eyes, o sweater, n hands, u mug, q mug heart, v steam
  KIND: [
    "                               a",
    "                               a",
    "                             aaaaa            lll   l",
    "                            aaaaaaa          l   l lll",
    "                              g g g          bbbbbl ll",
    "                             g  g  g        dddddddddddd",
    "                          fhhhhhhhf          bbb bbbb uuu",
    "                         hhhfffffhhh        dddddddddddd",
    "                         hhf y y fhh",
    "                         hh f f f hh",
    "                       ooohhooooohhooo",
    "                      o      v v v    o",
    "            g        o      uuuuuuu    o",
    "            k       o     nnu     unn   o       zzzzz",
    "           kkk       o     nu  q  un   o       z zzz z",
    "       ttttttttttttttttttttttttttttttttttttttttttttttt",
    "      t                                               t",
    "     ttttttttttttttttttttttttttttttttttttttttttttttttttt",
    "       tt                                           tt",
    "       tt                                           tt",
    "   rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
  ],
  LAYER: { c: [0, 0.3], w: [0, 0.3], x: [0.1, 0.3], s: [0.1, 0.3], a: [0.2, 0.4], g: [0.3, 0.45], d: [0.25, 0.5], b: [0.3, 0.5],
    l: [0.3, 0.5], t: [0.3, 0.55], r: [0.3, 0.55], k: [0.5, 0.7], z: [0.5, 0.7], h: [0.55, 0.8], f: [0.55, 0.8], y: [0.7, 0.8],
    o: [0.65, 0.85], n: [0.8, 0.95], u: [0.8, 0.95], q: [0.85, 0.95], v: [0.95, 1.1] },
  END: 1.2,
});

// "Where I've grown so far.": lying in the grass with her cat, looking up at the stars
asciiScene('.about-stars', {
  ART: [
    "  .        *          .            +          .  .-.     *",
    "       +         .          *           .       (  (      .",
    "  *          .          .         +          .   '-'",
    "      .   -----*             .           .              +",
    "  .             .      *          .    *       .     .",
    "       +              .       .        *     .         .",
    "            *     .                 .                 *",
    "     .                   +                   .",
    "               .@@@@@.",
    "            .@@@@@@@@@@.  .-.                         /\\_/\\",
    "           @@@@@@@@@@@@( '  )___.--.    /\\           ( ^ ^ )",
    "          @@@@@@@@@@@@@@\\_ /  ___   '--'  \\___       (  w  )_",
    " ,.,'\",.,'\"@@@@@@@@@@@@@@'--'---'  '------------'.,'\"(_)_(_)_)\",.,'\"",
    "'\",.,'\",.,'\",.,'\",.,'\",.,'\",.,'\",.,'\",.,'\",.,'\",.,'\",.,'\",.,'\",.,'\",",
  ],
  // X stars, s moon, S shooting star, h hair, f face, y eye, o her, z cat, G grass
  KIND: [
    "  X        X          X            X          X  sss     X",
    "       X         X          X           X       s  s      X",
    "  X          X          X         X          X   sss",
    "      X   SSSSSS             X           X              X",
    "  X             X      X          X    X       X     X",
    "       X              X       X        X     X         X",
    "            X     X                 X                 X",
    "     X                   X                   X",
    "               hhhhhhh",
    "            ohhhhhhhhhhf  ffo                         zzzzz",
    "           hhhhhhhhhhhhf f  oooooooo    oo           z z z z",
    "          hhhhhhhhhhhhhhff f  ooo   oooo  oooo       z  z  zz",
    " GGGGGGGGGohhhhhhhhhhhhhhfffooooo  oooooooooooooGGGGGzzzzzzzzzGGGGGG",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
  ],
  LAYER: { X: [0, 0.4], s: [0.1, 0.35], G: [0.3, 0.55], h: [0.5, 0.75], f: [0.55, 0.75], y: [0.7, 0.8], o: [0.55, 0.8],
    z: [0.75, 0.95], S: [0.95, 1.1] },
  END: 1.2,
});

/* ---------- contact: clicking the email copies it instead of opening a mail app ---------- */
(() => {
  const a = document.querySelector('.contact-mail');
  if (!a || !navigator.clipboard) return;          // no clipboard API: the mailto link still works
  const status = document.querySelector('[data-mail-status]');
  const addr = a.getAttribute('href').replace(/^mailto:/, '');
  let t = 0;
  a.addEventListener('click', async (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // modified clicks keep the normal link behaviour
    e.preventDefault();
    try { await navigator.clipboard.writeText(addr); } catch { location.href = a.href; return; }
    if (status) status.textContent = 'Email address copied';
    a.dataset.cursor = 'copied!';
    a.dispatchEvent(new MouseEvent('mouseenter'));   // refresh the cursor label while still hovering
    clearTimeout(t);
    t = setTimeout(() => { if (status) status.textContent = ''; }, 1600);
  });
  a.addEventListener('mouseleave', () => { a.dataset.cursor = 'copy email'; });
})();

/* ---------- visitor counter: one visit per browser session. Stays hidden if the counter can't be reached ---------- */
(async () => {
  const el = document.querySelector('[data-visits]');
  try {
    const counted = sessionStorage.getItem('counted');
    const res = await fetch('/api/visits', { method: counted ? 'GET' : 'POST' });
    const { visits } = await res.json();
    if (!res.ok || !Number.isInteger(visits)) return;
    sessionStorage.setItem('counted', '1');
    el.textContent = `{ visitor no. ${String(visits).padStart(6, '0')} }`;
    el.hidden = false;
  } catch { /* no number is better than a wrong one */ }
})();

/* ---------- contact form: sent by the team's contact service, checked for bots by Cloudflare Turnstile ----------
   Turnstile loads only when someone opens the form, and stays invisible unless it needs a click. */
(() => {
  const form = document.querySelector('.write-form');
  if (!form) return;
  const status = form.querySelector('[data-write-status]'), button = form.querySelector('button'), box = form.querySelector('[data-human]');
  const FAILED = 'That did not work. Please use the email address above.';
  let widget, token = '', waiting = false;
  const stop = (text) => { waiting = false; button.disabled = false; status.textContent = text; };

  const load = () => {
    if (document.getElementById('turnstile')) return;
    const js = document.createElement('script');
    js.id = 'turnstile'; js.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    js.onload = () => {
      widget = turnstile.render(box, {
        sitekey: form.dataset.sitekey, theme: isDarkTheme() ? 'dark' : 'light', appearance: 'interaction-only',
        callback: (t) => { token = t; if (waiting) send(); },
        'expired-callback': () => { token = ''; },
        'error-callback': () => { token = ''; if (waiting) stop(FAILED); },
      });
    };
    js.onerror = () => { js.remove(); if (waiting) stop(FAILED); };   // removed, so the next try loads it again
    document.head.append(js);
  };

  async function send() {
    waiting = false;
    const data = { ...Object.fromEntries(new FormData(form)), 'cf-turnstile-response': token };
    let text = FAILED;
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (res.ok) { form.reset(); text = 'Sent, thank you!'; }
      else if (res.status === 429) text = 'Too many messages. Please wait a minute.';
    } catch { /* offline: say it failed */ }
    stop(text);
    token = ''; turnstile.reset(widget);                              // a check works for one message only
  }

  // the modal. What was typed stays put if it is closed and opened again
  const dlg = document.getElementById('write-modal'), opener = document.querySelector('.write-open'), root = document.documentElement;
  let closing = false;
  const open = () => {
    if (dlg.open) return;
    load();
    root.style.setProperty('--sbw', `${innerWidth - root.clientWidth}px`);
    root.classList.add('pm-open'); document.body.style.paddingRight = 'var(--sbw)';
    dlg.showModal();
    // start in the first field, except on touch, where that would throw the keyboard up at once
    (matchMedia('(pointer: fine)').matches ? form.elements.name : dlg.querySelector('.pm-close')).focus({ focusVisible: false });
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-in')));
  };
  const close = () => {
    if (!dlg.open || closing) return;
    closing = true; dlg.classList.remove('is-in');
    setTimeout(() => {
      dlg.close(); closing = false;
      root.classList.remove('pm-open'); document.body.style.paddingRight = '';
      opener.focus({ preventScroll: true, focusVisible: false });
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 160 : 320);
  };
  opener.addEventListener('click', open);
  dlg.addEventListener('click', (e) => { if (e.target.closest('[data-write="close"]')) close(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (button.disabled) return;
    button.disabled = true; status.textContent = 'Sending…';
    if (token) send(); else { waiting = true; load(); }
  });
})();

/* ---------- send button: turns to ASCII on hover, then the words settle back out of it ---------- */
(() => {
  const btn = document.querySelector('.write-send');
  if (!btn) return;
  const label = btn.querySelector('.ws-label'), field = btn.querySelector('.ws-field');
  const WORDS = label.textContent, NOISE = '/\\+*=:.-{}<>#%';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const glyph = () => NOISE[Math.random() * NOISE.length | 0];
  let timer = 0, step = 0, cells = [], cols = 0;

  const fill = () => {                                   // enough characters to cover the button at any width
    cols = Math.ceil(btn.clientWidth / 6) + 2;
    cells = Array.from({ length: cols * Math.ceil(btn.clientHeight / 12) }, glyph);
  };
  const paint = () => {
    let out = '';
    for (let i = 0; i < cells.length; i += cols) out += (i ? '\n' : '') + cells.slice(i, i + cols).join('');
    field.textContent = out;
  };
  const stop = () => { clearInterval(timer); timer = 0; label.textContent = WORDS; btn.classList.remove('is-ascii'); };
  const start = () => {
    if (btn.disabled) return;
    clearInterval(timer); fill(); paint(); btn.classList.add('is-ascii');
    if (still.matches) return;
    step = 0;
    timer = setInterval(() => {
      if (btn.disabled || !btn.offsetWidth) { stop(); return; }   // sending, or the modal was closed
      step++;
      const set = (step - 3) * 1.3;                      // letters lock in from the left
      label.textContent = [...WORDS].map((ch, i) => (ch === ' ' || i < set ? ch : glyph())).join('');
      for (let n = cells.length / 12; n > 0; n--) cells[Math.random() * cells.length | 0] = glyph();   // slow shimmer
      paint();
    }, 50);
  };
  btn.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') start(); });
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) start(); });
  btn.addEventListener('blur', stop);
})();
