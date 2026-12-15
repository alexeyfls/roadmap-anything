# Single-file roadmap generation

**The agent authors one file, `roadmap.json`.** The existing scripts validate it, plan the
schedule and generate the requested deliverable. The agent never writes a generator, helper
script, template, application code or build configuration.

```text
Learner's request
    ↓
Clarify missing constraints in conversation
    ↓
Author roadmap.json
    ↓
Run the requested CLI command
    ├─ Check data and references → report errors → correct JSON and retry
    ├─ Plan the weekly rhythm and phase months
    └─ Deliver checked JSON, a page or an Astro project
```

## 1. Clarify only what matters

Use the [intake guide](intake.md) to fill gaps in outcome, starting level and availability.
Honor stated constraints and default to a standalone page. Continue unless a meaningful
trade-off needs the learner's decision or they asked to review the outline.

## 2. Write the learning content once

Follow the [field guide](schema.md) and [authoring guide](authoring.md). Use one folder per plan.

| The agent supplies | The scripts handle |
|---|---|
| Title, stable progress key, learner context, language and theme | Schema and field validation |
| Tracks, phases, topics, hours, steps and observable completion criteria | ID checks, references, prerequisite cycles and checkpoint limits |
| Daily availability, start date, breaks and any custom weekly rhythm | Automatic weekly allocation when needed, day-by-day simulation and phase month ranges |
| Goals, milestones and relevant resources | Grouping repeated URLs for optional review and rendering the finished content |

Use the production format with separate arrays for tracks, phases and topics. Each topic names
its phase by ID. Use `schedule.hoursPerDay` for automatic planning or `schedule.week` alone for
a custom rhythm. Omit calculated months and any automatically generated week.

The planner schedules core work around breaks and prerequisites. Optional and advanced work
stays outside the core estimate. A one-hour weekly write-up leaves 12.5 of 13.5 weekly hours for
study and projects. At that pace 250 core hours need at least 20 study weeks before breaks.

## 3. Run one delivery command

Use Node 20+ and Python 3.9+. From the skill directory, choose one command for the requested
result. Each command validates and plans the roadmap. A separate compile or check is normally
unnecessary. The planner adds calculated fields only to the deliverable.
For a large work in progress,
`check my-plan --batch` validates without writing, deferring forward topic references and empty
phases to the full check.

| Result | Command | What happens next |
|---|---|---|
| Checked JSON | `node scripts/roadmap.mjs check my-plan --out my-plan/planned.json` | Return `my-plan/planned.json`. |
| Standalone page | `node scripts/roadmap.mjs page my-plan` | Return the generated `my-plan/roadmap.html`. |
| Artifact | `node scripts/roadmap.mjs page my-plan` | Publish the generated page using the [artifact instructions](../SKILL.md#publishing-an-artifact) when requested and available. |
| Astro project | `node scripts/roadmap.mjs project my-site my-plan --hosting none` | Use the requested hosting option. Run `npm install` and `npm run build` inside the generated project. |

If validation fails, correct the affected JSON fields and retry. If a build tool fails, report
the failure without writing replacement code.

### When extra review is useful

- **Deadline or strict time budget.** Every delivery reports core hours, duration and weekly
  hours. With `schedule.startDate` and `learner.deadline` in YYYY-MM-DD, it compares the last
  simulated study day with the deadline. The deadline itself is available for study. Missing
  starts, free-text deadlines, mismatched weekly hours and late finishes produce warnings.
  Resolve conflicts before sharing the result. Use `inspect my-plan --week` for session detail.
- **Links.** The report lists unconfirmed URLs with their titles and confirmation IDs.
  It does not visit them. Check each destination once. Remove unconfirmed URLs while retaining
  useful titles. Cache reviewed links with `verify my-plan --confirm HASH ...`.
- **Updates.** Follow the [update guide](updates.md): `migrate` an older folder once, read only
  the lines being changed, and preserve the key, topic IDs and step order. After the first check,
  reports list only changes since the previous check. `--full` lists everything.

## Enforcing the boundary

The skill instructs the agent to author JSON only. For a technical guarantee, the host must
accept a single schema-constrained JSON response, validate it and save it under a fixed name
in an isolated folder. Give the model no shell or general file-writing tools. A trusted runner
selects the delivery command from allowed options, controls paths and returns validation errors
to the model for correction. Keep executable code and build configuration outside the model's
write access. The CLI alone does not restrict the tools an agent can use.
