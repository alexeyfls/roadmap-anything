# Roadmap Anything · workflow review

**First fix what counts as ready to deliver.** A successful page build can leave core work unscheduled, and checking an edit can hide a progress warning from the final build. Then reduce the work required for simple plans and small changes. Keep the single JSON source, deterministic planner, targeted inspection and concise repeat reports.

This repository contains one skill. Its main paths are creation, updates, migration and delivery in four formats. The proposal below leaves the active skill unchanged.

## Recommended interaction

| Learner request | First action | Finish |
|---|---|---|
| “Give me an outline first” | Return a short sequence with outcomes and rough hours in chat | Stop before writing files |
| “I have one hour Saturday to learn CSV totals” | Use one practical exercise and a check. Skip a placement interview when level is known or defaults are requested | Give the page and the first exercise. Say “one Saturday session” |
| “Prepare me for this exam by May” | Establish the date and availability if missing. Estimate usable time before writing detailed topics | Verify the simulated finish. If late, offer concrete scope or time choices |
| “Make Saturdays shorter” | Locate availability, custom sessions, time preferences and weekly budget. Preserve content | Report the changed weekly hours and finish, including any missed deadline |
| “Rename Hiragana” | Go directly to its source range when the ID is known | Keep IDs and step and review positions. Rebuild once |
| “Give me the same plan as JSON” | Reuse the source. Skip intake and curriculum guidance | Return only the scheduled file. No recap or unrelated build |

Check tool availability **before** substantial authoring. When artifact publishing is unavailable, offer a page or Astro early. For a normal page, end with what to do first, expected pace and where progress lives. When replacing a page or switching devices, point to the backup in “Your data”. Avoid claiming browser progress will follow a downloaded file automatically.

## Prioritized work

### 1. Make incomplete schedules actionable · high impact, medium effort

**Reproduced.** On a migrated copy of the Japanese example, I replaced the schedule with seven Saturday hours starting 2027-01-02, with a 2027-12-31 deadline. The automatic week assigned all seven hours to main. The 80-hour practice track had no slot. Both `check` and `page` exited 0. The latter printed “finish unknown” and a count of three earlier warnings. The same hours divided into five main and two practice hours on Saturday gave a projected finish of **2027-10-09**.

- In [auto_week and simulate](scripts/build_roadmap.py#L266), detect unserved core work and report the affected track, remaining hours and a viable split. Preserve the learner’s days and total hours. Never silently rewrite an explicit custom week.
- Keep `check` useful for diagnosing drafts. In [delivery](scripts/roadmap.mjs#L41), stop before producing a final file if the simulation leaves core work unfinished. Distinguish missing sessions from the simulation limit. Keep missed deadlines and uncheckable fixed dates visible on every run until resolved. Avoid blocking on optional-only tracks or a missing resource.
- For short plans, report session count or actual elapsed days using the simulation. The one-hour example below currently prints “1 phases, 1 topics, 1 core hours … about 1 month”. Correct singular forms and reserve month estimates for longer plans.
- Test Saturday-only, custom split, optional practice, a break over the first session, and a finish exactly on the deadline. Keep the Python and UI kit checkers consistent where validation changes.

### 2. Protect progress across retries · high impact, medium effort

**Reproduced.** After an initial build I reversed the steps of `hira` on a disposable copy. The next `check` warned that saved ticks could point to different steps. A subsequent `page` printed “no topic or phase changes” without the warning. No actual learner data was touched.

[report](scripts/compile_roadmap.py#L315) saves state on each reported check, including staging before the renderer succeeds. [baseline](scripts/baseline.py#L25) keys it by folder path. A new machine or moved folder can have no baseline. [Review cards](ui-kit/src/lib/live/reviews.ts#L13) also depend on position within a topic.

- Separate the last report used for concise output from the last accepted progress structure. Compare edits with the latter until restored or explicitly accepted. A diagnostic check or failed render must never clear the risk. For artifacts, distinguish file generation from successful publication.
- When there is no baseline, capture the original before editing. The existing `check <folder> --quiet` seeds a missing baseline on valid data. If no original is available, disclose that prior progress compatibility is unverified.
- Preserve recall order alongside step order. Add regression cases for reorder → check → page, failed rendering, moved folders, append-only steps and deliberate reset. Require the risk to remain visible across retries. Keep ordinary repeated advice collapsed.

### 3. Shrink the common path · high impact, low effort

- Pilot the entrypoint and basic example below. Place the example in a separate reference so updates never load it. Keep [workflow.md](references/workflow.md) as maintainer documentation and isolate the Astro delivery commands if needed. Keep the existing guides available for richer plans.
- Treat [authoring ranges](references/authoring.md) as guidance for extended curricula. Using even two 20-hour phases would swamp a one-hour request. Scale exercises to the available session, preserve observable completion and retrieval practice, and avoid padding topics to meet a quota.
- For new sources use **one compact object per line** for topics, phases and tracks. Keep top-level sections easy to locate. Leave existing files formatted as found. Avoid whole-file minification because line inspection would return the entire file.
- For known IDs, replace the sequence in [updates.md](references/updates.md) with `inspect <folder> --lines --topic ID` → read that range once → edit → deliver. Use content inspection for discovery only. For a phase, read just the phase object when changing its label. Add a top-level field selector to [line_spans](scripts/compile_roadmap.py#L403) for schedule, learner, theme and goals, including insertion guidance for absent fields.
- Keep the default of one delivery command. Use `check --batch` only for long works in progress with forward references. Use `verify <folder> --confirm HASH ...` after checking matching destinations once. The [cache](scripts/compile_roadmap.py#L230) already lasts 30 days and is shared by sibling plans. Retain titles when URLs cannot be verified.

### 4. Remove conflicting instructions · low effort

| Finding | Change |
|---|---|
| [SKILL.md](SKILL.md) asks for hoursPerDay and then gives an exception. The [field guide](references/schema.md) shows both schedule inputs together. | Show two separate examples. Author either hoursPerDay or week. Preserve support for both in generated output. |
| [Intake](references/intake.md) limits questions to three, then suggests three to five placement questions. | Ask for missing essentials in one turn. Use a longer assessment only when requested or accepted. Surface assumed hours before the user relies on the forecast. |
| The field guide says recall is invisible. [The live page](ui-kit/src/lib/livePage.ts#L162) creates review cards. | Correct the guide and document that reordering cards can change what a saved review refers to. |
| The Node 20+ instruction covers every route. The [locked Astro dependency](ui-kit/package-lock.json) declares Node >=22.23.4 and npm >=9.6.5. | Check prerequisites per output. Keep JSON usable without installing Astro. Derive build requirements from the installed package or lockfile to avoid drift. |
| The [example](examples/japanese-n4) includes a legacy brief and an uncheckable text deadline. | Keep legacy data as a migration fixture. Add a current short example with a clean report as the default authoring reference. |

## Measurements and limits

I ran `npm test` (19 passed), migrated a temporary copy of the example with an isolated state directory and ran the public CLI with Node 24.4.0 and Python 3.9.6. Counts use `gpt-tokenizer` with `o200k_base`. These compare file contents and CLI text. They exclude tool wrappers, deliberation, cache discounts and conversation history. Claude’s tokenizer and actual session costs will differ.

| Measured text | Current | Alternative | Interpretation |
|---|---:|---:|---|
| New plan instructions | 3,767 | 1,042 | Entry + authoring + schema vs proposed entry + basic example, about 72% less for simple plans only |
| Update instructions | 2,056 | 1,728 | Entry + unchanged update guide, about 16% less |
| Migrated Japanese source | 5,820 | 4,320 | Compact layout saved 1,500 tokens, about 26%. Both produced byte-identical planned JSON |
| Known topic lookup before source read | 260 | 5 | Skip the duplicate 255-token content preview. Both paths still read the source range |
| Unchanged check report | 599 first | 71 repeat | Existing reduction worth preserving for noncritical messages |

The current entry alone is 996 tokens. Authoring adds 968, schema 1,803, intake 511 when needed, and updates 1,060. The 1,091-token workflow overview is outside the normal creation instructions. Do not count it as a saving. The compact layout located `hira` on one line instead of 33. A fully minified file would save only 92 more tokens.

Two checks took 93–100 ms and two page builds took 751–987 ms with dependencies installed. This is a local sample, excluding installation, model generation and network research. It supports skipping redundant builds. It does not establish the main source of end-to-end latency.

## Rollout and acceptance

1. Add the failing schedule and progress cases to [the CLI tests](scripts/test_compile_roadmap.py). Fix those before shrinking reports further.
2. Pilot the prompt and compact layout independently against the interaction table plus a legacy migration and a multi-track exam plan. Run each case three times on the same model with fresh context and matched dependency caches.
3. Record input and output tokens separately, time to usable result, clarification turns, failed validations, render count and repeated URL visits. Compare medians and inspect failures. Keep the new path only if simple runs cost less without losing requested constraints, useful exercises, valid output or progress compatibility. Target one render for a valid page, zero for JSON and zero redundant questions on a complete request.

The following is a **proposal for evaluation**. The basic JSON passed the public checker. The prompt has not been tested in live learner conversations. Artifact publication, Astro deployment and browser persistence were outside this CLI review.

## Proposed entrypoint

```markdown
---
name: roadmap-anything
description: Create an interactive self-paced learning roadmap or study plan, or revise and re-export a roadmap made by this skill. Supports standalone HTML, JSON, Claude artifacts and Astro.
---

# Roadmap anything

Author only `<folder>/roadmap.json` with the file editor. Use existing commands via
`node <skill>/scripts/roadmap.mjs`. No custom scripts, templates, generated-file edits or kit changes.
Fix data errors in the source. Report tooling failures. Never share a failed build.

1. **Route.** Existing plan? Follow `references/updates.md`. For delivery alone, reuse the source.
   Preserve the key, IDs, step positions and recall order. For an outline alone, answer in chat.
   Otherwise default to a standalone page. Check delivery tools early. Python 3.9+ and Node 20+
   for checks. This checkout’s page build needs Node >=22.23.4 and npm >=9.6.5.
2. **Clarify.** Ask once for missing outcome, level and availability. Skip known details.
   For “just build it”, assume beginner and six hours (Tue 1, Thu 1, Sat 3, Sun 1) unless specified.
   For placement or trade-offs see `references/intake.md`. For fixed dates compare available hours
   after breaks and writing with the goal before drafting. Ask only about material choices.
3. **Create.** Use the example in references/basic.json for short single-track plans. For larger curricula use
   `references/authoring.md`. For fields beyond the example use `references/schema.md`.
   Match content language to the learner. Page controls remain English. Use stable unique IDs,
   observable results, practice from memory and steps that fit a session. Scale to available time.
   Keep one compact object per line in arrays. Omit months. Supply hoursPerDay or a custom week
   alone. Use a custom split when whole study days cannot cover required lanes.
   Keep resource titles. Include URLs only after checking the destination matches the title.
4. **Deliver.** Run `page <folder>` and attach roadmap.html, or for JSON alone run
   `check <folder> --out <folder>/planned.json` and return only planned.json.
   For Astro use references/workflow.md. For Claude artifacts use the
   publishing rules below. Review the report before sharing. Resolve unknown finishes,
   progress risks and missed deadlines. Get agreement before changing scope, hours or dates.
   Record checked links with `verify <folder> --confirm HASH ...`. Remove unverified URLs.
   Rebuild after edits. Unless JSON only, give the first task, weekly time and duration.
   Mention “Started on” if undated and “Your data” for moving progress between browsers.
## Publishing an artifact

1. Publish `roadmap.html` as `index.html`, titled with the roadmap title.
2. Declare `db` with rules `[{"path": "", "read": "view", "write": "admin"}]` so progress syncs
   across devices.
3. Republish changes to the same slug; never a second artifact.

Without artifact tools, offer a page or an Astro project.
```

## Proposed references/basic.json

```json
{
  "schemaVersion":1,"key":"csvTotals","title":"CSV totals in Python",
  "learner":{"background":"Beginner","outcome":"Total a column in a CSV file","hoursPerWeek":1},
  "schedule":{"hoursPerDay":{"sat":1}},
  "tracks":[
    {"id":"py","name":"Python","kind":"main"}
  ],
  "phases":[
    {"id":"p1","track":"py","label":"Python 1","title":"Read and sum","summary":"Read named fields and check a total.","definitionOfDone":["Why convert the amount before adding?","What happens if the columns swap?","How can you check the result by hand?"]}
  ],
  "topics":[
    {"id":"sum","phase":"p1","kind":"build","title":"Total an expense file","hours":1,"what":"Sum the amount column with csv.DictReader.","why":"Check a monthly export without a spreadsheet.","steps":["Save three expenses with item and amount headers. Use amounts 3, 7 and 8.","Read the rows with DictReader and sum the amounts as integers.","Close the example and repeat with the columns reversed."],"doneWhen":"Both files print 18. Changing 3 to 5 prints 20.","resources":[{"title":"Python csv module","note":"DictReader example"}],"recall":[{"q":"Which expression turns the amount into an integer?","a":"int(row['amount'])"},{"q":"Why does column order not matter here?","a":"DictReader looks up values by header."}]},
    {"id":"test","phase":"p1","kind":"checkpoint","title":"Check a new file","doneWhen":"Predict the total for five new rows and match it with the script."}
  ]
}
```
