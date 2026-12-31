// Points, levels, streaks and badges. Everything is worked out from the log itself.
import * as S from './store.js';
import { studied } from './habits.js';
import * as L from './links.js';
const cap = x => Math.max(0, Math.min(1, x));
export const GROUPS = { sleep: ['Sleep', 'var(--sleep)'], study: ['Study', 'var(--study)'], prayer: ['Prayer', 'var(--prayer)'], dose: ['Supplements', 'var(--dose)'], body: ['Body', 'var(--body)'], mind: ['Mind and journal', 'var(--mind)'] };

// Each goal: share is 0 to 1. It stops at 1, so doing more than the goal never earns more.
// The to-do list needs to know which day it is, so it only counts when k is given. The weekly challenge leaves it out.
export function goals(d, k, on = k) { // on: the day itself, for habits read from the log
  const st = S.db.settings, hrs = S.sleepHours(d), pr = S.PRAYERS.map(p => d.prayers[p]).filter(x => x !== 'excused'), plan = S.db.stack.filter(s => S.due(s, k)), taken = plan.filter(s => d.doses.some(x => x.id === s.id)).length, mv = (d.workouts || []).reduce((a, w) => a + w.min, 0), own = S.db.habits.filter(x => !studied(x)), lab = S.db.habits.filter(studied), did = l => l.filter(x => L.did(x, on, d)).length, felt = ['focus', 'energy', 'mood'].filter(k => d[k]).length;
  // Only progress made that day earns points, so a carried-over task can't pay twice.
  const todo = k ? S.todosOn(k).map(t => { const was = S.pctAt(t, S.shift(k, -1)); return [cap((S.pctAt(t, k) - was) / (100 - was)), S.pctAt(t, k) >= 100]; }) : [], clear = S.db.avoid.filter(x => d.avoid[x.id] === 'yes').length;
  const out = [
    todo.length ? ['todo', 'mind', 'To-do list', 10, S.mean(todo.map(x => x[0])), `${todo.filter(x => x[1]).length} of ${todo.length} done`] : null,
    ['sleep', 'sleep', 'Sleep', 15, hrs == null ? 0 : hrs >= st.sleepGoal - 1e-6 ? 1 : cap((hrs - 4) / (st.sleepGoal - 4)) * .9, hrs == null ? 'Not logged' : `${hrs.toFixed(1)} of ${st.sleepGoal} h`],
    ['study', 'study', 'Study', 15, cap((S.studyHours(d) || 0) / st.studyGoal), `${+(S.studyHours(d) || 0).toFixed(1)} of ${st.studyGoal} h`],
    st.prayerPoints && pr.length ? ['prayer', 'prayer', 'Prayers', 20, pr.reduce((a, s) => a + ({ ontime: 1, jamaah: 1, late: .5, qada: .5 }[s] || 0), 0) / pr.length, `${pr.filter(s => s && s !== 'missed').length} of ${pr.length}`] : null,
    plan.length ? ['dose', 'dose', 'Supplements', 5, taken / plan.length, `${taken} of ${plan.length}`] : null,
    ['protein', 'body', 'Protein', 10, cap((d.protein || 0) / st.proteinGoal), `${Math.round(d.protein || 0)} of ${st.proteinGoal} g`],
    ['water', 'body', 'Water', 10, cap((d.water || 0) / st.waterGoal), `${S.vol(d.water || 0)} of ${S.vol(st.waterGoal)} ${st.waterIn}`],
    ['workout', 'body', 'Workout', 10, d.rest ? 1 : cap(mv / st.workoutGoal), d.rest ? 'Rest day' : `${mv} of ${st.workoutGoal} min`],
    own.length ? ['habits', 'mind', 'Your habits', 5, did(own) / own.length, `${did(own)} of ${own.length}`] : null,
    lab.length ? ['studied', 'body', 'Studied habits', 5, did(lab) / lab.length, `${did(lab)} of ${lab.length}`] : null,
    S.db.avoid.length ? ['avoid', 'mind', 'Avoid list', 5, clear / S.db.avoid.length, `${clear} of ${S.db.avoid.length} avoided`] : null,
    ['mind', 'mind', 'Check-in', 5, felt / 3, `${felt} of 3 rated`],
    ['journal', 'mind', 'Journal', 5, S.wrote(d) ? 1 : 0, S.wrote(d) ? 'Written' : 'Not written'],
  ].filter(Boolean);
  const sum = out.reduce((a, g) => a + g[3], 0);
  return out.map(([id, group, name, w, share, text]) => ({ id, group, name, share, text, max: 100 * w / sum, pts: 100 * w / sum * share, done: share >= 1 }));
}
export const liveScore = (d, k) => Math.round(goals(d, k).reduce((a, g) => a + g.pts, 0));
// Past days keep the score they earned, so changing a goal later never takes points away.
export const score = k => { const d = S.db.days[k]; return !d ? 0 : k === S.today() || d.score == null ? liveScore(d, k) : d.score; };

export const PASS = 60, need = l => 50 * l * (l - 1); // total points needed to reach level l
export function level(xp) { let l = 1; while (xp >= need(l + 1)) l++; return { l, xp, into: xp - need(l), size: need(l + 1) - need(l) }; }

// One missed day in any 7 is forgiven. Today never counts against you while it is still going.
export function streaks() {
  const ks = Object.keys(S.db.days).sort(), t = S.today(); if (!ks.length) return { now: 0, best: 0, spare: true };
  let run = 0, best = 0, lastMiss = null;
  for (let k = ks[0]; k <= t; k = S.shift(k, 1)) {
    if (score(k) >= PASS) { run++; best = Math.max(best, run); } else if (k !== t && run) { if (lastMiss && lastMiss > S.shift(k, -7)) { run = 0; lastMiss = null; } else lastMiss = k; }
  }
  return { now: run, best, spare: !lastMiss || lastMiss <= S.shift(t, -7) };
}
const longest = f => { let r = 0, b = 0; const ks = Object.keys(S.db.days).sort(); for (let k = ks[0]; k && k <= S.today(); k = S.shift(k, 1)) { r = f(S.day(k)) ? r + 1 : 0; b = Math.max(b, r); } return b; };

export const monday = k => S.shift(k, -((S.dateOf(k).getDay() + 6) % 7));
// The weekly challenge is whichever goal was weakest over the 7 days before the week began.
export function challenge() {
  const m = monday(S.today()); let w = S.db.weeks[m];
  if (!w) { const prev = S.range(S.shift(m, -1), 7).filter(k => S.db.days[k]), sum = {}; prev.forEach(k => goals(S.day(k), null, k).forEach(g => { (sum[g.id] ||= []).push(g.share); })); const ids = Object.entries(sum).filter(([, v]) => v.length >= 3).sort((a, b) => S.mean(a[1]) - S.mean(b[1])); w = S.db.weeks[m] = { id: ids[0]?.[0] || 'journal', won: false }; }
  const days = S.range(S.shift(m, 6), 7).filter(k => k <= S.today()), of = k => goals(S.day(k), null, k).find(g => g.id === w.id), hits = days.filter(k => S.db.days[k] && of(k)?.done).length, g = of(S.today());
  if (!g) { w.id = 'journal'; return challenge(); } // that goal was switched off mid-week
  if (hits >= 4) w.won = true; return { name: g.name, id: w.id, hits, target: 4, won: w.won, left: 7 - days.length };
}
export function summary() {
  const ch = challenge(), xp = Object.keys(S.db.days).reduce((a, k) => a + score(k), 0) + 50 * Object.values(S.db.weeks).filter(w => w.won).length;
  return { ...level(xp), streak: streaks(), ch, today: score(S.today()) };
}
export function badges() {
  const D = Object.entries(S.db.days), all = f => D.reduce((a, [, d]) => a + f(d), 0), st = S.db.settings, s = streaks();
  return [
    ['First entry', 'Log your first day', D.length, 1, 'mind'], ['Week one', 'Reach a 7-day streak', s.best, 7, 'mind'], ['Month strong', 'Reach a 30-day streak', s.best, 30, 'mind'], ['Full house', 'Score 100 in a day', Math.max(0, ...D.map(([k]) => score(k))), 100, 'mind'], ['Storyteller', 'Write 30 journal entries', all(d => S.wrote(d) ? 1 : 0), 30, 'mind'],
    ['Well rested', 'Hit your sleep goal 7 nights in a row', longest(d => S.sleepHours(d) >= st.sleepGoal), 7, 'sleep'], ['Deep work', 'Study 100 hours', Math.floor(all(d => S.studyHours(d) || 0)), 100, 'study'],
    ['Steadfast', 'Pray all five on time, 7 days in a row', longest(d => { const v = S.PRAYERS.map(p => d.prayers[p]); return v.every(x => ['ontime', 'jamaah', 'excused'].includes(x)); }), 7, 'prayer'], ['Before sunrise', 'Pray Fajr on time 30 times', all(d => ['ontime', 'jamaah'].includes(d.prayers.fajr) ? 1 : 0), 30, 'prayer'],
    ['Fueled', 'Hit your protein goal 7 days in a row', longest(d => d.protein >= st.proteinGoal), 7, 'body'], ['Hydrated', 'Hit your water goal 7 days in a row', longest(d => d.water >= st.waterGoal), 7, 'body'], ['In motion', 'Finish 25 workouts', all(d => d.workouts?.length || 0), 25, 'body'],
  ].map(([name, how, have, goal, group]) => ({ name, how, have: Math.min(have, goal), goal, group, won: have >= goal }));
}
