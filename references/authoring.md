# Authoring the content

The JSON must match `references/roadmap.schema.json` exactly (see SKILL.md, *Hard rule*). This page
is about what to write in those fields, not which fields exist.

The rules below follow the research in `references/learning-science.md`. When in doubt, the
short version is: make people produce answers, space the reviews, keep goals near, and plan
for the plan running late.

The page looks good only with content written in the style of the example
(`examples/japanese-n4/roadmap.json`). Read 3–4 of its topics before you write.

## Structure

- **Tracks**: one `main` track per big strand of the outcome (e.g. Systems, Backend; or
  Grammar+Reading, Listening+Speaking). Put shared setup and basics in a `foundation` track.
  Use `fundamentals` for theory that runs from day 1 beside the main work, and `practice`
  for short frequent drills. 2–4 tracks total is typical; 7 is the maximum.
- **Phases**: 2–8 per track, each 20–150 h, each with a clear result. Name them
  "<Track> 1", "<Track> 2" (`label`) plus a plain title. List phases in the order they
  should happen; the planner follows that order.
- **Topics**: 3–8 per phase, 3–30 h each. Mix learn/study and build topics; every phase
  should have at least one build topic where the person makes or performs something.
  End main phases with a `checkpoint` that someone else could verify (a published crate,
  a recorded piece, a mock exam score).
- **Order inside a phase**: list topics so study (learn, study) and practice (build) alternate:
  read, try, read, build. The path map draws them in this order and the planner follows it, so
  three or more study topics in a row block the practice to the end (`check` warns). Keep them
  on one path; don't group all the reading first.
- **Advanced / optional**: put depth beyond the outcome in an `advanced` phase or `tier`,
  and things they might know already in `optional`. Only `core` hours are planned.

## Hours

Estimate for *this* person (their background from the intake). Rules of thumb:
reading a book chapter with exercises 2–4 h; a short course 10–20 h; a small project
8–20 h; a portfolio project 20–40 h. Then add about 25 % for a beginner (10–15 % for someone
with a related skill): people underestimate their own task times even when they know past
tasks ran late. Check the total in `check`'s summary against their weekly hours and deadline, and cut
until it fits. Say in `notes.footer` that hours are estimates for their background, and that
the weekly review compares them with their real pace.

## Writing style (match the example)

- Plain, short, active sentences. Second person ("you") in steps and goals. No hype words,
  no emoji, no Markdown.
- `title`: a noun phrase, 2–6 words ("Ownership, borrowing and lifetimes").
- `what`: what the thing is, 1–2 sentences. `why`: why it matters for *their* outcome.
- `steps`: 3–7 imperative steps, each one sitting-sized (30–120 min), concrete and in
  order: "Read chapter 4 of X.", "Write five functions that...", "Record yourself and...".
  Name the exact chapter, exercise, or section. The last step often records the result
  ("Write a note: ...").
- At least one step per topic is **recall or production**: "Close the book and write...",
  "Without notes, solve...", "Say it aloud, then check against...". Rereading, highlighting
  and "review chapter 3" are never steps on their own: they feel productive and do little.
- Early phases (and complete beginners) get more learn/study topics with worked examples; later
  phases get more build topics. Move the mix toward building as the person knows more.
- `doneWhen`: an observable result a friend could check ("All 20 exercises pass with no
  warnings", "You can read the 46 hiragana aloud in under 2 minutes"). Not "you understand X".
- `outOfScope`: one sentence on what to skip, when a topic tempts people into rabbit holes.
- `definitionOfDone`: 3–6 questions per phase, answerable aloud without notes, that prove
  the phase is done ("What does the borrow checker prevent?").
- Goals `why`: when to go for it and what it needs ("Apply when Backend 1 and 2 are done.").
- `recall`: 2–4 per core topic. Each question is answerable aloud in under a minute and checks
  the thing that matters most, with a one-line answer in `a`. Ask for an example, a difference
  or a short production ("Say X politely", "When would you use A instead of B?"), not a
  definition to recite. These questions drive the review queue for months, so make them good.
- `definitionOfDone` questions are answered from memory before any answer is shown. Write them
  so that a wrong answer is obvious to the person ("Give an example of each" beats "Do you know X?").

## Resources

- 1–4 per topic, the best available, specific: give the chapter, episode or exercise in `note`.
- Prefer official docs, well-known free books and courses; note when something is paid.
- Respect the intake constraints (free only, language).
- Every URL must be checked to exist and to be the thing named. If you cannot check it,
  leave `url` out and keep the title. Never invent URLs.

## Prerequisites

Link a topic to the 1–2 topics it directly needs, also across tracks. The planner does a
prerequisite first even from another track, so wrong links reorder the plan. Avoid cycles
(`check` rejects them).
