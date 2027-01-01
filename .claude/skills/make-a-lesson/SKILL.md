---
name: make-a-lesson
description: Use when turning notes, a transcript, a script or an existing lesson into an interactive lesson page, or when changing a lesson that's already in the lessons folder.
---

# Make a lesson

You're turning somebody's teaching into a page people can play with. The words stay theirs. Your job is the shape, one or two things to do, and getting it past the checker.

## 1. Read what you've been given

Before you write anything, be able to say in one sentence what the reader can do at the end that they couldn't do at the start. If you can't, ask. If the notes are thin, ask for the missing part instead of filling it in yourself.

If it's a later lesson, read the one before it in `lessons/`, so you don't explain something twice and the examples carry on. If that one says `draft: yes` its examples may still change, so mention it when you hand over.

## 2. Pick one or two things to do

Choose by what the reader has to do with the idea, not by which one looks fun.

- **They need to see how it works:** Walkthrough, The desk, Errand run, Skill line-up, The drawer, Scroll story
- **They'd guess wrong, so let them:** Guess first; Word by word; Line, hand, lock; Ten drops
- **They have to choose:** Sort it, Next Monday
- **They need to check something:** Dominoes, Write the label, Pull the thread

`kit/GUIDE.md` says what the reader does in each one. Read that before you decide: some are things they do, some are things they watch.

Put each one right after the paragraph that sets it up, and follow it with a sentence that says what they just found out. Don't put two next to each other. If nothing fits the idea, use none and say so.

Blocks don't count towards the one or two. Use one only if the lesson has something for it:

- **Something they take away:** Highlight for a prompt, Hold out for one file, Pack it for a folder
- **Homework**, when it's a set of questions to answer one at a time. Otherwise a paragraph is enough
- **Checklist**, for exactly three things they'll leave with
- **Bookshelf**, for three or more things to read next

## 3. Write the file

Copy `lessons/_template.md` to `lessons/<number>-<short-name>.md`. Files that start with `_` are ignored.

- Keep the author's own sentences wherever you can. Cut before you rewrite.
- Never invent a fact: a result, a number, a quote, or something a real person or client did. Activities need small everyday examples, like an email to Priya or a proposal for Northside. Use the ones in the notes, or carry on with the names from the lesson before. If you have to make one up, list it in your answer so the author can swap it.
- Put `draft: yes` at the top until the author has read it.
- Short paragraphs, two to five sections, each starting with `##`.
- `need:` is what they should have ready. It finishes the sentence "You need:".
- `next:` is the title of the lesson after this one. It shows at the end as "Coming soon" until that lesson exists. If you don't know it, leave it out and ask.
- End with `## Homework` and finish on a sentence. That last full stop grows into the next lesson's title.
- Leave the video out if there isn't a link yet. The page closes up around it.

## 4. Make it

```bash
node kit/make.mjs
```

It makes the page, or tells you what to fix and on which line. Fix every one of those. "Worth a look" is advice: follow it or say why you didn't. When something is too long, shorten the words. Never change the limits in `kit/js/words.js` to get past the checker, because the words will spill on a phone.

## 5. Look at it before you hand it over

Open the page in `made/` at a wide size and at phone size (390 wide). Play every activity to the end, including getting it wrong on purpose. Check that the reasons make sense when you've just made that mistake. If you can't open a browser, say that you haven't looked.

## 6. Hand it over

Say, briefly:

- where the page is
- which activities you used, and why
- anything you made up
- anything you weren't sure of

## Don't

- Use Big folder, Workshop, From the dot, Lattice or Deck. They're in the kit to show what else was considered. Lessons all use the same four parts, and those are built in.
- Change a character, a colour or a movement for one lesson.
- Edit anything in `made/`.
