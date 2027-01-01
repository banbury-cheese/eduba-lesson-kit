/* More diagrams, in the spirit of Guess first and Sort it: one thing to do, one thing you find out. */
(function () {
  'use strict';
  const { el, $, $$, clamp, lerp, OUT, IO, spring, drag, center, swap, icon, wait, burst } = Kit, D = window.Diagrams;
  const who = (id, c, o) => mascot(id, { ...o, colour: c, on: o?.on || 'mist' });
  const seen = Kit.seen;

  /* 9. Skill line-up: three folders, three labels, and only one ever opens */
  D.push({ name: 'Skill line-up', cast: 'skills', lesson: '1.2 Skills (and Projects)', note: 'The skill file, redrawn. Three skills stand in a row showing only their labels. Ask for something: they read it, two shake their heads, and one opens up with its steps.',
    before: 'The AI only sees the names and descriptions until your request matches one. Then it opens that skill and follows it.', after: 'So the label does the work. If a skill never fires, rewrite the description before you touch the steps.',
    mount(root, mid, txt) {
      const WHO = [['fold', 'orange'], ['boots', 'tide'], ['tuft', 'peach']], K = txt.skills.map((s, i) => [s.name, s.when, ...WHO[i], s.steps]), R = txt.asks.map(a => [a.text, a.skill]);
      const n = el(`<figure class="fig e1 wide"><div class="e1-q"><span>Ask for something</span>${R.map((q, i) => `<button type="button" data-i="${i}" aria-pressed="false">${q[0]}</button>`).join('')}</div><div class="e1-row">${K.map(k => `<div class="e1-k"><div class="e1-m"></div><div class="e1-l"><b>${k[0]}</b><p>${k[1]}</p></div></div>`).join('')}</div><div class="e1-out"><div class="e1-steps" aria-live="polite"></div><p class="e1-c"><span class="num">0</span> files opened</p></div></figure>`); root.append(n);
      const ks = $$('.e1-k', n), ms = K.map((k, i) => { const m = who(k[2], k[3], { size: 168, sleepy: false }); $('.e1-m', ks[i]).append(m); return m; }), out = $('.e1-steps', n), cnt = $('.e1-c', n); let id = 0; out.innerHTML = '<p>All shut. Three labels are all it has read.</p>';
      $$('.e1-q button', n).forEach((b, q) => b.onclick = async () => {
        const me = ++id, hit = R[q][1]; $$('.e1-q button', n).forEach(x => x.setAttribute('aria-pressed', x === b)); ks.forEach(k => { k.removeAttribute('data-open'); k.removeAttribute('data-no'); k.removeAttribute('data-read'); }); ms.forEach(m => { m.live.rig.rest({ o: 0, p: 0 }, .3); m.live.base = 'idle'; m.live.setMood('idle'); m.live.lookAt(...center(b)); }); swap(out, '<p>Reading the labels…</p>'); cnt.innerHTML = '<span class="num">0</span> files opened'; await wait(reduced() ? 1 : 340);
        for (let i = 0; i < 3; i++) { if (me !== id) return; ks[i].toggleAttribute('data-read', true); ms[i].live.lookAt(...center($('.e1-l', ks[i]))); await wait(reduced() ? 1 : 300); if (me !== id) return; ks[i].removeAttribute('data-read'); ms[i].live.lookFree(); if (i !== hit) { ks[i].toggleAttribute('data-no', true); ms[i].live.rig.shake(); await wait(reduced() ? 1 : 130); } }
        if (me !== id) return; if (hit < 0) { swap(out, '<p><strong>No label matches, so nothing opens.</strong> It answers without a skill.</p>'); return; }
        ks[hit].toggleAttribute('data-open', true); ms[hit].live.setMood('happy', 2200); ms[hit].live.rig.rest({ o: .8, p: 1 }, .5, .2); await wait(reduced() ? 1 : 220); if (me !== id) return; cnt.innerHTML = '<span class="num">1</span> file opened'; swap(out, `<p><strong>${K[hit][0]}</strong> opens, and now it can read the steps:</p><ol>${K[hit][4].map(s => `<li>${s}</li>`).join('')}</ol>`);
      });
    } });

  /* 10. Write the label: the same skill, three descriptions, five requests */
  D.push({ name: 'Write the label', cast: 'label', lesson: '1.2 Skills (and Projects)', note: 'You write the description, then watch five requests go past it. Too vague and it opens for everything; too narrow and it sleeps through the real ones.',
    before: 'A skill’s description is the only thing the AI reads before deciding. Pick one for how-i-reply, then see what it opens for.', after: 'Say when to use it, in the words you’d actually type.',
    mount(root, mid, txt) {
      const L = txt.labels.map(l => [l.text, l.opens, l.says]), R = txt.requests.map(r => [r.text, r.want === 'yes']), N = R.length;
      const n = el(`<figure class="fig e2 wide on-dark"><div class="e2-l"><p class="e2-h">The label says</p><div class="e2-o" role="radiogroup" aria-label="Description">${L.map((l, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}">${l[0]}</button>`).join('')}</div><div class="e2-m"></div></div><div class="e2-r"><ul>${R.map(r => `<li><span>${r[0]}</span><em></em></li>`).join('')}</ul><p class="e2-s" aria-live="polite">Pick a label.</p></div></figure>`); root.append(n); const m = cast('label', { size: 190, sleepy: false }); $('.e2-m', n).append(m); const li = $$('li', n), say = $('.e2-s', n); let id = 0;
      const run = async i => { const me = ++id; $$('.e2-o button', n).forEach((b, k) => b.setAttribute('aria-checked', k === i)); li.forEach(x => { x.removeAttribute('data-v'); $('em', x).textContent = ''; }); m.live.setMood('idle'); m.live.rig.rest({ p: 0 }, .3); swap(say, `${Words.count(N)} requests go past…`); let ok = 0; await wait(reduced() ? 1 : 300);
        for (let k = 0; k < N; k++) { if (me !== id) return; const fire = L[i][1][k], want = R[k][1], v = fire && want ? 'yes' : fire ? 'extra' : want ? 'missed' : 'no'; if (fire === want) ok++; m.live.lookAt(...center(li[k])); li[k].dataset.v = v; $('em', li[k]).textContent = { yes: 'opens', extra: 'opens, but shouldn’t', missed: 'stays shut, but shouldn’t', no: 'stays shut' }[v]; fire ? m.live.rig.gulp(.16) : m.live.rig.shake(); await wait(reduced() ? 1 : 460); }
        if (me !== id) return; m.live.lookFree(); m.live.setMood(ok === N ? 'happy' : 'think', 2400); if (ok === N) burst(...center(m), 30, ['#FF5516', '#FFA766', '#7FC1FF', '#fff']); swap(say, L[i][2]); };
      $$('.e2-o button', n).forEach((b, i) => { b.onclick = () => run(i); b.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const q = $$('.e2-o button', n)[(i + d + 3) % 3]; q.focus(); q.click(); } }; }); const io = seen(n, () => run(0), .6); return () => { id++; io.disconnect(); };
    } });

  /* 11. The drawer: the other way to show a map. Nothing travels; the right files simply come up */
  D.push({ name: 'The drawer', cast: 'drawer', lesson: '1.3 and 2.3', note: 'The same idea as Errand run with nothing travelling. Your whole folder is a drawer of tabs. Ask for something and only the files on that line of the map come up.',
    before: 'Give your folder two different jobs back to back. Watch what comes up for each.', after: 'If everything comes up every time, your map is too vague. Tighten that line and try again.',
    mount(root, mid, txt) {
      const F = txt.files.map(f => f.name), J = txt.jobs.map(j => [j.ask, j.reads, j.map]);
      const n = el(`<figure class="fig e3 wide"><div class="e3-top"><div class="e3-q"><p>Ask for</p>${J.map((j, i) => `<button type="button" data-i="${i}" aria-pressed="false">${j[0]}</button>`).join('')}</div><div class="e3-side"><div class="e3-m"></div><div><p class="e3-n" aria-live="polite"><b class="num">0</b> of ${F.length} files</p><p class="e3-map"></p></div></div></div><div class="e3-dr" style="--n:${F.length}">${F.map((f, i) => `<div class="e3-f" style="--i:${i}"><span>${f}</span></div>`).join('')}<div class="e3-front"><i></i></div></div><label class="d6-sw"><input type="checkbox" role="switch" checked><i></i><span>Keep the map on</span></label></figure>`); root.append(n); const m = cast('drawer', { size: 128, sleepy: false }); $('.e3-m', n).append(m); const fs = $$('.e3-f', n), sw = $('input', n), N = $('.e3-n', n), M = $('.e3-map', n); let cur = -1;
      const go = i => { cur = i; const map = sw.checked, up = map ? J[i][1] : F.map((_, k) => k); $$('.e3-q button', n).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); let o = 0; fs.forEach((f, k) => { const on = up.includes(k), need = J[i][1].includes(k); f.style.setProperty('--d', on ? (o++ * 45) + 'ms' : '0ms'); f.toggleAttribute('data-up', on); f.toggleAttribute('data-extra', on && !need); }); swap(N, `<b class="num">${up.length}</b> of ${F.length} files`); swap(M, map ? 'The map says ' + J[i][2] : 'No map, so it reads the lot.'); m.live.rig.rest({ p: map ? lerp(-.8, .2, (up.length - 3) / 3) : 3 }, .5, .42); m.live.setMood(map ? 'happy' : 'wow', map ? 1400 : 2600); };
      $$('.e3-q button', n).forEach((b, i) => b.onclick = () => go(i)); sw.onchange = () => go(Math.max(0, cur)); const io = seen(n, () => setTimeout(() => cur < 0 && go(0), 300), .6); return () => io.disconnect();
    } });
})();
