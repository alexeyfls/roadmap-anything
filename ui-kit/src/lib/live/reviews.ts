/**
 * Reviews on the live page (references/learning-science.md, principles 1–2). A finished topic's
 * recall cards enter the review schedule (`<key>:review`, the ReviewQueue's own) the day after
 * this device first sees the topic done; the queue takes them from there on growing gaps. This
 * module also counts what is due for the Today panel and shows the Reviews section when it is.
 */
import { addDays, today } from '../dates';
import { load, save } from '../store';
import { KEY, roadmap } from './data';
import { $ } from './dom';
import { prog } from './progress';

type Sched = Record<string, { step: number; due: string }>;
/** Cards per sitting: ReviewQueue's `limit` default. */
const LIMIT = 12;

/** The ids of every topic's cards, as livePage.ts gives them to the ReviewQueue. */
const cardIds = (t: (typeof roadmap.topics)[number]) =>
  Array.from({ length: t.recall }, (_, i) => `${t.id}:${i}`);
const known = new Set(roadmap.topics.flatMap(cardIds));

/** Puts the cards of newly finished topics in the schedule, due tomorrow. Saves only on a change. */
function seed(sched: Sched) {
  const due = addDays(today(), 1);
  let changed = false;
  for (const t of roadmap.topics) {
    if (!t.recall || prog(t) < 1) continue;
    for (const id of cardIds(t))
      if (!sched[id]) {
        sched[id] = { step: 0, due };
        changed = true;
      }
  }
  if (changed) save(`${KEY}:review`, sched);
}

/** Cards due today (as many as one sitting takes): topic cards and weak checkpoint answers. */
function dueReviews(sched: Sched) {
  const extra = load<{ id: string; due: string }[]>(`${KEY}:review-extra`, []);
  const day = today();
  const ids = new Set([...known, ...extra.map((e) => e.id)]);
  const n =
    Object.entries(sched).filter(([id, s]) => ids.has(id) && s.due <= day).length +
    extra.filter((e) => !sched[e.id] && e.due <= day).length;
  return Math.min(LIMIT, n);
}

/** Set once a card is rated, so the section stays to show "Reviews done" when the last one goes. */
let reviewed = false;
document.addEventListener('rm:reviewed', () => (reviewed = true));

export function paintReviews() {
  const sched = load<Sched>(`${KEY}:review`, {});
  seed(sched);
  const due = dueReviews(sched);
  $('#due-reviews')?.toggleAttribute('data-due', reviewed || due > 0);
  return due;
}
