/* Small shared helpers: DOM, springs, drags, lattice confetti. */
(function () {
  'use strict';
  const K = window.Kit = {};
  K.el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  K.$ = (s, r = document) => r.querySelector(s); K.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  K.clamp = (v, a, b) => Math.min(b, Math.max(a, v)); K.lerp = (a, b, t) => a + (b - a) * t;
  K.OUT = 'cubic-bezier(.23,1,.32,1)'; K.IO = 'cubic-bezier(.77,0,.175,1)'; K.SPR = 'cubic-bezier(.34,1.4,.5,1)';
  K.wait = ms => new Promise(r => setTimeout(r, ms));
  /* runs f once n has been on screen for a moment, so nothing plays itself out while you scroll past */
  K.seen = (n, f, th = .5) => { let t; const io = new IntersectionObserver(e => { clearTimeout(t); if (e[e.length - 1].isIntersecting) t = setTimeout(() => { io.disconnect(); f(); }, 260); }, { threshold: th }); io.observe(n); return { disconnect() { clearTimeout(t); io.disconnect(); } }; };
  const bez = (a, b, c, d) => x => { let t = x; for (let i = 0; i < 7; i++) { const u = 1 - t, f = 3 * u * u * t * a + 3 * u * t * t * c + t * t * t - x, g = 3 * u * u * a + 6 * u * t * (c - a) + 3 * t * t * (1 - c); if (Math.abs(g) < 1e-5) break; t = Math.min(1, Math.max(0, t - f / g)); } const u = 1 - t; return 3 * u * u * t * b + 3 * u * t * t * d + t * t * t; };
  const go = bez(.77, 0, .175, 1), rise = bez(.2, .6, .4, 1), fall = bez(.5, 0, .8, .5);
  /* One jump from here to there, as points along a single path: [{ x, y }], starting at 0,0. Sideways it's an arc. Going up he
     clears the thing first and comes down onto it; going down he steps off before he drops. side pushes him out around it. */
  K.leap = (dx, dy, { h = 34, side = 0, n = 30 } = {}) => { const st = Math.abs(dy) / (Math.hypot(dx, dy) || 1), c = t => 1 - (1 - t) ** 3; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, e = go(t), v = dy < 0 ? c(Math.min(1, t / .7)) : 1 - c(Math.min(1, (1 - t) / .7)), arc = t < .5 ? rise(t * 2) : 1 - fall(t * 2 - 1); return { x: dx * e + side * st * Math.sin(Math.PI * t), y: dy * (e * (1 - st) + v * st) - h * arc }; }); };
  /* past the edge, every extra pixel moves less */
  K.rubber = (v, a, b, k = 60) => v < a ? a - k * (1 - Math.exp((v - a) / k)) : v > b ? b + k * (1 - Math.exp((b - v) / k)) : v;
  K.spring = (from, to, cb, o = {}) => {
    let x = from, v = o.v || 0, t = performance.now(), dead = false, k = o.k || 260, c = o.c || 26;
    if (reduced()) { cb(to); o.done?.(); return { stop() {}, get v() { return 0; } }; }
    const f = n => { if (dead) return; let dt = Math.min(.032, (n - t) / 1000); t = n; for (let i = 0; i < 4; i++) { const h = dt / 4; v += (-k * (x - to) - c * v) * h; x += v * h; } if (Math.abs(x - to) < (o.eps || .05) && Math.abs(v) < (o.eps || .05) * 20) { cb(to); o.done?.(); return; } cb(x); requestAnimationFrame(f); };
    requestAnimationFrame(f); return { stop() { dead = true; }, get v() { return v; }, get x() { return x; } };
  };
  K.drag = (node, h) => {
    let id = null, sx, sy, pts = [];
    node.addEventListener('pointerdown', e => { if (id !== null || e.button) return; if (h.start && h.start(e) === false) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; pts = [[e.timeStamp, sx, sy]]; try { node.setPointerCapture(id); } catch (_) {} });
    node.addEventListener('pointermove', e => { if (e.pointerId !== id) return; pts.push([e.timeStamp, e.clientX, e.clientY]); if (pts.length > 6) pts.shift(); const a = pts[0], dt = Math.max(1, e.timeStamp - a[0]); h.move({ dx: e.clientX - sx, dy: e.clientY - sy, x: e.clientX, y: e.clientY, vx: (e.clientX - a[1]) / dt * 1000, vy: (e.clientY - a[2]) / dt * 1000, e }); });
    const end = e => { if (e.pointerId !== id) return; id = null; const a = pts[0], b = pts[pts.length - 1], dt = Math.max(1, b[0] - a[0]), stale = e.timeStamp - b[0] > 80; h.end?.({ dx: e.clientX - sx, dy: e.clientY - sy, x: e.clientX, y: e.clientY, vx: stale ? 0 : (b[1] - a[1]) / dt * 1000, vy: stale ? 0 : (b[2] - a[2]) / dt * 1000, tap: Math.hypot(e.clientX - sx, e.clientY - sy) < 6, cancel: e.type === 'pointercancel' }); };
    node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
  };
  /* confetti made of lattice cells, thrown from a point */
  K.burst = (x, y, n = 34, colors = ['#FF5516', '#FFA766', '#7FC1FF', '#000048']) => {
    if (reduced()) return; const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:900;overflow:hidden'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box);
    for (let i = 0; i < n; i++) { const c = document.createElement('i'), s = 6 + Math.random() * 7, a = -Math.PI / 2 + (Math.random() - .5) * 2.3, p = 120 + Math.random() * 210, tx = Math.cos(a) * p, ty = Math.sin(a) * p, r = (Math.random() - .5) * 540;
      c.style.cssText = `position:absolute;left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;border-radius:${s * .26}px;background:${colors[i % colors.length]}`; box.appendChild(c);
      c.animate([{ transform: 'scale(.4)', easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `translate(${tx}px,${ty}px) rotate(${r * .5}deg)`, offset: .4, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${tx * 1.25}px,${ty + 330 + Math.random() * 160}px) rotate(${r}deg)`, opacity: 1, offset: .92 }, { transform: `translate(${tx * 1.27}px,${ty + 420}px) rotate(${r}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 500, fill: 'forwards' }); }
    setTimeout(() => box.remove(), 1900);
  };
  /* Big letters carry empty space on their left, so a large title looks indented next to small text.
     This finds the first letter of every line and pulls it back until the ink itself sits on the column edge. */
  K.optical = nodes => {
    const cx = document.createElement('canvas').getContext('2d'), wrap = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3 && c.nodeValue.trim()) { const f = document.createDocumentFragment(); c.nodeValue.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = t; f.append(s); } }); c.replaceWith(f); } else if (c.nodeType === 1 && c.matches('.nb,strong')) wrap(c); }); };
    /* titles are split into words and keep their plain name for screen readers; body text only gives up its first word */
    const first = n => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode()) && !t.nodeValue.trim()); if (!t) return; const m = t.nodeValue.match(/^(\s*)(\S+)/), rest = t.splitText(m[1].length), s = document.createElement('span'); rest.splitText(m[2].length); s.className = 'wd'; rest.replaceWith(s); s.append(rest); };
    nodes.forEach(n => { if (n.tagName === 'H1') { n.setAttribute('aria-label', n.textContent.trim().replace(/\s+/g, ' ')); wrap(n); } else first(n); }); let memo = {}; const br = (w, v) => { const t = w.closest('.nb') || w; let b = t.previousElementSibling; if (!b || !b.matches('.obr')) { if (!v) return; b = document.createElement('br'); b.className = 'obr'; t.before(b); } b.style.display = v ? '' : 'none'; };
    /* draw the letter and look for its first dark column; the font's own numbers are a few pixels out at title sizes */
    const inkOf = (ch, font, size) => memo[ch + font] ??= (() => { const w = Math.ceil(size * 1.6), h = Math.ceil(size * 1.8), k = Math.min(4, 1200 / w), o = Math.ceil(size * .3); cx.canvas.width = w * k; cx.canvas.height = h * k; cx.setTransform(k, 0, 0, k, 0, 0); cx.font = font; cx.fillText(ch, o, size * 1.25); const d = cx.getImageData(0, 0, cx.canvas.width, cx.canvas.height).data, W = cx.canvas.width, H = cx.canvas.height; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (d[(y * W + x) * 4 + 3] > 110) return x / k - o; return 0; })();
    const pull = w => { const c = getComputedStyle(w); w.style.marginLeft = Math.min(0, -inkOf(w.textContent[0], `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`, parseFloat(c.fontSize))).toFixed(2) + 'px'; };
    const fit = () => nodes.forEach(n => {
      n.style.textWrap = ''; const ws = K.$$('.wd', n); ws.forEach(w => { w.style.marginLeft = ''; br(w, false); }); if (getComputedStyle(n).textAlign === 'center') return; if (n.tagName !== 'H1') { if (ws[0]) pull(ws[0]); return; }
      let y = -1e9; const first = ws.filter(w => { const t = w.getBoundingClientRect(), on = t.top > y + t.height * .5; if (on) y = t.top; return on; });
      n.style.textWrap = 'wrap'; first.forEach((w, i) => { if (i) br(w, true); pull(w); });
    });
    fit(); let live = true; document.fonts?.load('600 40px Geologica').then(() => { if (live) { memo = {}; fit(); } }); addEventListener('resize', fit); return () => { live = false; removeEventListener('resize', fit); };
  };
  /* the plain characters, for places that don't take tags */
  K.text = h => { const t = document.createElement('textarea'); t.innerHTML = Words.plain(h); return t.value; };
  K.center = n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  K.swap = (n, html, dir = 1) => { if (reduced()) { n.innerHTML = html; return; } n.getAnimations().forEach(a => a.cancel()); n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-8 * dir}px)` }], { duration: 110, easing: 'ease-out' }).onfinish = () => { n.innerHTML = html; n.animate([{ opacity: 0, transform: `translateX(${10 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: K.OUT }); }; };
  K.icon = { next: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l5 5-5 5"/></svg>', prev: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4L6 9l5 5"/></svg>', redo: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9a5.2 5.2 0 105.2-5.2A5.6 5.6 0 005 5.7L4 6.8M4 3.6v3.2h3.2"/></svg>', up: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4"/></svg>', down: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v10M4 9l4 4 4-4"/></svg>', play: '<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.5 3.9v12.2a.8.8 0 001.2.7l9.6-6.1a.8.8 0 000-1.4L7.7 3.2a.8.8 0 00-1.2.7z"/></svg>', pause: '<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="4.5" y="3.5" width="4" height="13" rx="1.3"/><rect x="11.5" y="3.5" width="4" height="13" rx="1.3"/></svg>', check: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>', copy: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="2"/><path d="M10.5 5.5v-1a2 2 0 00-2-2h-4a2 2 0 00-2 2v4a2 2 0 002 2h1"/></svg>' };
})();
