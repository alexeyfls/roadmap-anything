/** The streak card: weeks on plan in a row, the best run, and this week's days. */
import { DAYS } from '../roadmap';
import { addDays, dayOf, today } from '../dates';
import { activity, breakOn, studyDays } from './data';
import { $, $$, glyph } from './dom';

export function paintStreak() {
  const card = $('.rm-streak');
  if (!card) return;
  const a = activity(),
    day = today(),
    ti = DAYS.indexOf(dayOf(day)),
    monday = addDays(day, -ti);
  const onPlan = (ws: string) =>
    DAYS.filter((d, i) => studyDays.includes(d) && (a[addDays(ws, i)] ?? 0) > 0).length >=
    studyDays.length - 1;
  // A week whose study days all fall in a planned break neither counts nor breaks the run.
  const offWeek = (ws: string) => DAYS.every((d, i) => !studyDays.includes(d) || !!breakOn(addDays(ws, i)));
  const any = Object.values(a).some((v) => v > 0);
  let current = 0;
  if (any)
    for (let w = 1; w < 104; w++) {
      const ws = addDays(monday, -7 * w);
      if (offWeek(ws)) continue;
      if (onPlan(ws)) current++;
      else break;
    }
  let best = 0,
    run = 0;
  if (any)
    for (let w = 104; w >= 1; w--) {
      const ws = addDays(monday, -7 * w);
      if (offWeek(ws)) continue;
      run = onPlan(ws) ? run + 1 : 0;
      best = Math.max(best, run);
    }
  best = Math.max(best, current);
  const kept = DAYS.slice(0, ti + 1).filter(
    (d, i) => studyDays.includes(d) && (a[addDays(monday, i)] ?? 0) > 0,
  ).length;
  const needed = Math.max(1, studyDays.length - 1),
    left = Math.max(0, needed - kept);
  const noun = (n: number) => `week${n === 1 ? '' : 's'}`;
  card.toggleAttribute('data-lit', current > 0);
  const num = $('.rm-streak__num', card)!;
  num.firstChild!.nodeValue = String(current);
  num.querySelector('span')!.textContent = ` ${noun(current)} on plan`;
  $('.rm-streak__top .rm-muted', card)!.textContent =
    current === 0 && kept === 0
      ? 'A new run starts with this week.'
      : left === 0
        ? 'This week is on plan already.'
        : `${left} more session${left === 1 ? '' : 's'} keeps this week on plan.`;
  $$('.rm-streak__week li', card).forEach((li, i) => {
    const d = DAYS[i],
      iso = addDays(monday, i);
    const s =
      i > ti
        ? 'future'
        : (a[iso] ?? 0) > 0
          ? 'done'
          : i === ti
            ? 'today'
            : studyDays.includes(d) && !breakOn(iso)
              ? 'missed'
              : 'rest';
    li.dataset.s = s;
    li.querySelector('.rm-streak__dot')!.innerHTML = s === 'done' ? glyph('check') : '';
    li.querySelector('.rm-sr')!.textContent = s;
  });
  $('.rm-streak__goal .rm-bar', card)?.style.setProperty(
    '--_v',
    String(Math.min(100, (kept / needed) * 100)),
  );
  const g = $('.rm-streak__goal .rm-num', card);
  if (g) g.textContent = `${Math.min(kept, needed)}/${needed} sessions`;
  const b = $('.rm-streak__foot span', card);
  if (b?.lastChild) b.lastChild.nodeValue = ` Best ${best} ${noun(best)}`;
}
