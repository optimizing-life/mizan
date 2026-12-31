// What yesterday's supplements and peptides meant alongside the habits logged that day.
import * as S from './store.js';
import * as V from './evidence.js';
import * as T from './timing.js';
import { rulesFor } from './supps.js';
import { isPeptide } from './peptides.js';
import { GLP_NEW, GHRELIN } from './experimental.js';
const GLP = ['C3885068', 'x-p-tirzepatide', 'C1456408', 'x-p-retatrutide', ...GLP_NEW], GH = ['x-p-cjc-1295', 'x-p-ipamorelin', 'x-p-sermorelin', 'x-p-tesamorelin', ...GHRELIN], REPAIR = ['x-p-bpc-157', 'x-p-tb-500', 'x-p-tb4'];
const mg = x => x.dose == null ? null : x.unit === 'g' ? x.dose * 1000 : x.unit === 'mg' ? x.dose : x.unit === 'mcg' ? x.dose / 1000 : null;
const hm = v => { const m = Math.round(v * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };

export function combos(k, y, d, t) {
  const took = d.doses.map(x => ({ ...x, parent: S.db.stack.find(q => q.id === x.id)?.parent || '' })), st = S.db.settings, out = { took: [], mix: [], phys: [], mind: [], unknown: [] };
  if (!took.length) return out;
  const find = (...ids) => took.find(x => ids.includes(x.id) || ids.includes(x.parent)), types = d.workouts.map(w => w.type), min = d.workouts.reduce((a, w) => a + w.min, 0), lift = types.includes('Strength'), cardio = types.some(x => ['Running', 'Cycling', 'Swimming'].includes(x)), moved = min > 0;
  const sleep = S.sleepHours(t), short = sleep != null && sleep < 7, bed = S.bedMinute(t), caf = S.mins(d.lastCaf), hadCaf = caf != null || d.caffeine > 0 || !!find('C0006644'), studied = d.study.reduce((a, s) => a + s.min, 0), study = studied ? `You studied ${hm(studied / 60)}.` : '', trained = moved ? `You trained for ${min} min.` : '', slept = sleep == null ? '' : `You slept ${hm(sleep)}.`;
  const put = (g, x, tone, head, you, text, how, src, year) => out[g].push({ x, tone, head: typeof x === 'string' ? x + head : x.name + head, you, text, how, src: V.link(src), year });
  let x;

  took.forEach(x => { const a = V.about(x), r = V.rate(x); out.took.push({ x, a, r, pep: isPeptide(x) }); });

  // Physical habits
  if (moved) {
    if ((x = find('C0010286'))) put('phys', x, 'good', lift ? ' and strength training' : ' and your workout', trained, lift ? 'This is its best-proven use. It refills the quick energy your muscles burn in each set.' : 'It helps most in short, hard efforts such as lifting and sprints, and less in steady exercise.', 'good', '28615996', 2017);
    if ((x = find('C1883555'))) put('phys', x, 'good', ' and your workout', trained, 'Extra protein adds muscle with strength training, until your day’s total reaches about 1.6 g per kg of body weight.', 'good', '28698222', 2018);
    if ((x = find('x-collagen-peptides'))) put('phys', x, 'good', ' and your workout', trained, 'With regular training, it gave small gains in tendon size, strength and recovery.', 'some', '39060741', 2024);
    if ((x = find('C2698186'))) put('phys', x, 'good', ' and your workout', trained, 'Pooled trials found better physical performance than placebo. The studies were small.', 'some', '33670194', 2021);
    if ((x = find('C0010467'))) put('phys', x, 'good', ' and muscle soreness', trained, 'It eased soreness and signs of muscle damage after hard exercise, most with weeks of use.', 'some', '39008500', 2024);
    if ((x = find('C0015689'))) put('phys', x, 'flat', ' and muscle soreness', trained, 'It lowers soreness by too little for most people to notice.', 'none', '32382573', 2020);
    if ((x = find('C0024467'))) put('phys', x, 'flat', ' and your workout', trained, 'Four small studies found less soreness. That is a hint, not proof.', 'early', '38970118', 2024);
    if ((x = find('C0042866')) && lift) put('phys', x, 'flat', ' and strength', trained, 'It did not make athletes clearly stronger. It matters more if a blood test shows you are low.', 'none', '37841405', 2023);
    if ((x = find('C2349136')) && !(mg(x) < 500)) put('phys', x, 'warn', ' and training gains', trained, 'High doses of antioxidants may blunt how your body adapts to training. Studies disagree.', 'early', '32365669', 2020);
    if ((x = find('C0001047'))) put('phys', x, 'warn', ' and training gains', trained, 'It can delay fatigue, but as an antioxidant it may also blunt the changes training is meant to cause.', 'early', '28465675', 2017);
    if (cardio && (x = find('C0039350'))) put('phys', x, 'good', ' and endurance', trained, 'A single dose gave a small to moderate boost.', 'some', '29546641', 2018);
    if (cardio && (x = find('x-rhodiola-rosea'))) put('phys', x, 'good', ' and endurance', trained, 'Pooled trials found gains, larger above 600 mg a day.', 'some', '41080184', 2025);
    if ((x = find('x-p-mots-c'))) put('phys', x, 'good', ' and your workout', trained, 'Exercise raises your own MOTS-c, in muscle and blood. That is the only rise shown in people. Injections were tested in mice.', 'untested', '33473109', 2021);
    if ((x = find(...REPAIR))) put('phys', x, 'flat', ' and recovery', trained, 'The healing results come from animals. No trial shows it helps healthy people recover from training.', 'untested', '42160466', 2026);
  }
  if (hadCaf && moved && !find('C0006644')) put('phys', 'Caffeine', 'good', ' and your workout', trained, 'About an hour before exercise, 3 to 6 mg per kg of body weight improves performance.', 'good', '33388079', 2021);
  if ((x = find(...GLP))) {
    if (lift) put('phys', x, 'good', ' and strength training', trained, 'About a quarter to a third of the weight lost on these drugs is lean mass. Lifting while losing weight kept more of it.', 'some', '41877354', 2026);
    else put('phys', x, 'warn', ' without strength training', moved ? 'You trained, but logged no strength work.' : 'No strength work logged.', 'About a quarter to a third of the weight lost on these drugs is lean mass. Lifting and enough protein help you keep it.', 'some', '41877354', 2026);
    if (d.protein != null && d.protein < st.proteinGoal * .9) put('phys', x, 'warn', ' and low protein', `You ate ${Math.round(d.protein)} g of your ${st.proteinGoal} g goal.`, 'Appetite drops on these drugs, so protein is easy to miss. It helps protect muscle.', 'some', '41877354', 2026);
  }
  if ((x = find(...GH)) && sleep != null) put('phys', x, 'flat', ' and your sleep', slept, 'Most of your own growth hormone comes in one surge soon after you fall asleep. No trial shows this peptide adds to recovery on top of that.', 'untested', '10956244', 2000);
  if ((x = find('C0376520')) && caf != null && S.mins(x.time) != null) { const gap = caf - S.mins(x.time); if (gap >= 0 && gap <= 60) put('phys', x, 'warn', ' and coffee', `You took it at ${S.clock(S.mins(x.time))} and had caffeine at ${S.clock(caf)}.`, 'Coffee with a meal, or in the hour after, cut iron absorption by 39%. Coffee an hour before did not.', 'some', '6402915', 1983); }

  // Study, focus, sleep and mood
  const pair = find('C0076380'); if (pair && hadCaf) put('mind', pair, 'good', studied ? ', caffeine and studying' : ' and caffeine', study || 'You had both.', 'Together they improved attention and switching between tasks for up to about 2 hours.', 'some', '24946991', 2014);
  if (short && (x = find('C0010286'))) put('mind', x, 'flat', ' and short sleep', slept, 'One very large dose sharpened thinking during a night without sleep. Your daily dose was not what they tested, so don’t count on it.', 'early', '38418482', 2024);
  if (short && (x = find('C0041485'))) put('mind', x, 'good', ' and short sleep', slept, 'It softened the drop in attention during a night awake, for about 3 hours.', 'early', '7794222', 1995);
  if ((x = find('C0025219')) && bed != null && S.mins(x.time) != null) { const g = ((bed + 1440 - S.mins(x.time)) % 1440 + 1440) % 1440; if (g < 720) put('mind', x, g >= 90 && g <= 270 ? 'good' : 'flat', ' and your bedtime', g < 1 ? 'You took it at bedtime.' : `You took it ${hm(g / 60)} before bed.`, g >= 90 && g <= 270 ? 'That is close to the 3 hours that worked best in pooled trials. Dim the lights too, because room light holds back your own melatonin.' : 'Trials suggest about 3 hours before bed works better. Dim the lights too, because room light holds back your own melatonin.', 'some', '38888087', 2024); }
  if (sleep != null && (x = find('C2698186'))) put('mind', x, short ? 'flat' : 'good', ' and your sleep', slept, 'It gave a small improvement in sleep, clearer at 600 mg or more a day for 8 weeks.', 'some', '34559859', 2021);
  if (sleep != null && (x = find('C0024467'))) put('mind', x, 'flat', ' and your sleep', slept, 'Trials disagree on whether it helps sleep, and their quality is low.', 'early', '42661485', 2026);
  if (sleep != null && (x = find('x-p-dsip'))) put('mind', x, 'flat', ' and your sleep', slept, 'In people with insomnia, the effects were weak and may have been chance.', 'none', '1299794', 1992);
  if (studied) {
    if ((x = find('x-rhodiola-rosea'))) put('mind', x, 'flat', ' and studying', study, 'Some trials found less mental fatigue. A review found flaws that limit what they show.', 'early', '22643043', 2012);
    if ((x = find('x-lion-s-mane'))) put('mind', x, 'flat', ' and studying', study, 'In 41 young adults, one dose sped up a single attention test.', 'early', '38004235', 2023);
    if ((x = find('C1119918'))) put('mind', x, 'flat', ' and studying', study, 'Pooled trials found a small gain in memory, and none in attention.', 'early', '39474788', 2024);
    if ((x = find('C0042845'))) put('mind', x, 'flat', ' and studying', study, 'Unless you are low in B12, it is unlikely to help thinking or mood.', 'none', '33809274', 2021);
    if ((x = find('x-p-semax'))) put('mind', x, 'flat', ' and studying', study, 'It was studied in people recovering from a stroke. There is no good evidence that it helps healthy people study.', 'untested', '29798983', 2018);
  }
  if ((x = find('x-p-selank'))) put('mind', x, 'flat', ' and your mood', d.mood ? `You rated your mood ${d.mood} of 5.` : 'Rate your mood to track it.', 'Good trials of how people feel on it are missing, so your own ratings are the best guide you have.', 'untested', '18577961', 2008);

  // With each other
  const seen = new Set(), key = (a, b) => [a.id, b.id].sort().join();
  rulesFor(took).forEach(r => { const pq = key(r.x, r.y); if (seen.has(pq)) return; seen.add(pq); if (r.level === 'help' && [r.x, r.y].some(z => z === pair) && hadCaf) return;
    const a = S.mins(r.x.time), b = S.mins(r.y.time), far = r.level === 'space' && r.gap && a != null && b != null && Math.abs(a - b) >= r.gap;
    put('mix', `${r.x.name} and ${r.y.name}`, far || r.level === 'help' ? 'good' : 'warn', '', far ? `You took them ${hm(Math.abs(a - b) / 60)} apart, which is enough.` : r.level === 'space' && r.gap && a != null && b != null ? `You took them ${hm(Math.abs(a - b) / 60)} apart. Aim for ${hm(r.gap / 60)}.` : '', r.text, r.level === 'avoid' ? 'ask' : '', r.src); });
  const cr = find('C0010286'); if (cr && hadCaf) put('mix', `${cr.name} and caffeine`, 'flat', '', '', 'Of six studies of daily use, two found caffeine reduced creatine’s benefit, three found no effect and one found the pair did better.', 'early', '35016154', 2022);
  took.filter(z => isPeptide(z) && !GLP.includes(z.id)).forEach(z => { const others = took.filter(o => o !== z && !seen.has(key(o, z))); if (others.length) out.unknown.push(`${z.name} with ${others.map(o => o.name).join(', ')}`); });
  const order = { warn: 0, good: 1, flat: 2 }; for (const g of ['mix', 'phys', 'mind']) out[g].sort((a, b) => order[a.tone] - order[b.tone]);
  return out;
}

// The same findings over many days: how often each came up, with the latest one's details.
export function habits(ks) {
  const seen = { phys: new Map(), mind: new Map() };
  for (const k of [...ks].reverse()) { const y = S.shift(k, -1), c = combos(k, y, S.day(y), S.day(k)); for (const g of ['phys', 'mind']) for (const x of c[g]) { const had = seen[g].get(x.head); if (had) had.days++; else seen[g].set(x.head, { ...x, days: 1 }); } }
  const order = { warn: 0, good: 1, flat: 2 }, list = m => [...m.values()].sort((a, b) => order[a.tone] - order[b.tone] || b.days - a.days);
  return { phys: list(seen.phys), mind: list(seen.mind) };
}
// Today's list in the order to take it, with the best time for each.
export function plan(k) {
  const u = T.usual(k), slots = Object.keys(T.SLOTS);
  return S.db.stack.map(x => { const t = T.timing(x), a = T.aim(x, u); return { x, t, a, due: S.due(x, k), cycle: S.cycleOn(x, k), slot: t?.slot || 'any', m: a ? a.at : S.mins(x.time) ?? 1440 }; }).sort((p, q) => q.due - p.due || slots.indexOf(p.slot) - slots.indexOf(q.slot) || p.m - q.m);
}
