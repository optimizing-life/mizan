// The daily report. It is worked out from the log each time, so past reports stay readable and follow any corrections.
// The report for a day covers the day before, plus the sleep that ended that morning.
import * as S from './store.js';
import * as V from './evidence.js';
import { combos } from './combos.js';
import { DEEP } from './deep.js';

export const KIND = { test: 'Tested in people', link: 'A link, not proof', mice: 'Seen in mice' };
const n0 = v => Math.round(v).toLocaleString(), hm = v => { const m = Math.round(v * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const CLEAR = 8.8; // hours one coffee needs before bed, from the caffeine and sleep analysis

export function build(k) {
  const y = S.shift(k, -1), d = S.day(y), t = S.day(k), out = { k, y, mood: [], body: [], chem: [], links: [], missed: [], next: null }, st = S.db.settings;
  const add = (where, tone, rank, head, you, text, kind, pmid, year, fix) => out[where].push({ where, tone, rank, head, you, text, kind, src: V.link(pmid), year, fix, deep: DEEP[pmid] });
  const miss = (key, name) => { if (!d.asked[key]) out.missed.push(name); };
  const sleep = S.sleepHours(t), slept = sleep == null ? '' : `You slept ${hm(sleep)}.`, bed = S.bedMinute(t), moved = d.workouts.reduce((a, w) => a + w.min, 0), caf = S.mins(d.lastCaf), gap = caf != null && bed != null ? (bed + 1440 - caf) / 60 : null, late = gap != null && gap > 0 && gap < CLEAR;

  let run = 0; if (sleep != null) for (let q = k; run < 60; q = S.shift(q, -1)) { const h = S.sleepHours(S.day(q)); if (h == null || (h < 7) !== (sleep < 7)) break; run++; }
  const nth = ['', '', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'][run] || `Night ${run}`;
  if (sleep == null) out.missed.push('last night’s sleep');
  else if (sleep < 7) {
    const deep = sleep < 6 ? 3 : 0, fix = `Aim for bed ${Math.min(120, Math.max(15, Math.round((7 - sleep) * 4) * 15))} minutes earlier tonight.`;
    add('mood', 'warn', 90 + deep, run < 2 ? 'Short sleep can leave you more on edge today' : run < 8 ? `${nth} short night in a row, so expect a shorter fuse` : `${run} short nights in a row are wearing on your mood`, slept, 'Across 154 studies, losing sleep lowered good moods and raised anxiety.', 'test', '38127505', 2024, fix);
    add('body', 'warn', 80 + deep, 'Your attention is more likely to slip', slept, 'Lapses in simple attention are the biggest measured effect of short-term sleep loss.', 'test', '20438143', 2010, fix);
    add('chem', 'warn', 60 + deep, 'Your hunger hormone may be higher', slept, 'Short sleep is linked to more ghrelin, the hormone that makes you hungry.', 'link', '32537891', 2020, fix);
  } else {
    add('mood', 'good', 58, run < 3 ? 'Enough sleep is protecting your mood' : `${run} good nights in a row are protecting your mood`, slept, 'In studies, losing sleep lowers good moods and raises anxiety. You avoided that last night.', 'test', '38127505', 2024);
    add('chem', 'good', 40, 'Your brain had time to clear waste', slept, 'In mice, sleep widened the space between brain cells by 60%, which helped flush out waste such as amyloid.', 'mice', '24136970', 2013);
  }

  if (moved) {
    const you = `You did ${moved} min of ${list([...new Set(d.workouts.map(w => (w.type || 'exercise').toLowerCase()))])}.`;
    add('mood', 'good', 70, 'Yesterday’s workout likely lifted your mood', you, 'Across 103 studies, one session improved mood and eased anxiety within half an hour.', 'test', '38787545', 2024);
    add('chem', 'good', 55, 'Exercise raised a brain growth signal', you, 'One session raises BDNF, a protein that helps brain cells grow and connect. Training regularly makes the rise bigger.', 'test', '25455510', 2015);
  } else if (S.range(y, 4).every(q => S.db.days[q] && !S.day(q).workouts.length)) add('mood', 'warn', 45, 'Four days without a workout', `None logged from ${S.fmtDate(S.shift(y, -3))} to ${S.fmtDate(y)}.`, 'Walking, yoga and strength training all eased depression in trials of people who had it.', 'test', '38355154', 2024, 'Take a 20-minute walk. It counts.');
  else if (!d.rest) miss('workout', 'workouts');

  if (d.steps == null) miss('steps', 'steps');
  else if (d.steps >= 7000) add('body', 'good', 50, 'Your step count is in the healthy range', `You walked ${n0(d.steps)} steps.`, 'People who take about 7,000 steps a day have a clearly lower risk of early death and heart disease than those who take few.', 'link', '40713949', 2025);
  else { const more = Math.min(2000, Math.max(500, Math.ceil((7000 - d.steps) / 500) * 500)); add('body', 'warn', 48 - d.steps / 1000, 'A few more steps would count', `You walked ${n0(d.steps)} steps.`, 'Much of the benefit arrives by 5,000 to 7,000 steps a day, so the next thousand matter most.', 'link', '40713949', 2025, `Add ${n0(more)} steps today, about ${n0(more / 100)} minutes of walking.`); }

  if (d.light == null) miss('light', 'light exposure');
  else if (d.light >= 30) {
    const you = `You got ${hm(d.light / 60)} of light.`;
    add('mood', 'good', 46, 'Daylight is working in your favor', you, 'In about 500,000 adults, each extra daylight hour outdoors went with less low mood and easier mornings.', 'link', '34488088', 2021);
    add('chem', 'good', 42, 'Daylight and serotonin rise together', you, 'In 101 men, the brain made more serotonin on days with more bright sunlight.', 'link', '12480364', 2002);
  } else add('mood', 'warn', 44, 'You got little daylight', `You got ${hm(d.light / 60)} of light.`, 'In about 500,000 adults, less time in daylight went with more low mood and more tiredness.', 'link', '34488088', 2021, 'Spend 30 minutes outside before noon.');

  if (caf != null || d.caffeine) {
    const you = caf != null ? `Your last caffeine was at ${S.clock(caf)}.` : `You had ${n0(d.caffeine)} mg.`;
    if (late) add('body', 'warn', 66, 'Late caffeine was likely still active at bedtime', `${you} That was ${hm(gap)} before bed.`, 'Caffeine cut sleep by 45 minutes on average. The authors advise finishing a coffee at least 8.8 hours before bed.', 'test', '36870101', 2023, `Have your last coffee by ${S.clock((bed + 1440 - CLEAR * 60) % 1440)} today.`);
    add('chem', late ? 'warn' : 'flat', 38, 'Caffeine blocked your sleepiness signal', you, 'It sits in the brain’s adenosine receptors, so the tiredness that builds up all day goes unnoticed until it wears off.', 'test', '20164566', 2010);
  }

  if (d.protein == null) miss('protein', 'protein');
  else if (d.protein >= st.proteinGoal * .9) add('body', 'good', 36, 'Your muscles had enough to build with', `You ate ${n0(d.protein)} g of protein.`, 'Protein supplies the amino acids for repair. For people who exercise, 1.4 to 2.0 g per kg of body weight a day is enough.', 'test', '28642676', 2017);
  else add('body', 'warn', 34, 'Protein came in under your goal', `You ate ${n0(d.protein)} g of your ${n0(st.proteinGoal)} g goal.`, 'Protein supplies the amino acids for muscle repair. People who exercise do well on 1.4 to 2.0 g per kg a day.', 'test', '28642676', 2017, 'Add one protein-rich meal or snack today.');

  if (d.water == null) miss('water', 'water');
  else if (d.water < st.waterGoal * .6) add('body', 'warn', 40, 'You drank well under your water goal', `You drank ${S.vol(d.water)} ${st.waterIn}.`, 'Losing 2% of body weight in fluid can hurt attention and short-term memory. Thirst is a fair guide on most days.', 'test', '22855911', 2012, 'Drink a glass of water now and one with each meal.');
  else if (d.water >= st.waterGoal * .9) add('body', 'good', 20, 'You drank enough water', `You drank ${S.vol(d.water)} ${st.waterIn}.`, 'Staying hydrated keeps attention and short-term memory from dipping.', 'test', '22855911', 2012);

  if (d.sauna) add('body', 'good', 37, 'The sauna gave your blood vessels a workout', `You spent ${n0(d.sauna)} min in the sauna.`, 'Regular sauna use is linked to better heart health. Researchers think more flexible blood vessels are part of why.', 'link', '30077204', 2018);
  const pr = S.PRAYERS.filter(p => d.prayers[p] && !['missed', 'excused'].includes(d.prayers[p])).length;
  if (pr) add('mood', 'good', 28 + pr, 'Prayer may be steadying you', `You prayed ${pr} of 5.`, 'Across 147 studies, more religious people had slightly fewer symptoms of depression. The link was stronger in stressful times.', 'link', '12848223', 2003);
  if (d.hard || d.fear || d.note) add('mood', 'good', 39, 'Writing it down can lighten the load', 'You wrote about your day.', 'In 31 trials, writing about hard things gave a small drop in stress, anxiety and low mood that showed up later.', 'test', '36536513', 2023);
  if (d.win) add('mood', 'good', 26, 'Noticing what went well helps', 'You wrote down a win.', 'Gratitude exercises give a small rise in well-being across countries.', 'test', '40627390', 2025);
  const did = S.db.todos.filter(x => (x.p[y] || 0) >= 100).length; if (did) add('mood', 'good', 24, 'Tracking your tasks is doing something', `You finished ${did} ${did === 1 ? 'task' : 'tasks'}.`, 'In 138 studies, people who tracked their progress reached more of their goals, more so when they wrote it down.', 'test', '26479070', 2016);
  const took = d.doses.map(x => ({ ...x, parent: S.db.stack.find(q => q.id === x.id)?.parent })), known = took.filter(V.about);
  known.map(x => [x, V.about(x), V.rate(x)]).filter(p => p[2]?.state === 'over' && p[1].max).slice(0, 4).forEach(([x, a, r], i) => { const u = a.uses[0], over = r?.state === 'over';
    add('chem', over ? 'warn' : 'flat', over ? 85 : 30 - i, over ? `Your ${x.name} is above the upper limit` : `What your ${x.name} does`, `You took ${x.dose ? `${x.dose} ${x.unit}` : 'it'}.${r && r.state !== 'none' ? ` ${r.text}.` : ''}`, over ? a.care : `${a.does} ${u[0]}: ${V.HOW[u[1]].toLowerCase()}.`, 'test', over ? a.max.src : u[3], over ? '' : u[4], over ? `Check the label of your ${x.name}. The upper limit is ${n0(a.max.v)} ${a.max.unit} ${a.max.text}.` : undefined); });

  const studied = d.study.reduce((a, s) => a + s.min, 0);
  if (studied && sleep != null) {
    const you = `You studied ${hm(studied / 60)}, then slept ${hm(sleep)}.`;
    if (sleep >= 7) add('body', 'good', 43, 'What you studied had a full night to settle', you, 'Sleep after learning protects new memories. People kept awake afterward remembered less.', 'test', '35238586', 2021);
    else add('body', 'warn', 47, 'Yesterday’s studying may not have stuck as well', you, 'Losing sleep after learning weakens memory, and losing it before learning hurts even more.', 'test', '35238586', 2021, 'Spend 15 minutes testing yourself on what you studied yesterday.');
  }
  const beds = S.range(k, 7).map(q => S.bedMinute(S.day(q))).filter(x => x != null);
  if (beds.length >= 5) {
    const lo = Math.min(...beds), hi = Math.max(...beds), wide = hi - lo, you = `Over your last ${beds.length} logged nights, bedtime ran from ${S.clock((lo + 1440) % 1440)} to ${S.clock((hi + 1440) % 1440)}.`;
    if (wide >= 120) add('body', 'warn', 52, 'Your bedtime is moving around', you, 'People with regular sleep hours have a lower risk of early death, whatever their sleep length.', 'link', '37738616', 2024, `Pick one bedtime near ${S.clock((Math.round(S.mean(beds) / 15) * 15 + 1440) % 1440)} and stay within 30 minutes of it.`);
    else if (wide <= 60) add('body', 'good', 41, 'Your bedtime is steady', you, 'People with regular sleep hours have a lower risk of early death, whatever their sleep length.', 'link', '37738616', 2024);
  }

  // How yesterday's habits act on each other.
  const join = (tone, head, text, src, year) => out.links.push({ tone, head, text, src: V.link(src), year, deep: DEEP[src] }), low = ['mood', 'focus', 'energy'].filter(x => t[x] != null && t[x] <= 2);
  if (late && sleep != null && sleep < 7) join('warn', 'Late caffeine and short sleep', `Caffeine ${hm(gap)} before bed may be part of why you slept ${hm(sleep)}. Being tired can then make you want more of it today.`, '36870101', 2023);
  if (sleep != null && sleep < 7 && low.length) join('warn', `Short sleep and low ${list(low)}`, `You rated your ${list(low)} low after ${hm(sleep)} of sleep. Sleep loss has that effect in studies, so go easy on yourself.`, '38127505', 2024);
  if (sleep != null && sleep < 6.5 && t.study.length) join('warn', 'Short sleep and studying', 'Attention lapses rise after short sleep. Study in shorter blocks and do the hardest work first.', '20438143', 2010);
  if (moved && d.protein >= st.proteinGoal * .9) join('good', 'Workout and protein', 'Both switch on muscle building, and together they do more than either alone.', '28642676', 2017);
  if (moved && studied) join('good', 'Workout and studying', 'Exercise before or after studying helped people remember more. Exercising during it did not.', '31003491', 2019);
  if (moved && sleep >= 7) join('good', 'Workout and a full night', 'You trained and then slept the 7 hours or more that sleep experts recommend for adults.', '26039963', 2015);
  out.supp = combos(k, y, d, t); if (!took.length && S.db.stack.some(x => S.due(x, y)) && !S.db.stack.some(x => d.asked['s-' + x.id])) out.missed.push('supplements');

  if (![...out.mood, ...out.body, ...out.chem].length && known.length) { const x = known[0], a = V.about(x), u = a.uses[0]; add('chem', 'flat', 1, `What your ${x.name} does`, 'You took it.', a.does, 'test', u[3], u[4]); }
  for (const g of ['mood', 'body', 'chem']) out[g].sort((a, b) => b.rank - a.rank);
  const all = [...out.mood, ...out.body, ...out.chem].sort((a, b) => b.rank - a.rank);
  out.lead = all[0] || null; out.next = all.find(x => x.fix)?.fix || null; out.own = own(k); out.numbers = numbers(k); out.week = week(k);
  out.moves = []; for (const x of all) if (x.fix && out.moves.length < 3 && !out.moves.some(m => m.fix === x.fix)) out.moves.push({ fix: x.fix, why: x.head });
  return out;
}

// Yesterday against the person's own two weeks before it, so "high" and "low" mean high and low for them.
const rated = v => `${+v.toFixed(1)} of 5`;
const ROWS = [
  ['Sleep', S.sleepHours, hm, true, 'sleep', .25, 0], ['Bedtime', S.bedMinute, v => S.clock((Math.round(v) + 1440) % 1440), false, 'sleep', 15, 0], ['Studying', S.studyHours, hm, true, 'study', .25],
  ['Workout', d => d.workouts.length ? d.workouts.reduce((a, w) => a + w.min, 0) : d.rest || d.asked.workout === 'no' ? 0 : null, v => `${n0(v)} min`, true, 'body', 5], ['Steps', d => d.steps, n0, true, 'body', 500],
  ['Protein', d => d.protein, v => `${n0(v)} g`, true, 'body', 6], ['Water', d => d.water, v => `${S.vol(v)} ${S.db.settings.waterIn}`, true, 'body', 150], ['Daylight', d => d.light, v => `${n0(v)} min`, true, 'prayer', 10],
  ['Caffeine', d => d.caffeine, v => `${n0(v)} mg`, false, 'dose', 25], ['Mood', d => d.mood, rated, true, 'mind', .5], ['Focus', d => d.focus, rated, true, 'mind', .5], ['Energy', d => d.energy, rated, true, 'mind', .5],
];
function numbers(k) {
  return ROWS.map(([name, get, fmt, up, color, min, lag = 1]) => {
    const end = S.shift(k, -lag), v = get(S.day(end)); if (v == null) return null;
    const series = S.range(end, 14).map(q => get(S.day(q))), past = S.range(S.shift(end, -1), 14).map(q => get(S.day(q))).filter(x => x != null);
    if (past.length < 3) return { name, value: fmt(v), series, color, usual: '', state: 'few' };
    const m = S.mean(past), gap = v - m, bed = name === 'Bedtime', diff = bed ? hm(Math.abs(gap) / 60) : name === 'Mood' || name === 'Focus' || name === 'Energy' ? `${+Math.abs(gap).toFixed(1)}` : fmt(Math.abs(gap));
    return { name, value: fmt(v), series, color, usual: fmt(m), state: Math.abs(gap) < min ? 'steady' : (gap > 0) === up ? 'good' : 'bad', diff: Math.abs(gap) < min ? 'About your usual' : `${diff} ${bed ? gap > 0 ? 'later than' : 'earlier than' : gap > 0 ? 'above' : 'below'} your usual` };
  }).filter(Boolean);
}
// The best and hardest rated days of the last seven, with what was different about them.
function week(k) {
  const days = S.range(S.shift(k, -1), 7).map(q => { const d = S.day(q), r = ['mood', 'focus', 'energy'].map(x => d[x]).filter(x => x != null); return r.length ? { k: q, d, avg: S.mean(r) } : null; }).filter(Boolean); if (days.length < 4) return null;
  const by = [...days].sort((a, b) => b.avg - a.avg), say = ({ k: q, d, avg }) => ({ k: q, avg, facts: [S.sleepHours(d) != null ? `${hm(S.sleepHours(d))} of sleep` : '', d.workouts.length ? `${d.workouts.reduce((a, w) => a + w.min, 0)} min workout` : d.rest ? 'rest day' : '', S.studyHours(d) ? `${hm(S.studyHours(d))} of study` : '', d.steps != null ? `${n0(d.steps)} steps` : '', d.light != null ? `${n0(d.light)} min of daylight` : '', d.lastCaf ? `last caffeine at ${S.clock(S.mins(d.lastCaf))}` : ''].filter(Boolean) });
  return by[0].avg - by.at(-1).avg < .5 ? { flat: S.mean(days.map(x => x.avg)), n: days.length } : { best: say(by[0]), worst: say(by.at(-1)), n: days.length };
}

// What the person's own days show: average rating on days with a habit against days without it.
const PAIRS = [
  ['slept 7 hours or more', d => { const h = S.sleepHours(d); return h == null ? null : h >= 7; }, ['mood', 'focus', 'energy']],
  ['worked out', d => d.workouts.length ? true : d.rest || d.asked.workout === 'no' ? false : null, ['mood', 'energy']],
  ['got 30 minutes of light or more', d => d.light == null ? null : d.light >= 30, ['mood', 'energy']],
  ['walked 7,000 steps or more', d => d.steps == null ? null : d.steps >= 7000, ['mood', 'energy']],
];
// Average rating on days with something against days without it. Null until there are a week of each.
export function split(ks, has, rate) {
  const yes = [], no = []; ks.forEach(q => { const d = S.day(q), h = has(d); if (d[rate] != null && h != null) (h ? yes : no).push(d[rate]); });
  if (yes.length < 7 || no.length < 7) return null;
  const a = S.mean(yes), b = S.mean(no), gap = a - b, noise = Math.sqrt(S.sd(yes) ** 2 / yes.length + S.sd(no) ** 2 / no.length); // clear only when the gap is well past day-to-day noise
  return { rate, a, b, n: yes.length, m: no.length, gap, clear: Math.abs(gap) >= .3 && Math.abs(gap) >= 2 * noise };
}
export const tookOn = x => d => d.doses.some(y => y.id === x.id) ? true : d.doses.length || d.asked['s-' + x.id] === 'no' ? false : null;
function own(k) {
  const ks = S.range(k, 60).filter(q => S.db.days[q]);
  const mine = S.db.stack.map(x => ['took ' + x.name, tookOn(x), ['mood', 'focus', 'energy']]);
  return [...PAIRS, ...mine].flatMap(([name, has, rates]) => rates.map(r => {
    const c = split(ks, has, r); return c?.clear ? { name, ...c } : null;
  })).filter(Boolean).sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap)).slice(0, 3);
}
export const has = k => !!S.db.days[S.shift(k, -1)] || S.sleepHours(S.day(k)) != null;
