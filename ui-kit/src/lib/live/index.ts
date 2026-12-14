/**
 * Client layer of a live roadmap page (components/LiveRoadmap.astro). The widgets render the first
 * paint with no progress; this reads what the widgets save in localStorage (`<key>:steps:<topic>`,
 * `<key>:activity`, `<key>:start`, …) and repaints the widgets that depend on it. It repaints on
 * every save (`rm:store`, fired by live/LiveBoot.astro's storage hook).
 *
 * Local first: everything here works offline from this browser's storage. Sync (artifact
 * database) and backups (a file) are copies of it, merged key by key (local.ts).
 *
 * One module per widget it repaints; data.ts and progress.ts hold what they share.
 */
import { $ } from './dom';
import { loadSteps, totals } from './progress';
import { paintHeader } from './header';
import { paintCheck } from './checkpoints';
import { paintLanes } from './lanes';
import { paintReviews } from './reviews';
import { paintToday } from './today';
import { paintWrap } from './wrap';
import { paintStreak } from './streak';
import { dockReview, paintWeekly } from './weekly';
import { paintTimeline } from './timeline';
import { paintGoals } from './goals';
import { startViews } from './views';
import { startTopBar } from './topbar';
import { startSync } from './sync';
import { startBackup } from './backup';

function paint() {
  loadSteps();
  paintHeader();
  paintCheck();
  paintLanes();
  paintReviews();
  paintToday();
  paintStreak();
  paintWeekly();
  paintTimeline();
  paintGoals();
  const pct = $('.lv-views [data-rm-tab="map"] .rm-tabs__meta');
  if (pct) pct.textContent = `${totals().pct}%`;
}

let raf = 0;
document.addEventListener('rm:store', () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(paint);
});
startTopBar();
paint();
paintWrap();
dockReview();
startViews();
startBackup();
startSync();
