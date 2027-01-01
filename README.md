# Eduba lesson kit

Write a lesson as plain text. Get a page people can play with.

**Open `START HERE.html` first.** It shows the lessons made so far, every activity you can use, and the text behind each one.

Reading this on GitHub? Press **Code**, then **Download ZIP**, and open it from there. GitHub shows a page’s code instead of the page.

## Make a lesson

**With Claude.** Open this folder in Claude Code and say what you want, in your own words:

> Make lesson 2.3 from these notes: …

Claude reads the rules in this folder, picks one or two activities, writes the file and makes the page.

**By hand.** Copy `lessons/_template.md`, rename it like `2.3-one-model.md`, and write over it. Then make the page:

```bash
node kit/make.mjs
```

It needs [Node](https://nodejs.org) and nothing else. If something's wrong it tells you which line and what to do. The finished page is in `made/`.

## What's in here

| | |
|---|---|
| `START HERE.html` | Everything, to look at and try |
| `lessons/` | The words, one file for each lesson. This is the part you change |
| `lessons/files/` | Files and folders a lesson gives away, and any pictures |
| `made/` | Finished pages. They're written over each time, so don't edit them |
| `kit/GUIDE.md` | Every activity, what it's for, and how to write it |
| `kit/` | The machinery. You shouldn't need it |

## A few things worth knowing

- **Every lesson looks and moves the same way.** That's built in, so there's nothing to choose. What changes is the words and which activities you use. One or two is enough.
- **"Other options" in the preview are only there to show.** Don't build lessons with them.
- **Lesson 2.2 is a draft.** Its words are a stand-in to show the kit working. Write over them, and take out the `draft: yes` line.
- **Lesson 2.1 has a stand-in video**, with a computer voice. Put your own link in its `Video` part. YouTube, Vimeo, Loom and .mp4 all work. YouTube only plays once the page is online, so from this folder you get a link instead.
- **The last full stop takes you to the next lesson.** It works when the pages are in the same folder. If they each have their own web address, add `address: https://…` to the top of each lesson.

## Putting a lesson online

Each page in `made/` is one file with everything in it, so it can go anywhere that hosts a web page. It needs a web address before you can link to it from Skool. If you use an .mp4, `made/files/` has to go with it.

Pages ask search engines not to list them, but anyone with the link can open them.
