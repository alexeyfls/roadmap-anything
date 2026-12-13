/** The session wrap-up: prefilled with today's (or tomorrow's) first session. */
import { addDays, today } from '../dates';
import { ordered, roadmap } from './data';
import { $ } from './dom';
import { prog, stepsDone } from './progress';
import { sessionsFor } from './sessions';

export function paintWrap() {
  const form = $<HTMLFormElement>('form[data-rm-wrap]');
  if (!form) return;
  const day = today();
  form.dataset.date = day;
  const s = sessionsFor(day).find((x) => x.topic) ?? sessionsFor(addDays(day, 1)).find((x) => x.topic);
  const t = s?.topic ?? ordered.find((x) => prog(x) < 1);
  if (!t) return;
  form.dataset.topic = t.id;
  form.style.setProperty('--_c', s?.color ?? roadmap.laneColor.main);
  $('h3', form)!.textContent = t.title;
  $<HTMLInputElement>('input[name=hours]', form)!.value = String(s?.hours ?? 1);
  $<HTMLInputElement>('input[name=next]', form)!.value = t.steps[stepsDone(t) + 1] ?? '';
  $('[data-tip] [data-rm-open-topic]', form)?.setAttribute('data-rm-open-topic', t.id);
}
