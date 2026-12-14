/** Today: the day's sessions with the next step of each, or why nothing is planned. */
import { fmtHours as fmtH } from '../scope';
import { dateOf, dayOf, longDate, today } from '../dates';
import { breakOn, roadmap, startDate, weekScale } from './data';
import { $, $$, esc, glyph } from './dom';
import { stepsDone } from './progress';
import { sessionsFor } from './sessions';
import { dueReviews } from './reviews';

export function paintToday() {
  const card = $('.rm-today');
  if (!card) return;
  const day = today();
  const ss = sessionsFor(day);
  $('h3', card)!.textContent = dateOf(day).toLocaleDateString('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const total = ss.reduce((s, x) => s + x.hours, 0);
  const head = $('.rm-today__head', card)!;
  head.querySelector(':scope > .rm-badge')?.remove();
  if (total)
    head.insertAdjacentHTML(
      'beforeend',
      `<span class="rm-badge" data-tone="accent">${glyph('clock')} ${fmtH(total)}</span>`,
    );
  $$('.rm-today__list, :scope > .rm-muted, [data-rm-start], .rm-today__plan', card).forEach((e) =>
    e.remove(),
  );
  const br = breakOn(day),
    start = startDate();
  if (br || (start && day < start)) {
    head.querySelector(':scope > .rm-badge')?.remove();
    const msg = br
      ? `${br.label ? esc(br.label) : 'A planned break'}: nothing is planned until ${longDate(br.to)}. The schedule already counts this time.`
      : `Your plan starts on ${longDate(start)}. Nothing is planned before then.`;
    card.insertAdjacentHTML('beforeend', `<p class="rm-muted">${msg}</p>`);
    return;
  }
  // Reviews come first, on rest days too: they take minutes and keep the gaps on time.
  const due = dueReviews();
  const review = due
    ? '<li class="rm-today__item" data-kind="review" style="--_c:var(--rm-ink-2)">' +
      `<span class="rm-today__lane">Review · about ${Math.max(2, Math.round(due * 1.5))} min</span>` +
      `<a class="rm-today__topic" href="#due-reviews">${due} card${due === 1 ? '' : 's'} due from finished topics</a>` +
      '<p class="rm-today__step">Answer from memory first, then check.</p></li>'
    : '';
  const startReviews = `<a class="rm-btn" data-rm-foot data-variant="primary" data-rm-start href="#due-reviews">${glyph('play')} Start with the reviews</a>`;
  if (!ss.length) {
    card.insertAdjacentHTML(
      'beforeend',
      review
        ? `<ol class="rm-today__list">${review}</ol>${startReviews}`
        : '<p class="rm-muted">Rest day. Nothing is planned today.</p>',
    );
    return;
  }
  const plan = [
    roadmap.when[dayOf(day)],
    weekScale(day) < 1 && 'A lighter week, as you chose in the weekly review: sessions are shorter.',
  ].filter(Boolean) as string[];
  head.insertAdjacentHTML('afterend', plan.map((t) => `<p class="rm-today__plan">${esc(t)}</p>`).join(''));
  const items = ss
    .map((s) => {
      const t = s.topic;
      if (!t)
        return `<li class="rm-today__item" style="--_c:${s.color}"><span class="rm-today__lane">${esc(s.label)} · ${fmtH(s.hours)}</span><span class="rm-today__topic">${esc(s.lane === 'write' && roadmap.writeUp ? roadmap.writeUp : 'Nothing open in this lane')}</span></li>`;
      const n = stepsDone(t);
      const step = t.steps[n];
      return (
        `<li class="rm-today__item" style="--_c:${s.color}"><span class="rm-today__lane">${esc(s.label)} · ${fmtH(s.hours)}</span>` +
        `<button class="rm-today__topic" type="button" data-rm-open-topic="${t.id}">${esc(t.title)}</button>` +
        (step
          ? `<p class="rm-today__step"><span class="rm-today__count rm-num">Step ${n + 1}/${t.steps.length}</span>${esc(step)}</p>`
          : '') +
        '</li>'
      );
    })
    .join('');
  card.insertAdjacentHTML('beforeend', `<ol class="rm-today__list">${review}${items}</ol>`);
  const first = ss.find((s) => s.topic)?.topic;
  if (due) card.insertAdjacentHTML('beforeend', startReviews);
  else if (first)
    card.insertAdjacentHTML(
      'beforeend',
      `<button type="button" class="rm-btn" data-rm-foot data-variant="primary" data-rm-start data-rm-open-topic="${first.id}">${glyph('play')} Start the first session</button>`,
    );
}
