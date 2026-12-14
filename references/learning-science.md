# Learning science for roadmaps

The research behind the content and the widgets. Read it before choosing widgets or changing how
one behaves.

## The loop

A roadmap helps when it runs a loop, not when it shows a map:

```
Plan the week (when, where, how much)
  → Today: reviews due, then one concrete step
    → Study: steps that make you produce, not reread
      → Wrap up: recall from memory, log time, note where to start next
        → Checkpoint: answer from memory, then check; weak answers come back
  → Weekly review: planned vs done, honest forecast, change the plan (not the person)
```

Maps, timelines and stats are orientation; they don't cause learning. The loop comes first on the page.

## Principles

| # | Finding | Rule |
|---|---|---|
| 1 | **Recall beats rereading.** Practice testing and spacing are the only "high utility" techniques of ten; rereading and highlighting are low (Dunlosky 2013). Retrieval beats restudy (Karpicke & Roediger 2008; Soderstrom 2016). | Steps make people produce (answer, write, solve, say, build). Checkpoints ask before they show. Finished topics come back as questions. |
| 2 | **Space and mix.** Spaced reviews beat cramming (Cepeda 2008). Mixed practice: 61 % vs 38 % a month later (Rohrer 2020), though not always lasting. | Reviews on growing gaps (1, 3, 7, 21, 60 days), mixed across phases, first on Today. |
| 3 | **People misjudge what they know.** Ease while studying inflates confidence (Koriat & Bjork 2005; Bjork 2013). | Never pass on "I think I could". Answer first, then the key, then rate Got it / Shaky / Missed; Shaky and Missed go to review. "Done when" is observable. |
| 4 | **Write down when and where.** If-then plans: d = 0.65 over 94 tests (Gollwitzer & Sheeran 2006); planning predicts MOOC completion (Kizilcec 2017). | Each study day has a time and place, shown on Today. The wrap-up asks where to start next time. |
| 5 | **Record progress.** Monitoring progress: d = 0.40, larger when recorded (Harkin 2016). | Ticking steps, logging hours and the weekly review are core. Show this phase and this week before the overall %. |
| 6 | **Near goals beat far ones** (Bandura & Schunk 1981). | Lead with the next step and this phase. Far goals live on Goals and the header, not Today. |
| 7 | **Plans run late** (Buehler 1994). | Buffer estimates. Forecast at the real pace next to the plan. Offer plan changes, not red warnings. |
| 8 | **A missed day is normal; broken streaks hurt.** Habits take 18–254 days; one miss doesn't matter (Lally 2010). Broken streaks reduce repeat behaviour, less when repairable (Silverman & Barasch 2023). | Streaks count weeks on plan. Rest days and one miss never break them. Never blame; show how to make up a miss. |
| 9 | **Fresh starts help** (Dai, Milkman & Riis 2014). | Weekly review on the first study day, framed as a new week. After a long gap: "Welcome back", a lighter week. |
| 10 | **What helps beginners stops helping later.** Worked examples help novices, hinder experts (Kalyuga 2007). Deliberate practice matters less than claimed (Macnamara 2014). | Early phases: more learn/study with examples; later: more build. Don't promise hours alone reach the goal. |

## Widget roles

`role` in `ui-kit/src/registry.ts`: **core** runs the loop (every page), **support** orients or
motivates (when there's room).

Removed: roadmap board, priority matrix, vote list, changelog and stat tile. Pages are local
first and for one learner: there is no one to vote or share with, the page cannot change the
plan, a board repeats the map, beginners cannot judge value on a matrix, and a lone number
without this phase or this week does not motivate (6).

Also removed: progress ring, phase card, topic card and activity heatmap. The ring was a lone
percentage the header, map and goal cards already show (6); phase and topic cards repeated the
path map, whose nodes open the same drawer; the heatmap recorded effort the streak card and the
weekly review already record, and a calendar of gaps invites the blame principle 8 warns against.

In priority order: the loop in the order a session runs it, then orientation.

| # | Widget | Role | Why |
|---|---|---|---|
| 1 | Today panel | core | Reviews first, one step per session, when and where, where you stopped (2, 4, 6) |
| 2 | Review queue | core | Spaced, mixed recall, answer before reveal: the two highest-utility techniques (1, 2, 3) |
| 3 | Step checklist | core | A physical progress record; steps you produce (1, 5) |
| 4 | Topic drawer | core | Steps, "done when", resources; "Not here" stops rabbit holes |
| 5 | Session wrap-up | core | Recall, log hours, set the next start (1, 4, 5) |
| 6 | Checkpoint | core | Answer, key, rate; weak answers to review (3) |
| 7 | Weekly review | core | Planned vs done, real-pace forecast, plan change, next week's plan (5, 7, 9). A lighter week applies at once; changes to the plan file go to Claude as a request |
| 8 | Week rhythm | core | The week plan with time and place (4) |
| 9 | Path map | support | You are here, what's open next |
| 10 | Roadmap header | support | This phase and the next step over overall % (6) |
| 11 | Streak card | support | Weeks on plan, no blame (8) |
| 12 | Timeline | support | Honest only with the forecast (7) |
| 13 | Goal card | support | Far goal, away from Today (6) |
| 14 | Track switcher | support | Navigation between tracks and views |

## Sources

- Dunlosky et al. 2013, effective learning techniques. https://www.psychologicalscience.org/journals/pspi/1529100612453266/
- Karpicke & Roediger 2008, retrieval. https://pubmed.ncbi.nlm.nih.gov/18276894/
- Soderstrom, Kerr & Bjork 2016, retrieval and spacing. https://www.psychologicalscience.org/journals/psychological-science/0956797615617778/
- Cepeda et al. 2008, spacing ridgeline. https://pubmed.ncbi.nlm.nih.gov/19076480/
- Rohrer et al. 2020, interleaved maths. https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice
- Koriat & Bjork 2005, illusions of competence. https://newiipdm.haifa.ac.il/wp-content/uploads/2015/05/2005-Koriat-Bjork-JEPLMC-KBA.pdf
- Bjork, Dunlosky & Kornell 2013, self-regulated learning. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/RBjork_Dunlosky_Kornell_2012.pdf
- Gollwitzer & Sheeran 2006, implementation intentions. https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions
- Kizilcec et al. 2017 and Cho et al. 2024, planning and course completion. https://www.hks.harvard.edu/centers/cid/publications/which-planning-tactics-predict-online-course-completion
- Harkin et al. 2016, monitoring goal progress. https://www.apa.org/news/press/releases/2015/10/progress-goals
- Bandura & Schunk 1981, proximal goals. https://core.ac.uk/download/357623113.pdf
- Buehler, Griffin & Ross 1994, planning fallacy. https://bear.warrington.ufl.edu/brenner/mar7588/Papers/buehler-et-al-1994.pdf
- Lally et al. 2010, habit formation. https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit
- Silverman & Barasch 2023, broken streaks. https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions
- Dai, Milkman & Riis 2014, fresh start effect. https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf
- Kalyuga 2007, expertise reversal. https://www.uky.edu/~gmswan3/EDC608/Kalyuga2007_Article_ExpertiseReversalEffectAndItsI.pdf
- Macnamara, Hambrick & Oswald 2014, deliberate practice. https://pubmed.ncbi.nlm.nih.gov/24986855/
