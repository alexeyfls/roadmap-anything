# Conversational intake

Keep answers in the conversation until the curriculum is ready. Ask one short group of up to
four questions about important gaps. Skip anything already answered. Use reasonable defaults
for minor choices and state them briefly. For “just build it”, ask only if the outcome is unclear.

| Decision | Default or effect on roadmap.json |
|---|---|
| What should the learner be able to do, and why? | Capture the outcome in `learner.outcome`. Use their words for goals and checkpoints. |
| Where are they starting? | Assume a beginner if unspecified. Use `learner.background`. Offer a short placement check if useful. |
| When is the deadline? | No deadline unless given. Keep any date in `learner.deadline` and compare it with the forecast. |
| How many hours and which days? | Six hours split Tue 1, Thu 1, Sat 3, Sun 1 in `schedule.hoursPerDay`. The daily hours should add up to the agreed total. |
| When and where, starting when, with what breaks? | Use `schedule.when`, `schedule.startDate` and `schedule.breaks` as applicable. Breaks require a start date. |
| What should they practise and produce? | Mix study with projects, practice and observable checkpoints. Respect format, cost, language and equipment constraints. |
| What language and look? | Use the conversation language for content. Choose `language` and `theme` from supported options. |
| What should be delivered? | Follow the request. Default to a standalone page. Ask for location and hosting only when needed for Astro. Delivery options go to the CLI. |

## Placement and scope

For placement, ask one practical question in each of 3–5 relevant areas. Make known topics
optional, reduce hours for partial knowledge and keep new material at full depth. For career
goals, include roles and application milestones. For exams, use mock tests and an exam milestone.
For project goals, make the shipped result the final checkpoint.

Estimate capacity from weekly hours and available weeks, subtracting breaks and time reserved
for write-ups. If the outcome does not fit, agree on less scope, more time or a later date.
For a substantial plan, summarize the tracks, phase results, hours, duration, placement cuts and
defaults in the outline. The learner should only need to decide what affects their outcome.

## Legacy fixture

The following example is retained for tests of the previous brief and draft format. Do not
create this file in the single-file workflow.

```json
{"schemaVersion":1,"goal":{"type":"skill","outcome":"Read kana"},"start":{"background":"Beginner"},"time":{"hoursPerWeek":6,"days":{"tue":1,"thu":1,"sat":3,"sun":1}},"output":{"type":"page"}}
```
