// Studied habits that can be read from something else in the log, so nothing is entered twice.
// Each rule gives [met: true, false or null for not logged, what the log says]. Nothing here is saved: it is worked out
// from the day each time, so correcting a number corrects the habit too.
import * as S from './store.js';
import { infoOf, listOf } from './habits.js';
const num = v => Math.round(v).toLocaleString('en-US'), hm = v => { const m = Math.round(v * 60); return `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
const amount = (key, goal, unit) => d => { const v = d[key], g = goal(); return v != null ? [v >= g[0], `${g[1](v)} of ${g[1](g[0])} ${unit()}`] : [d.asked[key] === 'no' ? false : null, '']; };
const lift = (types, min = 1) => d => { const n = d.workouts.filter(w => !types || types.includes(w.type)).reduce((a, w) => a + w.min, 0); return n ? [n >= min, `${n} min logged`] : [d.asked.workout === 'no' || d.rest || d.workouts.length ? false : null, '']; };
const slept = (lo, hi) => d => { const v = S.sleepHours(d); return v == null ? [null, ''] : [v >= lo - 1e-6 && v <= hi, `Slept ${hm(v)}`]; };
const words = (...keys) => d => keys.some(x => d[x]) ? [true, 'Written in your journal'] : [null, ''];
const near = (k, get) => { const v = get(S.day(k)), was = S.range(S.shift(k, -1), 7).map(q => get(S.day(q))).filter(x => x != null); return v == null || was.length < 3 ? null : Math.abs(v - S.mean(was)); };
const g = n => () => [n, num];
// go: where to log it. soft: a missing entry says nothing, so Yes and No stay available.
const RULES = {
  steps: { read: amount('steps', g(7000), () => 'steps'), note: 'Ticks itself at 7,000 steps.', go: 'steps' },
  drink: { read: amount('water', () => [S.db.settings.waterGoal, v => S.vol(v)], () => S.db.settings.waterIn), note: 'Ticks itself at your water goal.', go: 'water' },
  protein: { read: amount('protein', () => [S.db.settings.proteinGoal, num], () => 'g'), note: 'Ticks itself at your protein goal.', go: 'protein' },
  sauna: { read: d => d.sauna > 0 ? [true, `${num(d.sauna)} min logged`] : [d.asked.sauna === 'no' ? false : null, ''], note: 'Ticks itself when you log sauna time.', go: 'sauna' },
  sun: { read: amount('light', g(10), () => 'min'), note: 'Ticks itself at 10 minutes of light. The log doesn’t record what time of day it was.', go: 'light' },
  hours: { read: slept(6.5, 8.5), note: 'Ticks itself when you sleep 6.5 to 8.5 hours.', go: 'sleep' },
  earlier: { read: slept(6.5, 24), note: 'Ticks itself when you sleep 6.5 hours or more.', go: 'sleep' },
  rested: { read: slept(7, 24), note: 'Ticks itself when you sleep 7 hours or more.', go: 'sleep' },
  wake: { read: (d, k) => { if (!k) return [null, '']; const a = near(k, S.bedMinute), b = near(k, x => S.mins(x.wake)); return a == null || b == null ? [null, S.sleepHours(d) == null ? '' : 'Needs 3 nights in the last week to compare'] : [Math.max(a, b) <= 30, `Bedtime ${num(a)} min and waking ${num(b)} min from your usual`]; }, note: 'Ticks itself when both times are within 30 minutes of your last 7 nights.', go: 'sleep' },
  caf: { read: (d, k) => { if (d.asked.caffeine === 'no') return [true, 'No caffeine']; const c = S.mins(d.lastCaf); if (c == null || !k) return [null, '']; const own = S.bedMinute(S.day(S.shift(k, 1))), bed = own ?? S.mean(S.range(k, 14).map(q => S.bedMinute(S.day(q)))); if (bed == null) return [null, '']; const gap = (bed + 1440 - c) / 60; return gap <= 0 ? [false, 'Caffeine after bedtime'] : [gap >= 9, `Last caffeine ${hm(gap)} before ${own != null ? 'bed' : 'your usual bedtime'}`]; }, note: 'Ticks itself from your last caffeine and bedtime.', go: 'caffeine' },
  cardio: { read: lift(['Running', 'Walking', 'Cycling', 'Swimming', 'Sports'], 20), note: 'Ticks itself at 20 minutes of running, walking, cycling, swimming or sports.', go: 'workout' },
  lift: { read: lift(['Strength']), note: 'Ticks itself when you log a strength workout.', go: 'workout' },
  iron: { read: lift(['Strength']), note: 'Ticks itself when you log a strength workout.', go: 'workout' },
  run: { read: lift(['Running']), note: 'Ticks itself when you log a run.', go: 'workout' },
  cycle: { read: lift(['Cycling']), note: 'Ticks itself when you log a ride.', go: 'workout' },
  swim: { read: lift(['Swimming']), note: 'Ticks itself when you log a swim.', go: 'workout' },
  active: { read: lift(null), note: 'Ticks itself when you log any workout.', go: 'workout' },
  stretch: { read: lift(['Mobility']), soft: true, note: 'Ticks itself when you log a mobility workout.' },
  read: { read: d => { const v = (d.reads || []).filter(x => ['novel', 'book'].includes(x.kind)); return v.length ? [true, v.map(x => x.title).filter(Boolean).join(', ') || 'Reading logged'] : [null, '']; }, soft: true, note: 'Ticks itself when you log a book under Productivity.' },
  write: { read: words('hard', 'fear', 'note'), soft: true, note: 'Ticks itself when you write what was hard, what scared you, or everything else in your journal.' },
  check: { read: words('aim'), soft: true, note: 'Ticks itself when you fill in Goal progress in your journal.' },
  list: { read: (d, k) => { const n = k ? S.db.todos.filter(t => t.from === k && t.due === S.shift(k, 1)).length : 0; return n ? [true, `${n} ${n === 1 ? 'task' : 'tasks'} set for the next day`] : [null, '']; }, soft: true, note: 'Ticks itself when you set a task for the next day.' },
};
export const ruleOf = x => RULES[x?.id];
// x is the tracked item from the log, with its -lib- id.
export function auto(x, k, d = S.day(k)) { const r = ruleOf(infoOf(x)); if (!r) return null; const [met, say] = r.read(d, k); return { met, say, ...r }; }
// Done, not done, or not logged. A Yes given by hand always counts.
export function did(x, k, d = S.day(k)) {
  const info = infoOf(x), list = info ? listOf(info) : S.db.weekly.includes(x) ? 'weekly' : 'habits'; if (d[list]?.includes(x.id)) return true;
  const a = info && auto(x, k, d); return a && a.met != null ? a.met : d.asked[x.id] === 'no' ? false : null;
}
