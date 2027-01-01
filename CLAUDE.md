# Map

This folder turns lessons written as plain text into pages people can play with. Read only what the job needs.

| When I ask for | Read | Skip | Save to |
|---|---|---|---|
| A new lesson, from notes or a transcript | `.claude/skills/make-a-lesson/SKILL.md`, `kit/GUIDE.md`, `lessons/_template.md` and the lesson before it | `kit/js`, `kit/css`, `made/` | `lessons/` |
| A change to a lesson's words | that one file in `lessons/` | everything else | the same file |
| The page to be made or checked | nothing, run `node kit/make.mjs` | | it writes to `made/` |
| A change to how things look or move | `kit/DESIGN.md` first | `lessons/` | `kit/` |

- `lessons/` is the words, one file each. Files to hand out go in `lessons/files/`.
- `made/` is finished pages. Never edit them: they're written over every time.
- `kit/` is the machinery. Lessons never need it changed.
- Every lesson looks and moves the same way. Don't add a style, a colour or a page type to one lesson.
