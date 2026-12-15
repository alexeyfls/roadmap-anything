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

Use the [intake guide](intake.md) to fill gaps in the outcome, starting level, available hours,
deadline and delivery preference. Keep answers in conversation. For a plan of 60 hours or more,
ask for approval of a short outline unless the learner asks to proceed directly. Skip approval
for smaller plans.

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
unnecessary. The planner writes calculated fields back into the JSON. For a large work in progress,
`check my-plan --batch` validates without writing, deferring forward topic references and empty
phases to the full check.

| Result | Command | What happens next |
|---|---|---|
| Checked JSON | `node scripts/roadmap.mjs check my-plan --quiet` | Return `my-plan/roadmap.json`. |
| Standalone page | `node scripts/roadmap.mjs page my-plan` | Return the generated `my-plan/roadmap.html`. |
| Artifact | `node scripts/roadmap.mjs page my-plan` | Publish the generated page using the [artifact instructions](../SKILL.md#publishing-an-artifact) when requested and available. |
| Astro project | `node scripts/roadmap.mjs project my-site my-plan --hosting none` | Use the requested hosting option. Run `npm install` and `npm run build` inside the generated project. |

If validation fails, correct the affected JSON fields and retry. If a build tool fails, report
the failure without writing replacement code.

### When extra review is useful

- **Deadline or strict time budget.** Run `node scripts/roadmap.mjs check my-plan` for totals
  and `node scripts/roadmap.mjs inspect my-plan --week` for sessions. Without a brief, the
  scripts cannot compare the result against the original request. Compare the forecast with
  the learner's dates and availability. Resolve conflicts before delivery.
- **Links.** `node scripts/roadmap.mjs verify my-plan` lists uncached URLs grouped by title set.
  It does not visit them. Check each pending destination once. Remove unconfirmed URLs while
  retaining useful titles. The script can cache reviewed links with `verify my-plan --confirm HASH`.
- **Updates.** Inspect only the relevant phase or topic. Preserve progress IDs. For an older
  folder containing a draft or brief, follow the [update guide](updates.md) before editing.

## Enforcing the boundary

The skill instructs the agent to author JSON only. For a technical guarantee, the host must
accept a single schema-constrained JSON response, validate it and save it under a fixed name
in an isolated folder. Give the model no shell or general file-writing tools. A trusted runner
selects the delivery command from allowed options, controls paths and returns validation errors
to the model for correction. Keep executable code and build configuration outside the model's
write access. The CLI alone does not restrict the tools an agent can use.
