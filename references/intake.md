# Intake

The intake fills `brief.json` (`brief.schema.json`). `check` fails when the roadmap disagrees with it.

## How to ask

- Four rounds in order, **at most 4 questions each**, sent together (question tool if available;
  multiple choice, default first).
- Every question offers its default, so a one-word reply works.
- Skip what the request already answers, and say what you took from it.
- "Just build it": ask round 1 only, use defaults for the rest, list them in the outline.
- Keep their exact words for the outcome and the why: they become goal titles and checkpoint wording.
- After each round, write `brief.json` and run `check <slug> --quiet`. Seed required
  fields with defaults until answered. For example, after the goal round:

```json
{"schemaVersion":1,"goal":{"type":"skill","outcome":"Read kana"},"start":{"background":"Beginner"},"time":{"hoursPerWeek":6,"days":{"tue":1,"thu":1,"sat":3,"sun":1}},"output":{"type":"page"}}
```

## Round 1: Goal (required)

| # | Question | Default | Field |
|---|---|---|---|
| 1 | What do you want to be able to do at the end? Which kind: career, exam, skill, project, hobby? | Must be answered; infer the type when obvious | `goal.outcome`, `goal.type`, `goal.targets` |
| 2 | Where are you starting from? What you know, what you tried and why it stopped. Offer the placement check. | Complete beginner | `start.background`, `start.tried`, `start.placement` |
| 3 | By when? | No deadline | `deadline` |
| 4 | Why does this matter to you? | Leave out | `goal.why` |

Goal type shapes the plan:
- **career**: role cards (`goals`), "apply" milestones; ask target roles, location, which role first (`goal.targets`).
- **exam**: exam date as a milestone, sections as phases or a fundamentals track, mock exams as checkpoints.
- **project**: the shipped thing is the last checkpoint.
- **skill, hobby**: checkpoints someone else can see (a recording, a piece).

### Placement check

Offer: "Want a 3-minute check so the plan skips what you already know?" If yes:
- Pick 3–5 areas, basic to advanced. Ask one production question each ("Read this aloud",
  "What does this print?"), all in one message.
- Rate each `new`, `partial` or `known` with one line of evidence in `start.placement`.
- Effect: **known** → `tier: "optional"`; **partial** → fewer hours; **new** → full topic.

## Round 2: Time

| # | Question | Default | Field |
|---|---|---|---|
| 5 | How many hours a week, on which days? | 6 h: Tue 1, Thu 1, Sat 3, Sun 1 | `time.hoursPerWeek`, `time.days` |
| 6 | When and where will you study each day? (An if-then plan; learning-science.md §4.) | Leave out | `time.when` |
| 7 | When do you start? | Next Monday | `time.startDate` |
| 8 | Any weeks you can't study? | None | `time.breaks` |

Then estimate total hours ≈ hours/week × 4.345 × months (minus breaks). If the outcome needs more,
show the numbers and offer more hours, a later date or a smaller outcome. Record the choice in `changes`.

## Round 3: Shape

| # | Question | Default | Field |
|---|---|---|---|
| 9 | How do you like to learn, and what mix of learning and doing? | 40 % learning, 60 % doing | `shape.formats`, `shape.learnShare` |
| 10 | Limits on resources: free only, language, things you own? | Free first, best paid noted | `shape.freeOnly`, `shape.resourceLanguage`, `shape.owned` |
| 11 | A theory track and a daily practice track? How to prove progress? | Both when the topic has theory and drills; checkpoints, plus a write-up at 5+ h/week | `shape.tracks`, `shape.proof` |
| 12 | Which language for the plan? (Page buttons stay English.) | The conversation's | `language` |

## Round 4: Output

| # | Question | Default | Field |
|---|---|---|---|
| 13 | One HTML page, a Claude artifact (synced progress), or your own Astro project (updates with `npm update`)? | Artifact if tools exist, else page | `output.type` |
| 14 | Look: precision (dense, dark), board, community, playful (rounded, beginners); light or dark; accent | Precision, dark | `output.theme` |
| 15 | Private or public? | Private | `output.visibility` |
| 16 | Astro only: hosting (GitHub Pages, Netlify, Vercel, none) and one roadmap or several? | GitHub Pages, one | `output.astro.hosting`, `output.astro.roadmaps`, `output.astro.dir` |

## Don't ask

Track or phase structure (propose it in the outline), hours per topic (estimate them), or anything
the page decides (layout, sync).
