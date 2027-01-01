/* Turns a lesson's words into the page. Morning is the one every lesson uses; Big folder and Workshop are there to show. */
(function () {
  'use strict';
  const { el, $, $$, clamp, lerp, OUT, icon, optical } = Kit, by = (a, n) => a.find(x => x.name === n), E = window.Ease;
  /* every activity and block takes its words from a lesson, or from its own sample when it's shown on the preview page */
  [Diagrams, Blocks, Hand].forEach(all => all.forEach(b => { const f = b.mount; b.mount = (root, mid, d) => f.call(b, root, mid, Words.ready(d || SAMPLES[b.name].data)); }));
  const piece = n => by(Diagrams, n) || by(Blocks, n) || by(Hand, n), SLIM = n => Words.FIELDS[n].slim;

  /* ---------- the parts of a page that come from the top of the file ---------- */
  const DOT = '<i class="tstop"></i>', SLOT = '<span class="lh1-m"></span>', SEAT = `<span class="lh1-m">${DOT}</span>`;
  const mod = L => `<p class="jp-mod">Module ${L.no.split('.')[0]}, lesson ${L.no}</p>`, need = L => `<p class="need"><strong>You need:</strong> ${Words.rich(L.need)}</p>`;
  /* the last word and the full stop stay together. --w is the longest word, so a long one is set smaller instead of running off a phone */
  const title = (L, stop) => { const w = Words.rich(L.title).split(' '), last = w.pop(), n = Math.max(...w.map(x => x.length), last.length + 1.2); return `<h1 style="--w:${n}">${w.join(' ')} <span class="nb">${last}${stop}</span></h1>`; };
  const morning = (L, stop) => `<header class="col lh1">${mod(L)}${title(L, stop)}${need(L)}</header>`;
  const foot = (after, L) => `<footer class="col jp-foot">${after ? `<button class="btn jp-go">Next: ${Words.rich(after.title)} ${icon.down}</button>` : `<p class="jp-done">${L?.next ? `Next: ${Words.rich(L.next)}. Coming soon.` : 'That’s the last one for now.'}</p>`}</footer>`;
  /* the last full stop of the reading is the one that grows into the next lesson */
  const endstop = page => { const p = $$('.prose', page).pop()?.lastElementChild, box = p?.matches('ul,ol') ? p.lastElementChild : p; if (!box) return; const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let t, last; while (t = w.nextNode()) if (t.nodeValue.trim()) last = t; if (last) last.nodeValue = last.nodeValue.replace(/\.\s*$/, ''); box.append(el('<i class="endstop"></i>')); };

  /* The side index. One number, m, is where the marker is: 0 at the first heading, 1 at the second. The marker, Fold, the
     orange line and the dots are all drawn from it, so they can't disagree. Click a name and the page moves on the same
     spring, so everything sets off together and arrives together. A dot turns orange as the marker reaches it.
     You're in a section once its heading is in the top part of the window, which is where you'd start reading it. */
  function rail(page, mid) {
    const G = 58, hs = $$('[data-head]', page), last = hs.length - 1, H = G * last, n = el(`<nav class="rail" aria-label="In this lesson" style="--h:${H}px"><i class="rail-l"><b></b></i>${hs.map((h, i) => `<button type="button" style="top:${i * G}px"><i></i><span>${h.textContent}</span></button>`).join('')}<i class="rail-m"></i><div class="rail-f" aria-hidden="true"></div></nav>`); page.append(n); const seat = $('.rail-f', n), fold = cast('index', { size: 56, decor: true, tag: 'span', sleepy: false }); seat.append(fold);
    const dot = $('.rail-m', n), bs = $$('button', n), fill = $('.rail-l b', n), wides = $$('.fig,.v5,.v1,.lsn-b.wide', page), m = new E.Spring(0), g = new E.Spring(1); let P = [], T = [], maxY = 0, cur = -2, lock = -1, y0 = 0, raf = 0, t0 = 0;
    const measure = () => { const r = page.getBoundingClientRect(), top = hs.map(h => h.getBoundingClientRect().top + scrollY); maxY = Math.max(0, r.bottom + scrollY - innerHeight); P = top.map(t => Math.min(t - 96, maxY)); T = top.map((t, i) => t - Math.min(innerHeight * .4, i ? 96 + (t - top[i - 1]) * .7 : 1e4)); T[last] = Math.min(T[last], maxY - 30); for (let i = last - 1; i >= 0; i--) T[i] = Math.min(T[i], T[i + 1] - 60); on(); };
    const draw = () => { const at = m.x * G; dot.style.transform = seat.style.transform = `translateY(${at.toFixed(2)}px)`; fill.style.transform = `scaleY(${clamp(m.x / last, 0, 1)})`; bs.forEach((b, k) => { b.toggleAttribute('data-on', cur >= 0 && m.x > k - .24); b.toggleAttribute('data-here', k === Math.max(0, cur) && Math.abs(m.x - k) < .5); }); };
    const tick = t => { raf = 0; if (!n.isConnected) return; const dt = clamp((t - t0) / 1000, .001, .034); t0 = t; m.step(dt); if (!g.still) { g.step(dt); const e = g.still ? 1 : Math.min(1, g.x); scrollTo({ top: lerp(y0, P[lock] ?? y0, e), behavior: 'instant' }); if (g.still) { fold.live.rig.s.v += 1.3; fold.live.rig.wake(); } } draw(); if (!m.still || !g.still) raf = requestAnimationFrame(tick); };
    const run = () => { if (reduced()) { m.x = m.to; m.v = 0; g.x = g.to; g.v = 0; return draw(); } if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(tick); } };
    const sit = (i, resp, b) => { if (i === cur) return; cur = i; bs.forEach((x, k) => k === i ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); m.go(Math.max(0, i), resp, b); draw(); run(); };
    const on = () => {
      const y = scrollY; if (lock >= 0 && g.still && Math.abs(y - P[lock]) > 6) lock = -1; if (lock < 0) { let i = -1; while (i < last && y >= T[i + 1]) i++; sit(i, .42, .1); } draw();
      n.toggleAttribute('data-show', y > P[0] - innerHeight * .55 && y < maxY + innerHeight * .2);
      /* the section name steps aside where a wide figure would run under it */
      const ly = innerHeight / 2 - H / 2 + Math.max(0, cur) * G; n.toggleAttribute('data-away', wides.some(w => { const r = w.getBoundingClientRect(); return r.top < ly + 26 && r.bottom > ly - 26; }));
    };
    bs.forEach((b, i) => b.onclick = () => { measure(); lock = i; y0 = scrollY; if (reduced()) { scrollTo({ top: P[i], behavior: 'instant' }); g.x = g.to = 1; g.v = 0; } else { g.x = 0; g.v = 0; g.go(1, .62, 0); } cur = -2; m.v = 0; sit(i, .62, 0); });
    /* your hand always wins: scroll while it's moving and it lets go */
    const free = () => { if (g.still) return; g.x = g.to; g.v = 0; lock = -1; on(); };
    const ro = new ResizeObserver(measure); ro.observe(page); addEventListener('scroll', on, { passive: true }); addEventListener('wheel', free, { passive: true }); addEventListener('touchmove', free, { passive: true }); addEventListener('resize', measure); measure(); m.x = m.to; m.v = 0; draw();
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('wheel', free); removeEventListener('touchmove', free); removeEventListener('resize', measure); ro.disconnect(); };
  }

  /* ---------- a whole lesson ----------
     L is a lesson read from its text file. near says what comes before and after it, and go(1) or go(-1) takes you there.
     from is how you arrived: 'on' by pulling through from the lesson before, 'back' from the one after, or nothing. */
  function build(root, mid, L, o) {
    const near = o.near || {}, page = el(`<article class="page lsn ${o.cls}">${o.hero(L)}<div class="vslot"></div>${L.parts.map((p, i) => p.type === 'words' ? `<div class="col prose">${p.html}</div>` : p.name === 'Video' ? '' : `<div class="lsn-b ${piece(p.name).lesson ? '' : SLIM(p.name) ? 'col' : 'wide'}" data-part="${i}"></div>`).join('')}${foot(near.after, L)}</article>`); endstop(page);
    const off = [], w = el('<div class="jp"></div>'), list = [near.before, { no: L.no, t: Words.plain(Words.rich(L.title)) }, near.after].filter(Boolean).map(x => x.t ? x : { ...x, t: Words.plain(Words.rich(x.title)) }), at = near.before ? 1 : 0; root.append(w);
    /* the neighbours: the next lesson's title exactly where it will be, and the end of the one before */
    const beside = k => k > at ? el(`<article class="page lsn l1">${morning(near.after, SEAT)}</article>`) : (() => { const n = el(`<article class="page lsn l1 jp-tail"><div class="col prose">${near.before.tail}</div>${foot(L)}</article>`); endstop(n); return n; })();
    const stop = attachJump(w, { jump: Jumps.findIndex(j => j.name === o.jump), mid, pages: list, start: at, first: page, make: beside, onAdvance: i => o.go?.(i > at ? 1 : -1) });
    off.push(optical($$('header h1, header .jp-mod, header .need', w))); off.push(o.start(page, mid, o.from));
    const film = L.parts.find(p => p.name === 'Video'); film ? off.push(by(Videos, o.video).mount($('.vslot', page), mid, film.data, L)) : $('.vslot', page).remove();
    $$('[data-part]', page).forEach(s => { const p = L.parts[s.dataset.part]; off.push(piece(p.name).mount(s, mid, p.name === 'Homework' ? { ...p.data, raw: { lesson: L.no } } : p.data)); }); off.push(rail(page, mid));
    if (o.from === 'back') { const end = () => scrollTo({ top: 1e6, behavior: 'instant' }); end(); requestAnimationFrame(end); }
    return () => { off.forEach(f => f && f()); stop(); };
  }

  /* he lands as the title's full stop, and the word he lands next to feels it */
  const landing = (p, mid, from) => {
    const k = cast('title', { cls: 'lh1-k' }), dot = from === 'on' && !reduced() && el(DOT); if (dot) $('.lh1-m', p).append(dot); $('.lh1-m', p).append(k); let stop; if (from === 'back') return;
    /* if you pulled your way here, the title's full stop is waiting, and he lands on it */
    const go = () => { stop?.(); scrollTo(0, 0); stop = arrive(k, { onland: v => { dot && dot.remove(); $('.nb .wd', p)?.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translateY(${7 * v}px)`, offset: .28, easing: 'cubic-bezier(.4,0,.4,1)' }, { transform: `translateY(${-2 * v}px)`, offset: .66, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 460 / E.speed }); } }); };
    go(); return () => stop?.();
  };
  /* he stands in the header holding what the lesson promises, and stays open until you close him */
  const PAGE = window.LessonPage = { sheets: [{ x: 68, y: 118, w: 112, h: 140, r: 6, c: 'var(--mx-p2,#7FC1FF)', k: 1.02 }, { x: 60, y: 116, w: 118, h: 146, r: -2, c: 'var(--mx-p1,#7FC1FF)', k: 1, rx: 12, html: `<g font-family="Geologica,sans-serif" fill="#000048"><text x="75" y="139" font-size="9.4" font-weight="500">You’ll leave with</text>${['Who it’s for', 'What’s next', '60, 30, 10'].map((t, i) => `<circle cx="79" cy="${158.4 + i * 17.5}" r="3.4" fill="#FF5516"/><text x="89" y="${163 + i * 17.5}" font-size="13" font-weight="600" letter-spacing="-.3">${t}</text>`).join('')}</g>` }], rise: 98, open: .46, flare: .11 };
  const greeter = (p, mid) => {
    const k = mascot('fold', { colour: 'orange', on: 'mist', quiet: true, g: PAGE, sleepy: false, cls: 'lh4-k' }), r = k.live.rig; $('.lh4-m', p).append(k); k.setAttribute('aria-label', 'Open or close the folder. You’ll leave with: who the job is for, what they need next, and how to split it sixty, thirty, ten.'); let open = false, tm;
    const set = v => { open = v; v ? r.open({ hold: Infinity, wide: PAGE.open }) : r.close(); if (reduced()) { r.o.x = r.o.to = v ? PAGE.open : 0; r.p.x = r.p.to = v ? 1 : 0; r.clear(); r.draw(); } k.live.setMood(v ? 'happy' : 'idle', v ? 2200 : 0); }; k.addEventListener('click', () => set(!open));
    const go = () => { clearTimeout(tm); if (reduced()) return set(true); k.animate([{ transform: 'translateY(104%)' }, { transform: 'none' }], { duration: 780 / E.speed, easing: 'cubic-bezier(.22,.9,.3,1)', delay: 120, fill: 'backwards' }); tm = setTimeout(() => set(true), 720 / E.speed); }; go();
    const stop = latticeField($('canvas', p)); return () => { clearTimeout(tm); stop(); };
  };

  /* the other options are shown with lesson 2.1's words and a few parts changed round */
  const demo = () => LESSONS.find(l => l.no === '2.1') || LESSONS[0], sample = n => ({ type: 'block', name: n, data: SAMPLES[n].data });
  const without = (parts, name) => { const i = parts.findIndex(p => p.name === name); if (i < 0) return parts; const cut = h => h.replace(/<h2 data-head>(?!.*<h2 data-head>)[\s\S]*$/, ''); return parts.map((p, k) => k === i - 1 && p.html ? { ...p, html: cut(p.html) } : p).filter((_, k) => k !== i); };
  const near = L => Words.around(LESSONS, L);
  window.Lessons = [
    { name: 'Morning', def: true, note: 'The standard. Quiet and white, and Fold lands as the title’s full stop.', mount: (r, m, L = demo(), o = {}) => build(r, m, L, { cls: 'l1', video: STANDARD.video, jump: STANDARD.jump, near: o.near || near(L), hero: q => morning(q, SLOT), start: landing, ...o }) },
    { name: 'Big folder', note: 'Morning’s left-aligned title, Workshop’s big character. He holds up what you’ll leave with. Click him to put it away.', mount: (r, m) => { const L = demo(); return build(r, m, { ...L, parts: [...L.parts, sample('Homework')] }, { cls: 'l4', video: 'Front row', jump: STANDARD.jump, near: near(L), hero: q => `<header class="lh4"><canvas aria-hidden="true"></canvas><div class="lh4-g"><div class="lh4-t">${mod(q)}${title(q, DOT)}${need(q)}</div><div class="lh4-m"></div></div></header>`, start: greeter }); } },
    { name: 'Workshop', note: 'Busier and hands-on. The dot field in the header follows you. Deck, Sort it, Scroll story, homework in clay, Lattice jump.', mount: (r, m) => { const L = demo(); return build(r, m, { ...L, parts: [...without(L.parts, 'Bookshelf').map(p => p.name === 'Guess first' ? sample('Sort it') : p), sample('Homework')] }, { cls: 'l2', video: 'Deck', jump: 'Lattice', near: near(L), hero: q => `<header class="lh2"><canvas aria-hidden="true"></canvas><div class="lh2-m"></div><div class="col">${title(q, DOT)}${need(q)}</div></header>`,
      start(p, mid) { const k = cast('header', { size: 290 }); $('.lh2-m', p).append(k); const stop = latticeField($('canvas', p)); if (!reduced()) { k.animate([{ transform: 'translateY(104%)' }, { transform: 'none' }], { duration: 780, delay: 150, easing: 'cubic-bezier(.22,.9,.3,1)', fill: 'backwards' }); setTimeout(() => k.isConnected && k.live.react(), 820); } return stop; } }); } }
  ];
})();
