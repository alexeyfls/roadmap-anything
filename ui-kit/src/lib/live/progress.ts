/** Progress from the ticked steps in localStorage: per topic, its status, and the core totals. */
import { load } from '../store';
import { KEY, byId, core, roadmap, type CTopic } from './data';

export type Status = 'done' | 'doing' | 'todo' | 'locked';

let done = new Map<string, number>();
/** Re-reads every topic's ticked steps; call before a repaint. */
export const loadSteps = () => {
  done = new Map(
    roadmap.topics.map((t) => [t.id, load<boolean[]>(`${KEY}:steps:${t.id}`, []).filter(Boolean).length]),
  );
};
export const stepsDone = (t: CTopic) => done.get(t.id) ?? 0;
/** Share of a topic's steps ticked, 0–1. */
export const prog = (t: CTopic) => Math.min(1, stepsDone(t) / Math.max(1, t.steps.length));

export const status = (t: CTopic): Status => {
  const v = prog(t);
  if (v >= 1) return 'done';
  if (v > 0) return 'doing';
  // A checkpoint opens when the rest of its phase is done.
  if (
    t.kind === 'checkpoint' &&
    roadmap.topics.some((q) => q.phase === t.phase && q.id !== t.id && q.kind !== 'checkpoint' && prog(q) < 1)
  )
    return 'locked';
  return t.prerequisites.some((id) => byId.has(id) && prog(byId.get(id)!) < 1) ? 'locked' : 'todo';
};

/** Core hours: planned, done (steps pro rata) and the share done in %. */
export const totals = () => {
  const total = core.reduce((s, t) => s + t.hours, 0),
    dn = core.reduce((s, t) => s + t.hours * prog(t), 0);
  return { total, done: dn, pct: total ? Math.round((dn / total) * 100) : 0 };
};
