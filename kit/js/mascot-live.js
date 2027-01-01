/* Brings a mascot to life: gaze, blink, moods that change mid-blink, a lid on springs, and a temper. */
(function () {
  'use strict';
  const MX = window.Mascots, E = window.Ease, OUT = 'cubic-bezier(.23,1,.32,1)', SINE = 'cubic-bezier(.4,0,.55,1)', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rm = matchMedia('(prefers-reduced-motion: reduce)'), canHover = matchMedia('(hover: hover) and (pointer: fine)');
  const live = new Set(); let px = innerWidth / 2, py = innerHeight / 3, last = performance.now(), running = false;
  const io = new IntersectionObserver(es => es.forEach(e => { const m = e.target.__mx; if (m) { m.on = e.isIntersecting; e.target.classList.toggle('live', m.on); if (m.on) kick(); } }), { rootMargin: '80px' });
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; last = performance.now(); live.forEach(m => m.doze && m.wake()); kick(); }, { passive: true });
  function kick() { if (!running && !rm.matches) { running = true; requestAnimationFrame(tick); } }
  function tick() {
    let busy = false;
    live.forEach(m => { if (!m.el.isConnected) { io.unobserve(m.el); live.delete(m); clearTimeout(m.bt); clearTimeout(m.mt); return; } if (m.on && m.gaze()) busy = true; });
    if (busy) requestAnimationFrame(tick); else running = false;
  }
  setInterval(() => { if (performance.now() - last > 40000) live.forEach(m => { if (m.on && !m.doze && m.mood === 'idle' && m.sleepy) { m.doze = true; m.setMood('sleep'); } }); }, 5000);

  /* The folder's body. Four springs: how open the lid is, how far the papers are out, the squash, and the hop.
     Everything pushes the springs and nothing restarts them, so you can click, drag or interrupt at any point. */
  class Rig {
    constructor(m, over) { this.m = m; this.g = Object.assign({ lean0: MX.M[m.id].g.lean || 0 }, MX.M[m.id].g, over); this.l = new E.Spring(this.g.lean || 0).tune(.5, .25); this.base = { o: 0, p: 0, l: this.g.lean || 0 }; this.o = new E.Spring(); this.p = new E.Spring(); this.s = new E.Spring().tune(.42, .4); this.y = new E.Spring().tune(.5, .3); this.t = 0; this.q = []; this.run = false; this.held = false; this.grab(); }
    grab() { const q = s => this.m.svg.querySelector(s); this.n = { l1: q('.mx-l1'), l2: q('.mx-l2'), l3: q('.mx-l3'), rig: q('.mx-rig'), ball: q('.mx-ball'), sh: q('.mx-shadow'), pg: [...this.m.svg.querySelectorAll('.mx-pg')] }; }
    at(t, f) { this.q.push([this.t + t, f]); this.wake(); }
    clear() { this.q.length = 0; }
    wake() { if (!this.run) { this.run = true; let n0 = performance.now(); const f = n => { if (!this.m.el.isConnected) { this.run = false; return; } const dt = Math.min(.034, (n - n0) / 1000) * E.speed; n0 = n; this.step(dt); if (this.q.length || this.held || ![this.o, this.p, this.s, this.y, this.l].every(s => s.still)) requestAnimationFrame(f); else { [this.o, this.p, this.s, this.y, this.l].forEach(s => { s.x = s.to; s.v = 0; }); this.draw(); this.run = false; } }; requestAnimationFrame(f); } }
    step(dt) {
      this.t += dt; const due = this.q.filter(x => x[0] <= this.t); if (due.length) { this.q = this.q.filter(x => x[0] > this.t); due.forEach(x => x[1]()); }
      const b = E.lid.closeB; [this.o, this.p, this.s, this.y, this.l].forEach(s => s.step(dt));
      /* the lid can't pass through the back: it knocks, and the knock goes into the body */
      if (this.o.x < 0) { const v = -this.o.v; this.o.x = 0; this.o.v = v * b; if (v > .5) this.s.v += v * .22; }
      if (this.y.x > 0) { const v = this.y.v; this.y.x = 0; this.y.v = 0; if (v > 40) this.s.v += v * .006; }
      this.draw();
    }
    draw() {
      const g = Object.assign({}, this.g, { lean: this.l.x }), L = MX.lid(g, this.o.x), pg = (this.g.pg0 || 0) + this.p.x, n = this.n, S = clamp(this.s.x, -.3, .4), tilt = clamp(this.o.v * .012, -.05, .05);
      n.l1.setAttribute('d', L.lid); n.l2.setAttribute('d', L.shade); n.l3.setAttribute('d', L.gloss); n.rig.setAttribute('transform', MX.rigT(g, L, pg));
      MX.sheets(this.g, pg).forEach((p, i) => n.pg[i].setAttribute('transform', MX.pgT({ ...p, r: p.r + (this.g.on === 'page' ? 0 : this.p.v * (i % 2 ? .5 : -.7)) })));
      n.ball.style.transform = `translateY(${this.y.x.toFixed(2)}px) scale(${(1 + S * .62 - tilt * .3).toFixed(4)},${(1 - S + tilt).toFixed(4)})`; if (n.sh) n.sh.style.transform = `scale(${(1 + this.y.x * .006).toFixed(3)})`;
    }
    /* open, stay, close. The lid leads on the way out and the papers lead on the way back in. */
    open(o = {}) {
      const c = Object.assign({}, E.lid, o); this.clear(); this.s.v += .55;
      this.at(.05, () => this.o.go(c.wide, c.open, c.openB)); this.at(.05 + c.lag, () => this.p.go(1, c.open * 1.05, c.openB * .8)); if (c.hold !== Infinity) this.at(c.open + c.hold, () => this.close(c));
    }
    close(o) { const c = o || E.lid, b = this.base; this.clear(); this.p.go(b.p, c.close * .8, 0); this.at(c.lag, () => this.o.go(this.base.o, c.close, c.closeB)); }
    /* where he settles when nothing is happening: lid, papers, lean. Scenes move this; everything else returns to it. */
    rest(t, dur = .5, b = .22) { Object.assign(this.base, t); const k = this.base; if (rm.matches) { this.o.x = this.o.to = k.o; this.p.x = this.p.to = k.p; this.l.x = this.l.to = k.l; return this.draw(); } if (!this.q.length && !this.held) { this.o.go(k.o, dur, b); this.p.go(k.p, dur, b); } this.l.go(k.l, dur, b); this.wake(); }
    /* take something in: open, wait for it, shut on it */
    gulp(d = .26) { this.clear(); this.o.go(.95, .2, .08); this.at(d, () => { this.o.go(this.base.o, .26, 0); this.s.v += 1.5; }); }
    shake() { this.l.tune(.34, .78); this.l.v += 430; this.wake(); }
    nod() { this.clear(); this.o.v += 2.3; this.at(.24, () => { this.o.v += 1.8; }); }
    ajar(v) { if (this.q.length || this.o.to > .3) return; const b = this.base; this.o.go(b.o + v, .32, .1); this.p.go(b.p + (v ? .22 : 0), .36, .1); this.wake(); }
    bump(k = 1) { const b = this.base; if (!this.q.length) { this.o.go(b.o, .5, .1); this.p.go(b.p, .5, .2); } this.o.v += 2.4 * k; this.p.v += 3.2 * k; this.s.v -= 1.1 * k; this.wake(); }
    hop(h = 26) { this.s.v += 1.4; this.at(.09, () => { this.s.v -= 3; this.y.tune(.44, .1); this.y.v -= h * 16; }); }
    /* a drag maps straight to the lid: no spring while the finger is down */
    hold(v) { this.clear(); this.held = true; this.o.x = this.o.to = v; this.o.v = 0; this.p.go(clamp(v * 1.15 - .1, 0, 1.1), .18, 0); this.wake(); }
    drop(v) { this.held = false; this.o.v = clamp(v, -9, 9); const c = E.lid; this.o.go(this.base.o, c.close, c.closeB); this.p.go(this.base.p, c.close * .8, 0); this.wake(); }
  }

  class Live {
    constructor(el, id, o) {
      this.el = el; this.id = id; this.o = o || {}; this.mood = this.o.mood || 'idle'; this.base = this.mood; this.x = this.y = 0; this.pokes = 0; this.sleepy = this.o.sleepy !== false; this.on = true;
      const V = MX.vars(id, o.colour, o.on); for (const k in V) el.style.setProperty(k, V[k]);
      const g = this.o.g || null;
      el.__mx = this; el.classList.add('mascot', 'live'); el.innerHTML = MX.svg(id, this.mood, { label: !this.o.decor ? undefined : false, g, prop: this.o.prop }); this.svg = el.firstElementChild; this.grab(); this.rig = new Rig(this, this.o.g);
      live.add(this); io.observe(el); this.blink(); kick();
      if (el.tagName === 'BUTTON' && !this.o.quiet) {
        if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'Poke ' + MX.M[id].name); el.addEventListener('click', () => { if (this.skip) { this.skip = false; return; } this.poke(); });
        if (this.rig && !rm.matches) { el.addEventListener('pointerenter', () => { if (canHover.matches) this.rig.ajar(.13); }); el.addEventListener('pointerleave', () => { if (!this.rig.held) this.rig.ajar(0); }); el.addEventListener('pointerdown', () => { this.rig.s.to = .06; this.rig.wake(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, () => { this.rig.s.to = 0; this.rig.wake(); })); }
        if (this.rig && this.o.drag) this.pull();
      }
    }
    /* a page you left and came back to: pick up where he was */
    revive() { if (live.has(this)) return; live.add(this); io.unobserve(this.el); io.observe(this.el); this.blink(); kick(); }
    q(s) { return this.svg.querySelector(s); } qa(s) { return [...this.svg.querySelectorAll(s)]; }
    grab() { this.face = this.q('.mx-face'); this.head = this.q('.mx-head'); this.pup = this.qa('.mx-pupil'); }
    /* pull the lid down with your finger */
    pull() { const el = this.el; el.style.touchAction = 'none'; let id = null, y0, pts, moved; el.addEventListener('pointerdown', e => { id = e.pointerId; y0 = e.clientY; pts = [[e.timeStamp, 0]]; moved = false; try { el.setPointerCapture(id); } catch (_) {} });
      el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = (e.clientY - y0) / (el.clientHeight * .36); if (!moved && Math.abs(e.clientY - y0) < 7) return; if (!moved) { moved = true; this.setMood('wow'); } const v = d < 0 ? 0 : d < 1 ? d : 1 + (1 - Math.exp(1 - d)) * .16; pts.push([e.timeStamp, v]); if (pts.length > 5) pts.shift(); this.rig.hold(v); });
      const up = e => { if (e.pointerId !== id) return; id = null; if (!moved) return; this.skip = e.type === 'pointerup'; setTimeout(() => this.skip = false, 60); const a = pts[0], b = pts[pts.length - 1], dt = Math.max(16, b[0] - a[0]); this.rig.drop((b[1] - a[1]) / dt * 1000); this.setMood('happy', 1100); this.base = 'idle'; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }
    /* how he gets along a line: small hops, both feet together. v is how fast; 0 lets him land */
    walk(v) {
      if (v && this.gait && Math.abs(v - this.pace) < .35) return; const A = this.q('.mx-all'), now = this.gait && getComputedStyle(A).transform; this.gait?.forEach(a => a.cancel()); this.gait = null; this.pace = v; if (rm.matches) return;
      if (!v) { if (now && now !== 'none') A.animate([{ transform: now, easing: 'ease-in' }, { transform: 'scale(1.1,.86)', offset: .4, easing: 'ease-out' }, { transform: 'none' }], { duration: 300 }); return; }
      const d = Math.min(460, Math.max(190, 560 / v)) / E.speed, o = { duration: d, iterations: Infinity }, up = 'cubic-bezier(.2,.6,.4,1)', dn = 'cubic-bezier(.5,0,.8,.5)'; this.gait = [A.animate([{ transform: 'scale(1.07,.92)', easing: up }, { transform: 'translateY(-16px) scale(.98,1.03)', offset: .5, easing: dn }, { transform: 'scale(1.07,.92)' }], o)];
      ['.mx-legL', '.mx-legR'].forEach(s => { const L = this.q(s); if (L) this.gait.push(L.animate([{ transform: 'none', easing: up }, { transform: 'translateY(-4px)', offset: .5, easing: dn }, { transform: 'none' }], o)); });
    }
    lookAt(x, y) { this.tx = x; this.ty = y; kick(); } lookFree() { this.tx = undefined; kick(); }
    gaze() {
      const r = this.el.getBoundingClientRect(); if (!r.width) return false;
      const dx = (this.tx ?? px) - (r.left + r.width / 2), dy = (this.ty ?? py) - (r.top + r.height * .55), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      const gx = dx / d * k, gy = dy / d * k; this.x += (gx - this.x) * .14; this.y += (gy - this.y) * .14;
      const R = (MX.M[this.id].face?.r || 14); const a = this.x, b = this.y;
      /* eyes lead, the face follows, the head follows less: that difference is what reads as depth */
      this.pup.forEach(p => p.style.transform = `translate(${(a * R * .3).toFixed(2)}px,${(b * R * .28).toFixed(2)}px)`);
      if (this.face) this.face.style.transform = `translate(${(a * 5).toFixed(2)}px,${(b * 3.6).toFixed(2)}px)`;
      if (this.head) this.head.style.transform = `translate(${(a * 1.8).toFixed(2)}px,${(b * 1.2).toFixed(2)}px)`;
      return Math.abs(gx - this.x) + Math.abs(gy - this.y) > .004;
    }
    blink() { clearTimeout(this.bt); this.bt = setTimeout(() => { if (this.on && !rm.matches && this.mood !== 'happy' && this.mood !== 'sleep') this.shut(); this.blink(); }, 2200 + Math.random() * 3800); }
    shut() { this.qa('.mx-eye').forEach(e => e.animate([{ transform: 'scaleY(1)', easing: 'ease-in' }, { transform: 'scaleY(.08)', offset: .4, easing: 'ease-out' }, { transform: 'scaleY(1)' }], { duration: 190 })); }
    setMood(m, hold) {
      clearTimeout(this.mt); if (hold) this.mt = setTimeout(() => this.setMood(this.base), hold); else this.base = m === 'sleep' ? this.base : m;
      if (m === this.mood) return; const from = this.mood; this.mood = m; this.svg.dataset.mood = m;
      const swap = () => { this.face.innerHTML = MX.faceMarkup(this.id, m, this.o.prop); this.pup = this.qa('.mx-pupil'); const z = this.q('.mx-zzz'); if (m === 'sleep' && !z) this.svg.insertAdjacentHTML('beforeend', MX.ZZZ); if (m !== 'sleep' && z) z.remove(); kick(); };
      if (rm.matches) return swap();
      /* the new face arrives inside a blink, so you never see the cut */
      const es = this.qa('.mx-eye,.mx-arc'); es.forEach(e => e.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }], { duration: 90, easing: 'ease-in', fill: 'forwards' }));
      setTimeout(() => { if (this.mood !== m) return; swap(); this.qa('.mx-eye,.mx-arc').forEach(e => e.animate([{ transform: 'scaleY(.1)' }, { transform: 'scaleY(1)' }], { duration: 220, easing: 'cubic-bezier(.3,1.3,.5,1)' })); if (from === 'sleep' || m === 'wow') this.jolt(); }, 90);
    }
    /* each stretch between two poses eases in and out by itself; the timeline as a whole stays even */
    a(sel, kf, o) { if (rm.matches) return; const k = kf.map(q => q.easing ? q : Object.assign({ easing: SINE }, q)); this.qa(sel).forEach((e, i) => e.animate(k, Object.assign({ duration: 600 }, o, { easing: 'linear', delay: (o?.delay || 0) + (o?.each || 0) * i }))); }
    jolt() { if (rm.matches) return; if (this.rig) return this.rig.bump(); this.a('.mx-all', [{ transform: 'none', easing: 'cubic-bezier(.2,.6,.5,1)' }, { transform: 'translateY(-12px) scale(.98,1.04)', offset: .38, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: 'scale(1.05,.94)', offset: .74 }, { transform: 'none' }], { duration: 480 }); }
    wake() { this.doze = false; this.setMood('wow', 700); }
    poke() {
      this.pokes++; clearTimeout(this.pt); this.pt = setTimeout(() => this.pokes = 0, 1400);
      if (this.pokes >= 5) { this.pokes = 0; this.setMood('wow', 1500); this.a('.mx-all', [0, -9, 8, -7, 6, -4, 3, 0].map(r => ({ transform: `rotate(${r}deg)` })), { duration: 950 }); this.el.dispatchEvent(new CustomEvent('dizzy', { bubbles: true })); return; }
      this.react();
    }
    react(mood = 'happy', hold) {
      const h = hold ?? (this.rig ? (E.lid.open + Math.min(9, E.lid.hold) + E.lid.close * .55) * 1000 / E.speed : 1500);
      if (mood) this.setMood(mood, h); if (!rm.matches) (MOVES[this.id] || MOVES.fold)(this);
    }
  }
  const rot = (...r) => r.map(x => ({ transform: `rotate(${x}deg)` }));
  /* every folder opens the same way, then does the one thing only it can do */
  const MOVES = {
    fold: m => m.rig.open(), lean: m => m.rig.open(), tuft: m => { m.rig.open({ wide: E.lid.wide * .55 }); m.rig.p.v += 5; },
    boots: m => { m.rig.hop(); m.rig.at(.5, () => m.rig.open({ hold: E.lid.hold * .6 })); m.a('.mx-legL', [{ transform: 'none' }, { transform: 'none', offset: .16 }, { transform: 'translateY(-20px) rotate(-10deg)', offset: .5 }, { transform: 'none', offset: .84 }, { transform: 'none' }], { duration: 560 / E.speed }); m.a('.mx-legR', [{ transform: 'none' }, { transform: 'none', offset: .16 }, { transform: 'translateY(-20px) rotate(10deg)', offset: .5 }, { transform: 'none', offset: .84 }, { transform: 'none' }], { duration: 560 / E.speed }); },
    peek: m => { const c = E.lid, r = m.rig; r.clear(); r.p.go(-1.5, c.close * .5, 0); r.o.go(0, .3, 0); m.a('.mx-mitts', [{ transform: 'none' }, { transform: 'translateY(4px) scaleY(.04)', opacity: 1, offset: .26 }, { transform: 'translateY(4px) scaleY(.04)', opacity: 0, offset: .27 }, { transform: 'translateY(4px) scaleY(.04)', opacity: 0, offset: .6 }, { transform: 'translateY(4px) scaleY(.04)', opacity: 1, offset: .61, easing: OUT }, { transform: 'none' }], { duration: (c.close * .5 + .75) * 1000 / E.speed }); r.at(c.close * .5 + .28, () => { r.p.go(1, c.open, Math.max(.2, c.openB)); r.o.go(c.wide * .5, c.open, c.openB); }); r.at(c.close * .5 + .28 + c.open + c.hold, () => r.close(c)); }
  };

  /* Arrive in a title: fall from the top of the window, or start as the title's full stop, jump to your place and turn into yourself on the way. */
  window.arrive = (k, o = {}) => {
    if (rm.matches) { k.live.setMood('happy', 900); return () => {}; }
    const c = E.drop, m = k.live; let raf, dead = false, t = -c.delay, n0 = performance.now(), hit = 0, going = false; const size = k.offsetHeight; k.style.transformOrigin = '50% 92%';
    if (c.from === 'dot') {
      /* there is no separate dot. It's him, seen through a small round window in the middle of his lid, standing where a full stop
         would stand: on the line, clear of the last letter. In the air the window opens and he grows to full size. */
      const box = k.offsetParent || k.parentNode, em = parseFloat(getComputedStyle(box).fontSize), R = em * .1, CY = .667, cx = k.offsetLeft + size / 2, cy = k.offsetTop + size * CY, tx = em * .075 + R - cx, ty = box.offsetHeight - R - cy, g0 = R / (size * .2), h = em * .52, T = c.fall, hops = [[T, h]]; let e = c.bounce; for (let i = 0; i < 2 && h * e * .5 > 2; i++) { hops.push([T * Math.sqrt(e * .5), h * e * .5]); e *= .3; }
      const face = m.q('.mx-face'), /* shade, shine, and the shadow, which waits for him on the ground */ sh = ['.mx-l2', '.mx-l3', '.mx-shadow'].map(q => m.q(q)); face.style.transformBox = 'fill-box'; face.style.transformOrigin = '50% 50%'; const pop = face.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: .55 }, { transform: 'scale(1.16)', offset: .88 }, { transform: 'none' }], { duration: 1000, fill: 'both' }); pop.pause(); k.style.transformOrigin = `50% ${CY * 100}%`;
      const put = (p, x, y, sx, sy) => { const g = g0 + (1 - g0) * (1 - (1 - p) ** 2), w = clamp((p - .1) / .75, 0, 1), rad = size * .2 + size * .75 * w * w; k.style.clipPath = p < 1 ? `circle(${rad.toFixed(1)}px at 50% ${CY * 100}%)` : ''; k.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(g * sx).toFixed(4)},${(g * sy).toFixed(4)})`; sh.forEach((q, i) => { if (q) q.style.opacity = p < 1 ? (i === 2 ? 0 : clamp((p - .3) / .45, 0, 1)) : ''; }); pop.currentTime = p * 1000; };
      const done = () => { pop.cancel(); face.style.transformBox = face.style.transformOrigin = ''; sh.forEach(q => { if (q) q.style.opacity = ''; }); k.style.clipPath = k.style.transform = ''; }; put(0, tx, ty, 1, 1); let landed = false;
      const f = n => { if (dead) return; t += Math.min(.034, (n - n0) / 1000) * E.speed; n0 = n;
        /* a full stop for a moment, then it crouches */
        if (t < 0) { const q = clamp(1 + t / .26, 0, 1), s = q * q * .3; put(0, tx, ty + R * s, 1 + s * .8, 1 - s); return raf = requestAnimationFrame(f); }
        let a = t, i = 0; while (i < hops.length && a >= hops[i][0]) a -= hops[i++][0]; if (i && !landed) { landed = true; m.setMood('happy', 1500 / E.speed); m.base = 'idle'; if (m.rig) { m.rig.s.v += 2.4 * c.squash + .6; m.rig.open({ hold: .3 }); } o.onland?.(c.squash * .8); }
        if (i >= hops.length) return done(); const u = a / hops[i][0], y = -4 * hops[i][1] * u * (1 - u), p = i ? 1 : u, st = i ? 0 : .16 * Math.abs(1 - 2 * u) * (1 - u); put(p, tx * (1 - p), ty * (1 - p) + y, 1 - st * .6, 1 + st); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
      return () => { dead = true; cancelAnimationFrame(raf); done(); };
    }
    const H = k.getBoundingClientRect().top + size + 20, D = E.makeDrop(H, size); k.style.transform = `translateY(${-H}px)`;
    const f = n => { if (dead) return; t += Math.min(.034, (n - n0) / 1000) * E.speed; n0 = n; if (t < 0) return raf = requestAnimationFrame(f); if (!going) { going = true; m.setMood('wow'); } const q = D.sample(t); k.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) rotate(${q.r.toFixed(2)}deg) scale(${q.sx.toFixed(3)},${q.sy.toFixed(3)})`;
      if (q.hit > hit) { hit = q.hit; if (hit === 1) { m.setMood('happy', 1300 / E.speed); m.base = 'idle'; if (m.rig) { const v = (1 - c.sway) * .55 + c.squash * .5; m.rig.o.go(0, .55, .1); m.rig.o.v += 3.4 * v; m.rig.p.go(0, .6, .2); m.rig.p.v += 4.4 * v; m.rig.wake(); } o.onland?.((1 - c.sway) * c.squash); } } if (t < D.total) raf = requestAnimationFrame(f); else k.style.transform = ''; }; raf = requestAnimationFrame(f);
    return () => { dead = true; cancelAnimationFrame(raf); k.style.transform = ''; };
  };
  window.mascot = (id, o = {}) => { const el = document.createElement(o.tag || 'button'); if (el.tagName === 'BUTTON') el.type = 'button'; if (o.size) el.style.cssText = `width:${o.size}px;height:${o.size}px`; if (o.cls) el.className = o.cls; el.live = new Live(el, id, o); return el; };
  window.reduced = () => rm.matches;
})();
