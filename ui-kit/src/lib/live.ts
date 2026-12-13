/**
 * Client layer of a live roadmap page (components/LiveRoadmap.astro). The widgets render the first paint with no
 * progress; this module reads what the widgets save in localStorage (`<key>:steps:<topic>`,
 * `<key>:activity`, `<key>:start`) and repaints the widgets that depend on it: the lane map, the
 * header, Today, the wrap-up, the streak, the weekly review, the timeline, goals and the heatmap.
 * It repaints on every save (`rm:store`, fired by the page's storage hook) and, when the page runs
 * as a published artifact with a `db` capability, keeps one copy of the progress in the database.
 */
import { DAYS } from './roadmap';
import { addDays, dateOf, dayOf, daysBetween, isoOf, longDate, mondayOf, today } from './dates';
import { load } from './store';
import type { ClientData } from './livePage';
import { fmtHours as fmtH } from './scope';

type CTopic = ClientData['topics'][number];

const roadmap: ClientData = JSON.parse(document.getElementById('lv-data')!.textContent!);
const KEY = roadmap.key,
  LS = localStorage;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [
  ...r.querySelectorAll<T>(s),
];
const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const glyph = (g: string) =>
  $<HTMLTemplateElement>('#lv-glyphs')!.content.querySelector(`[data-g="${g}"]`)!.innerHTML;

const byId = new Map(roadmap.topics.map((t) => [t.id, t]));
const phaseIdx = new Map(roadmap.phases.map((p, i) => [p.id, i]));
const trackOf = (t: CTopic) => roadmap.phases[phaseIdx.get(t.phase)!].track;
const ordered = [...roadmap.topics].sort((a, b) => phaseIdx.get(a.phase)! - phaseIdx.get(b.phase)!);

/* ---------- progress ---------- */

let done = new Map<string, number>();
const loadSteps = () => {
  done = new Map(
    roadmap.topics.map((t) => [t.id, load<boolean[]>(`${KEY}:steps:${t.id}`, []).filter(Boolean).length]),
  );
};
const prog = (t: CTopic) => Math.min(1, (done.get(t.id) ?? 0) / Math.max(1, t.steps.length));
const status = (t: CTopic): 'done' | 'doing' | 'todo' | 'locked' => {
  const v = prog(t);
  if (v >= 1) return 'done';
  if (v > 0) return 'doing';
  if (
    t.kind === 'checkpoint' &&
    roadmap.topics.some((q) => q.phase === t.phase && q.id !== t.id && q.kind !== 'checkpoint' && prog(q) < 1)
  )
    return 'locked';
  return t.prerequisites.some((id) => byId.has(id) && prog(byId.get(id)!) < 1) ? 'locked' : 'todo';
};
const core = roadmap.topics.filter((t) => t.core);
const totals = () => {
  const total = core.reduce((s, t) => s + t.hours, 0),
    dn = core.reduce((s, t) => s + t.hours * prog(t), 0);
  return { total, done: dn, pct: total ? Math.round((dn / total) * 100) : 0 };
};
const weekly = DAYS.reduce((s, d) => s + (roadmap.hoursPerDay[d] ?? 0), 0);
const startDate = () => LS.getItem(`${KEY}:start`) || roadmap.startDate;
/** The planned break that contains this day, if any. */
const breakOn = (iso: string) => roadmap.breaks.find((b) => b.from <= iso && iso <= b.to);
/** Days of planned breaks from this day on: the end dates move by that much. */
const breakDaysFrom = (iso: string) =>
  roadmap.breaks.reduce((n, b) => {
    const a = b.from > iso ? b.from : iso;
    return b.to < a ? n : n + daysBetween(a, b.to) + 1;
  }, 0);

/* ---------- header ---------- */

function paintHeader() {
  const t = totals();
  const num = $('.rm-header__pctnum');
  if (num?.firstChild) num.firstChild.nodeValue = String(t.pct);
  const bar = $('.rm-header .rm-bar');
  bar?.style.setProperty('--_v', String(t.pct));
  bar?.setAttribute('aria-valuenow', String(t.pct));
  const dd = $('.rm-header__stats dd');
  if (dd) dd.textContent = `${Math.round(t.done)} / ${t.total}`;
}

/* ---------- lane map ---------- */

function paintLanes() {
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

/* ---------- today and the wrap-up ---------- */

interface Sess {
  lane: string;
  label: string;
  hours: number;
  topic?: CTopic;
  color: string;
}
function sessionsFor(day: string): Sess[] {
  const open = (tracks: string[]) => {
    // the earliest phase with open work, then inside it: started, open, anything left
    const all = ordered.filter(
      (t) => t.core && t.kind !== 'checkpoint' && tracks.includes(trackOf(t)) && prog(t) < 1,
    );
    const ts = all.filter((t) => t.phase === all[0]?.phase);
    return ts.find((t) => status(t) === 'doing') ?? ts.find((t) => status(t) === 'todo') ?? ts[0];
  };
  const ids = (kind: string) => roadmap.tracks.filter((t) => t.kind === kind).map((t) => t.id);
  const mainOrder = [...ids('foundation'), ...ids('main')];
  const mainTrack = mainOrder.find((tr) => open([tr]));
  const secondTrack = ids('main').find((tr) => tr !== mainTrack && open([tr]));
  const color = (tr?: string) => roadmap.tracks.find((t) => t.id === tr)?.color ?? 'var(--rm-ink-3)';
  return (roadmap.week[dayOf(day)] ?? []).map((s) => {
    let tr: string | undefined;
    if (s.lane === 'main') tr = mainTrack;
    else if (s.lane === 'second') tr = secondTrack ?? mainTrack;
    else if (s.lane === 'practice') tr = open(ids('practice')) ? ids('practice')[0] : mainTrack;
    else if (s.lane === 'fundamentals') tr = open(ids('fundamentals')) ? ids('fundamentals')[0] : mainTrack;
    if (s.lane === 'write') return { lane: s.lane, label: s.label, hours: s.hours, color: 'var(--rm-ink-3)' };
    return {
      lane: s.lane,
      label: s.label,
      hours: s.hours,
      topic: tr ? open([tr]) : undefined,
      color: color(tr),
    };
  });
}

function paintToday() {
  const card = $('.rm-today');
  if (!card) return;
  const day = today();
  const ss = sessionsFor(day);
  $('h3', card)!.textContent = dateOf(day).toLocaleDateString('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const total = ss.reduce((s, x) => s + x.hours, 0);
  const head = $('.rm-today__head', card)!;
  head.querySelector(':scope > .rm-badge')?.remove();
  if (total)
    head.insertAdjacentHTML(
      'beforeend',
      `<span class="rm-badge" data-tone="accent">${glyph('clock')} ${fmtH(total)}</span>`,
    );
  $$('.rm-today__list, :scope > .rm-muted, [data-rm-start], .rm-today__plan', card).forEach((e) =>
    e.remove(),
  );
  const br = breakOn(day),
    start = startDate();
  if (br || (start && day < start)) {
    head.querySelector(':scope > .rm-badge')?.remove();
    const msg = br
      ? `${br.label ? esc(br.label) : 'A planned break'}: nothing is planned until ${longDate(br.to)}. The schedule already counts this time.`
      : `Your plan starts on ${longDate(start)}. Nothing is planned before then.`;
    card.insertAdjacentHTML('beforeend', `<p class="rm-muted">${msg}</p>`);
    return;
  }
  if (!ss.length) {
    card.insertAdjacentHTML('beforeend', '<p class="rm-muted">Rest day. Nothing is planned today.</p>');
    return;
  }
  const plan = roadmap.when[dayOf(day)];
  if (plan) head.insertAdjacentHTML('afterend', `<p class="rm-today__plan">${esc(plan)}</p>`);
  const items = ss
    .map((s) => {
      const t = s.topic;
      if (!t)
        return `<li class="rm-today__item" style="--_c:${s.color}"><span class="rm-today__lane">${esc(s.label)} · ${fmtH(s.hours)}</span><span class="rm-today__topic">${esc(s.lane === 'write' && roadmap.writeUp ? roadmap.writeUp : 'Nothing open in this lane')}</span></li>`;
      const n = done.get(t.id) ?? 0;
      const step = t.steps[n];
      return (
        `<li class="rm-today__item" style="--_c:${s.color}"><span class="rm-today__lane">${esc(s.label)} · ${fmtH(s.hours)}</span>` +
        `<button class="rm-today__topic" type="button" data-rm-open-topic="${t.id}">${esc(t.title)}</button>` +
        (step
          ? `<p class="rm-today__step"><span class="rm-today__count rm-num">Step ${n + 1}/${t.steps.length}</span>${esc(step)}</p>`
          : '') +
        '</li>'
      );
    })
    .join('');
  card.insertAdjacentHTML('beforeend', `<ol class="rm-today__list">${items}</ol>`);
  const first = ss.find((s) => s.topic)?.topic;
  if (first)
    card.insertAdjacentHTML(
      'beforeend',
      `<button type="button" class="rm-btn" data-rm-foot data-variant="primary" data-rm-start data-rm-open-topic="${first.id}">${glyph('play')} Start the first session</button>`,
    );
}

function paintWrap() {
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
  $<HTMLInputElement>('input[name=next]', form)!.value = t.steps[(done.get(t.id) ?? 0) + 1] ?? '';
  $('[data-tip] [data-rm-open-topic]', form)?.setAttribute('data-rm-open-topic', t.id);
}

/* ---------- activity: streak, weekly review, heatmap ---------- */

const activity = () => load<Record<string, number>>(`${KEY}:activity`, {});
const studyDays = roadmap.studyDays;

function paintStreak() {
  const card = $('.rm-streak');
  if (!card) return;
  const a = activity(),
    day = today(),
    ti = DAYS.indexOf(dayOf(day)),
    monday = addDays(day, -ti);
  const onPlan = (ws: string) =>
    DAYS.filter((d, i) => studyDays.includes(d) && (a[addDays(ws, i)] ?? 0) > 0).length >=
    studyDays.length - 1;
  // A week whose study days all fall in a planned break neither counts nor breaks the run.
  const offWeek = (ws: string) => DAYS.every((d, i) => !studyDays.includes(d) || !!breakOn(addDays(ws, i)));
  const any = Object.values(a).some((v) => v > 0);
  let current = 0;
  if (any)
    for (let w = 1; w < 104; w++) {
      const ws = addDays(monday, -7 * w);
      if (offWeek(ws)) continue;
      if (onPlan(ws)) current++;
      else break;
    }
  let best = 0,
    run = 0;
  if (any)
    for (let w = 104; w >= 1; w--) {
      const ws = addDays(monday, -7 * w);
      if (offWeek(ws)) continue;
      run = onPlan(ws) ? run + 1 : 0;
      best = Math.max(best, run);
    }
  best = Math.max(best, current);
  const kept = DAYS.slice(0, ti + 1).filter(
    (d, i) => studyDays.includes(d) && (a[addDays(monday, i)] ?? 0) > 0,
  ).length;
  const needed = Math.max(1, studyDays.length - 1),
    left = Math.max(0, needed - kept);
  const noun = (n: number) => `week${n === 1 ? '' : 's'}`;
  card.toggleAttribute('data-lit', current > 0);
  const num = $('.rm-streak__num', card)!;
  num.firstChild!.nodeValue = String(current);
  num.querySelector('span')!.textContent = ` ${noun(current)} on plan`;
  $('.rm-streak__top .rm-muted', card)!.textContent =
    current === 0 && kept === 0
      ? 'A new run starts with this week.'
      : left === 0
        ? 'This week is on plan already.'
        : `${left} more session${left === 1 ? '' : 's'} keeps this week on plan.`;
  $$('.rm-streak__week li', card).forEach((li, i) => {
    const d = DAYS[i],
      iso = addDays(monday, i);
    const s =
      i > ti
        ? 'future'
        : (a[iso] ?? 0) > 0
          ? 'done'
          : i === ti
            ? 'today'
            : studyDays.includes(d) && !breakOn(iso)
              ? 'missed'
              : 'rest';
    li.dataset.s = s;
    li.querySelector('.rm-streak__dot')!.innerHTML = s === 'done' ? glyph('check') : '';
    li.querySelector('.rm-sr')!.textContent = s;
  });
  $('.rm-streak__goal .rm-bar', card)?.style.setProperty(
    '--_v',
    String(Math.min(100, (kept / needed) * 100)),
  );
  const g = $('.rm-streak__goal .rm-num', card);
  if (g) g.textContent = `${Math.min(kept, needed)}/${needed} sessions`;
  const b = $('.rm-streak__foot span', card);
  if (b?.lastChild) b.lastChild.nodeValue = ` Best ${best} ${noun(best)}`;
}

function paintWeekly() {
  const f = $('form[data-rm-wkrev]');
  if (!f) return;
  const a = activity(),
    day = today(),
    monday = mondayOf(day),
    lastMon = addDays(monday, -7);
  const dn = Math.round(DAYS.reduce((s, _, i) => s + (a[addDays(lastMon, i)] ?? 0), 0) * 4) / 4;
  const kept = DAYS.filter((d, i) => studyDays.includes(d) && (a[addDays(lastMon, i)] ?? 0) > 0).length;
  let four = 0;
  for (let i = 1; i <= 28; i++) four += a[addDays(monday, -i)] ?? 0;
  const pace = Math.round((four / 4) * 10) / 10;
  const t = totals(),
    remaining = t.total - t.done;
  const month = (iso: string) => dateOf(iso).toLocaleDateString('en', { month: 'long', year: 'numeric' });
  const gaps = breakDaysFrom(day);
  const plannedEnd = month(addDays(day, Math.round((remaining / Math.max(0.5, weekly)) * 7) + gaps));
  const behind = dn < weekly * 0.85,
    logged = Object.keys(a).length > 0;
  $('.rm-wkrev__head .rm-eyebrow', f)!.textContent =
    `Weekly review · week of ${dateOf(lastMon).toLocaleDateString('en', { day: 'numeric', month: 'long' })}`;
  $('.rm-wkrev__head .rm-muted', f)!.textContent = !logged
    ? 'No sessions logged yet. Log each one with the wrap-up, and this review fills in by itself.'
    : behind
      ? 'Last week ran short. That happens in every plan; one week does not undo the progress.'
      : 'Last week went to plan. Five minutes here keeps the next one on track.';
  const keep = $('input[value="keep"] + span small', f);
  if (keep)
    keep.textContent =
      logged && behind ? 'Last week was a dip. Same plan, new week.' : 'It is working. Change nothing.';
  const dds = $$('.rm-wkrev__stats dd', f);
  if (dds[0]) dds[0].innerHTML = `<b>${fmtH(dn)}</b> / ${fmtH(weekly)}`;
  const bar = $('.rm-wkrev__stats .rm-bar', f);
  bar?.style.setProperty('--_v', String(Math.min(100, Math.round((dn / weekly) * 100))));
  bar?.style.setProperty('--_c', behind ? 'var(--rm-doing)' : 'var(--rm-done)');
  if (dds[1]) dds[1].innerHTML = `<b>${kept}</b> / ${studyDays.length}`;
  const fc = $('.rm-wkrev__forecast', f);
  if (fc) {
    const p = $$('p', fc)[1];
    if (!pace) {
      fc.removeAttribute('data-late');
      p.innerHTML = `At ${fmtH(weekly)} a week the plan ends in <b>${plannedEnd}</b>. Log sessions to see the date your real pace points to.`;
    } else {
      const atPace = month(addDays(day, Math.round((remaining / pace) * 7) + gaps));
      fc.toggleAttribute('data-late', atPace !== plannedEnd);
      p.innerHTML = `At your pace of the last 4 weeks (${fmtH(pace)} a week) you finish in <b>${atPace}</b>.${atPace !== plannedEnd ? ` The plan says <b>${plannedEnd}</b>.` : ' That matches the plan.'}`;
    }
  }
}

function paintHeat() {
  const card = $('.rm-heat');
  if (!card) return;
  const a = activity(),
    day = today();
  const cells = $$('.rm-heat__grid i', card),
    weeks = cells.length / 7;
  const start = addDays(day, -DAYS.indexOf(dayOf(day)) - (weeks - 1) * 7);
  let total = 0,
    active = 0;
  cells.forEach((c, i) => {
    const iso = addDays(start, i),
      v = a[iso] ?? 0;
    const lvl = [0.01, 1, 2, 3].reduce((l, th, k) => (v >= th ? k + 1 : l), 0);
    c.dataset.l = String(lvl);
    c.toggleAttribute('data-future', iso > day);
    c.title = `${iso}: ${v} h`;
    if (iso <= day) {
      total += v;
      if (v > 0) active++;
    }
  });
  $$('.rm-heat__months span', card).forEach((s, w) => {
    const d = dateOf(addDays(start, w * 7));
    s.textContent = d.getDate() <= 7 ? d.toLocaleDateString('en', { month: 'short' }) : '';
  });
  $('.rm-heat__head p', card)!.textContent = `${Math.round(total)} h over ${active} days`;
  $('.rm-heat__grid', card)!.setAttribute(
    'aria-label',
    `${Math.round(total)} h studied on ${active} of the last ${weeks * 7} days`,
  );
}

/* ---------- schedule, goals, checkpoint ---------- */

function paintTimeline() {
  const bars = $$('.rm-gantt__bar');
  const withMonths = roadmap.tracks.flatMap((tr) =>
    roadmap.phases.filter((p) => p.track === tr.id && p.months),
  );
  bars.forEach((b, i) => {
    const p = withMonths[i];
    if (!p) return;
    const ts = core.filter((t) => t.phase === p.id),
      tot = ts.reduce((s, t) => s + t.hours, 0);
    b.style.setProperty(
      '--_v',
      String(tot ? Math.round((ts.reduce((s, t) => s + t.hours * prog(t), 0) / tot) * 100) : 0),
    );
  });
  const start = startDate();
  const months = $$('.rm-gantt__month');
  const todayLine = $('.rm-gantt__today');
  if (!start) {
    months.forEach((m, i) => (m.textContent = `M${i + 1}`));
    if (todayLine) todayLine.hidden = true;
    return;
  }
  months.forEach((m, i) => {
    const d = dateOf(start);
    d.setMonth(d.getMonth() + i);
    m.textContent =
      d.getMonth() === 0 ? String(d.getFullYear()) : d.toLocaleDateString('en', { month: 'short' });
  });
  if (todayLine) {
    const at = 1 + daysBetween(start, today()) / 30.44;
    todayLine.hidden = at < 1 || at > roadmap.months + 1;
    todayLine.style.left = `${((at - 1) / roadmap.months) * 100}%`;
  }
}

function paintGoals() {
  $$('.rm-goal').forEach((card, gi) => {
    const reqs = roadmap.goals[gi] ?? [];
    const pcts = reqs.map((ids) => {
      const ts = ids.map((id) => byId.get(id)).filter(Boolean) as CTopic[];
      const tot = ts.reduce((s, t) => s + Math.max(1, t.hours), 0),
        dn = ts.reduce((s, t) => s + Math.max(1, t.hours) * prog(t), 0);
      return tot ? Math.round((dn / tot) * 100) : 0;
    });
    $$('.rm-goal__reqs li', card).forEach((li, i) => {
      li.querySelector('.rm-goal__rv')!.textContent = `${pcts[i]}%`;
      const bar = li.querySelector<HTMLElement>('.rm-bar')!;
      bar.style.setProperty('--_v', String(pcts[i]));
      bar.style.setProperty('--_c', pcts[i] >= 100 ? 'var(--rm-done)' : 'var(--rm-accent)');
    });
    const b = $('.rm-goal__score b', card);
    if (b) b.textContent = `${pcts.length ? Math.round(pcts.reduce((s, x) => s + x, 0) / pcts.length) : 0}%`;
  });
}

/* ---------- checkpoints: due on Today, one per phase on the map, quizzes in a side sheet ---------- */

const quizN = new Map(roadmap.quizzes.map((q) => [q.id, q.questions]));
const passed = (id: string) => {
  const a = load<(string | boolean | null)[]>(`${KEY}:dod:${id}`, []),
    n = quizN.get(id) ?? 0;
  return n > 0 && a.length >= n && a.slice(0, n).every((v) => v === 'got' || v === true);
};
const phaseTopicsDone = (id: string) => {
  const ts = core.filter((t) => t.phase === id && t.kind !== 'checkpoint');
  return ts.length > 0 && ts.every((t) => prog(t) >= 1);
};
/** The earliest phase (by plan month) whose topics are all done but whose checkpoint is not passed. */
const dueQuiz = () =>
  roadmap.quizzes
    .map((q) => roadmap.phases[phaseIdx.get(q.id)!])
    .sort((a, b) => (a.months?.[0] ?? 99) - (b.months?.[0] ?? 99))
    .find((p) => phaseTopicsDone(p.id) && !passed(p.id));

function paintCheck() {
  const due = dueQuiz();
  $('#due-check')?.toggleAttribute('data-due', !!due);
  if (due) {
    $('[data-lv-check-label]')!.textContent = `Checkpoint · ${due.id}`;
    $('[data-lv-check-title]')!.textContent = due.title;
    const n = quizN.get(due.id) ?? 0;
    $('[data-lv-check-text]')!.textContent =
      `${n} question${n === 1 ? '' : 's'}, about ${Math.max(5, n * 3)} minutes. Answer each one before you look, then rate yourself. Shaky answers come back later.`;
    $('[data-lv-check-card] [data-lv-open-quiz]')!.setAttribute('data-lv-open-quiz', due.id);
  }
  // one button per phase card on the map
  $$('.rm-lanes__card').forEach((card) => {
    const id = card.dataset.group!;
    if (!quizN.has(id)) return;
    let b = $<HTMLButtonElement>('.lv-cp', card);
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'lv-cp';
      b.dataset.lvOpenQuiz = id;
      $('h4', card)!.after(b);
    }
    const ok = passed(id),
      isDue = due?.id === id;
    b.toggleAttribute('data-passed', ok);
    b.toggleAttribute('data-due', isDue);
    b.innerHTML = `${glyph(ok ? 'check' : 'trophy')} ${ok ? 'Checkpoint passed' : isDue ? 'Checkpoint due' : 'Checkpoint'}`;
  });
}
const quizSheet = $<HTMLDialogElement>('dialog[data-lv-quizzes]');
document.addEventListener('click', (e) => {
  const id = (e.target as HTMLElement).closest<HTMLElement>('[data-lv-open-quiz]')?.dataset.lvOpenQuiz;
  if (!id || !quizSheet) return;
  $$('[data-lv-quiz]', quizSheet).forEach((q) => (q.hidden = q.dataset.lvQuiz !== id));
  $('.rm-drawer__sheet', quizSheet)?.scrollTo(0, 0);
  if (!quizSheet.open) quizSheet.showModal();
});

/* ---------- weekly review: on Today when a week starts, otherwise in Plan ---------- */

function dockReview() {
  const form = $('form[data-rm-wkrev]'),
    onToday = $('[data-lv-dock="today"]'),
    onPlan = $('[data-lv-dock="plan"]');
  if (!form || !onToday || !onPlan) return;
  const day = today(),
    monday = mondayOf(day);
  const a = activity();
  const begun = (startDate() && startDate() < monday) || Object.keys(a).some((d) => d < monday && a[d] > 0);
  const at = load<{ at?: string } | null>(`${KEY}:week-plan`, null)?.at;
  const doneThisWeek = !!at && isoOf(new Date(at)) >= monday;
  // Held on the first study day of the week, or after a gap of three days or more.
  const studiedThisWeek = Object.keys(a).some((d) => d >= monday && d < day && a[d] > 0);
  const last = Object.keys(a)
    .filter((d) => d < day && a[d] > 0)
    .sort()
    .pop();
  const gap = last ? daysBetween(last, day) : 0;
  const due = !!begun && !breakOn(day) && !doneThisWeek && (!studiedThisWeek || gap >= 3);
  (due ? onToday : onPlan).prepend(form);
  $('#due-review')?.toggleAttribute('data-due', due);
  const moved = $('[data-lv-review-moved]');
  if (moved) moved.hidden = !due;
}

/* ---------- views: Today, Roadmap, Plan, Goals (one file, #hash per view) ---------- */

const tabs = $$('.lv-views [data-rm-tab]');
const VIEWS = tabs.map((t) => t.dataset.rmTab!);
const ALIAS: Record<string, string> = {
  overview: 'today',
  check: 'today',
  week: 'plan',
  schedule: 'plan',
  roles: 'goals',
};
const viewOf = (hash: string) => {
  const h = hash.replace(/^#/, '');
  const v = ALIAS[h] ?? h;
  return VIEWS.includes(v) ? v : 'today';
};
let first = true;
const go = (id: string) => {
  const t = tabs.find((x) => x.dataset.rmTab === id);
  if (t && t.getAttribute('aria-selected') !== 'true') t.click();
};
document.addEventListener('rm:tab', (e) => {
  const id = (e as CustomEvent).detail.id as string;
  if (!VIEWS.includes(id)) return;
  if (!first && location.hash.slice(1) !== id) history.pushState(null, '', `#${id}`);
  if (!first) window.scrollTo({ top: 0 });
  if (id === 'map') $('.rm-lanes')?.dispatchEvent(new Event('toggle')); // place the cards now that they have a size
});
const route = () => go(viewOf(location.hash));
window.addEventListener('hashchange', route);
window.addEventListener('popstate', route);

/* ---------- top bar: start date and mode ---------- */

const startIn = $<HTMLInputElement>('[data-lv-start]');
if (startIn) {
  startIn.value = startDate();
  startIn.max = roadmap.startDate > today() ? roadmap.startDate : today();
  startIn.addEventListener('change', () => {
    if (startIn.value) LS.setItem(`${KEY}:start`, startIn.value);
    else LS.removeItem(`${KEY}:start`);
    paintTimeline();
  });
}
const modeBtn = $<HTMLButtonElement>('[data-lv-mode]');
const syncModeBtn = () => {
  if (modeBtn) modeBtn.textContent = document.documentElement.dataset.rmMode === 'dark' ? 'Light' : 'Dark';
};
modeBtn?.addEventListener('click', () => {
  const m = document.documentElement.dataset.rmMode === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.rmMode = m;
  LS.setItem(`${KEY}:mode`, m);
  syncModeBtn();
});
syncModeBtn();

/* ---------- repaint ---------- */

function paint() {
  loadSteps();
  paintHeader();
  paintCheck();
  paintLanes();
  paintToday();
  paintStreak();
  paintWeekly();
  paintHeat();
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
paint();
paintWrap();
dockReview();
{
  const want = viewOf(location.hash);
  go(want);
  history.replaceState(null, '', `#${want}`);
  first = false;
}

/* ---------- sync with the artifact database ---------- */

/** The part of an artifact's `db` capability this page uses. */
interface SyncError {
  code?: string;
  message?: string;
}
interface Saved {
  kit?: string;
  updated?: string;
  // the older page's copy
  status?: unknown;
  activity?: unknown;
  startDate?: string;
}
interface DocRef {
  set(data: Saved): Promise<void>;
  onSnapshot(next: (snap: { exists: boolean; data(): Saved }) => void, fail: (e: SyncError) => void): void;
}
declare global {
  interface Window {
    claude?: { use?: (cap: 'db') => Promise<{ doc(path: string): DocRef } | null> };
  }
}
const saveEl = $('[data-lv-save]');
const setMode = (m: 'local' | 'saving' | 'synced' | 'error', detail = '') => {
  if (!saveEl) return;
  saveEl.dataset.mode = m;
  saveEl.textContent = {
    local: 'Saved in this browser',
    saving: 'Saving…',
    synced: 'Saved on all your devices',
    error: `Not synced (${detail || 'error'}); saved in this browser`,
  }[m];
};
const dump = () => {
  const o: Record<string, string> = {};
  for (let i = 0; i < LS.length; i++) {
    const k = LS.key(i)!;
    if (k.startsWith(`${KEY}:`) && !k.endsWith(':mode')) o[k] = LS.getItem(k)!;
  }
  return o;
};
(async () => {
  try {
    const db = window.claude?.use ? await window.claude.use('db') : null;
    if (!db) return setMode('local');
    const ref = db.doc('progress/main');
    let first = true,
      timer = 0,
      chain: Promise<unknown> = Promise.resolve();
    const push = () => {
      setMode('saving');
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        chain = chain
          .then(() =>
            ref.set({
              kit: JSON.stringify(dump()),
              updated: LS.getItem(`${KEY}:updated`) ?? new Date().toISOString(),
            }),
          )
          .then(
            () => setMode('synced'),
            (e: SyncError) => setMode('error', e?.code ?? e?.message),
          );
      }, 600);
    };
    ref.onSnapshot(
      (snap) => {
        if (!first) return;
        first = false;
        const d = snap.exists ? snap.data() : null;
        const localT = LS.getItem(`${KEY}:updated`) ?? '';
        const reloaded = sessionStorage.getItem(`${KEY}:sync-reload`);
        const remoteT = d?.updated ?? '';
        if (d?.kit && remoteT > localT && !reloaded) {
          // The database copy is newer: take it, then reload so every widget reads it.
          const kit = JSON.parse(d.kit) as Record<string, string>;
          Object.keys(dump()).forEach((k) => LS.removeItem(k));
          Object.entries(kit).forEach(([k, v]) => LS.setItem(k, v));
          LS.setItem(`${KEY}:updated`, remoteT); // the storage hook stamps every write; keep the remote time
          sessionStorage.setItem(`${KEY}:sync-reload`, '1');
          location.reload();
          return;
        }
        if (!d?.kit && d?.status && !LS.getItem(`${KEY}:migrated`) && !reloaded) {
          // A database copy from the old page: hand it to the migration and reload.
          LS.setItem(`${KEY}.v1`, JSON.stringify(d.status));
          if (d.activity) LS.setItem(`${KEY}.activity`, JSON.stringify(d.activity));
          if (d.startDate) LS.setItem(`${KEY}.start`, d.startDate);
          sessionStorage.setItem(`${KEY}:sync-reload`, '1');
          location.reload();
          return;
        }
        sessionStorage.removeItem(`${KEY}:sync-reload`);
        push();
      },
      (e) => setMode('error', e?.code ?? 'no connection'),
    );
    document.addEventListener('rm:store', push);
  } catch {
    setMode('local');
  }
})();
