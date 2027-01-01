# How it's designed

For anyone changing how the kit looks or moves. You don't need any of this to write a lesson.

## The standard

**Every lesson uses the same four things.** Stick to them, so the whole course feels like one thing. They are set in one place, `kit/js/standard.js`, and lessons can't change them.

| Part | The standard | What it does |
|---|---|---|
| Lesson | **Morning** | Quiet and white. The title, the video, the reading, with activities in between |
| Arrival | **Clean** | Fold falls in and lands as the title's full stop: 0.5 s, a small bounce, after a 0.3 s wait |
| Video | **Front row** | One play button. The lights go down while you watch |
| Page jump | **Full stop** | The last full stop swells into the next title. Works both ways |

Big folder, Workshop, From the dot, Lattice and Deck are under **Other options**. They are there to show what else was looked at. **Don't build lessons with them.**

What changes from lesson to lesson is every word, and which activities and blocks go in.

## Characters

Fold, Boots, Slouch, Tuft and Peek. Each place has its own one, in its own colour, with a job only that place needs. `js/cast.js` is the list. Don't swap them.

One simple shape, pill eyes, one shade, one highlight, and at most one extra part. The face lives on the lid, except on Peek, whose face is on the page inside.

### The colour rule

**Every part you can see has to stand clear of whatever is behind it, and a colour looks the same everywhere.**

Say what he is standing on and the kit does the rest:

```js
cast('drawer')                                   // the place already knows its background
mascot('tuft', { colour: 'orange', on: 'sky' })  // on: white, mist, mat, ice, sky, peach, navy or ink
```

- The folder never changes colour. If a colour would blend in, use another background: `Mascots.ok('fold', 'cream', 'peach')` is `false`.
- Each colour has its own paper and hair. A sheet is only swapped where it would vanish.
- Legs and the pencil go dark on light backgrounds, and light on dark ones.
- Navy, and orange with navy, are only for Peek.

### The team's colours

Everyone gets one, on the Characters page. In the shared artifact the picks are saved and everyone sees them. Opened from a folder it shows the two that are settled, Jake in orange and Kay in butter, and saves nothing. The names are at the top of `js/team.js`.

## How things move

- **From place to place, he jumps** (`Kit.leap`): one arc on one clock. Going up he clears the thing first and comes down onto it. He never walks.
- **Let go of a page jump and it always settles.** Past a little under half way it springs on, short of that it springs back.
- **The side index** is drawn from one number, so the marker, Fold, the line, the dots and the name can't disagree.
- **Nothing around a button moves when its words change.**
- **Nothing plays until it has been on screen for a moment** (`Kit.seen`), so it isn't over before you look.
- The numbers are in `js/ease.js`.

## When words get long

- A long title is set smaller, by its longest word, so it always fits on a phone.
- Every other limit is in the `FIELDS` table in `kit/js/words.js`. Each one was tested by filling the piece to the limit at 1440 and 390 wide. If you raise a limit, try it at both.

## What's in the folder

| | |
|---|---|
| `js/words.js` | Reads a lesson, checks it, and knows what every piece accepts |
| `js/samples.js` | One worked example of each piece. The preview page and the guide use them |
| `js/lesson.js` | Puts a lesson together |
| `js/diagrams.js`, `diagrams2.js`, `diagrams3.js` | The fifteen activities |
| `js/blocks.js`, `js/hand.js`, `js/media.js` | Bookshelf, Homework, Checklist; the hand-overs; the video |
| `js/jumps.js` | Getting from one lesson to the next |
| `js/mascots.js`, `mascot-live.js`, `cast.js` | The characters, how they move, and who works where |
| `js/app.js`, `team.js`, `thumbs.js`, `css/site.css` | The preview site. None of it goes into a lesson |
| `js/lessons.js` | Written by `make.mjs`. Don't edit it |
| `make.mjs` | Checks the lessons and makes the pages |

## Adding an activity

1. Draw it in one of the `diagrams` files, taking every word from `txt`.
2. Add its fields and limits to `FIELDS` in `js/words.js`.
3. Add a worked example to `js/samples.js`, and its line to the list at the top of `js/app.js`.
4. Give it a character in `js/cast.js` and a drawing in `js/thumbs.js`.
5. Try it at its longest and shortest, wide and on a phone, with a keyboard, and with reduced motion turned on.
