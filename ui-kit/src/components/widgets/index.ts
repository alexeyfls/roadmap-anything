/**
 * Every widget component by its registry id. Pass it (or a subset: only what a page renders, so
 * only those widgets' CSS and scripts ship) to RoadmapLayout as `widgets`.
 */
import RoadmapHeader from './RoadmapHeader.astro';
import StatTile from './StatTile.astro';
import ProgressRing from './ProgressRing.astro';
import TodayPanel from './TodayPanel.astro';
import PathMap from './PathMap.astro';
import TrackSwitcher from './TrackSwitcher.astro';
import PhaseCard from './PhaseCard.astro';
import TopicCard from './TopicCard.astro';
import TopicDrawer from './TopicDrawer.astro';
import StepChecklist from './StepChecklist.astro';
import RoadmapBoard from './RoadmapBoard.astro';
import Timeline from './Timeline.astro';
import WeekRhythm from './WeekRhythm.astro';
import ActivityHeatmap from './ActivityHeatmap.astro';
import StreakCard from './StreakCard.astro';
import GoalCard from './GoalCard.astro';
import PriorityMatrix from './PriorityMatrix.astro';
import VoteList from './VoteList.astro';
import Changelog from './Changelog.astro';
import CheckpointQuiz from './CheckpointQuiz.astro';
import ReviewQueue from './ReviewQueue.astro';
import SessionWrap from './SessionWrap.astro';
import WeeklyReview from './WeeklyReview.astro';

export const allWidgets = {
  'roadmap-header': RoadmapHeader,
  'stat-tile': StatTile,
  'progress-ring': ProgressRing,
  'today-panel': TodayPanel,
  'path-map': PathMap,
  'track-switcher': TrackSwitcher,
  'phase-card': PhaseCard,
  'topic-card': TopicCard,
  'topic-drawer': TopicDrawer,
  'step-checklist': StepChecklist,
  'roadmap-board': RoadmapBoard,
  timeline: Timeline,
  'week-rhythm': WeekRhythm,
  'activity-heatmap': ActivityHeatmap,
  'streak-card': StreakCard,
  'goal-card': GoalCard,
  'priority-matrix': PriorityMatrix,
  'vote-list': VoteList,
  changelog: Changelog,
  'checkpoint-quiz': CheckpointQuiz,
  'review-queue': ReviewQueue,
  'session-wrap': SessionWrap,
  'weekly-review': WeeklyReview,
};
