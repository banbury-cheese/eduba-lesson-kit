# Every activity and block

Made from the same table the checker uses, so what it says here is what the checker accepts. Numbers in brackets are the most characters that fit.

Everything is written the same way: `Name: words`, or `Name:` with a dash list under it, and ` | ` between the parts of a line. Start with `:::` and the name, and finish with a line that is just `:::`.

- **Show how it works:** Walkthrough; The desk; Errand run; Skill line-up; The drawer; Scroll story
- **Let them find out:** Guess first; Word by word; Line, hand, lock; Ten drops
- **Make them choose:** Sort it; Next Monday
- **Teach them to check:** Dominoes; Write the label; Pull the thread
- **Around the reading:** Bookshelf; Homework; Checklist
- **Something to keep:** Highlight; Hold out; Pack it
- **Video:** Video

## Show how it works

### Walkthrough

**Use it for:** a process with steps, taken one at a time.

**What they do:** They press next and watch him jump from stop to stop, with the words for each one beside him.

The character jumps from stop to stop and ends on the last one, so make that the result.

- **Title**: one line, up to 28 characters
- **Ask**: one line: what they ask (24) | the words (90)
- **Stops**: 3 to 6 lines, each: a name (13) | the words (120)

```
::: Walkthrough
Title: One sentence, one loop
Ask: Check my email. | One short sentence. That is all you type.
Stops:
- CLAUDE.md | The map, read every time. It says what to read, what to skip and where to save.
- about-me.md | Who I am and how I work.
- how-i-reply | The skill from 1.2.
- notes.md | What we’ve agreed with each client.
- inbox | Emails waiting for a reply.
- drafts | Replies for me to read and send myself.
:::
```

### The desk

**Use it for:** what the AI can see, and what gets in the way.

**What they do:** They drag papers on and off the desk, and his answer changes with what’s there.

For a **needed** paper, write what he says when it’s the only needed one there. For an **extra** one, write how it muddles the answer. `Done` is what he says with the needed papers and nothing else.

- **Papers**: 6 lines, each: a name (16) | `needed` or `extra` | what it says (62)
- **Empty**: one line, up to 62 characters
- **Wrong**: one line, up to 62 characters
- **Done**: one line, up to 62 characters
- **Too many** (optional): one line, up to 62 characters

```
::: The desk
Papers:
- Client email | needed | They want to move it. To when? I’ll say the 14th.
- My dates | needed | You’re free on the 21st. For what?
- Old price list | extra | The 21st works. Also, here’s a price from 2023?
- Last job | extra | The 21st works. Shall I add the last job too?
- Newsletter | extra | The 21st works. Not sure what this other one is for.
- Room plan | extra | The 21st works. Not sure what this other one is for.
Empty: Which client? No idea. I’ll guess.
Wrong: Is this about the client? I’ll assume yes.
Done: Can’t do the 14th, the 21st works. Done.
Too many: {n} things here. Which one did you mean?
:::
```

### Errand run

**Use it for:** which files get read, and which get left alone.

**What they do:** They pick a job and watch which files get opened. A switch turns the map off, and then he reads the lot.

A file sits inside a folder when the folder is in the list too: `clients/` and then `clients/priya/notes.md`. Spell each file the same way in Jobs as in Files.

- **Files**: 5 to 11 lines, each: a name (30)
- **Jobs**: 2 to 3 lines, each: what they ask (48) | what it reads (400) | where it saves (30) | what it makes (24)

```
::: Errand run
Files:
- CLAUDE.md
- about-me.md
- how-i-reply/
- clients/
- clients/priya/notes.md
- clients/other-client/notes.md
- inbox/
- drafts/
- exports/
- scripts/make-table.py
- tables/
Jobs:
- Check my email | CLAUDE.md, about-me.md, how-i-reply/, clients/priya/notes.md, inbox/ | drafts/ | date-client-1.md
- Make a table of every booking this month | CLAUDE.md, exports/, scripts/make-table.py | tables/ | bookings.csv
:::
```

### Skill line-up

**Use it for:** how the right one gets picked.

**What they do:** They pick a request. All three read it, two shake their heads and one opens.

End an ask with `nothing` when no skill should open. One of those makes the point.

- **Skills**: 3 lines, each: a name (14) | when to use it (52) | 2 or 3 steps (52 each)
- **Asks**: 3 to 5 lines, each: the words (26) | which skill, or nothing (14)

```
::: Skill line-up
Skills:
- how-i-reply | Use when replying to client emails. | Match their length. | Answer what they asked, first. | Never promise a date the notes don’t confirm.
- make-a-table | Use when turning an export into a table. | Open the newest export. | One row per booking. | Pending ones go at the top.
- meeting-notes | Use when writing up a call. | Decisions first. | Who does what, by when. | Leave out the small talk.
Asks:
- Reply to Priya | how-i-reply
- Tidy this export | make-a-table
- Write up Tuesday’s call | meeting-notes
- Name my newsletter | nothing
:::
```

### The drawer

**Use it for:** needing a few things, not all of them.

**What they do:** They pick a job and watch the files it needs come up. A switch turns the map off, and then everything comes up.

Each word in a file name has to be 9 letters or fewer, so it fits on its tab.

- **Files**: 6 to 10 lines, each: a name (13)
- **Jobs**: 2 to 3 lines, each: what they ask (40) | what it reads (240) | the line in the map (60)

```
::: The drawer
Files:
- CLAUDE.md
- About me
- How I reply
- Priya’s notes
- Sam’s notes
- Inbox
- Exports
- Table script
- Tables
- Drafts
Jobs:
- Check my email | CLAUDE.md, About me, How I reply, Priya’s notes, Inbox | **Email**: how I reply, that client’s notes, inbox
- Make a table of this month’s bookings | CLAUDE.md, Exports, Table script | **Table**: exports, table script
- Write to Sam | CLAUDE.md, About me, How I reply, Sam’s notes | **Email**: how I reply, that client’s notes
:::
```

### Scroll story

**Use it for:** a change that happens bit by bit. It always tells the same five beats: what comes in, who it’s for, what matters, what goes wrong, and how it’s solved.

**What they do:** They only scroll. Each paragraph changes the picture beside it.

Put `| flag` on the one or two rows that matter. They light up at beat 3, fall away at beat 4, and beat 5 shows the Note.

- **Columns**: one line: first (6) | second (18) | third (5) | fourth (9)
- **Rows**: 3 to 5 lines, each: first (6) | second (20) | third (4) | fourth (9) | `flag`, or leave it off
- **Beats**: 5 lines, each: a title (22) | the words (170)
- **Note**: 1 to 2 lines, each: the words (96)
- **Split** (optional): 2 to 3 lines, each: a number (4) | the words (14)

```
::: Scroll story
Columns: Day | Client | Seats | Status
Rows:
- Mon 5 | Lumen Dental | 8 | pending | flag
- Mon 5 | Northside Cycles | 6 | confirmed
- Tue 6 | Riverbend Library | 12 | confirmed
- Thu 8 | Maple Street Bakery | 5 | confirmed
- Fri 9 | Harper & Lane | 10 | pending | flag
Beats:
- Information | One export from the booking system.
- For | The owner.
- Next step | Chase the bookings still pending before the week fills up.
- What breaks | Pending bookings slip through and nobody notices.
- The split | The sixty is knowing pending is what matters, the thirty is the export and a spreadsheet, the ten is the AI writing the owner a two-line heads-up.
Note:
- Two bookings are still pending: Lumen Dental on Monday and Harper & Lane on Friday.
- Worth a call today.
Split:
- 60 | spotted it
- 30 | pulled it
- 10 | wrote it
:::
```

## Let them find out

### Guess first

**Use it for:** a number or a split people usually get wrong.

**What they do:** They drag two handles to make their own guess, then see the answer next to it.

The three numbers add up to 100. `Begin at` is where the handles start: use the wrong answer most people give. `{n}` becomes the number they gave the last part.

- **Title**: one line, up to 40 characters
- **Hint** (optional): one line, up to 80 characters
- **Parts**: 3 lines, each: a name (44) | the words (72) | a number (a number)
- **Begin at** (optional): one line: first (a number) | second (a number) | third (a number)
- **Start**: one line, up to 60 characters
- **Button** (optional): one line, up to 24 characters
- **Near**: one line, up to 70 characters
- **Too much**: one line, up to 70 characters
- **Otherwise**: one line, up to 70 characters

```
::: Guess first
Title: Where does the work go?
Hint: Drag the handles. Split the job before you see the answer.
Parts:
- The data, the questions and the thinking | Knowing what’s actually booked and what the client really needs. | 60
- The tools that already exist | Your calendar, your email, a spreadsheet. | 30
- The AI | Writing the reply. | 10
Begin at: 16 | 22 | 62
Start: Most people start with the ten.
Button: Show Jake’s split
Near: You were nearly there. Sixty, thirty, ten.
Too much: You gave the AI {n}. Jake gives it 10.
Otherwise: You had the AI about right. The rest splits sixty, thirty.
:::
```

### Word by word

**Use it for:** how much is hiding in one short sentence.

**What they do:** They tap a word, see the question hiding in it, and the reply rewrites itself.

Each line of the Reply ends with the number of the word that fixes it. Put the lines in the order they’d appear in the email.

- **Words**: 2 to 4 lines, each: the words (15) | what it asks (16) | the answer (40)
- **Reply**: 3 to 5 lines, each: before (112) | after (80) | which word changes it (a number)
- **Start** (optional): one line, up to 70 characters
- **Done**: one line, up to 110 characters
- **Undo** (optional): one line, up to 70 characters

```
::: Word by word
Words:
- Write | as who? | “Just sign it Jake.”
- a reply. | how? | “Too formal, I’d never say that.”
- The 21st works. | promise what? | “Don’t promise the room yet.”
Reply:
- Dear valued client, | Hey Priya, | 2
- I hope this email finds you well. I am writing to inform you that I am regrettably unavailable on the 14th. | I can’t do the 14th, but the 21st works. | 2
- Your usual room is confirmed for that date. | I’ll check the room and confirm by Friday. | 3
- Kind regards,<br>Your AI Assistant | Jake | 1
Start: Three questions are hiding in there. Tap a word.
Done: **Now it sounds like you.** Three corrections, three decisions. Write each one down.
:::
```

### Line, hand, lock

**Use it for:** the difference between a request and a real limit.

**What they do:** They try to send something past three kinds of stop, once or twenty times. The written one lets one through now and then.

Always in this order: something written down, something that asks, something that can’t happen.

- **Stops**: 3 lines, each: a name (20) | the words (40)
- **Start**: one line, up to 50 characters
- **Button**: one line, up to 18 characters
- **End**: one line, up to 8 characters

```
::: Line, hand, lock
Stops:
- A line in the file | “Don’t send anything.”
- It has to ask you | You say yes or no, every time.
- No way to send | The button isn’t connected.
Start: Three emails, three kinds of stop.
Button: Try to send
End: Sent
:::
```

### Ten drops

**Use it for:** what repeats, what varies, and why.

**What they do:** They ask for the same thing ten times and watch where the answers land. Then they tighten the brief and try again.

The left one always lands in the same place. The right one spreads out until the slider is pushed up.

- **Steady**: one line: a name (22) | the words (52)
- **Varies**: one line: a name (22) | the words (52)
- **Button** (optional): one line, up to 18 characters
- **Slider**: one line: a name (36) | one end (24) | the other end (32)

```
::: Ten drops
Steady: A script | Same steps, same answer.
Varies: The AI | Same request, ten slightly different answers.
Button: Ask ten times
Slider: How tight is your brief? | “Make a table” | Columns, order, an example
:::
```

## Make them choose

### Sort it

**Use it for:** telling one kind of thing from another.

**What they do:** They drag each card to a slot. A wrong one bounces back with the reason.

Write the reason for each card as if they’d just got it wrong. A slot’s name can be a number or a word.

- **Ask** (optional): one line, up to 40 characters
- **Slots**: 2 to 4 lines, each: a name (9) | the words (22)
- **Cards**: 4 to 8 lines, each: the words (56) | which slot (9) | why (66)
- **Done** (optional): one line, up to 66 characters

```
::: Sort it
Ask: Where does this one go?
Slots:
- 60 | The thinking
- 30 | Tools you have
- 10 | The AI
Cards:
- Writing the owner a two-line heads-up | 10 | Give that one to the AI. It’s just writing.
- The bookings export | 30 | That already exists. No thinking needed.
- Knowing that pending is what matters | 60 | No tool knows that. You do.
- A spreadsheet | 30 | That already exists. No thinking needed.
- Who is this actually for? | 60 | The AI can’t answer that one for you.
- What breaks, and who feels it | 60 | No tool knows that. You do.
Done: Three, two, one. The AI got the smallest part.
:::
```

### Next Monday

**Use it for:** a choice that only matters later.

**What they do:** They choose which corrections to keep, skip ahead a week, and read what it writes to somebody else.

`keep` is how you work, `fact` is only true of one job. Each line of the Letter starts with the number of a correction: then what it writes if that was kept, then what it writes if it wasn’t. Leave the last part off for facts.

- **Corrections**: 4 to 5 lines, each: the words (36) | `keep` or `fact`
- **This week**: one line: a name (12) | what it asks (52) | the reply (110) | how it’s signed (24)
- **Next week**: one line: a name (12) | what it asks (52)
- **Letter**: 3 to 5 lines, each: which correction (a number) | if it’s kept (80) | if it isn’t (110), optional
- **Wrong**: one line, up to 130 characters
- **Done**: one line, up to 110 characters
- **Not yet**: one line, up to 110 characters

```
::: Next Monday
Corrections:
- Too formal. Write like I talk. | keep
- The 21st works. | fact
- Answer first, then explain. | keep
- She’s in the small room. | fact
- Just sign it Jake. | keep
This week: Priya | Can we move the workshop from the 14th? | Hey Priya, I can’t do the 14th, but the 21st works. I’ll check the small room. | Jake
Next week: Sam | Can I send you an invoice?
Letter:
- 1 | Hey Sam, | Dear Mr Okafor,
- 3 | Yes, send the invoice over and I’ll pay it this week. | I hope this message finds you well. Thank you for reaching out regarding your invoice.
- 2 | The 21st works.
- 4 | You’re in the small room.
- 5 | Jake | Kind regards, Your AI Assistant
Wrong: **Sam never asked about a date or a room.** Those were facts about Priya. Take them out.
Done: **That’s yours.** A new person, a new job, and it still sounds like you.
Not yet: **Nothing wrong, but not you yet.** What else would you say every time?
:::
```

## Teach them to check

### Dominoes

**Use it for:** what it costs to catch something late.

**What they do:** They move him to the stage where the mistake gets caught. Everything before it has fallen.

Put them in the order the work happens. The cost should grow as you go along.

- **Stages**: 4 to 6 lines, each: a name (10) | what it costs to fix here (56)

```
::: Dominoes
Stages:
- Script | One line in a text file. A ten-second fix.
- Voice | A new voice take.
- Words | A new voice take and new timings.
- Storyboard | A new take, new timings and a new storyboard.
- Scene | New take, timings, storyboard and scene.
- Render | Everything again, down to the frames.
:::
```

### Write the label

**Use it for:** too vague, too narrow, or just right.

**What they do:** They pick one of three labels and watch which requests it opens for.

Say which requests each label opens for, by number, or `none`. Exactly one label should get them all right.

- **Labels**: 3 lines, each: the words (40) | which requests it opens for (20) | what it says (86)
- **Requests**: 4 to 6 lines, each: the words (36) | `yes` or `no`

```
::: Write the label
Labels:
- Helps with writing. | 1, 2, 3, 4, 5 | **Too vague.** It opens for all your writing and gets in the way.
- Use when replying to client emails. | 1, 2, 3 | **That’s the one.** Right every time.
- Replies to Priya on Mondays. | 1 | **Too narrow.** It only wakes up for one person.
Requests:
- Reply to Priya | yes
- Answer this client, they’re upset | yes
- What do I say back to Sam? | yes
- Write a blog post | no
- Draft my invoice terms | no
:::
```

### Pull the thread

**Use it for:** tying a claim to its source.

**What they do:** They tie each line of a draft to the words that prove it. One line has nothing to tie to.

Copy the proof out of the Note word for word. Exactly one line has `nothing`: the guess they have to catch.

- **Titles**: one line: title of the draft (28) | title of the note (28)
- **Note**: one line, up to 250 characters
- **Lines**: 3 to 5 lines, each: the words (44) | the exact words that prove it, or nothing (60) | what it says (62)
- **None** (optional): one line, up to 36 characters
- **Done**: one line, up to 100 characters

```
::: Pull the thread
Titles: The AI’s follow-up | Your note from the call
Note: Call with Cedar Studio. They’d like to move the workshop to the 21st, if the big room is free. 24 people now, not 18. Sam sends the draft agenda on Friday. Lunch is on them.
Lines:
- You’d like to move to the 21st. | move the workshop to the 21st | That’s backed up. But look at the “if”.
- We’ll plan for 24 people. | 24 people now | That’s in the note.
- Sam will send the agenda on Friday. | Sam sends the draft agenda on Friday | That’s in the note, word for word.
- We’ll get the proposal to you by Friday. | nothing | **Good catch.** It sounds right, but nobody said it.
- Lunch is on you. Thank you! | Lunch is on them | Backed up.
Done: **Four lines proved, one guess caught.** Nobody promised a proposal.
:::
```

## Around the reading

### Bookshelf

**Use it for:** further reading you can pick from.

**What they do:** They pick a book and see who wrote it and why to read it.

For each book, say why to read it, not what it’s about.

- **Books**: 3 to 7 lines, each: a title (38) | year (a number) | who wrote it (34) | why (90)

```
::: Bookshelf
Books:
- Augmenting Human Intellect | 1962 | Douglas Engelbart | Computers making people more capable, with the person right there, steering.
- The Psychology of Computer Programming | 1971 | Gerald Weinberg | How people understand a problem shapes what they build.
- Decomposing Systems into Modules | 1972 | David Parnas | If separating method from facts clicked, read this one.
- The UNIX Time-Sharing System | 1974 | Dennis Ritchie and Ken Thompson | Files and folders as a lasting home for your work.
- Systemantics | 1975 | John Gall | Growing a working complex system from a working simple one.
- UNIX Foreword | 1978 | McIlroy, Pinson and Tague | The original words behind the rule to make each program do one thing well.
- Markdown | 2004 | John Gruber | The readable format behind the files you’re making.
:::
```

### Homework

**Use it for:** one question at a time, saved on their device as they go.

**What they do:** They answer one question at a time, and each answer is pressed into a tablet beside it.

Answers stay on the reader’s own device. Nobody else sees them.

- **Questions**: 3 to 5 lines, each: what they ask (48) | a short name for it (9) | an example (48)
- **Button** (optional): one line, up to 18 characters
- **Done** (optional): one line, up to 60 characters

```
::: Homework
Questions:
- What’s the job? | The job | Turning the bookings export into a table
- Who is this actually for? | For | The owner
- What do they need to do next? | Next | Chase the pending bookings
- Where does the information come from right now? | From | One export from the booking system
- What breaks, and who feels it when it does? | Breaks | Pending bookings slip through
Done: Done. 2.2 will build your folder around this.
:::
```

### Checklist

**Use it for:** what they’ll leave with, ticked off.

**What they do:** They tick things off, and he ticks them with them.

Always three.

- **Title** (optional): one line, up to 30 characters
- **Items**: 3 lines, each: the words (60)

```
::: Checklist
Title: You’ll leave with
Items:
- Who the job is really for
- What they need to do next
- How to split the work sixty, thirty, ten
:::
```

## Something to keep

### Highlight

**Use it for:** copy a prompt. Put [square brackets] round the parts they should change.

**What they do:** They change the marked parts and copy the prompt.

Square brackets mark the parts they should change before copying.

- **Prompt**: one line, up to 260 characters

```
::: Highlight
Prompt: Write a reply. I can’t do [the 14th] but [the 21st] works. Keep it [short].
:::
```

### Hold out

**Use it for:** take one file. Put the file in lessons/files.

**What they do:** They download the file, or copy what’s in it.

The file itself goes in `lessons/files/`. It’s packed into the page, so there’s nothing else to upload.

- **File**: one line, up to 36 characters
- **About**: one line, up to 120 characters

```
::: Hold out
File: how-i-reply.md
About: Use when replying to client emails. Four rules, short enough to change in a minute.
:::
```

### Pack it

**Use it for:** take a whole folder. Put the folder in lessons/files.

**What they do:** They download the whole folder as a zip.

The folder goes in `lessons/files/`, with the same name. They get a real zip.

- **Folder**: one line, up to 24 characters
- **Files**: 2 to 6 lines, each: a name (30) | the words (48)

```
::: Pack it
Folder: reply-kit
Files:
- CLAUDE.md | The map. Read this first.
- skills/how-i-reply.md | Your voice, in four rules.
- clients/notes.md | What you’ve agreed with each client.
- about-me.md | Who you are and how you work.
:::
```

## Video

### Video

**Use it for:** the lesson’s video. YouTube, Vimeo, Loom, or an .mp4. Chapters only work with an .mp4.

**What they do:** They press play, the lights go down, and they click outside to leave.

It goes first, straight after the top part. For an .mp4 you can add `Picture:`, `Captions:` (a .vtt file) and `Chapters:` (`1:30 | The title`). YouTube, Vimeo and Loom bring their own controls, so chapters don’t show.

- **Link**: one line, up to 400 characters
- **Picture** (optional): one line, up to 200 characters
- **Captions** (optional): one line, up to 200 characters
- **Chapters** (optional): 2 to 8 lines, each: time (8) | a title (32)

```
::: Video
Link: https://youtu.be/your-video-id
:::
```
