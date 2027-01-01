/* One worked example of every activity and block, written exactly the way a lesson file writes it.
   The preview page shows these, its "Copy the text" buttons copy them, and the guide is made from them. */
(function (G) {
  'use strict';
  const TEXT = `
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

::: Line, hand, lock
Stops:
- A line in the file | “Don’t send anything.”
- It has to ask you | You say yes or no, every time.
- No way to send | The button isn’t connected.
Start: Three emails, three kinds of stop.
Button: Try to send
End: Sent
:::

::: Ten drops
Steady: A script | Same steps, same answer.
Varies: The AI | Same request, ten slightly different answers.
Button: Ask ten times
Slider: How tight is your brief? | “Make a table” | Columns, order, an example
:::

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

::: Dominoes
Stages:
- Script | One line in a text file. A ten-second fix.
- Voice | A new voice take.
- Words | A new voice take and new timings.
- Storyboard | A new take, new timings and a new storyboard.
- Scene | New take, timings, storyboard and scene.
- Render | Everything again, down to the frames.
:::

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

::: Homework
Questions:
- What’s the job? | The job | Turning the bookings export into a table
- Who is this actually for? | For | The owner
- What do they need to do next? | Next | Chase the pending bookings
- Where does the information come from right now? | From | One export from the booking system
- What breaks, and who feels it when it does? | Breaks | Pending bookings slip through
Done: Done. 2.2 will build your folder around this.
:::

::: Checklist
Title: You’ll leave with
Items:
- Who the job is really for
- What they need to do next
- How to split the work sixty, thirty, ten
:::

::: Highlight
Prompt: Write a reply. I can’t do [the 14th] but [the 21st] works. Keep it [short].
:::

::: Hold out
File: how-i-reply.md
About: Use when replying to client emails. Four rules, short enough to change in a minute.
:::

::: Pack it
Folder: reply-kit
Files:
- CLAUDE.md | The map. Read this first.
- skills/how-i-reply.md | Your voice, in four rules.
- clients/notes.md | What you’ve agreed with each client.
- about-me.md | Who you are and how you work.
:::

::: Video
Link: https://youtu.be/your-video-id
:::
`;
  /* what's inside the files the samples hand over. In a lesson these come from lessons/files */
  const SKILL = `---\nname: how-i-reply\ndescription: Use when replying to client emails.\n---\n\n1. Match their length. A three-line email gets a three-line reply.\n2. Keep it short and casual.\n3. Answer what they asked, first.\n4. Never promise a date, a room or a price unless the client's notes confirm it.\n`;
  const S = G.SAMPLES = G.Words.samples(TEXT);
  S['Hold out'].data.raw = { text: SKILL };
  S['Pack it'].data.raw = { texts: ['# Map\n\n- Replying to an email: read skills/how-i-reply.md and the client\'s notes.\n- Making a table: read scripts/README.md.\n', SKILL, '# Notes\n\nOne heading per client. Write down what is agreed, not what is hoped.\n', '# About me\n\nWhat I do, who I do it for, and how I like things written.\n'] };
})(typeof window === 'undefined' ? globalThis : window);
