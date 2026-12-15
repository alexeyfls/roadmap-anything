/** The sessions planned on a day, each with the topic it should work on now. */
import { dayOf } from '../dates';
import { byId, ordered, quarter, roadmap, trackOf, weekScale, type CTopic } from './data';
import { prog, status } from './progress';

export interface Sess {
  lane: string;
  label: string;
  hours: number;
  topic?: CTopic;
  color: string;
}
/** Hours are the plan's, shorter in a week set to "lighter" (data.ts weekScale).
 * Lanes map to tracks: main and second to the first open main tracks, practice and fundamentals
 * to their own when open, else main; the write lane has no topic. */
export function sessionsFor(day: string): Sess[] {
  const remaining = ordered.filter((t) => t.core && t.kind !== 'checkpoint' && prog(t) < 1);
  const ids = (kind: string) => roadmap.tracks.filter((t) => t.kind === kind).map((t) => t.id);
  // Phase order drives the plan. Column order is purely visual.
  const mainIds = [...ids('foundation'), ...ids('main')];
  const main = remaining.filter((t) => mainIds.includes(trackOf(t)));
  const second = main.filter((t) => trackOf(t) !== trackOf(main[0]));
  const pick = (pool: CTopic[], prefer?: string) => {
    const ready = pool.filter((t) => status(t) !== 'locked');
    const match = (t: CTopic) => t.kind === prefer || (prefer === 'learn' && t.kind === 'study');
    let topic = ready.find((t) => status(t) === 'doing') ?? ready.find(match) ?? ready[0] ?? pool[0];
    // As in the month planner, work through unmet prerequisites across tracks.
    const seen = new Set<string>();
    while (topic && status(topic) === 'locked' && !seen.has(topic.id)) {
      seen.add(topic.id);
      const pre = topic.prerequisites.map((id) => byId.get(id)).find((t) => t && t.core && prog(t) < 1);
      if (!pre) break;
      topic = pre;
    }
    return topic;
  };
  const color = (tr?: string) => roadmap.tracks.find((t) => t.id === tr)?.color ?? 'var(--rm-ink-3)';
  const k = weekScale(day);
  return (roadmap.week[dayOf(day)] ?? []).map((s0) => {
    const s = k === 1 ? s0 : { ...s0, hours: quarter(s0.hours * k) };
    if (s.lane === 'write') return { lane: s.lane, label: s.label, hours: s.hours, color: 'var(--rm-ink-3)' };
    const independent = s.lane === 'practice' || s.lane === 'fundamentals';
    const laneIds = independent ? ids(s.lane) : [];
    const own = remaining.filter((t) => laneIds.includes(trackOf(t)));
    const primary = s.lane === 'second' && second.length ? second : main;
    const phase = primary.filter((t) => t.phase === primary[0]?.phase);
    const topic = pick(own.length ? own : phase.length ? phase : remaining, s.prefer);
    return {
      lane: s.lane,
      label:
        topic && independent && !laneIds.includes(trackOf(topic))
          ? (roadmap.tracks.find((t) => t.id === trackOf(topic))?.name ?? s.label)
          : s.label,
      hours: s.hours,
      topic,
      color: color(topic && trackOf(topic)),
    };
  });
}
