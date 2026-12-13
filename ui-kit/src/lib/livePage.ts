/**
 * A live roadmap page: maps any roadmap JSON to kit widget props for the first paint (no progress
 * yet), plus the compact data the client layer (`live.ts`) needs to repaint every widget from the
 * progress saved in the browser. demo.ts maps a fixed demo state; this maps a person's real page.
 */
import {
  DAYS,
  hoursOf,
  isCore,
  overall,
  phaseStats,
  storageKey,
  trackColor,
  goalReadiness,
  type Day,
  type Progress,
  type Roadmap,
  type Session,
  type Topic,
} from './roadmap';
import { today } from './dates';
import type { Item } from './layout';
import type { Section } from '../components/layout/RoadmapLayout.astro';

const EMPTY: Progress = { steps: {} };

/** Topics without steps get one, so the drawer can still mark them done. */
const withSteps = (t: Topic): Topic =>
  t.steps?.length
    ? t
    : { ...t, steps: [t.doneWhen ? 'Meet the “Done when” check below.' : 'Finish this topic.'] };

export function livePage(raw: Roadmap) {
  const week = raw.schedule.week ?? {};
  const hoursPerDay =
    raw.schedule.hoursPerDay ??
    Object.fromEntries(DAYS.map((d) => [d, (week[d] ?? []).reduce((s, x) => s + x.hours, 0)]));
  const rm: Roadmap = {
    ...raw,
    topics: raw.topics.map(withSteps),
    schedule: { ...raw.schedule, hoursPerDay },
  };
  const key = storageKey(rm);
  const color = (trackId: string) => trackColor(rm, trackId);
  const phaseOf = (id: string) => rm.phases.find((p) => p.id === id)!;
  const stats = overall(rm, EMPTY);
  const mains = rm.tracks.filter((t) => t.kind === 'main');

  const laneColor: Record<string, string> = {
    main: color(mains[0]?.id ?? ''),
    second: color(mains[1]?.id ?? ''),
    practice: 'var(--rm-track-practice)',
    fundamentals: 'var(--rm-track-fundamentals)',
    write: 'var(--rm-ink-3)',
  };
  const laneName = (s: Session) => rm.schedule.laneNames?.[s.lane] ?? s.label ?? s.lane;
  const weekBlocks = Object.fromEntries(
    DAYS.map((d) => [
      d,
      (week[d] ?? []).map((s) => ({
        lane: s.lane,
        hours: s.hours,
        label: laneName(s),
        color: laneColor[s.lane],
      })),
    ]),
  ) as Record<Day, { lane: string; hours: number; label: string; color?: string }[]>;

  const nodes = rm.topics.map((t) => ({
    id: t.id,
    title: t.title,
    kind: t.kind,
    hours: t.hours,
    status: 'todo' as const,
    color: color(phaseOf(t.phase).track),
    group: t.phase,
  }));
  const edges: [string, string][] = rm.topics.flatMap((t) =>
    (t.prerequisites ?? []).map((p) => [p, t.id] as [string, string]),
  );
  // A checkpoint follows the last topics of its phase.
  rm.topics
    .filter((t) => t.kind === 'checkpoint')
    .forEach((cp) => {
      const own = rm.topics.filter((q) => q.phase === cp.phase && q.id !== cp.id);
      own
        .filter((q) => !own.some((o) => o.prerequisites?.includes(q.id)))
        .forEach((q) => edges.push([q.id, cp.id]));
    });
  const map = {
    nodes,
    edges,
    lanes: rm.tracks.map((t) => ({ id: t.id, name: t.short ?? t.name, color: color(t.id) })),
    groups: rm.phases.map((p) => ({ id: p.id, lane: p.track, label: p.id, title: p.title })),
  };

  const header: Item = {
    widget: 'roadmap-header',
    props: {
      eyebrow: 'Learning roadmap',
      title: rm.title,
      lead: rm.learner?.background
        ? `${rm.learner.background} ${rm.tracks.length} tracks, ${rm.phases.length} phases, ${stats.weekly} hours a week.`
        : undefined,
      pct: 0,
      stats: [
        { label: 'Core hours', value: `0 / ${stats.total}` },
        { label: 'Per week', value: `${stats.weekly} h` },
        { label: 'Plan length', value: `${stats.months} months` },
      ],
    },
  };

  const firstTopic = rm.topics.find((t) => t.kind !== 'checkpoint')!;
  const studyDays = DAYS.filter((d) => (hoursPerDay[d] ?? 0) > 0);
  const quizPhases = rm.phases.filter((p) => p.definitionOfDone?.length);

  const timeline = {
    months: stats.months,
    monthLabel: (m: number) => `M${m}`,
    today: 1,
    rows: rm.tracks.map((t) => ({
      id: t.id,
      name: t.short ?? t.name,
      color: color(t.id),
      bars: rm.phases
        .filter((p) => p.track === t.id && p.months)
        .map((p) => ({
          id: p.id,
          label: p.id,
          title: p.title,
          from: p.months![0],
          to: p.months![1],
          pct: 0,
        })),
    })),
    milestones: (rm.milestones ?? []).map((m) => ({
      label: m.label,
      at: Math.max(...m.afterPhases.map((id) => phaseOf(id).months?.[1] ?? 0)),
    })),
  };
  const goals = (rm.goals ?? []).map((g) => ({
    title: g.title,
    subtitle: g.subtitle,
    tag: g.tag,
    why: g.why,
    meta: g.meta,
    href: g.url,
    requirements: goalReadiness(rm, g, EMPTY).map((r) => ({ label: r.label, pct: 0, topics: r.topics })),
  }));

  const weeklyReview = {
    weekLabel: 'last week',
    planned: stats.weekly,
    done: 0,
    sessions: { planned: studyDays.length, kept: 0 },
    forecast: { planned: '…', atPace: '…', pace: 0, weeks: 4 },
    when: rm.schedule.when,
    days: studyDays,
    storageKey: key,
  };

  /**
   * Four views, by how often they are opened (references/learning-science.md: the loop first, the
   * far view behind it). Section ids never equal a view id, so a #view link never scrolls.
   * Two Today sections show only when due (live.ts sets data-due): the weekly review, which is
   * moved here from Plan on the first study day of a week, and the phase checkpoint.
   */
  const views: { id: string; label: string; header?: Item; sections: Section[] }[] = [
    {
      id: 'today',
      label: 'Today',
      header,
      sections: [
        {
          id: 'due-review',
          title: 'Start the week',
          lead: 'Five minutes before the first session: how last week went, and the plan for this one.',
          items: [{ widget: 'weekly-review', slot: 'review-today', sizes: ['full'] }],
        },
        {
          id: 'sessions',
          title: 'Today',
          items: [
            {
              widget: 'today-panel',
              props: { dateLabel: 'Today', sessions: [], restMessage: 'Loading today’s sessions…' },
            },
            {
              widget: 'streak-card',
              props: {
                current: 0,
                best: 0,
                week: DAYS.map(() => 'future'),
                thisWeek: { kept: 0, needed: Math.max(1, studyDays.length - 1) },
              },
            },
            {
              widget: 'session-wrap',
              props: {
                topic: firstTopic.title,
                topicId: firstTopic.id,
                hours: 1,
                storageKey: key,
                color: laneColor.main,
              },
            },
          ],
        },
        {
          id: 'due-check',
          title: 'Checkpoint',
          lead: 'Every topic of this phase is done. Answer its questions from memory before the next phase.',
          items: [{ widget: 'checkpoint-quiz', slot: 'check-today', sizes: ['full'] }],
        },
      ],
    },
    {
      id: 'map',
      label: 'Roadmap',
      sections: [
        {
          id: 'lanes',
          title: 'Roadmap',
          lead: 'Every track as a lane, every phase as a card. Hover a phase to see what it waits on; open a topic for its steps, or a phase’s checkpoint.',
          items: [{ widget: 'path-map', slot: 'map', sizes: ['full'] }],
        },
      ],
    },
    {
      id: 'plan',
      label: 'Plan',
      sections: [
        {
          id: 'plan-week',
          title: 'This week',
          items: [
            { widget: 'weekly-review', slot: 'review-plan', sizes: ['half'] },
            {
              widget: 'week-rhythm',
              props: {
                week: weekBlocks,
                note: rm.schedule.writeUp ? `Sunday write-up: ${rm.schedule.writeUp.title}.` : undefined,
                when: rm.schedule.when,
              },
            },
          ],
        },
        {
          id: 'plan-schedule',
          title: 'Schedule',
          lead: rm.notes?.schedule
            ? 'Bars fill as you finish topics. Set “Started on” at the top to see real months and the today line.'
            : undefined,
          items: [
            { widget: 'timeline', props: timeline },
            {
              widget: 'activity-heatmap',
              props: {
                activity: {},
                end: today(),
                weeks: 52,
                title: 'Study activity',
              },
            },
          ],
        },
      ],
    },
    ...(goals.length
      ? [
          {
            id: 'goals',
            label: 'Goals',
            sections: [
              {
                id: 'goal-cards',
                title: 'Goals',
                lead: rm.notes?.goals,
                items: [{ widget: 'goal-card', items: goals }],
              },
            ],
          },
        ]
      : []),
  ];

  /** Props of the one TopicDrawer that holds every topic. */
  const drawer = {
    storageKey: key,
    topics: rm.topics.map((t) => ({
      ...t,
      phaseLabel: t.phase,
      color: color(phaseOf(t.phase).track),
      stepsDone: 0,
    })),
  };

  /** What the client needs to repaint (kept small: no prose but titles and steps). */
  const client = {
    key,
    title: rm.title,
    months: stats.months,
    tracks: rm.tracks.map((t) => ({ id: t.id, kind: t.kind, color: color(t.id) })),
    phases: rm.phases.map((p) => ({
      id: p.id,
      track: p.track,
      title: p.title,
      months: p.months,
      advanced: !!p.advanced,
    })),
    topics: rm.topics.map((t) => ({
      id: t.id,
      phase: t.phase,
      kind: t.kind,
      title: t.title,
      hours: hoursOf(t),
      core: isCore(t, rm),
      prerequisites: t.prerequisites ?? [],
      steps: t.steps!,
    })),
    goals: (rm.goals ?? []).map((g) => (g.requirements ?? []).map((r) => r.topics)),
    week: Object.fromEntries(
      DAYS.map((d) => [
        d,
        (week[d] ?? []).map((s) => ({ lane: s.lane, hours: s.hours, label: laneName(s) })),
      ]),
    ),
    hoursPerDay,
    laneColor,
    when: rm.schedule.when ?? {},
    writeUp: rm.schedule.writeUp?.title,
    quizzes: quizPhases.map((p) => ({ id: p.id, questions: p.definitionOfDone!.length })),
    studyDays,
    startDate: rm.schedule.startDate ?? '',
    breaks: rm.schedule.breaks ?? [],
  };

  return {
    rm,
    key,
    views,
    weeklyReview,
    drawer,
    map,
    client,
    quizPhases,
    phaseStats: (id: string) => phaseStats(rm, id, EMPTY),
  };
}

/** The data `live.ts` reads from the page (#lv-data). */
export type ClientData = ReturnType<typeof livePage>['client'];
