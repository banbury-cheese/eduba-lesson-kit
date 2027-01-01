// Turns the text files in lessons/ into finished pages in made/, and says what's wrong if it can't.
//   node kit/make.mjs            check and make every lesson
//   node kit/make.mjs 2.3        just that one (the others are still checked)
//   node kit/make.mjs --check    check only, make nothing
// Needs Node 18 or newer, and nothing else. It only ever writes to made/ and kit/js/lessons.js.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const KIT = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(KIT), FROM = path.join(ROOT, 'lessons'), TO = path.join(ROOT, 'made');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8'), args = process.argv.slice(2), only = args.find(a => /^\d+\.\d+$/.test(a)), check = args.includes('--check');
vm.runInThisContext(read(KIT, 'js/words.js'), { filename: 'words.js' }); const W = globalThis.Words;
const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', vtt: 'text/vtt', mp3: 'audio/mpeg' }, web = s => /^(https?:|data:)/i.test(s), unesc = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"');
const kb = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.round(n / 1e3) + ' KB', json = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
/* a file named in a lesson, kept inside lessons/ so a page can't pick up anything else by accident */
const local = f => { const p = path.resolve(FROM, f); return p.startsWith(FROM + path.sep) && fs.existsSync(p) && fs.statSync(p).isFile() ? p : null; };
const data = p => `data:${TYPES[path.extname(p).slice(1).toLowerCase()] || 'application/octet-stream'};base64,${fs.readFileSync(p).toString('base64')}`;

/* ---------- read and check ---------- */
const files = fs.existsSync(FROM) ? fs.readdirSync(FROM).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort() : [];
if (!files.length) { console.log('There are no lessons yet. Copy lessons/_template.md, give it a name like 2.3-one-model.md, and fill it in.'); process.exit(1); }
const all = files.map(file => {
  const L = W.parse(read(FROM, file)), fix = (n, say) => L.problems.push({ n, fix: true, say });
  for (const p of L.parts) {
    if (p.type === 'words') for (const m of p.html.matchAll(/<img src="([^"]+)"/g)) { const s = unesc(m[1]); if (!web(s) && !local(s)) fix(p.n, `I can’t find the picture “${s}”. Put it in lessons/files and write files/${path.basename(s)}.`); }
    if (p.name === 'Hold out' && p.data.file) { const f = local('files/' + p.data.file); f ? p.data.raw = { text: fs.readFileSync(f, 'utf8') } : fix(p.n, `I can’t find “${p.data.file}”. Put it in lessons/files.`); }
    if (p.name === 'Pack it' && p.data.folder) p.data.raw = { texts: p.data.files.map(x => { const f = local(`files/${p.data.folder}/${x.name}`); if (!f) fix(p.n, `I can’t find “${x.name}”. Put it in lessons/files/${p.data.folder}.`); return f ? fs.readFileSync(f, 'utf8') : ''; }) };
    if (p.name === 'Video') for (const k of ['link', 'picture', 'captions']) { const s = p.data[k]; if (s && s !== 'stand-in' && !web(s) && !local(s)) fix(p.n, `I can’t find “${s}”. Put it in lessons/files and write files/${path.basename(s)}.`); }
  }
  return { file, ...L, problems: L.problems.sort((a, b) => a.n - b.n) };
});
for (const L of all) { const twin = all.find(o => o !== L && o.no && o.no === L.no); if (twin) L.problems.unshift({ n: 1, fix: true, say: `${twin.file} is also lesson ${L.no}. Each number can only be used once.` }); }
for (const L of all) if (L.no && !L.next && W.around(all.filter(l => l.no), L).after === null) L.problems.push({ n: 1, say: 'There’s no “next:”, and no lesson after this one yet, so the page ends with “That’s the last one for now.” Add the next title if you know it.' });
if (only && !all.some(L => L.no === only)) { console.log(`There’s no lesson ${only} in lessons/. I can see: ${all.map(L => L.no || L.file).join(', ')}.`); process.exit(1); }

/* ---------- make ---------- */
const good = W.order(all.filter(L => !L.problems.some(p => p.fix))), strip = L => ({ no: L.no, title: L.title, need: L.need, next: L.next, address: L.address, draft: L.draft, slug: L.slug, parts: L.parts.map(({ n, ...p }) => p) });
const CSS = ['base', 'mascots', 'diagrams', 'diagrams2', 'media', 'hand', 'jumps', 'lesson'], JS = ['standard', 'words', 'mascots', 'ease', 'mascot-live', 'cast', 'kit', 'narration', 'diagrams', 'media', 'diagrams2', 'diagrams3', 'hand', 'blocks', 'jumps', 'lesson'];
const page = L => {
  const P = strip(L), stand = P.parts.some(p => p.name === 'Video' && p.data.link === 'stand-in'); fs.mkdirSync(TO, { recursive: true });
  P.parts = P.parts.map(p => {
    if (p.type === 'words') return { ...p, html: p.html.replace(/<img src="([^"]+)"/g, (m, s) => web(s) ? m : `<img src="${data(local(unesc(s)))}"`) };
    if (p.name !== 'Video' || p.data.link === 'stand-in') return p;
    const d = { ...p.data }; if (!web(d.link)) { const f = local(d.link), to = path.join(TO, 'files'); fs.mkdirSync(to, { recursive: true }); fs.copyFileSync(f, path.join(to, path.basename(f))); d.link = 'files/' + path.basename(f); } for (const k of ['picture', 'captions']) if (d[k] && !web(d[k])) d[k] = data(local(d[k])); return { ...p, data: d };
  });
  const voice = () => stand ? read(KIT, 'js/narration.js').replace(/"src":"[^"]+"/, () => `"src":"${data(path.join(KIT, 'audio/lesson-2-1.mp3'))}"`) : 'window.NARRATION={src:"",len:0,ch:[]};';
  const js = JS.map(f => f === 'narration' ? voice() : read(KIT, `js/${f}.js`)).join('\n').replace(/<\/(script)/gi, '<\\/$1');
  const index = read(ROOT, fs.existsSync(path.join(ROOT, 'index.html')) ? 'index.html' : 'START HERE.html'), icon = index.match(/<link rel="icon"[^>]+>/)?.[0] || '', say = s => W.plain(W.rich(s));
  return `<!doctype html>
<!-- Made by kit/make.mjs from lessons/${L.file}. Change the words there and make it again: changes made here are lost. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><title>${L.no} ${say(L.title)}</title><meta name="description" content="You need: ${say(L.need)}">
${icon}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geologica:wght@300..700&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>${CSS.map(f => read(KIT, `css/${f}.css`)).join('\n')}</style></head>
<body><main id="stage"></main><noscript><div class="col prose" style="padding:60px 0"><h1>${say(L.title)}</h1><p>This lesson needs JavaScript turned on.</p></div></noscript>
<script>window.PREVIEW=!!window.claude||/claude/i.test(location.hostname);window.LESSON=${json(P)};window.NEAR=${json(W.around(good, L))};</script>
<script>${js}
/* open the lesson once the real font is here, but never wait long for it */
Promise.race([Promise.all(['400 18px Geologica','600 40px Geologica'].map(f=>document.fonts?.load(f))).catch(()=>{}),Kit.wait(1500)]).then(()=>{const from={'#on':'on','#back':'back'}[location.hash];if(from)try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}try{history.scrollRestoration='manual'}catch(_){}Lessons[0].mount(document.getElementById('stage'),null,LESSON,{near:NEAR,from,go:d=>{location.href=(d>0?NEAR.after:NEAR.before).href+(d>0?'#on':'#back')}})});
</script></body></html>
`;
};
if (!check) {
  /* the preview page shows the lessons too */
  fs.writeFileSync(path.join(KIT, 'js/lessons.js'), `/* Made by kit/make.mjs from lessons/. Don't edit it by hand. */\nwindow.LESSONS = ${json(good.map(L => { const P = strip(L); P.parts = P.parts.map(p => p.type === 'words' ? { ...p, html: p.html.replace(/<img src="([^"]+)"/g, (m, s) => web(s) ? m : `<img src="lessons/${s}"`) } : p.name === 'Video' ? { ...p, data: Object.fromEntries(Object.entries(p.data).map(([k, v]) => [k, ['link', 'picture', 'captions'].includes(k) && v && v !== 'stand-in' && !web(v) ? 'lessons/' + v : v])) } : p); return P; }))};\n`);
  for (const L of good) if (!only || L.no === only) { const out = path.join(TO, L.slug + '.html'), html = page(L); fs.writeFileSync(out, html); L.out = `made/${L.slug}.html, ${kb(Buffer.byteLength(html))}`; }
}

/* ---------- say what happened ---------- */
for (const L of W.order(all.map(L => ({ ...L, no: L.no || '999.999', was: L.no })))) {
  if (only && L.was !== only && !L.problems.some(p => p.fix)) continue; const fix = L.problems.filter(p => p.fix), look = L.problems.filter(p => !p.fix), made = good.find(g => g.file === L.file)?.out;
  console.log(`\n${L.was || '?'} ${L.title || L.file}${L.draft ? '  (draft)' : ''}`); console.log(fix.length ? `  Not made. ${fix.length} thing${fix.length > 1 ? 's' : ''} to fix in lessons/${L.file}:` : made ? `  Made: ${made}` : '  Nothing to fix.');
  fix.forEach(p => console.log(`    line ${p.n}${p.in ? `, ${p.in}` : ''}: ${p.say}`)); if (look.length) { console.log('  Worth a look:'); look.forEach(p => console.log(`    line ${p.n}: ${p.say}`)); }
}
if (!check && fs.existsSync(TO)) { const old = fs.readdirSync(TO).filter(f => f.endsWith('.html') && !all.some(L => L.slug + '.html' === f)); if (old.length) console.log(`\nLeft over in made/, from a lesson that was renamed or removed: ${old.join(', ')}. Delete ${old.length > 1 ? 'them' : 'it'} if you don’t need ${old.length > 1 ? 'them' : 'it'}.`); }
console.log(''); process.exit(all.some(L => (!only || L.no === only) && L.problems.some(p => p.fix)) ? 1 : 0);
