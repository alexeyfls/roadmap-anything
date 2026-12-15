/** The lane map (PathMap layout="lanes"): each topic's status and glyph, phase cards and lane counts. */
import { fmtHours as fmtH } from '../scope';
import { byId, ordered, roadmap } from './data';
import { $, $$, glyph } from './dom';
import { status } from './progress';

export function paintLanes() {
  const root = $('.rm-lanes');
  if (!root) return;
  const first = ordered.find((t) => status(t) === 'doing') ?? ordered.find((t) => status(t) === 'todo');
  $$<HTMLButtonElement>('.rm-lanes__row', root).forEach((row) => {
    const t = byId.get(row.dataset.topic!)!;
    const st = status(t);
    row.dataset.status = st;
    const g =
      st === 'done'
        ? 'check'
        : st === 'locked'
          ? 'lock'
          : t.kind === 'checkpoint'
            ? 'trophy'
            : st === 'doing'
              ? 'half'
              : 'circle';
    row.querySelector('.rm-lanes__glyph')!.innerHTML = glyph(g);
    row.setAttribute('aria-label', `${t.title}, ${st}${t.hours ? `, ${t.hours} hours` : ''}`);
    row.querySelector('.rm-lanes__start, .rm-lanes__hours')?.remove();
    const here = first?.id === t.id;
    row.toggleAttribute('data-current', here);
    if (here)
      row.insertAdjacentHTML(
        'beforeend',
        `<b class="rm-lanes__start">${st === 'doing' ? 'Continue' : 'Start'}</b>`,
      );
    else if (t.hours && t.kind !== 'checkpoint')
      row.insertAdjacentHTML('beforeend', `<span class="rm-lanes__hours rm-mono">${t.hours}h</span>`);
  });
  const phaseDone = new Map<string, boolean>();
  $$('.rm-lanes__card', root).forEach((card) => {
    const ts = roadmap.topics.filter((t) => t.phase === card.dataset.group);
    const n = ts.filter((t) => status(t) === 'done').length;
    const hrs = ts.reduce((s, t) => s + (t.kind === 'checkpoint' ? 0 : t.hours), 0);
    phaseDone.set(card.dataset.group!, n === ts.length);
    card.dataset.state =
      n === ts.length ? 'done' : ts.every((t) => status(t) === 'locked') ? 'locked' : 'open';
    const meta = $$('.rm-lanes__meta span', card)[0];
    if (meta) meta.textContent = `${n}/${ts.length}${hrs ? ` · ${fmtH(hrs)}` : ''}`;
    $('.rm-lanes__bar', card)?.style.setProperty('--_p', String(ts.length ? n / ts.length : 0));
    const title = $('h4', card)?.textContent ?? '';
    card.setAttribute('aria-label', `${card.dataset.group}: ${title}, ${n} of ${ts.length} done`);
  });
  $$('.rm-lanes__lane', root).forEach((lane, i) => {
    const ids = $$('.rm-lanes__row', lane).map((r) => r.dataset.topic!);
    const c = $$('.rm-lanes__count', root)[i];
    if (c) c.textContent = `${ids.filter((id) => status(byId.get(id)!) === 'done').length}/${ids.length}`;
  });
  $$<SVGPathElement>('.rm-lanes__phase-links path', root).forEach((p) =>
    p.toggleAttribute('data-done', !!phaseDone.get(p.dataset.from!)),
  );
  root.dispatchEvent(new Event('toggle')); // re-place cards: their heights may have changed
}

// Wide maps scroll horizontally. Land on the first unfinished phase, even in a sparse column.
$<HTMLSelectElement>('[data-lv-jump]')?.addEventListener('change', (event) => {
  const select = event.currentTarget as HTMLSelectElement;
  if (!select.value) return;
  const lane = $$('.rm-lanes__lane')[Number(select.value)];
  select.value = '';
  if (!lane) return;
  const card = $('.rm-lanes__card:not([data-state="done"])', lane) ?? $('.rm-lanes__card', lane);
  if (!card) return;
  card.tabIndex = -1;
  card.focus({ preventScroll: true });
  card.scrollIntoView({ block: 'start', inline: 'center' });
});
