/* Everyone on the team gets a colour. On the shared page the picks are saved with the page, so everyone sees what's taken.
   One document per colour, { who }, and a colour can only be claimed while it's free. Opened from a folder there is nowhere
   to save, so it shows the two that are settled and lets you look. */
(function () {
  'use strict';
  const { el, $, $$ } = Kit, MX = window.Mascots, PEOPLE = ['Jake', 'Kay', 'David', 'Matthew', 'Sonija'], SETTLED = { orange: 'Jake', butter: 'Kay' };
  const COLOURS = ['orange', 'butter', 'sky', 'peach', 'blue', 'lilac', 'rose', 'coral', 'shell', 'cream', 'dusk'];
  const mine = v => { try { if (v === undefined) return localStorage.getItem('fnd:me') || ''; localStorage.setItem('fnd:me', v); } catch (_) { return ''; } }, tidy = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 20);
  let store; const db = () => store ||= (async () => { try { return await window.claude?.use?.('db') || null; } catch (_) { return null; } })();

  window.teamColours = root => {
    const n = el(`<section class="tm"><h2>Pick your colour</h2><p class="famv-p">Everyone on the team gets a folder. Choose your name, then a colour that’s free.</p><div class="tm-w" role="group" aria-label="Your name"></div><p class="tm-s" role="status"></p><div class="tm-g"></div></section>`); root.append(n);
    const names = $('.tm-w', n), says = $('.tm-s', n), grid = $('.tm-g', n); let me = tidy(mine()), picks = { ...SETTLED }, box = null, busy = false, dead = false, off = null, late;
    const say = t => { says.textContent = t; }, of = w => Object.keys(picks).find(c => picks[c] === w);
    const tiles = COLOURS.map(c => { const b = el(`<button type="button" class="tm-c"><span class="tm-m"></span><b></b><span>${MX.COL[c].name}</span></button>`), m = mascot('fold', { size: 132, decor: true, tag: 'span', colour: c, on: 'white', sleepy: false }); $('.tm-m', b).append(m); b.onpointerenter = () => m.live.rig.ajar(.34); b.onpointerleave = () => m.live.rig.ajar(0); b.onclick = () => pick(c); grid.append(b); return { c, b, m, tag: $('b', b) }; });
    /* only what changed is touched, so a pick by someone else never disturbs yours */
    const draw = () => tiles.forEach(t => { const w = picks[t.c] || '', own = !!w && w === me; if (t.w === w && t.own === own) return; const fresh = t.w !== undefined && w && t.w !== w; t.w = w; t.own = own; t.tag.textContent = w || 'Free'; t.b.toggleAttribute('data-taken', !!w); t.b.toggleAttribute('data-mine', own); t.b.setAttribute('aria-label', `${MX.COL[t.c].name}, ${w ? own ? 'yours' : 'taken by ' + w : 'free'}`); if (fresh) { t.m.live.rig.open({ hold: .7 }); t.m.live.setMood('happy', 1600); if (!reduced()) t.tag.animate([{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: Kit.OUT }); } });
    const hello = () => say(!me ? 'Who are you?' : of(me) ? `${MX.COL[of(me)].name} is yours, ${me}. Pick another to swap.` : `Hi ${me}. Pick any colour that’s free.`);
    const be = w => { me = tidy(w); mine(me); $$('button', names).forEach(b => b.setAttribute('aria-pressed', b.dataset.n === me)); draw(); hello(); };
    PEOPLE.forEach(p => { const b = el('<button type="button" class="chip"></button>'); b.dataset.n = b.textContent = p; b.onclick = () => be(p); names.append(b); });
    const other = el('<label class="tm-o"><span class="vh">Another name</span><input type="text" maxlength="20" placeholder="Someone else" autocomplete="off"></label>'), input = $('input', other); names.append(other); input.addEventListener('change', () => { if (tidy(input.value)) be(input.value); }); input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); }); if (me && !PEOPLE.includes(me)) input.value = me; be(me);

    async function pick(c) {
      const t = tiles.find(x => x.c === c), w = picks[c]; if (!me) { t.m.live.react(); say('Choose your name first.'); names.querySelector('button').focus(); return; } if (w === me) { t.m.live.react(); return say(`${MX.COL[c].name} is already yours.`); } if (w) { t.m.live.rig.shake(); return say(`${w} has ${MX.COL[c].name.toLowerCase()}. Pick one that’s free.`); }
      if (!box) { t.m.live.react(); return say('Picks are saved on the shared page. Here you can look around.'); } if (busy) return; busy = true; say('Saving…');
      try {
        /* hold the colour for a moment, look again, and only then take it, so two people can't both win */
        const d = box.doc('colours/' + c), got = await d.acquire({ holder: me + Math.random().toString(36).slice(2, 8), ttlMs: 4000 }), s = got.acquired && await d.get(), held = s && s.exists ? tidy(s.data().who) : ''; if (!got.acquired || (held && held !== me)) { t.m.live.rig.shake(); say(`Someone just took ${MX.COL[c].name.toLowerCase()}. Pick another.`); return; }
        const before = Object.keys(picks).filter(k => picks[k] === me && k !== c); await d.set({ who: me }); for (const k of before) await box.doc('colours/' + k).set({ who: '' }); picks = { ...picks, [c]: me }; before.forEach(k => delete picks[k]); if (!dead) { draw(); say(`${MX.COL[c].name} is yours, ${me}.`); }
      } catch (e) { say(e?.code === 'invalid_argument' ? 'You can look at this page but not change it. Ask whoever shared it to make you a contributor.' : 'That didn’t save. Try again in a moment.'); } finally { busy = false; }
    }
    if (window.claude) { say('Checking what’s taken…'); db().then(d => { if (dead) return; if (!d) return hello(); box = d; late = setTimeout(() => say('Can’t reach the saved picks yet. What you see may be out of date.'), 10000); off = d.collection('colours').onSnapshot(q => { if (dead) return; const seen = {}; q.docs.forEach(x => { const w = tidy(x.data()?.who); if (w && COLOURS.includes(x.id)) seen[x.id] = w; }); if (!q.metadata.fromCache || q.size) { picks = seen; draw(); } if (!q.metadata.fromCache) { clearTimeout(late); if (!busy) hello(); } }, () => { clearTimeout(late); box = null; say('Picks can’t be saved right now.'); }); }); }
    return () => { dead = true; clearTimeout(late); off?.(); };
  };
})();
