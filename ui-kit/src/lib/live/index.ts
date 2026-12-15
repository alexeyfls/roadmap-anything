/** LiveBoot announces progress writes. Batch changes into one frame, including bulk saves. */
import { today } from '../dates';
import { KEY } from './data';
import { readSteps } from './progress';
import { paintHeader } from './header';
import { paintCheck } from './checkpoints';
import { paintLanes } from './lanes';
import { paintReviews } from './reviews';
import { paintToday } from './today';
import { paintWrap } from './wrap';
import { paintStreak } from './streak';
import { paintWeekly } from './weekly';
import { paintTimeline } from './timeline';
import { paintGoals } from './goals';
import { startViews } from './views';
import { startTopBar } from './topbar';
import { startSync } from './sync';
import { startBackup } from './backup';

let day = '';
const changed = new Set<string>();
function paint() {
  const now = today();
  const all = day !== now || changed.has('*');
  day = now;
  const steps = all || changed.has('steps');
  const activity = all || changed.has('activity');
  const dates = all || changed.has('start');
  const week = changed.has('week-plan');
  const check = steps || changed.has('dod');
  changed.clear();

  if (steps) {
    paintHeader();
    paintGoals();
  }
  if (check) {
    paintCheck();
    paintLanes();
  }
  if (steps || dates) paintTimeline();
  if (activity) paintStreak();
  if (steps || activity || week) paintWeekly();
  const due = paintReviews();
  paintToday(due);
}

let raf = 0;
document.addEventListener('rm:store', (event) => {
  const [owner, field, id] = ((event as CustomEvent).detail?.key ?? '').split(':');
  if (owner === KEY && field === 'steps') readSteps(id);
  changed.add(owner === KEY ? field : '*');
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(paint);
});
startTopBar();
paint();
paintWrap();
startViews();
startBackup();
startSync();
