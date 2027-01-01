/* Eduba mascot, round 4. Fold and his family: Boots, Slouch, Tuft and Peek.
   Every folder shares one anatomy: a back, something inside, and a lid hinged along the bottom that carries the face.
   The lid is worked out from one number (how open it is), so it can follow a spring, a finger or a slider.
   Pure string builders, so the page and the Figma export share the same drawings.
   Mascots.svg(id, mood, opts) -> SVG string.  Moods: idle, happy, think, wow, sleep. */
(function (root) {
  'use strict';
  const C = { navy: '#000048', line: '#1F2C80', deep: '#0062B8', blue: '#017DDF', sky: '#7FC1FF', ice: '#D6E9FF', white: '#fff',
    limb: 'var(--mx-limb,#000048)', a: 'var(--mx-1,#FF5516)', b: 'var(--mx-2,#E33B00)', h: 'var(--mx-3,#FFA766)', k: 'var(--mx-4,#FF9B5E)', m: 'var(--mx-5,#A82800)',
    bk: 'var(--mx-b,var(--mx-2,#E33B00))', ink: 'var(--mx-face,#000048)', gl: 'var(--mx-glint,#fff)', p1: 'var(--mx-p1,#D6E9FF)', p2: 'var(--mx-p2,#7FC1FF)', p3: 'var(--mx-p3,#017DDF)' };
  const f = n => +n.toFixed(2), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---- the face, shared by everyone ---- */
  function eye(x, y, r, mood, o) {
    const ink = o.ink || C.ink, sw = f(r * .4);
    if (mood === 'happy') return `<path class="mx-arc" d="M${f(x-r*.72)} ${f(y+r*.3)}Q${x} ${f(y-r*.95)} ${f(x+r*.72)} ${f(y+r*.3)}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>`;
    if (mood === 'sleep') return `<path class="mx-arc" d="M${f(x-r*.7)} ${f(y+r*.05)}Q${x} ${f(y+r*.75)} ${f(x+r*.7)} ${f(y+r*.05)}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>`;
    const R = r * (mood === 'wow' ? 1.12 : 1), px = mood === 'think' ? r * .22 : 0, py = mood === 'think' ? -r * .3 : 0, rx = R * .54, ry = R * .96;
    return `<g class="mx-eye"><g class="mx-pupil"><ellipse cx="${f(x+px)}" cy="${f(y+py)}" rx="${f(rx)}" ry="${f(ry)}" fill="${ink}"/><circle cx="${f(x+px-rx*.22)}" cy="${f(y+py-ry*.42)}" r="${f(rx*.38)}" fill="${o.gl || C.gl}"/></g></g>`;
  }
  function mouth(x, y, w, mood, o) {
    const ink = o.ink || C.ink, s = f(w * .2);
    if (mood === 'happy') return `<path d="M${f(x-w*.58)} ${y-3}H${f(x+w*.58)}Q${f(x+w*.56)} ${f(y+w*.74)} ${x} ${f(y+w*.74)}Q${f(x-w*.56)} ${f(y+w*.74)} ${f(x-w*.58)} ${y-3}Z" fill="${ink}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M${f(x-w*.3)} ${f(y+w*.6)}Q${x} ${f(y+w*.2)} ${f(x+w*.3)} ${f(y+w*.6)}Q${x} ${f(y+w*.82)} ${f(x-w*.3)} ${f(y+w*.6)}Z" fill="#FF8F6B"/>`;
    if (mood === 'wow') return `<ellipse cx="${x}" cy="${f(y+w*.18)}" rx="${f(w*.23)}" ry="${f(w*.3)}" fill="${ink}"/>`;
    if (mood === 'think') return `<path d="M${f(x-w*.2)} ${f(y+4)}L${f(x+w*.36)} ${f(y)}" stroke="${ink}" stroke-width="${s}" stroke-linecap="round" fill="none"/>`;
    if (mood === 'sleep') return `<path d="M${f(x-w*.18)} ${f(y+2)}Q${x} ${f(y+7)} ${f(x+w*.18)} ${f(y+2)}" stroke="${ink}" stroke-width="${s}" stroke-linecap="round" fill="none"/>`;
    return `<path d="M${f(x-w*.5)} ${y}Q${x} ${f(y+w*.52)} ${f(x+w*.5)} ${y}" stroke="${ink}" stroke-width="${s}" stroke-linecap="round" fill="none"/>`;
  }
  function face(c, mood) {
    const o = c.o || {}, g = c.gap || 22, [x, y] = c.at, r = c.r || 20, my = c.my || 32, cs = c.cs || 1;
    return (c.cheek === false ? '' : [-1, 1].map(s => `<ellipse cx="${f(x + s * (g + r * 1.12 * (c.cw || 1)))}" cy="${f(y + r * (c.cy || 1.3))}" rx="${f(r*.46*cs)}" ry="${f(r*.3*cs)}" fill="${o.cheek || C.k}"/>`).join(''))
      + (mood === 'think' || mood === 'wow' ? [-1, 1].map(s => { const ex = x + s * g, up = mood === 'wow' ? r * 1.62 : (s > 0 ? r * 1.86 : r * 1.56), t = mood === 'wow' ? 0 : (s > 0 ? 1 : -2.5); return `<path d="M${f(ex-r*.5)} ${f(y-up+t*-1)}Q${ex} ${f(y-up-r*.28)} ${f(ex+r*.5)} ${f(y-up+t)}" stroke="${o.ink||C.ink}" stroke-width="5" stroke-linecap="round" fill="none"/>`; }).join('') : '')
      + [-1, 1].map(s => eye(x + s * g, y, r, mood, o)).join('') + (c.mouth === false ? '' : mouth(x, y + my, c.mw || 26, mood, o));
  }
  const shadow = (rx = 46, x = 120) => `<ellipse class="mx-shadow" cx="${x}" cy="219" rx="${rx}" ry="6" fill="${C.navy}" opacity=".12"/>`;
  const gloss = (d, w = 9, c = C.h) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  /* ---- the folder ----
     g: l r t b = the lid when shut, rad = corner, bow = how much the sides bulge, lean = sideways shear,
        dip = a smile cut in the top edge, wide = how far it can open, flare = how much the near edge grows.
     o is 0 when shut and 1 when fully open. Nothing can open less than shut, so a bounce there lands in the squash. */
  function lid(g, o) {
    const th = clamp((g.rest || 0) + Math.max(0, o) * (1 - (g.rest || 0)), 0, 1.25) * (g.wide || 1.02), s = Math.sin(th), H = g.b - g.t, W = (g.r - g.l) / 2, cx = (g.l + g.r) / 2;
    const h = H * Math.cos(th) * (1 + .1 * s), k = 1 + (g.flare ?? .17) * s, q = h / H, sk = (g.lean || 0) * (.6 + .4 * q), top = g.b - h, bow = (g.bow || 0) * q;
    const TL = [cx - W * k + sk, top], TR = [cx + W * k + sk, top], BR = [g.r, g.b], BL = [g.l, g.b], rt = Math.min(g.rad * (.62 + .38 * q), h * .48), rb = Math.min(g.rad, h * .5);
    const to = (p, a, r) => { const d = Math.hypot(a[0] - p[0], a[1] - p[1]); return [p[0] + (a[0] - p[0]) / d * r, p[1] + (a[1] - p[1]) / d * r]; }, P = p => `${f(p[0])} ${f(p[1])}`;
    const a1 = to(TL, TR, rt), a2 = to(TR, TL, rt), b1 = to(TR, BR, rt), b2 = to(BR, TR, rb), c1 = to(BR, BL, rb), c2 = to(BL, BR, rb), d1 = to(BL, TL, rb), d2 = to(TL, BL, rt), my = (b1[1] + b2[1]) / 2;
    const dip = g.dip ? `Q${f(cx + sk)} ${f(top + g.dip * 2 * (.35 + .65 * q))} ${P(a2)}` : `L${P(a2)}`;
    const es = Math.max(.26, Math.min(.5, rt / Math.hypot(BR[0] - TR[0], BR[1] - TR[1]))), e = [TR[0] + (BR[0] - TR[0]) * es, TR[1] + (BR[1] - TR[1]) * es];
    /* the shine lives in the lid's own corner: one arm runs beside the left edge at whatever slant that edge has, the other under the top */
    const LV = Math.hypot(BL[0] - TL[0], BL[1] - TL[1]), vx = (BL[0] - TL[0]) / LV, vy = (BL[1] - TL[1]) / LV, G = y => [TL[0] + (g.gx || 17) / vy + vx * y * q / vy, top + y * q];
    return { top, q, k,
      lid: `M${P(a1)}${dip}Q${P(TR)} ${P(b1)}Q${f((b1[0] + b2[0]) / 2 + bow)} ${f(my)} ${P(b2)}Q${P(BR)} ${P(c1)}L${P(c2)}Q${P(BL)} ${P(d1)}Q${f((d1[0] + d2[0]) / 2 - bow)} ${f(my)} ${P(d2)}Q${P(TL)} ${P(a1)}Z`,
      shade: `M${P(e)}Q${f((e[0] + b2[0]) / 2 + bow)} ${f((e[1] + b2[1]) / 2)} ${P(b2)}Q${P(BR)} ${P(c1)}L${f(cx - 36)} ${g.b}C${f(cx + 20)} ${f(g.b - 4 * q)} ${f(g.r - 10)} ${f(g.b - 30 * q)} ${P(e)}Z`,
      gloss: g.shine === false ? '' : `M${P(G(34))}L${P(G(28))}Q${P(G(16))} ${P([G(16)[0] + 13, G(16)[1]])}h4`,
      /* the face lies on the lid, but is foreshortened a little less than the lid is, or the eyes would vanish */
      face: [f((1 + k) / 2), f(q + (1 - q) * .16), cx, g.b, f(sk * .6 - (g.lean || 0) * .6 + ((g.lean || 0) - (g.lean0 ?? g.lean ?? 0)) * .62)] };
  }
  const sheets = (g, pg) => { const n = g.sheets || SHEETS, up = g.rise ?? 50; return n.map((s, i) => ({ y: f(-(g.stack ? clamp(pg * n.length - i, 0, 1.1) : pg) * up * (s.k || 1)), r: f((s.r || 0) * (.4 + .6 * clamp(pg, 0, 1.3))), ox: s.x + s.w / 2, oy: g.b })); };
  const SHEETS = [{ x: 74, y: 122, w: 92, h: 90, r: 5, c: C.p2, k: 1.16 }, { x: 72, y: 124, w: 92, h: 88, r: -2, c: C.p1, k: .92, lines: 1 }];
  const sheetMarkup = (g, pg) => { const P = sheets(g, pg); return (g.sheets || SHEETS).map((s, i) => `<g class="mx-pg" transform="${pgT(P[i])}"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.rx || 10}" fill="${s.c}"/>${s.lines ? `<path d="M${s.x + 15} ${s.y + 18}H${s.x + s.w - 15}M${s.x + 15} ${s.y + 33}H${s.x + s.w - 34}" stroke="${C.p3}" stroke-width="6" stroke-linecap="round" fill="none"/>` : ''}${s.html || ''}</g>`).join(''); };
  const pgT = p => `translate(0 ${p.y}) rotate(${p.r} ${p.ox} ${p.oy})`;
  const rigT = (g, L, pg) => g.on === 'page' ? `translate(0 ${f(-pg * (g.rise ?? 50))})` : g.on === 'back' ? 'translate(0 0)' : `matrix(${L.face[0]} 0 ${f((g.lean || 0) * -.0022)} ${L.face[1]} ${f(L.face[2] * (1 - L.face[0]) + L.face[4])} ${f(L.face[3] * (1 - L.face[1]))})`;

  const back = (y, b = 214, l = 50, r = 190, fill = C.bk, rad = 24) => `<path d="M${l} ${y+22}Q${l} ${y} ${l+22} ${y}H${l+50}Q${l+59} ${y} ${l+64} ${y+7}L${l+68} ${y+13}Q${l+71} ${y+17} ${l+77} ${y+17}H${r-22}Q${r} ${y+17} ${r} ${y+39}V${b-rad}Q${r} ${b} ${r-rad} ${b}H${l+rad}Q${l} ${b} ${l} ${b-rad}Z" fill="${fill}"/>`;
  const SHUT = { l: 46, r: 194, t: 106, b: 214, rad: 24 };

  const M = {};
  M.fold = { fam: 'Fold', name: 'Fold', line: 'The folder himself', why: 'A folder with a face, and nothing else added. He turns up wherever there isn’t a better reason to send one of the others.', move: 'Open up', sh: 62,
    face: { at: [118, 146], r: 20, my: 31 }, g: SHUT, back: back(76) };
  M.lean = { fam: 'Fold', name: 'Slouch', line: 'Always a little bit open', why: 'The open-folder icon everyone knows, leaning like it has all afternoon. He can lean either way, so he’s good at pointing.', move: 'Open up', sh: 66,
    face: { at: [126, 160], r: 18, gap: 21, my: 26, mw: 23 }, g: { l: 40, r: 184, t: 108, b: 214, rad: 22, lean: 24, rest: .36, rise: 40, pg0: .5, gx: 16 }, back: back(74, 214, 42, 182) };
  M.tuft = { fam: 'Fold', name: 'Tuft', line: 'Paper for hair', why: 'Three sheets that never quite fit. They stand on end when he’s alarmed and lie flat when he’s calm, so his hair works like a gauge.', move: 'Ruffle', sh: 62,
    face: { at: [118, 149], r: 20, my: 31 },
    g: { l: 46, r: 194, t: 110, b: 214, rad: 24, rise: 22, pg0: 1, sheets: [{ x: 66, y: 92, w: 52, h: 120, r: -13, c: C.p2, rx: 13 }, { x: 122, y: 94, w: 52, h: 118, r: 15, c: C.p2, rx: 13 }, { x: 94, y: 80, w: 52, h: 132, r: 2, c: C.p1, rx: 13, k: 1.1 }] },
    back: back(84) };
  M.boots = { fam: 'Fold', name: 'Boots', line: 'A folder that can go places', why: 'Two short legs. He gets every job where something has to travel: walking between files, running down a list, shoving a page.', move: 'Hop to it', sh: 50,
    face: { at: [118, 128], r: 19, gap: 21, my: 29 }, g: { l: 48, r: 192, t: 90, b: 192, rad: 24, sheets: [{ x: 76, y: 106, w: 88, h: 80, r: 5, c: C.p2, k: 1.16 }, { x: 74, y: 108, w: 88, h: 78, r: -2, c: C.p1, k: .92, lines: 1 }] }, back: back(61, 192, 52, 188),
    pre: `<g class="mx-legL"><path d="M94 186V208" stroke="${C.limb}" stroke-width="13" stroke-linecap="round"/><path d="M74 214Q74 203 87 203H100Q101 203 101 205V214Q101 217 98 217H77Q74 217 74 214Z" fill="${C.limb}"/></g><g class="mx-legR"><path d="M146 186V208" stroke="${C.limb}" stroke-width="13" stroke-linecap="round"/><path d="M166 214Q166 203 153 203H140Q139 203 139 205V214Q139 217 142 217H163Q166 217 166 214Z" fill="${C.limb}"/></g>` };
  M.peek = { fam: 'Fold', name: 'Peek', line: 'He’s the page, not the folder', why: 'The face is on the paper inside, holding on to the lid. He shows himself a little at a time, so he suits anything that’s revealed bit by bit.', move: 'Duck, then pop up', sh: 62,
    face: { at: [120, 126], r: 18, gap: 20, my: 27, mw: 23, o: { ink: '#000048', gl: '#fff' } }, g: { l: 46, r: 194, t: 144, b: 214, rad: 24, rise: 34, on: 'page', wide: .8, sheets: [{ x: 68, y: 94, w: 104, h: 112, r: 0, c: C.p1, rx: 20 }] },
    back: back(78),
    over: `<g class="mx-mitts"><path d="M66 150a12 13 0 0 1 24 0v5a12 11 0 0 1-24 0zM150 150a12 13 0 0 1 24 0v5a12 11 0 0 1-24 0z" fill="${C.p1}"/><path d="M78 150v7M162 150v7" stroke="${C.p2}" stroke-width="4" stroke-linecap="round"/></g>` };
  /* colourways. The first six are one colour; the last four give the back its own. An empty one means "as drawn". */
  /* v is the folder. h is his paper: the page or the middle of his hair, the sides, and a third for a full folder.
     A colour always looks the same: the folder never changes, and the paper only does where it would disappear. */
  const SKY = { '--mx-1': '#7FC1FF', '--mx-2': '#54A6F2', '--mx-3': '#E4F1FF', '--mx-4': '#54A6F2', '--mx-5': '#0062B8' }, WARM = ['#FFD0AE', '#FF5516', '#FFFFFF'], COOL = ['#7FC1FF', '#017DDF', '#FFD0AE'];
  const light = (a, b, cheek, inside) => ({ '--mx-1': a, '--mx-2': b, '--mx-3': '#fff', '--mx-4': cheek, '--mx-5': inside });
  const COL = {
    orange: { name: 'Orange', dot: '#FF5516', h: COOL, v: {} },
    sky: { name: 'Sky', dot: '#7FC1FF', h: WARM, v: SKY },
    peach: { name: 'Peach', dot: '#FFD0AE', h: ['#7FC1FF', '#017DDF', '#FFFFFF'], v: { '--mx-1': '#FFD0AE', '--mx-2': '#FFB283', '--mx-3': '#fff', '--mx-4': '#FF8F5A', '--mx-5': '#B8481A' } },
    blue: { name: 'Blue', dot: '#017DDF', h: WARM, v: { '--mx-1': '#2B96EE', '--mx-2': '#0062B8', '--mx-3': '#A9D6FF', '--mx-4': '#7FC1FF', '--mx-5': '#00386E' } },
    lilac: { name: 'Lilac', dot: '#DDDCFE', h: ['#FFAEBD', '#FF6F91', '#017DDF'], v: light('#DDDCFE', '#BEBDF9', '#F194C1', '#50468C') },
    rose: { name: 'Rose', dot: '#FFAEBD', h: ['#CABFFE', '#8F7BF0', '#017DDF'], v: light('#FFAEBD', '#F289A1', '#FA93A4', '#911F43') },
    coral: { name: 'Coral pink', dot: '#FFB6AE', h: ['#FFCB57', '#017DDF', '#FF5516'], v: light('#FFB6AE', '#F98E88', '#FC958F', '#932222') },
    shell: { name: 'Shell', dot: '#FEE5E1', h: ['#FFCB57', '#FF5516', '#017DDF'], v: light('#FEE5E1', '#F2C2BD', '#FB9497', '#7F3B34') },
    cream: { name: 'Cream', dot: '#FFEEDB', h: ['#FFAEBD', '#FF6F91', '#017DDF'], v: light('#FFEEDB', '#FFD2AB', '#FF9E70', '#C9703A') },
    butter: { name: 'Butter', dot: '#FFE8A3', h: ['#CABFFE', '#8F7BF0', '#017DDF'], v: light('#FFE8A3', '#FFCB57', '#FF9A3D', '#B26A00') },
    dusk: { name: 'Dusk blue', dot: '#BACEE8', h: ['#FFCB57', '#FF5516', '#017DDF'], v: light('#BACEE8', '#8EB4E1', '#FB9497', '#24538C') },
    tide: { name: 'Sky and deep blue', dot: 'linear-gradient(135deg,#0062B8 50%,#7FC1FF 50%)', h: WARM, v: { ...SKY, '--mx-b': '#0062B8', '--mx-5': '#00386E' } },
    /* only Peek wears these: on him the dark part frames a light face, on the others it swallows it */
    ember: { name: 'Orange and navy', only: 'peek', dot: 'linear-gradient(135deg,#000048 50%,#FF5516 50%)', h: COOL, v: { '--mx-b': '#000048', '--mx-5': '#00002C' } },
    navy: { name: 'Navy', only: 'peek', dot: '#000048', h: WARM, v: { '--mx-1': '#10106A', '--mx-2': '#000048', '--mx-3': '#3A49B0', '--mx-4': '#FF5516', '--mx-5': '#00002C', '--mx-face': '#fff', '--mx-glint': '#10106A' } } };
  const wears = (id, c) => !!COL[c] && (!COL[c].only || COL[c].only === id);

  /* THE COLOUR RULE. Every part of him you can see has to stand clear of whatever is behind him.
     Say what he's standing on (on: 'navy') and suit() does the rest:
       the folder          never changes. ok() says whether a colour belongs on a background; if it doesn't, use another background
       paper and hair      his own, except a sheet that would vanish, which is swapped for the first spare that doesn't
       legs and the pencil dark on light backgrounds, his own colour or peach on dark ones
     Distances are in OKLab, which matches how different two colours look. CLEAR is the least we accept. */
  const GROUND = { white: '#FFFFFF', mist: '#F1F6FD', mat: '#DFEAFA', ice: '#D6E9FF', sky: '#7FC1FF', peach: '#FFD0AE', navy: '#000048', ink: '#07080E' }, CLEAR = .085, SPARE = ['#FFFFFF', '#FFD0AE', '#7FC1FF', '#017DDF', '#FF5516', '#CABFFE'];
  const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
  const lab = h => { const [q, w, e] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122214708 * q + .5363325363 * w + .0514459929 * e), m = Math.cbrt(.2119034982 * q + .6806995451 * w + .1073969566 * e), n = Math.cbrt(.0883024619 * q + .2817188376 * w + .6299787005 * e); return [.2104542553 * l + .793617785 * m - .0040720468 * n, 1.9779984951 * l - 2.428592205 * m + .4505937099 * n, .0259040371 * l + .7827717662 * m - .808675766 * n]; };
  const gap = (x, y) => { const a = lab(x), b = lab(y); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  const skin = (id, c) => { const q = COL[wears(id, c) ? c : 'orange'], V = Object.assign({ '--mx-1': '#FF5516', '--mx-2': '#E33B00' }, q.v); return { q, V, lid: V['--mx-1'], back: V['--mx-b'] || V['--mx-2'] }; };
  const ok = (id, c, on) => { const { lid, back } = skin(id, c), G = GROUND[on], a = gap(lid, G), b = gap(back, G); return a >= .035 && Math.max(a, b) >= CLEAR; };
  const suit = (id, c, on) => {
    const { q, V, lid, back } = skin(id, c), G = GROUND[on] || GROUND.white, dark = lab(G)[0] < .6, out = q.h.slice();
    /* Peek's face is on the page, so his page has to stay light enough to read it */
    out.forEach((p, i) => { if (gap(p, G) < CLEAR) out[i] = SPARE.find(z => [G, lid, back, ...out.filter((_, j) => j !== i)].every(w => gap(z, w) >= CLEAR) && !(id === 'peek' && !i && lab(z)[0] < .74)) || p; });
    V['--mx-p1'] = out[0]; V['--mx-p2'] = out[1]; V['--mx-p3'] = out[2]; V['--mx-limb'] = dark ? (gap(V['--mx-2'], G) > .3 ? V['--mx-2'] : lid) : '#000048'; V['--mx-ink'] = dark ? '#fff' : '#000048';
    Object.assign(V, dark ? { '--mx-w1': '#FFD0AE', '--mx-w2': '#FFB283', '--mx-w3': '#FFFFFF', '--mx-w4': '#FF5516' } : { '--mx-w1': '#000048', '--mx-w2': '#2C2C8C', '--mx-w3': '#FFD0AE', '--mx-w4': '#000048' }); return V; };
  /* no background named means a plain white page */
  const vars = (id, c, on) => suit(id, c, on);

  /* one prop each, and only where the job explains it */
  const PROPS = {
    glasses: { face: { gap: 25, r: 17 }, onFace: c => { const [x, y] = c.at, q = 22; return `<g class="mx-specs" fill="none" stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round"><circle cx="${x - c.gap}" cy="${y}" r="${q}"/><circle cx="${x + c.gap}" cy="${y}" r="${q}"/><path d="M${x - c.gap + q} ${y - 3}Q${x} ${y - 8} ${x + c.gap - q} ${y - 3}M${x - c.gap - q} ${y - 3}l-13-5M${x + c.gap + q} ${y - 3}l13-5"/></g>`; } },
    pencil: { inside: `<g class="mx-pencil"><g transform="rotate(13 162 130)"><path d="M152 70H172V150H152Z" fill="var(--mx-w1,#000048)"/><path d="M165 70H172V150H165Z" fill="var(--mx-w2,#2C2C8C)"/><path d="M152 71L162 46L172 71Z" fill="var(--mx-w3,#FFD0AE)"/><path d="M158.6 54.5L162 46L165.4 54.5Z" fill="var(--mx-w4,#000048)"/></g></g>` },
    phones: { over: `<g class="mx-phones"><path d="M43 140C40 40 200 40 197 140" fill="none" stroke="${C.limb}" stroke-width="10" stroke-linecap="round"/><rect x="29" y="122" width="25" height="52" rx="12" fill="${C.limb}"/><rect x="186" y="122" width="25" height="52" rx="12" fill="${C.limb}"/></g>` }
  };

  const ORDER = ['fold', 'boots', 'lean', 'tuft', 'peek'];
  const faceOf = (id, prop) => Object.assign({ gap: 22 }, M[id].face, PROPS[prop]?.face), faceMarkup = (id, mood, prop) => { const c = faceOf(id, prop); return face(c, mood) + (PROPS[prop]?.onFace ? PROPS[prop].onFace(c) : ''); };
  const ZZZ = '<g class="mx-zzz" fill="none" stroke="var(--mx-ink,#000048)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M190 62H204L190 78H204"/><path d="M212 34H223L212 46H223" opacity=".6"/></g>';
  const cavity = g => g.on === 'back' ? '' : `<rect x="${g.l + 12 + Math.max(0, g.rad - 24) * .5}" y="${g.t + 4 + Math.max(0, g.rad - 24) * .25}" width="${g.r - g.l - 24 - Math.max(0, g.rad - 24)}" height="${g.b - g.t - 12 - Math.max(0, g.rad - 24) * .25}" rx="14" fill="${C.m}"/>`;
  let clip = 0;
  function body(id, mood, p) {
    const m = M[id], pr = PROPS[p.prop] || {}, head = `<g class="mx-head"><g class="mx-face">${faceMarkup(id, mood, p.prop)}</g></g>`;
    const g = Object.assign({ lean0: m.g.lean || 0 }, m.g, p.g, p.lean === undefined ? {} : { lean: p.lean }), pg = (g.pg0 || 0) + (p.pg || 0), L = lid(g, p.o || 0), rig = `<g class="mx-rig" transform="${rigT(g, L, pg)}">${head}</g>`;
    const cid = 'mxc' + (++clip), open = p.flat ? '<g>' : `<clipPath id="${cid}"><rect x="-80" y="-260" width="400" height="${g.b + 250}"/></clipPath><g clip-path="url(#${cid})">`;
    return `${m.pre || ''}${m.back}${cavity(g)}${open}<g class="mx-in">${sheetMarkup(g, pg)}${pr.inside || ''}</g>${g.on === 'page' ? rig : ''}</g><g class="mx-lid"><path class="mx-l1" d="${L.lid}" fill="${C.a}"/><path class="mx-l2" d="${L.shade}" fill="${C.b}"/><path class="mx-l3" d="${L.gloss}" stroke="${C.h}" stroke-width="8" stroke-linecap="round" fill="none"/></g>${g.on === 'page' ? '' : rig}${m.over || ''}${pr.over || ''}`;
  }
  function inner(id, mood, p) { const m = M[id]; mood = mood || 'idle'; return shadow(m.sh) + `<g class="mx-all"><g class="mx-ball">${body(id, mood, p || {})}</g></g>${mood === 'sleep' ? ZZZ : ''}`; }
  function svg(id, mood, o) { o = o || {}; let s = inner(id, mood, o);
    if (o.flat) { const V = Object.assign({}, vars(id, o.colour, o.on), o.vars); for (let i = 0; i < 3; i++) s = s.replace(/var\((--[a-z0-9-]+),([^()]+)\)/g, (_, k, d) => V[k] || d); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"${!o.flat && (o.colour || o.on) ? ` style="${Object.entries(vars(id, o.colour, o.on)).map(q => q.join(':')).join(';')}"` : ''}${o.size ? ` width="${o.size}" height="${o.size}"` : ''} class="mx mx-${id}" data-mood="${mood || 'idle'}"${o.label === false ? ' aria-hidden="true"' : ` role="img" aria-label="${M[id].name}, the Eduba mascot"`}>${s}</svg>`; }
  root.Mascots = { M, ORDER, COL, wears, PROPS, faceOf, vars, suit, ok, gap, GROUND, CLEAR, svg, inner, face, faceMarkup, C, ZZZ, lid, sheets, pgT, rigT };
})(typeof window !== 'undefined' ? window : globalThis);
