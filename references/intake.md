# Intake: the questions to ask

The intake fills `brief.json` (`references/brief.schema.json`). Every question below names the
brief field it fills. The brief is the skill's input: the roadmap is made from it, and the check
(`build_roadmap.py --brief`) fails when the two disagree.

## How to ask

- Four short rounds, in order. **At most 4 questions per round**, sent together in one message
  (with the question tool when you have one; multiple choice with the default first).
- Offer the default in every question, so a one-word reply works.
- Skip every question the request already answers. Say what you took from the request instead
  ("You said 6 hours a week, so I'll skip that").
- "Just build it", or "use defaults": ask round 1 only, fill the rest with the defaults, and say
  which defaults you used in the outline.
- Keep their exact words for the outcome and the why: they become goal titles, the goal's why,
  and definition-of-done wording.
- After each round, write what you have to `brief.json` and run
  `python3 <skill>/scripts/schema_check.py brief.json --schema brief`. Fix errors before the next round.

## Round 1: Goal (required)

| # | Question | Default | Brief field |
|---|---|---|---|
| 1 | **What do you want to be able to do at the end?** One or two concrete outcomes. And which kind of goal is it: a job or career change, an exam or certificate, a skill or craft, a project to ship, or a hobby? | None: must be answered. Infer the type when it is obvious. | `goal.outcome`, `goal.type`, `goal.targets` |
| 2 | **Where are you starting from?** What you know, related skills, what you tried before and why it stopped. *Offer the placement check (below).* | Complete beginner. | `start.background`, `start.tried`, `start.placement` |
| 3 | **By when?** A date, or no deadline. | No deadline. | `deadline` |
| 4 | **Why does this matter to you?** One line. | Leave out. | `goal.why` |

Goal type shapes the plan: **career** gets role cards (`goals`, with labels "Roles"/"role") and
"apply" milestones, and asks for target roles or companies, location or remote, and which role
first (`goal.targets`); **exam** gets the exam date as a milestone, exam sections as phases or a
fundamentals track, and mock exams as checkpoints; **project** ends with the thing shipped as the
last checkpoint; **skill** and **hobby** get checkpoints someone else can see (a recording, a piece).

### The placement check (question 2)

Offer it in one line: "Want a 3-minute check so the plan skips what you already know?" If yes:

- Pick 3–5 areas the plan would cover, from basic to advanced.
- Ask one short question per area that needs production, not recognition ("Read this aloud",
  "What does this code print?", "How would you…"). Send them together; let them answer in one reply.
- Rate each area `new`, `partial` or `known`, and write one line of evidence (the question and
  what they answered) to `start.placement`.
- Effect on the plan: **known** areas become `tier: "optional"` topics; **partial** ones keep the
  topic with fewer hours; **new** ones get the full topic. Say this in the outline.

## Round 2: Time

| # | Question | Default | Brief field |
|---|---|---|---|
| 5 | **How many hours a week, and on which days?** Offer patterns: "weekday evenings + one weekend block", "weekends only", "a little every day", or their own split. | 6 h: Tue 1, Thu 1, Sat 3, Sun 1. | `time.hoursPerWeek`, `time.days` |
| 6 | **When and where will you study on each of those days?** e.g. "weekdays 07:30 at the kitchen table, Saturday 10:00 at the library". A set time and place makes sessions much more likely to happen (`references/learning-science.md`, principle 4). | Leave out; the weekly review asks again. | `time.when` |
| 7 | **When do you start?** | The next Monday. | `time.startDate` |
| 8 | **Any weeks you already know you cannot study?** Holidays, busy seasons, exams at school or work. | None. | `time.breaks` |

After round 2, compute: total hours ≈ hours per week × 4.345 × months available (minus breaks).
If the outcome clearly needs more, say so with numbers and offer: more hours, a later date, or a
smaller outcome. Write the choice to `changes`.

## Round 3: Shape

| # | Question | Default | Brief field |
|---|---|---|---|
| 9 | **How do you like to learn?** Reading, video, courses, projects, a teacher, audio; and the mix of learning and doing. | 40 % learning, 60 % building and practice. | `shape.formats`, `shape.learnShare` |
| 10 | **Any limits on resources?** Free only, a language, a platform, a book or course you already have. | Free first, the best paid option noted. | `shape.freeOnly`, `shape.resourceLanguage`, `shape.owned` |
| 11 | **Besides the main path, do you want a theory track and a short daily practice track?** And how do you want to prove progress: checkpoints, a portfolio, mock exams, a weekly write-up? | Both tracks when the topic has theory and drills; checkpoints, plus a write-up at 5+ h a week. | `shape.tracks`, `shape.proof` |
| 12 | **In which language should the plan be written?** (The page's own buttons stay English.) | The language of the conversation. | `language` |

## Round 4: Output

| # | Question | Default | Brief field |
|---|---|---|---|
| 13 | **How do you want to get it?** One HTML page (progress saved in that browser); a Claude artifact (the same page, progress synced across your devices); or an Astro project of your own (a site you can host, that updates to new designs and widgets with `npm update`). | Artifact when the artifact tools are available, else page. | `output.type` |
| 14 | **How should it look?** Show the presets with previews: precision (dense, dark; for engineers), board (crisp planning), community (warm), playful (rounded; for beginners and habits). Then light or dark, and an accent colour. | Precision, dark. | `output.theme` |
| 15 | **Private or public?** | Private. | `output.visibility` |
| 16 | *Only for an Astro project:* **Where will it be hosted, and will it hold one roadmap or several?** GitHub Pages, Netlify, Vercel, or none for now. | GitHub Pages; one roadmap. | `output.astro.hosting`, `output.astro.roadmaps`, `output.astro.dir` |

## Do not ask

- Track or phase structure: propose it in the outline.
- Hours per topic: estimate them (see authoring.md) and let them correct the total.
- Anything the page decides (layout, sync).

## Later changes

Every later request ("I only have 4 hours now", "add a track", "make it light") is a change to the
brief first: update the field, add an entry to `changes` (`{"on": "<today>", "change": "<what and why>"}`),
then apply it to the roadmap and run the check with `--brief`.
