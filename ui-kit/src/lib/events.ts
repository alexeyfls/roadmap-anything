/**
 * One delegated listener: any element with data-rm-open-topic="<id>" dispatches
 * `rm:open-topic` on document. Import this module from any widget that renders such elements.
 */
declare global {
  interface Window {
    __rmOpenTopic?: boolean;
  }
}
if (typeof window !== 'undefined' && !window.__rmOpenTopic) {
  window.__rmOpenTopic = true;
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-rm-open-topic]');
    const id = el?.dataset.rmOpenTopic;
    if (!id) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('rm:open-topic', { detail: { id } }));
  });
}
export {};
