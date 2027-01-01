/* Who works where. Each place gets one of the family, in its own colour, with a job only that place needs.
   cast('desk', opts) returns the right one. */
(function () {
  'use strict';
  const S4 = (x, w, r, c, k) => ({ x, y: 112, w, h: 100, r, c, k, rx: 9, lines: 0 }), P1 = 'var(--mx-p1,#D6E9FF)', P2 = 'var(--mx-p2,#7FC1FF)', P3 = 'var(--mx-p3,#017DDF)';
  /* six papers that come up one at a time, so you can count what he's holding */
  const PILE = { stack: true, rise: 46, sheets: [S4(64, 74, -15, P2, 1.3), S4(102, 74, 14, P3, 1.22), S4(84, 74, -5, P1, 1.16), S4(70, 74, -11, P3, .98), S4(98, 74, 10, P1, .9), S4(84, 74, 1, P2, .78)] };
  const TICKS = { rise: 52, sheets: [{ x: 72, y: 118, w: 96, h: 92, r: -2, rx: 12, c: P1, html: [0, 1, 2].map(i => `<g class="tk" data-i="${i}"><rect x="84" y="${130 + i * 17}" width="12" height="12" rx="4" fill="#fff"/><path d="M86.5 ${136.5 + i * 17}l2.7 2.7 4.8-5.6" fill="none" stroke="#000048" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M104 ${136 + i * 17}H${[154, 146, 150][i]}" stroke="${P3}" stroke-width="5" stroke-linecap="round"/></g>`).join('') }] };
  const C = window.CAST = {
    title:   { id: 'fold', c: 'orange', on: 'white', name: 'Lesson title', does: 'Lands as the full stop.' },
    header:  { id: 'boots', c: 'orange', on: 'mist', name: 'Workshop header', does: 'Hops in and stands on the title.' },
    index:   { id: 'fold', c: 'orange', on: 'white', name: 'Lesson index', does: 'Sits by the section you’re in, while it’s open.' },
    walk:    { id: 'boots', c: 'orange', on: 'mist', name: 'Walkthrough', does: 'Jumps from file to file and tucks each one into his folder.' },
    guess:   { id: 'tuft', c: 'sky', on: 'navy', name: 'Guess first', does: 'His hair is a gauge: the more you give the AI, the more it stands on end.' },
    sort:    { id: 'lean', c: 'sky', on: 'mist', name: 'Sort it', does: 'Leans toward the slot you’re aiming at. Shakes his head if it’s wrong.' },
    words:   { id: 'peek', c: 'orange', on: 'sky', name: 'Word by word', does: 'Comes up a little with each answer. His mouth only shows once the reply sounds like you.' },
    desk:    { id: 'fold', c: 'tide', g: PILE, on: 'navy', name: 'The desk', does: 'Holds exactly what’s on the desk. Past three papers he can’t close.' },
    run:     { id: 'boots', c: 'orange', g: PILE, on: 'mist', name: 'Errand run', does: 'Hops down the folder, picking up each file he reads.' },
    story:   { id: 'fold', c: 'orange', on: 'mist', name: 'Scroll story', does: 'Falls asleep at “nobody notices”.' },
    domino:  { id: 'boots', c: 'peach', on: 'sky', name: 'Dominoes', does: 'Hops from tile to tile. Whichever one he stands on stays up.' },
    skills:  { id: 'fold', c: 'orange', on: 'mist', name: 'Skill line-up', does: 'Three of them, each one a skill. Two shake their heads, one opens.' },
    label:   { id: 'lean', c: 'sky', on: 'navy', name: 'Write the label', does: 'Opens for whatever his label says he’s for.' },
    drawer:  { id: 'tuft', c: 'orange', on: 'sky', name: 'The drawer', does: 'His hair flattens when only the right files come out.' },
    thread:  { id: 'fold', c: 'orange', prop: 'glasses', on: 'ice', name: 'Pull the thread', does: 'Follows the end of your thread. Nods when a line is proved.' },
    monday:  { id: 'lean', c: 'orange', g: PILE, on: 'peach', name: 'Next Monday', does: 'He is the skill file. Every correction you keep goes into him.' },
    stop:    { id: 'boots', c: 'sky', on: 'white', name: 'Line, hand, lock', does: 'Hops for the send button, and sometimes makes it.' },
    script:  { id: 'fold', c: 'tide', on: 'navy', name: 'Ten drops: the script', does: 'Drops every page in the same place.' },
    drops:   { id: 'tuft', c: 'orange', on: 'navy', name: 'Ten drops: the AI', does: 'His hair calms down as your brief gets tighter.' },
    take:    { id: 'lean', c: 'orange', on: 'ice', name: 'Hand-overs', does: 'Holds the page out to you.' },
    shelf:   { id: 'fold', c: 'blue', prop: 'glasses', on: 'white', name: 'Bookshelf', does: 'Wears his glasses, and leans in to look at the book you pick.' },
    homework:{ id: 'fold', c: 'orange', prop: 'pencil', on: 'navy', name: 'Homework', does: 'His pencil moves while you type.' },
    check:   { id: 'fold', c: 'sky', g: TICKS, on: 'mist', name: 'Checklist', does: 'Holds the same list and ticks it with you.' },
    deck:    { id: 'lean', c: 'tide', on: 'white', name: 'Deck', does: 'Leans the way you throw.' }
  };
  window.cast = (k, o = {}) => { const m = C[k] || C.title; return mascot(m.id, Object.assign({}, o, { colour: m.c, prop: m.prop, on: o.on || m.on, g: o.g || m.g })); };
  window.castSvg = (k, mood, o) => { const m = C[k]; return Mascots.svg(m.id, mood || 'idle', Object.assign({ colour: m.c, prop: m.prop, g: m.g, on: m.on }, o)); };
})();
