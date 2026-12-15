# Authoring the content

What to write in the fields (`schema.md` says which fields exist). For a style example use
`inspect <skill>/examples/japanese-n4 --topic hira` if needed. In short: make people produce
answers, keep goals near, and plan for running late. This page already applies the research, so
there is no need to read `learning-science.md` (it is for changing the kit's widgets).

## Structure

- **Tracks**: one `main` per big strand of the outcome; shared setup in `foundation`; theory beside
  the main work in `fundamentals`; independent work in `practice`. Usually 2–4 tracks, at most 7.
- **Personal projects** get their own column on the generated map. For a project-led plan, name the
  `practice` track “Personal projects” and reserve a weekly block for it. Group milestones by release,
  including public contributions where relevant. Keep short experiments in their study tracks.
  For two independent columns, use a spare `main` track for the second project and connect its
  prerequisites to the study phases. Only the `practice` track has a dedicated schedule lane.
- **Phases**: 2–8 per track, 20–150 h each, each with a clear result. `label` "<Track> 1" plus a
  plain title. List them in the order they should happen: the planner follows it.
- **Topics**: 3–8 per phase, 3–30 h each. Every phase has at least one build topic. Main phases
  end with a `checkpoint` someone else could verify (a published crate, a recording, a mock exam score).
- **Order**: alternate study and build (read, try, read, build). Three study topics in a row push
  practice to the end (`check` warns).
- **Tiers**: depth beyond the outcome is `advanced`; things they may know are `optional`. Only
  `core` hours are planned.
- **Mix**: early phases and beginners get more learn/study topics with worked examples; later
  phases more build topics.

## Hours

Estimate for this person. A book chapter with exercises 2–4 h; a short course 10–20 h; a small
project 8–20 h; a portfolio project 20–40 h. Add about 25 % for a beginner, 10–15 % with a related
skill. Use the delivery report to check hours and deadline. Agree on any scope cuts. Say in `notes.footer` that hours
are estimates and the weekly review compares them with their real pace.

## Style

Plain, short, active sentences; "you" in steps and goals. No hype, emoji or Markdown.

| Field | Write |
|---|---|
| `title` | A noun phrase, 2–6 words |
| `what` / `why` | What it is, 1–2 sentences / why it matters for *their* outcome |
| `steps` | 3–7 imperative, ordered, sitting-sized (30–120 min) steps naming the exact chapter or exercise. At least one is recall or production ("Close the book and write…", "Without notes, solve…"). Never "reread" or "review chapter 3" alone |
| `doneWhen` | An observable result a friend could check ("All 20 exercises pass"), never "you understand X" |
| `outOfScope` | One sentence on what to skip, when a topic invites rabbit holes |
| `definitionOfDone` | 3–6 questions per phase, answered aloud without notes, where a wrong answer is obvious ("Give an example of each") |
| `recall` | 2–4 per core topic, answerable in under a minute, with a one-line `a`. Ask for an example, a difference or a production, not a definition |
| goal `why` | When to go for it and what it needs ("Apply when Backend 1 and 2 are done.") |

## Resources

1–4 per topic, the best available, with the exact chapter or exercise in `note`. Prefer official
docs and well-known free books and courses; note paid ones. Respect the intake limits. Confirm
every URL; if you can't, leave `url` out and keep the title.

## Prerequisites

Link each topic to the 1–2 topics it directly needs, across tracks too. The planner does
prerequisites first, so wrong links reorder the plan. No cycles (`check` rejects them).
