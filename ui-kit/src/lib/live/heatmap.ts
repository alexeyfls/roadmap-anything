/** The activity heatmap: hours per day, ending this week. */
import { DAYS } from '../roadmap';
import { addDays, dateOf, dayOf, today } from '../dates';
import { activity } from './data';
import { $, $$ } from './dom';

export function paintHeat() {
  const card = $('.rm-heat');
  if (!card) return;
  const a = activity(),
    day = today();
  const cells = $$('.rm-heat__grid i', card),
    weeks = cells.length / 7;
  const start = addDays(day, -DAYS.indexOf(dayOf(day)) - (weeks - 1) * 7);
  let total = 0,
    active = 0;
  cells.forEach((c, i) => {
    const iso = addDays(start, i),
      v = a[iso] ?? 0;
    const lvl = [0.01, 1, 2, 3].reduce((l, th, k) => (v >= th ? k + 1 : l), 0);
    c.dataset.l = String(lvl);
    c.toggleAttribute('data-future', iso > day);
    c.title = `${iso}: ${v} h`;
    if (iso <= day) {
      total += v;
      if (v > 0) active++;
    }
  });
  $$('.rm-heat__months span', card).forEach((s, w) => {
    const d = dateOf(addDays(start, w * 7));
    s.textContent = d.getDate() <= 7 ? d.toLocaleDateString('en', { month: 'short' }) : '';
  });
  $('.rm-heat__head p', card)!.textContent = `${Math.round(total)} h over ${active} days`;
  $('.rm-heat__grid', card)!.setAttribute(
    'aria-label',
    `${Math.round(total)} h studied on ${active} of the last ${weeks * 7} days`,
  );
}
