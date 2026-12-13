/** The timeline: each phase bar's progress, real month names from the start date, the today line. */
import { dateOf, daysBetween, today } from '../dates';
import { core, roadmap, startDate } from './data';
import { $, $$ } from './dom';
import { prog } from './progress';

export function paintTimeline() {
  const bars = $$('.rm-gantt__bar');
  const withMonths = roadmap.tracks.flatMap((tr) =>
    roadmap.phases.filter((p) => p.track === tr.id && p.months),
  );
  bars.forEach((b, i) => {
    const p = withMonths[i];
    if (!p) return;
    const ts = core.filter((t) => t.phase === p.id),
      tot = ts.reduce((s, t) => s + t.hours, 0);
    b.style.setProperty(
      '--_v',
      String(tot ? Math.round((ts.reduce((s, t) => s + t.hours * prog(t), 0) / tot) * 100) : 0),
    );
  });
  const start = startDate();
  const months = $$('.rm-gantt__month');
  const todayLine = $('.rm-gantt__today');
  if (!start) {
    months.forEach((m, i) => (m.textContent = `M${i + 1}`));
    if (todayLine) todayLine.hidden = true;
    return;
  }
  months.forEach((m, i) => {
    const d = dateOf(start);
    d.setMonth(d.getMonth() + i);
    m.textContent =
      d.getMonth() === 0 ? String(d.getFullYear()) : d.toLocaleDateString('en', { month: 'short' });
  });
  if (todayLine) {
    const at = 1 + daysBetween(start, today()) / 30.44;
    todayLine.hidden = at < 1 || at > roadmap.months + 1;
    todayLine.style.left = `${((at - 1) / roadmap.months) * 100}%`;
  }
}
