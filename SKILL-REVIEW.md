# Workflow review

Historical CLI findings and regression cases. Current instructions live in [SKILL.md](SKILL.md), [updates](references/updates.md) and the [short example](references/basic.json).

## Delivery risks

- **Incomplete schedules.** In the original review, seven Saturday hours on the migrated Japanese plan left 80 practice hours unscheduled. Starting 2027-01-02, a 5h main and 2h practice split finished 2027-10-09. Block incomplete exports, explain missing lanes or simulation limits and preserve custom weeks. Test optional practice, breaks and inclusive deadlines.
- **Progress loss.** Reversing hira steps triggered a warning on check that vanished on page generation. Compare against accepted progress across retries, failed builds and folder moves. Test step and recall reordering, appends and deliberate resets. Flag unverifiable history. Publishing can fail after rendering.
- **Short plans.** Report sessions or days. Keep the first exercise, learner constraints and measurable completion. Skip intake for edits and exports. Use targeted inspection and keep critical warnings visible.

## Original measurements

Using o200k_base, compact Japanese JSON cut input from 5,820 to 4,320 tokens with identical scheduled output. A known topic’s line lookup cost 5 tokens versus 260 with a content preview. Repeat reports fell from 599 to 71 tokens.

For comparisons, run each scenario three times with fresh context, the same model and matched caches. Compare median input/output tokens, time, questions, failed checks, renders and duplicate link visits. Target one render per valid page and zero for JSON. Include a short exercise, multi-track exam, migration, rename, schedule edit and re-export. The original CLI review excluded live conversations, publishing, deployment and browser persistence.
