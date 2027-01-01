/* The words. Reads a lesson's text file, turns it into what the page needs, and says what's wrong in plain language.
   The page and make.mjs both use this file, so a lesson is read the same way in both.
   To change what an activity accepts, change its entry in FIELDS: the checker and the guide follow. */
(function (G) {
  'use strict';
  const W = G.Words = {};

  /* ---------- typing ---------- */
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  /* straight quotes and three dots become the real ones */
  const curl = s => s.replace(/(^|[\s([“‘|*_])"(?=\S)/g, '$1“').replace(/"/g, '”').replace(/(^|[\s([“|*_])'(?=\S)/g, '$1‘').replace(/'/g, '’').replace(/\.\.\./g, '…');
  const safe = u => /^(https?:|mailto:|#|\.{0,2}\/|[\w-]+[./])/i.test(u) && !/^(javascript|data|vbscript):/i.test(u);
  /* **bold**, *italic*, `code` and [a link](https://…). Everything else is shown exactly as typed */
  W.rich = s => String(s).split(/(`[^`]+`)/).map((t, i) => i % 2 ? `<code>${esc(t.slice(1, -1))}</code>` : t.split(/(\[[^\]]+\]\([^)\s]+\))/).map((q, k) => { if (k % 2) { const m = q.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/); if (safe(m[2])) return `<a href="${esc(m[2])}"${/^https?:/i.test(m[2]) ? ' target="_blank" rel="noopener"' : ''}>${W.rich(m[1])}</a>`; } return esc(curl(q)).replace(/&lt;br&gt;/g, '<br>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*(?!\*)/g, '$1<em>$2</em>'); }).join('')).join('');
  /* the same words with no tags, for labels that are read out */
  W.plain = h => String(h).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '');
  W.slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const size = s => String(s).replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').length;
  const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']; W.count = n => COUNT[n] || String(n);
  const key = s => s.trim().toLowerCase().replace(/[^a-z0-9]+(.)?/g, (_, c) => c ? c.toUpperCase() : '');
  const near = (s, all) => { const pre = all.find(a => s.length > 2 && a.toLowerCase().startsWith(s.toLowerCase())); if (pre) return pre; const d = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; }, q = all.map(a => [d(s.toLowerCase(), a.toLowerCase()), a]).sort((a, b) => a[0] - b[0])[0]; return q && q[0] <= Math.max(2, s.length * .4) ? q[1] : ''; };

  /* ---------- what each piece accepts ----------
     line(max, otherwise)  one line. With "otherwise" it may be left out
     row({...})            one line in parts, split by |
     list(min, max, {...}) a dash list, each line in parts, split by |
     A part is its longest length, or { max, opt: true }, or { any: [...] }, or { rest: max } for "and the rest" */
  const line = (max, or) => ({ t: 'line', max, or }), row = (parts, or) => ({ t: 'row', parts, or }), list = (min, max, parts, or) => ({ t: 'list', min, max, parts, or }), opt = max => ({ max, opt: true });
  const names = (d, from, s, say, at, what) => s.split(',').map(x => x.trim()).filter(Boolean).map(x => { const k = from.findIndex(f => f.toLowerCase() === x.toLowerCase()); if (k < 0) { const q = near(x, from); say(at, `“${x}” isn’t in the list of ${what}.${q ? ` Did you mean “${q}”?` : ''}`); } return k; }).filter(k => k >= 0);

  const F = W.FIELDS = {
    Walkthrough: { kind: 'activity', group: 'Show how it works', use: 'A process with steps, taken one at a time.',
      fields: { Title: line(28), Ask: row({ say: 24, text: 90 }), Stops: list(3, 6, { name: 13, text: 120 }) } },
    'The desk': { kind: 'activity', group: 'Show how it works', use: 'What the AI can see, and what gets in the way.',
      fields: { Papers: list(6, 6, { name: 16, kind: { any: ['needed', 'extra'] }, says: 62 }), Empty: line(62), Wrong: line(62), Done: line(62), 'Too many': line(62, '{n} things here. Which one did you mean?') },
      settle(d, say, at) { const k = d.papers.filter(p => p.kind === 'needed').length; if (k < 1 || k > 3) say(at('papers'), 'Mark one, two or three papers as “needed”, and the rest as “extra”.'); } },
    'Errand run': { kind: 'activity', group: 'Show how it works', use: 'Which files get read, and which get left alone.',
      fields: { Files: list(5, 11, { name: 30 }), Jobs: list(2, 3, { ask: 48, reads: 400, saves: 30, made: 24 }) },
      settle(d, say, at) { const F = d.files.map(f => f.name); d.files = F.map(f => { const up = F.find(x => x !== f && x.endsWith('/') && f.startsWith(x)); return { name: up ? f.slice(up.length) : f, in: up ? F.indexOf(up) : -1 }; }); d.jobs.forEach((j, i) => { j.reads = names(d, F, j.reads, say, at('jobs', i), 'Files').sort((a, b) => a - b); j.saves = names(d, F, j.saves, say, at('jobs', i), 'Files')[0] ?? 0; if (!j.reads.length) say(at('jobs', i), 'This job reads nothing. List the files it reads, with commas between them.'); }); } },
    'Skill line-up': { kind: 'activity', group: 'Show how it works', use: 'How the right one gets picked.',
      fields: { Skills: list(3, 3, { name: 14, when: 52, steps: { rest: 52, min: 2, max: 3 } }), Asks: list(3, 5, { text: 26, skill: 14 }) },
      settle(d, say, at) { const S = d.skills.map(s => s.name); d.asks.forEach((a, i) => { a.skill = /^nothing$/i.test(a.skill) ? -1 : names(d, S, a.skill, say, at('asks', i), 'Skills (or “nothing”)')[0] ?? -1; }); } },
    'The drawer': { kind: 'activity', group: 'Show how it works', use: 'Needing a few things, not all of them.',
      fields: { Files: list(6, 10, { name: 13 }), Jobs: list(2, 3, { ask: 40, reads: 240, map: 60 }) },
      settle(d, say, at) { const F = d.files.map(f => f.name); F.forEach((f, i) => { const w = f.split(' ').find(x => x.length > 9); if (w) say(at('files', i), `“${w}” is too wide for a tab. Keep each word to 9 letters.`); }); d.jobs.forEach((j, i) => { j.reads = names(d, F, j.reads, say, at('jobs', i), 'Files'); if (!j.reads.length) say(at('jobs', i), 'This job needs at least one file.'); }); } },
    'Scroll story': { kind: 'activity', group: 'Show how it works', use: 'A change that happens bit by bit. It always tells the same five beats: what comes in, who it’s for, what matters, what goes wrong, and how it’s solved.',
      fields: { Columns: row({ a: 6, b: 18, c: 5, d: 9 }), Rows: list(3, 5, { a: 6, b: 20, c: 4, d: 9, flag: { max: 4, opt: true, any: ['flag'] } }), Beats: list(5, 5, { title: 22, text: 170 }), Note: list(1, 2, { text: 96 }), Split: list(2, 3, { n: 4, text: 14 }, []) },
      settle(d, say, at) { const k = d.rows.filter(r => r.flag).length; if (k < 1 || k > 2) say(at('rows'), 'Put “| flag” at the end of one or two rows: the ones that matter.'); } },
    'Guess first': { kind: 'activity', group: 'Let them find out', use: 'A number or a split people usually get wrong.',
      fields: { Title: line(40), Hint: line(80, 'Drag the handles. Split it before you see the answer.'), Parts: list(3, 3, { name: 44, text: 72, n: { num: [5, 90] } }), 'Begin at': row({ a: { num: [3, 94] }, b: { num: [3, 94] }, c: { num: [3, 94] } }, { a: 33, b: 33, c: 34 }), Start: line(60), Button: line(24, 'Show the answer'), Near: line(70), 'Too much': line(70), Otherwise: line(70) },
      settle(d, say, at) { const t = d.parts.reduce((a, p) => a + p.n, 0); if (t !== 100) say(at('parts'), `The three numbers have to add up to 100. They add up to ${t}.`); } },
    'Word by word': { kind: 'activity', group: 'Let them find out', use: 'How much is hiding in one short sentence.',
      fields: { Words: list(2, 4, { text: 15, asks: 16, answer: 40 }), Reply: list(3, 5, { before: 112, after: 80, word: { num: [1, 4] } }), Start: line(70, 'Something is hiding in every word. Tap one.'), Done: line(110), Undo: line(70, 'Take the answer away and it goes back to guessing.') },
      settle(d, say, at) { d.words.forEach((w, i) => { if (!d.reply.some(r => r.word === i + 1)) say(at('words', i), `Nothing in the reply changes for “${w.text}”. End one line of the reply with “| ${i + 1}”.`); }); d.reply.forEach((r, i) => { if (r.word > d.words.length) say(at('reply', i), `There is no word ${r.word}. There are ${d.words.length}.`); }); const n = d.reply.reduce((a, r) => a + r.before.length, 0); if (n > 260) say(at('reply'), `The reply is ${n} characters before it’s corrected. The most that fits is 260, or it covers Peek.`); } },
    'Line, hand, lock': { kind: 'activity', group: 'Let them find out', use: 'The difference between a request and a real limit.',
      fields: { Stops: list(3, 3, { name: 20, text: 40 }), Start: line(50), Button: line(18), End: line(8) } },
    'Ten drops': { kind: 'activity', group: 'Let them find out', use: 'What repeats, what varies, and why.',
      fields: { Steady: row({ name: 22, text: 52 }), Varies: row({ name: 22, text: 52 }), Button: line(18, 'Ask ten times'), Slider: row({ name: 36, low: 24, high: 32 }) } },
    'Sort it': { kind: 'activity', group: 'Make them choose', use: 'Telling one kind of thing from another.',
      fields: { Ask: line(40, 'Where does this one go?'), Slots: list(2, 4, { name: 9, text: 22 }), Cards: list(4, 8, { text: 56, slot: 9, why: 66 }), Done: line(66, 'All sorted.') },
      settle(d, say, at) { const S = d.slots.map(s => s.name); d.cards.forEach((c, i) => { c.slot = names(d, S, c.slot, say, at('cards', i), 'Slots')[0] ?? 0; }); S.forEach((s, i) => { if (!d.cards.some(c => c.slot === i)) say(at('slots', i), `Nothing goes in “${s}”. Every slot needs at least one card.`); }); } },
    'Next Monday': { kind: 'activity', group: 'Make them choose', use: 'A choice that only matters later.',
      fields: { Corrections: list(4, 5, { text: 36, kind: { any: ['keep', 'fact'] } }), 'This week': row({ name: 12, asks: 52, reply: 110, sign: 24 }), 'Next week': row({ name: 12, asks: 52 }), Letter: list(3, 5, { from: { num: [1, 5] }, kept: 80, not: opt(110) }), Wrong: line(130), Done: line(110), 'Not yet': line(110) },
      settle(d, say, at) { d.letter.forEach((l, i) => { if (l.from > d.corrections.length) return say(at('letter', i), `There is no correction ${l.from}.`); if (d.corrections[l.from - 1].kind === 'keep' && !l.not) say(at('letter', i), 'Say what it writes when this one isn’t kept, after a second “|”.'); }); d.corrections.forEach((c, i) => { if (!d.letter.some(l => l.from === i + 1)) say(at('corrections', i), `Nothing in the letter changes for “${c.text}”. Add a line that starts “${i + 1} |”.`); }); } },
    Dominoes: { kind: 'activity', group: 'Teach them to check', use: 'What it costs to catch something late.',
      fields: { Stages: list(4, 6, { name: 10, cost: 56 }) } },
    'Write the label': { kind: 'activity', group: 'Teach them to check', use: 'Too vague, too narrow, or just right.',
      fields: { Labels: list(3, 3, { text: 40, opens: 20, says: 86 }), Requests: list(4, 6, { text: 36, want: { any: ['yes', 'no'] } }) },
      settle(d, say, at) { const right = d.requests.map(r => r.want === 'yes'); let good = 0; d.labels.forEach((l, i) => { const q = /^none$/i.test(l.opens) ? [] : l.opens.split(',').map(Number); if (q.some(x => !(x >= 1 && x <= right.length))) say(at('labels', i), `Say which requests it opens for, by number: “1, 2”. There are ${right.length}.`); l.opens = right.map((_, k) => q.includes(k + 1)); if (l.opens.every((v, k) => v === right[k])) good++; }); if (good !== 1) say(at('labels'), good ? 'Only one label should get every request right.' : 'One label has to get every request right: opening for each “yes” and no others.'); } },
    'Pull the thread': { kind: 'activity', group: 'Teach them to check', use: 'Tying a claim to its source.',
      fields: { Titles: row({ draft: 28, note: 28 }), Note: line(250), Lines: list(3, 5, { text: 44, proof: 60, says: 62 }), None: line(36, 'Nothing in the note says this'), Done: line(100) },
      settle(d, say, at) { let k = 0; const N = W.rich(d.note); d.lines.forEach((l, i) => { if (/^nothing$/i.test(l.proof)) { l.proof = ''; k++; } else if (!N.includes(W.rich(l.proof))) say(at('lines', i), `“${l.proof}” isn’t in the note word for word. Copy the exact words.`); }); if (k !== 1) say(at('lines'), 'Exactly one line needs “nothing” as its proof. That’s the guess they have to catch.'); } },

    Bookshelf: { kind: 'block', group: 'Around the reading', use: 'Further reading you can pick from.', slim: true,
      fields: { Books: list(3, 7, { title: 38, year: { num: [1000, 2100] }, by: 34, why: 90 }) } },
    Homework: { kind: 'block', group: 'Around the reading', use: 'One question at a time, saved on their device as they go.',
      fields: { Questions: list(3, 5, { ask: 48, short: 9, example: 48 }), Button: line(18, 'Press it in clay'), Done: line(60, 'Done. It’s saved on this device.') } },
    Checklist: { kind: 'block', group: 'Around the reading', use: 'What they’ll leave with, ticked off.', slim: true,
      fields: { Title: line(30, 'You’ll leave with'), Items: list(3, 3, { text: 60 }) } },
    Highlight: { kind: 'block', group: 'Something to keep', use: 'Copy a prompt. Put [square brackets] round the parts they should change.', slim: true,
      fields: { Prompt: line(260) } },
    'Hold out': { kind: 'block', group: 'Something to keep', use: 'Take one file. Put the file in lessons/files.',
      fields: { File: line(36), About: line(120) } },
    'Pack it': { kind: 'block', group: 'Something to keep', use: 'Take a whole folder. Put the folder in lessons/files.',
      fields: { Folder: line(24), Files: list(2, 6, { name: 30, text: 48 }) } },
    Video: { kind: 'video', group: 'Video', use: 'The lesson’s video. YouTube, Vimeo, Loom, or an .mp4. Chapters only work with an .mp4.',
      fields: { Link: line(400), Picture: line(200, ''), Captions: line(200, ''), Chapters: list(2, 8, { at: 8, title: 32 }, []) },
      settle(d, say, at) { const t = s => s.split(':').reduce((a, b) => a * 60 + +b, 0); d.chapters.forEach((c, i) => { if (!/^\d+(:\d\d){1,2}$/.test(c.at)) say(at('chapters', i), 'Write the time like 1:30.'); c.at = t(c.at); if (i && c.at <= d.chapters[i - 1].at) say(at('chapters', i), 'Chapters go in order, earliest first.'); }); if (d.chapters[0]) d.chapters[0].at = 0; if (d.link !== 'stand-in' && !W.video(d.link)) say(at('link'), 'I can play YouTube, Vimeo, Loom, or a link that ends in .mp4.'); } }
  };
  /* looked at and not chosen. Lessons aren't built with them */
  const NOTUSED = { deck: 'Front row', 'big folder': 'Morning', workshop: 'Morning', 'from the dot': 'Clean', lattice: 'Full stop' };

  W.video = u => { let m; if (m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/)) return { by: 'youtube', src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&enablejsapi=1&playsinline=1` }; if (m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/)) return { by: 'vimeo', src: `https://player.vimeo.com/video/${m[1]}?autoplay=1${m[2] ? '&h=' + m[2] : ''}` }; if (m = u.match(/loom\.com\/(?:share|embed)\/(\w+)/)) return { by: 'loom', src: `https://www.loom.com/embed/${m[1]}?autoplay=1&hideEmbedTopBar=true` }; if (/\.(mp4|webm|m4v)(\?.*)?$/i.test(u)) return { by: 'file', src: u }; return null; };

  /* ---------- one piece: the lines between ::: and ::: ---------- */
  const block = (lines, from) => { const raw = {}; let cur = null, last = null; const stray = []; lines.forEach((l, i) => { const n = from + i, s = l.trim(); if (!s) { last = null; return; } const k = !/^\s*[-*]\s/.test(l) && s.match(/^([A-Z][A-Za-z ]{1,16}):(?:\s+(.*))?$/), it = s.match(/^[-*]\s+(.*)$/); if (k) { cur = raw[key(k[1])] = { label: k[1], value: k[2] || '', items: [], n }; last = null; } else if (it && cur) { cur.items.push(last = { text: it[1], n }); } else if (cur) { if (last) last.text += ' ' + s; else if (cur.items.length) cur.items.push(last = { text: s, n }); else cur.value = (cur.value + ' ' + s).trim(); } else stray.push(n); }); return { raw, stray }; };
  const split = s => s.split(/\s*\|\s*/);
  const readParts = (parts, text, say, n) => { const out = {}, got = split(text), P = Object.entries(parts); P.forEach(([k, r], i) => { const o = typeof r === 'number' ? { max: r } : r; if (o.rest) { out[k] = got.slice(i).filter(Boolean); if (out[k].length < o.min || out[k].length > o.max) say(n, `Give it ${o.min} or ${o.max} steps after the first two parts, with | between them. It has ${out[k].length}.`); out[k].forEach(x => size(x) > o.rest && say(n, `“${x}” is ${size(x)} characters. The most that fits is ${o.rest}.`)); return; } let v = (got[i] || '').trim(); if (!v) { if (!o.opt) say(n, `Part ${i + 1} is missing (${W.part(k)}). Write it as: ${P.map(p => W.part(p[0])).join(' | ')}`); out[k] = o.num ? 0 : ''; return; } if (o.num) { const q = Number(v); if (!Number.isFinite(q) || q < o.num[0] || q > o.num[1]) say(n, `“${v}” should be a number from ${o.num[0]} to ${o.num[1]}.`); out[k] = Number.isFinite(q) ? q : 0; return; } if (o.any) { const q = o.any.find(a => a === v.toLowerCase()); if (!q) say(n, `“${v}” should be ${o.any.map(a => `“${a}”`).join(' or ')}.`); out[k] = q || o.any[0]; return; } if (size(v) > o.max) say(n, `“${v.length > 42 ? v.slice(0, 40).trim() + '…' : v}” is ${size(v)} characters. The most that fits is ${o.max}.`); out[k] = v; }); const many = P.some(p => p[1].rest); if (!many && got.length > P.length) say(n, `There are ${got.length} parts here and I only expected ${P.length}: ${P.map(p => W.part(p[0])).join(' | ')}`); return out; };
  /* how the parts are named when I explain them */
  const SAY = { say: 'what they ask', text: 'the words', name: 'a name', n: 'a number', a: 'first', b: 'second', c: 'third', d: 'fourth', kind: 'which kind', says: 'what it says', asks: 'what it asks', ask: 'what they ask', reads: 'what it reads', saves: 'where it saves', made: 'what it makes', flag: 'flag, if it matters', answer: 'the answer', before: 'before', after: 'after', word: 'which word changes it', slot: 'which slot', why: 'why', when: 'when to use it', steps: 'two or three steps', skill: 'which skill, or nothing', map: 'the line in the map', reply: 'the reply', sign: 'how it’s signed', from: 'which correction', kept: 'if it’s kept', not: 'if it isn’t', cost: 'what it costs to fix here', opens: 'which requests it opens for', want: 'yes or no', draft: 'title of the draft', note: 'title of the note', proof: 'the exact words that prove it, or nothing', title: 'a title', year: 'year', by: 'who wrote it', short: 'a short name for it', example: 'an example', low: 'one end', high: 'the other end', at: 'time' };
  W.part = k => SAY[k] || k;
  W.read = (name, lines, from, problems) => {
    const f = F[name], { raw, stray } = block(lines, from), d = {}, say = (n, t) => problems.push({ n, fix: true, say: t, in: name }), at = (k, i) => { const r = raw[k]; return !r ? from - 1 : i === undefined ? r.n : r.items[i]?.n || r.n; }; const keys = Object.keys(f.fields).map(key);
    stray.forEach(n => say(n, 'This line isn’t under anything. Start it with a name and a colon.'));
    for (const k in raw) if (!keys.includes(k)) { const q = near(raw[k].label, Object.keys(f.fields)); say(raw[k].n, `${name} doesn’t have “${raw[k].label}”.${q ? ` Did you mean “${q}”?` : ` It has: ${Object.keys(f.fields).join(', ')}.`}`); }
    for (const [label, r] of Object.entries(f.fields)) { const k = key(label), got = raw[k], empty = !got || (!got.value && !got.items.length); if (empty) { if (r.or === undefined) say(got?.n || from - 1, `It needs “${label}:”.`); d[k] = r.or !== undefined ? JSON.parse(JSON.stringify(r.or)) : r.t === 'list' ? [] : r.t === 'row' ? Object.fromEntries(Object.keys(r.parts).map(p => [p, ''])) : ''; continue; }
      if (r.t === 'line') { const v = (got.value + ' ' + got.items.map(x => x.text).join(' ')).trim(); if (size(v) > r.max) say(got.n, `“${label}” is ${size(v)} characters. The most that fits is ${r.max}.`); d[k] = v; }
      else if (r.t === 'row') d[k] = readParts(r.parts, got.value, say, got.n);
      else { const it = got.items.length ? got.items : [{ text: got.value, n: got.n }]; if (it.length < r.min || it.length > r.max) say(got.n, r.min === r.max ? `“${label}” needs exactly ${r.min}. It has ${it.length}.` : `“${label}” can have ${r.min} to ${r.max}. It has ${it.length}.`); d[k] = it.map(x => readParts(r.parts, x.text, say, x.n)); } }
    if (!problems.some(p => p.in === name && p.fix && p.n >= from - 1)) f.settle?.(d, say, at);
    return d;
  };
  /* every string becomes safe to put on the page */
  W.ready = d => typeof d === 'string' ? W.rich(d) : Array.isArray(d) ? d.map(W.ready) : d && typeof d === 'object' ? Object.fromEntries(Object.entries(d).map(([k, v]) => [k, k === 'raw' ? v : W.ready(v)])) : d;

  /* ---------- the reading itself: headings, paragraphs, lists, pictures ---------- */
  const md = (lines, from, problems) => {
    const out = []; let i = 0; const at = k => from + k, head = l => l.match(/^(#{1,4})\s+(.*)$/), item = l => l.match(/^\s*(?:([-*])|(\d+)[.)])\s+(.*)$/), pic = l => l.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    while (i < lines.length) { const l = lines[i]; if (!l.trim()) { i++; continue; } const h = head(l);
      if (h) { const t = h[2].trim(); if (h[1].length === 1) problems.push({ n: at(i), fix: true, say: 'The title goes at the top, next to “title:”. Use ## for a section.' }); if (h[1].length <= 2) { if (size(t) > 40) problems.push({ n: at(i), fix: true, say: `That heading is ${size(t)} characters. The most that fits beside the page is 40.` }); out.push(`<h2 data-head>${W.rich(t)}</h2>`); } else out.push(`<h3>${W.rich(t)}</h3>`); i++; continue; }
      const p = pic(l); if (p) { if (!p[1].trim()) problems.push({ n: at(i), fix: true, say: 'Say what the picture shows, between the square brackets, for anyone who can’t see it.' }); out.push(`<figure class="pic"><img src="${esc(p[2])}" alt="${esc(curl(p[1]))}" loading="lazy"></figure>`); i++; continue; }
      if (item(l)) { const num = !!item(l)[2], it = []; while (i < lines.length && (item(lines[i]) || (lines[i].trim() && /^\s{2,}/.test(lines[i])))) { const m = item(lines[i]); m ? it.push(m[3]) : it[it.length - 1] += ' ' + lines[i].trim(); i++; } const g = num ? 'ol' : 'ul'; out.push(`<${g}>${it.map(x => `<li>${W.rich(x)}</li>`).join('')}</${g}>`); continue; }
      if (/^```/.test(l)) { const a = i++, c = []; while (i < lines.length && !/^```/.test(lines[i])) c.push(lines[i++]); if (i >= lines.length) problems.push({ n: at(a), fix: true, say: 'This code starts and never ends. Close it with ```.' }); i++; out.push(`<pre><code>${esc(c.join('\n'))}</code></pre>`); continue; }
      const a = i, c = []; while (i < lines.length && lines[i].trim() && !head(lines[i]) && !item(lines[i]) && !pic(lines[i]) && !/^```/.test(lines[i])) c.push(lines[i++].trim()); const t = c.join(' '), n = t.split(/\s+/).length; if (n > 95) problems.push({ n: at(a), say: `That paragraph is ${n} words. It reads better split in two.` }); out.push(`<p>${W.rich(t)}</p>`); }
    return out.join('');
  };

  /* ---------- a whole lesson ---------- */
  W.parse = text => {
    const problems = [], meta = {}, L = text.replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, '')).split('\n'); let i = 0; const say = (n, t, fix = true) => problems.push({ n, fix, say: t });
    while (i < L.length && !L[i].trim()) i++;
    if ((L[i] || '').trim() === '---') { const a = i++; while (i < L.length && L[i].trim() !== '---') { const m = L[i].match(/^([a-z ]+):\s*(.*)$/i); if (m) meta[m[1].trim().toLowerCase()] = { v: m[2].trim(), n: i + 1 }; else if (L[i].trim()) say(i + 1, 'This line at the top should look like “title: Design Your Folder”.'); i++; } if (i >= L.length) say(a + 1, 'The top part never ends. Close it with a line that is just ---.'); i++; } else say(1, 'Start the file with the top part: ---, then lesson, title and need, then ---.');
    const KNOWN = ['lesson', 'title', 'need', 'next', 'address', 'draft']; for (const k in meta) if (!KNOWN.includes(k)) { const q = near(k, KNOWN); say(meta[k].n, `I don’t know “${k}:”.${q ? ` Did you mean “${q}:”?` : ` The top part can have: ${KNOWN.join(', ')}.`}`); }
    const g = k => meta[k]?.v || ''; for (const k of ['lesson', 'title', 'need']) if (!g(k)) say(meta[k]?.n || 1, `The top part needs “${k}:”.`);
    if (g('lesson') && !/^\d+\.\d+$/.test(g('lesson'))) say(meta.lesson.n, 'Write the lesson number like 2.3.'); if (g('title').length > 40) say(meta.title.n, `The title is ${g('title').length} characters. The most that fits is 40.`); if (g('title').split(' ').some(w => w.length > 16)) say(meta.title.n, 'One word in the title is longer than 16 letters, which won’t fit on a phone.'); if (size(g('need')) > 130) say(meta.need.n, `“need” is ${size(g('need'))} characters. The most that fits is 130.`); if (g('address') && !/^https:\/\//.test(g('address'))) say(meta.address.n, 'The address should start with https://');
    const parts = []; let buf = [], from = i + 1; const flush = () => { if (buf.some(l => l.trim())) { const html = md(buf, from, problems); parts.push({ type: 'words', html, n: from }); } buf = []; };
    for (; i < L.length; i++) { const m = L[i].match(/^:::+\s*(.*)$/); if (!m) { if (!buf.length) from = i + 1; buf.push(L[i]); continue; } flush(); const ask = m[1].trim(); if (!ask) { say(i + 1, 'This ::: closes something that was never opened.'); continue; }
      const a = i + 1, c = []; i++; while (i < L.length && !/^:::+/.test(L[i])) c.push(L[i++]); if (i >= L.length || L[i].replace(/^:+/, '').trim()) { say(a, `“${ask}” never ends. Close it with a line that is just :::`); if (i < L.length) i--; }
      const name = Object.keys(F).find(k => W.slug(k) === W.slug(ask)); if (!name) { const no = NOTUSED[ask.toLowerCase()], q = near(ask, Object.keys(F)); say(a, no ? `${ask} is one of the other options, kept to show. Lessons use ${no}, which is already built in, so take this out.` : `There’s no activity called “${ask}”.${q ? ` Did you mean “${q}”?` : ''}`); continue; } parts.push({ type: 'block', name, data: W.read(name, c, a + 1, problems), n: a }); }
    flush();
    /* things left over from the template */
    if (g('lesson') === '0.0') say(meta.lesson.n, 'This is still the template’s number. Give the lesson its own, like 2.3.'); if (g('title') === 'A Short Title') say(meta.title.n, 'This is still the template’s title.'); if (/^what they should have ready/.test(g('need'))) say(meta.need.n, 'This is still the template’s “need”. Say what they should have ready.'); if (g('next') === 'The Title of the Next Lesson') say(meta.next.n, 'This is still the template’s “next”. Put in the real title, or take the line out.');
    const ex = parts.find(p => p.name === 'Video' && /your-video/.test(p.data.link)); if (ex) say(ex.n, 'That’s the example link. Put in the real one, or take the whole Video part out until there is one.');
    /* the shape of the lesson */
    const acts = parts.filter(p => p.type === 'block' && F[p.name].kind === 'activity'), heads = parts.flatMap(p => p.type === 'words' ? [...p.html.matchAll(/<h2 data-head>(.*?)<\/h2>/g)].map(m => W.plain(m[1])) : []), vids = parts.filter(p => p.name === 'Video');
    if (!acts.length) say(1, 'There’s nothing to do in this lesson yet. One or two activities is about right.', false); if (acts.length > 3) say(acts[3].n, `That’s ${acts.length} activities. One or two is about right, and more than three gets tiring.`, false);
    acts.forEach((p, k) => { if (acts.findIndex(q => q.name === p.name) !== k) say(p.n, `${p.name} is in here twice. Pick a different one for the second.`, false); }); parts.forEach((p, k) => { if (k && p.type === 'block' && parts[k - 1].type === 'block' && parts[k - 1].name !== 'Video') say(p.n, `${parts[k - 1].name} and ${p.name} are back to back. Put a sentence between them.`, false); });
    if (vids.length > 1) say(vids[1].n, 'One video per lesson. It goes at the top.'); if (vids[0] && parts[0] !== vids[0]) say(vids[0].n, 'The video goes first, straight after the top part.'); if (heads.length < 2) say(1, 'It needs at least two sections. Start each with ## and a heading.'); if (heads.length > 9) say(1, `There are ${heads.length} sections. The side index has room for 9.`); if (!heads.some(h => /homework/i.test(h))) say(1, 'There’s no “## Homework” section. Every lesson so far ends with one.', false);
    const tail = parts.filter(p => p.type === 'words').pop(); if (tail && !/(<\/p>|<\/li><\/[ou]l>)$/.test(tail.html)) say(tail.n, 'The last words have to be a sentence. Its full stop is what grows into the next lesson.'); if (/\b(todo|tbc|lorem ipsum|xxx)\b/i.test(text)) say(text.slice(0, text.search(/\b(todo|tbc|lorem ipsum|xxx)\b/i)).split('\n').length, 'There’s a note to yourself left in here.', false);
    return { no: g('lesson'), title: g('title'), need: g('need'), next: g('next'), address: g('address'), draft: /^(yes|true)$/i.test(g('draft')), slug: W.slug(g('lesson') + ' ' + g('title')), parts, heads, problems: problems.sort((a, b) => a.n - b.n) };
  };
  /* what comes before and after a lesson, in number order. tail is its last section, so you can pull back into it */
  const rank = l => l.no.split('.').reduce((a, b) => a * 1000 + +b, 0); W.order = all => [...all].sort((a, b) => rank(a) - rank(b));
  W.around = (all, L) => { const q = W.order(all), i = q.findIndex(l => l.no === L.no), lite = l => l && { no: l.no, title: l.title, need: l.need, slug: l.slug, href: l.address || l.slug + '.html' }, b = lite(q[i - 1]); if (b) { const t = q[i - 1].parts.filter(p => p.type === 'words').pop().html, k = t.lastIndexOf('<h2 data-head>'); b.tail = k < 0 ? t : t.slice(k).replace(' data-head', ''); } return { before: b || null, after: lite(q[i + 1]) || null }; };
  /* the samples on the preview page are written the same way a lesson is */
  W.samples = text => { const out = {}, re = /^::: (.+)\n([\s\S]*?)\n:::$/gm; let m; while (m = re.exec(text)) { const p = []; out[m[1]] = { text: m[0], data: W.read(m[1], m[2].split('\n'), 2, p), problems: p }; } return out; };
})(typeof window === 'undefined' ? globalThis : window);
