/** The top bar (live/LiveTopBar.astro): the "Started on" date and the light/dark switch. */
import { today } from '../dates';
import { KEY, roadmap, startDate } from './data';
import { $ } from './dom';

export function startTopBar() {
  const startIn = $<HTMLInputElement>('[data-lv-start]');
  if (startIn) {
    startIn.value = startDate();
    startIn.max = roadmap.startDate > today() ? roadmap.startDate : today();
    startIn.addEventListener('change', () => {
      if (startIn.value) localStorage.setItem(`${KEY}:start`, startIn.value);
      else {
        // removing is not a write the storage hook sees: announce it so the page repaints
        localStorage.removeItem(`${KEY}:start`);
        document.dispatchEvent(new CustomEvent('rm:store', { detail: { key: `${KEY}:start` } }));
      }
    });
  }
  const modeBtn = $<HTMLButtonElement>('[data-lv-mode]');
  const root = document.documentElement;
  const label = () => {
    if (modeBtn) modeBtn.textContent = root.dataset.rmMode === 'dark' ? 'Light' : 'Dark';
  };
  modeBtn?.addEventListener('click', () => {
    const m = root.dataset.rmMode === 'dark' ? 'light' : 'dark';
    root.dataset.rmMode = m;
    localStorage.setItem(`${KEY}:mode`, m);
    label();
  });
  label();
}
