/** The sessions planned on a day, each with the topic it should work on now. */
import { dayOf } from '../dates';
import { ordered, roadmap, trackOf, type CTopic } from './data';
import { prog, status } from './progress';

export interface Sess {
  lane: string;
  label: string;
  hours: number;
  topic?: CTopic;
  color: string;
}
/** Lanes map to tracks: main and second to the first open main tracks, practice and fundamentals
 * to their own when open, else main; the write lane has no topic. */
export function sessionsFor(day: string): Sess[] {
  const open = (tracks: string[]) => {
    // the earliest phase with open work, then inside it: started, open, anything left
    const all = ordered.filter(
      (t) => t.core && t.kind !== 'checkpoint' && tracks.includes(trackOf(t)) && prog(t) < 1,
    );
    const ts = all.filter((t) => t.phase === all[0]?.phase);
    return ts.find((t) => status(t) === 'doing') ?? ts.find((t) => status(t) === 'todo') ?? ts[0];
  };
  const ids = (kind: string) => roadmap.tracks.filter((t) => t.kind === kind).map((t) => t.id);
  const mainOrder = [...ids('foundation'), ...ids('main')];
  const mainTrack = mainOrder.find((tr) => open([tr]));
  const secondTrack = ids('main').find((tr) => tr !== mainTrack && open([tr]));
  const color = (tr?: string) => roadmap.tracks.find((t) => t.id === tr)?.color ?? 'var(--rm-ink-3)';
  return (roadmap.week[dayOf(day)] ?? []).map((s) => {
    let tr: string | undefined;
    if (s.lane === 'main') tr = mainTrack;
    else if (s.lane === 'second') tr = secondTrack ?? mainTrack;
    else if (s.lane === 'practice') tr = open(ids('practice')) ? ids('practice')[0] : mainTrack;
    else if (s.lane === 'fundamentals') tr = open(ids('fundamentals')) ? ids('fundamentals')[0] : mainTrack;
    if (s.lane === 'write') return { lane: s.lane, label: s.label, hours: s.hours, color: 'var(--rm-ink-3)' };
    return {
      lane: s.lane,
      label: s.label,
      hours: s.hours,
      topic: tr ? open([tr]) : undefined,
      color: color(tr),
    };
  });
}
