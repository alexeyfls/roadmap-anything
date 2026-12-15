/** Progress from the ticked steps in localStorage: per topic, its status, and the core totals. */
import type { Status } from '../roadmap';
import { load } from '../store';
import { KEY, byId, core, phaseTopics, roadmap, type CTopic } from './data';

const done = new Map<string, number>();
export function readSteps(id: string) {
  done.set(id, load<boolean[]>(`${KEY}:steps:${id}`, []).filter(Boolean).length);
}
for (const topic of roadmap.topics) readSteps(topic.id);
export const stepsDone = (t: CTopic) => done.get(t.id) ?? 0;
/** Share of a topic's steps ticked, 0–1. */
export const prog = (t: CTopic) => Math.min(1, stepsDone(t) / Math.max(1, t.steps.length));

export const status = (t: CTopic): Status => {
  const v = prog(t);
  if (v >= 1) return 'done';
  if (v > 0) return 'doing';
  // A checkpoint opens when the rest of its phase is done.
  if (t.kind === 'checkpoint' && phaseTopics(t.phase).some((q) => q.kind !== 'checkpoint' && prog(q) < 1))
    return 'locked';
  return t.prerequisites.some((id) => byId.has(id) && prog(byId.get(id)!) < 1) ? 'locked' : 'todo';
};

/** Core hours: planned, done (steps pro rata) and the share done in %. */
export const totals = (topics = core) => {
  const total = topics.reduce((s, t) => s + t.hours, 0),
    dn = topics.reduce((s, t) => s + t.hours * prog(t), 0);
  return { total, done: dn, pct: total ? Math.round((dn / total) * 100) : 0 };
};
