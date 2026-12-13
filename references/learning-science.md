# Learning science for roadmaps

What the research says about learning on your own and sticking with a plan, and what that
means for the roadmap content and the UI kit. Read it before you pick widgets for a page or
change a widget's behaviour. Each rule cites its source. The widget verdicts are at the end.

## The short version

A roadmap helps when it runs a loop, not when it shows a map:

```
Plan the week (when, where, how much)
  -> Today: review what is due, then one concrete next step
    -> Study: steps that make you produce, not reread
      -> Wrap up: recall from memory, log the time, note where to start next time
        -> Checkpoint: answer from memory, then check; weak answers come back later
  -> Weekly review: planned vs done, honest forecast, adjust the plan (not the person)
```

Maps, timelines and stats support orientation. They do not cause learning. Give the loop
the prime position on the page and put the orientation widgets second.

## Principles

### 1. Recall beats rereading
- Practice testing and spaced practice are the only two of ten common techniques rated
  "high utility". Rereading, highlighting and summarising were rated low
  (Dunlosky et al. 2013).
- Repeated retrieval gave much better delayed recall than repeated study
  (Karpicke & Roediger 2008). A later study found restudy helps too once spacing is
  controlled, but testing still wins (Soderstrom, Kerr & Bjork 2016).

**Rules.** Steps should make the person produce something: answer, write, solve,
say, build. Every checkpoint asks for an answer before it shows one. Finished topics come
back as recall questions.

### 2. Space it out, and mix it
- Spreading reviews over time beats cramming. The best gap grows with how long you need to
  remember: about 20–40 % of the retention period for a week, 5–10 % for a year
  (Cepeda et al. 2008).
- Mixing problem types gave 61 % vs 38 % on a test a month later (Rohrer et al. 2020).
  One study found no gain on a test at the end of the year, so treat it as useful, not magic.

**Rules.** Reviews come back on growing gaps (1, 3, 7, 21, 60 days). A review session
mixes topics from different phases. Reviews go first in Today, because they are short and
due now.

### 3. People misjudge what they know
- Learners judge learning by how easy it feels while the material is in front of them,
  which inflates confidence (Koriat & Bjork 2005; Bjork, Dunlosky & Kornell 2013).
- In Karpicke & Roediger, students' predictions of their own recall did not track their
  real recall.

**Rules.** Never pass a checkpoint on "I think I could answer this". Ask for the answer
first (typed or said aloud), then show the key, then rate: Got it, Shaky, Missed.
Shaky and Missed go into the review queue. "Done when" stays observable ("you read all 46
kana aloud in under 2 minutes"), never "you understand X".

### 4. Write down when and where
- If-then plans ("When it is Saturday 10:00 at the library, I open the Genki workbook")
  had a medium-to-large effect on reaching goals, d = 0.65 across 94 tests
  (Gollwitzer & Sheeran 2006).
- In MOOCs, goal setting and planning predicted completion (Kizilcec et al. 2017).

**Rules.** The week plan has a time and place per study day. Today shows it. The wrap-up
asks "Where will you start next time?" so the next session has no start-up cost.

### 5. Track progress, and write it down
- Interventions that got people to monitor progress improved goal attainment (d = 0.40,
  138 studies). The effect was larger when progress was physically recorded or reported
  (Harkin et al. 2016).

**Rules.** Ticking steps, logging hours and a weekly look back are core, not decoration.
Show progress for the current phase and this week first. Show the whole plan's percentage
second, because a small number on a long plan does not motivate.

### 6. Near goals beat far goals
- Children working toward small near goals made faster progress, and gained more
  confidence and interest, than those with only a distant goal (Bandura & Schunk 1981).

**Rules.** Lead with the next step and this phase. Phases of 20–150 h, topics of 3–30 h,
steps of 30–120 min (already in authoring.md) fit this. The far goal (the exam, the job)
belongs on the Goals view and in the header, not on Today.

### 7. Plans run late; build that in
- People underestimate how long their own tasks take, even when they know similar tasks
  ran late before (Buehler, Griffin & Ross 1994).

**Rules.** Add a buffer to hour estimates. Compare logged hours with planned hours and
show a forecast at the real pace, next to the planned date. When the plan slips, offer
changes to the plan (lighter week, move optional topics, a later date) rather than a
red warning.

### 8. Missing a day is normal; broken streaks still hurt
- A new habit took 66 days on average to become automatic, with a range of 18 to 254.
  A single missed day did not set it back. Many missed days did (Lally et al. 2010).
- People who saw an intact streak did the activity again more often than people who saw a
  broken one. The drop was larger when they blamed themselves and smaller when they could
  repair the streak (Silverman & Barasch 2023).

**Rules.** Count streaks in weeks on plan, not days in a row. Rest days and one missed
session a week never break it. Never say "you broke your streak". Show a way to make up
for a miss ("Do 20 min today to keep this week on plan").

### 9. New starts help
- People start goals more often right after a landmark: a new week, month or term
  (Dai, Milkman & Riis 2014).

**Rules.** Hold the weekly review on the first study day of the week and present it as a
new week. After a gap of a week or more, open with "Welcome back. Here is a lighter first
week" instead of a list of what was missed.

### 10. What helps a beginner stops helping later
- Worked examples help novices most. As people know more, problem solving works better and
  the examples get in the way (expertise reversal: Kalyuga 2007).
- Deliberate practice matters, but less than once claimed, and least in education and
  professions (Macnamara, Hambrick & Oswald 2014).

**Rules.** Early phases have more learn and study topics with worked examples. Later phases
have more build topics. Use the intake's starting point to set this mix. Don't promise that
hours alone will get someone to the goal.

## The widgets, judged against this

`role` in `ui-kit/src/registry.ts` carries this verdict:
- **core**: part of the loop. Every page has it.
- **support**: orientation or motivation. Use when the page has room.
- **situational**: for one kind of roadmap only (team, community, plan editing).

| Widget | Role | Verdict |
|---|---|---|
| Today panel | core | Reviews first, then one step per session, with the when-and-where plan and where you stopped last time (4, 6, 2). |
| Review queue | core | New. Spaced, mixed recall of finished topics, answer before reveal (1, 2, 3). |
| Session wrap-up | core | New. Recall from memory, log the hours, set where to start next time (1, 4, 5). |
| Weekly review | core | New. Planned vs done, a forecast at the real pace, plan changes and next week's if-then plan (5, 7, 9). |
| Checkpoint | core | Now asks for the answer first, then shows the key, then rates it; weak answers go to review (3). |
| Step checklist | core | Physical record of progress (5). Steps must be things you produce (1). |
| Topic drawer | core | Holds steps, "done when" and resources. Keep "Not here" (out of scope) to stop rabbit holes. |
| Week rhythm | core | The week plan; now shows the time and place per day (4). |
| Streak card | support | Now counts weeks on plan, ignores rest days and one miss, shows how to make up a miss and never blames (8). |
| Roadmap header | support | Lead with this phase and the next step, not the overall % (6). |
| Phase card, Path map, Track switcher | support | Orientation. A clear "you are here" and what is open next. |
| Timeline | support | Needs the forecast line from the weekly review to be honest (7). |
| Goal card | support | Far goal, shown away from Today (6). |
| Progress ring, Stat tile | support | Use for this phase and this week; avoid a lone overall % (5, 6). |
| Activity heatmap | support | A record of effort (5). Don't make it the main motivator. |
| Roadmap board | situational | Plan editing and team roadmaps. Repeats the map for one person. |
| Priority matrix | situational | For the author trimming a plan. A beginner can't judge value; don't show it to them by default. |
| Vote list, Changelog | situational | Shared and community roadmaps. Changelog also shows plan changes after a weekly review. |

## What this changes in the content

- **Steps** (authoring.md): at least one step per topic is retrieval or production
  ("Close the book and write...", "Without notes, solve..."). Rereading is never a step.
- **`recall`** (schema.md): 2–4 questions per core topic, each with a short answer. They feed
  the review queue after the topic is done. The checkpoint can show the same answers.
- **Hours**: add about 25 % to your estimate for a beginner. Say so in `notes.footer`.
- **Intake**: ask when and where they will study (round 2). It becomes `schedule.when`.

## Sources

- Dunlosky et al. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest* 14(1). https://www.psychologicalscience.org/journals/pspi/1529100612453266/
- Karpicke & Roediger (2008). The critical importance of retrieval for learning. *Science* 319. https://pubmed.ncbi.nlm.nih.gov/18276894/
- Soderstrom, Kerr & Bjork (2016). The critical importance of retrieval—and spacing—for learning. *Psychological Science*. https://www.psychologicalscience.org/journals/psychological-science/0956797615617778/
- Cepeda et al. (2008). Spacing effects in learning: a temporal ridgeline of optimal retention. *Psychological Science* 19(11). https://pubmed.ncbi.nlm.nih.gov/19076480/
- Rohrer et al. (2020). A randomized controlled trial of interleaved mathematics practice. *Journal of Educational Psychology* 112. https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice
- Koriat & Bjork (2005). Illusions of competence in monitoring one's knowledge during study. https://newiipdm.haifa.ac.il/wp-content/uploads/2015/05/2005-Koriat-Bjork-JEPLMC-KBA.pdf
- Bjork, Dunlosky & Kornell (2013). Self-regulated learning: beliefs, techniques, and illusions. *Annual Review of Psychology*. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/RBjork_Dunlosky_Kornell_2012.pdf
- Gollwitzer & Sheeran (2006). Implementation intentions and goal achievement: a meta-analysis. https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions
- Kizilcec, Pérez-Sanagustín & Maldonado (2017). Self-regulated learning strategies predict learner behavior and goal attainment in MOOCs; Cho et al. (2024). Which planning tactics predict online course completion? https://www.hks.harvard.edu/centers/cid/publications/which-planning-tactics-predict-online-course-completion
- Harkin et al. (2016). Does monitoring goal progress promote goal attainment? *Psychological Bulletin* 142(2). https://www.apa.org/news/press/releases/2015/10/progress-goals
- Bandura & Schunk (1981). Cultivating competence, self-efficacy, and intrinsic interest through proximal self-motivation. https://core.ac.uk/download/357623113.pdf
- Buehler, Griffin & Ross (1994). Exploring the "planning fallacy". https://bear.warrington.ufl.edu/brenner/mar7588/Papers/buehler-et-al-1994.pdf
- Lally et al. (2010). How are habits formed. https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit
- Silverman & Barasch (2023). On or off track: how (broken) streaks affect consumer decisions. *Journal of Consumer Research* 49(6). https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions
- Dai, Milkman & Riis (2014). The fresh start effect. *Management Science* 60(10). https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf
- Kalyuga (2007). Expertise reversal effect and its implications for learner-tailored instruction. https://www.uky.edu/~gmswan3/EDC608/Kalyuga2007_Article_ExpertiseReversalEffectAndItsI.pdf
- Macnamara, Hambrick & Oswald (2014). Deliberate practice and performance: a meta-analysis. https://pubmed.ncbi.nlm.nih.gov/24986855/
