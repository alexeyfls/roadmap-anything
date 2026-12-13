/** DOM helpers of the live layer. */
import { iconId, type IconName } from '../icons';

export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) =>
  r.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [
  ...r.querySelectorAll<T>(s),
];
export const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** A small icon from the page's sprite (Base.astro), as markup. */
export const glyph = (name: IconName) =>
  `<svg class="rm-icon" width="12" height="12" viewBox="0 0 24 24" stroke-width="2.5" aria-hidden="true"><use href="#${iconId(name)}"/></svg>`;
