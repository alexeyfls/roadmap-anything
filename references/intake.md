# Intake: the questions to ask

Goal: enough to write a roadmap that fits this person, in at most two short rounds.
Skip any question the request already answers. Offer the default in the question so a
one-word reply works. Keep their exact words for goals: they become goal titles and
definition-of-done wording.

## Round 1 (required)

| # | Question | Why | Default if skipped | Goes into |
|---|---|---|---|---|
| 1 | **What do you want to be able to do at the end?** One or two concrete outcomes ("pass JLPT N4", "get a first data analyst job", "play Clair de Lune"). | Sets scope, goals and every "Done when". | None: this one must be answered. | `title`, `goals`, phase `definitionOfDone` |
| 2 | **Where are you starting from?** What you already know, related skills, what you tried before. | Removes topics they know, sets hours and depth. | Complete beginner in the topic. | `learner.background`, `tier: optional` for known topics, hours |
| 3 | **How much time per week, and on which days?** e.g. "1 h on weekdays, 3 h Saturday". | Drives the planner and the month estimates. | 6 h: Tue, Thu 1 h, Sat 3 h, Sun 1 h. | `schedule.hoursPerDay` |
| 4 | **By when?** A date or "no deadline". | Checks that the scope fits; triggers cuts. | No deadline. | `learner.deadline`, tiers |

After round 1, compute: total hours ≈ hours per week × 4.345 × months available. If the
outcome needs clearly more, say so with numbers and offer: more hours, a later date, or a
smaller outcome.

## Round 2 (ask only what changes the plan)

| # | Question | Default | Goes into |
|---|---|---|---|
| 5 | **How do you like to learn?** Reading, video, courses, hands-on projects, a teacher. Ratio of learning to building. | ~40 % learn, 60 % build/practice. | topic `kind`, resource types, `schedule.week` `prefer` |
| 6 | **Parallel tracks?** Besides the main path, do you want a fundamentals strand (theory) and a short daily practice strand (drills, exercises)? | Yes to both when the topic has drills and theory. | `tracks` |
| 7 | **Constraints on resources?** Free only, language, platform, a book you already own, a course you paid for. | Free first, best paid option noted. | `resources` |
| 8 | **Proof of progress?** Do you want checkpoints like a project, a recital, a mock exam, a published post, a job application window? | One checkpoint at the end of each main phase. | `checkpoint` topics, `milestones` |
| 9 | **A weekly write-up?** A short note each week on what you learned. | Yes, 0.5–1 h on the last study day, when they have 5+ h a week. | `schedule.writeUp` |
| 10 | **When and where will you study on each of those days?** e.g. "weekdays 07:30 at the kitchen table, Saturday 10:00 at the library". | Ask it in round 2 whenever you can: a set time and place makes sessions much more likely to happen. If skipped, leave it out; the weekly review asks again. | `schedule.when` |

Career roadmaps add: target roles or companies, location/remote, which role comes first.
These become `goals` (with `tag`: Bridge, Primary, Secondary, Stretch, Goal, Option) and
`milestones` (when to apply). Use `labels` `goals: "Roles"`, `goal: "role"`.

Exam roadmaps add: exam date, exam sections. Sections become phases or a fundamentals
track; mock exams become checkpoints; the exam date becomes a milestone.

## Do not ask

- Track or phase structure: propose it in the outline.
- Hours per topic: estimate them (see authoring.md) and let them correct the total.
- Their start date: the page asks for it ("Started on").
- Anything the page decides (layout, sync). Colors and look: only when they bring it up; then set `theme` (schema.md).
