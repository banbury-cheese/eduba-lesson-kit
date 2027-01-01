/* One place for every number that decides how Fold moves. These are settled: change one and every lesson changes.
   Times are in seconds. "Bounce" is 0 for none and 1 for never settling. */
(function () {
  'use strict';
  const SETS = {
    lid: {
      presets: {
        Brisk: { open: .36, openB: .06, hold: .45, close: .42, closeB: 0, wide: .72, lag: .05 }
      } },
    drop: {
      presets: {
        Clean: { fall: .5, bounce: .2, squash: 0, sway: 0, delay: .3, from: 'top' },
        'From the dot': { fall: .55, bounce: .25, squash: 0, sway: 0, delay: .7, from: 'dot' } } }
  };
  const E = window.Ease = { SETS, speed: 1 };
  E.preset = (s, p) => { E[s] = Object.assign({}, SETS[s].presets[p]); E[s + 'P'] = p; };
  E.preset('lid', 'Brisk'); E.preset('drop', window.STANDARD?.arrival || 'Clean');

  /* a spring described the way you feel it: roughly how long, and how much bounce */
  E.Spring = class { constructor(x = 0) { this.x = this.to = x; this.v = 0; this.tune(.5, 0); }
    tune(dur, b) { const w = 2 * Math.PI / (Math.max(.05, dur) * 1.2); this.k = w * w; this.c = 2 * (1 - Math.min(.95, b)) * w; return this; }
    go(to, dur, b) { this.to = to; return this.tune(dur, b); }
    step(dt) { const n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (-this.k * (this.x - this.to) - this.c * this.v) * h; this.x += this.v * h; } }
    get still() { return Math.abs(this.x - this.to) < .0015 && Math.abs(this.v) < .015; } };

  /* A fall that obeys gravity: it speeds up all the way down, keeps some of that speed as a bounce, and the squash
     comes from how hard it lands. Sway swaps gravity for a sheet of paper's drift. Returns a function of time. */
  E.makeDrop = (H, size) => {
    const c = Object.assign({}, E.drop), F = c.fall, s = c.sway, fall = p => (1 - s) * p * p + s * (p * p * (3 - 2 * p) * .55 + p * .45), v0 = H / F * ((1 - s) * 2 + s * .45), g = 2 * H / (F * F), hops = []; let v = Math.min(v0, 3200) * c.bounce, t = F;
    while (v > 45 && hops.length < 6) { const d = 2 * v / g * (1 + s), lim = Math.max(d, .16); hops.push({ a: t, d: lim, h: Math.min(v * lim / 4, size * 1.5) }); t += lim; v *= c.bounce; }
    const at = t, sq = new E.Spring().tune(.34, .46), total = at + .75; let last = 0, hit = 0;
    return { total, land: F, sample(t) {
      let y, x = 0, r = 0; if (t < F) { const p = Math.max(0, t / F); y = -H * (1 - fall(p)); const a = p * Math.PI * 3.1, e = Math.pow(1 - p, .8); x = s * size * .9 * Math.sin(a) * e; r = s * 17 * Math.cos(a) * e; } else { const h = hops.find(h => t >= h.a && t < h.a + h.d); y = h ? -h.h * 4 * ((t - h.a) / h.d) * (1 - (t - h.a) / h.d) : 0; }
      const n = t >= F ? 1 + hops.filter(h => t >= h.a + h.d).length : 0; while (hit < n) { sq.v += Math.min(v0, 2600) / 2600 * Math.pow(c.bounce * .8 + .12, hit) * c.squash * 7.5; hit++; } if (t > last) sq.step(Math.min(.05, t - last)); last = t;
      const st = t < F ? -c.squash * .16 * (1 - s) * Math.pow(Math.max(0, t / F), 2) : sq.x; return { x, y, r, sx: 1 + st * .62, sy: 1 - st, hit: n }; } };
  };
})();
