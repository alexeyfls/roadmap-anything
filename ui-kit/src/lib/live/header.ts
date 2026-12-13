/** The roadmap header: overall % of core hours and hours done. */
import { $ } from './dom';
import { totals } from './progress';

export function paintHeader() {
  const t = totals();
  const num = $('.rm-header__pctnum');
  if (num?.firstChild) num.firstChild.nodeValue = String(t.pct);
  const bar = $('.rm-header .rm-bar');
  bar?.style.setProperty('--_v', String(t.pct));
  bar?.setAttribute('aria-valuenow', String(t.pct));
  const dd = $('.rm-header__stats dd');
  if (dd) dd.textContent = `${Math.round(t.done)} / ${t.total}`;
}
