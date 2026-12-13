/**
 * The roadmap as the page ships it (#lv-data, built by livePage.ts) and what follows from it
 * alone: lookups, the planned week, breaks and the start date.
 */
import { DAYS } from '../roadmap';
import { daysBetween } from '../dates';
import { load } from '../store';
import type { ClientData } from '../livePage';

export type CTopic = ClientData['topics'][number];

export const roadmap: ClientData = JSON.parse(document.getElementById('lv-data')!.textContent!);
export const KEY = roadmap.key;

export const byId = new Map(roadmap.topics.map((t) => [t.id, t]));
const phaseIdx = new Map(roadmap.phases.map((p, i) => [p.id, i]));
export const phaseOf = (id: string) => roadmap.phases[phaseIdx.get(id)!];
export const trackOf = (t: CTopic) => phaseOf(t.phase).track;
/** Topics in phase order. */
export const ordered = [...roadmap.topics].sort((a, b) => phaseIdx.get(a.phase)! - phaseIdx.get(b.phase)!);
export const core = roadmap.topics.filter((t) => t.core);
/** Planned hours a week. */
export const weekly = DAYS.reduce((s, d) => s + (roadmap.hoursPerDay[d] ?? 0), 0);
export const studyDays = roadmap.studyDays;

/** The day the learner started: set in the top bar, else the plan's own. */
export const startDate = () => localStorage.getItem(`${KEY}:start`) || roadmap.startDate;
/** Hours studied per ISO date, as the wrap-up logs them. */
export const activity = () => load<Record<string, number>>(`${KEY}:activity`, {});

/** The planned break that contains this day, if any. */
export const breakOn = (iso: string) => roadmap.breaks.find((b) => b.from <= iso && iso <= b.to);
/** Days of planned breaks from this day on: the end dates move by that much. */
export const breakDaysFrom = (iso: string) =>
  roadmap.breaks.reduce((n, b) => {
    const a = b.from > iso ? b.from : iso;
    return b.to < a ? n : n + daysBetween(a, b.to) + 1;
  }, 0);
