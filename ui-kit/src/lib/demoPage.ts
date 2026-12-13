/**
 * Demo props for every widget, as layout items, plus the example page's sections.
 * The preview page and the layout lab both build from these, so any selection can be tried.
 */
import * as D from './demo';
import type { Item } from './layout';
import type { Section } from '../components/layout/RoadmapLayout.astro';

const current = D.phaseCards.find((p) => p.pct > 0 && p.pct < 100) ?? D.phaseCards[0];
const g1Topics = D.rm.topics.filter((t) => t.phase === 'G1');

export const header: Item = {
  widget: 'roadmap-header',
  props: {
    eyebrow: 'Learning roadmap',
    title: D.rm.title,
    lead: `Now: ${current.label}, ${current.title} (${current.pct} % done). Three tracks, 7 hours a week, to the December exam.`,
    pct: D.stats.pct,
    stats: D.headerStats,
    actions: [
      { label: 'Continue today', href: '#today', primary: true },
      { label: 'Plan the week', href: '#week' },
    ],
  },
};

/** One demo item per widget id (collections carry `items`). */
export const demo: Record<string, Item> = {
  'stat-tile': {
    widget: 'stat-tile',
    items: [
      { label: 'This week', value: '6.5', unit: 'h', delta: '+1.5 h vs last week', trend: 'up' },
      { label: 'Topics done', value: `${D.stats.doneTopics}`, unit: `/ ${D.stats.topics}`, tone: 'done' },
      { label: 'Reviews due', value: `${D.reviewsDue}`, tone: 'doing' },
      { label: 'Exam in', value: '41', unit: 'weeks', tone: 'ink' },
    ],
  },
  'progress-ring': {
    widget: 'progress-ring',
    items: D.tabs.map((t) => ({ value: t.pct, label: t.label, color: t.color, size: 96, thickness: 8 })),
  },
  'today-panel': {
    widget: 'today-panel',
    props: {
      dateLabel: 'Saturday, 12 December',
      sessions: D.todaySessions,
      plan: D.todayPlan,
      reviews: { count: D.reviewsDue, href: '#today' },
      resume: D.resumeNote,
    },
  },
  'path-map': {
    widget: 'path-map',
    props: {
      label: D.g1.label,
      title: D.g1.title,
      nodes: D.pathNodes('G1'),
      color: D.color('core'),
      amplitude: 52,
    },
  },
  'phase-card': {
    widget: 'phase-card',
    items: D.phaseCards.filter((p) => p.track === 'core' || p.track === 'ear'),
  },
  'topic-card': { widget: 'topic-card', items: g1Topics.map((t) => D.topicProps(t.id)) },
  'step-checklist': {
    widget: 'step-checklist',
    props: {
      topicId: 'lab-g1b',
      steps: D.rm.topics.find((t) => t.id === 'g1b')!.steps!,
      done: 2,
      doneWhen: D.rm.topics.find((t) => t.id === 'g1b')!.doneWhen,
    },
  },
  'roadmap-board': { widget: 'roadmap-board', props: { columns: D.boardColumns } },
  timeline: {
    widget: 'timeline',
    props: {
      rows: D.timeline.rows,
      months: D.timeline.months,
      today: D.timeline.today,
      milestones: D.timeline.milestones,
      monthLabel: D.timeline.monthLabel,
    },
  },
  'week-rhythm': {
    widget: 'week-rhythm',
    props: { week: D.week, today: D.TODAY_DOW, note: D.rm.schedule.note, when: D.rm.schedule.when },
  },
  'activity-heatmap': {
    widget: 'activity-heatmap',
    props: { activity: D.progress.activity!, end: D.TODAY, weeks: 16, title: 'Study activity' },
  },
  'streak-card': {
    widget: 'streak-card',
    props: {
      current: D.weeksStreak.current,
      best: D.weeksStreak.best,
      week: D.streak.week,
      thisWeek: D.weeksStreak.thisWeek,
    },
  },
  'goal-card': {
    widget: 'goal-card',
    items: D.goals.map((g) => ({
      title: g.title,
      subtitle: g.subtitle,
      tag: g.tag,
      why: g.why,
      requirements: g.requirements,
    })),
  },
  'priority-matrix': { widget: 'priority-matrix', props: { items: D.matrixItems } },
  'vote-list': {
    widget: 'vote-list',
    props: {
      title: 'What should the study group cover next?',
      ideas: [
        {
          id: 'keigo',
          title: 'Polite speech (keigo) basics',
          votes: 23,
          status: 'Planned',
          tone: 'accent',
          comments: 6,
        },
        {
          id: 'anime',
          title: 'Listening with slice-of-life anime',
          votes: 31,
          status: 'Under review',
          tone: 'doing',
          comments: 12,
        },
        { id: 'pitch', title: 'Pitch accent drills', votes: 9, comments: 2 },
      ],
    },
  },
  changelog: {
    widget: 'changelog',
    props: {
      title: 'Plan changes',
      entries: [
        {
          date: '2026-12-06',
          type: 'done',
          title: 'Finished First sentences part 1',
          body: 'The reading topic is open now.',
        },
        {
          date: '2026-11-22',
          type: 'changed',
          title: 'Weekly hours from 6 to 7',
          items: ['Saturday block grows to 2.5 h'],
        },
      ],
    },
  },
  'checkpoint-quiz': {
    widget: 'checkpoint-quiz',
    props: {
      phaseId: 'lab-G1',
      title: `${D.g1.label}: ${D.g1.title}`,
      questions: D.g1.definitionOfDone!,
      storageKey: D.rm.key,
    },
  },
  'review-queue': {
    widget: 'review-queue',
    props: { items: D.reviewItems, today: D.TODAY, storageKey: D.rm.key },
  },
  'session-wrap': { widget: 'session-wrap', props: { ...D.wrap, date: D.TODAY, storageKey: D.rm.key } },
  'weekly-review': { widget: 'weekly-review', props: { ...D.weeklyReview, storageKey: D.rm.key } },
};

export const drawer: Item = {
  widget: 'topic-drawer',
  props: { topics: D.drawerTopics, storageKey: D.rm.key },
};

/** The example page, in the order of pageRecipe. */
export const sections: Section[] = [
  {
    id: 'today',
    title: 'Today',
    items: [demo['today-panel'], demo['review-queue'], demo['streak-card'], demo['session-wrap']],
  },
  { id: 'week', title: 'This week', items: [demo['weekly-review'], demo['week-rhythm']] },
  { id: 'tracks', title: 'Tracks', items: [{ widget: 'track-switcher', slot: 'tracks' }] },
  { id: 'check', title: 'Checkpoint', items: [demo['checkpoint-quiz']] },
  {
    id: 'schedule',
    title: 'Schedule and goals',
    items: [demo.timeline, demo['goal-card'], demo['activity-heatmap']],
  },
];
